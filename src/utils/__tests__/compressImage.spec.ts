import { beforeEach, describe, expect, it, vi } from 'vitest'

const compressionMock = vi.fn()
const getImageDimensionsMock = vi.fn(async () => ({ width: 1600, height: 900 }))

vi.mock('browser-image-compression', () => ({
  default: compressionMock,
}))

vi.mock('../fileMeta', () => ({
  calculateSavings: (originalSize: number, nextSize: number) =>
    originalSize > nextSize ? ((originalSize - nextSize) / originalSize) * 100 : 0,
  getImageDimensions: getImageDimensionsMock,
  getOutputFileName: (fileName: string, mimeType: string) => {
    const extension = mimeType === 'image/png' ? 'png' : mimeType === 'image/webp' ? 'webp' : 'jpg'
    return `${fileName.replace(/\.[^.]+$/, '')}-compressed.${extension}`
  },
}))

import { compressImageFile } from '../compressImage'
import type { CompressionSettings } from '../../types/image'

const defaultSettings: CompressionSettings = {
  quality: 0.78,
  maxWidthOrHeight: 2400,
  outputFormat: 'auto',
  keepOriginalIfLarger: true,
  concurrency: 2,
}

const createFile = (size: number, name: string, type: string) =>
  new File([new Uint8Array(size)], name, { type })

describe('compressImageFile', () => {
  beforeEach(() => {
    compressionMock.mockReset()
    getImageDimensionsMock.mockClear()
  })

  it('returns compressed result when size is reduced', async () => {
    const originalFile = createFile(1200, 'hero.jpg', 'image/jpeg')
    const compressedBlob = new Blob([new Uint8Array(420)], { type: 'image/jpeg' })
    compressionMock.mockResolvedValue(compressedBlob)

    const result = await compressImageFile(originalFile, defaultSettings)

    expect(result.status).toBe('success')
    expect(result.file?.name).toBe('hero-compressed.jpg')
    expect(result.afterSize).toBe(420)
    expect(result.savings).toBeGreaterThan(60)
  })

  it('keeps original file when compressed file is larger', async () => {
    const originalFile = createFile(600, 'poster.png', 'image/png')
    const largerBlob = new Blob([new Uint8Array(720)], { type: 'image/png' })
    compressionMock.mockResolvedValue(largerBlob)

    const result = await compressImageFile(originalFile, defaultSettings)

    expect(result.status).toBe('warning')
    expect(result.file).toBe(originalFile)
    expect(result.source).toBe('original')
    expect(result.afterSize).toBe(600)
  })

  it('returns error state when compression fails', async () => {
    const originalFile = createFile(900, 'banner.webp', 'image/webp')
    compressionMock.mockRejectedValue(new Error('canvas memory exceeded'))

    const result = await compressImageFile(originalFile, defaultSettings)

    expect(result.status).toBe('error')
    expect(result.file).toBeNull()
    expect(result.errorMessage).toContain('像素过大')
  })
})
