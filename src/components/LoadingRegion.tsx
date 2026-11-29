import type { ReactNode } from 'react'

interface LoadingRegionProps {
  /** Spoken to screen readers, for example "Loading reports…". */
  label: string
  children: ReactNode
  className?: string
}

/** Wraps skeleton blocks: marks the area busy and announces one short status message. */
export default function LoadingRegion({ label, children, className }: LoadingRegionProps) {
  return (
    <div aria-busy="true" className={className}>
      <p role="status" className="sr-only">
        {label}
      </p>
      {children}
    </div>
  )
}
