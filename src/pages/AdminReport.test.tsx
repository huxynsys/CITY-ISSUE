import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import AdminReport from './AdminReport'
import { getReportByNumber } from '../services/reports'
import { addUpdate, listUpdates } from '../services/updates'

const authState: { user: { id: string; app_metadata: { role?: string } } | null } = { user: null }
vi.mock('../hooks/useAuth', () => ({ useAuth: () => ({ user: authState.user, loading: false }) }))
vi.mock('../services/reports', () => ({ getReportByNumber: vi.fn() }))
vi.mock('../services/updates', () => ({ listUpdates: vi.fn(), addUpdate: vi.fn() }))
vi.mock('../components/ReportMap', () => ({ default: () => <div data-testid="map" /> }))

const base = {
  id: 'r1', report_number: 'SI-20250105-ABCD', title: 'Big pothole', description: 'Deep hole on the road',
  category: 'pothole', image_url: 'https://img/a.png', latitude: 31.5, longitude: 74.3,
  created_at: '2025-01-05T10:00:00Z', updated_at: '2025-01-05T10:00:00Z',
}
const update = (id: string, status: string, comment: string, evidence_url: string | null = null) => ({
  id, report_id: 'r1', status, comment, evidence_url, created_at: '2025-01-05T11:00:00Z',
})
const photo = new File([new Uint8Array(10)], 'after.png', { type: 'image/png' })

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/admin/reports/SI-20250105-ABCD']}>
      <Routes>
        <Route path="/admin/reports/:id" element={<AdminReport />} />
        <Route path="/signin" element={<p>sign in page</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('AdminReport', () => {
  beforeEach(() => {
    authState.user = { id: 'a1', app_metadata: { role: 'admin' } }
    vi.mocked(getReportByNumber).mockReset()
    vi.mocked(listUpdates).mockReset()
    vi.mocked(addUpdate).mockReset().mockResolvedValue({} as never)
  })

  it('does not load the report for a non-admin', () => {
    authState.user = { id: 'u1', app_metadata: {} }
    renderPage()
    expect(screen.getByRole('heading', { name: 'Admins only' })).toBeInTheDocument()
    expect(getReportByNumber).not.toHaveBeenCalled()
  })

  it('sends a signed-out visitor to sign in', () => {
    authState.user = null
    renderPage()
    expect(screen.getByText('sign in page')).toBeInTheDocument()
    expect(getReportByNumber).not.toHaveBeenCalled()
  })
  it('shows photo, details, map and history', async () => {
    vi.mocked(getReportByNumber).mockResolvedValue({ ...base, status: 'pending' } as never)
    vi.mocked(listUpdates).mockResolvedValue([update('a', 'pending', 'Report submitted')] as never)
    renderPage()
    expect(await screen.findByRole('heading', { name: 'Admin report details' })).toBeInTheDocument()
    expect(screen.getByAltText(/Photo of the reported problem/)).toHaveAttribute('src', 'https://img/a.png')
    expect(screen.getByText('Deep hole on the road')).toBeInTheDocument()
    expect(screen.getByTestId('map')).toBeInTheDocument()
    expect(screen.getByText('Report submitted')).toBeInTheDocument()
  })

  it('blocks a status change without a comment', async () => {
    vi.mocked(getReportByNumber).mockResolvedValue({ ...base, status: 'pending' } as never)
    vi.mocked(listUpdates).mockResolvedValue([])
    const user = userEvent.setup()
    renderPage()
    await user.click(await screen.findByRole('button', { name: 'Move to In progress' }))
    expect(screen.getByText('Add a comment explaining this change.')).toBeInTheDocument()
    expect(addUpdate).not.toHaveBeenCalled()
  })

  it('offers only the next step and refreshes the history after a change', async () => {
    vi.mocked(getReportByNumber)
      .mockResolvedValueOnce({ ...base, status: 'pending' } as never)
      .mockResolvedValueOnce({ ...base, status: 'in_progress' } as never)
    vi.mocked(listUpdates)
      .mockResolvedValueOnce([update('a', 'pending', 'Report submitted')] as never)
      .mockResolvedValueOnce([update('a', 'pending', 'Report submitted'), update('b', 'in_progress', 'Crew sent')] as never)
    const user = userEvent.setup()
    renderPage()
    await screen.findByRole('button', { name: 'Move to In progress' })
    expect(screen.queryByRole('button', { name: 'Move to Resolved' })).not.toBeInTheDocument()
    expect(screen.queryByLabelText(/After" photo/)).not.toBeInTheDocument()
    await user.type(screen.getByLabelText('Comment'), 'Crew sent')
    await user.click(screen.getByRole('button', { name: 'Move to In progress' }))
    expect(addUpdate).toHaveBeenCalledWith({
      report: expect.objectContaining({ id: 'r1', status: 'pending' }), to: 'in_progress', comment: 'Crew sent', evidence: null,
    })
    expect(await screen.findByText('Crew sent')).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: 'Move to Resolved' })).toBeInTheDocument()
    expect(screen.getByLabelText('Comment')).toHaveValue('')
  })

  it('keeps the button disabled after a successful save, so a second click cannot submit', async () => {
    vi.mocked(getReportByNumber).mockResolvedValueOnce({ ...base, status: 'pending' } as never)
    vi.mocked(getReportByNumber).mockReturnValueOnce(new Promise(() => {}) as never) // reload never finishes
    vi.mocked(listUpdates).mockResolvedValue([])
    const user = userEvent.setup()
    renderPage()
    await user.type(await screen.findByLabelText('Comment'), 'Crew sent')
    await user.click(screen.getByRole('button', { name: 'Move to In progress' }))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Saving…' })).toBeDisabled())
    await user.click(screen.getByRole('button', { name: 'Saving…' }))
    expect(addUpdate).toHaveBeenCalledTimes(1)
  })

  it('blocks resolving without an after photo, then resolves with one', async () => {
    vi.mocked(getReportByNumber).mockResolvedValue({ ...base, status: 'in_progress' } as never)
    vi.mocked(listUpdates).mockResolvedValue([])
    const user = userEvent.setup()
    renderPage()
    await user.type(await screen.findByLabelText('Comment'), 'Filled and levelled')
    await user.click(screen.getByRole('button', { name: 'Move to Resolved' }))
    expect(screen.getByText(/Add an "after" photo/)).toBeInTheDocument()
    expect(addUpdate).not.toHaveBeenCalled()

    await user.upload(screen.getByLabelText(/After" photo/), photo)
    await user.click(screen.getByRole('button', { name: 'Move to Resolved' }))
    await waitFor(() =>
      expect(addUpdate).toHaveBeenCalledWith({
        report: expect.objectContaining({ status: 'in_progress' }), to: 'resolved', comment: 'Filled and levelled', evidence: photo,
      }),
    )
  })

  it('shows a save error and keeps the comment', async () => {
    vi.mocked(getReportByNumber).mockResolvedValue({ ...base, status: 'pending' } as never)
    vi.mocked(listUpdates).mockResolvedValue([])
    vi.mocked(addUpdate).mockRejectedValue(new Error('This report was changed by someone else. Reload the page and try again.'))
    const user = userEvent.setup()
    renderPage()
    await user.type(await screen.findByLabelText('Comment'), 'Crew sent')
    await user.click(screen.getByRole('button', { name: 'Move to In progress' }))
    expect(await screen.findByText(/changed by someone else/)).toBeInTheDocument()
    expect(screen.getByLabelText('Comment')).toHaveValue('Crew sent')
  })

  it('shows no form once resolved, and the after photo in the history', async () => {
    vi.mocked(getReportByNumber).mockResolvedValue({ ...base, status: 'resolved' } as never)
    vi.mocked(listUpdates).mockResolvedValue([update('c', 'resolved', 'Fixed', 'https://img/after.png')] as never)
    renderPage()
    expect(await screen.findByText(/No further changes/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Move to/ })).not.toBeInTheDocument()
    expect(screen.getByAltText(/After photo/)).toHaveAttribute('src', 'https://img/after.png')
  })
})
