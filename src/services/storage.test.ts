import { beforeEach, describe, expect, it, vi } from 'vitest'

const upload = vi.fn()
const getPublicUrl = vi.fn()
const fromSpy = vi.fn()

vi.mock('./supabase', () => ({
  getSupabase: () => ({
    storage: {
      from: (b: string) => {
        fromSpy(b)
        return { upload, getPublicUrl }
      },
    },
  }),
}))

import { uploadImage } from './storage'

const png = new File([new Uint8Array(10)], 'evil.exe.html', { type: 'image/png' })

describe('uploadImage', () => {
  beforeEach(() => {
    upload.mockReset().mockResolvedValue({ error: null })
    getPublicUrl.mockReset().mockReturnValue({ data: { publicUrl: 'https://cdn/x.png' } })
    fromSpy.mockReset()
  })

  it('uploads to report-images and returns the public URL', async () => {
    await expect(uploadImage(png, 'reports')).resolves.toBe('https://cdn/x.png')
    expect(fromSpy).toHaveBeenCalledWith('report-images')
    const [path, , options] = upload.mock.calls[0]
    expect(path).toMatch(/^reports\/[0-9a-f-]{36}\.png$/) // extension from MIME type, not file name
    expect(options).toMatchObject({ contentType: 'image/png', upsert: false })
  })

  it('rejects a wrong type or oversized file without uploading', async () => {
    const gif = new File([new Uint8Array(5)], 'a.gif', { type: 'image/gif' })
    await expect(uploadImage(gif, 'reports')).rejects.toThrow(/JPEG, PNG or WebP/)
    const big = new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'b.jpg', { type: 'image/jpeg' })
    await expect(uploadImage(big, 'evidence')).rejects.toThrow(/5 MB/)
    expect(upload).not.toHaveBeenCalled()
  })

  it('throws a clear error when the upload fails', async () => {
    upload.mockResolvedValue({ error: { message: 'bucket missing' } })
    await expect(uploadImage(png, 'reports')).rejects.toThrow('Photo upload failed: bucket missing')
  })
})
