import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const netlify = readFileSync('netlify.toml', 'utf8')

describe('netlify.toml security headers', () => {
  it('sets the key headers', () => {
    for (const header of [
      'Content-Security-Policy',
      'X-Content-Type-Options',
      'X-Frame-Options',
      'Strict-Transport-Security',
      'Cross-Origin-Opener-Policy',
      'Cross-Origin-Resource-Policy',
    ]) {
      expect(netlify).toContain(header)
    }
  })
  it('keeps scripts to our own origin and blocks framing', () => {
    expect(netlify).toContain("script-src 'self'")
    expect(netlify).toContain("frame-ancestors 'none'")
    expect(netlify).not.toContain("script-src 'self' 'unsafe")
  })
})
