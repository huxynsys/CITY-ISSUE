import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import LookupForm from '../components/LookupForm'
import ReportCard from '../components/ReportCard'
import StatCard from '../components/StatCard'
import { countByStatus } from '../lib/counts'
import { useMyReportIds } from '../hooks/useMyReportIds'
import { listReportsByNumbers } from '../services/reports'
import type { Report } from '../types/report'

export default function Dashboard() {
  const { ids } = useMyReportIds()
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(ids.length > 0)
  const [error, setError] = useState('')

  useEffect(() => {
    if (ids.length === 0) return
    let active = true
    listReportsByNumbers(ids)
      .then((list) => active && setReports(list))
      .catch(() => active && setError('Could not load your reports. Please try again.'))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [ids])

  const counts = countByStatus(reports)
  const show = !loading && !error

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">My reports</h1>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="Total" value={show ? counts.total : null} />
        <StatCard label="Pending" value={show ? counts.pending : null} />
        <StatCard label="In progress" value={show ? counts.in_progress : null} />
        <StatCard label="Resolved" value={show ? counts.resolved : null} />
      </div>

      <LookupForm />

      {loading && <p role="status">Loading your reports…</p>}
      {error && <p role="alert" className="rounded-lg bg-pending-bg p-3 text-pending">{error}</p>}
      {show && reports.length === 0 && (
        <div className="rounded-xl border border-line bg-surface p-6 text-center">
          <p className="mb-3">You have not reported anything on this device yet.</p>
          <Link to="/report" className="inline-flex min-h-11 items-center rounded-lg bg-brand px-5 font-semibold text-ink hover:bg-soft">
            Report an Issue
          </Link>
        </div>
      )}
      {show && reports.length > 0 && (
        <ul className="space-y-3">
          {reports.map((r) => (
            <ReportCard key={r.id} report={r} />
          ))}
        </ul>
      )}
    </div>
  )
}
