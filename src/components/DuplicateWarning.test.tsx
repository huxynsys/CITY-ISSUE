import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import DuplicateWarning from './DuplicateWarning'
import { addVote, getMyVotes, getVoteCounts } from '../services/votes'

const authState: { user: { id: string } | null } = { user: null }
vi.mock('../hooks/useAuth', () => ({ useAuth: () => ({ user: authState.user, loading: false }) }))
vi.mock('../services/votes', () => ({ getVoteCounts: vi.fn(), getMyVotes: vi.fn(), addVote: vi.fn() }))

const nearby = [
  { id: 'r1', report_number: 'CI-20250105-AAAA', title: 'Pothole', status: 'pending', distance: 30 },
] as never

const renderIt = () =>
  render(
    <MemoryRouter>
      <DuplicateWarning reports={nearby} />
    </MemoryRouter>,
  )

describe('DuplicateWarning me too', () => {
  beforeEach(() => {
    authState.user = null
    vi.mocked(getVoteCounts).mockReset().mockResolvedValue({ r1: 4 })
    vi.mocked(getMyVotes).mockReset().mockResolvedValue([])
    vi.mocked(addVote).mockReset().mockResolvedValue(undefined)
  })

  it('shows the count and a sign-in link to a signed-out visitor', async () => {
    renderIt()
    await waitFor(() => expect(screen.getByTestId('me-too-count')).toHaveTextContent('4 people'))
    expect(screen.getByRole('link', { name: 'Sign in to say me too' })).toBeInTheDocument()
    expect(getMyVotes).not.toHaveBeenCalled()
  })
  it('adds a vote and bumps the count for a signed-in user', async () => {
    authState.user = { id: 'u1' }
    renderIt()
    await waitFor(() => expect(screen.getByTestId('me-too-count')).toHaveTextContent('4 people'))
    await userEvent.click(screen.getByRole('button', { name: 'Me too' }))
    expect(addVote).toHaveBeenCalledWith('u1', 'r1')
    expect(await screen.findByRole('button', { name: 'You said me too' })).toBeDisabled()
    expect(screen.getByTestId('me-too-count')).toHaveTextContent('5 people')
  })
  it('shows an error and keeps the count when the vote fails', async () => {
    authState.user = { id: 'u1' }
    vi.mocked(addVote).mockRejectedValue(new Error('denied'))
    renderIt()
    await waitFor(() => expect(screen.getByTestId('me-too-count')).toHaveTextContent('4 people'))
    await userEvent.click(screen.getByRole('button', { name: 'Me too' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not save your vote')
    expect(screen.getByTestId('me-too-count')).toHaveTextContent('4 people')
  })
  it('still renders when the counts cannot be loaded', async () => {
    vi.mocked(getVoteCounts).mockRejectedValue(new Error('x'))
    renderIt()
    expect(await screen.findByTestId('me-too-count')).toHaveTextContent('0 people')
  })
})
