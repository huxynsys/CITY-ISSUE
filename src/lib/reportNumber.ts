// No 0/O/1/I so IDs are easy to read out loud.
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
// New reports use CI-. SI- (the old "Street Issues" prefix) stays valid so existing reports and links still work.
const PATTERN = /^(CI|SI)-\d{8}-[A-Z2-9]{4}$/

function randomSuffix(random: () => number): string {
  let out = ''
  for (let i = 0; i < 4; i++) {
    out += ALPHABET[Math.floor(random() * ALPHABET.length)]
  }
  return out
}

/** Builds `CI-YYYYMMDD-XXXX` using the local date and a random 4-character suffix. */
export function generateReportNumber(now: Date = new Date(), random: () => number = Math.random): string {
  const y = String(now.getFullYear())
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `CI-${y}${m}${d}-${randomSuffix(random)}`
}

export function isReportNumber(value: string): boolean {
  return PATTERN.test(value)
}
