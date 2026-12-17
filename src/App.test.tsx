import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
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
  ['/admin', 'Sign in'],
  ['/admin/reports/abc', 'Sign in'],
]

describe('App routes', () => {
  it.each(cases)('renders %s', async (path, heading) => {
    render(
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>,
    )
    expect(await screen.findByRole('heading', { level: 1, name: heading }, { timeout: 5000 })).toBeInTheDocument()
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

  it('starts with a skip link that moves focus to the main area', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/map']}>
        <App />
      </MemoryRouter>,
    )
    const skip = screen.getByRole('link', { name: 'Skip to main content' })
    expect(skip).toHaveAttribute('href', '#main')
    await user.click(skip)
    expect(screen.getByRole('main')).toHaveFocus()
  })

  it('marks the current page in the header navigation', () => {
    render(
      <MemoryRouter initialEntries={['/map']}>
        <App />
      </MemoryRouter>,
    )
    const nav = screen.getByRole('navigation', { name: 'Main' })
    expect(within(nav).getByRole('link', { name: 'Map' })).toHaveAttribute('aria-current', 'page')
    expect(within(nav).getByRole('link', { name: 'Report' })).not.toHaveAttribute('aria-current')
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
  it('shows a Page not found page inside the header and footer for an unknown address', async () => {
    render(
      <MemoryRouter initialEntries={['/no-such-page']}>
        <App />
      </MemoryRouter>,
    )
    expect(await screen.findByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument()
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: 'Report an issue' })).toHaveAttribute('href', '/report')
  })

  it('does not treat an admin-looking unknown address as an admin page', async () => {
    render(
      <MemoryRouter initialEntries={['/admin/nothing/here']}>
        <App />
      </MemoryRouter>,
    )
    expect(await screen.findByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument()
  })
})
