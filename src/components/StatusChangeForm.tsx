import { useState, type FormEvent } from 'react'
import FieldError from './FieldError'
import { MAX_COMMENT_LENGTH, nextStatus, STATUS_LABELS, validateStatusChange, type Status } from '../lib/status'
import { validateImageFile } from '../lib/validation'
import { addUpdate } from '../services/updates'

interface StatusChangeFormProps {
  report: { id: string; status: Status }
  onChanged: () => void
}

/** Moves a report one step forward. A comment is always required; resolving also needs a photo. */
export default function StatusChangeForm({ report, onChanged }: StatusChangeFormProps) {
  const next = nextStatus(report.status)
  const [comment, setComment] = useState('')
  const [evidence, setEvidence] = useState<File | null>(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [fileKey, setFileKey] = useState(0)

  if (!next) {
    return <p className="rounded-xl border border-line bg-surface p-4">This report is resolved. No further changes.</p>
  }
  const to: Status = next

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (saving) return
    const problem =
      validateStatusChange({ from: report.status, to, comment, hasEvidence: Boolean(evidence) }) ??
      (evidence ? validateImageFile(evidence) : null)
    setError(problem ?? '')
    if (problem) return

    setSaving(true)
    try {
      await addUpdate({ report, to, comment, evidence: to === 'resolved' ? evidence : null })
      // Stay disabled: the page reloads the report and remounts this form for the new status.
      setComment('')
      setEvidence(null)
      setFileKey((k) => k + 1)
      onChanged()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update the status. Please try again.')
      setSaving(false)
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4 rounded-xl border border-line bg-surface p-4 shadow-sm">
      <h2 className="text-xl font-semibold">Update status</h2>
      <div>
        <label htmlFor="comment" className="mb-1 block font-semibold">Comment</label>
        <textarea
          id="comment"
          rows={3}
          maxLength={MAX_COMMENT_LENGTH}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          aria-describedby="status-error"
          className="min-h-11 w-full rounded-lg border border-line bg-canvas px-3 py-2"
        />
      </div>
      {to === 'resolved' && (
        <div>
          <label htmlFor="evidence" className="mb-1 block font-semibold">"After" photo (required to resolve)</label>
          <input
            key={fileKey}
            id="evidence"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setEvidence(e.target.files?.[0] ?? null)}
            className="min-h-11 w-full rounded-lg border border-line bg-canvas px-3"
          />
        </div>
      )}
      <FieldError id="status-error" message={error} />
      <button
        type="submit"
        disabled={saving}
        className="min-h-11 rounded-lg bg-brand px-5 font-semibold text-ink hover:bg-soft disabled:opacity-60"
      >
        {saving ? 'Saving…' : `Move to ${STATUS_LABELS[to]}`}
      </button>
    </form>
  )
}
