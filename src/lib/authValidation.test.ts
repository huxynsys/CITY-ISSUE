import { validateAuthInput } from './authValidation'

describe('validateAuthInput', () => {
  it('accepts a valid email and password', () => {
    expect(validateAuthInput({ email: 'a@b.pk', password: 'password1' })).toEqual({})
  })
  it('rejects a bad email', () => {
    expect(validateAuthInput({ email: 'nope', password: 'password1' }).email).toBeDefined()
    expect(validateAuthInput({ email: '', password: 'password1' }).email).toBeDefined()
  })
  it('rejects short and overlong passwords', () => {
    expect(validateAuthInput({ email: 'a@b.pk', password: '1234567' }).password).toBeDefined()
    expect(validateAuthInput({ email: 'a@b.pk', password: 'x'.repeat(73) }).password).toBeDefined()
  })
  it('checks the confirmation only when given', () => {
    expect(validateAuthInput({ email: 'a@b.pk', password: 'password1', confirmPassword: 'other' }).confirmPassword).toBeDefined()
    expect(validateAuthInput({ email: 'a@b.pk', password: 'password1', confirmPassword: 'password1' })).toEqual({})
  })
})
