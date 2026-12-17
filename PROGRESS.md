# Progress
## Works (verified)
- Tasks 1-8 and 10-12 built: landing, report form with duplicate warning, citizen dashboard and detail, admin gate, list, filters, status workflow with evidence, public map.
- New `src/pages/About.tsx` (route `/about`, header link) with mission, vision, reportable categories, how it works, values and a Report button. New `About.test.tsx`.
- Sign in and sign up (Supabase Auth, email and password): `services/auth.ts`, `useAuth`, `/signin`, `/signup`, header links, Sign out, `user_id` on new reports, "My reports" merges account and browser reports. Plan updated (task 13, R9).
- `npm run test -- --run`: 35 files, 185 tests pass. `npm run lint`: clean. `npm run build`: succeeds (the missing-About build error is fixed).
- Earlier checks: live Supabase rules (anon can update only status/updated_at, delete refused, bucket limits), 320px layouts, secrets only in git-ignored `.env.local` and `dist/`.
## In progress
- Task 9 deploy: hosting is Netlify only. `vercel.json` is removed; `netlify.toml` now has the build, SPA redirect and security headers (moved from Vercel). Waiting on the user to deploy and test the live URL.
## Broken or blocked
- User: run `supabase/migrations/003_user_id.sql` and enable the Email provider in Supabase. Until then, signed-in users cannot submit reports (the insert includes `user_id`). Auth is untested against live Supabase.
- User: run `supabase/migrations/002_limit_insert_columns.sql`, and optionally `supabase/seed.sql`.
- About page not yet viewed in a browser. Heading says "Street Issues" (as supplied) while the body says "City Issues".
- Not yet done against live data: a real submit, a status change, an evidence upload, coloured markers.
- Netlify headers are untested until the next deploy; check the browser console for CSP errors on the map and photos.
