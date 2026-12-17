import { getSupabase } from './supabase'
import { safeError } from '../lib/errors'
import { uploadImage } from './storage'
import { validateStatusChange, type Status } from '../lib/status'
import { validateImageFile } from '../lib/validation'
import type { ReportUpdate } from '../types/report'

/** Writes the first history row for a new report. */
export async function addInitialUpdate(reportId: string): Promise<void> {
  const { error } = await getSupabase().from('report_updates').insert({
    report_id: reportId,
    status: 'pending',
    comment: 'Report submitted',
    evidence_url: null,
  })
  if (error) throw safeError(error, 'Could not save the update. Please try again.')
}

/** The history of a report, oldest first. */
export async function listUpdates(reportId: string): Promise<ReportUpdate[]> {
  const { data, error } = await getSupabase()
    .from('report_updates')
    .select('*')
    .eq('report_id', reportId)
    .order('created_at', { ascending: true })
  if (error) throw safeError(error, 'Could not load the history. Please try again.')
  return (data ?? []) as ReportUpdate[]
}

export interface AddUpdateInput {
  report: { id: string; status: Status }
  to: Status
  comment: string
  evidence?: File | null
}

/**
 * Changes a report's status with a comment (and an "after" photo when resolving).
 * Rules are checked in code before any request. Then: confirm the stored status has not
 * changed, upload evidence, insert the history row, and update the report status and
 * updated_at. These are separate requests, not one transaction.
 */
export async function addUpdate({ report, to, comment, evidence }: AddUpdateInput): Promise<ReportUpdate> {
  const problem = validateStatusChange({ from: report.status, to, comment, hasEvidence: Boolean(evidence) })
  if (problem) throw new Error(problem)
  if (evidence) {
    const fileProblem = validateImageFile(evidence)
    if (fileProblem) throw new Error(fileProblem)
  }

  const supabase = getSupabase()
  const current = await supabase.from('reports').select('status').eq('id', report.id).single()
  if (current.error) throw safeError(current.error, 'Could not save the update. Please try again.')
  if ((current.data as { status: Status }).status !== report.status) {
    throw new Error('This report was changed by someone else. Reload the page and try again.')
  }

  const evidence_url = to === 'resolved' && evidence ? await uploadImage(evidence, 'evidence') : null

  const inserted = await supabase
    .from('report_updates')
    .insert({ report_id: report.id, status: to, comment: comment.trim(), evidence_url })
    .select()
    .single()
  if (inserted.error) throw safeError(inserted.error, 'Could not save the update. Please try again.')

  const updated = await supabase
    .from('reports')
    .update({ status: to, updated_at: new Date().toISOString() })
    .eq('id', report.id)
    .eq('status', report.status)
    .select('id')
  if (updated.error) throw safeError(updated.error, 'Could not save the update. Please try again.')
  if (!updated.data || updated.data.length === 0) {
    throw new Error('The history was saved but the status did not change. Reload the page and try again.')
  }
  return inserted.data as ReportUpdate
}
