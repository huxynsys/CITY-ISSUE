import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import Alert from './Alert'

describe('Alert', () => {
  it('announces errors at once', () => {
    render(<Alert kind="error">Could not load</Alert>)
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load')
  })

  it.each(['warning', 'success', 'info'] as const)('uses a polite status for %s', (kind) => {
    render(<Alert kind={kind}>Message</Alert>)
    expect(screen.getByRole('status')).toHaveTextContent('Message')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('shows a Try again button only when a retry handler is given', async () => {
    const onRetry = vi.fn()
    const { rerender } = render(<Alert kind="error">Failed</Alert>)
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument()
    rerender(<Alert kind="error" onRetry={onRetry}>Failed</Alert>)
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })
})
