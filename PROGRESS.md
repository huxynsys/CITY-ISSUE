# Progress
## Works (verified)
- Security audit: no secrets in git (only `.env.example` tracked), source, docs or `.kiro/`. `.env.local` is git-ignored. The anon key decodes to role `anon`.
- `vercel.json` has CSP, HSTS, nosniff, frame, referrer and permissions headers. Checked: valid JSON, no inline scripts in `index.html`.
- `npm run test -- --run` (122 tests, 26 files pass), `npm run lint` (clean), `npm run build` (succeeds, no chunk-size warning).
- Route code-splitting: all pages except Landing load on demand (`App.tsx`, `Layout.tsx`). Main JS 683 kB to 498 kB; Leaflet is a separate 152 kB chunk. All 7 route tests pass. Not checked in a browser.
- Code in `src/` includes the landing page, report form, citizen dashboard, admin gate and admin services, with tests.
## In progress
- Task status in `tasks.md` is not ticked. The last recorded task was 6 (citizen dashboard). Task 7 (admin gate and list) code exists but I have not confirmed it is finished. Waiting for "go". Security fixes plan (003 migration, file-signature check) also waits for "go".
## Broken or blocked
- Pages not opened in a browser. Headers not checked on a live deploy. Real submit, map tiles and Supabase are unchecked.
- `VITE_ADMIN_PASSCODE` ships in the browser bundle, and the database lets anyone with the anon key change report status. Real fix is Supabase Auth plus stricter policies (needs your approval).
- Git: remote `origin` is set to huxynsys/CITY-ISSUE; I have not confirmed a push succeeded.
