import { Link } from 'react-router-dom'
import { ThumbsUp } from 'lucide-react'
import { secondaryButton, textLink } from './ui'

interface MeTooButtonProps {
  count: number
  voted: boolean
  signedIn: boolean
  onVote: () => void
}

/** "Me too" with the count. Signed-out visitors see the count and a sign-in link. */
export default function MeTooButton({ count, voted, signedIn, onVote }: MeTooButtonProps) {
  const label = `${count} ${count === 1 ? 'person' : 'people'} said me too`
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      {signedIn ? (
        <button type="button" onClick={onVote} disabled={voted} className={`${secondaryButton} min-h-9 px-3 text-sm`}>
          <ThumbsUp aria-hidden="true" className="h-4 w-4" />
          {voted ? 'You said me too' : 'Me too'}
        </button>
      ) : (
        <Link to="/signin" className={textLink}>Sign in to say me too</Link>
      )}
      <span className="text-sm text-muted" data-testid="me-too-count">{label}</span>
    </span>
  )
}
