import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages serves this project from /pharmacy-digital-library/
export default defineConfig({
  base: '/pharmacy-digital-library/',
  plugins: [react()],
})
