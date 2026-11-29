# Progress

## Works (verified)
- Tasks 1-5: scaffold, status/report-number logic, landing page, report services, report form.
- Task 6 citizen dashboard: `/dashboard` (stat cards, list with StatusBadge, ID lookup, empty/loading/error states) and `/reports/:id` (photo, map, history with comments and after photo). Report IDs in the URL are the public report number (SI-...). Tests with services and map mocked.
- `npm run test -- --run` (73 tests pass), `npm run lint` (clean), `npm run build` (succeeds).
- `.env.local` has all three variables; git ignores it.

## In progress
- Task 6 done. Task 7 (admin gate and list) starts on "go".

## Broken or blocked
- Pages not opened in a browser; real submit, map tiles and dashboard against live Supabase are unchecked.
- Bash install hook not yet seen firing inside Kiro.
