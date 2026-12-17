import { Link } from 'react-router-dom'
import StatusBadge from './StatusBadge'
import { linkedCard, textLink } from './ui'
import { useVotes } from '../hooks/useVotes'
import { CATEGORY_LABELS } from '../lib/constants'
import type { Report } from '../types/report'

const date = (iso: string) => new Date(iso).toLocaleDateString()
const href = (r: Report) => `/admin/reports/${r.report_number}`

/** Table on desktop, cards below md. */
export default function AdminReportList({ reports }: { reports: Report[] }) {
  const { counts } = useVotes(reports.map((r) => r.id))
  return (
    <>
      <table className="hidden w-full border-collapse overflow-hidden rounded-card border-2 border-ink bg-surface md:table">
        <caption className="sr-only">Reports, newest first</caption>
        <thead className="border-b-2 border-ink text-left">
          <tr>
            <th scope="col" className="p-3">Report ID</th>
            <th scope="col" className="p-3">Title</th>
            <th scope="col" className="p-3">Category</th>
            <th scope="col" className="p-3">Status</th>
            <th scope="col" className="p-3">Me too</th>
            <th scope="col" className="p-3">Reported</th>
          </tr>
        </thead>
        <tbody>
          {reports.map((r) => (
            <tr key={r.id} className="border-t border-line transition hover:bg-soft">
              <td className="p-3">
                <Link to={href(r)} className={`${textLink} font-semibold`}>{r.report_number}</Link>
              </td>
              <td dir="auto" className="break-words p-3">{r.title}</td>
              <td className="p-3">{CATEGORY_LABELS[r.category]}</td>
              <td className="p-3"><StatusBadge status={r.status} /></td>
              <td className="p-3" data-testid="votes">{counts[r.id] ?? 0}</td>
              <td className="p-3 text-muted">{date(r.created_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="space-y-3 md:hidden" aria-label="Reports">
        {reports.map((r) => (
          <li key={r.id}>
            <Link to={href(r)} className={`${linkedCard} p-4`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="break-all font-semibold">{r.report_number}</span>
                <StatusBadge status={r.status} />
              </div>
              <p dir="auto" className="mt-1 break-words">{r.title}</p>
              <p className="text-sm text-muted">{CATEGORY_LABELS[r.category]} · {date(r.created_at)} · {counts[r.id] ?? 0} me too</p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
