import ReportMap from './ReportMap'
import StatusBadge from './StatusBadge'
import UpdateTimeline from './UpdateTimeline'
import { mediaFrame } from './ui'
import { CATEGORY_LABELS } from '../lib/constants'
import type { Report, ReportUpdate } from '../types/report'

/** Photo, details, map and history of one report. User text is rendered as plain text. */
export default function ReportSummary({ report, updates }: { report: Report; updates: ReportUpdate[] }) {
  return (
    <>
      <div className="space-y-2">
        <p className="break-all font-semibold">{report.report_number}</p>
        <StatusBadge status={report.status} />
        <h2 dir="auto" className="break-words text-xl font-semibold">{report.title}</h2>
        <p className="text-sm text-muted">
          {CATEGORY_LABELS[report.category]} · {new Date(report.created_at).toLocaleDateString()}
        </p>
        <p dir="auto" className="whitespace-pre-wrap break-words">{report.description}</p>
      </div>
      <img
        src={report.image_url}
        alt={`Photo of the reported problem: ${report.title}`}
        className={`max-h-96 max-w-full ${mediaFrame}`}
      />
      <ReportMap latitude={Number(report.latitude)} longitude={Number(report.longitude)} />
      <p className="text-sm text-muted">
        Location: {Number(report.latitude).toFixed(5)}, {Number(report.longitude).toFixed(5)}
      </p>
      <section aria-labelledby="history-heading" className="space-y-3">
        <h2 id="history-heading" className="text-xl font-semibold">History</h2>
        <UpdateTimeline updates={updates} />
      </section>
    </>
  )
}
