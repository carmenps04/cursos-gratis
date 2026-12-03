import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base = nombre del repositorio para GitHub Pages
export default defineConfig({
  plugins: [react()],
  base: '/cursos-gratis/',
})
