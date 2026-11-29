import { afterEach, describe, expect, it, vi } from 'vitest'

describe('getSupabase', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it('throws a clear error when env vars are missing', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', '')
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '')
    const mod = await import('./supabase')
    expect(mod.isSupabaseConfigured).toBe(false)
    expect(() => mod.getSupabase()).toThrow(/not configured/)
  })

  it('returns one shared client when configured', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://example.supabase.co')
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'dummy-anon-key')
    const mod = await import('./supabase')
    expect(mod.isSupabaseConfigured).toBe(true)
    expect(mod.getSupabase()).toBe(mod.getSupabase())
  })
})
