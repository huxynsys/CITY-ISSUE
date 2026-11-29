import { Link } from 'react-router-dom'
import { SearchX } from 'lucide-react'
import { primaryButton, secondaryButton, staticCard } from '../components/ui'

/** Shown for any address that is not a page of the app. */
export default function NotFound() {
  return (
    <section className={`${staticCard} mx-auto max-w-xl space-y-4 p-8 text-center`}>
      <title>Page not found · Street Issues</title>
      <SearchX aria-hidden="true" className="mx-auto h-10 w-10" />
      <h1 className="text-h1 font-semibold">Page not found</h1>
      <p>The page you opened does not exist.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link to="/" className={primaryButton}>
          Back to home
        </Link>
        <Link to="/report" className={secondaryButton}>
          Report an issue
        </Link>
      </div>
    </section>
  )
}
