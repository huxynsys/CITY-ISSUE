export interface DbError {
  message?: string
  code?: string
}

/**
 * Turns a database or storage error into a message that is safe to show. The raw text can name tables,
 * columns and policies, so it is never passed to the page. Known cases get a specific message.
 */
export function safeMessage(error: DbError | null | undefined, fallback: string): string {
  const text = error?.message ?? ''
  if (text.includes('rate_limited')) return 'Too many reports right now. Please wait a minute and try again.'
  if (/jwt expired/i.test(text)) return 'Your session expired. Please sign in again.'
  if (error?.code === '42501' || /row-level security|permission denied/i.test(text)) {
    return 'You do not have permission to do that.'
  }
  return fallback
}

export function safeError(error: DbError | null | undefined, fallback: string): Error {
  return new Error(safeMessage(error, fallback))
}
