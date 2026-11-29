import StatusBadge from './StatusBadge'
import { mediaFrame, staticCard } from './ui'
import type { ReportUpdate } from '../types/report'

/** Report history. Comments are rendered as plain text. */
export default function UpdateTimeline({ updates }: { updates: ReportUpdate[] }) {
  if (updates.length === 0) return <p className="text-muted">No updates yet.</p>
  return (
    <ol className="space-y-3">
      {updates.map((u) => (
        <li key={u.id} className={`${staticCard} p-4`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <StatusBadge status={u.status} />
            <time dateTime={u.created_at} className="text-sm text-muted">
              {new Date(u.created_at).toLocaleString()}
            </time>
          </div>
          <p dir="auto" className="mt-2 whitespace-pre-wrap break-words">{u.comment}</p>
          {u.evidence_url && (
            <img
              src={u.evidence_url}
              alt="After photo showing the fixed problem"
              className={`mt-2 max-h-64 max-w-full ${mediaFrame}`}
            />
          )}
        </li>
      ))}
    </ol>
  )
}
