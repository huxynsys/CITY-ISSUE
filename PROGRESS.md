# Progress
## Works (verified)
- Tasks 1-8 and 10-12 built: landing, report form with duplicate warning, citizen dashboard and detail, admin gate, list, filters, status workflow with evidence, public map.
- `npm run test -- --run` (123 tests pass), `npm run lint` (clean), `npm run build` (succeeds). Admin link removed from the public header (`Layout.tsx`); `/admin` still opens the passcode gate. New `App.test.tsx` test fails on the old header, passes now. Headless Chrome on dev and preview: header shows Report, My reports, Map; no `/admin` links on `/`, `/report`, `/map`.
- Live Supabase, without writing data: anon can update only status/updated_at, delete refused, constraints active; bucket rejects non-images and files over 5 MB.
- Headless Chrome on the production build: landing, report form and dashboard at 320px, map and admin gate at desktop. Map tiles load; no horizontal scroll seen.
- Secret scan: anon key and passcode appear only in `.env.local` and the built `dist/` (both git-ignored).
- Dev server restarted, `dist/` rebuilt (`tsc -b` + build, no warnings). Headless Chrome on dev (5173) and preview (4173): wrong passcode stays locked, the current `.env.local` passcode (8 chars, saved 00:44) unlocks `/admin`, lazy-loaded admin page renders with the header, 0 page errors.
## In progress
- Task 9 deploy: `vercel.json` ready; waiting on the user to push to GitHub and import into Vercel.
## Broken or blocked
- User: run `supabase/migrations/002_limit_insert_columns.sql`, and optionally `supabase/seed.sql`.
- Not yet done against live data: a real submit, a status change, a real evidence upload, coloured markers.
