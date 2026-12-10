-- Speed-to-lead on client leads: opt-in to the assigned Sales Operator's first
-- contact.
--
-- Opt-in is client_lead.lead_created_at, the moment the person submitted the
-- Facebook lead form. First contact is the first time the assigned operator
-- taps Call, Text or Email (or "Mark contacted") in the new-lead email. Each
-- button is a private link (client_lead_link) that records the tap
-- (client_lead_touch) and then opens the phone, messages or mail app. The
-- first tap stamps client_lead.first_contact_at once; speed_to_lead_seconds is
-- generated from the two timestamps, so it cannot be typed in.

alter table public.client_lead
  add column if not exists first_contact_at timestamptz,
  add column if not exists first_contact_operator_id uuid references public.operator (id) on delete set null,
  add column if not exists first_contact_action text,
  add column if not exists speed_to_lead_seconds integer generated always as (
    case
      when first_contact_at is null then null
      else greatest(0, floor(extract(epoch from (first_contact_at - lead_created_at))))::integer
    end
  ) stored;

comment on column public.client_lead.first_contact_at is
  'First Call, Text, Email or Mark contacted tap by the assigned operator, from the new-lead email. Stamped once.';
comment on column public.client_lead.speed_to_lead_seconds is
  'Generated: first_contact_at minus lead_created_at (opt-in). Never entered by hand.';

create index if not exists client_lead_awaiting_contact_idx on public.client_lead (case_file_id, lead_created_at)
  where first_contact_at is null and not is_test;

-- One private link per lead and operator. The token is the credential.
create table if not exists public.client_lead_link (
  token text primary key check (token ~ '^[0-9a-f]{48}$'),
  lead_id uuid not null references public.client_lead (id) on delete cascade,
  operator_id uuid not null references public.operator (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (lead_id, operator_id)
);

alter table public.client_lead_link enable row level security;
revoke all on public.client_lead_link from anon, authenticated;
grant all on public.client_lead_link to service_role;

-- Every tap, append only: the evidence under first_contact_at.
create table if not exists public.client_lead_touch (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.client_lead (id) on delete cascade,
  -- No ON DELETE action: a set-null would be an update, which the table refuses.
  operator_id uuid references public.operator (id),
  action text not null check (action in ('call', 'text', 'email', 'contacted')),
  occurred_at timestamptz not null default now(),
  user_agent text
);

create index if not exists client_lead_touch_lead_idx on public.client_lead_touch (lead_id, occurred_at);

drop trigger if exists client_lead_touch_no_update on public.client_lead_touch;
create trigger client_lead_touch_no_update before update on public.client_lead_touch
  for each row execute function app.forbid_mutation();

alter table public.client_lead_touch enable row level security;

drop policy if exists client_lead_touch_staff_read on public.client_lead_touch;
create policy client_lead_touch_staff_read on public.client_lead_touch
  for select to authenticated
  using (app.is_admin() or app.is_manager());

revoke all on public.client_lead_touch from anon;
grant select on public.client_lead_touch to authenticated;
grant all on public.client_lead_touch to service_role;

-- The lead's outcome, now with its speed-to-lead (columns appended).
create or replace view public.client_lead_outcome
with (security_invoker = true) as
select
  l.id as lead_id,
  l.case_file_id,
  c.slug as client_slug,
  l.lead_created_at,
  l.full_name,
  l.email,
  l.phone,
  l.campaign_name,
  l.adset_name,
  l.ad_name,
  l.form_name,
  w.id as win_id,
  w.won_at,
  w.amount as win_amount,
  w.service as win_service,
  case when w.id is null then null
       else round(extract(epoch from (w.won_at - l.lead_created_at)) / 86400.0, 1) end as days_to_win,
  l.assigned_operator_id,
  op.name as assigned_operator_name,
  l.assigned_at,
  l.notified_at,
  l.first_contact_at,
  l.first_contact_action,
  l.speed_to_lead_seconds
from public.client_lead l
join public.client_case_file c on c.id = l.case_file_id
left join public.operator op on op.id = l.assigned_operator_id
left join lateral (
  select cw.id, cw.won_at, cw.amount, cw.service
    from public.client_win cw
   where cw.case_file_id = l.case_file_id
     and (
       cw.attribution ->> 'facebook_lead_id' = l.external_id
       or (
         cw.won_at >= l.lead_created_at - interval '1 day'
         and (
           (l.email is not null and lower(cw.customer_email) = l.email)
           or (l.phone_digits is not null
               and right(regexp_replace(coalesce(cw.customer_phone, ''), '\D', '', 'g'), 10) = l.phone_digits)
         )
       )
     )
   order by (cw.attribution ->> 'facebook_lead_id' = l.external_id) desc nulls last, cw.won_at
   limit 1
) w on true
where not l.is_test;

grant select on public.client_lead_outcome to authenticated;

-- Per lead: opt-in, when the team was emailed, the rep's first contact.
create or replace view public.client_lead_speed
with (security_invoker = true) as
select
  o.lead_id,
  o.case_file_id,
  o.client_slug,
  o.assigned_operator_id,
  coalesce(o.assigned_operator_name, '(unassigned)') as operator_name,
  o.full_name,
  o.phone,
  o.lead_created_at as opted_in_at,
  o.notified_at,
  case when o.notified_at is null then null
       else greatest(0, floor(extract(epoch from (o.notified_at - o.lead_created_at))))::int end as delivery_seconds,
  o.first_contact_at,
  o.first_contact_action,
  o.speed_to_lead_seconds,
  case when o.speed_to_lead_seconds is null then null
       when o.speed_to_lead_seconds < 3600
         then (o.speed_to_lead_seconds / 60) || 'm ' || lpad((o.speed_to_lead_seconds % 60)::text, 2, '0') || 's'
       else (o.speed_to_lead_seconds / 3600) || 'h ' || lpad(((o.speed_to_lead_seconds % 3600) / 60)::text, 2, '0') || 'm'
  end as speed_to_lead,
  case when o.first_contact_at is not null then 'contacted' else 'waiting' end as status,
  case when o.first_contact_at is null
       then floor(extract(epoch from (now() - o.lead_created_at)))::int end as waiting_seconds,
  o.campaign_name,
  o.win_id
from public.client_lead_outcome o;

grant select on public.client_lead_speed to authenticated;

-- Lead → win conversion and speed-to-lead per client and assigned operator.
create or replace view public.client_lead_operator
with (security_invoker = true) as
select
  case_file_id,
  client_slug,
  assigned_operator_id,
  coalesce(assigned_operator_name, '(unassigned)') as operator_name,
  count(*)::int as leads,
  count(win_id)::int as wins,
  round(100.0 * count(win_id) / nullif(count(*), 0), 1) as win_rate_pct,
  coalesce(sum(win_amount), 0)::numeric(12, 2) as booking_value,
  max(lead_created_at) as last_lead_at,
  count(first_contact_at)::int as contacted,
  (count(*) - count(first_contact_at))::int as awaiting_contact,
  (percentile_cont(0.5) within group (order by speed_to_lead_seconds))::int as median_speed_seconds,
  round(avg(speed_to_lead_seconds))::int as avg_speed_seconds,
  round(100.0 * count(*) filter (where speed_to_lead_seconds <= 300) / nullif(count(*), 0), 1) as within_5_min_pct,
  round(100.0 * count(*) filter (where speed_to_lead_seconds <= 900) / nullif(count(*), 0), 1) as within_15_min_pct,
  round(100.0 * count(*) filter (where speed_to_lead_seconds <= 3600) / nullif(count(*), 0), 1) as within_60_min_pct
from public.client_lead_outcome
group by 1, 2, 3, 4;

grant select on public.client_lead_operator to authenticated;

-- The same per rep and day (Central time), to watch the trend.
create or replace view public.client_lead_speed_daily
with (security_invoker = true) as
select
  case_file_id,
  client_slug,
  (opted_in_at at time zone 'America/Chicago')::date as day,
  assigned_operator_id,
  operator_name,
  count(*)::int as leads,
  count(first_contact_at)::int as contacted,
  (percentile_cont(0.5) within group (order by speed_to_lead_seconds))::int as median_speed_seconds,
  round(avg(speed_to_lead_seconds))::int as avg_speed_seconds,
  max(speed_to_lead_seconds) as slowest_seconds,
  round(100.0 * count(*) filter (where speed_to_lead_seconds <= 300) / nullif(count(*), 0), 1) as within_5_min_pct
from public.client_lead_speed
group by 1, 2, 3, 4, 5;

grant select on public.client_lead_speed_daily to authenticated;

notify pgrst, 'reload schema';
