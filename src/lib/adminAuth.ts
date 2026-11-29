/**
 * Temporary admin gate. The expected passcode ships in the browser bundle, so this only hides
 * the admin screens; it does not protect data. Supabase Auth replaces it after the MVP.
 * An empty expected passcode never unlocks, so a missing env var cannot open the admin pages.
 */
export function checkPasscode(input: string, expected: string | undefined): boolean {
  if (!expected?.trim()) return false
  return input.trim() === expected.trim()
}
