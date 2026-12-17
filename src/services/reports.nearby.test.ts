import { beforeEach, describe, expect, it, vi } from 'vitest'

const filters: [string, string, unknown][] = []
let result: { data: unknown; error: { message: string } | null }

vi.mock('./supabase', () => ({
  getSupabase: () => ({
    from: () => ({
      select: () => {
        const chain: Record<string, unknown> = {}
        for (const op of ['eq', 'in', 'gte', 'lte']) {
          chain[op] = (col: string, val: unknown) => {
            filters.push([op, col, val])
            return chain
          }
        }
        chain.then = (res: (v: unknown) => unknown, rej: (e: unknown) => unknown) => Promise.resolve(result).then(res, rej)
        return chain
      },
    }),
  }),
}))

import { listNearbyOpenReports } from './reports'

const point = { latitude: 31.5497, longitude: 74.3436 }

describe('listNearbyOpenReports', () => {
  beforeEach(() => {
    filters.length = 0
    result = { data: [], error: null }
  })

  it('asks for open reports of the category inside a box around the point', async () => {
    await listNearbyOpenReports(point, 'pothole')
    expect(filters).toContainEqual(['eq', 'category', 'pothole'])
    expect(filters).toContainEqual(['in', 'status', ['pending', 'in_progress']])
    const minLat = filters.find(([op, col]) => op === 'gte' && col === 'latitude')?.[2] as number
    const maxLat = filters.find(([op, col]) => op === 'lte' && col === 'latitude')?.[2] as number
    expect(minLat).toBeLessThan(point.latitude)
    expect(maxLat).toBeGreaterThan(point.latitude)
    expect(maxLat - minLat).toBeCloseTo(0.0018, 4) // 2 x 100 m
  })

  it('drops box corners beyond 100 m and sorts nearest first', async () => {
    result = {
      data: [
        { id: 'corner', category: 'pothole', status: 'pending', latitude: 31.5505, longitude: 74.3445 }, // ~123 m
        { id: 'near', category: 'pothole', status: 'pending', latitude: 31.5499, longitude: 74.3436 }, // ~22 m
      ],
      error: null,
    }
    const nearby = await listNearbyOpenReports(point, 'pothole')
    expect(nearby.map((r) => r.id)).toEqual(['near'])
  })

  it('throws on a database error', async () => {
    result = { data: null, error: { message: 'bad' } }
    await expect(listNearbyOpenReports(point, 'pothole')).rejects.toThrow('Could not load reports. Please try again.')
  })
})
