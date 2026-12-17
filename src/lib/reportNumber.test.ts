import { generateReportNumber, isReportNumber } from './reportNumber'

describe('report numbers', () => {
  it('uses the local date and the CI-YYYYMMDD-XXXX format', () => {
    const n = generateReportNumber(new Date(2025, 0, 5))
    expect(n).toMatch(/^CI-20250105-[A-Z2-9]{4}$/)
    expect(isReportNumber(n)).toBe(true)
  })

  it('builds the suffix from the random source', () => {
    expect(generateReportNumber(new Date(2025, 11, 31), () => 0)).toBe('CI-20251231-AAAA')
    expect(generateReportNumber(new Date(2025, 11, 31), () => 0.999999)).toBe('CI-20251231-9999')
  })

  it('gives different suffixes across calls', () => {
    const set = new Set(Array.from({ length: 20 }, () => generateReportNumber()))
    expect(set.size).toBeGreaterThan(1)
  })

  it('still accepts old SI- numbers', () => {
    expect(isReportNumber('SI-20250105-ABCD')).toBe(true)
    expect(isReportNumber('CI-20250105-ABCD')).toBe(true)
    expect(isReportNumber('XX-20250105-ABCD')).toBe(false)
  })
  it('rejects malformed numbers', () => {
    expect(isReportNumber('SI-20250105-ABC')).toBe(false)
    expect(isReportNumber('si-20250105-ABCD')).toBe(false)
    expect(isReportNumber('SI-20250105-AB0D')).toBe(false)
    expect(isReportNumber('')).toBe(false)
  })
})
