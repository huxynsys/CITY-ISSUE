import { MAX_IMAGE_BYTES } from './constants'
import { validateImageFile, validateReportInput, type ReportInput } from './validation'

const valid: ReportInput = {
  title: 'Big pothole',
  description: 'A deep pothole on the main road.',
  category: 'pothole',
  latitude: 31.5,
  longitude: 74.3,
}

describe('validateImageFile', () => {
  it('accepts JPEG, PNG and WebP up to 5 MB', () => {
    for (const type of ['image/jpeg', 'image/png', 'image/webp']) {
      expect(validateImageFile({ type, size: MAX_IMAGE_BYTES })).toBeNull()
    }
  })
  it('rejects other types, oversized and empty files', () => {
    expect(validateImageFile({ type: 'image/gif', size: 10 })).toMatch(/JPEG, PNG or WebP/)
    expect(validateImageFile({ type: 'application/pdf', size: 10 })).not.toBeNull()
    expect(validateImageFile({ type: 'image/png', size: MAX_IMAGE_BYTES + 1 })).toMatch(/5 MB/)
    expect(validateImageFile({ type: 'image/png', size: 0 })).toMatch(/empty/)
  })
})

describe('validateReportInput', () => {
  it('returns no errors for valid input', () => {
    expect(validateReportInput(valid)).toEqual({})
  })
  it('flags short or blank text (trimmed) and long text', () => {
    expect(validateReportInput({ ...valid, title: '  a ' }).title).toBeDefined()
    expect(validateReportInput({ ...valid, description: 'short' }).description).toBeDefined()
    expect(validateReportInput({ ...valid, title: 'x'.repeat(121) }).title).toBeDefined()
    expect(validateReportInput({ ...valid, description: 'x'.repeat(1001) }).description).toBeDefined()
  })
  it('flags an unknown category', () => {
    expect(validateReportInput({ ...valid, category: 'noise' }).category).toBeDefined()
  })
  it('flags out-of-range or non-numeric coordinates', () => {
    expect(validateReportInput({ ...valid, latitude: 91 }).latitude).toBeDefined()
    expect(validateReportInput({ ...valid, longitude: -181 }).longitude).toBeDefined()
    expect(validateReportInput({ ...valid, latitude: NaN }).latitude).toBeDefined()
  })
})
