import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { cpSync } from 'node:fs'

export default defineConfig({
  base: './',
  plugins: [
    vue(),
    viteSingleFile(),
    { name: 'copy-gallery-assets', writeBundle() { cpSync('assets', 'dist/assets', { recursive: true }) } }
  ]
})
