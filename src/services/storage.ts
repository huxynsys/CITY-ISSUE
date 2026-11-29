import { getSupabase } from './supabase'
import { validateImageFile } from '../lib/validation'

const BUCKET = 'report-images'
const EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}

/**
 * Validates the file (type and size), uploads it and returns its public URL.
 * The extension comes from the checked MIME type, never from the file name.
 */
export async function uploadImage(file: File, folder: 'reports' | 'evidence'): Promise<string> {
  const problem = validateImageFile(file)
  if (problem) throw new Error(problem)

  const path = `${folder}/${crypto.randomUUID()}.${EXTENSIONS[file.type]}`
  const bucket = getSupabase().storage.from(BUCKET)
  const { error } = await bucket.upload(path, file, { contentType: file.type, upsert: false })
  if (error) throw new Error(`Photo upload failed: ${error.message}`)
  return bucket.getPublicUrl(path).data.publicUrl
}
