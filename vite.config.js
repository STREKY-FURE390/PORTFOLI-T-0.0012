import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  resolve: {
    // three's TTFLoader imports opentype.js from a CDN; use the installed copy so the site needs no outside server
    alias: { 'https://cdn.jsdelivr.net/npm/opentype.js@1.3.4/+esm': 'opentype.js' },
  },
})
