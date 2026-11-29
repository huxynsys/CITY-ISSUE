export const CATEGORIES = [
  'pothole',
  'garbage',
  'water_leak',
  'streetlight',
  'drainage',
  'sewerage',
  'public_infrastructure',
] as const

export type Category = (typeof CATEGORIES)[number]

export const CATEGORY_LABELS: Record<Category, string> = {
  pothole: 'Pothole',
  garbage: 'Garbage',
  water_leak: 'Water leak',
  streetlight: 'Streetlight',
  drainage: 'Drainage',
  sewerage: 'Sewerage',
  public_infrastructure: 'Public infrastructure',
}

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const
export const LAHORE_CENTER = { latitude: 31.5204, longitude: 74.3587 } as const

export function isCategory(value: unknown): value is Category {
  return typeof value === 'string' && (CATEGORIES as readonly string[]).includes(value)
}
