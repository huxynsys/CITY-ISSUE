import { TriangleAlert } from 'lucide-react'
import { Link } from 'react-router-dom'
import MeTooButton from './MeTooButton'
import StatusBadge from './StatusBadge'
import { textLink } from './ui'
import { useVotes } from '../hooks/useVotes'
import type { NearbyReport } from '../hooks/useNearbyReports'

/** Advisory only: lists similar open reports nearby. Submitting stays possible. */
export default function DuplicateWarning({ reports }: { reports: NearbyReport[] }) {
  return <div aria-live="polite">{reports.length > 0 && <WarningBox reports={reports} />}</div>
}

function WarningBox({ reports }: { reports: NearbyReport[] }) {
  const { counts, voted, signedIn, vote, error } = useVotes(reports.map((r) => r.id))
  return (
    <section aria-labelledby="dup-heading" className="space-y-2 rounded-card border-2 border-pending bg-pending-bg p-4">
      <h2 id="dup-heading" className="flex items-center gap-2 font-semibold text-ink">
        <TriangleAlert aria-hidden="true" className="h-5 w-5 text-pending" />
        Similar open reports nearby
      </h2>
      <p className="text-sm">Someone may have reported this already. Say "me too" on theirs, or submit your own.</p>
      {error && <p role="alert" className="text-sm font-semibold text-danger">{error}</p>}
      <ul className="space-y-2">
        {reports.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center gap-2">
            <Link to={`/reports/${r.report_number}`} target="_blank" rel="noreferrer" className={textLink}>
              {r.report_number}
            </Link>
            <span dir="auto" className="break-words">{r.title}</span>
            <span className="text-sm text-muted">about {Math.round(r.distance)} m away</span>
            <StatusBadge status={r.status} />
            <MeTooButton count={counts[r.id] ?? 0} voted={voted.includes(r.id)} signedIn={signedIn} onVote={() => void vote(r.id)} />
          </li>
        ))}
      </ul>
    </section>
  )
}
