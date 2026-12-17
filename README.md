# City Issues

**Report It. Track It. Fix It.**

City Issues lets citizens report neighbourhood problems such as potholes, garbage and water leaks with a photo and a map pin, and follow each report until it is fixed. Administrators filter, prioritise and update reports in one shared dashboard, and a report is only marked Resolved with evidence.

## Stack
React, Vite, TypeScript, Tailwind CSS, Supabase (Postgres and Storage), Leaflet with OpenStreetMap, Netlify.

## Run it
1. Create a free Supabase project. Run the SQL files in `supabase/migrations/` in order (`001_init.sql`, then `002_limit_insert_columns.sql`, `003_user_id.sql`, then `004_admin_only.sql` once the matching app version is deployed, then `005_me_too.sql`, then `006_security.sql`).
2. Copy `.env.example` to `.env.local` and fill in the values.
3. Install and start:
   ```
   npm install
   npm run dev
   ```
4. Other commands: `npm run test -- --run`, `npm run lint`, `npm run build`.

## Environment variables
| Name | Purpose |
|---|---|
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase public anon key |

## Security limits (MVP)
- Admins are Supabase Auth users with `app_metadata.role = admin`, set only in the SQL editor. Migration `004` makes the database reject status changes and history rows from anyone else.
- Row Level Security lets anonymous users read and insert reports and updates, and change only `status` and `updated_at` on reports. Anyone who knows the API could change a report's status. There is no delete for anonymous users.
- Photos are checked by their real first bytes (JPEG, PNG or WebP only), re-encoded to JPEG and shrunk to 1600 px in the browser before upload. This is a browser-side defence; the bucket limits are the server-side backstop.
- Photo URLs must be our own storage paths, only admins can upload evidence photos, and new reports are rate-limited (10 per minute site-wide, 20 per hour per signed-in user). Error messages shown to users never contain raw database text. CI (`.github/workflows/ci.yml`) runs tests, lint, build and `npm audit`.
- Storage bucket `report-images` is public read, anonymous insert only, 5 MB, JPEG/PNG/WebP only.
- Never put the `service_role` key in the browser or in this repo.

## Deploy (Netlify)
1. Push the repo to GitHub. Check first that `git status` lists no `.env` file other than `.env.example`.
2. In Netlify, choose Add new site, Import an existing project, and pick the repo. Build `npm run build`, publish `dist` (both are set in `netlify.toml`).
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under Site configuration, Environment variables, then trigger a new deploy.
4. `netlify.toml` sends every path to `index.html`, so links such as `/admin/reports/...` work on reload. It also sets the security headers (CSP, HSTS, frame and content-type protection).

## Project layout
`src/pages` (routes), `src/components`, `src/hooks`, `src/lib` (status rules, report numbers, distance), `src/services` (the only code that calls Supabase), `supabase/migrations`.

## Demo data
Optional: run `supabase/seed.sql` in the Supabase SQL editor after the migration. It adds six sample reports around Lahore, with history and one resolved report that has an "after" photo. Their pictures are simple placeholder images served from `public/sample/`. It is safe to run twice. Sample reports are not listed on "My reports", because that page shows only IDs saved in your browser. Open one by typing its ID, for example `SI-20250110-PT7K`, into the lookup box.

## Demo script
About five minutes. Use a phone-sized window for steps 2 to 4 and a desktop window for the rest.

1. **Landing (`/`).** Read the tagline. Point at the impact numbers, which come from the database. Click **Report an Issue**.
2. **Report (`/report`).** Press **Submit report** with an empty form to show the messages next to each field. Upload a photo, choose Pothole, enter a title and description, and tap the map near an existing pothole (for example near 31.5497, 74.3436 with the seed data). The yellow "Similar open reports nearby" box appears. It is advisory, so submit anyway.
3. **Success.** Note the report ID (`CI-YYYYMMDD-XXXX`) and click **Go to my dashboard**.
4. **My reports (`/dashboard`).** Show the counts and the new report with a Pending badge. Open it to show the photo, map and history.
5. **Admin (`/admin`).** Sign in with the admin account (a non-admin sees "Admins only"). Show the statistics, then filter by category and by status together.
6. **Status workflow.** Open the new report. Try **Move to In progress** with no comment to show it is blocked. Add a comment and move it. Then try **Move to Resolved** without an "after" photo (blocked), and finish with a comment and a photo.
7. **Back to the citizen.** Open the report from `/dashboard`. The history shows the admin comments and the "after" photo.
8. **Public map (`/map`).** Show the coloured markers and the legend, and open a popup.

Before the demo: open the live URL once so the first load is not cold, check that the two env vars are set in Netlify, and keep two photos under 5 MB ready on the device.

## Roadmap after the MVP
Supabase Auth and roles, notifications, AI category suggestion, duplicate merging, analytics.
# CITY-ISSUE
