import { Link } from 'react-router-dom'
import { CircleCheck } from 'lucide-react'
import { primaryButton, secondaryButton } from './ui'

export default function ReportSuccess({ reportNumber }: { reportNumber: string }) {
  return (
    <section className="space-y-4 rounded-xl border border-line bg-surface p-6 shadow-sm" aria-live="polite">
      <CircleCheck aria-hidden="true" className="h-8 w-8 text-resolved" />
      <h1 className="text-2xl font-semibold">Report submitted</h1>
      <p className="text-muted">Keep this report ID to follow your report:</p>
      <p className="break-all text-2xl font-semibold" data-testid="report-number">
        {reportNumber}
      </p>
      <div className="flex flex-wrap gap-3">
        <Link to="/dashboard" className={primaryButton}>
          Go to my dashboard
        </Link>
        <Link to="/report" reloadDocument className={secondaryButton}>
          Report another issue
        </Link>
      </div>
    </section>
  )
}
