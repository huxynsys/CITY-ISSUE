import { Link } from 'react-router-dom'
import StatusBadge from './StatusBadge'
import { CATEGORY_LABELS } from '../lib/constants'
import type { Report } from '../types/report'

export default function ReportCard({ report }: { report: Report }) {
  return (
    <li>
      <Link
        to={`/reports/${report.report_number}`}
        className="block min-h-11 rounded-xl border border-line bg-surface p-4 shadow-sm hover:bg-soft"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="break-all font-semibold">{report.report_number}</span>
          <StatusBadge status={report.status} />
        </div>
        <p className="mt-1">{report.title}</p>
        <p className="text-sm text-muted">
          {CATEGORY_LABELS[report.category]} · {new Date(report.created_at).toLocaleDateString()}
        </p>
      </Link>
    </li>
  )
}
