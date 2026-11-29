import { Link } from 'react-router-dom'
import { CircleMarker, MapContainer, Popup, TileLayer } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import StatusBadge from './StatusBadge'
import { mediaFrame, textLink } from './ui'
import { CATEGORY_LABELS, LAHORE_CENTER } from '../lib/constants'
import { STATUS_MARKER_CLASSES } from '../lib/status'
import type { Report } from '../types/report'

// CSS classes on the SVG path override Leaflet's default marker colours.

export default function ReportsMap({ reports }: { reports: Report[] }) {
  return (
    <div role="region" aria-label="Map of all reports, coloured by status">
      <MapContainer
        center={[LAHORE_CENTER.latitude, LAHORE_CENTER.longitude]}
        zoom={12}
        className={`h-[60vh] min-h-80 w-full ${mediaFrame}`}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {reports.map((r) => (
          <CircleMarker
            key={r.id}
            center={[Number(r.latitude), Number(r.longitude)]}
            radius={9}
            // className must be a direct prop. Leaflet reads it only when it creates the marker, and
            // react-leaflet applies pathOptions later with setStyle, which ignores className.
            className={STATUS_MARKER_CLASSES[r.status]}
            pathOptions={{ fillOpacity: 0.8, weight: 2 }}
          >
            <Popup>
              <div className="space-y-1">
                <p className="font-semibold">{r.title}</p>
                <p>{CATEGORY_LABELS[r.category]}</p>
                <StatusBadge status={r.status} />
                <p>
                  <Link to={`/reports/${r.report_number}`} className={textLink}>View details</Link>
                </p>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  )
}
