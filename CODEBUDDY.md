# CODEBUDDY.md This file provides guidance to CodeBuddy when working with code in this repository.

## 项目概述

这是一个基于 Vue 3 + TypeScript 的在线图片压缩工具，所有压缩操作在浏览器本地完成，无需上传到服务器。支持单张和批量压缩图片，可调整压缩参数，支持单独下载或打包 ZIP 下载。

## 开发命令

### 启动开发服务器
```bash
npm run dev
```
启动 Vite 开发服务器，支持热重载。

### 构建生产版本
```bash
npm run build
```
先运行 vue-tsc 类型检查，然后构建生产资源。

### 预览构建结果
```bash
npm run preview
```
预览构建后的生产版本。

### 运行测试
```bash
npm test
```
运行所有测试（单次执行）。

### 监听模式运行测试
```bash
npm run test:watch
```
监听模式运行测试，文件变化时自动重新运行。

## 代码架构

### 核心设计模式

项目采用 Vue 3 Composition API + TypeScript 构建，核心是一个**队列管理系统**，通过 composables 集中管理状态和业务逻辑。

#### 核心状态管理（`useCompressionQueue`）

这是整个应用的核心 composable，管理图片压缩队列的所有状态和操作：

- **队列管理**：维护 `items` 数组，每个队列项（`ImageQueueItem`）包含原始文件、压缩结果、进度、状态等信息
- **压缩引擎**：基于 `browser-image-compression` 库，支持 Web Worker 并行处理
- **批量处理**：使用 `runWorkers` 函数实现多 worker 并发压缩，并发数由 `settings.concurrency` 控制（1-3）
- **内存管理**：自动清理 Object URL 避免内存泄漏（`revokeItemUrls`、`onBeforeUnmount`）
- **状态机**：每个队列项有独立状态（idle/queued/processing/success/warning/error），配合进度和消息反馈

#### 数据流

1. **上传阶段**：`addFiles` → `createQueueItem` → 生成队列项（含文件元数据、预览 URL）
2. **压缩阶段**：`compressOne/compressAll` → `compressSingleInternal` → `compressImageFile` → 更新队列项状态
3. **下载阶段**：`downloadItem/downloadAll` → `downloadSingleFile/downloadFilesAsZip` → 触发浏览器下载

#### 模块划分

**类型定义（`src/types/image.ts`）**
- 集中定义所有类型：`CompressionSettings`、`ImageQueueItem`、`SummaryStats` 等
- 常量：`SUPPORTED_MIME_TYPES`、`MAX_QUEUE_SIZE`（40）、`MAX_FILE_SIZE`（25MB）、`DEFAULT_SETTINGS`

**工具函数（`src/utils/`）**
- `compressImage.ts`：封装 `browser-image-compression`，处理压缩逻辑和错误
- `fileMeta.ts`：文件元数据计算（尺寸、格式化字节、节省率计算等）
- `queueItem.ts`：队列项创建、验证、设置标准化
- `zipDownload.ts`：基于 JSZip 实现单文件和批量打包下载

**组件层（`src/components/`）**
- `UploadDropzone`：拖拽上传区域
- `CompressionSettings`：压缩参数设置面板（质量、尺寸、格式、并发数）
- `ImageQueueTable`：队列展示表格，显示每张图片的状态和结果
- `ResultSummary`：压缩结果汇总统计
- `EmptyState`：空状态提示
- `AppHeader`：顶部统计栏

### 关键技术点

1. **图片压缩参数**：
   - `quality`：0.2-0.95（默认 0.78）
   - `maxWidthOrHeight`：最长边限制（默认 2400px，范围 320-6000px）
   - `outputFormat`：'auto'/'image/jpeg'/'image/png'/'image/webp'
   - `keepOriginalIfLarger`：压缩后更大则保留原图
   - `concurrency`：并发数 1-3（默认 2）

2. **队列限制**：
   - 最大队列大小：40 张图片
   - 单文件大小限制：25MB
   - 支持格式：JPG、PNG、WebP

3. **UI 设计系统**：
   - 使用 Tailwind CSS + 自定义配置
   - 颜色主题：紫色为主色调（primary: #6D5EF7）
   - 玻璃拟态效果（glass-panel 样式）
   - 自定义动画（float、pulse-glow）

### 测试策略

测试文件位于 `src/**/__tests__/*.spec.ts`，使用 Vitest + happy-dom：
- 测试环境配置在 `vite.config.ts` 的 `test` 字段
- 测试文件使用 `*.spec.ts` 命名约定
- Vitest 启用了 `globals` 选项，无需导入 describe/it/test

### 路径别名

Vite 配置了 `@` 别名指向 `src` 目录，可在代码中直接使用如 `import { foo } from '@/types/image'`。

## 注意事项

1. **内存泄漏风险**：所有 Object URL 必须在使用后及时 revoke（参考 `revokeItemUrls` 和 `onBeforeUnmount` 的处理）
2. **并发控制**：批量压缩使用 worker 并发，并发数受限于浏览器性能，建议保持在 1-3
3. **错误处理**：压缩可能因图片像素过大、格式不支持等原因失败，需提供友好的错误提示（参考 `compressImage.ts` 中的 `resolveErrorMessage`）
4. **类型安全**：全项目使用 TypeScript，严格类型检查（vue-tsc）是构建流程的一部分
