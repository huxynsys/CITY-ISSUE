export interface AuthInput {
  email: string
  password: string
  confirmPassword?: string
}
export type AuthErrors = Partial<Record<keyof AuthInput, string>>
export const MIN_PASSWORD_LENGTH = 8
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
/** Checks email format and password length. Pass confirmPassword to also check that it matches. */
export function validateAuthInput(input: AuthInput): AuthErrors {
  const errors: AuthErrors = {}
  const email = input.email.trim()
  if (email.length === 0 || email.length > 254 || !EMAIL_PATTERN.test(email)) {
    errors.email = 'Enter a valid email address.'
  }
  if (input.password.length < MIN_PASSWORD_LENGTH || input.password.length > 72) {
    errors.password = `Password must be ${MIN_PASSWORD_LENGTH} to 72 characters.`
  }
  if (input.confirmPassword !== undefined && input.confirmPassword !== input.password) {
    errors.confirmPassword = 'Passwords do not match.'
  }
  return errors
}
