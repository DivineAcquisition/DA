-- Leads reported by a client's own systems: one row per lead.
--
-- Bay Area Cleaning Pros posts every Facebook Lead Ads lead (Zapier → its
-- facebook-lead edge function → /api/webhooks/client-leads). Data collection
-- only: nothing is emailed. Leads are matched to client_win (by the Facebook
-- lead id the win carries, else email or phone) to show which campaigns,
-- ad sets, ads and forms turn into paid bookings.

create table if not exists public.client_lead (
  id uuid primary key default gen_random_uuid(),
  case_file_id uuid not null references public.client_case_file (id) on delete cascade,
  -- Which system reported it, e.g. 'bacp_facebook_lead_ads'.
  source text not null,
  -- The client's id for the lead (Facebook's leadgen id); a redelivery is a no-op.
  external_id text not null,
  -- Where the lead came from on the client side, e.g. facebook_lead_ads.
  channel text,
  lead_created_at timestamptz not null,
  -- Facebook test leads (Lead Ads Testing Tool, Zapier tests). Left out of the views.
  is_test boolean not null default false,
  full_name text,
  first_name text,
  last_name text,
  email text,
  phone text,
  phone_digits text generated always as (nullif(right(regexp_replace(coalesce(phone, ''), '\D', '', 'g'), 10), '')) stored,
  city text,
  region text,
  postal_code text,
  platform text,
  is_organic boolean,
  page_id text,
  form_id text,
  form_name text,
  campaign_id text,
  campaign_name text,
  adset_id text,
  adset_name text,
  ad_id text,
  ad_name text,
  -- The form's other questions, keyed by field name.
  answers jsonb not null default '{}'::jsonb,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (case_file_id, source, external_id)
);

create index if not exists client_lead_case_file_created_idx on public.client_lead (case_file_id, lead_created_at desc);
create index if not exists client_lead_email_idx on public.client_lead (case_file_id, email);
create index if not exists client_lead_phone_idx on public.client_lead (case_file_id, phone_digits);

alter table public.client_lead enable row level security;

drop policy if exists client_lead_staff_read on public.client_lead;
create policy client_lead_staff_read on public.client_lead
  for select to authenticated
  using (app.is_admin() or app.is_manager());

revoke all on public.client_lead from anon;
grant select on public.client_lead to authenticated;
grant all on public.client_lead to service_role;

-- Daily lead counts per client, campaign and form.
create or replace view public.client_lead_daily
with (security_invoker = true) as
select
  l.case_file_id,
  c.slug as client_slug,
  (l.lead_created_at at time zone 'America/Chicago')::date as day,
  l.campaign_name,
  l.form_name,
  count(*)::int as leads,
  count(*) filter (where l.is_organic)::int as organic_leads
from public.client_lead l
join public.client_case_file c on c.id = l.case_file_id
where not l.is_test
group by 1, 2, 3, 4, 5;

grant select on public.client_lead_daily to authenticated;

-- Each lead with the first win it turned into: the win that carries its
-- Facebook lead id, else the first win on or after the lead with the same
-- email or phone.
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
       else round(extract(epoch from (w.won_at - l.lead_created_at)) / 86400.0, 1) end as days_to_win
from public.client_lead l
join public.client_case_file c on c.id = l.case_file_id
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

-- Lead → win conversion per client and campaign.
create or replace view public.client_lead_campaign
with (security_invoker = true) as
select
  case_file_id,
  client_slug,
  coalesce(campaign_name, '(unknown)') as campaign_name,
  count(*)::int as leads,
  count(win_id)::int as wins,
  round(100.0 * count(win_id) / nullif(count(*), 0), 1) as win_rate_pct,
  coalesce(sum(win_amount), 0)::numeric(12, 2) as booking_value,
  min(lead_created_at) as first_lead_at,
  max(lead_created_at) as last_lead_at
from public.client_lead_outcome
group by 1, 2, 3;

grant select on public.client_lead_campaign to authenticated;

notify pgrst, 'reload schema';
