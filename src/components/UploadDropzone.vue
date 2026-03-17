<script setup lang="ts">
import { ref } from 'vue'
import { Image, Shield, UploadCloud } from 'lucide-vue-next'

const props = defineProps<{
  disabled: boolean
  isDragging: boolean
  queueCount: number
}>()

const emit = defineEmits<{
  'files-selected': [files: FileList]
  'drag-state-change': [value: boolean]
}>()

const fileInput = ref<HTMLInputElement | null>(null)

const openPicker = () => {
  if (!props.disabled) {
    fileInput.value?.click()
  }
}

const handleFiles = (files: FileList | null) => {
  if (!files?.length) {
    return
  }

  emit('files-selected', files)
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

const handleDragOver = (event: DragEvent) => {
  event.preventDefault()
  emit('drag-state-change', true)
}

const handleDragLeave = (event: DragEvent) => {
  event.preventDefault()
  emit('drag-state-change', false)
}

const handleDrop = (event: DragEvent) => {
  event.preventDefault()
  emit('drag-state-change', false)
  handleFiles(event.dataTransfer?.files ?? null)
}
</script>

<template>
  <section id="upload" class="glass-panel rounded-[32px] p-6 sm:p-8">
    <div
      class="relative overflow-hidden rounded-[28px] border border-dashed p-8 transition-all duration-300 sm:p-10"
      :class="
        isDragging
          ? 'border-primary-glow bg-cyan-400/10 shadow-neon'
          : 'border-white/15 bg-white/[0.04] hover:border-primary-soft/60 hover:bg-white/[0.06]'
      "
      @dragover="handleDragOver"
      @dragleave="handleDragLeave"
      @drop="handleDrop"
    >
      <div class="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary-glow/10" />

      <div class="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div class="flex max-w-2xl flex-col gap-4">
          <div class="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-white shadow-neon">
            <UploadCloud class="h-7 w-7" />
          </div>
          <div class="space-y-3">
            <h2 class="text-3xl font-bold tracking-tight text-white sm:text-4xl">拖拽图片进入星云工作台</h2>
            <p class="max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
              支持单张压缩，也支持一次导入多张 JPG、PNG、WebP 图片。所有文件仅在当前浏览器本地处理，既快又安全。
            </p>
          </div>
          <div class="flex flex-wrap gap-3 text-sm text-slate-200">
            <span class="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2">
              <Image class="h-4 w-4 text-primary-glow" />
              当前队列 {{ queueCount }} 张
            </span>
            <span class="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2">
              <Shield class="h-4 w-4 text-emerald-400" />
              无需上传服务器
            </span>
          </div>
        </div>

        <div class="flex flex-col items-start gap-4 lg:items-end">
          <button
            class="animate-pulse-glow rounded-2xl bg-gradient-to-r from-primary via-primary-soft to-primary-glow px-6 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:shadow-neon disabled:cursor-not-allowed disabled:opacity-60"
            type="button"
            :disabled="disabled"
            @click="openPicker"
          >
            选择图片开始压缩
          </button>
          <p class="text-sm text-slate-400">推荐一次导入 2-20 张图片，体验更流畅。</p>
        </div>
      </div>

      <input
        ref="fileInput"
        class="hidden"
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp"
        @change="handleFiles(($event.target as HTMLInputElement).files)"
      />
    </div>
  </section>
</template>
