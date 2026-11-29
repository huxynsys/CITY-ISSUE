import { CircleCheck, Clock, Loader, type LucideIcon } from 'lucide-react'
import { STATUS_LABELS, type Status } from '../lib/status'

const STYLES: Record<Status, { icon: LucideIcon; classes: string }> = {
  pending: { icon: Clock, classes: 'bg-pending-bg text-pending' },
  in_progress: { icon: Loader, classes: 'bg-progress-bg text-progress' },
  resolved: { icon: CircleCheck, classes: 'bg-resolved-bg text-resolved' },
}

/** Status is always an icon plus a text label, never colour alone. */
export default function StatusBadge({ status }: { status: Status }) {
  const { icon: Icon, classes } = STYLES[status]
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-sm font-semibold ${classes}`}>
      <Icon aria-hidden="true" className="h-4 w-4" />
      {STATUS_LABELS[status]}
    </span>
  )
}
