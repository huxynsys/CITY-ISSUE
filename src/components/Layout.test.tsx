import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import Layout from './Layout'

const authState: { user: { email: string } | null } = { user: null }
vi.mock('../hooks/useAuth', () => ({ useAuth: () => ({ user: authState.user, loading: false }) }))
vi.mock('../services/auth', () => ({ signOut: vi.fn() }))

const renderLayout = () =>
  render(
    <MemoryRouter>
      <Layout />
    </MemoryRouter>,
  )

describe('Layout auth links', () => {
  it('shows only Sign in, with no Sign up or Dashboard, when signed out', () => {
    authState.user = null
    renderLayout()
    const nav = within(screen.getByRole('navigation', { name: 'Main' }))
    expect(nav.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/signin')
    expect(nav.queryByRole('link', { name: 'Sign up' })).not.toBeInTheDocument()
    expect(nav.queryByRole('link', { name: 'Dashboard' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Sign out' })).not.toBeInTheDocument()
  })
  it('shows the email and Sign out when signed in', () => {
    authState.user = { email: 'a@b.pk' }
    renderLayout()
    expect(screen.getByTestId('user-email')).toHaveTextContent('a@b.pk')
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeInTheDocument()
    const nav = within(screen.getByRole('navigation', { name: 'Main' }))
    expect(nav.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('href', '/dashboard')
    expect(nav.queryByRole('link', { name: 'Sign in' })).not.toBeInTheDocument()
  })
})
