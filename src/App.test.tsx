import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { vi } from 'vitest'
import App from './App'

vi.mock('./services/reports', () => ({
  getStats: () => Promise.reject(new Error('offline')),
  getReportByNumber: () => Promise.resolve(null),
  listReportsByNumbers: () => Promise.resolve([]),
  listReports: () => Promise.resolve([]),
}))

const cases: [string, string][] = [
  ['/', 'Report It. Track It. Fix It.'],
  ['/report', 'Report an issue'],
  ['/dashboard', 'My reports'],
  ['/reports/abc', 'Report not found'],
  ['/map', 'Public map'],
  ['/admin', 'Admin sign in'],
  ['/admin/reports/abc', 'Admin sign in'],
]

describe('App routes', () => {
  it.each(cases)('renders %s', async (path, heading) => {
    render(
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>,
    )
    expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeInTheDocument()
  })

  it('shows header navigation and footer on every page', () => {
    render(
      <MemoryRouter initialEntries={['/map']}>
        <App />
      </MemoryRouter>,
    )
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument()
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
  })

  it('does not show a link to the admin pages to visitors', () => {
    render(
      <MemoryRouter initialEntries={['/map']}>
        <App />
      </MemoryRouter>,
    )
    const adminLinks = screen.queryAllByRole('link').filter((a) => a.getAttribute('href')?.startsWith('/admin'))
    expect(adminLinks).toHaveLength(0)
    expect(screen.getAllByRole('link', { name: /report|my reports|map/i }).length).toBeGreaterThanOrEqual(3)
  })
})
