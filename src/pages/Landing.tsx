import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Building2,
  Camera,
  CircleCheck,
  ClipboardList,
  Construction,
  Droplets,
  Lightbulb,
  Pipette,
  Trash2,
  Waves,
  type LucideIcon,
} from 'lucide-react'
import StatCard from '../components/StatCard'
import { CATEGORIES, CATEGORY_LABELS, type Category } from '../lib/constants'
import { getStats, type Stats } from '../services/reports'

const CATEGORY_ICONS: Record<Category, LucideIcon> = {
  pothole: Construction,
  garbage: Trash2,
  water_leak: Droplets,
  streetlight: Lightbulb,
  drainage: Waves,
  sewerage: Pipette,
  public_infrastructure: Building2,
}

const STEPS: { title: string; text: string; icon: LucideIcon }[] = [
  { title: 'Report', text: 'Take a photo, pick a category and pin the spot on the map.', icon: Camera },
  { title: 'Review', text: 'Administrators check the report and mark it In progress.', icon: ClipboardList },
  { title: 'Fix', text: 'The problem is fixed and closed with an "after" photo as proof.', icon: CircleCheck },
]

export default function Landing() {
  const [stats, setStats] = useState<Stats | null>(null)

  useEffect(() => {
    let active = true
    getStats()
      .then((s) => active && setStats(s))
      .catch(() => active && setStats(null))
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="space-y-12">
      <section className="space-y-4 py-6">
        <h1 className="text-3xl font-semibold md:text-5xl">Report It. Track It. Fix It.</h1>
        <p className="max-w-2xl text-lg text-muted">
          Street Issues helps people in Lahore report potholes, garbage, leaks and broken streetlights, and follow
          each report until it is fixed.
        </p>
        <Link
          to="/report"
          className="inline-flex min-h-11 items-center rounded-lg bg-brand px-5 font-semibold text-ink hover:bg-soft"
        >
          Report an Issue
        </Link>
      </section>

      <section aria-labelledby="impact-heading" className="space-y-4">
        <h2 id="impact-heading" className="text-2xl font-semibold">
          Our impact
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard label="Reported" value={stats?.total ?? null} />
          <StatCard label="In progress" value={stats?.in_progress ?? null} />
          <StatCard label="Resolved" value={stats?.resolved ?? null} />
        </div>
      </section>

      <section aria-labelledby="how-heading" className="space-y-4">
        <h2 id="how-heading" className="text-2xl font-semibold">
          How it works
        </h2>
        <ol className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {STEPS.map(({ title, text, icon: Icon }, i) => (
            <li key={title} className="rounded-xl border border-line bg-surface p-4 shadow-sm">
              <Icon aria-hidden="true" className="mb-2 h-6 w-6" />
              <h3 className="font-semibold">
                {i + 1}. {title}
              </h3>
              <p className="text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="cat-heading" className="space-y-4">
        <h2 id="cat-heading" className="text-2xl font-semibold">
          What you can report
        </h2>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {CATEGORIES.map((c) => {
            const Icon = CATEGORY_ICONS[c]
            return (
              <li key={c} className="flex min-h-11 items-center gap-2 rounded-xl border border-line bg-surface p-3">
                <Icon aria-hidden="true" className="h-5 w-5 shrink-0" />
                {CATEGORY_LABELS[c]}
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
