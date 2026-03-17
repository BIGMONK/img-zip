import { beforeEach, describe, expect, it, vi } from 'vitest'

const compressImageFileMock = vi.fn()
const downloadFilesAsZipMock = vi.fn()
const downloadSingleFileMock = vi.fn()
const createObjectUrlMock = vi.fn(() => `blob:${Math.random()}`)
const revokeObjectUrlMock = vi.fn()

vi.mock('../../utils/compressImage', () => ({
  compressImageFile: compressImageFileMock,
}))

vi.mock('../../utils/zipDownload', () => ({
  downloadFilesAsZip: downloadFilesAsZipMock,
  downloadSingleFile: downloadSingleFileMock,
}))

vi.mock('../../utils/fileMeta', () => ({
  calculateSavings: (originalSize: number, nextSize: number) =>
    originalSize > nextSize ? ((originalSize - nextSize) / originalSize) * 100 : 0,
  createObjectUrl: createObjectUrlMock,
  formatBytes: (bytes: number) => `${bytes} B`,
  getImageDimensions: vi.fn(async () => ({ width: 1600, height: 900 })),
  getOutputFileName: (fileName: string) => `${fileName.replace(/\.[^.]+$/, '')}-compressed.jpg`,
  revokeObjectUrl: revokeObjectUrlMock,
}))

import { useCompressionQueue } from '../useCompressionQueue'

const createFile = (size: number, name: string, type: string) =>
  new File([new Uint8Array(size)], name, { type })

describe('useCompressionQueue', () => {
  beforeEach(() => {
    compressImageFileMock.mockReset()
    downloadFilesAsZipMock.mockReset()
    downloadSingleFileMock.mockReset()
    createObjectUrlMock.mockClear()
    revokeObjectUrlMock.mockClear()
  })

  it('adds files and compresses all supported items', async () => {
    compressImageFileMock.mockImplementation(async (file: File, _settings: unknown, onProgress?: (value: number) => void) => {
      onProgress?.(55)
      return {
        file: new File([new Uint8Array(320)], `${file.name.replace(/\.[^.]+$/, '')}-compressed.jpg`, {
          type: 'image/jpeg',
        }),
        status: 'success',
        note: '压缩完成',
        errorMessage: '',
        beforeSize: file.size,
        afterSize: 320,
        savings: 60,
        width: 1200,
        height: 800,
        source: 'compressed',
      }
    })

    const queue = useCompressionQueue()
    await queue.addFiles([
      createFile(800, 'one.jpg', 'image/jpeg'),
      createFile(700, 'two.png', 'image/png'),
    ])
    await queue.compressAll()

    expect(queue.items.value).toHaveLength(2)
    expect(queue.summary.value.successCount).toBe(2)
    expect(queue.summary.value.downloadableCount).toBe(2)
    expect(queue.overallProgress.value).toBe(100)
  })

  it('marks unsupported files as error items immediately', async () => {
    const queue = useCompressionQueue()
    await queue.addFiles([createFile(500, 'animated.gif', 'image/gif')])

    expect(queue.items.value[0].status).toBe('error')
    expect(queue.items.value[0].errorMessage).toContain('暂仅支持')
  })

  it('downloads single file and batch zip after compression', async () => {
    compressImageFileMock.mockResolvedValue({
      file: new File([new Uint8Array(240)], 'cover-compressed.jpg', { type: 'image/jpeg' }),
      status: 'success',
      note: '压缩完成',
      errorMessage: '',
      beforeSize: 640,
      afterSize: 240,
      savings: 62.5,
      width: 1200,
      height: 800,
      source: 'compressed',
    })
    downloadFilesAsZipMock.mockResolvedValue(new Blob(['zip']))

    const queue = useCompressionQueue()
    await queue.addFiles([createFile(640, 'cover.jpg', 'image/jpeg')])
    await queue.compressAll()

    queue.downloadItem(queue.items.value[0].id)
    await queue.downloadAll()

    expect(downloadSingleFileMock).toHaveBeenCalledTimes(1)
    expect(downloadFilesAsZipMock).toHaveBeenCalledTimes(1)
    expect(queue.items.value[0].downloaded).toBe(true)
  })
})
