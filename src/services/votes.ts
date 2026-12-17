import { getSupabase } from './supabase'
import { safeError } from '../lib/errors'

const UNIQUE_VIOLATION = '23505'

/** "Me too" counts for these reports, as { reportId: count }. Reports with no votes are left out. */
export async function getVoteCounts(reportIds: string[]): Promise<Record<string, number>> {
  if (reportIds.length === 0) return {}
  const { data, error } = await getSupabase()
    .from('report_vote_counts')
    .select('report_id, votes')
    .in('report_id', reportIds)
  if (error) throw safeError(error, 'Could not load votes. Please try again.')
  const counts: Record<string, number> = {}
  for (const row of (data ?? []) as { report_id: string; votes: number }[]) counts[row.report_id] = row.votes
  return counts
}

/** The report ids (among these) that the signed-in user has already voted on. */
export async function getMyVotes(userId: string, reportIds: string[]): Promise<string[]> {
  if (reportIds.length === 0) return []
  const { data, error } = await getSupabase()
    .from('report_votes')
    .select('report_id')
    .eq('user_id', userId)
    .in('report_id', reportIds)
  if (error) throw safeError(error, 'Could not load votes. Please try again.')
  return ((data ?? []) as { report_id: string }[]).map((row) => row.report_id)
}

/** Adds the user's "Me too". A second vote on the same report is treated as already done. */
export async function addVote(userId: string, reportId: string): Promise<void> {
  const { error } = await getSupabase().from('report_votes').insert({ report_id: reportId, user_id: userId })
  if (error && error.code !== UNIQUE_VIOLATION) throw safeError(error, 'Could not save your vote. Please try again.')
}
