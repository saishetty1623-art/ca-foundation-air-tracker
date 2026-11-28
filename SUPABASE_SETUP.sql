-- Run this ONCE in Supabase Dashboard -> SQL Editor.
-- Uploading this .sql file to GitHub does NOT execute it. Safe to re-run.

create table if not exists public.ca_inter_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.ca_inter_state enable row level security;

drop policy if exists "select own" on public.ca_inter_state;
drop policy if exists "insert own" on public.ca_inter_state;
drop policy if exists "update own" on public.ca_inter_state;
drop policy if exists "delete own" on public.ca_inter_state;
create policy "select own" on public.ca_inter_state for select using (auth.uid() = user_id);
create policy "insert own" on public.ca_inter_state for insert with check (auth.uid() = user_id);
create policy "update own" on public.ca_inter_state for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "delete own" on public.ca_inter_state for delete using (auth.uid() = user_id);

-- Live sync between phone / tablet / laptop
do $$
begin
  if not exists (select 1 from pg_publication_tables
                 where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'ca_inter_state') then
    alter publication supabase_realtime add table public.ca_inter_state;
  end if;
end $$;
