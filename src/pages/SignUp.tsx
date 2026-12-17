import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthForm from '../components/AuthForm'
import { textLink } from '../components/ui'
import { signUp } from '../services/auth'

export default function SignUp() {
  const navigate = useNavigate()
  const [confirmEmail, setConfirmEmail] = useState(false)
  if (confirmEmail) {
    return (
      <div role="status" className="mx-auto max-w-sm space-y-3 rounded-card border border-line bg-surface p-6">
        <h1 className="text-2xl font-semibold">Check your email</h1>
        <p>We sent you a confirmation link. Open it, then sign in.</p>
        <Link to="/signin" className={textLink}>Go to sign in</Link>
      </div>
    )
  }
  return (
    <AuthForm
      mode="signup"
      onSubmit={async (email, password, confirm) => {
        const { needsConfirmation } = await signUp(email, password, confirm)
        if (needsConfirmation) setConfirmEmail(true)
        else navigate('/dashboard')
      }}
    />
  )
}
