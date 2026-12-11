-- Corporate website project application (divineacquisition.io/discuss).
--
-- Additive and backward compatible:
--   1. site_inquiry gains attribution, assessment, dedupe_key and submitted_at.
--   2. A new inquiry kind, 'ai_application', with its own source label and
--      next action. Every other kind behaves exactly as before.
--   3. site_record_project_application(p): persists one application
--      idempotently. The same inquiry id, or the same email and challenge
--      text within 24 hours, returns the stored application as a duplicate.
--   4. site_project_recent_count(ip_hash, minutes): per-connection rate limit.
--   5. site_event: anonymous first-party measurement (service role only), and
--      site_project_funnel, a per-day summary that counts bookings only from
--      confirmed booking records.

-- 1. site_inquiry columns ------------------------------------------------------

alter table public.site_inquiry
  add column if not exists attribution jsonb not null default '{}'::jsonb,
  add column if not exists assessment jsonb,
  add column if not exists dedupe_key text,
  add column if not exists submitted_at timestamptz;

create index if not exists site_inquiry_dedupe_idx on public.site_inquiry (kind, dedupe_key, created_at desc);
create index if not exists site_inquiry_ip_hash_idx
  on public.site_inquiry ((attribution ->> 'ip_hash'), created_at desc)
  where kind = 'ai_application';

-- 2. The 'ai_application' kind -------------------------------------------------

alter table public.site_inquiry drop constraint if exists site_inquiry_kind_check;
alter table public.site_inquiry
  add constraint site_inquiry_kind_check
  check (kind in ('diagnostic', 'discovery', 'podcast', 'ai_project', 'sales_review', 'cleaning_audit', 'ai_application'));

create or replace function app.inquiry_source(p_kind text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case p_kind
    when 'diagnostic' then 'Sales Operations Diagnostic'
    when 'discovery' then 'Sales Operations Diagnostic'
    when 'podcast' then 'Podcast'
    when 'ai_project' then 'AI Project Consultation'
    when 'sales_review' then 'Sales Operations Review'
    when 'cleaning_audit' then 'Cleaning Audit'
    when 'ai_application' then 'Website Project Application'
    else 'Website'
  end;
$$;

-- Same as 20261208120000_ai_project_inquiry.sql, plus the 'ai_application' kind
-- and its next action.
create or replace function public.site_capture_inquiry(p jsonb)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_kind text := coalesce(p ->> 'kind', '');
  v_email text := lower(btrim(coalesce(p ->> 'email', '')));
  v_name text := nullif(left(btrim(coalesce(p ->> 'full_name', '')), 200), '');
  v_company text := nullif(left(btrim(coalesce(p ->> 'company', '')), 200), '');
  v_phone text := nullif(left(btrim(coalesce(p ->> 'phone', '')), 40), '');
  v_ghl text := nullif(left(btrim(coalesce(p ->> 'ghl_contact_id', '')), 80), '');
  v_id uuid := coalesce(nullif(p ->> 'inquiry_id', '')::uuid, gen_random_uuid());
  v_answers jsonb := case when jsonb_typeof(p -> 'answers') = 'array' then p -> 'answers' else '[]'::jsonb end;
  v_stage text := case when v_kind in ('sales_review', 'cleaning_audit') then 'Manual Review' else 'Qualified - Not Booked' end;
  v_lead public.da_leads;
begin
  if v_kind not in ('diagnostic', 'discovery', 'podcast', 'ai_project', 'sales_review', 'cleaning_audit', 'ai_application') then
    raise exception 'invalid: unknown inquiry kind' using errcode = '23514';
  end if;
  if position('@' in v_email) <= 1 or length(v_email) > 320 then
    raise exception 'invalid: an email is required' using errcode = '23514';
  end if;

  select * into v_lead from public.da_leads where lower(email) = v_email and email <> '' for update;

  if v_lead.id is null then
    insert into public.da_leads (full_name, email, phone, company_name, stage, ghl_contact_id, next_action, payload)
    values (
      coalesce(v_name, ''), v_email, coalesce(v_phone, ''), coalesce(v_company, ''), v_stage, coalesce(v_ghl, ''),
      case
        when v_stage = 'Manual Review' then 'Review the request and reach out'
        when v_kind = 'podcast' then 'Book the 1-on-1 call'
        when v_kind = 'ai_project' then 'Book the project consultation'
        when v_kind = 'ai_application' then 'Review the project application'
        else 'Book the diagnostic call'
      end,
      jsonb_build_object('source', app.inquiry_source(v_kind), 'origin', 'site', 'first_inquiry', v_kind)
    )
    returning * into v_lead;
  else
    update public.da_leads l
       set full_name = case when coalesce(btrim(l.full_name), '') = '' then coalesce(v_name, '') else l.full_name end,
           phone = case when coalesce(btrim(l.phone), '') = '' then coalesce(v_phone, '') else l.phone end,
           company_name = case when coalesce(btrim(l.company_name), '') = '' then coalesce(v_company, '') else l.company_name end,
           ghl_contact_id = case when coalesce(btrim(l.ghl_contact_id), '') = '' then coalesce(v_ghl, '') else l.ghl_contact_id end,
           -- A new request reopens a lead that was closed out, except a won one.
           stage = case
             when v_kind <> 'discovery' and l.stage in ('Disqualified', 'Closed Lost', 'Recycled', 'Application Abandoned', 'Step 1 Captured') then v_stage
             else l.stage
           end,
           payload = coalesce(l.payload, '{}'::jsonb) || jsonb_build_object('last_inquiry', v_kind, 'last_inquiry_at', now())
     where l.id = v_lead.id
    returning * into v_lead;
  end if;

  insert into public.site_inquiry (id, kind, lead_id, email, full_name, company, phone, answers)
  values (v_id, v_kind, v_lead.id, v_email, v_name, v_company, v_phone, v_answers)
  on conflict (id) do nothing;

  return v_lead.id;
end;
$$;

-- 3. Idempotent project application -------------------------------------------

-- Called by the app with the service role. p carries inquiry_id (the browser's
-- submission id), email, full_name, company, answers, attribution, assessment,
-- dedupe_key and submitted_at. Returns {lead_id, inquiry_id, duplicate,
-- assessment}. A duplicate is never written twice.
create or replace function public.site_record_project_application(p jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_email text := lower(btrim(coalesce(p ->> 'email', '')));
  v_key text := nullif(left(btrim(coalesce(p ->> 'dedupe_key', '')), 128), '');
  v_attribution jsonb := case when jsonb_typeof(p -> 'attribution') = 'object' then p -> 'attribution' else '{}'::jsonb end;
  v_assessment jsonb := case when jsonb_typeof(p -> 'assessment') = 'object' then p -> 'assessment' else null end;
  v_submitted timestamptz;
  v_existing public.site_inquiry;
  v_lead uuid;
begin
  begin
    v_id := nullif(p ->> 'inquiry_id', '')::uuid;
  exception when invalid_text_representation then
    raise exception 'invalid: the inquiry id must be a uuid' using errcode = '23514';
  end;
  if v_id is null then
    raise exception 'invalid: an inquiry id is required' using errcode = '23514';
  end if;
  if position('@' in v_email) <= 1 or length(v_email) > 320 then
    raise exception 'invalid: an email is required' using errcode = '23514';
  end if;
  if pg_column_size(v_attribution) > 8192 then
    raise exception 'invalid: attribution is too large' using errcode = '23514';
  end if;
  begin
    v_submitted := coalesce(nullif(p ->> 'submitted_at', '')::timestamptz, now());
  exception when others then
    v_submitted := now();
  end;

  -- Concurrent retries of one submission, and two submissions of the same
  -- application, wait for each other instead of both inserting.
  perform pg_advisory_xact_lock(hashtextextended('site_project_application:id:' || v_id::text, 0));
  if v_key is not null then
    perform pg_advisory_xact_lock(hashtextextended('site_project_application:key:' || v_key, 0));
  end if;

  select * into v_existing from public.site_inquiry where id = v_id;
  if v_existing.id is not null then
    if v_existing.kind <> 'ai_application' then
      raise exception 'conflict: that inquiry id belongs to another form' using errcode = '23505';
    end if;
    return jsonb_build_object(
      'lead_id', v_existing.lead_id,
      'inquiry_id', v_existing.id,
      'duplicate', true,
      'assessment', v_existing.assessment
    );
  end if;

  if v_key is not null then
    select * into v_existing
      from public.site_inquiry
     where kind = 'ai_application'
       and dedupe_key = v_key
       and created_at > now() - interval '24 hours'
     order by created_at desc
     limit 1;
    if v_existing.id is not null then
      return jsonb_build_object(
        'lead_id', v_existing.lead_id,
        'inquiry_id', v_existing.id,
        'duplicate', true,
        'assessment', v_existing.assessment
      );
    end if;
  end if;

  v_lead := public.site_capture_inquiry(
    p || jsonb_build_object('kind', 'ai_application', 'inquiry_id', v_id::text, 'phone', null)
  );

  update public.site_inquiry
     set attribution = v_attribution,
         assessment = v_assessment,
         dedupe_key = v_key,
         submitted_at = v_submitted
   where id = v_id;

  return jsonb_build_object(
    'lead_id', v_lead,
    'inquiry_id', v_id,
    'duplicate', false,
    'assessment', v_assessment
  );
end;
$$;

-- 4. Rate limit ----------------------------------------------------------------

-- Project applications stored from one hashed connection in the last minutes.
create or replace function public.site_project_recent_count(p_ip_hash text, p_minutes int)
returns int
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::int
    from public.site_inquiry i
   where i.kind = 'ai_application'
     and coalesce(p_ip_hash, '') <> ''
     and i.attribution ->> 'ip_hash' = p_ip_hash
     and i.created_at > now() - make_interval(mins => greatest(1, least(coalesce(p_minutes, 10), 1440)));
$$;

revoke all on function app.inquiry_source(text) from public, anon, authenticated;
revoke all on function public.site_capture_inquiry(jsonb) from public, anon, authenticated;
grant execute on function public.site_capture_inquiry(jsonb) to service_role;
revoke all on function public.site_record_project_application(jsonb) from public, anon, authenticated;
grant execute on function public.site_record_project_application(jsonb) to service_role;
revoke all on function public.site_project_recent_count(text, int) from public, anon, authenticated;
grant execute on function public.site_project_recent_count(text, int) to service_role;

-- 5. Measurement ---------------------------------------------------------------

-- Anonymous events from app/site/components/analytics.ts. No names, emails or
-- answers: the API validates and drops anything that looks like an email.
create table if not exists public.site_event (
  id bigserial primary key,
  at timestamptz not null default now(),
  session text check (session is null or length(session) <= 64),
  name text not null check (length(name) <= 64),
  path text check (path is null or length(path) <= 200),
  props jsonb not null default '{}'::jsonb,
  channel text check (channel is null or length(channel) <= 32),
  campaign text check (campaign is null or length(campaign) <= 120)
);

create index if not exists site_event_name_at_idx on public.site_event (name, at desc);

alter table public.site_event enable row level security;
revoke all on public.site_event from public, anon, authenticated;
grant select, insert on public.site_event to service_role;
grant usage, select on sequence public.site_event_id_seq to service_role;

-- Per-day (UTC) funnel for the project application. Event counts are distinct
-- sessions. Bookings come only from booking records with a confirmed status
-- (booked, rescheduled, held or no-show; never cancelled), made after the
-- application, joined to the application's lead or email. Clicks never count.
create or replace view public.site_project_funnel
with (security_invoker = true) as
with ev as (
  select (e.at at time zone 'utc')::date as day,
         count(distinct e.session) filter (where e.name = 'page_view') as visitor_sessions,
         count(distinct e.session) filter (
           where e.name = 'page_view' and e.path in ('/discuss', '/discuss/', '/site/discuss', '/site/discuss/')
         ) as discuss_sessions,
         count(distinct e.session) filter (where e.name = 'application_start') as application_starts,
         count(distinct e.session) filter (where e.name = 'application_completed') as applications_completed_events,
         count(distinct e.session) filter (where e.name = 'booking_view') as booking_views
    from public.site_event e
   group by 1
),
apps as (
  select (i.created_at at time zone 'utc')::date as day,
         count(*) as applications,
         count(*) filter (where i.assessment ->> 'classification' = 'priority_consultation') as priority_consultation,
         count(*) filter (where i.assessment ->> 'classification' = 'standard_consultation') as standard_consultation,
         count(*) filter (where i.assessment ->> 'classification' = 'additional_review') as additional_review,
         count(*) filter (where i.assessment ->> 'classification' = 'early_stage') as early_stage,
         count(*) filter (where i.assessment ->> 'classification' = 'out_of_scope') as out_of_scope,
         count(*) filter (
           where exists (
             select 1
               from public.booking_message_bookings b
               join public.booking_message_people pe on pe.id = b.person_id
              where b.status in ('booked', 'rescheduled', 'held', 'no_show')
                and b.created_at >= i.created_at
                and (pe.da_lead_id = i.lead_id or (i.email <> '' and lower(pe.email) = lower(i.email)))
           )
         ) as confirmed_bookings
    from public.site_inquiry i
   where i.kind = 'ai_application'
   group by 1
)
select coalesce(ev.day, apps.day) as day,
       coalesce(ev.visitor_sessions, 0) as visitor_sessions,
       coalesce(ev.discuss_sessions, 0) as discuss_sessions,
       coalesce(ev.application_starts, 0) as application_starts,
       coalesce(ev.applications_completed_events, 0) as applications_completed_events,
       coalesce(apps.applications, 0) as applications,
       coalesce(apps.priority_consultation, 0) as priority_consultation,
       coalesce(apps.standard_consultation, 0) as standard_consultation,
       coalesce(apps.additional_review, 0) as additional_review,
       coalesce(apps.early_stage, 0) as early_stage,
       coalesce(apps.out_of_scope, 0) as out_of_scope,
       coalesce(ev.booking_views, 0) as booking_views,
       coalesce(apps.confirmed_bookings, 0) as confirmed_bookings
  from ev
  full outer join apps on apps.day = ev.day;

revoke all on public.site_project_funnel from public, anon, authenticated;
grant select on public.site_project_funnel to service_role;
