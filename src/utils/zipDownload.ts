import JSZip from 'jszip'
import type { DownloadableImage } from '../types/image'

const triggerDownload = (blob: Blob, fileName: string) => {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1200)
}

export const downloadSingleFile = (file: File, fileName: string) => {
  triggerDownload(file, fileName)
}

export const downloadFilesAsZip = (
  files: DownloadableImage[],
  zipName: string,
  onProgress?: (progress: number) => void,
) => {
  const zip = new JSZip()

  files.forEach((item) => {
    zip.file(item.fileName, item.file)
  })

  return zip
    .generateAsync({ type: 'blob' }, ({ percent }) => onProgress?.(percent))
    .then((blob) => {
      triggerDownload(blob, zipName)
      return blob
    })
    .catch((error) => {
      console.error(error)
      return null
    })
}
