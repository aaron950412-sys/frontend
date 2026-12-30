import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    // 預設不開，避免部署的網站出現開發工具；需要時設 VUE_DEVTOOLS=1
    process.env.VUE_DEVTOOLS ? vueDevTools() : null,
  ],
  server: {
    // 部署在系上 Container 時，允許用這個網域開啟
    allowedHosts: ['.lab.internal'],
    // 開發時把 /api 轉給 FastAPI
    proxy: { '/api': 'http://127.0.0.1:8000' },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
