# Tasks: Street Issues MVP

Budget: 147 minutes of build time, plus 30 minutes for polish and demo prep (177 of 180 minutes, 3 spare).
Each task leaves the app running, with tests, lint and build passing. Start the next task only after the user says "go".
Tasks marked **[USER]** need an action from you.

- [x] 1. Scaffold the app (12 min)
  - Vite + React + TypeScript, Tailwind with the palette tokens, Lucide, react-router, Vitest + Testing Library.
  - Layout with header and footer, empty route pages, `.env.example`, `.gitignore`.
  - Test: the router renders each route. _Requirements: Non-functional_

- [x] 2. Database and domain logic (12 min)
  - **[USER]** Create the Supabase project and give me the URL and anon key in `.env.local`. Run the SQL in the SQL editor.
  - Write `supabase/migrations/001_init.sql` (tables, constraints, indexes, RLS, storage bucket), `types/report.ts`, `lib/status.ts`, `lib/reportNumber.ts`, `services/supabase.ts`.
  - Tests for status transitions and report numbers. _Requirements: R5, R2_

- [x] 3. Landing page (12 min)
  - Hero, Report button, How It Works, categories, footer, impact stats via `getStats` with a safe fallback.
  - Tests: sections render, stats fallback on error. _Requirements: R1_

- [x] 4. Report services (12 min)
  - `services/storage.ts` (type and size checks, upload), `services/reports.ts` (`createReport` with retry, `getReportByNumber`, `getStats`), `services/updates.ts` (first update row).
  - Tests with Supabase mocked, covering the invalid file, the duplicate number retry and the failure case. _Requirements: R2_

- [x] 5. Report form (15 min)
  - `/report` form, `MapPicker`, "use my location", lat/long fields, validation messages, success screen with report ID, ID saved in `localStorage`.
  - Tests: validation, successful submit, error keeps the data. _Requirements: R2_

- [x] 6. Citizen dashboard (12 min)
  - `/dashboard`: stat cards, report list with `StatusBadge`, detail with history, ID lookup, empty and error states.
  - Tests: counts, empty state, lookup. _Requirements: R3_

- [x] 7. Admin gate and list (15 min)
  - Passcode gate, all-reports list, stats, category and status filters (combinable), responsive table-to-cards.
  - Tests: wrong passcode, filters, stats. _Requirements: R4_

- [x] 8. Admin report detail and status change (15 min)
  - `/admin/reports/:id`: photo, details, map, history timeline, status change with a required comment, enforced transitions.
  - Tests: allowed and blocked transitions, a missing comment, history refresh. _Requirements: R4, R5_

- [ ] 9. Deploy checkpoint (10 min)
  - **[USER]** Push to GitHub, import into Netlify, add the three env vars. `netlify.toml` holds the build, SPA redirect and security headers.
  - Verify the live URL end to end with the main flow. _Requirements: Non-functional_

- [x] 10. Resolution evidence (10 min)
  - Resolve requires a comment and an "after" photo. Store `evidence_url`, show it on admin and citizen views.
  - Tests: blocked without a photo, success with one. _Requirements: R6_

- [x] 11. Public map (12 min)
  - `/map` with status-coloured markers, popups, legend, explicit marker icons, link in the header.
  - Tests: marker count and colours, with Leaflet mocked. _Requirements: R7_

- [x] 12. Duplicate warning (10 min)
  - `lib/distance.ts`, nearby open same-category reports within 100 m shown in the form, advisory only.
  - Tests: distance maths, filtering, the warning shown or hidden. _Requirements: R8_

- [x] 13. User sign in and sign up (added after the MVP list)
  - Supabase Auth, email and password. `services/auth.ts`, `useAuth`, `/signin`, `/signup`, header links and Sign out. Reporting stays open without an account.
  - Signed-in reports store `user_id`; "My reports" merges account reports with the IDs saved in the browser.
  - **[USER]** Run `supabase/migrations/003_user_id.sql`, enable the Email provider, and decide on email confirmation (off for the demo).
  - Tests: validation, auth service, sign in and sign up pages, header links, dashboard merge, `user_id` on create.
- [x] 14. Real admin protection (replaces the passcode)
  - `/admin` and `/admin/reports/:id` need a signed-in user with `app_metadata.role = admin`. Signed out goes to `/signin`; non-admins see "Admins only"; admins land on `/admin` after sign in.
  - `supabase/migrations/004_admin_only.sql`: `is_admin()`, status updates and non-initial history rows admin-only.
  - Removed the passcode gate, `adminAuth.ts`, `useAdminUnlocked` and `VITE_ADMIN_PASSCODE`.
  - **[USER]** Deploy this version, run `004`, sign up the admin email, run the SQL that sets the role, sign in again.
- [x] 15. Safer photos, "me too" votes, SEO
  - `lib/processImage.ts`: checks the real file type from its first bytes, then re-encodes to JPEG at most 1600 px (drops hidden data and EXIF). Used by `uploadImage` for report and evidence photos.
  - "Me too": `005_me_too.sql`, `services/votes.ts`, `useVotes`, `MeTooButton`. One vote per signed-in user. Shown in the duplicate warning, the report page and the admin list (count only, no sorting yet).
  - Report IDs now start with `CI-`; old `SI-` IDs still work. SEO and social tags and a favicon in `index.html`.
  - **[USER]** Run `005_me_too.sql`.
- [x] 16. Security hardening
  - `006_security.sql`: photo URLs must be our own storage paths (new rows), evidence uploads admin-only, report rate limit trigger.
  - `lib/errors.ts` hides raw database errors. Sign up needs 10+ characters and no common passwords; sign in is unchanged for old accounts. Generic sign-up failure message.
  - COOP and CORP headers, CI workflow with `npm audit`, `npm audit fix` (0 vulnerabilities).
  - **[USER]** Run `006_security.sql`; delete `VITE_ADMIN_PASSCODE` from `.env.local` and Netlify; optional: turn on captcha under Supabase Authentication, Attack Protection.
## Then: polish and demo prep (30 min, not in the task list above)
Mobile check at 320px, fix the demo data, write the README Demo script, run the reviewer agent, final deploy check.

## If time runs short, cut in this order
12, then 11, then the ID lookup in 6. Never cut tests, task 9 or the passcode gate.
