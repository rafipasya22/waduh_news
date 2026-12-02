import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import tailwindcss from '@tailwindcss/vite'

const backend = 'http://127.0.0.1:8000'
// https://vite.dev/config/
export default defineConfig({

  plugins: [vue(), vueDevTools(),
    tailwindcss(),],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    proxy: {
      '/api': { target: backend, changeOrigin: true },
      '/auth/google': { target: backend, changeOrigin: true },
      '/uploads': { target: backend, changeOrigin: true },
      '/posts-assets': { target: backend, changeOrigin: true },
    },
  },
})
