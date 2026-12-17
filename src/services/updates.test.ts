import { describe, expect, it, vi } from 'vitest'

const insert = vi.fn()
vi.mock('./supabase', () => ({ getSupabase: () => ({ from: () => ({ insert }) }) }))

import { addInitialUpdate } from './updates'

describe('addInitialUpdate', () => {
  it('inserts a pending "Report submitted" row', async () => {
    insert.mockResolvedValue({ error: null })
    await addInitialUpdate('r1')
    expect(insert).toHaveBeenCalledWith({
      report_id: 'r1',
      status: 'pending',
      comment: 'Report submitted',
      evidence_url: null,
    })
  })
  it('throws when the insert fails', async () => {
    insert.mockResolvedValue({ error: { message: 'nope' } })
    await expect(addInitialUpdate('r1')).rejects.toThrow('Could not save the update. Please try again.')
  })
})

describe('listUpdates', () => {
  it('reads a report history oldest first and throws on error', async () => {
    const order = vi.fn().mockResolvedValue({ data: [{ id: 'u1' }], error: null })
    const eq = vi.fn(() => ({ order }))
    vi.resetModules()
    vi.doMock('./supabase', () => ({ getSupabase: () => ({ from: () => ({ select: () => ({ eq }) }) }) }))
    const mod = await import('./updates')
    await expect(mod.listUpdates('r1')).resolves.toEqual([{ id: 'u1' }])
    expect(eq).toHaveBeenCalledWith('report_id', 'r1')
    expect(order).toHaveBeenCalledWith('created_at', { ascending: true })
    order.mockResolvedValue({ data: null, error: { message: 'bad' } })
    await expect(mod.listUpdates('r1')).rejects.toThrow('Could not load the history.')
  })
})
