import { safeError, safeMessage } from './errors'

describe('safeMessage', () => {
  it('never returns the raw database text', () => {
    const raw = 'duplicate key value violates unique constraint "reports_pkey"'
    expect(safeMessage({ message: raw, code: '23505' }, 'Could not save.')).toBe('Could not save.')
    expect(safeMessage({ message: raw }, 'Could not save.')).not.toContain('reports_pkey')
  })
  it('explains rate limits, permissions and expired sessions', () => {
    expect(safeMessage({ message: 'rate_limited' }, 'x')).toMatch(/Too many reports/)
    expect(safeMessage({ message: 'new row violates row-level security policy for table "reports"' }, 'x')).toMatch(/permission/)
    expect(safeMessage({ code: '42501' }, 'x')).toMatch(/permission/)
    expect(safeMessage({ message: 'JWT expired' }, 'x')).toMatch(/session expired/)
  })
  it('uses the fallback for missing errors and wraps in an Error', () => {
    expect(safeMessage(null, 'fallback')).toBe('fallback')
    expect(safeError({ message: 'x' }, 'fallback')).toEqual(new Error('fallback'))
  })
})
