import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from './useAuth'
import { addVote, getMyVotes, getVoteCounts } from '../services/votes'

/**
 * "Me too" counts for some reports, which of them the signed-in user already voted on, and `vote`.
 * Load errors are ignored (counts show as 0): votes are a bonus and must never break a page.
 */
export function useVotes(reportIds: string[]) {
  const { user } = useAuth()
  const userId = user?.id
  const key = useMemo(() => [...reportIds].sort().join(','), [reportIds])
  const [counts, setCounts] = useState<Record<string, number>>({})
  const [voted, setVoted] = useState<string[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    const ids = key ? key.split(',') : []
    let active = true
    getVoteCounts(ids)
      .then((c) => active && setCounts(c))
      .catch(() => active && setCounts({}))
    const mine = userId ? getMyVotes(userId, ids) : Promise.resolve<string[]>([])
    mine.then((v) => active && setVoted(v)).catch(() => active && setVoted([]))
    return () => {
      active = false
    }
  }, [key, userId])

  const vote = useCallback(
    async (reportId: string) => {
      if (!userId) return
      setError('')
      try {
        await addVote(userId, reportId)
        setVoted((v) => (v.includes(reportId) ? v : [...v, reportId]))
        setCounts((c) => ({ ...c, [reportId]: (c[reportId] ?? 0) + 1 }))
      } catch {
        setError('Could not save your vote. Please try again.')
      }
    },
    [userId],
  )

  return { counts, voted, signedIn: Boolean(userId), vote, error }
}
