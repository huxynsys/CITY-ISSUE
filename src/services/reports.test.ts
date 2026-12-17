import { beforeEach, describe, expect, it, vi } from 'vitest'

const counts: Record<string, number | null> = {}
let failWith: string | null = null

vi.mock('./supabase', () => ({
  getSupabase: () => ({
    from: () => ({
      select: () => {
        let status = 'all'
        const result = () =>
          Promise.resolve(failWith ? { count: null, error: { message: failWith } } : { count: counts[status], error: null })
        const builder = {
          eq: (_col: string, value: string) => {
            status = value
            return { then: (res: (v: unknown) => unknown) => result().then(res) }
          },
          then: (res: (v: unknown) => unknown) => result().then(res),
        }
        return builder
      },
    }),
  }),
}))

import { getStats } from './reports'

describe('getStats', () => {
  beforeEach(() => {
    failWith = null
    Object.assign(counts, { all: 6, pending: 3, in_progress: 2, resolved: 1 })
  })

  it('returns counts for every status', async () => {
    expect(await getStats()).toEqual({ total: 6, pending: 3, in_progress: 2, resolved: 1 })
  })

  it('treats a null count as zero', async () => {
    counts.resolved = null
    expect((await getStats()).resolved).toBe(0)
  })

  it('throws when the database returns an error', async () => {
    failWith = 'boom'
    await expect(getStats()).rejects.toThrow('Could not load reports. Please try again.')
  })
})
