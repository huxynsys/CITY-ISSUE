import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import About from './About'

describe('About', () => {
  it('renders every section and the report link', () => {
    render(
      <MemoryRouter>
        <About />
      </MemoryRouter>,
    )
    expect(screen.getByRole('heading', { level: 1, name: 'About Street Issues' })).toBeInTheDocument()
    for (const name of [
      'Our Mission',
      'Our Vision',
      'What Can You Report?',
      'How It Works',
      'Our Core Values',
      'Be Part of the Change',
    ]) {
      expect(screen.getByRole('heading', { level: 2, name })).toBeInTheDocument()
    }
    expect(screen.getAllByRole('listitem')).toHaveLength(6 + 4 + 5)
    expect(screen.getByRole('link', { name: 'Report an issue' })).toHaveAttribute('href', '/report')
  })
})
