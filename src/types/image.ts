export const SUPPORTED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const
export const SUPPORTED_MIME_TYPE_SET = new Set<string>(SUPPORTED_MIME_TYPES)
export const MAX_QUEUE_SIZE = 40
export const MAX_FILE_SIZE = 25 * 1024 * 1024

export type SupportedMimeType = (typeof SUPPORTED_MIME_TYPES)[number]
export type OutputFormat = 'auto' | SupportedMimeType
export type CompressionStatus = 'idle' | 'queued' | 'processing' | 'success' | 'warning' | 'error'
export type CompressionOutcome = 'success' | 'warning' | 'error'

export interface CompressionSettings {
  quality: number
  maxWidthOrHeight: number | null
  outputFormat: OutputFormat
  keepOriginalIfLarger: boolean
  concurrency: number
}

export interface CompressionResult {
  file: File | null
  status: CompressionOutcome
  note: string
  errorMessage: string
  beforeSize: number
  afterSize: number
  savings: number
  width: number
  height: number
  source: 'compressed' | 'original'
}

export interface ImageQueueItem {
  id: string
  file: File
  originalName: string
  originalType: string
  originalSize: number
  sourceUrl: string | null
  width: number
  height: number
  status: CompressionStatus
  progress: number
  note: string
  errorMessage: string
  compressedFile: File | null
  compressedSize: number | null
  resultUrl: string | null
  outputWidth: number | null
  outputHeight: number | null
  savings: number | null
  downloaded: boolean
  createdAt: number
}

export interface SummaryStats {
  totalCount: number
  successCount: number
  warningCount: number
  errorCount: number
  processingCount: number
  downloadableCount: number
  totalOriginalSize: number
  totalCompressedSize: number
  savedBytes: number
  savedRatio: number
}

export interface DownloadableImage {
  id: string
  file: File
  fileName: string
}

export const DEFAULT_SETTINGS: CompressionSettings = {
  quality: 0.78,
  maxWidthOrHeight: 2400,
  outputFormat: 'auto',
  keepOriginalIfLarger: true,
  concurrency: 2,
}
