<script setup lang="ts">
import { Activity, Download, Image, Layers } from 'lucide-vue-next'

defineProps<{
  totalCount: number
  downloadableCount: number
  savedRatio: number
}>()
</script>

<template>
  <header class="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-slate-950/70 backdrop-blur-2xl">
    <div class="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-4 lg:px-8">
      <div class="flex items-center gap-4">
        <div class="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary via-primary-soft to-primary-glow text-white shadow-neon">
          <Image class="h-5 w-5" />
        </div>
        <div class="flex flex-col">
          <span class="text-lg font-semibold tracking-tight text-white">NebulaCompress</span>
          <span class="text-sm text-slate-400">浏览器本地压缩，隐私友好的图片工作台</span>
        </div>
      </div>

      <nav class="hidden items-center gap-6 text-sm text-slate-300 lg:flex">
        <a class="transition hover:text-white" href="#upload">上传</a>
        <a class="transition hover:text-white" href="#settings">设置</a>
        <a class="transition hover:text-white" href="#results">结果</a>
      </nav>

      <div class="hidden items-center gap-3 xl:flex">
        <div class="glass-panel flex items-center gap-2 rounded-2xl px-4 py-2 text-sm text-slate-200">
          <Layers class="h-4 w-4 text-primary-glow" />
          <span>{{ totalCount }} 张在队列中</span>
        </div>
        <div class="glass-panel flex items-center gap-2 rounded-2xl px-4 py-2 text-sm text-slate-200">
          <Download class="h-4 w-4 text-primary-soft" />
          <span>{{ downloadableCount }} 张可下载</span>
        </div>
        <div class="glass-panel flex items-center gap-2 rounded-2xl px-4 py-2 text-sm text-slate-200">
          <Activity class="h-4 w-4 text-emerald-400" />
          <span>平均节省 {{ savedRatio.toFixed(1) }}%</span>
        </div>
      </div>
    </div>
  </header>
</template>
