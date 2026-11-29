import { useEffect, useState } from 'react'
import ReportCard from '../components/ReportCard'
import ReportsMap from '../components/ReportsMap'
import StatusLegend from '../components/StatusLegend'
import { listReports } from '../services/reports'
import type { Report } from '../types/report'

export default function MapPage() {
  const [reports, setReports] = useState<Report[] | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    let active = true
    listReports()
      .then((list) => active && setReports(list))
      .catch(() => active && setError(true))
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Public map</h1>
      <StatusLegend />
      {!reports && !error && <p role="status">Loading reports…</p>}
      {error && (
        <p role="alert" className="rounded-lg bg-pending-bg p-3 text-pending">Could not load reports. Please try again.</p>
      )}
      {reports && (
        <>
          <p className="text-sm text-muted">
            {reports.length === 0 ? 'No reports yet.' : `Showing ${reports.length} reports.`}
          </p>
          <ReportsMap reports={reports} />
          {reports.length > 0 && (
            <details className="rounded-xl border border-line bg-surface p-4">
              <summary className="min-h-11 cursor-pointer content-center font-semibold">List of all reports</summary>
              <ul className="mt-3 space-y-3">
                {reports.map((r) => (
                  <ReportCard key={r.id} report={r} />
                ))}
              </ul>
            </details>
          )}
        </>
      )}
    </div>
  )
}
