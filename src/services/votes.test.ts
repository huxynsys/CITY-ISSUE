import { beforeEach, describe, expect, it, vi } from 'vitest'

let result: { data: unknown; error: { code?: string; message: string } | null } = { data: [], error: null }
const calls: unknown[] = []
const chain = {
  select: (cols: string) => {
    calls.push(['select', cols])
    return chain
  },
  eq: (c: string, v: string) => {
    calls.push(['eq', c, v])
    return chain
  },
  in: (c: string, v: string[]) => {
    calls.push(['in', c, v])
    return Promise.resolve(result)
  },
  insert: (row: unknown) => {
    calls.push(['insert', row])
    return Promise.resolve(result)
  },
}
vi.mock('./supabase', () => ({
  getSupabase: () => ({
    from: (t: string) => {
      calls.push(['from', t])
      return chain
    },
  }),
}))
import { addVote, getMyVotes, getVoteCounts } from './votes'

describe('votes service', () => {
  beforeEach(() => {
    calls.length = 0
    result = { data: [], error: null }
  })

  it('maps vote counts by report id and makes no request for no ids', async () => {
    expect(await getVoteCounts([])).toEqual({})
    expect(calls).toHaveLength(0)
    result = { data: [{ report_id: 'r1', votes: 3 }], error: null }
    expect(await getVoteCounts(['r1', 'r2'])).toEqual({ r1: 3 })
    expect(calls).toContainEqual(['from', 'report_vote_counts'])
  })
  it('lists the reports the user voted on', async () => {
    result = { data: [{ report_id: 'r2' }], error: null }
    expect(await getMyVotes('u1', ['r1', 'r2'])).toEqual(['r2'])
    expect(calls).toContainEqual(['eq', 'user_id', 'u1'])
  })
  it('inserts a vote and treats a duplicate as already done', async () => {
    await addVote('u1', 'r1')
    expect(calls).toContainEqual(['insert', { report_id: 'r1', user_id: 'u1' }])
    result = { data: null, error: { code: '23505', message: 'dup' } }
    await expect(addVote('u1', 'r1')).resolves.toBeUndefined()
  })
  it('throws on other errors', async () => {
    result = { data: null, error: { code: '42501', message: 'denied' } }
    await expect(addVote('u1', 'r1')).rejects.toThrow('You do not have permission to do that.')
    await expect(getVoteCounts(['r1'])).rejects.toThrow('You do not have permission to do that.')
  })
})
