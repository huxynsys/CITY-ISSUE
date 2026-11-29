-- Street Issues MVP: tables, constraints, indexes, Row Level Security, storage.
-- Run once in the Supabase SQL editor.

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  report_number text not null unique,
  title text not null check (char_length(title) between 3 and 120),
  description text not null check (char_length(description) between 10 and 1000),
  category text not null check (category in (
    'pothole', 'garbage', 'water_leak', 'streetlight',
    'drainage', 'sewerage', 'public_infrastructure')),
  image_url text not null,
  latitude numeric not null check (latitude between -90 and 90),
  longitude numeric not null check (longitude between -180 and 180),
  status text not null default 'pending'
    check (status in ('pending', 'in_progress', 'resolved')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.report_updates (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  status text not null check (status in ('pending', 'in_progress', 'resolved')),
  comment text not null check (char_length(comment) between 1 and 1000),
  evidence_url text,
  created_at timestamptz not null default now()
);

create index reports_status_idx on public.reports (status);
create index reports_category_idx on public.reports (category);
create index report_updates_report_id_idx on public.report_updates (report_id);

-- Row Level Security (never disabled).
alter table public.reports enable row level security;
alter table public.report_updates enable row level security;

-- Table privileges: no delete for anyone; reports can only change status and updated_at.
revoke all on public.reports from anon, authenticated;
revoke all on public.report_updates from anon, authenticated;
grant select, insert on public.reports to anon, authenticated;
grant update (status, updated_at) on public.reports to anon, authenticated;
grant select, insert on public.report_updates to anon, authenticated;

create policy "reports_select" on public.reports
  for select to anon, authenticated using (true);
create policy "reports_insert" on public.reports
  for insert to anon, authenticated with check (status = 'pending');
create policy "reports_update_status" on public.reports
  for update to anon, authenticated using (true) with check (true);

create policy "report_updates_select" on public.report_updates
  for select to anon, authenticated using (true);
create policy "report_updates_insert" on public.report_updates
  for insert to anon, authenticated with check (true);

-- Storage: public-read bucket, 5 MB, images only, anonymous insert only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('report-images', 'report-images', true, 5242880,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "report_images_insert" on storage.objects
  for insert to anon, authenticated with check (bucket_id = 'report-images');
