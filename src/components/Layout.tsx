import { Suspense } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { MapPin } from 'lucide-react'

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
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <Link to="/" className="flex min-h-11 items-center gap-2 font-semibold">
            <MapPin aria-hidden="true" className="h-5 w-5" />
            Street Issues
          </Link>
          <nav aria-label="Main" className="flex flex-wrap gap-1">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  `flex min-h-11 items-center rounded-lg px-3 hover:bg-soft ${isActive ? 'bg-soft font-semibold' : ''}`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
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
      <footer className="border-t border-line bg-surface">
        <p className="mx-auto max-w-5xl px-4 py-4 text-sm text-muted">
          Street Issues. Report It. Track It. Fix It.
        </p>
      </footer>
    </div>
  )
}
