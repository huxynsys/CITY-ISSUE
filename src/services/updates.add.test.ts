import { beforeEach, describe, expect, it, vi } from 'vitest'

const calls: { table: string; op: string; args: unknown[] }[] = []
let currentStatus: { data: unknown; error: { message: string } | null }
let insertResult: { data: unknown; error: { message: string } | null }
let updateResult: { data: unknown; error: { message: string } | null }

vi.mock('./supabase', () => ({
  getSupabase: () => ({
    from: (table: string) => ({
      select: (...args: unknown[]) => {
        calls.push({ table, op: 'select', args })
        return { eq: () => ({ single: () => Promise.resolve(currentStatus) }) }
      },
      insert: (row: unknown) => {
        calls.push({ table, op: 'insert', args: [row] })
        return { select: () => ({ single: () => Promise.resolve(insertResult) }) }
      },
      update: (values: unknown) => {
        calls.push({ table, op: 'update', args: [values] })
        const eqs: unknown[] = []
        const chain = {
          eq: (c: string, v: unknown) => {
            eqs.push([c, v])
            return chain
          },
          select: () => {
            calls.push({ table, op: 'update-filter', args: eqs })
            return Promise.resolve(updateResult)
          },
        }
        return chain
      },
    }),
  }),
}))
vi.mock('./storage', () => ({ uploadImage: vi.fn() }))

import { addUpdate } from './updates'
import { uploadImage } from './storage'

const photo = new File([new Uint8Array(10)], 'after.jpg', { type: 'image/jpeg' })
const pending = { id: 'r1', status: 'pending' as const }
const inProgress = { id: 'r1', status: 'in_progress' as const }
const ops = () => calls.map((c) => `${c.table}.${c.op}`)

describe('addUpdate', () => {
  beforeEach(() => {
    calls.length = 0
    currentStatus = { data: { status: 'pending' }, error: null }
    insertResult = { data: { id: 'u9', status: 'in_progress' }, error: null }
    updateResult = { data: [{ id: 'r1' }], error: null }
    vi.mocked(uploadImage).mockReset().mockResolvedValue('https://cdn/after.jpg')
  })

  it('moves pending to in progress: inserts history, then updates status and updated_at', async () => {
    await expect(addUpdate({ report: pending, to: 'in_progress', comment: ' Crew assigned ' })).resolves.toEqual({
      id: 'u9', status: 'in_progress',
    })
    expect(ops()).toEqual(['reports.select', 'report_updates.insert', 'reports.update', 'reports.update-filter'])
    expect(calls[1].args[0]).toEqual({ report_id: 'r1', status: 'in_progress', comment: 'Crew assigned', evidence_url: null })
    const values = calls[2].args[0] as { status: string; updated_at: string }
    expect(values.status).toBe('in_progress')
    expect(Number.isNaN(Date.parse(values.updated_at))).toBe(false)
    expect(Object.keys(values).sort()).toEqual(['status', 'updated_at'])
    expect(calls[3].args).toEqual([['id', 'r1'], ['status', 'pending']])
    expect(uploadImage).not.toHaveBeenCalled()
  })

  it('blocks skipping, going back and a missing comment before any request', async () => {
    await expect(addUpdate({ report: pending, to: 'resolved', comment: 'x', evidence: photo })).rejects.toThrow(/cannot move/)
    await expect(addUpdate({ report: { id: 'r1', status: 'resolved' }, to: 'in_progress', comment: 'x' })).rejects.toThrow(
      /cannot move/,
    )
    await expect(addUpdate({ report: pending, to: 'in_progress', comment: '  ' })).rejects.toThrow(/comment/)
    expect(calls).toHaveLength(0)
  })

  it('blocks resolving without an after photo', async () => {
    await expect(addUpdate({ report: inProgress, to: 'resolved', comment: 'Fixed' })).rejects.toThrow(/after" photo/)
    expect(calls).toHaveLength(0)
  })

  it('rejects an evidence file of the wrong type', async () => {
    const gif = new File([new Uint8Array(5)], 'a.gif', { type: 'image/gif' })
    await expect(addUpdate({ report: inProgress, to: 'resolved', comment: 'Fixed', evidence: gif })).rejects.toThrow(
      /JPEG, PNG or WebP/,
    )
    expect(calls).toHaveLength(0)
  })

  it('resolves with evidence: uploads it and stores evidence_url', async () => {
    currentStatus = { data: { status: 'in_progress' }, error: null }
    await addUpdate({ report: inProgress, to: 'resolved', comment: 'Filled', evidence: photo })
    expect(uploadImage).toHaveBeenCalledWith(photo, 'evidence')
    expect(calls[1].args[0]).toMatchObject({ status: 'resolved', evidence_url: 'https://cdn/after.jpg' })
  })

  it('stops when the stored status changed in the meantime', async () => {
    currentStatus = { data: { status: 'in_progress' }, error: null }
    await expect(addUpdate({ report: pending, to: 'in_progress', comment: 'x' })).rejects.toThrow(/changed by someone else/)
    expect(ops()).toEqual(['reports.select'])
  })

  it('reports database errors', async () => {
    insertResult = { data: null, error: { message: 'insert failed' } }
    await expect(addUpdate({ report: pending, to: 'in_progress', comment: 'x' })).rejects.toThrow('Could not save the update. Please try again.')
    expect(ops()).not.toContain('reports.update')

    insertResult = { data: { id: 'u9' }, error: null }
    updateResult = { data: [], error: null }
    await expect(addUpdate({ report: pending, to: 'in_progress', comment: 'x' })).rejects.toThrow(/did not change/)
  })
})
