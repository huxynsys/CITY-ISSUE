import { ALLOWED_IMAGE_TYPES, CATEGORIES, MAX_IMAGE_BYTES } from './constants'

export interface ReportInput {
  title: string
  description: string
  category: string
  latitude: number
  longitude: number
}

export type ReportInputErrors = Partial<Record<keyof ReportInput, string>>

/** Returns an error message, or null when the file is an allowed image of at most 5 MB. */
export function validateImageFile(file: { type: string; size: number }): string | null {
  if (!(ALLOWED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    return 'Photo must be a JPEG, PNG or WebP image.'
  }
  if (file.size > MAX_IMAGE_BYTES) return 'Photo must be 5 MB or smaller.'
  if (file.size === 0) return 'Photo file is empty.'
  return null
}

/** Checks required fields, text length, category and coordinates. Empty object means valid. */
export function validateReportInput(input: ReportInput): ReportInputErrors {
  const errors: ReportInputErrors = {}
  const title = input.title.trim()
  const description = input.description.trim()
  if (title.length < 3 || title.length > 120) errors.title = 'Title must be 3 to 120 characters.'
  if (description.length < 10 || description.length > 1000) {
    errors.description = 'Description must be 10 to 1000 characters.'
  }
  if (!(CATEGORIES as readonly string[]).includes(input.category)) errors.category = 'Choose a category.'
  if (!Number.isFinite(input.latitude) || input.latitude < -90 || input.latitude > 90) {
    errors.latitude = 'Latitude must be between -90 and 90.'
  }
  if (!Number.isFinite(input.longitude) || input.longitude < -180 || input.longitude > 180) {
    errors.longitude = 'Longitude must be between -180 and 180.'
  }
  return errors
}
