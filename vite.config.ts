import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const viteBase =
  (globalThis as typeof globalThis & { process?: { env?: { VITE_BASE?: string } } }).process?.env?.VITE_BASE ||
  '/'

export default defineConfig({
  base: viteBase,
  plugins: [react(), tailwindcss()],
  server: {
    host: '127.0.0.1',
    port: 4173,
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
  },
})
