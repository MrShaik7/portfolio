import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' keeps asset paths relative, so the build works on GitHub Pages sub-paths and on Vercel.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    // The 3D chunk includes Rapier's WASM physics engine (~2 MB) and is lazy-loaded.
    chunkSizeWarningLimit: 3200,
  },
})
