import { useState, type FormEvent, type ReactNode } from 'react'
import { LockKeyhole } from 'lucide-react'
import { checkPasscode } from '../lib/adminAuth'
import { useAdminUnlocked } from '../hooks/useAdminUnlocked'

/** Shows the children only after the admin passcode is entered. */
export default function AdminGate({ children }: { children: ReactNode }) {
  const { unlocked, unlock, lock } = useAdminUnlocked()
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const expected = import.meta.env.VITE_ADMIN_PASSCODE as string | undefined

  if (unlocked) {
    return (
      <div className="space-y-4">
        <div className="flex justify-end">
          <button type="button" onClick={lock} className="min-h-11 rounded-lg border border-line px-4 hover:bg-soft">
            Lock admin
          </button>
        </div>
        {children}
      </div>
    )
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (checkPasscode(value, expected)) {
      setError('')
      unlock()
    } else {
      setError(expected ? 'Wrong passcode. Please try again.' : 'Admin passcode is not configured.')
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="mx-auto max-w-sm space-y-4 rounded-xl border border-line bg-surface p-6 shadow-sm">
      <LockKeyhole aria-hidden="true" className="h-7 w-7" />
      <h1 className="text-2xl font-semibold">Admin sign in</h1>
      <div>
        <label htmlFor="passcode" className="mb-1 block font-semibold">Passcode</label>
        <input
          id="passcode"
          type="password"
          autoComplete="current-password"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-describedby="passcode-error"
          className="min-h-11 w-full rounded-lg border border-line bg-canvas px-3"
        />
      </div>
      {error && <p id="passcode-error" role="alert" className="text-sm text-pending">{error}</p>}
      <button type="submit" className="min-h-11 w-full rounded-lg bg-brand px-5 font-semibold text-ink hover:bg-soft">
        Unlock
      </button>
    </form>
  )
}
