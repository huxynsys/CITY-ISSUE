import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import MapPage from './MapPage'
import { listReports } from '../services/reports'

vi.mock('../services/reports', () => ({ listReports: vi.fn() }))
vi.mock('react-leaflet', () => ({
  MapContainer: ({ children }: { children: React.ReactNode }) => <div data-testid="map">{children}</div>,
  TileLayer: () => null,
  // Like the real Leaflet marker, this reads the status class only from the direct className prop.
  // A class passed inside pathOptions is applied too late and is ignored (markers stay default blue).
  CircleMarker: ({ children, center, className, pathOptions }: { children: React.ReactNode; center: number[]; className?: string; pathOptions?: { className?: string } }) => (
    <div data-testid="marker" data-class={className ?? ''} data-late-class={pathOptions?.className ?? ''} data-center={center.join(',')}>{children}</div>
  ),
  Popup: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}))

const mk = (n: string, status: string, lat = 31.5, lng = 74.3) => ({
  id: n, report_number: n, title: `Title ${n}`, category: 'garbage', status, latitude: lat, longitude: lng,
  created_at: '2025-01-05T10:00:00Z',
})

function renderPage() {
  return render(<MemoryRouter><MapPage /></MemoryRouter>)
}

describe('MapPage', () => {
  beforeEach(() => {
    vi.mocked(listReports).mockReset()
  })

  it('shows one marker per report, coloured by status, with a popup link', async () => {
    vi.mocked(listReports).mockResolvedValue([
      mk('SI-20250105-AAAA', 'pending', 31.55, 74.34), mk('SI-20250105-BBBB', 'in_progress'), mk('SI-20250105-CCCC', 'resolved'),
    ] as never)
    renderPage()
    const markers = await screen.findAllByTestId('marker')
    expect(markers).toHaveLength(3)
    expect(markers[0]).toHaveAttribute('data-class', 'fill-pending stroke-pending')
    expect(markers[0]).toHaveAttribute('data-center', '31.55,74.34')
    expect(markers[1]).toHaveAttribute('data-class', 'fill-progress stroke-progress')
    expect(markers[2]).toHaveAttribute('data-class', 'fill-resolved stroke-resolved')
    // Regression: the class must not travel inside pathOptions, where Leaflet ignores it.
    for (const marker of markers) expect(marker).toHaveAttribute('data-late-class', '')
    expect(within(markers[0]).getByRole('link', { name: 'View details' })).toHaveAttribute('href', '/reports/SI-20250105-AAAA')
    expect(screen.getByText('Showing 3 reports.')).toBeInTheDocument()
    // text alternative: every report is also a plain link in the list
    expect(screen.getByText('List of all reports')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /SI-20250105-CCCC/ })).toHaveAttribute('href', '/reports/SI-20250105-CCCC')
  })

  it('shows a legend with every status label', async () => {
    vi.mocked(listReports).mockResolvedValue([])
    renderPage()
    const legend = screen.getByLabelText('Legend')
    for (const label of ['Pending', 'In progress', 'Resolved']) expect(within(legend).getByText(label)).toBeInTheDocument()
    expect(await screen.findByText('No reports yet.')).toBeInTheDocument()
  })

  it('shows an error when loading fails', async () => {
    vi.mocked(listReports).mockRejectedValue(new Error('x'))
    renderPage()
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load reports')
  })
})
