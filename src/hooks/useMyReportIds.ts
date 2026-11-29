import { useCallback, useState } from 'react'

export const STORAGE_KEY = 'street-issues:my-report-ids'

export function readReportIds(): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : []
  } catch {
    return []
  }
}

/** Adds an ID (newest first, no duplicates). Returns the new list; storage errors are ignored. */
export function saveReportId(id: string): string[] {
  const ids = [id, ...readReportIds().filter((existing) => existing !== id)]
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids))
  } catch {
    // Storage full or blocked: the report is still saved in the database.
  }
  return ids
}

/** The citizen's own report IDs, kept in this browser because there are no accounts yet. */
export function useMyReportIds() {
  const [ids, setIds] = useState<string[]>(readReportIds)
  const addId = useCallback((id: string) => setIds(saveReportId(id)), [])
  return { ids, addId }
}
