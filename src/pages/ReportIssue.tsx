import { useState, type FormEvent } from 'react'
import { LoaderCircle } from 'lucide-react'
import { type LatLng } from '../components/MapPicker'
import { field, primaryButton } from '../components/ui'
import FieldError from '../components/FieldError'
import LocationFields from '../components/LocationFields'
import ReportSuccess from '../components/ReportSuccess'
import { CATEGORIES, CATEGORY_LABELS, type Category } from '../lib/constants'
import { validateImageFile, validateReportInput } from '../lib/validation'
import { createReport } from '../services/reports'
import { useMyReportIds } from '../hooks/useMyReportIds'
import { useNearbyReports } from '../hooks/useNearbyReports'
import DuplicateWarning from '../components/DuplicateWarning'

type Errors = Partial<Record<'photo' | 'category' | 'title' | 'description' | 'location', string>>

export default function ReportIssue() {
  const { addId } = useMyReportIds()
  const [photo, setPhoto] = useState<File | null>(null)
  const [category, setCategory] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [lat, setLat] = useState('')
  const [lng, setLng] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [reportNumber, setReportNumber] = useState<string | null>(null)

  const point: LatLng | null =
    lat.trim() !== '' && lng.trim() !== '' && Number.isFinite(Number(lat)) && Number.isFinite(Number(lng))
      ? { latitude: Number(lat), longitude: Number(lng) }
      : null

  const nearby = useNearbyReports(category, point)

  function setPoint(p: LatLng) {
    setLat(p.latitude.toFixed(6))
    setLng(p.longitude.toFixed(6))
    setErrors((e) => ({ ...e, location: undefined }))
  }

  function useMyLocation() {
    if (!navigator.geolocation) {
      setErrors((e) => ({ ...e, location: 'Location is not available in this browser. Click the map instead.' }))
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => setPoint({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
      () => setErrors((e) => ({ ...e, location: 'Could not get your location. Click the map instead.' })),
      { timeout: 10000, maximumAge: 60000 },
    )
  }

  function validate(): Errors {
    const found: Errors = {}
    if (!photo) found.photo = 'Add a photo of the problem.'
    else {
      const problem = validateImageFile(photo)
      if (problem) found.photo = problem
    }
    const result = validateReportInput({
      title,
      description,
      category,
      latitude: lat.trim() === '' ? NaN : Number(lat),
      longitude: lng.trim() === '' ? NaN : Number(lng),
    })
    if (result.title) found.title = result.title
    if (result.description) found.description = result.description
    if (result.category) found.category = result.category
    if (result.latitude || result.longitude) {
      found.location = 'Choose a location: click the map, use your location, or enter valid latitude and longitude.'
    }
    return found
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (submitting) return
    setSubmitError('')
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0 || !photo || !point) return

    setSubmitting(true)
    try {
      const report = await createReport({
        title,
        description,
        category: category as Category,
        latitude: point.latitude,
        longitude: point.longitude,
        photo,
      })
      addId(report.report_number)
      setReportNumber(report.report_number)
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Could not submit the report. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (reportNumber) return <ReportSuccess reportNumber={reportNumber} />

  return (
    <form onSubmit={onSubmit} noValidate className="mx-auto max-w-2xl space-y-5">
      <h1 className="text-2xl font-semibold">Report an issue</h1>

      <div>
        <label htmlFor="photo" className="mb-1 block font-semibold">Photo</label>
        <input
          id="photo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className={field}
          aria-invalid={Boolean(errors.photo)}
          aria-describedby="photo-error"
          onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
        />
        <FieldError id="photo-error" message={errors.photo} />
      </div>

      <div>
        <label htmlFor="category" className="mb-1 block font-semibold">Category</label>
        <select
          id="category"
          className={field}
          value={category}
          aria-invalid={Boolean(errors.category)}
          aria-describedby="category-error"
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">Choose a category</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
          ))}
        </select>
        <FieldError id="category-error" message={errors.category} />
      </div>

      <div>
        <label htmlFor="title" className="mb-1 block font-semibold">Title</label>
        <input
          id="title"
          className={field}
          value={title}
          maxLength={120}
          aria-invalid={Boolean(errors.title)}
          aria-describedby="title-error"
          onChange={(e) => setTitle(e.target.value)}
        />
        <FieldError id="title-error" message={errors.title} />
      </div>

      <div>
        <label htmlFor="description" className="mb-1 block font-semibold">Description</label>
        <textarea
          id="description"
          rows={4}
          className={`${field} py-2`}
          value={description}
          maxLength={1000}
          aria-invalid={Boolean(errors.description)}
          aria-describedby="description-error"
          onChange={(e) => setDescription(e.target.value)}
        />
        <FieldError id="description-error" message={errors.description} />
      </div>

      <LocationFields
        lat={lat}
        lng={lng}
        point={point}
        error={errors.location}
        onLat={setLat}
        onLng={setLng}
        onPoint={setPoint}
        onUseMyLocation={useMyLocation}
      />
      <DuplicateWarning reports={nearby} />

      {submitError && (
        <p role="alert" className="rounded-lg border border-line bg-pending-bg p-3 text-pending">
          {submitError}
        </p>
      )}

      <button type="submit" disabled={submitting} aria-busy={submitting} className={primaryButton}>
        {submitting && <LoaderCircle aria-hidden="true" className="h-5 w-5 animate-spin motion-reduce:animate-none" />}
        {submitting ? 'Submitting…' : 'Submit report'}
      </button>
    </form>
  )
}
