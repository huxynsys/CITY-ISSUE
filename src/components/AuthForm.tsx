import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import FieldError from './FieldError'
import { field, primaryButton, textLink } from './ui'
import { validateAuthInput, type AuthErrors } from '../lib/authValidation'

interface AuthFormProps {
  mode: 'signin' | 'signup'
  onSubmit: (email: string, password: string, confirmPassword: string) => Promise<void>
}

/** Email and password form shared by the sign in and sign up pages. */
export default function AuthForm({ mode, onSubmit }: AuthFormProps) {
  const signup = mode === 'signup'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState<AuthErrors>({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    const found = validateAuthInput({ email, password, confirmPassword: signup ? confirm : undefined })
    setErrors(found)
    setFormError('')
    if (Object.keys(found).length > 0) return
    setBusy(true)
    try {
      await onSubmit(email, password, confirm)
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="mx-auto max-w-sm space-y-4 rounded-card border border-line bg-surface p-6">
      <h1 className="text-2xl font-semibold">{signup ? 'Sign up' : 'Sign in'}</h1>
      <div>
        <label htmlFor="email" className="mb-1 block font-semibold">Email</label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={Boolean(errors.email)}
          aria-describedby="email-error"
          className={field}
        />
        <FieldError id="email-error" message={errors.email} />
      </div>
      <div>
        <label htmlFor="password" className="mb-1 block font-semibold">Password</label>
        <input
          id="password"
          type="password"
          autoComplete={signup ? 'new-password' : 'current-password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          aria-invalid={Boolean(errors.password)}
          aria-describedby="password-error"
          className={field}
        />
        <FieldError id="password-error" message={errors.password} />
      </div>
      {signup && (
        <div>
          <label htmlFor="confirm" className="mb-1 block font-semibold">Confirm password</label>
          <input
            id="confirm"
            type="password"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            aria-invalid={Boolean(errors.confirmPassword)}
            aria-describedby="confirm-error"
            className={field}
          />
          <FieldError id="confirm-error" message={errors.confirmPassword} />
        </div>
      )}
      <FieldError id="form-error" message={formError} alert />
      <button type="submit" disabled={busy} aria-busy={busy} className={`${primaryButton} w-full`}>
        {signup ? 'Create account' : 'Sign in'}
      </button>
      <p className="text-center">
        {signup ? 'Already registered? ' : 'Not registered? '}
        <Link to={signup ? '/signin' : '/signup'} className={textLink}>
          {signup ? 'Sign in' : 'Sign up'}
        </Link>
      </p>
    </form>
  )
}
