import { beforeEach, describe, expect, it, vi } from 'vitest'

const eqCalls: [string, string][] = []
const order = vi.fn()

vi.mock('./supabase', () => ({
  getSupabase: () => ({
    from: () => ({
      select: () => {
        const builder = {
          eq: (col: string, value: string) => {
            eqCalls.push([col, value])
            return builder
          },
          order,
        }
        return builder
      },
    }),
  }),
}))

import { listReports } from './reports'

describe('listReports', () => {
  beforeEach(() => {
    eqCalls.length = 0
    order.mockReset().mockResolvedValue({ data: [{ id: '1' }], error: null })
  })

  it('lists all reports newest first with no filters', async () => {
    await expect(listReports()).resolves.toEqual([{ id: '1' }])
    expect(eqCalls).toEqual([])
    expect(order).toHaveBeenCalledWith('created_at', { ascending: false })
  })

  it('combines category and status filters', async () => {
    await listReports({ category: 'garbage', status: 'in_progress' })
    expect(eqCalls).toEqual([['category', 'garbage'], ['status', 'in_progress']])
  })

  it('ignores values outside the allowed lists', async () => {
    await listReports({ category: 'noise' as never, status: 'closed' as never })
    expect(eqCalls).toEqual([])
  })

  it('throws on a database error', async () => {
    order.mockResolvedValue({ data: null, error: { message: 'bad' } })
    await expect(listReports()).rejects.toThrow('Could not load reports. Please try again.')
  })
})
