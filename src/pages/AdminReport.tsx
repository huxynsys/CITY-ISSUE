import { Link, useParams } from 'react-router-dom'
import AdminGate from '../components/AdminGate'
import ReportSummary from '../components/ReportSummary'
import StatusChangeForm from '../components/StatusChangeForm'
import { useReportDetail } from '../hooks/useReportDetail'

function AdminReportDetail() {
  const { id = '' } = useParams()
  const { state, reload } = useReportDetail(id)

  return (
    <div className="space-y-6">
      <Link to="/admin" className="inline-flex min-h-11 items-center underline">Back to all reports</Link>
      {state.kind === 'loading' && <p role="status">Loading report…</p>}
      {state.kind === 'error' && (
        <p role="alert" className="rounded-lg bg-pending-bg p-3 text-pending">Could not load this report. Please try again.</p>
      )}
      {state.kind === 'missing' && <h1 className="text-2xl font-semibold">Report not found</h1>}
      {state.kind === 'ready' && (
        <>
          <h1 className="text-2xl font-semibold">Admin report details</h1>
          <StatusChangeForm key={state.report.status} report={state.report} onChanged={reload} />
          <ReportSummary report={state.report} updates={state.updates} />
        </>
      )}
    </div>
  )
}

export default function AdminReport() {
  return (
    <AdminGate>
      <AdminReportDetail />
    </AdminGate>
  )
}
