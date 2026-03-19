<script setup lang="ts">
import AppHeader from './components/AppHeader.vue'
import CompressionSettings from './components/CompressionSettings.vue'
import EmptyState from './components/EmptyState.vue'
import ImageQueueTable from './components/ImageQueueTable.vue'
import ResultSummary from './components/ResultSummary.vue'
import UploadDropzone from './components/UploadDropzone.vue'
import { useCompressionQueue } from './composables/useCompressionQueue'
import type { CompressionSettings as CompressionSettingsType } from './types/image'

const {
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
} = useCompressionQueue()

const setDragState = (value: boolean) => {
  isDragging.value = value
}

const handleSettingsChange = (nextSettings: CompressionSettingsType) => {
  updateSettings(nextSettings)
}
</script>

<template>
  <div class="relative min-h-screen overflow-hidden">
    <!-- "玻璃拟态"背景装饰 -->
    <div class="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <!-- 左上角紫色光球 -->
      <div class="absolute left-[-120px] top-[80px] h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
      <!-- 右上角青色光球 -->
      <div class="absolute right-[-80px] top-[180px] h-80 w-80 rounded-full bg-cyan-400/15 blur-3xl" />
      <!-- 底部靛蓝光球 -->
      <div class="absolute bottom-[-120px] left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-indigo-500/15 blur-3xl" />
    </div>

    <AppHeader
      :total-count="summary.totalCount"
      :downloadable-count="summary.downloadableCount"
      :saved-ratio="summary.savedRatio"
    />

    <main class="mx-auto flex max-w-7xl flex-col gap-8 px-6 pb-14 pt-28 lg:px-8">
      <section class="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div class="glass-panel rounded-[32px] p-8">
          <p class="metric-label">Premium image compression workspace</p>
          <h1 class="mt-4 text-4xl font-bold tracking-tight text-white sm:text-5xl">
            在线压缩图片，
            <span class="bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">单张与批量都高效</span>
          </h1>
          <p class="mt-5 max-w-2xl text-base leading-8 text-slate-300">
            你可以拖拽图片、实时调整压缩参数、逐张查看节省体积，并把整批结果一次下载为 ZIP。整个流程都在本地浏览器完成，速度快，也更安心。
          </p>
          <div class="mt-6 flex flex-wrap gap-3">
            <span class="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200">支持 JPG / PNG / WebP</span>
            <span class="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200">单张压缩与批量队列</span>
            <span class="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200">结果可单独下载或打包下载</span>
          </div>
        </div>

        <div class="glass-panel flex flex-col justify-between rounded-[32px] p-8">
          <div>
            <p class="metric-label">Live status</p>
            <h2 class="mt-4 text-2xl font-semibold text-white">处理状态总览</h2>
            <p class="mt-4 text-sm leading-7 text-slate-300">{{ message }}</p>
          </div>
          <div class="mt-8 space-y-4">
            <div class="flex items-center justify-between text-sm text-slate-300">
              <span>当前队列平均进度</span>
              <span>{{ overallProgress }}%</span>
            </div>
            <div class="h-2 overflow-hidden rounded-full bg-white/5">
              <div
                class="h-full rounded-full bg-gradient-to-r from-primary via-primary-soft to-primary-glow transition-all duration-300"
                :style="{ width: `${overallProgress}%` }"
              />
            </div>
            <div class="grid grid-cols-3 gap-4">
              <div class="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <p class="metric-label">成功</p>
                <p class="mt-2 text-2xl font-bold text-white">{{ summary.successCount }}</p>
              </div>
              <div class="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <p class="metric-label">失败</p>
                <p class="mt-2 text-2xl font-bold text-white">{{ summary.errorCount }}</p>
              </div>
              <div class="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <p class="metric-label">可下载</p>
                <p class="mt-2 text-2xl font-bold text-white">{{ summary.downloadableCount }}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <UploadDropzone
        :disabled="isProcessing"
        :is-dragging="isDragging"
        :queue-count="summary.totalCount"
        @files-selected="addFiles"
        @drag-state-change="setDragState"
      />

      <section class="grid gap-6 lg:grid-cols-12">
        <div class="lg:col-span-4">
          <CompressionSettings
            :settings="settings"
            :disabled="isProcessing"
            :can-compress="hasItems"
            :can-clear="hasItems"
            @update:settings="handleSettingsChange"
            @compress="compressAll"
            @clear="clearAll"
          />
        </div>

        <div class="flex flex-col gap-6 lg:col-span-8">
          <EmptyState v-if="!hasItems" />
          <ImageQueueTable
            v-else
            :items="items"
            :busy="isProcessing"
            @compress="compressOne"
            @remove="removeItem"
            @download="downloadItem"
          />
          <ResultSummary
            :summary="summary"
            :can-download-all="hasDownloadables"
            :busy="isProcessing || isDownloading"
            :is-downloading="isDownloading"
            :download-progress="downloadProgress"
            @download-all="downloadAll"
            @clear="clearAll"
          />
        </div>
      </section>
    </main>
  </div>
</template>
