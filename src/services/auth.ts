import type { User } from '@supabase/supabase-js'
import { safeError } from '../lib/errors'
import { validateAuthInput } from '../lib/authValidation'
import { getSupabase, isSupabaseConfigured } from './supabase'

export interface SignUpResult {
  /** True when Supabase email confirmation is on and the user must confirm before signing in. */
  needsConfirmation: boolean
}

function clean(email: string) {
  return email.trim().toLowerCase()
}

function assertValid(email: string, password: string, confirmPassword?: string) {
  const errors = Object.values(validateAuthInput({ email, password, confirmPassword }))
  if (errors.length > 0) throw new Error(errors[0])
}

export async function signUp(email: string, password: string, confirmPassword: string): Promise<SignUpResult> {
  assertValid(email, password, confirmPassword)
  const { data, error } = await getSupabase().auth.signUp({ email: clean(email), password })
  if (error) throw new Error('Could not create the account. Check your details and try again.')
  return { needsConfirmation: data.session === null }
}

/** Signs in and returns the user, so the caller can send admins to /admin. */
export async function signIn(email: string, password: string): Promise<User | null> {
  assertValid(email, password)
  const { data, error } = await getSupabase().auth.signInWithPassword({ email: clean(email), password })
  if (error) throw new Error('Wrong email or password.')
  return data.user ?? null
}

export async function signOut(): Promise<void> {
  const { error } = await getSupabase().auth.signOut()
  if (error) throw safeError(error, 'Could not sign out. Please try again.')
}

/** The signed-in user, or null (also when Supabase is not configured). */
export async function getCurrentUser(): Promise<User | null> {
  if (!isSupabaseConfigured) return null
  try {
    const { data } = await getSupabase().auth.getSession()
    return data.session?.user ?? null
  } catch {
    return null
  }
}

/** Calls back on every sign-in and sign-out. Returns an unsubscribe function. */
export function onAuthChange(callback: (user: User | null) => void): () => void {
  if (!isSupabaseConfigured) return () => {}
  const { data } = getSupabase().auth.onAuthStateChange((_event, session) => callback(session?.user ?? null))
  return () => data.subscription.unsubscribe()
}
