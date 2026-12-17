-- Links a report to the signed-in user who filed it. Anonymous reports keep user_id null.
-- Run once in the Supabase SQL editor after 001 and 002. Safe to run again.
-- Also enable the Email provider under Authentication > Providers.
-- Undo: alter table public.reports drop column user_id;
--       then recreate "reports_insert" as in 001_init.sql.
alter table public.reports
  add column if not exists user_id uuid references auth.users (id) on delete set null;
create index if not exists reports_user_id_idx on public.reports (user_id);
grant insert (user_id) on public.reports to anon, authenticated;
-- A user can only attach their own id. Anonymous inserts must leave it null.
drop policy if exists "reports_insert" on public.reports;
create policy "reports_insert" on public.reports
  for insert to anon, authenticated
  with check (status = 'pending' and (user_id is null or user_id = auth.uid()));
