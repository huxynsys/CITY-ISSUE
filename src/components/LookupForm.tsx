import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { isReportNumber } from '../lib/reportNumber'
import { getReportByNumber } from '../services/reports'

/** Looks up any report by its ID, then opens it. */
export default function LookupForm() {
  const navigate = useNavigate()
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const number = value.trim().toUpperCase()
    if (!isReportNumber(number)) {
      setError('Enter an ID like SI-20250105-ABCD.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const report = await getReportByNumber(number)
      if (report) navigate(`/reports/${report.report_number}`)
      else setError('No report found with that ID.')
    } catch {
      setError('Could not look up the report. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-2">
      <label htmlFor="lookup" className="block font-semibold">Find a report by ID</label>
      <div className="flex flex-wrap gap-2">
        <input
          id="lookup"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="SI-20250105-ABCD"
          aria-describedby="lookup-error"
          className="min-h-11 flex-1 rounded-lg border border-line bg-canvas px-3"
        />
        <button
          type="submit"
          disabled={busy}
          className="min-h-11 rounded-lg bg-brand px-5 font-semibold text-ink hover:bg-soft disabled:opacity-60"
        >
          Find report
        </button>
      </div>
      {error && <p id="lookup-error" role="alert" className="text-sm text-pending">{error}</p>}
    </form>
  )
}
