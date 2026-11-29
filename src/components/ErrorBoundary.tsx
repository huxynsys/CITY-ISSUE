import { Component, type ReactNode } from 'react'
import Alert from './Alert'
import { primaryButton } from './ui'

interface ErrorBoundaryProps {
  children: ReactNode
  /** When this value changes (for example the route), a failed page gets another try. */
  resetKey?: string
  /** Defaults to reloading the browser page. Replaced in tests. */
  onReload?: () => void
}

interface ErrorBoundaryState {
  failed: boolean
}

/**
 * Catches a page that crashes or whose code file fails to download (the routes load lazily),
 * so the visitor sees a message and a reload button instead of a blank screen.
 */
export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { failed: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { failed: true }
  }

  componentDidCatch(error: Error) {
    console.error('A page failed to load or render:', error.message)
  }

  componentDidUpdate(previous: ErrorBoundaryProps) {
    if (this.state.failed && previous.resetKey !== this.props.resetKey) this.setState({ failed: false })
  }

  render() {
    if (!this.state.failed) return this.props.children
    const reload = this.props.onReload ?? (() => window.location.reload())
    return (
      <div className="mx-auto max-w-xl space-y-4 py-8">
        <Alert kind="error">
          <p className="font-semibold">Something went wrong while loading this page.</p>
          <p>Check your connection and try again.</p>
        </Alert>
        <button type="button" onClick={reload} className={primaryButton}>
          Reload page
        </button>
      </div>
    )
  }
}
