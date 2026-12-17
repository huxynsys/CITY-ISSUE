export interface AuthInput {
  email: string
  password: string
  /** Pass it on sign up only. It also turns on the stricter new-password rules. */
  confirmPassword?: string
}
export type AuthErrors = Partial<Record<keyof AuthInput, string>>
export const MIN_PASSWORD_LENGTH = 10
const MAX_PASSWORD_LENGTH = 72
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
// A short list of the most guessed passwords. Not exhaustive; Supabase can also check leaked passwords.
const COMMON_PASSWORDS = new Set([
  'password', 'password1', 'password12', 'password123', 'passw0rd123', '1234567890', '12345678910',
  'qwertyuiop', 'qwerty12345', 'qwerty123456', 'iloveyou123', 'letmein1234', 'welcome1234', 'admin12345',
  'abc1234567', '1q2w3e4r5t', '0123456789', '1111111111', 'pakistan123', 'lahore12345',
])

/**
 * Checks email format and password. Sign in only needs a non-empty password, so existing accounts can
 * still log in. Sign up (confirmPassword given) needs 10 to 72 characters, not a common password,
 * not the email name, and a matching confirmation.
 */
export function validateAuthInput(input: AuthInput): AuthErrors {
  const errors: AuthErrors = {}
  const email = input.email.trim()
  if (email.length === 0 || email.length > 254 || !EMAIL_PATTERN.test(email)) {
    errors.email = 'Enter a valid email address.'
  }
  const signUp = input.confirmPassword !== undefined
  const length = input.password.length
  if (length === 0 || length > MAX_PASSWORD_LENGTH) {
    errors.password = `Password must be 1 to ${MAX_PASSWORD_LENGTH} characters.`
  } else if (signUp) {
    const lower = input.password.toLowerCase()
    const name = email.split('@')[0].toLowerCase()
    if (length < MIN_PASSWORD_LENGTH) {
      errors.password = `Password must be ${MIN_PASSWORD_LENGTH} to ${MAX_PASSWORD_LENGTH} characters.`
    } else if (COMMON_PASSWORDS.has(lower) || new Set(lower).size < 3 || (name.length >= 4 && lower.includes(name))) {
      errors.password = 'Choose a password that is harder to guess.'
    }
  }
  if (signUp && input.confirmPassword !== input.password) {
    errors.confirmPassword = 'Passwords do not match.'
  }
  return errors
}
