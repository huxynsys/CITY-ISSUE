import { Suspense } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { MapPin } from 'lucide-react'
import ErrorBoundary from './ErrorBoundary'
import LoadingRegion from './LoadingRegion'
import Skeleton from './Skeleton'
import { navItem, navItemCurrent, secondaryButton } from './ui'
import { useAuth } from '../hooks/useAuth'
import { signOut } from '../services/auth'

// Citizen links only. The admin pages are not advertised here; staff open /admin directly
// and still have to pass the passcode gate.
const links = [
  { to: '/report', label: 'Report' },
  { to: '/map', label: 'Map' },
  { to: '/about', label: 'About' },
]

// Shown only after sign in. Anonymous reporters reach /dashboard from the report success screen.
const dashboardLink = { to: '/dashboard', label: 'Dashboard' }
export default function Layout() {
  const { pathname } = useLocation()
  const { user } = useAuth()
  const navLinks = user ? [links[0], dashboardLink, ...links.slice(1)] : links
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
            City Issues
          </Link>
          <nav aria-label="Main" className="flex flex-wrap gap-1">
            {navLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) => `${navItem} ${isActive ? navItemCurrent : ''}`}
              >
                {l.label}
              </NavLink>
            ))}
            {user ? (
              <>
                <span className="flex min-h-11 items-center px-2 text-sm" data-testid="user-email">{user.email}</span>
                <button type="button" onClick={() => void signOut().catch(() => {})} className={secondaryButton}>
                  Sign out
                </button>
              </>
            ) : (
              <NavLink to="/signin" className={({ isActive }) => `${navItem} ${isActive ? navItemCurrent : ''}`}>
                Sign in
              </NavLink>
            )}
          </nav>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 focus:outline-none">
        <ErrorBoundary resetKey={pathname}>
          <Suspense
            fallback={
              <LoadingRegion label="Loading…" className="space-y-4">
                <Skeleton className="h-10 w-2/3" />
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-32 w-full" />
              </LoadingRegion>
            }
          >
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      <footer className="on-dark border-t-2 border-ink bg-brand text-on-brand">
        <div className="mx-auto grid max-w-5xl gap-6 px-4 py-8 md:grid-cols-2">
          <div className="space-y-1">
            <p className="text-lg font-semibold">City Issues</p>
            <p>Report It. Track It. Fix It.</p>
          </div>
          <div className="space-y-2">
            <nav aria-label="Footer" className="flex flex-wrap gap-x-5">
              {navLinks.map((l) => (
                <Link
                  key={l.to}
                  to={l.to}
                  className="inline-flex min-h-11 items-center underline underline-offset-2 hover:decoration-2"
                >
                  {l.label}
                </Link>
              ))}
            </nav>
            <p className="text-sm">Reports, photos and locations are public.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
