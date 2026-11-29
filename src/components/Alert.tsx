import type { ReactNode } from 'react'
import { CircleAlert, CircleCheck, Info, RotateCw, TriangleAlert, type LucideIcon } from 'lucide-react'
import { secondaryButton } from './ui'

export type AlertKind = 'error' | 'warning' | 'success' | 'info'

const KINDS: Record<AlertKind, { icon: LucideIcon; box: string; iconClass: string; role: 'alert' | 'status' }> = {
  error: { icon: CircleAlert, box: 'border-danger bg-surface', iconClass: 'text-danger', role: 'alert' },
  warning: { icon: TriangleAlert, box: 'border-pending bg-pending-bg', iconClass: 'text-pending', role: 'status' },
  success: { icon: CircleCheck, box: 'border-resolved bg-resolved-bg', iconClass: 'text-resolved', role: 'status' },
  info: { icon: Info, box: 'border-ink bg-soft', iconClass: 'text-ink', role: 'status' },
}

interface AlertProps {
  kind: AlertKind
  children: ReactNode
  /** Adds a "Try again" button. Use it on errors where repeating the request can help. */
  onRetry?: () => void
  className?: string
}

/** A message with an icon and text, so meaning never depends on colour. Errors are announced at once. */
export default function Alert({ kind, children, onRetry, className = '' }: AlertProps) {
  const { icon: Icon, box, iconClass, role } = KINDS[kind]
  return (
    <div role={role} className={`flex flex-wrap items-start gap-3 rounded-card border-2 p-4 ${box} ${className}`}>
      <Icon aria-hidden="true" className={`mt-0.5 h-5 w-5 shrink-0 ${iconClass}`} />
      <div className="min-w-0 flex-1 break-words">{children}</div>
      {onRetry && (
        <button type="button" onClick={onRetry} className={secondaryButton}>
          <RotateCw aria-hidden="true" className="h-4 w-4" />
          Try again
        </button>
      )}
    </div>
  )
}
