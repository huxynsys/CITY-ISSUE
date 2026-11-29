import StatusBadge from './StatusBadge'
import { STATUSES } from '../lib/status'

export default function StatusLegend() {
  return (
    <div aria-label="Legend" className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-muted">Marker colours:</span>
      {STATUSES.map((s) => (
        <StatusBadge key={s} status={s} />
      ))}
    </div>
  )
}
