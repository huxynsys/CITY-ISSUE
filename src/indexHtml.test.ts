import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const html = readFileSync('index.html', 'utf8')

describe('index.html', () => {
  it('has the title, description, favicon and social tags', () => {
    expect(html).toContain('<title>City Issues')
    for (const tag of ['name="description"', 'rel="icon"', 'property="og:title"', 'property="og:description"', 'name="twitter:card"']) {
      expect(html).toContain(tag)
    }
  })
  it('never uses the old product name', () => {
    expect(html).not.toContain('Street Issues')
  })
})
