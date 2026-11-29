import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Admin from './Admin'
import { getStats, listReports } from '../services/reports'

vi.mock('../services/reports', () => ({ getStats: vi.fn(), listReports: vi.fn() }))

const PASS = 'test-passcode'
const mk = (n: string, status: string, category = 'pothole') => ({
  id: n, report_number: n, title: `Title ${n}`, category, status, created_at: '2025-01-05T10:00:00Z',
})

function renderAdmin(path = '/admin') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Admin />
    </MemoryRouter>,
  )
}

async function unlock(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Passcode'), PASS)
  await user.click(screen.getByRole('button', { name: 'Unlock' }))
}

describe('Admin', () => {
  beforeEach(() => {
    sessionStorage.clear()
    vi.stubEnv('VITE_ADMIN_PASSCODE', PASS)
    vi.mocked(getStats).mockReset().mockResolvedValue({ total: 9, pending: 4, in_progress: 3, resolved: 2 })
    vi.mocked(listReports).mockReset().mockResolvedValue([mk('SI-20250105-AAAA', 'pending')] as never)
  })
  afterEach(() => vi.unstubAllEnvs())

  it('hides data and shows an error for a wrong passcode', async () => {
    const user = userEvent.setup()
    renderAdmin()
    await user.type(screen.getByLabelText('Passcode'), 'wrong')
    await user.click(screen.getByRole('button', { name: 'Unlock' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Wrong passcode')
    expect(screen.queryByRole('heading', { name: 'Admin dashboard' })).not.toBeInTheDocument()
    expect(listReports).not.toHaveBeenCalled()
    expect(getStats).not.toHaveBeenCalled()
  })

  it('never unlocks when the passcode is not configured', async () => {
    vi.stubEnv('VITE_ADMIN_PASSCODE', '')
    const user = userEvent.setup()
    renderAdmin()
    await user.click(screen.getByRole('button', { name: 'Unlock' }))
    expect(screen.getByRole('alert')).toHaveTextContent('not configured')
  })

  it('shows stats for all reports and the list after the right passcode', async () => {
    const user = userEvent.setup()
    renderAdmin()
    await unlock(user)
    expect(await screen.findByRole('heading', { name: 'Admin dashboard' })).toBeInTheDocument()
    await waitFor(() => expect(screen.getByTestId('stat-Total')).toHaveTextContent('9'))
    expect(screen.getByTestId('stat-Pending')).toHaveTextContent('4')
    expect(screen.getByTestId('stat-In progress')).toHaveTextContent('3')
    expect(screen.getByTestId('stat-Resolved')).toHaveTextContent('2')
    const table = await screen.findByRole('table')
    expect(within(table).getByRole('link', { name: 'SI-20250105-AAAA' })).toHaveAttribute(
      'href', '/admin/reports/SI-20250105-AAAA',
    )
    expect(listReports).toHaveBeenCalledWith({ category: undefined, status: undefined })
  })

  it('combines category and status filters', async () => {
    const user = userEvent.setup()
    renderAdmin()
    await unlock(user)
    await screen.findByRole('table')
    await user.selectOptions(screen.getByLabelText('Category'), 'garbage')
    await waitFor(() => expect(listReports).toHaveBeenLastCalledWith({ category: 'garbage', status: undefined }))
    await user.selectOptions(screen.getByLabelText('Status'), 'in_progress')
    await waitFor(() => expect(listReports).toHaveBeenLastCalledWith({ category: 'garbage', status: 'in_progress' }))
    await user.selectOptions(screen.getByLabelText('Category'), '')
    await waitFor(() => expect(listReports).toHaveBeenLastCalledWith({ category: undefined, status: 'in_progress' }))
  })

  it('ignores unknown filter values in the URL', async () => {
    sessionStorage.setItem('street-issues:admin-unlocked', 'yes')
    renderAdmin('/admin?category=noise&status=closed')
    await screen.findByRole('table')
    expect(listReports).toHaveBeenCalledWith({ category: undefined, status: undefined })
  })

  it('shows an empty state and an error state', async () => {
    sessionStorage.setItem('street-issues:admin-unlocked', 'yes')
    vi.mocked(listReports).mockResolvedValue([])
    const { unmount } = renderAdmin()
    expect(await screen.findByText('No reports match these filters.')).toBeInTheDocument()
    unmount()
    vi.mocked(listReports).mockRejectedValue(new Error('x'))
    vi.mocked(getStats).mockRejectedValue(new Error('x'))
    renderAdmin()
    expect(await screen.findByText('Could not load reports. Please try again.')).toBeInTheDocument()
    expect(await screen.findByText('Could not load statistics.')).toBeInTheDocument()
    expect(screen.getAllByRole('alert')).toHaveLength(2)
    expect(screen.getByTestId('stat-Total')).toHaveTextContent('—')
  })

  it('stays unlocked in the same tab and can be locked again', async () => {
    const user = userEvent.setup()
    const { unmount } = renderAdmin()
    await unlock(user)
    await screen.findByRole('heading', { name: 'Admin dashboard' })
    unmount()
    renderAdmin()
    expect(screen.getByRole('heading', { name: 'Admin dashboard' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Lock admin' }))
    expect(screen.getByLabelText('Passcode')).toBeInTheDocument()
  })
})
