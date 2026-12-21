-- Run this SQL in your Supabase Dashboard -> SQL Editor
-- Creates the central content store synced by Pragnotsav 2K27 ContentContext & AdminPage.

create table if not exists public.fest_content (
  id text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.fest_content enable row level security;

-- Public read access so every visitor sees live fest updates
drop policy if exists "Public read fest_content" on public.fest_content;
create policy "Public read fest_content"
  on public.fest_content
  for select
  to anon, authenticated
  using (true);

-- Allow Admin panel updates using the configured client key
-- (Switch to authenticated-only policies once Supabase Auth is enabled)
drop policy if exists "Client upsert fest_content" on public.fest_content;
create policy "Client upsert fest_content"
  on public.fest_content
  for insert
  to anon, authenticated
  with check (id = 'pragnotsav_2k27');

drop policy if exists "Client update fest_content" on public.fest_content;
create policy "Client update fest_content"
  on public.fest_content
  for update
  to anon, authenticated
  using (id = 'pragnotsav_2k27')
  with check (id = 'pragnotsav_2k27');
