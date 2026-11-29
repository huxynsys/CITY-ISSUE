import { canTransition, isStatus, nextStatus, STATUSES, validateStatusChange, type Status } from './status'

describe('status rules', () => {
  it('moves pending -> in_progress -> resolved', () => {
    expect(nextStatus('pending')).toBe('in_progress')
    expect(nextStatus('in_progress')).toBe('resolved')
    expect(nextStatus('resolved')).toBeNull()
  })

  it('allows only the two forward steps', () => {
    const allowed = [
      ['pending', 'in_progress'],
      ['in_progress', 'resolved'],
    ]
    for (const from of STATUSES) {
      for (const to of STATUSES) {
        const expected = allowed.some(([a, b]) => a === from && b === to)
        expect(canTransition(from, to as Status)).toBe(expected)
      }
    }
  })

  it('blocks skipping, going back and staying put', () => {
    expect(canTransition('pending', 'resolved')).toBe(false)
    expect(canTransition('resolved', 'in_progress')).toBe(false)
    expect(canTransition('pending', 'pending')).toBe(false)
  })

  it('isStatus accepts only known values', () => {
    expect(isStatus('resolved')).toBe(true)
    expect(isStatus('closed')).toBe(false)
    expect(isStatus(undefined)).toBe(false)
  })
})


describe('validateStatusChange', () => {
  const ok = { from: 'pending', to: 'in_progress', comment: 'Crew assigned', hasEvidence: false } as const

  it('allows a forward step with a comment', () => {
    expect(validateStatusChange(ok)).toBeNull()
    expect(validateStatusChange({ from: 'in_progress', to: 'resolved', comment: 'Fixed', hasEvidence: true })).toBeNull()
  })
  it('blocks skipping and going back', () => {
    expect(validateStatusChange({ ...ok, to: 'resolved', hasEvidence: true })).toMatch(/cannot move/)
    expect(validateStatusChange({ ...ok, from: 'resolved', to: 'in_progress' })).toMatch(/cannot move/)
  })
  it('requires a non-blank comment of at most 1000 characters', () => {
    expect(validateStatusChange({ ...ok, comment: '   ' })).toMatch(/Add a comment/)
    expect(validateStatusChange({ ...ok, comment: 'x'.repeat(1001) })).toMatch(/at most 1000/)
  })
  it('requires evidence to resolve', () => {
    expect(validateStatusChange({ from: 'in_progress', to: 'resolved', comment: 'Fixed', hasEvidence: false })).toMatch(
      /after" photo/,
    )
  })
})
