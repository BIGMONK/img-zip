import { createApp } from 'vue'
import App from './App.vue'
import './styles/index.css'

// 导入构建信息（开发环境下显示）
import './build-info.ts'

createApp(App).mount('#app')
