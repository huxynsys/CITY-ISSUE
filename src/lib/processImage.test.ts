import { afterEach, describe, expect, it, vi } from 'vitest'
import { prepareImage, scaledSize, sniffImageType } from './processImage'

const JPEG = [0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]
const WEBP = [0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4, 0x57, 0x45, 0x42, 0x50]
const file = (bytes: number[], type: string, name = 'p') => new File([new Uint8Array(bytes)], name, { type })

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('sniffImageType', () => {
  it('recognises JPEG, PNG and WebP by their first bytes', async () => {
    expect(await sniffImageType(file(JPEG, 'x'))).toBe('image/jpeg')
    expect(await sniffImageType(file(PNG, 'x'))).toBe('image/png')
    expect(await sniffImageType(file(WEBP, 'x'))).toBe('image/webp')
  })
  it('rejects scripts, executables, GIF, SVG, empty and RIFF-but-not-WebP files', async () => {
    expect(await sniffImageType(new Blob(['<script>alert(1)</script>']))).toBeNull()
    expect(await sniffImageType(new Blob(['<svg xmlns="http://www.w3.org/2000/svg"></svg>']))).toBeNull()
    expect(await sniffImageType(new Blob([new Uint8Array([0x4d, 0x5a, 0x90, 0])]))).toBeNull()
    expect(await sniffImageType(new Blob(['GIF89a......']))).toBeNull()
    expect(await sniffImageType(new Blob([]))).toBeNull()
    const wav = [0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4, 0x57, 0x41, 0x56, 0x45]
    expect(await sniffImageType(new Blob([new Uint8Array(wav)]))).toBeNull()
  })
})

describe('scaledSize', () => {
  it('shrinks the longer side to 1600 and keeps the ratio', () => {
    expect(scaledSize(4000, 3000)).toEqual({ width: 1600, height: 1200 })
    expect(scaledSize(3000, 6000)).toEqual({ width: 800, height: 1600 })
  })
  it('never enlarges a small image', () => {
    expect(scaledSize(800, 600)).toEqual({ width: 800, height: 600 })
  })
})

describe('prepareImage', () => {
  it('rejects a file whose contents do not match its declared type', async () => {
    await expect(prepareImage(file(PNG, 'image/jpeg'))).rejects.toThrow(/not a valid/)
    await expect(prepareImage(new File(['<html>'], 'a.jpg', { type: 'image/jpeg' }))).rejects.toThrow(/not a valid/)
  })
  it('keeps the original when the browser has no image decoding', async () => {
    vi.stubGlobal('createImageBitmap', undefined)
    const original = file(JPEG, 'image/jpeg')
    expect(await prepareImage(original)).toBe(original)
  })
  it('rejects a file that has valid first bytes but cannot be decoded', async () => {
    vi.stubGlobal('createImageBitmap', vi.fn().mockRejectedValue(new Error('bad')))
    await expect(prepareImage(file(JPEG, 'image/jpeg'))).rejects.toThrow(/could not be read/)
  })
  it('re-encodes a decoded image as a smaller JPEG with the scaled size', async () => {
    const close = vi.fn()
    vi.stubGlobal('createImageBitmap', vi.fn().mockResolvedValue({ width: 4000, height: 2000, close }))
    const drawImage = vi.fn()
    const ctx = { fillRect: vi.fn(), drawImage, fillStyle: '' }
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx as never)
    let size = { w: 0, h: 0 }
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(function (this: HTMLCanvasElement, cb) {
      size = { w: this.width, h: this.height }
      cb(new Blob([new Uint8Array([1, 2, 3])], { type: 'image/jpeg' }))
    })
    const out = await prepareImage(file(PNG, 'image/png', 'big.png'))
    expect(size).toEqual({ w: 1600, h: 800 })
    expect(out.type).toBe('image/jpeg')
    expect(out.name).toBe('photo.jpg')
    expect(drawImage).toHaveBeenCalledWith(expect.anything(), 0, 0, 1600, 800)
    expect(close).toHaveBeenCalled()
  })
})
