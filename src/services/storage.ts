import { getSupabase } from './supabase'
import { safeError } from '../lib/errors'
import { prepareImage } from '../lib/processImage'
import { validateImageFile } from '../lib/validation'

const BUCKET = 'report-images'
const EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}

/**
 * Validates the file (type and size), checks its real contents, shrinks and re-encodes it,
 * uploads it and returns its public URL.
 * The extension comes from the checked type, never from the file name.
 */
export async function uploadImage(file: File, folder: 'reports' | 'evidence'): Promise<string> {
  const problem = validateImageFile(file)
  if (problem) throw new Error(problem)

  const safe = await prepareImage(file)
  const path = `${folder}/${crypto.randomUUID()}.${EXTENSIONS[safe.type]}`
  const bucket = getSupabase().storage.from(BUCKET)
  const { error } = await bucket.upload(path, safe, { contentType: safe.type, upsert: false })
  if (error) throw safeError(error, 'Photo upload failed. Please try again.')
  return bucket.getPublicUrl(path).data.publicUrl
}
