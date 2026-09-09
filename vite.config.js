import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'url'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 8083,
    proxy: {
      '/api': {
        target: 'http://59.110.157.73:8000',
        // target: 'http://localhost:8000',
        changeOrigin: true,
      },
      '/files': {
        target: 'http://59.110.157.73:8000',
        // target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
})
