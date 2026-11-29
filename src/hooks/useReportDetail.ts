import { useCallback, useEffect, useState } from 'react'
import { getReportByNumber } from '../services/reports'
import { listUpdates } from '../services/updates'
import type { Report, ReportUpdate } from '../types/report'

export type DetailState =
  | { kind: 'loading' }
  | { kind: 'error' }
  | { kind: 'missing' }
  | { kind: 'ready'; report: Report; updates: ReportUpdate[] }

/** Loads a report by its public ID together with its history. `reload` fetches both again. */
export function useReportDetail(reportNumber: string) {
  const [loaded, setLoaded] = useState<{ id: string; state: DetailState } | null>(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let active = true
    const done = (state: DetailState) => active && setLoaded({ id: reportNumber, state })
    getReportByNumber(reportNumber)
      .then(async (report) => {
        if (!report) return done({ kind: 'missing' })
        done({ kind: 'ready', report, updates: await listUpdates(report.id) })
      })
      .catch(() => done({ kind: 'error' }))
    return () => {
      active = false
    }
  }, [reportNumber, version])

  const reload = useCallback(() => setVersion((v) => v + 1), [])

  // Keep showing the last data while a reload runs, so the page does not flash.
  const state: DetailState = loaded && loaded.id === reportNumber ? loaded.state : { kind: 'loading' }
  return { state, reload }
}
