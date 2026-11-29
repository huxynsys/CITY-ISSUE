import { render, screen } from '@testing-library/react'
import StatusBadge from './StatusBadge'

describe('StatusBadge', () => {
  it.each([['pending', 'Pending'], ['in_progress', 'In progress'], ['resolved', 'Resolved']] as const)(
    'shows an icon and the text label for %s',
    (status, label) => {
      const { container } = render(<StatusBadge status={status} />)
      expect(screen.getByText(label)).toBeInTheDocument()
      expect(container.querySelector('svg')).toBeInTheDocument()
    },
  )
})
