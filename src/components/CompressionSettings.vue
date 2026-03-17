<script setup lang="ts">
import { Activity, Layers, Play, Sliders, Trash } from 'lucide-vue-next'
import type { CompressionSettings } from '../types/image'

const props = defineProps<{
  settings: CompressionSettings
  disabled: boolean
  canCompress: boolean
  canClear: boolean
}>()

const emit = defineEmits<{
  'update:settings': [value: CompressionSettings]
  compress: []
  clear: []
}>()

const updateSettings = (patch: Partial<CompressionSettings>) => {
  emit('update:settings', { ...props.settings, ...patch })
}

const updateQuality = (event: Event) => {
  updateSettings({ quality: Number((event.target as HTMLInputElement).value) })
}

const updateMaxEdge = (event: Event) => {
  const value = Number((event.target as HTMLInputElement).value)
  updateSettings({ maxWidthOrHeight: value > 0 ? value : null })
}

const updateConcurrency = (event: Event) => {
  updateSettings({ concurrency: Number((event.target as HTMLSelectElement).value) })
}

const updateFormat = (event: Event) => {
  updateSettings({ outputFormat: (event.target as HTMLSelectElement).value as CompressionSettings['outputFormat'] })
}
</script>

<template>
  <aside id="settings" class="glass-panel flex flex-col gap-6 rounded-[28px] p-6">
    <div class="space-y-2">
      <div class="flex items-center gap-2 text-primary-glow">
        <Sliders class="h-4 w-4" />
        <span class="metric-label">Compression controls</span>
      </div>
      <h3 class="panel-title">压缩参数</h3>
      <p class="text-sm leading-7 text-slate-300">
        调整质量、最长边与输出格式，同一套设置会同时作用于单张压缩和批量压缩流程。
      </p>
    </div>

    <label class="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
      <div class="flex items-center justify-between text-sm text-slate-200">
        <span class="flex items-center gap-2"><Activity class="h-4 w-4 text-primary-soft" />压缩质量</span>
        <span>{{ Math.round(settings.quality * 100) }}%</span>
      </div>
      <input
        class="h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-800 accent-primary"
        type="range"
        min="0.2"
        max="0.95"
        step="0.01"
        :value="settings.quality"
        @input="updateQuality"
      />
      <p class="text-xs leading-6 text-slate-400">数值越高越清晰，文件体积通常也会更大。</p>
    </label>

    <label class="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
      <span class="flex items-center gap-2 text-sm text-slate-200">
        <Layers class="h-4 w-4 text-primary-glow" />最长边限制（像素）
      </span>
      <input
        class="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none transition focus:border-primary-soft"
        type="number"
        min="320"
        step="10"
        :value="settings.maxWidthOrHeight ?? ''"
        @input="updateMaxEdge"
      />
      <p class="text-xs leading-6 text-slate-400">留空表示仅压缩质量，不额外缩放尺寸。</p>
    </label>

    <label class="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
      <span class="text-sm text-slate-200">输出格式</span>
      <select
        class="cursor-pointer rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none transition focus:border-primary-soft"
        :value="settings.outputFormat"
        @change="updateFormat"
      >
        <option value="auto">自动保持原格式</option>
        <option value="image/jpeg">JPG</option>
        <option value="image/png">PNG</option>
        <option value="image/webp">WebP</option>
      </select>
    </label>

    <div class="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
      <label class="flex items-center justify-between gap-4 text-sm text-slate-200">
        <span>批量并发数</span>
        <select
          class="cursor-pointer rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-white outline-none transition focus:border-primary-soft"
          :value="settings.concurrency"
          @change="updateConcurrency"
        >
          <option :value="1">1</option>
          <option :value="2">2</option>
          <option :value="3">3</option>
        </select>
      </label>
      <label class="flex items-center gap-3 text-sm text-slate-200">
        <input
          class="h-4 w-4 cursor-pointer rounded border-white/10 bg-slate-950/70 text-primary focus:ring-primary"
          type="checkbox"
          :checked="settings.keepOriginalIfLarger"
          @change="updateSettings({ keepOriginalIfLarger: ($event.target as HTMLInputElement).checked })"
        />
        <span>压缩后若收益不明显，自动保留原图作为结果</span>
      </label>
    </div>

    <div class="flex flex-col gap-3 sm:flex-row">
      <button
        class="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-primary via-primary-soft to-primary-glow px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
        type="button"
        :disabled="disabled || !canCompress"
        @click="emit('compress')"
      >
        <Play class="h-4 w-4" />
        开始批量压缩
      </button>
      <button
        class="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
        type="button"
        :disabled="disabled || !canClear"
        @click="emit('clear')"
      >
        <Trash class="h-4 w-4" />
        清空队列
      </button>
    </div>
  </aside>
</template>
