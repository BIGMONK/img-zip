const MIME_LABELS: Record<string, string> = {
  'image/jpeg': 'JPEG',
  'image/png': 'PNG',
  'image/webp': 'WebP',
}

const MIME_EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}

export const formatBytes = (bytes: number) => {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return '0 B'
  }

  const units = ['B', 'KB', 'MB', 'GB']
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  const value = bytes / 1024 ** exponent
  const digits = exponent === 0 ? 0 : value >= 100 ? 0 : value >= 10 ? 1 : 2

  return `${value.toFixed(digits)} ${units[exponent]}`
}

export const formatPercent = (value: number, digits = 1) => {
  if (!Number.isFinite(value)) {
    return '0%'
  }

  return `${value.toFixed(digits)}%`
}

export const calculateSavings = (originalSize: number, nextSize: number) => {
  if (originalSize <= 0 || nextSize >= originalSize) {
    return 0
  }

  return ((originalSize - nextSize) / originalSize) * 100
}

export const getMimeLabel = (mimeType: string) => MIME_LABELS[mimeType] ?? mimeType.replace('image/', '').toUpperCase()

export const getOutputFileName = (fileName: string, mimeType: string) => {
  const baseName = fileName.replace(/\.[^.]+$/, '')
  const extension = MIME_EXTENSIONS[mimeType] ?? 'jpg'
  return `${baseName}-compressed.${extension}`
}

export const createObjectUrl = (file: Blob) => URL.createObjectURL(file)

export const revokeObjectUrl = (url?: string | null) => {
  if (url) {
    URL.revokeObjectURL(url)
  }
}

export const getImageDimensions = (file: Blob) =>
  new Promise<{ width: number; height: number }>((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const image = new Image()

    image.onload = () => {
      resolve({ width: image.naturalWidth, height: image.naturalHeight })
      URL.revokeObjectURL(url)
    }

    image.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('无法读取图片尺寸'))
    }

    image.src = url
  })
