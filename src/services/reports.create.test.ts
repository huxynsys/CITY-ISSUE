import { beforeEach, describe, expect, it, vi } from 'vitest'

const insertResults: { data: unknown; error: { code?: string; message: string } | null }[] = []
const insertCalls: Record<string, unknown>[] = []
let lookup: { data: unknown; error: { message: string } | null } = { data: null, error: null }
const eqSpy = vi.fn()

vi.mock('./supabase', () => ({
  getSupabase: () => ({
    from: () => ({
      insert: (row: Record<string, unknown>) => {
        insertCalls.push(row)
        return { select: () => ({ single: () => Promise.resolve(insertResults.shift()) }) }
      },
      select: () => ({
        eq: (col: string, value: string) => {
          eqSpy(col, value)
          return { maybeSingle: () => Promise.resolve(lookup) }
        },
      }),
    }),
  }),
}))
let currentUser: { id: string } | null = null
vi.mock('./auth', () => ({ getCurrentUser: () => Promise.resolve(currentUser) }))
vi.mock('./storage', () => ({ uploadImage: vi.fn() }))
vi.mock('./updates', () => ({ addInitialUpdate: vi.fn() }))

import { createReport, getReportByNumber } from './reports'
import { uploadImage } from './storage'
import { addInitialUpdate } from './updates'

const photo = new File([new Uint8Array(10)], 'p.png', { type: 'image/png' })
const input = {
  title: 'Big pothole',
  description: 'A deep pothole on the main road.',
  category: 'pothole' as const,
  latitude: 31.5,
  longitude: 74.3,
  photo,
}
const saved = { id: 'uuid-1', report_number: 'SI-20250105-ABCD', status: 'pending' }

describe('createReport', () => {
  beforeEach(() => {
    insertResults.length = 0
    insertCalls.length = 0
    currentUser = null
    vi.mocked(uploadImage).mockReset().mockResolvedValue('https://img/x.png')
    vi.mocked(addInitialUpdate).mockReset().mockResolvedValue(undefined)
  })

  it('uploads the photo, inserts a pending report and writes the first update', async () => {
    insertResults.push({ data: saved, error: null })
    const report = await createReport(input)
    expect(report).toEqual(saved)
    expect(uploadImage).toHaveBeenCalledWith(photo, 'reports')
    expect(insertCalls[0]).toMatchObject({
      title: 'Big pothole',
      category: 'pothole',
      image_url: 'https://img/x.png',
    })
    expect(insertCalls[0].report_number).toMatch(/^CI-\d{8}-[A-Z2-9]{4}$/)
    expect(addInitialUpdate).toHaveBeenCalledWith('uuid-1')
  })

  it('attaches user_id only when signed in', async () => {
    insertResults.push({ data: saved, error: null })
    await createReport(input)
    expect(insertCalls[0]).not.toHaveProperty('user_id')
    currentUser = { id: 'u1' }
    insertResults.push({ data: saved, error: null })
    await createReport(input)
    expect(insertCalls[1]).toMatchObject({ user_id: 'u1' })
  })
  it('retries with a new number after a duplicate report number', async () => {
    insertResults.push({ data: null, error: { code: '23505', message: 'duplicate' } })
    insertResults.push({ data: saved, error: null })
    await expect(createReport(input)).resolves.toEqual(saved)
    expect(insertCalls).toHaveLength(2)
  })

  it('gives up after 3 duplicate attempts', async () => {
    for (let i = 0; i < 3; i++) insertResults.push({ data: null, error: { code: '23505', message: 'dup' } })
    await expect(createReport(input)).rejects.toThrow(/unique report ID/)
    expect(insertCalls).toHaveLength(3)
  })

  it('does not retry other database errors', async () => {
    insertResults.push({ data: null, error: { code: '42501', message: 'permission denied' } })
    await expect(createReport(input)).rejects.toThrow('You do not have permission to do that.')
    expect(insertCalls).toHaveLength(1)
  })

  it('rejects invalid input and files before any upload', async () => {
    await expect(createReport({ ...input, title: '' })).rejects.toThrow(/Title/)
    const gif = new File([new Uint8Array(5)], 'a.gif', { type: 'image/gif' })
    await expect(createReport({ ...input, photo: gif })).rejects.toThrow(/JPEG, PNG or WebP/)
    expect(uploadImage).not.toHaveBeenCalled()
  })

  it('propagates an upload failure and saves nothing', async () => {
    vi.mocked(uploadImage).mockRejectedValue(new Error('Photo upload failed: down'))
    await expect(createReport(input)).rejects.toThrow('Photo upload failed')
    expect(insertCalls).toHaveLength(0)
  })

  it('still returns the report when only the first update fails', async () => {
    insertResults.push({ data: saved, error: null })
    vi.mocked(addInitialUpdate).mockRejectedValue(new Error('x'))
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    await expect(createReport(input)).resolves.toEqual(saved)
    spy.mockRestore()
  })
})

describe('getReportByNumber', () => {
  it('normalises the number and returns the report', async () => {
    lookup = { data: saved, error: null }
    await expect(getReportByNumber(' si-20250105-abcd ')).resolves.toEqual(saved)
    expect(eqSpy).toHaveBeenCalledWith('report_number', 'SI-20250105-ABCD')
  })
  it('returns null when nothing matches', async () => {
    lookup = { data: null, error: null }
    await expect(getReportByNumber('SI-20250105-ZZZZ')).resolves.toBeNull()
  })
  it('throws on a database error', async () => {
    lookup = { data: null, error: { message: 'bad' } }
    await expect(getReportByNumber('SI-20250105-ZZZZ')).rejects.toThrow('Could not load reports. Please try again.')
  })
})
