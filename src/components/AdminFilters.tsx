import { CATEGORIES, CATEGORY_LABELS } from '../lib/constants'
import { STATUSES, STATUS_LABELS } from '../lib/status'

interface AdminFiltersProps {
  category: string
  status: string
  onCategory: (value: string) => void
  onStatus: (value: string) => void
}

const selectClass = 'min-h-11 w-full rounded-lg border border-line bg-canvas px-3'

export default function AdminFilters({ category, status, onCategory, onStatus }: AdminFiltersProps) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:max-w-xl">
      <div>
        <label htmlFor="filter-category" className="mb-1 block font-semibold">Category</label>
        <select id="filter-category" className={selectClass} value={category} onChange={(e) => onCategory(e.target.value)}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="filter-status" className="mb-1 block font-semibold">Status</label>
        <select id="filter-status" className={selectClass} value={status} onChange={(e) => onStatus(e.target.value)}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{STATUS_LABELS[s]}</option>
          ))}
        </select>
      </div>
    </div>
  )
}
