import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { galleryImages } from './gallery-images.mjs'
import { cpSync } from 'node:fs'

export default defineConfig({
  base: './',
  plugins: [
    vue(), galleryImages(),
    viteSingleFile(),
    { name: 'copy-gallery-assets', writeBundle() { cpSync('assets/fonts', 'dist/assets/fonts', { recursive: true }) } }
  ]
})
