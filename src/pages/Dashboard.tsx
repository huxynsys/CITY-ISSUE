import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import LookupForm from '../components/LookupForm'
import ReportCard from '../components/ReportCard'
import StatCard from '../components/StatCard'
import { primaryButton } from '../components/ui'
import { countByStatus } from '../lib/counts'
import { useMyReportIds } from '../hooks/useMyReportIds'
import { useAuth } from '../hooks/useAuth'
import { listMyReports, listReportsByNumbers } from '../services/reports'
import type { Report } from '../types/report'

export default function Dashboard() {
  const { ids } = useMyReportIds()
  const { user, loading: authLoading } = useAuth()
  const userId = user?.id
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    if (authLoading) return
    let active = true
    // Reports saved in this browser plus, when signed in, every report filed under the account.
    Promise.all([ids.length > 0 ? listReportsByNumbers(ids) : Promise.resolve<Report[]>([]), userId ? listMyReports(userId) : Promise.resolve<Report[]>([])])
      .then(([local, account]) => {
        if (!active) return
        const byId = new Map([...local, ...account].map((r) => [r.id, r]))
        setReports([...byId.values()].sort((a, b) => b.created_at.localeCompare(a.created_at)))
      })
      .catch(() => active && setError('Could not load your reports. Please try again.'))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [ids, userId, authLoading])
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
          <p className="mb-3">You have not reported anything yet.</p>
          <Link to="/report" className={primaryButton}>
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
