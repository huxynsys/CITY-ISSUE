import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Landing from './Landing'
import { getStats } from '../services/reports'

vi.mock('../services/reports', () => ({ getStats: vi.fn() }))

function renderLanding() {
  return render(
    <MemoryRouter>
      <Landing />
    </MemoryRouter>,
  )
}

describe('Landing', () => {
  beforeEach(() => {
    vi.mocked(getStats).mockReset()
  })

  it('renders hero, how it works, categories and the report link', async () => {
    vi.mocked(getStats).mockResolvedValue({ total: 0, pending: 0, in_progress: 0, resolved: 0 })
    renderLanding()
    expect(screen.getByRole('heading', { level: 1, name: 'Report It. Track It. Fix It.' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Report an Issue' })).toHaveAttribute('href', '/report')
    expect(screen.getByRole('heading', { name: 'How it works' })).toBeInTheDocument()
    expect(screen.getAllByRole('listitem').length).toBeGreaterThanOrEqual(10) // 3 steps + 7 categories
    for (const label of ['Pothole', 'Garbage', 'Water leak', 'Streetlight', 'Drainage', 'Sewerage', 'Public infrastructure']) {
      expect(screen.getByText(label)).toBeInTheDocument()
    }
    await waitFor(() => expect(getStats).toHaveBeenCalled())
  })

  it('shows the numbers from the database', async () => {
    vi.mocked(getStats).mockResolvedValue({ total: 12, pending: 5, in_progress: 4, resolved: 3 })
    renderLanding()
    await waitFor(() => expect(screen.getByTestId('stat-Reported')).toHaveTextContent('12'))
    expect(screen.getByTestId('stat-In progress')).toHaveTextContent('4')
    expect(screen.getByTestId('stat-Resolved')).toHaveTextContent('3')
  })

  it('still renders and shows dashes when the stats read fails', async () => {
    vi.mocked(getStats).mockRejectedValue(new Error('network'))
    renderLanding()
    await waitFor(() => expect(getStats).toHaveBeenCalled())
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
    expect(screen.getByTestId('stat-Reported')).toHaveTextContent('—')
    expect(screen.getByTestId('stat-Resolved')).toHaveTextContent('—')
  })
})
