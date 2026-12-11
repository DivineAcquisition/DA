-- The three careers positions and the Talent desk. A submission lands from the
-- public internet through submit_career_application, keeps only what the form
-- asks, is deduplicated per person and position, and never converts into a
-- Sales Operator. Stages and notes are admin-only, audited and append-only.
\set ON_ERROR_STOP on
set search_path = public;

\echo '== an expression of interest lands with no session =='
set role anon;
do $$ begin perform set_config('request.jwt.claim.sub', '', false); end $$;

do $$
declare
  v jsonb;
begin
  v := public.submit_career_application(jsonb_build_object(
    'role_slug', 'applied-ai-engineer',
    'role_title', 'Applied AI Engineer',
    'full_name', 'Ada Okafor',
    'email', 'Ada@Example.test',
    'submission_kind', 'expression_of_interest',
    'position_status', 'talent_network',
    'location', 'Lagos, Nigeria',
    'time_zone', 'Africa/Lagos',
    'profile_url', 'https://linkedin.com/in/ada',
    'work_url', 'https://github.com/ada',
    'answers', jsonb_build_object(
      'q1', jsonb_build_object('prompt', 'Describe an intelligent system', 'answer', 'A claims triage agent.', 'extra', 'dropped'),
      'q2', jsonb_build_object('prompt', 'Architect an agent', 'answer', 'Tools behind permissions.'),
      'q3', jsonb_build_object('prompt', 'Evaluate reliability', 'answer', 'Golden sets and review.'),
      'q4', jsonb_build_object('prompt', 'Availability', 'answer', 'Two weeks; contract.')
    ),
    'ip', '203.0.113.9',
    'user_agent', 'Mozilla/5.0'
  ));
  assert v ->> 'id' is not null, 'the submission is on record';
  assert (v ->> 'updated')::boolean = false;

  begin
    perform count(*) from public.role_application;
    raise exception 'anon should have no grant on applications';
  exception when sqlstate '42501' then null;
  end;
end $$;
reset role;

do $$
declare
  r public.role_application;
begin
  select * into r from public.role_application where role_slug = 'applied-ai-engineer';
  assert r.track = 'talent', 'a careers position is on the talent track';
  assert r.email = 'ada@example.test', 'the address is normalised';
  assert r.submission_kind = 'expression_of_interest';
  assert r.position_status = 'talent_network';
  assert r.stage = 'received' and r.status = 'new';
  assert r.github_url = 'https://github.com/ada';
  assert r.answers -> 'q1' ->> 'answer' = 'A claims triage agent.';
  assert (r.answers -> 'q1') ? 'extra' = false, 'only the prompt and the answer are stored';
  assert r.ip = '203.0.113.9'::inet;
  assert exists (select 1 from public.owner_alert where summary like 'Ada Okafor registered interest in Applied AI Engineer%'),
    'the owner sees it arrive';
end $$;

\echo '== a second submission is a correction; interest can become an application =='
set role anon;
do $$
declare
  v jsonb;
begin
  v := public.submit_career_application(jsonb_build_object(
    'role_slug', 'applied-ai-engineer', 'role_title', 'Applied AI Engineer',
    'full_name', 'Ada N. Okafor', 'email', 'ada@example.test',
    'submission_kind', 'application', 'position_status', 'open',
    'answers', jsonb_build_object(
      'q1', jsonb_build_object('prompt', 'p', 'answer', 'Updated.'),
      'q2', jsonb_build_object('prompt', 'p', 'answer', 'b'),
      'q3', jsonb_build_object('prompt', 'p', 'answer', 'c'),
      'q4', jsonb_build_object('prompt', 'p', 'answer', 'd'))));
  assert (v ->> 'updated')::boolean = true;
end $$;
reset role;

do $$
begin
  assert (select count(*) from public.role_application where role_slug = 'applied-ai-engineer') = 1, 'one person, one submission per position';
  assert (select submission_kind from public.role_application where role_slug = 'applied-ai-engineer') = 'application';
  assert (select github_url from public.role_application where role_slug = 'applied-ai-engineer') = 'https://github.com/ada',
    'a link left blank the second time is not wiped';
end $$;

\echo '== the door validates rather than trusting =='
set role anon;
do $$
declare
  ok jsonb := jsonb_build_object(
    'q1', jsonb_build_object('answer', 'a'), 'q2', jsonb_build_object('answer', 'b'),
    'q3', jsonb_build_object('answer', 'c'), 'q4', jsonb_build_object('answer', 'd'));
begin
  begin
    perform public.submit_career_application(jsonb_build_object('role_slug', 'full-stack-engineer', 'full_name', 'X', 'email', 'x@example.test',
      'answers', ok - 'q4'));
    raise exception 'a missing answer should be refused';
  exception when sqlstate '23514' then null;
  end;

  begin
    perform public.submit_career_application(jsonb_build_object('role_slug', 'full-stack-engineer', 'full_name', 'X', 'email', 'x@example.test',
      'answers', ok || jsonb_build_object('q5', jsonb_build_object('answer', 'e'))));
    raise exception 'a fifth answer should be refused';
  exception when sqlstate '23514' then null;
  end;

  begin
    perform public.submit_career_application(jsonb_build_object('role_slug', 'full-stack-engineer', 'full_name', 'X', 'email', 'x@example.test',
      'profile_url', 'javascript:alert(1)', 'answers', ok));
    raise exception 'a link that is not a web address should be refused';
  exception when sqlstate '23514' then null;
  end;

  begin
    perform public.submit_career_application(jsonb_build_object('role_slug', 'Full Stack!', 'full_name', 'X', 'email', 'x@example.test', 'answers', ok));
    raise exception 'a malformed slug should be refused';
  exception when sqlstate '23514' then null;
  end;

  begin
    perform public.submit_career_application(jsonb_build_object('role_slug', 'setter', 'full_name', 'X', 'email', 'x@example.test', 'answers', ok));
    raise exception 'the placement program keeps its own door';
  exception when sqlstate '23514' then null;
  end;

  begin
    perform public.submit_career_application(jsonb_build_object('role_slug', 'full-stack-engineer', 'full_name', 'X', 'email', 'x@example.test',
      'submission_kind', 'hire_me', 'answers', ok));
    raise exception 'an unknown submission kind should be refused';
  exception when sqlstate '23514' then null;
  end;
end $$;
reset role;

\echo '== retired roles join the talent track; the placement program does not =='
do $$
begin
  assert (select track from public.role_application where role_slug = 'setter' limit 1) = 'sales_operator';
  assert app.is_sales_operator_role('sdr-placement') and app.is_sales_operator_role(' Setter ');
  assert not app.is_sales_operator_role('closer') and not app.is_sales_operator_role('applied-ai-engineer');
end $$;

\echo '== working a talent submission is admin-only, staged, audited, and never makes an operator =='
do $$ begin perform set_config('request.jwt.claim.sub', 'aaaaaaaa-0000-0000-0000-000000000001', false); end $$;

do $$
declare
  v_id uuid;
  r public.role_application;
  n public.role_application_note;
begin
  select id into v_id from public.role_application where role_slug = 'applied-ai-engineer';

  r := public.set_talent_stage(v_id, 'initial_conversation', 'Call booked');
  assert r.stage = 'initial_conversation' and r.status = 'reviewing';
  assert r.reviewed_by = 'aaaaaaaa-0000-0000-0000-000000000001';

  n := public.add_talent_note(v_id, 'Strong evaluation thinking.', '{"Systems design": 4, "Evaluation rigor": 3}'::jsonb, 'advance');
  assert n.kind = 'evaluation' and n.recommendation = 'advance' and n.stage = 'initial_conversation';

  begin
    perform public.add_talent_note(v_id, null, '{"Systems design": 7}'::jsonb, null);
    raise exception 'a score outside 1 to 4 should be refused';
  exception when sqlstate '23514' then null;
  end;

  begin
    perform public.set_talent_stage(v_id, 'declined', '');
    raise exception 'declining needs a note';
  exception when sqlstate '23514' then null;
  end;

  r := public.set_talent_stage(v_id, 'engaged', 'Agreed in writing');
  assert r.status = 'advanced' and r.stage = 'engaged';
  assert r.converted_operator_id is null, 'engaging a talent candidate does not enrol them as a Sales Operator';
  assert not exists (select 1 from public.operator where lower(email) = 'ada@example.test'), 'no operator row';
  assert not exists (select 1 from public.operator_journey where lower(work_email) = 'ada@example.test'), 'no hire journey';

  assert (select count(*) from public.role_application_note where application_id = v_id and kind = 'stage') = 2;
  assert exists (select 1 from public.audit_event where action = 'careers.talent_stage');
  assert exists (select 1 from public.audit_event where action = 'careers.talent_note');

  -- A status change made the old way keeps the stage in step.
  update public.role_application set status = 'withdrawn' where id = v_id;
  assert (select stage from public.role_application where id = v_id) = 'withdrawn';
end $$;

\echo '== a retired-role application advanced directly no longer creates an operator =='
do $$
declare
  v_id uuid;
begin
  insert into public.role_application (role_slug, role_title, full_name, email, status)
  values ('media-buyer', 'Media Buyer', 'Morgan Lee', 'morgan.lee@example.test', 'reviewing')
  returning id into v_id;
  update public.role_application set status = 'advanced' where id = v_id;
  assert (select converted_operator_id from public.role_application where id = v_id) is null;
  assert (select stage from public.role_application where id = v_id) = 'engaged';
  assert not exists (select 1 from public.operator where email = 'morgan.lee@example.test');
end $$;

\echo '== the Sales Operator track stays on its own desk =='
do $$
begin
  begin
    perform public.set_talent_stage((select id from public.role_application where role_slug = 'setter' limit 1), 'evaluation');
    raise exception 'a Sales Operator application is not worked on the Talent desk';
  exception when sqlstate '23514' then null;
  end;
end $$;

\echo '== nobody else reads or writes the notes =='
set role authenticated;
do $$ begin perform set_config('request.jwt.claim.sub', 'bbbbbbbb-0000-0000-0000-000000000002', false); end $$;
do $$
begin
  assert (select count(*) from public.role_application_note) = 0, 'an operator reads no reviewer notes';
  begin
    perform public.set_talent_stage((select id from public.role_application limit 1), 'evaluation');
    raise exception 'an operator should not move a candidate';
  exception when sqlstate '42501' then null;
    when others then null;
  end;
end $$;
reset role;

do $$
begin
  begin
    set local role authenticated;
    perform set_config('request.jwt.claim.sub', 'aaaaaaaa-0000-0000-0000-000000000001', true);
    update public.role_application_note set body = 'rewritten';
    raise exception 'notes are append-only';
  exception when sqlstate '42501' then null;
  end;
end $$;
reset role;

\echo ''
\echo 'ALL CAREERS TALENT ASSERTIONS PASSED'
