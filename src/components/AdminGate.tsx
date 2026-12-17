import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { isAdmin } from '../lib/adminRole'

/** Shows the children only to a signed-in admin. Real protection is the database policy; this is the UI side. */
export default function AdminGate({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return <p role="status">Checking your account…</p>
  if (!user) return <Navigate to="/signin" replace />
  if (!isAdmin(user)) {
    return (
      <div role="alert" className="mx-auto max-w-sm space-y-3 rounded-card border border-line bg-surface p-6">
        <ShieldAlert aria-hidden="true" className="h-7 w-7" />
        <h1 className="text-2xl font-semibold">Admins only</h1>
        <p>This account does not have admin access.</p>
      </div>
    )
  }
  return <>{children}</>
}
