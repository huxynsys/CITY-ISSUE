import { checkPasscode } from './adminAuth'

describe('checkPasscode', () => {
  it('accepts the exact passcode, ignoring surrounding spaces', () => {
    expect(checkPasscode('example-passcode-1', 'example-passcode-1')).toBe(true)
    expect(checkPasscode('  example-passcode-1 ', 'example-passcode-1')).toBe(true)
  })
  it('rejects a wrong or differently cased passcode', () => {
    expect(checkPasscode('wrong', 'example-passcode-1')).toBe(false)
    expect(checkPasscode('EXAMPLE-PASSCODE-1', 'example-passcode-1')).toBe(false)
  })
  it('never unlocks when no passcode is configured', () => {
    expect(checkPasscode('', '')).toBe(false)
    expect(checkPasscode('', undefined)).toBe(false)
    expect(checkPasscode('anything', undefined)).toBe(false)
    expect(checkPasscode('', '   ')).toBe(false)
    expect(checkPasscode('  ', '   ')).toBe(false)
  })
})
