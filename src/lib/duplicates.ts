import type { Category } from './constants'
import { distanceMeters, type Point } from './distance'
import type { Status } from './status'

export const DUPLICATE_RADIUS_M = 100
const OPEN: readonly Status[] = ['pending', 'in_progress']

interface Candidate {
  category: Category
  status: Status
  latitude: number | string
  longitude: number | string
}

/** Open reports of the same category within the radius, nearest first, with their distance. */
export function findNearbyOpen<T extends Candidate>(
  reports: T[],
  point: Point,
  category: Category,
  radius = DUPLICATE_RADIUS_M,
): (T & { distance: number })[] {
  return reports
    .filter((r) => r.category === category && OPEN.includes(r.status))
    .map((r) => ({ ...r, distance: distanceMeters(point, { latitude: Number(r.latitude), longitude: Number(r.longitude) }) }))
    .filter((r) => r.distance <= radius)
    .sort((a, b) => a.distance - b.distance)
}
