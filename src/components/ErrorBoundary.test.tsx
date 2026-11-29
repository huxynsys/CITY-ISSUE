import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ErrorBoundary from './ErrorBoundary'

function Boom({ explode }: { explode: boolean }) {
  if (explode) throw new Error('page crashed')
  return <p>Page content</p>
}

describe('ErrorBoundary', () => {
  beforeEach(() => {
    // React and the boundary both log the expected crash.
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })
  afterEach(() => vi.restoreAllMocks())

  it('shows its children when nothing fails', () => {
    render(<ErrorBoundary><Boom explode={false} /></ErrorBoundary>)
    expect(screen.getByText('Page content')).toBeInTheDocument()
  })

  it('shows a message and a Reload button when a child crashes', async () => {
    const onReload = vi.fn()
    render(<ErrorBoundary onReload={onReload}><Boom explode /></ErrorBoundary>)
    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong while loading this page.')
    await userEvent.click(screen.getByRole('button', { name: 'Reload page' }))
    expect(onReload).toHaveBeenCalledTimes(1)
  })

  it('tries again when the resetKey changes', () => {
    const { rerender } = render(<ErrorBoundary resetKey="/a"><Boom explode /></ErrorBoundary>)
    expect(screen.getByRole('alert')).toBeInTheDocument()
    rerender(<ErrorBoundary resetKey="/b"><Boom explode={false} /></ErrorBoundary>)
    expect(screen.getByText('Page content')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
