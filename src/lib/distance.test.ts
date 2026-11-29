import { boundingBox, distanceMeters } from './distance'
import { findNearbyOpen } from './duplicates'

const center = { latitude: 31.5497, longitude: 74.3436 }

describe('distanceMeters', () => {
  it('is zero for the same point and symmetric', () => {
    expect(distanceMeters(center, center)).toBe(0)
    const other = { latitude: 31.55, longitude: 74.344 }
    expect(distanceMeters(center, other)).toBeCloseTo(distanceMeters(other, center), 6)
  })
  it('matches known distances', () => {
    // 0.001 degrees of latitude is about 111.2 m everywhere
    expect(distanceMeters(center, { latitude: 31.5507, longitude: 74.3436 })).toBeCloseTo(111.2, 0)
    // Lahore to Islamabad is about 270 km in a straight line
    const km = distanceMeters({ latitude: 31.5204, longitude: 74.3587 }, { latitude: 33.6844, longitude: 73.0479 }) / 1000
    expect(km).toBeGreaterThan(265)
    expect(km).toBeLessThan(275)
  })
})

describe('boundingBox', () => {
  it('contains points exactly at the radius in each direction', () => {
    const box = boundingBox(center, 100)
    expect(distanceMeters(center, { latitude: box.maxLat, longitude: center.longitude })).toBeCloseTo(100, 0)
    expect(distanceMeters(center, { latitude: center.latitude, longitude: box.maxLng })).toBeCloseTo(100, 0)
    expect(box.minLat).toBeLessThan(center.latitude)
    expect(box.minLng).toBeLessThan(center.longitude)
  })
})

describe('findNearbyOpen', () => {
  const mk = (id: string, dLat: number, status = 'pending', category = 'pothole') => ({
    id, category, status, latitude: center.latitude + dLat, longitude: center.longitude,
  }) as const

  it('keeps open reports of the same category within 100 m, nearest first', () => {
    const reports = [
      mk('far', 0.002), // ~222 m
      mk('near', 0.0005), // ~56 m
      mk('nearer', 0.0002, 'in_progress'), // ~22 m
      mk('edge', 0.0008), // ~89 m
    ]
    expect(findNearbyOpen([...reports] as never[], center, 'pothole').map((r: { id: string }) => r.id)).toEqual([
      'nearer', 'near', 'edge',
    ])
  })

  it('ignores resolved reports and other categories', () => {
    const reports = [mk('done', 0.0001, 'resolved'), mk('rubbish', 0.0001, 'pending', 'garbage')]
    expect(findNearbyOpen(reports as never[], center, 'pothole')).toEqual([])
  })

  it('accepts numeric strings from the database and reports the distance', () => {
    const [hit] = findNearbyOpen(
      [{ id: 'a', category: 'pothole', status: 'pending', latitude: '31.5502', longitude: '74.3436' }],
      center,
      'pothole',
    )
    expect(hit.distance).toBeCloseTo(55.6, 0)
  })
})
