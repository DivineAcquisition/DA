-- Insights for the corporate website (divineacquisition.io/insights).
--
-- Each row is one published piece: an essay hosted elsewhere, a video, or a
-- technical note. The site reads published rows at request time, so the team
-- adds, edits or withdraws an insight here without a rebuild. Nothing is
-- shown until a row is published; the page has an empty state.

create table if not exists public.site_insight (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 120),
  title text not null check (length(title) between 3 and 200),
  summary text not null check (length(summary) between 10 and 600),
  topic text not null check (topic in ('systems-intelligence', 'engineering', 'enterprise', 'philosophy')),
  format text not null default 'article' check (format in ('article', 'video', 'note')),
  -- Where the piece lives. Must be https; the site links out to it.
  url text not null check (url ~ '^https://'),
  reading_minutes smallint check (reading_minutes between 1 and 240),
  published_at timestamptz,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists site_insight_published_idx
  on public.site_insight (published_at desc)
  where is_published;

alter table public.site_insight enable row level security;

-- The website reads with the service role on the server. Anonymous clients
-- may read published rows only; nobody but the service role writes.
drop policy if exists site_insight_public_read on public.site_insight;
create policy site_insight_public_read on public.site_insight
  for select to anon, authenticated
  using (is_published and published_at is not null and published_at <= now());

revoke insert, update, delete on public.site_insight from anon, authenticated;

create or replace function public.site_insight_touch()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists site_insight_touch on public.site_insight;
create trigger site_insight_touch
  before update on public.site_insight
  for each row execute function public.site_insight_touch();
