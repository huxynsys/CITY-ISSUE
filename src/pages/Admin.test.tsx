import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Admin from './Admin'
import { getStats, listReports } from '../services/reports'

const authState: { user: { id: string; app_metadata: { role?: string } } | null; loading: boolean } = {
  user: null,
  loading: false,
}
vi.mock('../hooks/useAuth', () => ({ useAuth: () => authState }))
vi.mock('../services/reports', () => ({ getStats: vi.fn(), listReports: vi.fn() }))

const mk = (n: string, status: string, category = 'pothole') => ({
  id: n, report_number: n, title: `Title ${n}`, category, status, created_at: '2025-01-05T10:00:00Z',
})

function renderAdmin(path = '/admin') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/admin" element={<Admin />} />
        <Route path="/signin" element={<p>sign in page</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('Admin', () => {
  beforeEach(() => {
    authState.user = { id: 'a1', app_metadata: { role: 'admin' } }
    authState.loading = false
    vi.mocked(getStats).mockReset().mockResolvedValue({ total: 9, pending: 4, in_progress: 3, resolved: 2 })
    vi.mocked(listReports).mockReset().mockResolvedValue([mk('SI-20250105-AAAA', 'pending')] as never)
  })
  it('sends a signed-out visitor to the sign in page without loading data', () => {
    authState.user = null
    renderAdmin()
    expect(screen.getByText('sign in page')).toBeInTheDocument()
    expect(listReports).not.toHaveBeenCalled()
    expect(getStats).not.toHaveBeenCalled()
  })
  it('shows "Admins only" to a signed-in non-admin without loading data', () => {
    authState.user = { id: 'u1', app_metadata: {} }
    renderAdmin()
    expect(screen.getByRole('heading', { name: 'Admins only' })).toBeInTheDocument()
    expect(listReports).not.toHaveBeenCalled()
    expect(getStats).not.toHaveBeenCalled()
  })
  it('waits while the account is being checked', () => {
    authState.loading = true
    renderAdmin()
    expect(screen.getByRole('status')).toHaveTextContent('Checking your account')
    expect(listReports).not.toHaveBeenCalled()
  })
  it('shows stats for all reports and the list for an admin', async () => {
    const user = userEvent.setup()
    renderAdmin()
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
    await screen.findByRole('table')
    await user.selectOptions(screen.getByLabelText('Category'), 'garbage')
    await waitFor(() => expect(listReports).toHaveBeenLastCalledWith({ category: 'garbage', status: undefined }))
    await user.selectOptions(screen.getByLabelText('Status'), 'in_progress')
    await waitFor(() => expect(listReports).toHaveBeenLastCalledWith({ category: 'garbage', status: 'in_progress' }))
    await user.selectOptions(screen.getByLabelText('Category'), '')
    await waitFor(() => expect(listReports).toHaveBeenLastCalledWith({ category: undefined, status: 'in_progress' }))
  })

  it('ignores unknown filter values in the URL', async () => {
    renderAdmin('/admin?category=noise&status=closed')
    await screen.findByRole('table')
    expect(listReports).toHaveBeenCalledWith({ category: undefined, status: undefined })
  })

  it('shows an empty state and an error state', async () => {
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
})
