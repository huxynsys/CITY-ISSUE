interface StatCardProps {
  label: string
  value: number | null
}

/** Shows a number, or a dash when the value is not available. */
export default function StatCard({ label, value }: StatCardProps) {
  return (
    <div className="rounded-xl border border-line bg-surface p-4 shadow-sm">
      <p className="text-3xl font-semibold" data-testid={`stat-${label}`}>
        {value ?? '—'}
      </p>
      <p className="text-sm text-muted">{label}</p>
    </div>
  )
}
