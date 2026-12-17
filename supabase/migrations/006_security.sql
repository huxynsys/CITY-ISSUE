-- Security hardening. Run once in the Supabase SQL editor after 001-005 (needs is_admin() from 004). Safe to run again.
-- Undo (see the end of this file for the exact statements).

-- 1. Photo URLs must point at our own storage bucket, in the right folder.
--    NOT VALID: applies to new rows only, so existing rows (for example demo seed data) are untouched.
alter table public.reports drop constraint if exists reports_image_url_ours;
alter table public.reports add constraint reports_image_url_ours
  check (image_url ~ '^https://[^/]+/storage/v1/object/public/report-images/reports/[0-9a-f-]{36}\.(jpg|png|webp)$')
  not valid;
alter table public.report_updates drop constraint if exists report_updates_evidence_url_ours;
alter table public.report_updates add constraint report_updates_evidence_url_ours
  check (evidence_url is null
    or evidence_url ~ '^https://[^/]+/storage/v1/object/public/report-images/evidence/[0-9a-f-]{36}\.(jpg|png|webp)$')
  not valid;

-- 2. Storage: anyone may add report photos, only admins may add evidence photos.
drop policy if exists "report_images_insert" on storage.objects;
drop policy if exists "report_images_insert_reports" on storage.objects;
create policy "report_images_insert_reports" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'report-images' and (storage.foldername(name))[1] = 'reports');
drop policy if exists "report_images_insert_evidence" on storage.objects;
create policy "report_images_insert_evidence" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'report-images' and (storage.foldername(name))[1] = 'evidence' and public.is_admin());

-- 3. Rate limit on new reports: at most 10 per minute across the site, 20 per hour per signed-in user.
create or replace function public.limit_report_rate() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.reports where created_at > now() - interval '1 minute') >= 10 then
    raise exception 'rate_limited' using errcode = '54000';
  end if;
  if new.user_id is not null
     and (select count(*) from public.reports
          where user_id = new.user_id and created_at > now() - interval '1 hour') >= 20 then
    raise exception 'rate_limited' using errcode = '54000';
  end if;
  return new;
end;
$$;
drop trigger if exists reports_rate_limit on public.reports;
create trigger reports_rate_limit before insert on public.reports
  for each row execute function public.limit_report_rate();

-- Undo:
--   alter table public.reports drop constraint reports_image_url_ours;
--   alter table public.report_updates drop constraint report_updates_evidence_url_ours;
--   drop trigger reports_rate_limit on public.reports; drop function public.limit_report_rate();
--   drop policy "report_images_insert_reports" on storage.objects;
--   drop policy "report_images_insert_evidence" on storage.objects;
--   create policy "report_images_insert" on storage.objects
--     for insert to anon, authenticated with check (bucket_id = 'report-images');
