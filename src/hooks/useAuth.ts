import { useEffect, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { getCurrentUser, onAuthChange } from '../services/auth'

/** The signed-in user (null when signed out) and whether the first check is still running. */
export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    let active = true
    getCurrentUser()
      .then((u) => active && setUser(u))
      .catch(() => active && setUser(null))
      .finally(() => active && setLoading(false))
    const unsubscribe = onAuthChange((u) => active && setUser(u))
    return () => {
      active = false
      unsubscribe()
    }
  }, [])
  return { user, loading }
}
