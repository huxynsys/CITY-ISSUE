import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import AdminFilters from '../components/AdminFilters'
import AdminGate from '../components/AdminGate'
import AdminReportList from '../components/AdminReportList'
import StatCard from '../components/StatCard'
import { isCategory } from '../lib/constants'
import { isStatus } from '../lib/status'
import { getStats, listReports, type Stats } from '../services/reports'
import type { Report } from '../types/report'

type ListState = { key: string; reports: Report[] | null; error: boolean }

function AdminDashboard() {
  const [params, setParams] = useSearchParams()
  const category = isCategory(params.get('category')) ? (params.get('category') as string) : ''
  const status = isStatus(params.get('status')) ? (params.get('status') as string) : ''
  const key = `${category}|${status}`

  const [stats, setStats] = useState<Stats | null>(null)
  const [statsError, setStatsError] = useState(false)
  const [list, setList] = useState<ListState | null>(null)

  useEffect(() => {
    let active = true
    getStats()
      .then((s) => active && setStats(s))
      .catch(() => active && setStatsError(true))
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true
    listReports({
      category: isCategory(category) ? category : undefined,
      status: isStatus(status) ? status : undefined,
    })
      .then((reports) => active && setList({ key, reports, error: false }))
      .catch(() => active && setList({ key, reports: null, error: true }))
    return () => {
      active = false
    }
  }, [key, category, status])

  function setFilter(name: 'category' | 'status', value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(name, value)
    else next.delete(name)
    setParams(next, { replace: true })
  }

  const current = list?.key === key ? list : null

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Admin dashboard</h1>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total" value={stats?.total ?? null} />
        <StatCard label="Pending" value={stats?.pending ?? null} />
        <StatCard label="In progress" value={stats?.in_progress ?? null} />
        <StatCard label="Resolved" value={stats?.resolved ?? null} />
      </div>
      {statsError && (
        <p role="alert" className="rounded-lg bg-pending-bg p-3 text-pending">Could not load statistics.</p>
      )}
      <AdminFilters
        category={category}
        status={status}
        onCategory={(v) => setFilter('category', v)}
        onStatus={(v) => setFilter('status', v)}
      />
      {!current && <p role="status">Loading reports…</p>}
      {current?.error && (
        <p role="alert" className="rounded-lg bg-pending-bg p-3 text-pending">Could not load reports. Please try again.</p>
      )}
      {current?.reports && current.reports.length === 0 && (
        <p className="rounded-xl border border-line bg-surface p-6 text-center">No reports match these filters.</p>
      )}
      {current?.reports && current.reports.length > 0 && (
        <>
          <p className="text-sm text-muted">{current.reports.length} reports, newest first</p>
          <AdminReportList reports={current.reports} />
        </>
      )}
    </div>
  )
}

export default function Admin() {
  return (
    <AdminGate>
      <AdminDashboard />
    </AdminGate>
  )
}
