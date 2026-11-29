/** A grey placeholder block shaped like the content that is loading. Hidden from screen readers. */
export default function Skeleton({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-card bg-line motion-reduce:animate-none ${className}`} />
}
