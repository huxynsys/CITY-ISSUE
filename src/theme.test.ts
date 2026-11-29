/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { contrastRatio } from './test/contrast'

// Vitest replaces CSS imports with an empty string, so read the real stylesheet from disk.
const css = readFileSync('src/index.css', 'utf8')

/** The colour tokens as written in the @theme block of src/index.css. */
function tokens(): Record<string, string> {
  const theme = css.slice(css.indexOf('@theme'), css.indexOf('@layer base'))
  const found: Record<string, string> = {}
  for (const match of theme.matchAll(/--color-([a-z-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) found[match[1]] = match[2]
  return found
}

const t = tokens()

describe('contrast helper', () => {
  it('gives 21 for black on white and 1 for the same colour', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5)
    expect(contrastRatio('#336699', '#336699')).toBeCloseTo(1, 5)
  })

  it('does not depend on the order of the colours', () => {
    expect(contrastRatio('#111111', '#f4f0ec')).toBeCloseTo(contrastRatio('#f4f0ec', '#111111'), 10)
  })
})

describe('theme tokens', () => {
  it('defines every colour token the design uses', () => {
    for (const name of ['canvas', 'surface', 'brand', 'on-brand', 'ink', 'muted', 'soft', 'line', 'danger']) {
      expect(t[name], `--color-${name}`).toMatch(/^#[0-9a-f]{6}$/i)
    }
  })

  // [text colour, background colour, minimum ratio]. Text needs 4.5:1, icons and focus rings 3:1.
  const pairs: [string, string, number][] = [
    ['ink', 'canvas', 4.5],
    ['ink', 'surface', 4.5],
    ['ink', 'soft', 4.5],
    ['brand', 'canvas', 4.5],
    ['brand', 'surface', 4.5],
    ['brand', 'soft', 4.5],
    ['on-brand', 'brand', 4.5],
    ['surface', 'ink', 4.5],
    ['muted', 'canvas', 4.5],
    ['muted', 'surface', 4.5],
    ['muted', 'soft', 4.5],
    ['danger', 'canvas', 4.5],
    ['danger', 'surface', 4.5],
    ['danger', 'soft', 4.5],
    ['pending', 'pending-bg', 4.5],
    ['progress', 'progress-bg', 4.5],
    ['resolved', 'resolved-bg', 4.5],
    ['pending', 'canvas', 3],
    ['progress', 'canvas', 3],
    ['resolved', 'canvas', 3],
    ['ink', 'canvas', 3],
    ['on-brand', 'brand', 3],
  ]

  it.each(pairs)('%s on %s is at least %s:1', (fg, bg, min) => {
    expect(contrastRatio(t[fg], t[bg])).toBeGreaterThanOrEqual(min)
  })

  it('keeps the decorative line colour out of text and border duty', () => {
    // `line` is about 1.4:1 on the page, so it must never be the only boundary of a field.
    expect(contrastRatio(t.line, t.canvas)).toBeLessThan(3)
  })
})
