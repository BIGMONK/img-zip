import imageCompression from 'browser-image-compression'
import type { CompressionResult, CompressionSettings, OutputFormat } from '../types/image'
import { calculateSavings, getImageDimensions, getOutputFileName } from './fileMeta'

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

const resolveOutputFormat = (fileType: string, outputFormat: OutputFormat) => {
  if (outputFormat !== 'auto') {
    return outputFormat
  }

  if (fileType === 'image/png' || fileType === 'image/webp') {
    return fileType
  }

  return 'image/jpeg'
}

const resolveErrorMessage = (error: unknown) => {
  const text = String(error).toLowerCase()

  if (text.includes('memory') || text.includes('canvas')) {
    return '图片像素过大，建议先降低最长边限制后再重试。'
  }

  if (text.includes('type')) {
    return '当前格式暂不支持压缩，请切换为 JPG、PNG 或 WebP。'
  }

  return '压缩引擎执行失败，请调整参数后重试。'
}

export const compressImageFile = (
  file: File,
  settings: CompressionSettings,
  onProgress?: (progress: number) => void,
): Promise<CompressionResult> => {
  const outputType = resolveOutputFormat(file.type, settings.outputFormat)

  return imageCompression(file, {
    useWebWorker: true,
    initialQuality: clamp(settings.quality, 0.2, 0.95),
    maxWidthOrHeight: settings.maxWidthOrHeight ?? undefined,
    fileType: outputType,
    onProgress,
  })
    .then((compressedBlob) => {
      const compressedFile = new File([compressedBlob], getOutputFileName(file.name, outputType), {
        type: outputType,
        lastModified: Date.now(),
      })
      const keepOriginal = settings.keepOriginalIfLarger && compressedFile.size >= file.size
      const finalFile = keepOriginal ? file : compressedFile

      return getImageDimensions(finalFile).then(({ width, height }) => {
        const result: CompressionResult = {
          file: finalFile,
          status: keepOriginal ? 'warning' : 'success',
          note: keepOriginal ? '压缩收益不明显，已自动保留原图。' : '压缩完成，可直接下载。',
          errorMessage: '',
          beforeSize: file.size,
          afterSize: finalFile.size,
          savings: calculateSavings(file.size, finalFile.size),
          width,
          height,
          source: keepOriginal ? 'original' : 'compressed',
        }

        return result
      })
    })
    .catch((error: unknown) => {
      console.error(error)

      return getImageDimensions(file)
        .then(({ width, height }) => {
          const result: CompressionResult = {
            file: null,
            status: 'error',
            note: '压缩失败，请调整参数后再试。',
            errorMessage: resolveErrorMessage(error),
            beforeSize: file.size,
            afterSize: file.size,
            savings: 0,
            width,
            height,
            source: 'original',
          }

          return result
        })
        .catch(() => {
          const result: CompressionResult = {
            file: null,
            status: 'error',
            note: '压缩失败，请调整参数后再试。',
            errorMessage: resolveErrorMessage(error),
            beforeSize: file.size,
            afterSize: file.size,
            savings: 0,
            width: 0,
            height: 0,
            source: 'original',
          }

          return result
        })
    })
}
