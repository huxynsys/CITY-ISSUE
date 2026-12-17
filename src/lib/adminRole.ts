/** True when the user's app_metadata carries role "admin". Only the database owner can set it. */
export function isAdmin(user: { app_metadata?: Record<string, unknown> } | null | undefined): boolean {
  return user?.app_metadata?.role === 'admin'
}
