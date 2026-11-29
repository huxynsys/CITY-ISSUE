import { Link, useParams } from 'react-router-dom'
import ReportSummary from '../components/ReportSummary'
import { useReportDetail } from '../hooks/useReportDetail'

export default function ReportDetail() {
  const { id = '' } = useParams()
  const { state } = useReportDetail(id)

  return (
    <div className="space-y-6">
      <Link to="/dashboard" className="inline-flex min-h-11 items-center underline">Back to my reports</Link>
      {state.kind === 'loading' && <p role="status">Loading report…</p>}
      {state.kind === 'error' && (
        <p role="alert" className="rounded-lg bg-pending-bg p-3 text-pending">Could not load this report. Please try again.</p>
      )}
      {state.kind === 'missing' && <h1 className="text-2xl font-semibold">Report not found</h1>}
      {state.kind === 'ready' && (
        <>
          <h1 className="text-2xl font-semibold">Report details</h1>
          <ReportSummary report={state.report} updates={state.updates} />
        </>
      )}
    </div>
  )
}
