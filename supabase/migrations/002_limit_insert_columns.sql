-- Narrows anonymous inserts to the columns the app actually sends.
-- Without this, anyone with the anon key could set id, status, created_at or updated_at on insert.
-- Run once in the Supabase SQL editor after 001_init.sql.
-- Undo: grant insert on public.reports, public.report_updates to anon, authenticated;

revoke insert on public.reports from anon, authenticated;
grant insert (report_number, title, description, category, image_url, latitude, longitude)
  on public.reports to anon, authenticated;

revoke insert on public.report_updates from anon, authenticated;
grant insert (report_id, status, comment, evidence_url)
  on public.report_updates to anon, authenticated;
