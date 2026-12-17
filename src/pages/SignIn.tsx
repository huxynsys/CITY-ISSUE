import { useNavigate } from 'react-router-dom'
import AuthForm from '../components/AuthForm'
import { isAdmin } from '../lib/adminRole'
import { signIn } from '../services/auth'

export default function SignIn() {
  const navigate = useNavigate()
  return (
    <AuthForm
      mode="signin"
      onSubmit={async (email, password) => {
        const user = await signIn(email, password)
        navigate(isAdmin(user) ? '/admin' : '/dashboard')
      }}
    />
  )
}
