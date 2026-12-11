-- ---------------------------------------------------------------------------
-- Careers: three positions, a Talent desk, and a wall between them and the
-- Sales Operator pipeline.
--
-- The careers site now publishes three positions (AI Solutions Consultant,
-- Applied AI Engineer, Full-Stack Software Engineer), initially as Talent
-- Network expressions of interest. Their submissions land in the same table as
-- every application before them, role_application, so history stays in one
-- place. What changes:
--
--   1. Every row has a track, derived from its role slug. setter and
--      sdr-placement are the Sales Operator track; everything else is talent.
--      Applications to the retired roles (closer, media buyer, client success,
--      systems architect) had no desk at all; they now appear on the Talent
--      desk.
--   2. Advancing an application only converts it into an operator (account,
--      operator row, onboarding) on the Sales Operator track. A talent
--      application can be engaged without being enrolled in SDR training or
--      placement.
--   3. Talent rows carry what the new form asks: location, time zone, a work
--      link, an optional resume, the four role-specific answers with the
--      prompts as asked, whether the submission was an application or an
--      expression of interest, and the position's status when it was sent.
--   4. Recruitment stages, reviewer notes with criterion scores, and a place
--      for an AI-drafted summary that is labelled as such. Stages are moved by
--      an admin, never by the summary.
--   5. A second public door, submit_career_application(jsonb), for the new
--      form. The first door is unchanged and still serves the placement form.
-- ---------------------------------------------------------------------------

-- 1. Track ------------------------------------------------------------------

create or replace function app.is_sales_operator_role(p_role_slug text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(lower(btrim(p_role_slug)) in ('setter', 'sdr-placement'), false);
$$;

comment on function app.is_sales_operator_role(text) is
  'The careers slugs that hire a Sales Operator. Mirrors SALES_OPERATOR_ROLE_SLUGS in lib/careers/roles.ts.';

alter table public.role_application
  add column if not exists track text
    generated always as (case when app.is_sales_operator_role(role_slug) then 'sales_operator' else 'talent' end) stored;

comment on column public.role_application.track is
  'sales_operator for the placement program (Applicants desk), talent for every other position (Talent desk). Derived from role_slug.';

-- 2. Only the Sales Operator track converts into an operator -----------------

drop trigger if exists role_application_advance on public.role_application;

create trigger role_application_advance
  before update on public.role_application
  for each row
  when (
    old.status is distinct from new.status
    and new.status = 'advanced'
    and new.converted_operator_id is null
    and app.is_sales_operator_role(new.role_slug)
  )
  execute function app.handle_application_advanced();

-- 3. What the new form asks ---------------------------------------------------

alter table public.role_application
  add column if not exists submission_kind text not null default 'application'
    check (submission_kind in ('application', 'expression_of_interest')),
  add column if not exists position_status text
    check (position_status is null or position_status in ('draft', 'talent_network', 'open', 'paused', 'closed')),
  add column if not exists location text check (length(location) <= 200),
  add column if not exists time_zone text check (length(time_zone) <= 80),
  add column if not exists github_url text check (length(github_url) <= 500),
  add column if not exists resume_path text check (length(resume_path) <= 300),
  add column if not exists answers jsonb not null default '{}'::jsonb check (jsonb_typeof(answers) = 'object');

comment on column public.role_application.submission_kind is
  'application for a genuine vacancy; expression_of_interest for a Talent Network position. Set from the position status at the time of submission.';
comment on column public.role_application.answers is
  'The four role-specific answers, keyed q1..q4, each {prompt, answer}. The prompt is stored as asked so the answer still reads correctly if the copy changes.';
comment on column public.role_application.resume_path is
  'Object path in the private careers-resumes bucket. Read only through a short-lived signed URL issued after an admin check.';

-- 4. Stages, notes, summary ---------------------------------------------------

alter table public.role_application
  add column if not exists stage text not null default 'received'
    check (stage in (
      'received', 'initial_conversation', 'experience_review', 'evaluation', 'final_discussion',
      'offer', 'engaged', 'talent_network', 'declined', 'withdrawn'
    )),
  add column if not exists stage_changed_at timestamptz,
  add column if not exists ai_summary text check (length(ai_summary) <= 4000),
  add column if not exists ai_summary_at timestamptz,
  add column if not exists ai_summary_model text check (length(ai_summary_model) <= 120);

comment on column public.role_application.ai_summary is
  'An AI-drafted summary of what the candidate sent, for reviewers. Advisory only: it never changes stage or status.';

-- Existing rows start at the stage their status already says.
update public.role_application
   set stage = case status
                 when 'new' then 'received'
                 when 'reviewing' then 'experience_review'
                 when 'rejected' then 'declined'
                 when 'advanced' then 'engaged'
                 when 'withdrawn' then 'withdrawn'
               end
 where stage = 'received' and status <> 'new';

create index if not exists role_application_track_idx
  on public.role_application (track, stage, received_at desc);

-- The Applicants desk still moves Sales Operator rows by status. Keep the
-- stage in step when only the status changed, so the two never disagree.
create or replace function app.role_application_stage_sync()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status is distinct from old.status and new.stage is not distinct from old.stage then
    new.stage := case new.status
      when 'new' then 'received'
      when 'reviewing' then
        case when old.stage in ('initial_conversation', 'experience_review', 'evaluation', 'final_discussion', 'offer', 'talent_network')
             then old.stage else 'experience_review' end
      when 'rejected' then 'declined'
      when 'advanced' then 'engaged'
      when 'withdrawn' then 'withdrawn'
      else old.stage
    end;
    new.stage_changed_at := now();
  end if;
  return new;
end;
$$;

drop trigger if exists role_application_stage_sync on public.role_application;
create trigger role_application_stage_sync
  before update on public.role_application
  for each row execute function app.role_application_stage_sync();

create table if not exists public.role_application_note (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.role_application (id) on delete cascade,
  author_id uuid references public.profile (id) on delete set null,
  kind text not null check (kind in ('note', 'evaluation', 'stage')),
  from_stage text,
  stage text,
  body text check (length(body) <= 5000),
  scores jsonb check (scores is null or jsonb_typeof(scores) = 'object'),
  recommendation text check (recommendation is null or recommendation in ('advance', 'hold', 'decline')),
  created_at timestamptz not null default now()
);

comment on table public.role_application_note is
  'Reviewer notes, criterion scores and stage changes on a careers application. Append-only; recommendations are advisory and a person moves the stage.';

create index if not exists role_application_note_app_idx
  on public.role_application_note (application_id, created_at desc);

alter table public.role_application_note enable row level security;

drop policy if exists role_application_note_admin_read on public.role_application_note;
create policy role_application_note_admin_read on public.role_application_note
  for select to authenticated using (app.is_admin());

drop policy if exists role_application_note_admin_insert on public.role_application_note;
create policy role_application_note_admin_insert on public.role_application_note
  for insert to authenticated with check (app.is_admin());

revoke all on public.role_application_note from anon;
revoke update, delete on public.role_application_note from authenticated;

-- 5. The new public door ------------------------------------------------------

create or replace function public.submit_career_application(p jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_slug text := lower(btrim(coalesce(p ->> 'role_slug', '')));
  v_title text := btrim(coalesce(p ->> 'role_title', ''));
  v_name text := btrim(coalesce(p ->> 'full_name', ''));
  v_email text := lower(btrim(coalesce(p ->> 'email', '')));
  v_kind text := coalesce(nullif(btrim(coalesce(p ->> 'submission_kind', '')), ''), 'application');
  v_position_status text := nullif(btrim(coalesce(p ->> 'position_status', '')), '');
  v_location text := nullif(btrim(coalesce(p ->> 'location', '')), '');
  v_time_zone text := nullif(btrim(coalesce(p ->> 'time_zone', '')), '');
  v_profile text := nullif(btrim(coalesce(p ->> 'profile_url', '')), '');
  v_work text := nullif(btrim(coalesce(p ->> 'work_url', '')), '');
  v_raw jsonb := coalesce(p -> 'answers', '{}'::jsonb);
  v_answers jsonb := '{}'::jsonb;
  v_key text;
  v_item jsonb;
  v_answer text;
  v_prompt text;
  v_recent integer;
  v_id uuid;
  v_updated boolean;
begin
  if v_slug !~ '^[a-z0-9][a-z0-9-]{0,119}$' then
    raise exception 'role_required: an application has to name the position it is for' using errcode = '23514';
  end if;

  if app.is_sales_operator_role(v_slug) then
    raise exception 'wrong_form: the placement program has its own application' using errcode = '23514';
  end if;

  if v_name = '' or length(v_name) > 200 then
    raise exception 'name_required: tell us who you are' using errcode = '23514';
  end if;

  if position('@' in v_email) < 2 or position('.' in split_part(v_email, '@', 2)) < 2 or length(v_email) > 320 then
    raise exception 'email_invalid: we need an address we can reply to' using errcode = '23514';
  end if;

  if v_kind not in ('application', 'expression_of_interest') then
    raise exception 'kind_invalid: a submission is an application or an expression of interest' using errcode = '23514';
  end if;

  if v_position_status is not null and v_position_status not in ('draft', 'talent_network', 'open', 'paused', 'closed') then
    raise exception 'status_invalid: unknown recruitment status' using errcode = '23514';
  end if;

  if length(v_location) > 200 or length(v_time_zone) > 80 then
    raise exception 'too_long: keep location and time zone short' using errcode = '23514';
  end if;

  if (v_profile is not null and (length(v_profile) > 500 or v_profile !~* '^https?://'))
     or (v_work is not null and (length(v_work) > 500 or v_work !~* '^https?://')) then
    raise exception 'link_invalid: links must be full web addresses starting with https://' using errcode = '23514';
  end if;

  if jsonb_typeof(v_raw) <> 'object' then
    raise exception 'answers_invalid: answers must be keyed by question' using errcode = '23514';
  end if;

  if exists (select 1 from jsonb_object_keys(v_raw) as k(key) where k.key not in ('q1', 'q2', 'q3', 'q4')) then
    raise exception 'answers_invalid: a position asks four questions, q1 to q4' using errcode = '23514';
  end if;

  -- Rebuild the answers from the four known keys, so nothing but a prompt and
  -- an answer string is ever stored.
  foreach v_key in array array['q1', 'q2', 'q3', 'q4'] loop
    v_item := v_raw -> v_key;
    v_answer := case when jsonb_typeof(v_item) = 'object' then btrim(coalesce(v_item ->> 'answer', '')) else '' end;
    v_prompt := case when jsonb_typeof(v_item) = 'object' then btrim(coalesce(v_item ->> 'prompt', '')) else '' end;
    if v_answer = '' then
      raise exception 'answer_required: please answer all four questions' using errcode = '23514';
    end if;
    if length(v_answer) > 5000 or length(v_prompt) > 500 then
      raise exception 'answer_too_long: keep each answer under 5,000 characters' using errcode = '23514';
    end if;
    v_answers := v_answers || jsonb_build_object(v_key, jsonb_build_object('prompt', v_prompt, 'answer', v_answer));
  end loop;

  -- The same burst guard as the first door, across both doors.
  select count(*) into v_recent
  from public.role_application
  where email = v_email and received_at > now() - interval '1 hour';

  if v_recent >= 5 then
    raise exception 'too_many_applications: you have sent several submissions just now. Give it an hour, or reply to the confirmation instead.'
      using errcode = '53400';
  end if;

  insert into public.role_application (
    role_slug, role_title, full_name, email,
    linkedin_url, github_url, location, time_zone,
    submission_kind, position_status, answers,
    ip, user_agent
  )
  values (
    v_slug,
    coalesce(nullif(v_title, ''), v_slug),
    v_name, v_email,
    v_profile, v_work, v_location, v_time_zone,
    v_kind, v_position_status, v_answers,
    app.ingest_inet(p ->> 'ip'),
    left(nullif(btrim(coalesce(p ->> 'user_agent', '')), ''), 500)
  )
  on conflict (role_slug, email) do update
    -- A second submission is a correction, or an expression of interest
    -- becoming an application once the position opens. It does not reset a
    -- review already under way: stage, status and reviewer are left alone.
    set full_name = excluded.full_name,
        linkedin_url = coalesce(excluded.linkedin_url, public.role_application.linkedin_url),
        github_url = coalesce(excluded.github_url, public.role_application.github_url),
        location = coalesce(excluded.location, public.role_application.location),
        time_zone = coalesce(excluded.time_zone, public.role_application.time_zone),
        submission_kind = excluded.submission_kind,
        position_status = excluded.position_status,
        answers = excluded.answers
  returning id, (xmax <> 0) into v_id, v_updated;

  perform app.raise_owner_alert(
    'careers.application',
    format('%s %s %s (%s)',
      v_name,
      case v_kind when 'application' then 'applied for' else 'registered interest in' end,
      coalesce(nullif(v_title, ''), v_slug),
      v_email),
    null, null, 'informational');

  return jsonb_build_object('id', v_id, 'updated', coalesce(v_updated, false));
end;
$$;

comment on function public.submit_career_application(jsonb) is
  'The public door for the three careers positions. Granted to anon because an applicant has no session; it validates and caps everything, stores only known keys, and returns nothing it was not given.';

revoke all on function public.submit_career_application(jsonb) from public;
grant execute on function public.submit_career_application(jsonb) to anon, authenticated;

-- 6. Working through them -----------------------------------------------------

create or replace function public.set_talent_stage(
  p_application_id uuid,
  p_stage text,
  p_note text default null
)
returns public.role_application
language plpgsql
volatile
security invoker
set search_path = ''
as $$
declare
  v_before public.role_application;
  v_after public.role_application;
  v_note text := nullif(btrim(coalesce(p_note, '')), '');
  v_status public.application_status;
begin
  perform app.require_admin();

  select * into v_before from public.role_application where id = p_application_id;
  if v_before.id is null then
    raise exception 'application_not_found: %', p_application_id using errcode = 'P0002';
  end if;
  if v_before.track <> 'talent' then
    raise exception 'wrong_desk: Sales Operator applications are worked on the Applicants desk' using errcode = '23514';
  end if;

  v_status := case p_stage
    when 'received' then 'new'
    when 'initial_conversation' then 'reviewing'
    when 'experience_review' then 'reviewing'
    when 'evaluation' then 'reviewing'
    when 'final_discussion' then 'reviewing'
    when 'offer' then 'reviewing'
    when 'talent_network' then 'reviewing'
    when 'engaged' then 'advanced'
    when 'declined' then 'rejected'
    when 'withdrawn' then 'withdrawn'
  end::public.application_status;

  if v_status is null then
    raise exception 'stage_invalid: unknown stage %', p_stage using errcode = '23514';
  end if;
  if p_stage = 'declined' and (v_note is null or length(v_note) < 3) then
    raise exception 'note_required: write why, so the next reader knows' using errcode = '23514';
  end if;
  if length(v_note) > 5000 then
    raise exception 'note_too_long: keep the note under 5,000 characters' using errcode = '23514';
  end if;

  update public.role_application
     set stage = p_stage,
         status = v_status,
         stage_changed_at = now(),
         reviewed_by = auth.uid(),
         reviewed_at = now(),
         review_note = coalesce(v_note, review_note)
   where id = p_application_id
  returning * into v_after;

  insert into public.role_application_note (application_id, author_id, kind, from_stage, stage, body)
  values (p_application_id, auth.uid(), 'stage', v_before.stage, p_stage, v_note);

  perform app.audit('careers.talent_stage', 'role_application', p_application_id::text,
    format('%s for %s moved from %s to %s', v_after.full_name, v_after.role_slug, v_before.stage, p_stage),
    jsonb_build_object('stage', v_before.stage, 'status', v_before.status),
    jsonb_build_object('stage', v_after.stage, 'status', v_after.status, 'note', v_note));

  return v_after;
end;
$$;

revoke all on function public.set_talent_stage(uuid, text, text) from public, anon;
grant execute on function public.set_talent_stage(uuid, text, text) to authenticated;

create or replace function public.add_talent_note(
  p_application_id uuid,
  p_body text default null,
  p_scores jsonb default null,
  p_recommendation text default null
)
returns public.role_application_note
language plpgsql
volatile
security invoker
set search_path = ''
as $$
declare
  v_app public.role_application;
  v_body text := nullif(btrim(coalesce(p_body, '')), '');
  v_scores jsonb := case when p_scores is null or p_scores = '{}'::jsonb then null else p_scores end;
  v_row public.role_application_note;
begin
  perform app.require_admin();

  select * into v_app from public.role_application where id = p_application_id;
  if v_app.id is null then
    raise exception 'application_not_found: %', p_application_id using errcode = 'P0002';
  end if;
  if v_body is null and v_scores is null then
    raise exception 'note_empty: write a note or score at least one criterion' using errcode = '23514';
  end if;
  if length(v_body) > 5000 then
    raise exception 'note_too_long: keep the note under 5,000 characters' using errcode = '23514';
  end if;
  if v_scores is not null then
    if jsonb_typeof(v_scores) <> 'object'
       or (select count(*) from jsonb_object_keys(v_scores)) > 12
       or exists (
         select 1 from jsonb_each(v_scores) as s(key, value)
         where length(s.key) > 80
            or jsonb_typeof(s.value) <> 'number'
            or (s.value)::text !~ '^[1-4]$'
       ) then
      raise exception 'scores_invalid: score each criterion from 1 to 4' using errcode = '23514';
    end if;
  end if;
  if p_recommendation is not null and p_recommendation not in ('advance', 'hold', 'decline') then
    raise exception 'recommendation_invalid: advance, hold or decline' using errcode = '23514';
  end if;

  insert into public.role_application_note (application_id, author_id, kind, stage, body, scores, recommendation)
  values (
    p_application_id, auth.uid(),
    case when v_scores is not null or p_recommendation is not null then 'evaluation' else 'note' end,
    v_app.stage, v_body, v_scores, p_recommendation
  )
  returning * into v_row;

  perform app.audit('careers.talent_note', 'role_application', p_application_id::text,
    format('Note on %s for %s', v_app.full_name, v_app.role_slug),
    null,
    jsonb_build_object('kind', v_row.kind, 'recommendation', p_recommendation));

  return v_row;
end;
$$;

revoke all on function public.add_talent_note(uuid, text, jsonb, text) from public, anon;
grant execute on function public.add_talent_note(uuid, text, jsonb, text) to authenticated;

-- 7. Private resumes ----------------------------------------------------------
-- Written with the service key after the server validates the file, and read
-- through short-lived signed URLs after an admin check. No storage policy is
-- granted to anon or authenticated. Skipped where there is no storage schema
-- (the local verify shim).

do $bucket$
begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public)
    values ('careers-resumes', 'careers-resumes', false)
    on conflict (id) do update set public = false;

    if exists (
      select 1 from information_schema.columns
      where table_schema = 'storage' and table_name = 'buckets' and column_name = 'file_size_limit'
    ) then
      update storage.buckets set file_size_limit = 8388608 where id = 'careers-resumes';
    end if;

    if exists (
      select 1 from information_schema.columns
      where table_schema = 'storage' and table_name = 'buckets' and column_name = 'allowed_mime_types'
    ) then
      update storage.buckets
         set allowed_mime_types = array[
           'application/pdf',
           'application/msword',
           'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
         ]
       where id = 'careers-resumes';
    end if;
  end if;
end
$bucket$;
