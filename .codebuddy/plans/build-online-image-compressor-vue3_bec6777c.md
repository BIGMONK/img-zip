---
name: build-online-image-compressor-vue3
overview: 搭建一个基于 Vue 3 + Vite + Tailwind 的在线图片压缩 Web 项目，支持单张与批量图片压缩、预览、参数调节和下载。
design:
  architecture:
    framework: vue
  styleKeywords:
    - Glassmorphism
    - Tech Gradient
    - Desktop First
    - Premium Tool UI
    - Micro Interaction
  fontSystem:
    fontFamily: PingFang SC
    heading:
      size: 34px
      weight: 700
    subheading:
      size: 18px
      weight: 600
    body:
      size: 15px
      weight: 400
  colorSystem:
    primary:
      - "#6D5EF7"
      - "#3B82F6"
      - "#22D3EE"
    background:
      - "#0B1020"
      - "#131A2E"
      - "#F4F7FB"
    text:
      - "#F8FAFC"
      - "#CBD5E1"
      - "#0F172A"
    functional:
      - "#22C55E"
      - "#F59E0B"
      - "#EF4444"
      - "#38BDF8"
todos:
  - id: init-project
    content: 初始化 Vue3、Vite、Tailwind 与项目基础配置
    status: completed
  - id: build-layout
    content: 搭建单页工具布局与拖拽上传组件
    status: completed
    dependencies:
      - init-project
  - id: single-compress
    content: 实现压缩参数面板与单张压缩流程
    status: completed
    dependencies:
      - build-layout
  - id: batch-compress
    content: 实现批量队列处理、进度反馈与打包下载
    status: completed
    dependencies:
      - single-compress
  - id: polish-quality
    content: 完善异常提示、响应式样式与核心逻辑测试
    status: completed
    dependencies:
      - batch-compress
---

## User Requirements

- 开发一个在线图片压缩网页工具。
- 支持单张图片压缩，也支持一次选择多张图片进行批量压缩。
- 用户可在页面内完成上传、参数设置、压缩处理和下载结果，无需跳转到其他页面。

## Product Overview

- 产品形态为单页工具型网站，主界面突出上传区、参数区、图片队列区和结果区。
- 页面需直观展示压缩前后信息对比，包括文件名、格式、尺寸、体积变化和压缩比例。
- 视觉效果以简洁现代、操作高效为主，重点强调拖拽上传、进度反馈和结果下载的清晰可见性。

## Core Features

- 单张图片上传、压缩、预览与下载。
- 多张图片批量上传、逐项处理、批量下载。
- 调整压缩质量、尺寸限制或输出参数，并作用于待处理图片。
- 展示处理进度、成功失败状态、空状态和异常提示。
- 对不支持格式、压缩失败或压缩后收益不明显的图片给出明确反馈。

## Tech Stack Selection

- 已验证 `d:/workspace/codebuddy/image-tools` 当前为空目录，需按新项目方式搭建。
- 前端框架：Vue 3 + TypeScript + Vite
- 样式方案：Tailwind CSS
- 图片压缩：浏览器本地压缩库，优先采用支持 Web Worker 的方案
- 批量下载：JSZip 配合原生浏览器下载能力
- 测试：Vitest 覆盖核心压缩与队列逻辑

## Implementation Approach

- 采用纯前端、浏览器本地处理方案：用户上传图片后进入队列，按当前参数执行压缩，再生成单张或批量下载结果。
- 单张与批量共享同一套队列模型、压缩服务和结果结构，避免重复实现；批量场景通过受控并发调度降低主线程卡顿。
- 关键决策：
- 选择本地压缩而非后端上传，减少网络等待与隐私风险，满足工具型页面快速处理需求。
- 选择统一队列状态模型，便于管理待处理、处理中、成功、失败、已下载等状态。
- 批量下载使用 ZIP 打包，避免多文件逐个下载带来的浏览器拦截和交互混乱。
- 性能与可靠性：
- 单张压缩复杂度约为 O(图片字节数)，批量压缩约为 O(总字节数)。
- 主要瓶颈是大图解码、Canvas 或编码阶段的 CPU 与内存占用；通过 Web Worker、限制并发数、限制最大尺寸、及时释放对象 URL 控制开销。
- 若压缩结果未优于原图，界面给出提示并保留原图兜底，避免用户得到更大的结果文件。
- 避免技术债：
- 不引入额外后端、全局状态库或复杂路由，保持单页工具架构轻量。
- 以 composable + utils + 组件分层组织，后续若扩展格式转换、水印、裁剪功能可平滑接入。

## Implementation Notes

- 上传阶段仅保存必要元信息与 Blob 引用，避免长期持有 base64 字符串。
- 队列处理建议限制为 2 到 3 个并发任务，降低大批量图片时的内存峰值。
- 图片删除、重置、页面卸载时及时回收 `URL.createObjectURL` 生成的资源。
- 生产环境以界面提示为主，仅保留最小化开发日志，避免输出图片内容或过大对象。
- 由于当前项目为空，应优先完成主流程可用版本，避免提前引入多页面、国际化或账号体系等无关能力。

## Architecture Design

- **表现层**：页面布局、上传区、参数面板、队列表格、结果汇总、下载操作区。
- **状态层**：`useCompressionQueue` 统一管理图片列表、压缩参数、任务状态、进度和统计数据。
- **能力层**：压缩工具、文件信息格式化、ZIP 打包下载、校验与错误映射。
- **数据流**：用户上传文件 → 文件校验与入队 → 根据参数压缩 → 更新结果与统计 → 单张或批量下载。

## Directory Structure

整体采用轻量单页目录结构，核心逻辑集中在 `src` 下，便于后续扩展。

`d:/workspace/codebuddy/image-tools/`

- `package.json` [NEW] 项目依赖与脚本入口。定义开发、构建、测试命令及压缩相关依赖。
- `tsconfig.json` [NEW] TypeScript 编译配置。保证 Vue 单文件组件与工具函数类型安全。
- `vite.config.ts` [NEW] Vite 构建配置。处理 Vue 插件、路径别名及基础开发配置。
- `tailwind.config.ts` [NEW] Tailwind 主题配置。扩展颜色、阴影、圆角和工具页样式变量。
- `postcss.config.js` [NEW] Tailwind 与 PostCSS 集成配置。
- `index.html` [NEW] 页面入口模板，挂载应用根节点。
- `src/main.ts` [NEW] 应用启动入口，挂载根组件并引入全局样式。
- `src/App.vue` [NEW] 单页主容器，组合各功能区块并组织整体布局。
- `src/styles/index.css` [NEW] Tailwind 基础引入与全局样式覆盖。
- `src/types/image.ts` [NEW] 图片队列项、压缩参数、处理结果、状态枚举等类型定义。
- `src/composables/useCompressionQueue.ts` [NEW] 核心状态管理。负责上传入队、压缩调度、进度更新、删除重试、下载触发与资源清理。
- `src/utils/compressImage.ts` [NEW] 图片压缩能力封装。负责参数映射、压缩执行、失败处理与原图兜底策略。
- `src/utils/fileMeta.ts` [NEW] 文件信息处理工具。包括体积格式化、扩展名解析、压缩比计算等。
- `src/utils/zipDownload.ts` [NEW] 批量结果打包下载工具。生成 ZIP 并触发浏览器下载。
- `src/components/AppHeader.vue` [NEW] 顶部导航与产品标题区域。
- `src/components/UploadDropzone.vue` [NEW] 拖拽上传与点击选择组件，支持单张和多张导入。
- `src/components/CompressionSettings.vue` [NEW] 压缩参数面板，提供质量、尺寸、格式等设置入口。
- `src/components/ImageQueueTable.vue` [NEW] 队列列表组件，展示缩略图、状态、前后体积、操作按钮和进度。
- `src/components/ResultSummary.vue` [NEW] 汇总结果区域，展示总节省体积、成功失败数和下载入口。
- `src/components/EmptyState.vue` [NEW] 空状态展示，引导用户上传图片。
- `src/utils/__tests__/compressImage.spec.ts` [NEW] 压缩工具测试，覆盖正常压缩、失败回退和边界参数。
- `src/composables/__tests__/useCompressionQueue.spec.ts` [NEW] 队列逻辑测试，覆盖入队、批量处理、状态切换和下载流程。

## 设计方案

- 采用桌面优先的单页工具布局，风格融合玻璃拟态、轻科技渐变和柔和阴影，视觉上更精致但不影响工具效率。
- 页面主结构使用顶部导航、首屏上传区、左侧参数区、右侧队列与结果区、底部操作栏五个核心块，形成从上传到下载的清晰流程。
- 页面区块规划：

1. 顶部导航：展示产品名、核心功能锚点、简短说明。
2. 首屏上传区：大面积拖拽卡片，支持点击选择、拖入多图、悬浮高亮反馈。
3. 压缩设置区：滑杆、下拉选择、开关和说明文案，参数层级清晰。
4. 队列列表区：卡片或表格式展示缩略图、状态标签、进度条、压缩前后信息和单项操作。
5. 结果与底部操作栏：突出总节省比例、单张下载、批量打包下载、清空队列按钮。

- 交互强调细腻反馈：拖拽高亮、按钮悬浮位移、进度条动画、结果卡片淡入。
- 响应式在中等屏幕收缩为上下布局，关键操作按钮保持可见，确保批量任务时仍易于操作。