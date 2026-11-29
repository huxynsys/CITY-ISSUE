import { useEffect, useState } from 'react'
import { isCategory } from '../lib/constants'
import type { Point } from '../lib/distance'
import { listNearbyOpenReports } from '../services/reports'
import type { Report } from '../types/report'

export type NearbyReport = Report & { distance: number }

/**
 * Nearby open reports of the same category, fetched 400 ms after the location or category
 * stops changing. Errors are swallowed: the warning is advisory and must never block a report.
 */
export function useNearbyReports(category: string, point: Point | null): NearbyReport[] {
  const [result, setResult] = useState<{ key: string; reports: NearbyReport[] } | null>(null)
  const lat = point?.latitude
  const lng = point?.longitude
  const key = lat !== undefined && lng !== undefined && isCategory(category) ? `${category}|${lat}|${lng}` : ''

  useEffect(() => {
    if (lat === undefined || lng === undefined || !isCategory(category)) return
    const k = `${category}|${lat}|${lng}`
    let active = true
    const timer = setTimeout(() => {
      Promise.resolve()
        .then(() => listNearbyOpenReports({ latitude: lat, longitude: lng }, category))
        .then((reports) => active && setResult({ key: k, reports }))
        .catch(() => active && setResult({ key: k, reports: [] }))
    }, 400)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [category, lat, lng])

  return result && result.key === key ? result.reports : []
}
