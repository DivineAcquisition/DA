-- Wins reported by a client's own systems: one row per paid booking.
--
-- Bay Area Cleaning Pros reports every paid booking (deposit or full) from its
-- booking-conversion edge function to /api/webhooks/client-wins. Only wins are
-- collected here — no leads, quotes or abandoned checkouts. Each win is emailed
-- to the Sales Operators placed on the account (notified_at / notified_operator_ids).

create table if not exists public.client_win (
  id uuid primary key default gen_random_uuid(),
  case_file_id uuid not null references public.client_case_file (id) on delete cascade,
  -- Which system reported it, e.g. 'bacp_booking'.
  source text not null,
  -- The client's own id for the booking; a redelivery is a no-op.
  external_id text not null,
  -- The client's human-facing reference, e.g. BACP-7K2M9Q.
  reference text,
  won_at timestamptz not null,
  -- Booking value, what was collected at booking, and what is still due.
  amount numeric(12, 2),
  collected numeric(12, 2),
  balance_due numeric(12, 2),
  currency text not null default 'USD',
  service text,
  service_type text,
  frequency text,
  is_recurring boolean not null default false,
  home_size text,
  service_date date,
  service_window text,
  customer_name text,
  customer_email text,
  customer_phone text,
  city text,
  region text,
  postal_code text,
  -- How it was booked on the client side: web, internal, ...
  channel text,
  promo_code text,
  attribution jsonb not null default '{}'::jsonb,
  payload jsonb not null default '{}'::jsonb,
  notified_at timestamptz,
  notified_operator_ids uuid[] not null default '{}',
  created_at timestamptz not null default now(),
  unique (case_file_id, source, external_id)
);

create index if not exists client_win_case_file_won_idx on public.client_win (case_file_id, won_at desc);

alter table public.client_win enable row level security;

drop policy if exists client_win_staff_read on public.client_win;
create policy client_win_staff_read on public.client_win
  for select to authenticated
  using (app.is_admin() or app.is_manager());

revoke all on public.client_win from anon;
grant select on public.client_win to authenticated;
grant all on public.client_win to service_role;

-- Daily roll-up for reporting: wins, booking value and cash collected per client.
create or replace view public.client_win_daily
with (security_invoker = true) as
select
  w.case_file_id,
  c.slug as client_slug,
  (w.won_at at time zone 'America/Chicago')::date as day,
  count(*)::int as wins,
  count(*) filter (where w.is_recurring)::int as recurring_wins,
  coalesce(sum(w.amount), 0)::numeric(12, 2) as booking_value,
  coalesce(sum(w.collected), 0)::numeric(12, 2) as collected
from public.client_win w
join public.client_case_file c on c.id = w.case_file_id
group by 1, 2, 3;

grant select on public.client_win_daily to authenticated;

notify pgrst, 'reload schema';
