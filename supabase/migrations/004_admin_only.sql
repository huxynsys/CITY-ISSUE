-- Real admin protection. Run once in the Supabase SQL editor AFTER the matching app version is deployed:
-- the old passcode admin stops working once this is applied.
--
-- An admin is a Supabase Auth user whose app_metadata contains {"role":"admin"}.
-- Users cannot edit app_metadata themselves; it is set only in the SQL editor (see the end of this file).
--
-- Undo: restore the policies below to their 001/002 definitions:
--   drop policy "reports_update_status" on public.reports;
--   create policy "reports_update_status" on public.reports for update to anon, authenticated using (true) with check (true);
--   drop policy "report_updates_insert" on public.report_updates;
--   create policy "report_updates_insert" on public.report_updates for insert to anon, authenticated with check (true);
create or replace function public.is_admin() returns boolean
language sql stable as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
$$;
-- Only admins change a report's status.
drop policy if exists "reports_update_status" on public.reports;
create policy "reports_update_status" on public.reports
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
revoke update (status, updated_at) on public.reports from anon;
revoke update on public.reports from anon;
-- History rows: admins write any row. Everyone else may only write the automatic first row.
drop policy if exists "report_updates_insert" on public.report_updates;
create policy "report_updates_insert" on public.report_updates
  for insert to anon, authenticated
  with check (
    public.is_admin()
    or (status = 'pending' and comment = 'Report submitted' and evidence_url is null)
  );
-- Make someone an admin (they must sign up first, then sign out and in again):
-- update auth.users
--   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'
--   where email = 'admin@example.com';
