import { Suspense } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { MapPin } from 'lucide-react'
import { navItem, navItemCurrent } from './ui'

// Citizen links only. The admin pages are not advertised here; staff open /admin directly
// and still have to pass the passcode gate.
const links = [
  { to: '/report', label: 'Report' },
  { to: '/dashboard', label: 'My reports' },
  { to: '/map', label: 'Map' },
]

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('main')?.focus()
        }}
        className="sr-only rounded-pill bg-ink px-4 py-2 font-semibold text-surface focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50"
      >
        Skip to main content
      </a>
      <header className="border-b-2 border-ink bg-surface">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <Link to="/" className="flex min-h-11 items-center gap-2 text-lg font-semibold">
            <MapPin aria-hidden="true" className="h-6 w-6" />
            Street Issues
          </Link>
          <nav aria-label="Main" className="flex flex-wrap gap-1">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) => `${navItem} ${isActive ? navItemCurrent : ''}`}
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 focus:outline-none">
        <Suspense
          fallback={
            <p role="status" className="py-8 text-center text-muted">
              Loading...
            </p>
          }
        >
          <Outlet />
        </Suspense>
      </main>
      <footer className="border-t-2 border-ink bg-surface">
        <p className="mx-auto max-w-5xl px-4 py-4 text-sm text-muted">
          Street Issues. Report It. Track It. Fix It.
        </p>
      </footer>
    </div>
  )
}
