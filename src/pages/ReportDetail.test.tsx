import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ReportDetail from './ReportDetail'
import { getReportByNumber } from '../services/reports'
import { listUpdates } from '../services/updates'

vi.mock('../services/reports', () => ({ getReportByNumber: vi.fn() }))
vi.mock('../services/updates', () => ({ listUpdates: vi.fn() }))
vi.mock('../components/ReportMap', () => ({ default: () => <div data-testid="map" /> }))

const report = {
  id: 'u1', report_number: 'SI-20250105-ABCD', title: 'Big pothole', description: '<b>bold?</b> deep hole',
  category: 'pothole', status: 'resolved', image_url: 'https://img/a.png', latitude: 31.5, longitude: 74.3,
  created_at: '2025-01-05T10:00:00Z', updated_at: '2025-01-06T10:00:00Z',
}

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/reports/SI-20250105-ABCD']}>
      <Routes><Route path="/reports/:id" element={<ReportDetail />} /></Routes>
    </MemoryRouter>,
  )
}

describe('ReportDetail', () => {
  beforeEach(() => {
    vi.mocked(getReportByNumber).mockReset()
    vi.mocked(listUpdates).mockReset()
  })

  it('shows the report, its photo, map, history, comments and after photo', async () => {
    vi.mocked(getReportByNumber).mockResolvedValue(report as never)
    vi.mocked(listUpdates).mockResolvedValue([
      { id: 'a', report_id: 'u1', status: 'pending', comment: 'Report submitted', evidence_url: null, created_at: '2025-01-05T10:00:00Z' },
      { id: 'b', report_id: 'u1', status: 'resolved', comment: 'Filled the hole', evidence_url: 'https://img/after.png', created_at: '2025-01-06T10:00:00Z' },
    ] as never)
    renderPage()
    expect(await screen.findByText('Big pothole', { selector: 'h2' })).toBeInTheDocument()
    expect(screen.getByAltText(/Photo of the reported problem/)).toHaveAttribute('src', 'https://img/a.png')
    expect(screen.getByTestId('map')).toBeInTheDocument()
    expect(screen.getByText('Report submitted')).toBeInTheDocument()
    expect(screen.getByText('Filled the hole')).toBeInTheDocument()
    expect(screen.getByAltText(/After photo/)).toHaveAttribute('src', 'https://img/after.png')
    // user text is plain text, not HTML
    expect(screen.getByText('<b>bold?</b> deep hole')).toBeInTheDocument()
  })

  it('shows not found for an unknown ID', async () => {
    vi.mocked(getReportByNumber).mockResolvedValue(null)
    renderPage()
    expect(await screen.findByRole('heading', { name: 'Report not found' })).toBeInTheDocument()
  })

  it('shows an error when loading fails', async () => {
    vi.mocked(getReportByNumber).mockRejectedValue(new Error('x'))
    renderPage()
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load this report')
  })
})
