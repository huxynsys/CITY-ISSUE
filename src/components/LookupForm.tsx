import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import FieldError from './FieldError'
import { field, secondaryButton } from './ui'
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
          aria-invalid={Boolean(error)}
          aria-describedby="lookup-error"
          className={`${field} flex-1`}
        />
        <button type="submit" disabled={busy} className={secondaryButton}>
          Find report
        </button>
      </div>
      <FieldError id="lookup-error" message={error} alert />
    </form>
  )
}
