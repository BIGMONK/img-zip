import { computed, onBeforeUnmount, reactive, ref } from 'vue'
import {
  DEFAULT_SETTINGS,
  MAX_QUEUE_SIZE,
  SUPPORTED_MIME_TYPE_SET,
  type CompressionSettings,
  type ImageQueueItem,
  type SummaryStats,
} from '../types/image'
import { compressImageFile } from '../utils/compressImage'
import { calculateSavings, createObjectUrl, getOutputFileName, revokeObjectUrl } from '../utils/fileMeta'
import { cloneSettings, createQueueItem, normalizeSettings, revokeItemUrls } from '../utils/queueItem'
import { downloadFilesAsZip, downloadSingleFile } from '../utils/zipDownload'

const runWorkers = async (ids: string[], workerCount: number, runner: (id: string) => Promise<void>) => {
  const queue = [...ids]

  const worker = async () => {
    while (queue.length) {
      const nextId = queue.shift()
      if (!nextId) {
        return
      }
      await runner(nextId)
    }
  }

  await Promise.all(Array.from({ length: workerCount }, worker))
}

export const useCompressionQueue = () => {
  const items = ref<ImageQueueItem[]>([])
  const settings = reactive<CompressionSettings>({ ...DEFAULT_SETTINGS })
  const isDragging = ref(false)
  const isProcessing = ref(false)
  const isDownloading = ref(false)
  const downloadProgress = ref(0)
  const message = ref('在浏览器本地压缩图片，无需上传到服务器。')

  const summary = computed<SummaryStats>(() => {
    const downloadable = items.value.filter((item) => item.compressedFile)
    const totalOriginalForDownloads = downloadable.reduce((sum, item) => sum + item.originalSize, 0)
    const totalCompressedSize = downloadable.reduce(
      (sum, item) => sum + (item.compressedSize ?? item.originalSize),
      0,
    )

    return {
      totalCount: items.value.length,
      successCount: items.value.filter((item) => item.status === 'success').length,
      warningCount: items.value.filter((item) => item.status === 'warning').length,
      errorCount: items.value.filter((item) => item.status === 'error').length,
      processingCount: items.value.filter((item) => item.status === 'processing').length,
      downloadableCount: downloadable.length,
      totalOriginalSize: items.value.reduce((sum, item) => sum + item.originalSize, 0),
      totalCompressedSize,
      savedBytes: Math.max(totalOriginalForDownloads - totalCompressedSize, 0),
      savedRatio: calculateSavings(totalOriginalForDownloads, totalCompressedSize),
    }
  })

  const overallProgress = computed(() => {
    if (!items.value.length) {
      return 0
    }

    const total = items.value.reduce((sum, item) => sum + item.progress, 0)
    return Math.round(total / items.value.length)
  })

  const hasItems = computed(() => items.value.length > 0)
  const hasDownloadables = computed(() => summary.value.downloadableCount > 0)

  const updateSettings = (nextSettings: CompressionSettings) => {
    Object.assign(settings, normalizeSettings(nextSettings))
  }

  const resetItemResult = (item: ImageQueueItem) => {
    if (item.resultUrl && item.resultUrl !== item.sourceUrl) {
      revokeObjectUrl(item.resultUrl)
    }

    item.compressedFile = null
    item.compressedSize = null
    item.resultUrl = null
    item.outputWidth = null
    item.outputHeight = null
    item.savings = null
    item.downloaded = false
  }

  const addFiles = (selected: FileList | File[]) => {
    const incoming = Array.from(selected)
    if (!incoming.length) {
      return Promise.resolve()
    }

    const availableSlots = Math.max(MAX_QUEUE_SIZE - items.value.length, 0)
    if (!availableSlots) {
      message.value = `队列上限为 ${MAX_QUEUE_SIZE} 张，请先移除部分图片。`
      return Promise.resolve()
    }

    const accepted = incoming.slice(0, availableSlots)
    if (accepted.length < incoming.length) {
      message.value = `已加入前 ${accepted.length} 张图片，超出的文件已自动忽略。`
    }

    return Promise.all(accepted.map((file) => createQueueItem(file))).then((nextItems) => {
      items.value = [...items.value, ...nextItems]
      if (accepted.length === incoming.length) {
        message.value = `已加入 ${accepted.length} 张图片，可以直接开始压缩。`
      }
    })
  }

  const compressSingleInternal = (id: string, activeSettings: CompressionSettings): Promise<void> => {
    const item = items.value.find((entry) => entry.id === id)
    if (!item || !SUPPORTED_MIME_TYPE_SET.has(item.file.type)) {
      return Promise.resolve()
    }

    resetItemResult(item)
    item.status = 'processing'
    item.progress = 8
    item.note = '正在调用本地压缩引擎…'
    item.errorMessage = ''

    return compressImageFile(item.file, activeSettings, (progress) => {
      item.progress = Math.max(Math.round(progress), 8)
    }).then((result) => {
      item.progress = result.status === 'error' ? 0 : 100
      item.status = result.status
      item.note = result.note
      item.errorMessage = result.errorMessage
      item.outputWidth = result.width
      item.outputHeight = result.height
      item.savings = result.savings
      item.compressedFile = result.file
      item.compressedSize = result.file ? result.afterSize : null
      item.resultUrl = result.file ? (result.source === 'original' ? item.sourceUrl : createObjectUrl(result.file)) : null
      message.value = result.status === 'error' ? result.errorMessage : '压缩结果已更新，可以立即下载。'
    })
  }

  const compressOne = (id: string) => {
    if (isProcessing.value) {
      return Promise.resolve()
    }

    return compressSingleInternal(id, cloneSettings(settings))
  }

  const compressAll = async () => {
    const queueIds = items.value.filter((item) => SUPPORTED_MIME_TYPE_SET.has(item.file.type)).map((item) => item.id)
    if (!queueIds.length) {
      message.value = '当前队列中没有可压缩的图片。'
      return
    }

    isProcessing.value = true
    message.value = '批量压缩进行中，请稍候…'
    const activeSettings = cloneSettings(settings)

    items.value.forEach((item) => {
      if (!queueIds.includes(item.id)) {
        return
      }
      resetItemResult(item)
      item.status = 'queued'
      item.progress = 0
      item.note = '排队等待压缩。'
      item.errorMessage = ''
    })

    await runWorkers(queueIds, Math.min(activeSettings.concurrency, queueIds.length), (id) =>
      compressSingleInternal(id, activeSettings),
    )

    isProcessing.value = false
    message.value = `已完成 ${summary.value.downloadableCount} 张图片处理，支持单张下载或批量打包。`
  }

  const removeItem = (id: string) => {
    if (isProcessing.value) {
      return
    }

    const nextItem = items.value.find((item) => item.id === id)
    if (nextItem) {
      revokeItemUrls(nextItem)
    }

    items.value = items.value.filter((item) => item.id !== id)
    message.value = items.value.length ? '已更新队列。' : '队列已清空，可以重新拖入图片。'
  }

  const clearAll = () => {
    if (isProcessing.value) {
      return
    }

    items.value.forEach((item) => revokeItemUrls(item))
    items.value = []
    message.value = '队列已重置。'
  }

  const downloadItem = (id: string) => {
    const item = items.value.find((entry) => entry.id === id)
    if (!item?.compressedFile) {
      return
    }

    downloadSingleFile(item.compressedFile, item.compressedFile.name)
    item.downloaded = true
  }

  const downloadAll = () => {
    const files = items.value
      .filter((item) => item.compressedFile)
      .map((item) => ({
        id: item.id,
        file: item.compressedFile as File,
        fileName: item.compressedFile?.name ?? getOutputFileName(item.originalName, item.originalType),
      }))

    if (!files.length || isDownloading.value) {
      return Promise.resolve(null)
    }

    isDownloading.value = true
    downloadProgress.value = 0
    message.value = '正在打包 ZIP 文件…'

    return downloadFilesAsZip(files, 'nebula-compress-batch.zip', (progress) => {
      downloadProgress.value = Math.round(progress)
    }).then((blob) => {
      isDownloading.value = false
      downloadProgress.value = blob ? 100 : 0
      items.value.forEach((item) => {
        if (item.compressedFile) {
          item.downloaded = true
        }
      })
      message.value = blob ? 'ZIP 已生成并开始下载。' : 'ZIP 打包失败，请稍后重试。'
      return blob
    })
  }

  onBeforeUnmount(() => {
    items.value.forEach((item) => revokeItemUrls(item))
  })

  return {
    items,
    settings,
    isDragging,
    isProcessing,
    isDownloading,
    downloadProgress,
    message,
    summary,
    overallProgress,
    hasItems,
    hasDownloadables,
    addFiles,
    updateSettings,
    compressOne,
    compressAll,
    removeItem,
    clearAll,
    downloadItem,
    downloadAll,
  }
}
