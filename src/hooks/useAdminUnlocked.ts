import { useCallback, useState } from 'react'

export const ADMIN_KEY = 'street-issues:admin-unlocked'

function read(): boolean {
  try {
    return sessionStorage.getItem(ADMIN_KEY) === 'yes'
  } catch {
    return false
  }
}

/** Remembers the unlocked admin gate for this browser tab only. */
export function useAdminUnlocked() {
  const [unlocked, setUnlocked] = useState<boolean>(read)
  const unlock = useCallback(() => {
    try {
      sessionStorage.setItem(ADMIN_KEY, 'yes')
    } catch {
      // Blocked storage: stay unlocked for this page view only.
    }
    setUnlocked(true)
  }, [])
  const lock = useCallback(() => {
    try {
      sessionStorage.removeItem(ADMIN_KEY)
    } catch {
      // ignore
    }
    setUnlocked(false)
  }, [])
  return { unlocked, unlock, lock }
}
