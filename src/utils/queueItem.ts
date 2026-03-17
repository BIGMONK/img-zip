import {
  MAX_FILE_SIZE,
  SUPPORTED_MIME_TYPE_SET,
  type CompressionSettings,
  type ImageQueueItem,
} from '../types/image'
import { createObjectUrl, formatBytes, getImageDimensions, revokeObjectUrl } from './fileMeta'

const createQueueId = () => `${Date.now()}-${Math.random().toString(16).slice(2)}`

export const cloneSettings = (settings: CompressionSettings): CompressionSettings => ({ ...settings })

export const normalizeSettings = (settings: CompressionSettings): CompressionSettings => ({
  quality: Math.min(Math.max(settings.quality, 0.2), 0.95),
  maxWidthOrHeight:
    settings.maxWidthOrHeight && settings.maxWidthOrHeight >= 320
      ? Math.min(settings.maxWidthOrHeight, 6000)
      : null,
  outputFormat: settings.outputFormat,
  keepOriginalIfLarger: settings.keepOriginalIfLarger,
  concurrency: Math.min(Math.max(settings.concurrency, 1), 3),
})

export const revokeItemUrls = (item: ImageQueueItem) => {
  revokeObjectUrl(item.sourceUrl)
  if (item.resultUrl && item.resultUrl !== item.sourceUrl) {
    revokeObjectUrl(item.resultUrl)
  }
}

export const createValidationMessage = (file: File) => {
  if (!SUPPORTED_MIME_TYPE_SET.has(file.type)) {
    return '暂仅支持 JPG、PNG、WebP 格式。'
  }

  if (file.size > MAX_FILE_SIZE) {
    return `单张图片建议控制在 ${formatBytes(MAX_FILE_SIZE)} 以内。`
  }

  return ''
}

export const createQueueItem = (file: File): Promise<ImageQueueItem> => {
  const sourceUrl = createObjectUrl(file)
  const note = createValidationMessage(file)

  return getImageDimensions(file)
    .then(({ width, height }): ImageQueueItem => ({
      id: createQueueId(),
      file,
      originalName: file.name,
      originalType: file.type,
      originalSize: file.size,
      sourceUrl,
      width,
      height,
      status: note ? 'error' : 'idle',
      progress: 0,
      note: note || '图片已加入队列，准备压缩。',
      errorMessage: note,
      compressedFile: null,
      compressedSize: null,
      resultUrl: null,
      outputWidth: null,
      outputHeight: null,
      savings: null,
      downloaded: false,
      createdAt: Date.now(),
    }))
    .catch((error): ImageQueueItem => {
      console.error(error)
      return {
        id: createQueueId(),
        file,
        originalName: file.name,
        originalType: file.type,
        originalSize: file.size,
        sourceUrl,
        width: 0,
        height: 0,
        status: note ? 'error' : 'warning',
        progress: 0,
        note: note || '已加入队列，但暂时无法读取图片尺寸。',
        errorMessage: note,
        compressedFile: null,
        compressedSize: null,
        resultUrl: null,
        outputWidth: null,
        outputHeight: null,
        savings: null,
        downloaded: false,
        createdAt: Date.now(),
      }
    })
}
