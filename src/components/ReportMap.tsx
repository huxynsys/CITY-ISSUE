import { MapContainer, Marker, TileLayer } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { markerIcon } from './leafletIcon'
import { mediaFrame } from './ui'

/** Read-only map with one marker. */
export default function ReportMap({ latitude, longitude }: { latitude: number; longitude: number }) {
  return (
    <div role="region" aria-label="Map showing the report location">
      <MapContainer
        center={[latitude, longitude]}
        zoom={15}
        scrollWheelZoom={false}
        className={`h-64 w-full ${mediaFrame}`}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={[latitude, longitude]} icon={markerIcon} />
      </MapContainer>
    </div>
  )
}
