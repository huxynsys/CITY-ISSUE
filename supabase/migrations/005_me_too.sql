-- "Me too" votes on reports. One vote per signed-in user per report.
-- Run once in the Supabase SQL editor after 001-004. Safe to run again.
-- Undo: drop view public.report_vote_counts; drop table public.report_votes;
create table if not exists public.report_votes (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (report_id, user_id)
);
create index if not exists report_votes_report_id_idx on public.report_votes (report_id);
alter table public.report_votes enable row level security;
revoke all on public.report_votes from anon, authenticated;
grant select on public.report_votes to authenticated;
grant insert (report_id, user_id) on public.report_votes to authenticated;
-- People can see only their own votes, and add a vote only as themselves. No update, no delete.
drop policy if exists "report_votes_select_own" on public.report_votes;
create policy "report_votes_select_own" on public.report_votes
  for select to authenticated using (user_id = auth.uid());
drop policy if exists "report_votes_insert_own" on public.report_votes;
create policy "report_votes_insert_own" on public.report_votes
  for insert to authenticated with check (user_id = auth.uid());
-- Public counts without exposing who voted. The view runs with its owner's rights.
create or replace view public.report_vote_counts as
  select report_id, count(*)::int as votes from public.report_votes group by report_id;
grant select on public.report_vote_counts to anon, authenticated;
