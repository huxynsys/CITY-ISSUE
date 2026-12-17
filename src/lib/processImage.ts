import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES } from './constants'

export const MAX_IMAGE_SIDE = 1600
export const JPEG_QUALITY = 0.8

type AllowedType = (typeof ALLOWED_IMAGE_TYPES)[number]

function startsWith(bytes: Uint8Array, signature: number[], offset = 0): boolean {
  return signature.every((value, i) => bytes[offset + i] === value)
}

/**
 * Reads the first bytes of the file and returns the real image type (JPEG, PNG or WebP),
 * or null for anything else. The file name and the browser-reported type are not trusted.
 */
export async function sniffImageType(file: Blob): Promise<AllowedType | null> {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer())
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return 'image/jpeg'
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'image/png'
  // WebP: "RIFF" + 4 size bytes + "WEBP"
  if (startsWith(bytes, [0x52, 0x49, 0x46, 0x46]) && startsWith(bytes, [0x57, 0x45, 0x42, 0x50], 8)) return 'image/webp'
  return null
}

/** Returns the scaled size so the longer side is at most `max`. Never enlarges. */
export function scaledSize(width: number, height: number, max = MAX_IMAGE_SIDE) {
  const longest = Math.max(width, height)
  if (longest <= max) return { width, height }
  const ratio = max / longest
  return { width: Math.max(1, Math.round(width * ratio)), height: Math.max(1, Math.round(height * ratio)) }
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', JPEG_QUALITY))
}

/**
 * Makes a photo safe and small before upload.
 * 1. The first bytes must be a real JPEG, PNG or WebP that matches the declared type, else it is rejected.
 * 2. The image is decoded, scaled to at most 1600 px and saved again as JPEG. This drops anything hidden
 *    in the file (scripts, appended data) and the EXIF location and camera data. A file that cannot be
 *    decoded as an image is rejected.
 * If the browser has no canvas support, the original is kept after step 1.
 */
export async function prepareImage(file: File): Promise<File> {
  const real = await sniffImageType(file)
  if (!real || real !== file.type) throw new Error('This file is not a valid JPEG, PNG or WebP image.')
  if (file.size > MAX_IMAGE_BYTES) throw new Error('Photo must be 5 MB or smaller.')
  if (typeof createImageBitmap !== 'function' || typeof document === 'undefined') return file

  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new Error('This file could not be read as an image.')
  }
  try {
    const { width, height } = scaledSize(bitmap.width, bitmap.height)
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) return file
    ctx.fillStyle = '#ffffff' // JPEG has no transparency
    ctx.fillRect(0, 0, width, height)
    ctx.drawImage(bitmap, 0, 0, width, height)
    const blob = await canvasToBlob(canvas)
    if (!blob || blob.size === 0) return file
    return new File([blob], 'photo.jpg', { type: 'image/jpeg' })
  } finally {
    bitmap.close?.()
  }
}
