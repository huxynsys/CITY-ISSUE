import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import MeTooButton from './MeTooButton'

const renderIt = (props: Parameters<typeof MeTooButton>[0]) =>
  render(
    <MemoryRouter>
      <MeTooButton {...props} />
    </MemoryRouter>,
  )

describe('MeTooButton', () => {
  it('lets a signed-in user vote', async () => {
    const onVote = vi.fn()
    renderIt({ count: 2, voted: false, signedIn: true, onVote })
    expect(screen.getByTestId('me-too-count')).toHaveTextContent('2 people said me too')
    await userEvent.click(screen.getByRole('button', { name: 'Me too' }))
    expect(onVote).toHaveBeenCalledTimes(1)
  })
  it('disables the button after the user voted and uses the singular', () => {
    renderIt({ count: 1, voted: true, signedIn: true, onVote: vi.fn() })
    expect(screen.getByRole('button', { name: 'You said me too' })).toBeDisabled()
    expect(screen.getByTestId('me-too-count')).toHaveTextContent('1 person said me too')
  })
  it('asks a signed-out visitor to sign in', () => {
    renderIt({ count: 0, voted: false, signedIn: false, onVote: vi.fn() })
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Sign in to say me too' })).toHaveAttribute('href', '/signin')
  })
})
