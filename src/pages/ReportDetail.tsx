import { Link, useParams } from 'react-router-dom'
import MeTooButton from '../components/MeTooButton'
import ReportSummary from '../components/ReportSummary'
import { useReportDetail } from '../hooks/useReportDetail'
import { useVotes } from '../hooks/useVotes'

export default function ReportDetail() {
  const { id = '' } = useParams()
  const { state } = useReportDetail(id)
  const reportId = state.kind === 'ready' ? state.report.id : ''
  const { counts, voted, signedIn, vote, error } = useVotes(reportId ? [reportId] : [])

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
          <MeTooButton
            count={counts[reportId] ?? 0}
            voted={voted.includes(reportId)}
            signedIn={signedIn}
            onVote={() => void vote(reportId)}
          />
          {error && <p role="alert" className="font-semibold text-danger">{error}</p>}
          <ReportSummary report={state.report} updates={state.updates} />
        </>
      )}
    </div>
  )
}
