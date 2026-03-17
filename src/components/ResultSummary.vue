<script setup lang="ts">
import { Activity, AlertCircle, Check, Download, Zap } from 'lucide-vue-next'
import type { SummaryStats } from '../types/image'
import { formatBytes, formatPercent } from '../utils/fileMeta'

const props = defineProps<{
  summary: SummaryStats
  canDownloadAll: boolean
  busy: boolean
  isDownloading: boolean
  downloadProgress: number
}>()

const emit = defineEmits<{
  'download-all': []
  clear: []
}>()
</script>

<template>
  <section id="results" class="glass-panel rounded-[28px] p-6">
    <div class="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="metric-label">Result dashboard</p>
        <h3 class="panel-title mt-2">结果概览</h3>
      </div>
      <p class="text-sm text-slate-400">完成压缩后可下载单张结果，或将整批图片一键打包为 ZIP。</p>
    </div>

    <div class="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <div class="rounded-[24px] border border-white/10 bg-white/[0.04] p-5">
        <p class="metric-label">成功数量</p>
        <div class="mt-3 flex items-center gap-3 text-white">
          <Check class="h-5 w-5 text-emerald-400" />
          <span class="text-3xl font-bold">{{ props.summary.successCount }}</span>
        </div>
      </div>
      <div class="rounded-[24px] border border-white/10 bg-white/[0.04] p-5">
        <p class="metric-label">收益提醒</p>
        <div class="mt-3 flex items-center gap-3 text-white">
          <AlertCircle class="h-5 w-5 text-amber-300" />
          <span class="text-3xl font-bold">{{ props.summary.warningCount }}</span>
        </div>
      </div>
      <div class="rounded-[24px] border border-white/10 bg-white/[0.04] p-5">
        <p class="metric-label">总节省体积</p>
        <div class="mt-3 flex items-center gap-3 text-white">
          <Zap class="h-5 w-5 text-primary-glow" />
          <span class="text-3xl font-bold">{{ formatBytes(props.summary.savedBytes) }}</span>
        </div>
      </div>
      <div class="rounded-[24px] border border-white/10 bg-white/[0.04] p-5">
        <p class="metric-label">平均节省比例</p>
        <div class="mt-3 flex items-center gap-3 text-white">
          <Activity class="h-5 w-5 text-primary-soft" />
          <span class="text-3xl font-bold">{{ formatPercent(props.summary.savedRatio) }}</span>
        </div>
      </div>
    </div>

    <div class="mt-6 rounded-[24px] border border-white/10 bg-slate-950/40 p-5">
      <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div class="space-y-2">
          <p class="text-lg font-semibold text-white">批量下载工作区</p>
          <p class="text-sm leading-7 text-slate-300">
            当前共有 {{ props.summary.downloadableCount }} 张可下载结果，压缩前总计
            {{ formatBytes(props.summary.totalOriginalSize) }}，压缩结果共
            {{ formatBytes(props.summary.totalCompressedSize) }}。
          </p>
        </div>
        <div class="flex flex-col gap-3 sm:flex-row">
          <button
            class="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-primary via-primary-soft to-primary-glow px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
            type="button"
            :disabled="props.busy || !props.canDownloadAll"
            @click="emit('download-all')"
          >
            <Download class="h-4 w-4" />
            批量下载 ZIP
          </button>
          <button
            class="rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
            type="button"
            :disabled="props.busy"
            @click="emit('clear')"
          >
            清空全部
          </button>
        </div>
      </div>

      <div class="mt-4 h-2 overflow-hidden rounded-full bg-white/5">
        <div
          class="h-full rounded-full bg-gradient-to-r from-primary via-primary-soft to-primary-glow transition-all duration-300"
          :style="{ width: `${props.isDownloading ? props.downloadProgress : 100}%` }"
        />
      </div>
      <p class="mt-3 text-sm text-slate-400">
        {{ props.isDownloading ? `正在打包 ZIP：${props.downloadProgress}%` : '批量打包功能已就绪。' }}
      </p>
    </div>
  </section>
</template>
