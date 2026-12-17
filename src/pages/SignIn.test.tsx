import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import SignIn from './SignIn'
import SignUp from './SignUp'
import { signIn, signUp } from '../services/auth'

vi.mock('../services/auth', () => ({ signIn: vi.fn(), signUp: vi.fn() }))

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/dashboard" element={<p>dashboard page</p>} />
        <Route path="/admin" element={<p>admin page</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('SignIn page', () => {
  beforeEach(() => {
    vi.mocked(signIn).mockReset()
    vi.mocked(signUp).mockReset()
  })

  it('offers a Sign up link under the form', () => {
    renderAt('/signin')
    expect(screen.getByText(/Not registered\?/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Sign up' })).toHaveAttribute('href', '/signup')
  })
  it('shows validation errors and does not call the service', async () => {
    renderAt('/signin')
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument()
    expect(signIn).not.toHaveBeenCalled()
  })
  it('signs in and opens the dashboard', async () => {
    vi.mocked(signIn).mockResolvedValue(null)
    renderAt('/signin')
    await userEvent.type(screen.getByLabelText('Email'), 'a@b.pk')
    await userEvent.type(screen.getByLabelText('Password'), 'password1')
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByText('dashboard page')).toBeInTheDocument()
    expect(signIn).toHaveBeenCalledWith('a@b.pk', 'password1')
  })
  it('sends an admin to the admin dashboard', async () => {
    vi.mocked(signIn).mockResolvedValue({ id: 'a1', app_metadata: { role: 'admin' } } as never)
    renderAt('/signin')
    await userEvent.type(screen.getByLabelText('Email'), 'a@b.pk')
    await userEvent.type(screen.getByLabelText('Password'), 'password1')
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByText('admin page')).toBeInTheDocument()
  })
  it('shows the service error and stays on the page', async () => {
    vi.mocked(signIn).mockRejectedValue(new Error('Wrong email or password.'))
    renderAt('/signin')
    await userEvent.type(screen.getByLabelText('Email'), 'a@b.pk')
    await userEvent.type(screen.getByLabelText('Password'), 'password1')
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Wrong email or password.')
  })
})

describe('SignUp page', () => {
  beforeEach(() => vi.mocked(signUp).mockReset())

  it('flags mismatched passwords', async () => {
    renderAt('/signup')
    await userEvent.type(screen.getByLabelText('Email'), 'a@b.pk')
    await userEvent.type(screen.getByLabelText('Password'), 'correct-horse-9')
    await userEvent.type(screen.getByLabelText('Confirm password'), 'other-horse-99')
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }))
    expect(screen.getByText('Passwords do not match.')).toBeInTheDocument()
    expect(signUp).not.toHaveBeenCalled()
  })
  it('asks the user to check email when confirmation is required', async () => {
    vi.mocked(signUp).mockResolvedValue({ needsConfirmation: true })
    renderAt('/signup')
    await userEvent.type(screen.getByLabelText('Email'), 'a@b.pk')
    await userEvent.type(screen.getByLabelText('Password'), 'correct-horse-9')
    await userEvent.type(screen.getByLabelText('Confirm password'), 'correct-horse-9')
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }))
    expect(await screen.findByRole('heading', { name: 'Check your email' })).toBeInTheDocument()
  })
  it('opens the dashboard when no confirmation is needed', async () => {
    vi.mocked(signUp).mockResolvedValue({ needsConfirmation: false })
    renderAt('/signup')
    await userEvent.type(screen.getByLabelText('Email'), 'a@b.pk')
    await userEvent.type(screen.getByLabelText('Password'), 'correct-horse-9')
    await userEvent.type(screen.getByLabelText('Confirm password'), 'correct-horse-9')
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }))
    expect(await screen.findByText('dashboard page')).toBeInTheDocument()
  })
})
