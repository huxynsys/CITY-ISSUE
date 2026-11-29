export const STATUSES = ['pending', 'in_progress', 'resolved'] as const

export type Status = (typeof STATUSES)[number]

export const STATUS_LABELS: Record<Status, string> = {
  pending: 'Pending',
  in_progress: 'In progress',
  resolved: 'Resolved',
}

export function isStatus(value: unknown): value is Status {
  return typeof value === 'string' && (STATUSES as readonly string[]).includes(value)
}

/** The only status that may follow `from`, or null when `from` is final. */
export function nextStatus(from: Status): Status | null {
  const i = STATUSES.indexOf(from)
  return STATUSES[i + 1] ?? null
}

/** One step forward only: no skipping, no going back, no staying put. */
export function canTransition(from: Status, to: Status): boolean {
  return nextStatus(from) === to
}

export const MAX_COMMENT_LENGTH = 1000

export interface StatusChange {
  from: Status
  to: Status
  comment: string
  hasEvidence: boolean
}

/**
 * The one place the workflow rules live. Returns an error message, or null when allowed:
 * one step forward only, a comment for every change, and an "after" photo to resolve.
 */
export function validateStatusChange({ from, to, comment, hasEvidence }: StatusChange): string | null {
  if (!canTransition(from, to)) {
    return `A report cannot move from ${STATUS_LABELS[from]} to ${STATUS_LABELS[to]}.`
  }
  const text = comment.trim()
  if (text.length === 0) return 'Add a comment explaining this change.'
  if (text.length > MAX_COMMENT_LENGTH) return `Comment must be at most ${MAX_COMMENT_LENGTH} characters.`
  if (to === 'resolved' && !hasEvidence) return 'Add an "after" photo as evidence before resolving.'
  return null
}

/** Tailwind theme-token classes for status-coloured map markers (SVG fill and stroke). */
export const STATUS_MARKER_CLASSES: Record<Status, string> = {
  pending: 'fill-pending stroke-pending',
  in_progress: 'fill-progress stroke-progress',
  resolved: 'fill-resolved stroke-resolved',
}
