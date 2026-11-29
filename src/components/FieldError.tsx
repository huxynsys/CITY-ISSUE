import { CircleAlert } from 'lucide-react'

interface FieldErrorProps {
  id: string
  message?: string
  /** Announce the message at once (role="alert"). Use for errors that appear after a submit. */
  alert?: boolean
}

/** Error text under a field: icon plus message, never colour alone. Renders nothing without a message. */
export default function FieldError({ id, message, alert = false }: FieldErrorProps) {
  if (!message) return null
  return (
    <p id={id} role={alert ? 'alert' : undefined} className="mt-1 flex items-start gap-1.5 text-sm font-semibold text-danger">
      <CircleAlert aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </p>
  )
}
