export interface Point {
  latitude: number
  longitude: number
}

const EARTH_RADIUS_M = 6_371_000
const toRad = (deg: number) => (deg * Math.PI) / 180

/** Great-circle (haversine) distance in metres. */
export function distanceMeters(a: Point, b: Point): number {
  const dLat = toRad(b.latitude - a.latitude)
  const dLng = toRad(b.longitude - a.longitude)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLng / 2) ** 2
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)))
}

/** A latitude/longitude box that contains every point within `radius` metres of `center`. */
export function boundingBox(center: Point, radius: number) {
  const dLat = (radius / EARTH_RADIUS_M) * (180 / Math.PI)
  const cos = Math.max(Math.cos(toRad(center.latitude)), 0.01)
  const dLng = dLat / cos
  return {
    minLat: center.latitude - dLat,
    maxLat: center.latitude + dLat,
    minLng: center.longitude - dLng,
    maxLng: center.longitude + dLng,
  }
}
