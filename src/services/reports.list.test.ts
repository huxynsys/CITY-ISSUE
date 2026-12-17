import { beforeEach, describe, expect, it, vi } from 'vitest'

const inSpy = vi.fn()
const orderSpy = vi.fn()
let result: { data: unknown; error: { message: string } | null } = { data: [], error: null }

vi.mock('./supabase', () => ({
  getSupabase: () => ({
    from: () => ({
      select: () => ({
        in: (col: string, vals: string[]) => {
          inSpy(col, vals)
          return { order: (c: string, o: unknown) => (orderSpy(c, o), Promise.resolve(result)) }
        },
      }),
    }),
  }),
}))

import { listReportsByNumbers } from './reports'

describe('listReportsByNumbers', () => {
  beforeEach(() => {
    inSpy.mockReset()
    orderSpy.mockReset()
    result = { data: [{ id: '1' }], error: null }
  })
  it('queries by report_number, newest first', async () => {
    await expect(listReportsByNumbers(['SI-1', 'SI-2'])).resolves.toEqual([{ id: '1' }])
    expect(inSpy).toHaveBeenCalledWith('report_number', ['SI-1', 'SI-2'])
    expect(orderSpy).toHaveBeenCalledWith('created_at', { ascending: false })
  })
  it('makes no request for an empty list', async () => {
    await expect(listReportsByNumbers([])).resolves.toEqual([])
    expect(inSpy).not.toHaveBeenCalled()
  })
  it('throws on a database error', async () => {
    result = { data: null, error: { message: 'bad' } }
    await expect(listReportsByNumbers(['SI-1'])).rejects.toThrow('Could not load reports. Please try again.')
  })
})
