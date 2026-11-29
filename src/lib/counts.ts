import type { Status } from './status'
import type { Stats } from '../services/reports'

/** Totals for a list of reports, by status. */
export function countByStatus(reports: { status: Status }[]): Stats {
  const counts: Stats = { total: reports.length, pending: 0, in_progress: 0, resolved: 0 }
  for (const r of reports) counts[r.status] += 1
  return counts
}
