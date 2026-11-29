import { useEffect } from 'react'
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { markerIcon } from './leafletIcon'
import { mediaFrame } from './ui'
import { LAHORE_CENTER } from '../lib/constants'

export interface LatLng {
  latitude: number
  longitude: number
}

interface MapPickerProps {
  value: LatLng | null
  onChange: (point: LatLng) => void
}

function ClickHandler({ onChange }: { onChange: (point: LatLng) => void }) {
  useMapEvents({
    click(e) {
      onChange({ latitude: e.latlng.lat, longitude: e.latlng.lng })
    },
  })
  return null
}

function Recenter({ value }: { value: LatLng }) {
  const map = useMap()
  useEffect(() => {
    map.setView([value.latitude, value.longitude])
  }, [map, value.latitude, value.longitude])
  return null
}

/** Click the map to drop a pin. The lat/long fields in the form are the text alternative. */
export default function MapPicker({ value, onChange }: MapPickerProps) {
  return (
    <div role="region" aria-label="Map. Click to place the report pin.">
      <MapContainer
        center={[LAHORE_CENTER.latitude, LAHORE_CENTER.longitude]}
        zoom={12}
        className={`h-72 w-full ${mediaFrame}`}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClickHandler onChange={onChange} />
        {value && (
          <>
            <Marker position={[value.latitude, value.longitude]} icon={markerIcon} />
            <Recenter value={value} />
          </>
        )}
      </MapContainer>
    </div>
  )
}
