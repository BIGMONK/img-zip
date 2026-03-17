<script setup lang="ts">
import { AlertCircle, Check, Clock, Download, Image, Play, Trash } from 'lucide-vue-next'
import type { ImageQueueItem } from '../types/image'
import { formatBytes, formatPercent, getMimeLabel } from '../utils/fileMeta'

const props = defineProps<{
  items: ImageQueueItem[]
  busy: boolean
}>()

const emit = defineEmits<{
  compress: [id: string]
  remove: [id: string]
  download: [id: string]
}>()

const statusClassMap: Record<ImageQueueItem['status'], string> = {
  idle: 'border-white/10 bg-white/5 text-slate-200',
  queued: 'border-cyan-400/30 bg-cyan-400/10 text-cyan-200',
  processing: 'border-blue-400/30 bg-blue-400/10 text-blue-200',
  success: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200',
  warning: 'border-amber-400/30 bg-amber-400/10 text-amber-100',
  error: 'border-rose-400/30 bg-rose-400/10 text-rose-200',
}

const statusLabelMap: Record<ImageQueueItem['status'], string> = {
  idle: '待处理',
  queued: '排队中',
  processing: '压缩中',
  success: '已完成',
  warning: '保留原图',
  error: '失败',
}

const canCompress = (item: ImageQueueItem) => ['image/jpeg', 'image/png', 'image/webp'].includes(item.originalType)
</script>

<template>
  <section class="glass-panel rounded-[28px] p-6">
    <div class="flex flex-col gap-2 border-b border-white/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="metric-label">Compression queue</p>
        <h3 class="panel-title mt-2">图片队列</h3>
      </div>
      <p class="text-sm text-slate-400">点击单项按钮可只压缩当前图片，也可配合左侧参数一键批量处理。</p>
    </div>

    <div class="mt-6 flex flex-col gap-4">
      <article
        v-for="item in props.items"
        :key="item.id"
        class="rounded-[24px] border border-white/10 bg-slate-950/40 p-4 transition hover:border-white/20 hover:bg-slate-900/50"
      >
        <div class="flex flex-col gap-4 xl:flex-row xl:items-center">
          <div class="flex items-center gap-4 xl:w-[360px]">
            <div class="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-3xl border border-white/10 bg-white/5">
              <img
                v-if="item.sourceUrl"
                class="h-full w-full object-cover"
                :src="item.sourceUrl"
                :alt="item.originalName"
              />
              <Image v-else class="h-8 w-8 text-slate-500" />
            </div>
            <div class="min-w-0 flex-1 space-y-2">
              <div class="flex items-center gap-2">
                <span
                  class="inline-flex rounded-full border px-3 py-1 text-xs font-medium"
                  :class="statusClassMap[item.status]"
                >
                  {{ statusLabelMap[item.status] }}
                </span>
                <span class="text-xs text-slate-500">{{ getMimeLabel(item.originalType) }}</span>
              </div>
              <h4 class="truncate text-base font-semibold text-white">{{ item.originalName }}</h4>
              <p class="text-sm text-slate-400">
                {{ item.width || '--' }} × {{ item.height || '--' }} px · {{ formatBytes(item.originalSize) }}
              </p>
            </div>
          </div>

          <div class="grid flex-1 gap-3 sm:grid-cols-3">
            <div class="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
              <p class="metric-label">原始体积</p>
              <p class="mt-2 text-lg font-semibold text-white">{{ formatBytes(item.originalSize) }}</p>
            </div>
            <div class="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
              <p class="metric-label">压缩结果</p>
              <p class="mt-2 text-lg font-semibold text-white">
                {{ item.compressedSize ? formatBytes(item.compressedSize) : '尚未生成' }}
              </p>
              <p class="mt-1 text-xs text-slate-400">
                {{ item.outputWidth || item.width || '--' }} × {{ item.outputHeight || item.height || '--' }} px
              </p>
            </div>
            <div class="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
              <p class="metric-label">节省比例</p>
              <p class="mt-2 text-lg font-semibold text-white">
                {{ item.savings !== null ? formatPercent(item.savings) : '--' }}
              </p>
              <p class="mt-1 text-xs text-slate-400">{{ item.downloaded ? '已执行下载' : '待下载' }}</p>
            </div>
          </div>
        </div>

        <div class="mt-4 space-y-3">
          <div class="flex items-start gap-2 text-sm text-slate-300">
            <component
              :is="item.status === 'error' ? AlertCircle : item.status === 'processing' || item.status === 'queued' ? Clock : Check"
              class="mt-0.5 h-4 w-4 shrink-0"
              :class="item.status === 'error' ? 'text-rose-300' : item.status === 'warning' ? 'text-amber-300' : 'text-emerald-300'"
            />
            <span>{{ item.errorMessage || item.note }}</span>
          </div>

          <div class="h-2 overflow-hidden rounded-full bg-white/5">
            <div
              class="h-full rounded-full bg-gradient-to-r from-primary via-primary-soft to-primary-glow transition-all duration-300"
              :style="{ width: `${item.progress}%` }"
            />
          </div>
        </div>

        <div class="mt-4 flex flex-wrap gap-3">
          <button
            class="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-slate-100 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
            type="button"
            :disabled="props.busy || !canCompress(item)"
            @click="emit('compress', item.id)"
          >
            <Play class="h-4 w-4" />
            {{ item.compressedFile ? '重新压缩' : '压缩当前图片' }}
          </button>
          <button
            class="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-slate-100 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
            type="button"
            :disabled="!item.compressedFile"
            @click="emit('download', item.id)"
          >
            <Download class="h-4 w-4" />
            下载结果
          </button>
          <button
            class="flex items-center gap-2 rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-2 text-sm font-medium text-rose-100 transition hover:bg-rose-400/20 disabled:cursor-not-allowed disabled:opacity-50"
            type="button"
            :disabled="props.busy"
            @click="emit('remove', item.id)"
          >
            <Trash class="h-4 w-4" />
            移除
          </button>
        </div>
      </article>
    </div>
  </section>
</template>
