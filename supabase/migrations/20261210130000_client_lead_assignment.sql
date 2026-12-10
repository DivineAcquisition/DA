-- Every client lead is assigned to one Sales Operator placed on the account
-- and emailed to the placed team (the assignee in To, the rest in Cc).
--
-- Assignment is a rotation: the placed operator who was assigned a lead for
-- this client least recently gets the next one. assign_client_lead() takes a
-- per-client advisory lock so two leads arriving together never land on the
-- same operator by accident, and is a no-op for a lead already assigned.

alter table public.client_lead
  add column if not exists assigned_operator_id uuid references public.operator (id) on delete set null,
  add column if not exists assigned_at timestamptz,
  add column if not exists notified_at timestamptz,
  add column if not exists notified_operator_ids uuid[] not null default '{}';

create index if not exists client_lead_assignee_idx on public.client_lead (case_file_id, assigned_operator_id, assigned_at desc);

create or replace function public.assign_client_lead(p_lead_id uuid, p_operator_ids uuid[])
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_case_file uuid;
  v_current uuid;
  v_pick uuid;
begin
  select l.case_file_id, l.assigned_operator_id
    into v_case_file, v_current
    from public.client_lead l
   where l.id = p_lead_id;
  if v_case_file is null then
    return null;
  end if;
  if v_current is not null then
    return v_current;
  end if;
  if p_operator_ids is null or cardinality(p_operator_ids) = 0 then
    return null;
  end if;

  perform pg_advisory_xact_lock(hashtextextended('client_lead_assign:' || v_case_file::text, 0));

  -- Least recently assigned first; never-assigned operators first of all, in
  -- the order given.
  select o.id
    into v_pick
    from unnest(p_operator_ids) with ordinality as o (id, position)
    left join lateral (
      select max(l.assigned_at) as last_at
        from public.client_lead l
       where l.case_file_id = v_case_file
         and l.assigned_operator_id = o.id
    ) last on true
   order by last.last_at asc nulls first, o.position
   limit 1;

  update public.client_lead
     set assigned_operator_id = v_pick,
         assigned_at = now()
   where id = p_lead_id
     and assigned_operator_id is null
  returning assigned_operator_id into v_current;

  if v_current is null then
    select l.assigned_operator_id into v_current from public.client_lead l where l.id = p_lead_id;
  end if;
  return v_current;
end;
$$;

revoke all on function public.assign_client_lead(uuid, uuid[]) from public, anon, authenticated;
grant execute on function public.assign_client_lead(uuid, uuid[]) to service_role;

-- The outcome view gains the assignee (new columns go last).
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
  l.assigned_at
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

-- Lead → win conversion per client and assigned operator.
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
  max(lead_created_at) as last_lead_at
from public.client_lead_outcome
group by 1, 2, 3, 4;

grant select on public.client_lead_operator to authenticated;

notify pgrst, 'reload schema';
