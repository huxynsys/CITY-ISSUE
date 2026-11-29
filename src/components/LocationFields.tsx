import { LocateFixed } from 'lucide-react'
import FieldError from './FieldError'
import MapPicker, { type LatLng } from './MapPicker'

interface LocationFieldsProps {
  lat: string
  lng: string
  point: LatLng | null
  error?: string
  onLat: (value: string) => void
  onLng: (value: string) => void
  onPoint: (point: LatLng) => void
  onUseMyLocation: () => void
}

const inputClass = 'min-h-11 w-full rounded-lg border border-line bg-canvas px-3'

export default function LocationFields({
  lat,
  lng,
  point,
  error,
  onLat,
  onLng,
  onPoint,
  onUseMyLocation,
}: LocationFieldsProps) {
  return (
    <fieldset className="space-y-3">
      <legend className="mb-1 font-semibold">Location</legend>
      <MapPicker value={point} onChange={onPoint} />
      <button
        type="button"
        onClick={onUseMyLocation}
        className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line px-4 hover:bg-soft"
      >
        <LocateFixed aria-hidden="true" className="h-5 w-5" />
        Use my location
      </button>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="latitude" className="mb-1 block">Latitude</label>
          <input id="latitude" inputMode="decimal" className={inputClass} value={lat} onChange={(e) => onLat(e.target.value)} />
        </div>
        <div>
          <label htmlFor="longitude" className="mb-1 block">Longitude</label>
          <input id="longitude" inputMode="decimal" className={inputClass} value={lng} onChange={(e) => onLng(e.target.value)} />
        </div>
      </div>
      <FieldError id="location-error" message={error} />
    </fieldset>
  )
}
