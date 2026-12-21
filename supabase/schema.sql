-- Run this SQL in your Supabase Dashboard -> SQL Editor
-- Creates the central content store synced by Pragnotsav 2K27 ContentContext & AdminPage.

create table if not exists public.fest_content (
  id text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.fest_content enable row level security;

revoke all on public.fest_content from anon, authenticated;
grant usage on schema public to anon, authenticated;
grant select on public.fest_content to anon, authenticated;
grant insert, update on public.fest_content to authenticated;

-- Public read access so every visitor sees live fest updates
drop policy if exists "Public read fest_content" on public.fest_content;
create policy "Public read fest_content"
  on public.fest_content
  for select
  to anon, authenticated
  using (true);

-- Clean up prior open client policies if present
drop policy if exists "Client upsert fest_content" on public.fest_content;
drop policy if exists "Client update fest_content" on public.fest_content;

-- Single-user Sys Admin write access (authenticated via Supabase Auth)
drop policy if exists "Sys Admin insert fest_content" on public.fest_content;
create policy "Sys Admin insert fest_content"
  on public.fest_content
  for insert
  to authenticated
  with check (
    id = 'pragnotsav_2k27'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'karripraneeth.23.cse@anits.edu.in'
  );

drop policy if exists "Sys Admin update fest_content" on public.fest_content;
create policy "Sys Admin update fest_content"
  on public.fest_content
  for update
  to authenticated
  using (
    id = 'pragnotsav_2k27'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'karripraneeth.23.cse@anits.edu.in'
  )
  with check (
    id = 'pragnotsav_2k27'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'karripraneeth.23.cse@anits.edu.in'
  );
