-- Optional demo data: six sample reports around Lahore with history.
-- Run in the Supabase SQL editor AFTER 001_init.sql. Safe to run twice (fixed ids, on conflict do nothing).
-- Dates are fixed (Pakistan time, +05) so each date matches its SI-YYYYMMDD ID.
-- Images are served by the app itself from /public/sample, so no uploads are needed.

insert into public.reports
  (id, report_number, title, description, category, image_url, latitude, longitude, status, created_at, updated_at)
values
  ('11111111-1111-4111-8111-000000000001', 'SI-20250110-PT7K', 'Deep pothole at the crossing',
   'A deep pothole in the left lane. Motorbikes swerve to avoid it, especially at night.',
   'pothole', '/sample/pothole.svg', 31.5497, 74.3436, 'pending',
   '2025-01-10 09:15+05', '2025-01-10 09:15+05'),
  ('11111111-1111-4111-8111-000000000002', 'SI-20250111-GB3M', 'Garbage not collected for a week',
   'Garbage is piling up next to the market entrance and the smell is getting worse.',
   'garbage', '/sample/garbage.svg', 31.5204, 74.3587, 'in_progress',
   '2025-01-11 10:30+05', '2025-01-12 14:00+05'),
  ('11111111-1111-4111-8111-000000000003', 'SI-20250112-WL8Q', 'Water pipe leaking onto the road',
   'Clean water has been leaking from a pipe under the pavement since Monday.',
   'water_leak', '/sample/water-leak.svg', 31.4697, 74.2728, 'pending',
   '2025-01-12 08:45+05', '2025-01-12 08:45+05'),
  ('11111111-1111-4111-8111-000000000004', 'SI-20250113-SL4R', 'Streetlight out on a dark lane',
   'The only streetlight on this lane has not worked for two weeks. The lane is fully dark.',
   'streetlight', '/sample/streetlight.svg', 31.5820, 74.3294, 'resolved',
   '2025-01-13 19:20+05', '2025-01-16 21:00+05'),
  ('11111111-1111-4111-8111-000000000005', 'SI-20250114-DR6N', 'Drain blocked after rain',
   'The roadside drain is blocked with plastic and water stands on the road after rain.',
   'drainage', '/sample/drainage.svg', 31.5000, 74.3200, 'in_progress',
   '2025-01-14 07:50+05', '2025-01-15 11:10+05'),
  ('11111111-1111-4111-8111-000000000006', 'SI-20250115-SW2H', 'Sewer overflowing near houses',
   'Sewage water is overflowing from a manhole into the street in front of the houses.',
   'sewerage', '/sample/sewerage.svg', 31.4805, 74.3960, 'pending',
   '2025-01-15 16:40+05', '2025-01-15 16:40+05')
on conflict (id) do nothing;

insert into public.report_updates (id, report_id, status, comment, evidence_url, created_at)
values
  ('22222222-2222-4222-8222-000000000001', '11111111-1111-4111-8111-000000000001', 'pending', 'Report submitted', null, '2025-01-10 09:15+05'),
  ('22222222-2222-4222-8222-000000000002', '11111111-1111-4111-8111-000000000002', 'pending', 'Report submitted', null, '2025-01-11 10:30+05'),
  ('22222222-2222-4222-8222-000000000003', '11111111-1111-4111-8111-000000000002', 'in_progress', 'Sanitation team informed. Pickup scheduled.', null, '2025-01-12 14:00+05'),
  ('22222222-2222-4222-8222-000000000004', '11111111-1111-4111-8111-000000000003', 'pending', 'Report submitted', null, '2025-01-12 08:45+05'),
  ('22222222-2222-4222-8222-000000000005', '11111111-1111-4111-8111-000000000004', 'pending', 'Report submitted', null, '2025-01-13 19:20+05'),
  ('22222222-2222-4222-8222-000000000006', '11111111-1111-4111-8111-000000000004', 'in_progress', 'Electrician assigned to replace the bulb and wiring.', null, '2025-01-14 10:00+05'),
  ('22222222-2222-4222-8222-000000000007', '11111111-1111-4111-8111-000000000004', 'resolved', 'New LED fitted and tested at night.', '/sample/streetlight-fixed.svg', '2025-01-16 21:00+05'),
  ('22222222-2222-4222-8222-000000000008', '11111111-1111-4111-8111-000000000005', 'pending', 'Report submitted', null, '2025-01-14 07:50+05'),
  ('22222222-2222-4222-8222-000000000009', '11111111-1111-4111-8111-000000000005', 'in_progress', 'Drain cleaning crew on the way.', null, '2025-01-15 11:10+05'),
  ('22222222-2222-4222-8222-000000000010', '11111111-1111-4111-8111-000000000006', 'pending', 'Report submitted', null, '2025-01-15 16:40+05')
on conflict (id) do nothing;
