# City Issues

**Report It. Track It. Fix It.**

City Issues is a civic-tech web app for Lahore. Citizens report neighbourhood problems such as potholes, garbage, water leaks, broken streetlights and blocked drains with a photo and a map pin, then follow each report until it is fixed. Administrators review, filter and update reports in one dashboard. A report can only be marked **Resolved** with a comment and an "after" photo, so "fixed" claims can be checked.

## Contents

1. [Why it exists](#why-it-exists)
2. [Features](#features)
3. [Tech stack](#tech-stack)
4. [How it works](#how-it-works)
5. [Getting started](#getting-started)
6. [Environment variables](#environment-variables)
7. [Database migrations](#database-migrations)
8. [Creating the first admin](#creating-the-first-admin)
9. [Scripts and testing](#scripts-and-testing)
10. [Project structure](#project-structure)
11. [Security](#security)
12. [Deploy to Netlify](#deploy-to-netlify)
13. [Demo data and demo script](#demo-data-and-demo-script)
14. [Troubleshooting](#troubleshooting)
15. [Roadmap](#roadmap)
16. [License and credits](#license-and-credits)

## Why it exists

People in Lahore meet potholes, uncollected garbage, leaks, dead streetlights and blocked drains every day. They often do not know where to report, duplicate complaints pile up, nobody sees progress, and authorities cannot tell which problems matter most. One shared, public app closes that visibility gap.

## Features

**For citizens**
- Landing page with an intro, how it works, the categories and live impact numbers.
- Report form with photo, category, title, description and a map pin (tap the map, type coordinates, or use your location).
- Duplicate warning: open reports of the same category within 100 m are listed while you report. The warning is advisory, so you can still submit.
- "Me too" votes on similar reports (signed-in users, one vote per report).
- A unique report ID such as `CI-20250105-ABCD`, saved in the browser.
- Dashboard with totals (all, pending, in progress, resolved), the report list with status badges, and a lookup box for any report ID.
- Report page with the photo, map, and full history, including the admin's comments and the "after" photo.
- Public map of every report, coloured by status, with popups and a legend.
- Optional accounts (email and password). Reports filed while signed in are linked to the account and appear on any device.
- About page.

**For administrators**
- Admin dashboard with statistics, a report list (table on desktop, cards on phones), combinable category and status filters, and a "Me too" count per report.
- Report detail with the photo, location map and history timeline.
- Three-step status workflow: `pending` to `in_progress` to `resolved`. No skipping and no going back.
- Every status change needs a comment. Resolving also needs an "after" photo.

**Under the hood**
- Photos are checked by their real contents, shrunk and re-encoded in the browser before upload.
- Row Level Security on every table, admin-only status changes, a rate limit on new reports, and safe error messages.
- Loading, empty and error states on every data view. Works from 320 px wide.

## Tech stack

| Area | Choice |
|---|---|
| App | React 19, Vite, TypeScript (strict) |
| Styling | Tailwind CSS 4 (Vite plugin), lucide-react icons, Montserrat Alternates font |
| Routing | react-router-dom |
| Data | Supabase: Postgres, Storage, Auth |
| Maps | Leaflet and react-leaflet with OpenStreetMap tiles (no API key) |
| Tests | Vitest, React Testing Library, jsdom |
| Hosting | Netlify |

There is no custom backend. The browser talks to Supabase directly, and Row Level Security protects the data.

## How it works

```
Browser (React)
  pages -> hooks -> services (src/services, the only code that calls Supabase)
                         |
                         v
                    Supabase
      Postgres (reports, report_updates, report_votes) + RLS
      Storage  (bucket report-images, public read)
      Auth     (email and password, admin role in app_metadata)
```

**Routes**

| Path | Page | Who |
|---|---|---|
| `/` | Landing | Everyone |
| `/report` | Report form | Everyone |
| `/dashboard` | My reports | Everyone (shows browser IDs, plus account reports when signed in) |
| `/reports/:id` | Report detail | Everyone |
| `/map` | Public map | Everyone |
| `/about` | About | Everyone |
| `/signin`, `/signup` | Account forms | Everyone |
| `/admin` | Admin dashboard | Admins only |
| `/admin/reports/:id` | Admin report detail and status change | Admins only |

The header does not link to the admin pages. Admins open `/admin` directly. Signed-out visitors are sent to `/signin`, and signed-in non-admins see "Admins only".

**Report IDs** have the form `CI-YYYYMMDD-XXXX` (date plus four random characters, without look-alikes such as 0, O, 1 and I). Older `SI-` IDs from the project's earlier name are still accepted everywhere.

**Status workflow**

```
pending  -->  in_progress  -->  resolved
 (comment)     (comment)        (comment + "after" photo)
```

Each change adds a row to `report_updates`, which forms the public history of the report. Status rules live in one file, `src/lib/status.ts`.

**Citizens without accounts** keep their report IDs in `localStorage`, so "My reports" works without signing in. Signing in adds every report linked to the account.

## Getting started

**Requirements:** Node.js 20 or newer, npm, and a free [Supabase](https://supabase.com) project.

1. **Clone and install**
   ```
   git clone https://github.com/huxynsys/CITY-ISSUE.git
   cd CITY-ISSUE
   npm install
   ```
2. **Create a Supabase project.** Copy the project URL and the `anon` public key from Project Settings, API.
3. **Enable email sign-in.** In Authentication, Providers, make sure Email is on. For a demo, turn off "Confirm email" so new users can sign in at once.
4. **Configure the app.**
   ```
   cp .env.example .env.local
   ```
   Fill in the two values (see [Environment variables](#environment-variables)).
5. **Create the database.** Run the files in `supabase/migrations/` in the SQL editor, in order (see [Database migrations](#database-migrations)).
6. **Start the app.**
   ```
   npm run dev
   ```
   Open http://localhost:5173.
7. **Make an admin** (see [Creating the first admin](#creating-the-first-admin)).

## Environment variables

| Name | Purpose |
|---|---|
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase public anon key |

Both go in `.env.local`, which is never committed. `.env.example` lists the names with empty values.

Every `VITE_` variable is bundled into the browser code, so only public values belong there. **Never use the Supabase `service_role` key in this app.** It bypasses all database rules.

## Database migrations

Run these in the Supabase SQL editor, in this order. 003, 005 and 006 can be run again safely.

| File | What it does |
|---|---|
| `001_init.sql` | Tables `reports` and `report_updates`, constraints, indexes, Row Level Security, and the `report-images` storage bucket (public read, 5 MB, JPEG/PNG/WebP only) |
| `002_limit_insert_columns.sql` | Limits anonymous inserts to the columns the app sends |
| `003_user_id.sql` | Adds `reports.user_id` so signed-in reports are linked to the account |
| `004_admin_only.sql` | Adds `is_admin()` and makes status changes and history rows admin-only. **Run it only after the matching app version is deployed**, because the old passcode admin stops working once it is applied |
| `005_me_too.sql` | `report_votes` table, one vote per user per report, and a public counts view |
| `006_security.sql` | Photo URLs must be our own storage paths, admin-only evidence uploads, rate limit on new reports |

Each file has its undo steps in the comments at the top or bottom.

## Creating the first admin

An admin is a Supabase Auth user whose `app_metadata` contains `{"role": "admin"}`. Users cannot edit `app_metadata` from the browser, so nobody can promote themselves.

1. Sign up in the app with the admin email.
2. In the SQL editor, run (with your email):
   ```sql
   update auth.users
     set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'
     where email = 'admin@example.com';
   ```
3. Sign out and sign in again, so the new login token carries the role. Admins are sent to `/admin` after signing in.

## Scripts and testing

| Command | Purpose |
|---|---|
| `npm run dev` | Start the dev server (http://localhost:5173) |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | ESLint |
| `npm run test -- --run` | Run all tests once (use `npm test` for watch mode) |

Tests sit next to the code they cover. They cover:
- the pure logic (status rules, report IDs, distance, validation, image checks),
- the services, with Supabase mocked,
- pages and components with React Testing Library, with Leaflet mocked.

A change is finished when tests, lint and build all pass. The same three checks plus `npm audit` run in GitHub Actions (`.github/workflows/ci.yml`).

If the dev server says "Found another Vite dev process for this project", one is already running. Open http://localhost:5173 or stop the old process. Do not use `--bypass-lock`.

## Project structure

```
src/
  pages/        One file per route (Landing, ReportIssue, Dashboard, ReportDetail, MapPage,
                Admin, AdminReport, About, SignIn, SignUp, NotFound)
  components/   Reusable UI (Layout, AdminGate, StatusBadge, ReportCard, MapPicker, MeTooButton, ...)
  services/     All Supabase access (reports, updates, votes, storage, auth, supabase client)
  lib/          Pure logic (status, reportNumber, distance, duplicates, validation,
                authValidation, processImage, errors, adminRole, constants)
  hooks/        useAuth, useMyReportIds, useNearbyReports, useReportDetail, useVotes
  types/        Shared TypeScript types
  test/         Test setup and helpers
supabase/
  migrations/   SQL files 001 to 006
  seed.sql      Optional demo data
public/         Favicon, sample images, Netlify redirects file
.github/        CI workflow
.kiro/          Specs (requirements, design, tasks), steering rules, agents
netlify.toml    Build, SPA redirect and security headers
```

**Conventions:** pages and components never import the Supabase client directly, so auth or a backend can change without touching them. Status values and categories are defined once (`lib/status.ts`, `lib/constants.ts`). Database columns use `snake_case`, and the same names appear in the TypeScript types.

## Security

**Who can do what**

| Action | Anonymous | Signed-in user | Admin |
|---|---|---|---|
| Read reports, history, map | Yes | Yes | Yes |
| Create a report | Yes | Yes (linked to the account) | Yes |
| Vote "Me too" | No | Yes, once per report | Yes |
| Change a status, add history rows | No | No | Yes |
| Upload an "after" photo | No | No | Yes |
| Delete anything | No | No | No |

**Protections in place**
- **Row Level Security** is on for every table and is never disabled. Admin actions are enforced by the database through `is_admin()`, not only by the UI.
- **Photos** are accepted only when their first bytes show a real JPEG, PNG or WebP that matches the declared type. They are then decoded, scaled to at most 1600 px and saved again as JPEG. This drops anything hidden in the file and removes location and camera (EXIF) data. The bucket also limits size (5 MB) and type on the server. The browser check cannot replace a server-side scan, so the bucket limits stay as the backstop.
- **Photo URLs** stored in reports must point at our own storage bucket. Evidence uploads are admin-only.
- **Rate limit:** new reports are capped at 10 per minute site-wide and 20 per hour per signed-in user.
- **Input** is validated at the boundary (required fields, lengths, category and status from fixed lists, latitude and longitude ranges, file type and size), and again by database constraints.
- **Text** from users is always rendered as plain text. There is no `dangerouslySetInnerHTML`.
- **Errors** shown to users never contain raw database text. Sign-up failures are generic so they do not reveal which emails exist.
- **Passwords:** sign-up needs 10 to 72 characters and rejects common passwords. Sign-in accepts any non-empty password so older accounts still work.
- **Headers** (`netlify.toml`): Content-Security-Policy, HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and Cross-Origin Opener and Resource policies. `style-src` keeps `'unsafe-inline'` because Leaflet needs it.
- **Secrets:** nothing is hard-coded. `.env.local` is git-ignored, and CI fails if any `.env*` file other than `.env.example` is tracked. `npm audit` runs in CI.

**Known limits**
- Anyone can insert the automatic first history row ("Report submitted") on any report. It changes nothing else.
- Anonymous reporting has no captcha. For bot sign-ups, turn on a captcha under Supabase Authentication, Attack Protection (needs a Cloudflare Turnstile key).
- The "one report ID per browser" list for anonymous users lives in `localStorage` and can be cleared by the user.
- The auth session is stored in the browser, as Supabase's client does by default. The strict CSP limits the risk from injected scripts.

**Before each deploy:** check that no secret is in git (`git status` and a search of `git log -p` for key names).

## Deploy to Netlify

1. Push the repo to GitHub. Check first that `git status` lists no `.env` file other than `.env.example`.
2. In Netlify, choose Add new site, Import an existing project, and pick the repo. The build command (`npm run build`) and publish folder (`dist`) are set in `netlify.toml`.
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under Site configuration, Environment variables, then trigger a new deploy.
4. Run any migrations you have not yet applied. Run `004_admin_only.sql` only after this deploy is live.
5. Open the live site, and check the browser console on `/map` and on a report with a photo for content-security-policy errors.

`netlify.toml` sends every path to `index.html`, so links such as `/admin/reports/...` work on reload, and it sets the security headers.

## Demo data and demo script

**Demo data (optional).** Run `supabase/seed.sql` in the SQL editor after `001_init.sql`. It adds six sample reports around Lahore, with history and one resolved report that has an "after" photo. Their pictures are placeholders served from `public/sample/`. It is safe to run twice. Sample reports do not appear on "My reports", which lists only IDs saved in your browser. Open one by typing its ID, for example `SI-20250110-PT7K`, into the lookup box.

**Demo script (about five minutes).** Use a phone-sized window for steps 2 to 4 and a desktop window for the rest.

1. **Landing (`/`).** Read the tagline. Point at the impact numbers, which come from the database. Click **Report an Issue**.
2. **Report (`/report`).** Press **Submit report** with an empty form to show the messages next to each field. Upload a photo, choose Pothole, enter a title and description, and tap the map near an existing pothole (for example near 31.5497, 74.3436 with the seed data). The yellow "Similar open reports nearby" box appears, with the "Me too" option. It is advisory, so submit anyway.
3. **Success.** Note the report ID (`CI-YYYYMMDD-XXXX`) and click **Go to my dashboard**.
4. **My reports (`/dashboard`).** Show the counts and the new report with a Pending badge. Open it to show the photo, map and history.
5. **Admin (`/admin`).** Sign in with the admin account (a non-admin sees "Admins only"). Show the statistics, then filter by category and by status together.
6. **Status workflow.** Open the new report. Try **Move to In progress** with no comment to show it is blocked. Add a comment and move it. Then try **Move to Resolved** without an "after" photo (blocked), and finish with a comment and a photo.
7. **Back to the citizen.** Open the report from `/dashboard`. The history shows the admin comments and the "after" photo.
8. **Public map (`/map`).** Show the coloured markers and the legend, and open a popup.

Before the demo: open the live URL once so the first load is not cold, check that the two environment variables are set in Netlify, and keep two photos under 5 MB ready on the device.

## Troubleshooting

| Problem | Likely cause and fix |
|---|---|
| "Supabase is not configured" | `.env.local` is missing or has empty values. Fill in both variables and restart `npm run dev`. |
| Signed-in user cannot submit a report | `003_user_id.sql` has not been run. |
| "Admins only" after signing in as the admin | The role SQL was not run, or you did not sign out and in again afterwards. |
| Admin status change fails after running `004` | The deployed app is still the old passcode version. Deploy first. |
| "Me too" shows an error or 0 counts | `005_me_too.sql` has not been run. |
| Photo rejected | It must be a real JPEG, PNG or WebP of at most 5 MB. Renamed files of other types are refused. |
| "Too many reports right now" | The rate limit from `006_security.sql` was hit. Wait a minute. |
| Map tiles or photos missing on the live site | Check the browser console for content-security-policy errors, and check `netlify.toml`. |
| `Found another Vite dev process` | A dev server is already running on port 5173. Use it. |
| A test times out on a busy machine | Re-run it. Slow first loads of lazy pages can exceed the default wait. |

## Roadmap

- Email notifications when a report's status changes.
- Urdu language option.
- Admin sorting by votes and age, search, CSV export, and extra statuses (Rejected, Duplicate, Reopened).
- Captcha on sign-up and moderation of reported photos.
- AI category suggestion and duplicate merging.
- Analytics on time to fix by category and area.
- A social preview image and page URL tag for link sharing.

## License and credits

Released under the GNU General Public License v3.0. See `LICENSE`.

Map data and tiles are from [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors. Maps use [Leaflet](https://leafletjs.com). Icons are from [Lucide](https://lucide.dev).
