import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Dashboard from './Dashboard'
import { getReportByNumber, listMyReports, listReportsByNumbers } from '../services/reports'
import { saveReportId } from '../hooks/useMyReportIds'

vi.mock('../services/reports', () => ({
  listReportsByNumbers: vi.fn(),
  getReportByNumber: vi.fn(),
  listMyReports: vi.fn(),
}))
const authState: { user: { id: string; email: string } | null } = { user: null }
vi.mock('../hooks/useAuth', () => ({ useAuth: () => ({ user: authState.user, loading: false }) }))

const mk = (n: string, status: string) => ({
  id: n, report_number: n, title: `Title ${n}`, category: 'pothole', status, created_at: '2025-01-05T10:00:00Z',
})

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/dashboard']}>
      <Routes>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/reports/:id" element={<p>detail page</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('Dashboard', () => {
  beforeEach(() => {
    localStorage.clear()
    authState.user = null
    vi.mocked(listMyReports).mockReset()
    vi.mocked(listReportsByNumbers).mockReset()
    vi.mocked(getReportByNumber).mockReset()
  })

  it('shows an empty state when this browser has no reports', async () => {
    renderPage()
    expect(await screen.findByText(/not reported anything/)).toBeInTheDocument()
    expect(screen.getByTestId('stat-Total')).toHaveTextContent('0')
    expect(listReportsByNumbers).not.toHaveBeenCalled()
  })

  it('merges account reports with browser reports without duplicates', async () => {
    authState.user = { id: 'u1', email: 'a@b.pk' }
    saveReportId('SI-20250105-AAAA')
    vi.mocked(listReportsByNumbers).mockResolvedValue([mk('SI-20250105-AAAA', 'pending')] as never)
    vi.mocked(listMyReports).mockResolvedValue([
      mk('SI-20250105-AAAA', 'pending'),
      mk('SI-20250105-ZZZZ', 'resolved'),
    ] as never)
    renderPage()
    expect(await screen.findByText('Title SI-20250105-ZZZZ')).toBeInTheDocument()
    expect(screen.getAllByText('Title SI-20250105-AAAA')).toHaveLength(1)
    expect(listMyReports).toHaveBeenCalledWith('u1')
  })

  it('shows counts and the list with status badges', async () => {
    saveReportId('SI-20250105-AAAA')
    saveReportId('SI-20250105-BBBB')
    saveReportId('SI-20250105-CCCC')
    vi.mocked(listReportsByNumbers).mockResolvedValue([
      mk('SI-20250105-AAAA', 'pending'), mk('SI-20250105-BBBB', 'in_progress'), mk('SI-20250105-CCCC', 'resolved'),
    ] as never)
    renderPage()
    expect(await screen.findByText('Title SI-20250105-AAAA')).toBeInTheDocument()
    expect(screen.getByTestId('stat-Total')).toHaveTextContent('3')
    expect(screen.getByTestId('stat-Pending')).toHaveTextContent('1')
    expect(screen.getByTestId('stat-In progress')).toHaveTextContent('1')
    expect(screen.getByTestId('stat-Resolved')).toHaveTextContent('1')
    expect(screen.getAllByRole('link', { name: /SI-20250105/ })[0]).toHaveAttribute('href', '/reports/SI-20250105-AAAA')
  })

  it('shows an error and dashes when loading fails', async () => {
    saveReportId('SI-20250105-AAAA')
    vi.mocked(listReportsByNumbers).mockRejectedValue(new Error('x'))
    renderPage()
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load your reports')
    expect(screen.getByTestId('stat-Total')).toHaveTextContent('—')
  })

  it('looks up a report by ID and opens it', async () => {
    vi.mocked(getReportByNumber).mockResolvedValue(mk('SI-20250105-ZZZZ', 'pending') as never)
    const user = userEvent.setup()
    renderPage()
    await user.type(screen.getByLabelText('Find a report by ID'), 'si-20250105-zzzz')
    await user.click(screen.getByRole('button', { name: 'Find report' }))
    expect(await screen.findByText('detail page')).toBeInTheDocument()
    expect(getReportByNumber).toHaveBeenCalledWith('SI-20250105-ZZZZ')
  })

  it('rejects a malformed ID and reports an unknown one', async () => {
    vi.mocked(getReportByNumber).mockResolvedValue(null)
    const user = userEvent.setup()
    renderPage()
    await user.type(screen.getByLabelText('Find a report by ID'), 'nope')
    await user.click(screen.getByRole('button', { name: 'Find report' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Enter an ID like')
    expect(getReportByNumber).not.toHaveBeenCalled()

    await user.clear(screen.getByLabelText('Find a report by ID'))
    await user.type(screen.getByLabelText('Find a report by ID'), 'SI-20250105-ZZZZ')
    await user.click(screen.getByRole('button', { name: 'Find report' }))
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('No report found'))
  })
})
