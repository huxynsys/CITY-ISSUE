import { beforeEach, describe, expect, it, vi } from 'vitest'

const auth = {
  signUp: vi.fn(),
  signInWithPassword: vi.fn(),
  signOut: vi.fn(),
  getSession: vi.fn(),
}
vi.mock('./supabase', () => ({ isSupabaseConfigured: true, getSupabase: () => ({ auth }) }))
import { getCurrentUser, signIn, signOut, signUp } from './auth'

describe('auth service', () => {
  beforeEach(() => Object.values(auth).forEach((f) => f.mockReset()))

  it('signs up with a trimmed, lower-case email', async () => {
    auth.signUp.mockResolvedValue({ data: { session: null }, error: null })
    const result = await signUp(' A@B.pk ', 'correct-horse-9', 'correct-horse-9')
    expect(auth.signUp).toHaveBeenCalledWith({ email: 'a@b.pk', password: 'correct-horse-9' })
    expect(result).toEqual({ needsConfirmation: true })
  })
  it('reports no confirmation needed when a session is returned', async () => {
    auth.signUp.mockResolvedValue({ data: { session: { access_token: 't' } }, error: null })
    expect(await signUp('a@b.pk', 'correct-horse-9', 'correct-horse-9')).toEqual({ needsConfirmation: false })
  })
  it('rejects invalid input without calling Supabase', async () => {
    await expect(signUp('bad', 'correct-horse-9', 'correct-horse-9')).rejects.toThrow(/valid email/)
    await expect(signUp('a@b.pk', 'correct-horse-9', 'different')).rejects.toThrow(/do not match/)
    await expect(signIn('a@b.pk', '')).rejects.toThrow(/Password/)
    await expect(signUp('a@b.pk', 'password123', 'password123')).rejects.toThrow(/harder to guess/)
    expect(auth.signUp).not.toHaveBeenCalled()
    expect(auth.signInWithPassword).not.toHaveBeenCalled()
  })
  it('shows the Supabase message on sign-up failure', async () => {
    auth.signUp.mockResolvedValue({ data: {}, error: { message: 'User already registered' } })
    await expect(signUp('a@b.pk', 'correct-horse-9', 'correct-horse-9')).rejects.toThrow('Could not create the account. Check your details and try again.')
  })
  it('returns the user after a successful sign in', async () => {
    auth.signInWithPassword.mockResolvedValue({ data: { user: { id: 'u1' } }, error: null })
    expect(await signIn('a@b.pk', 'password1')).toEqual({ id: 'u1' })
  })
  it('gives a generic message for a failed sign in', async () => {
    auth.signInWithPassword.mockResolvedValue({ error: { message: 'Invalid login credentials' } })
    await expect(signIn('a@b.pk', 'password1')).rejects.toThrow('Wrong email or password.')
  })
  it('signs out and surfaces errors', async () => {
    auth.signOut.mockResolvedValue({ error: null })
    await expect(signOut()).resolves.toBeUndefined()
    auth.signOut.mockResolvedValue({ error: { message: 'boom' } })
    await expect(signOut()).rejects.toThrow('Could not sign out. Please try again.')
  })
  it('returns the session user, or null when the lookup fails', async () => {
    auth.getSession.mockResolvedValue({ data: { session: { user: { id: 'u1' } } } })
    expect(await getCurrentUser()).toEqual({ id: 'u1' })
    auth.getSession.mockRejectedValue(new Error('x'))
    expect(await getCurrentUser()).toBeNull()
  })
})
