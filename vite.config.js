import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'url'

export default defineConfig({
  base: './',
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    host: true,
    port: 8083,
    proxy: {
      '/api': {
        target: 'https://www.bsgjyxlx.com',
        // target: 'http://localhost:8000',
        changeOrigin: true,
      },
      '/files': {
        target: 'https://www.bsgjyxlx.com',
        // target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
})
