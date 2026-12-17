import { validateAuthInput } from './authValidation'

const strong = 'correct-horse-9'

describe('validateAuthInput', () => {
  it('accepts a valid email and strong password on sign up', () => {
    expect(validateAuthInput({ email: 'a@b.pk', password: strong, confirmPassword: strong })).toEqual({})
  })
  it('rejects a bad email', () => {
    expect(validateAuthInput({ email: 'nope', password: strong }).email).toBeDefined()
    expect(validateAuthInput({ email: '', password: strong }).email).toBeDefined()
  })
  it('sign in only needs a password up to 72 characters, so old short passwords still work', () => {
    expect(validateAuthInput({ email: 'a@b.pk', password: 'oldpass8' })).toEqual({})
    expect(validateAuthInput({ email: 'a@b.pk', password: '' }).password).toBeDefined()
    expect(validateAuthInput({ email: 'a@b.pk', password: 'x'.repeat(73) }).password).toBeDefined()
  })
  it('sign up needs at least 10 characters', () => {
    const short = 'abc-def-9'
    expect(validateAuthInput({ email: 'a@b.pk', password: short, confirmPassword: short }).password).toMatch(/10/)
  })
  it('sign up rejects common, repeated and email-based passwords', () => {
    for (const bad of ['password123', 'Password123', 'aaaaaaaaaa', 'abababababab']) {
      expect(validateAuthInput({ email: 'a@b.pk', password: bad, confirmPassword: bad }).password).toMatch(/harder/)
    }
    const own = 'sarah.khan-2024'
    expect(validateAuthInput({ email: 'sarah.khan@b.pk', password: own, confirmPassword: own }).password).toMatch(/harder/)
  })
  it('checks the confirmation only on sign up', () => {
    expect(validateAuthInput({ email: 'a@b.pk', password: strong, confirmPassword: 'other' }).confirmPassword).toBeDefined()
  })
})
