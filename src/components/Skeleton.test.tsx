import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import LoadingRegion from './LoadingRegion'
import Skeleton from './Skeleton'

describe('loading placeholders', () => {
  it('hides the grey block from screen readers', () => {
    const { container } = render(<Skeleton className="h-4" />)
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true')
  })

  it('marks the region busy and announces one status message', () => {
    const { container } = render(<LoadingRegion label="Loading reports…"><Skeleton /></LoadingRegion>)
    expect(container.firstChild).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByRole('status')).toHaveTextContent('Loading reports…')
  })
})
