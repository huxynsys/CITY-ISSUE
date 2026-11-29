import { countByStatus } from './counts'

describe('countByStatus', () => {
  it('counts each status and the total', () => {
    const list = [
      { status: 'pending' }, { status: 'pending' }, { status: 'in_progress' }, { status: 'resolved' },
    ] as const
    expect(countByStatus([...list])).toEqual({ total: 4, pending: 2, in_progress: 1, resolved: 1 })
  })
  it('returns zeros for an empty list', () => {
    expect(countByStatus([])).toEqual({ total: 0, pending: 0, in_progress: 0, resolved: 0 })
  })
})
