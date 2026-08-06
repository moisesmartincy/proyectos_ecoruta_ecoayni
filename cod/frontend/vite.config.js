import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true
      },
      '/auth': {
        target: 'http://localhost:5000',
        changeOrigin: true
      },
      '/rutas': {
        target: 'http://localhost:5000',
        changeOrigin: true
      },
      '/reportes': {
        target: 'http://localhost:5000',
        changeOrigin: true
      },
      '/contenedores': {
        target: 'http://localhost:5000',
        changeOrigin: true
      },
      '/gamlp': {
        target: 'http://localhost:5000',
        changeOrigin: true
      },
      '/lapazlimpia': {
        target: 'http://localhost:5000',
        changeOrigin: true
      },
      '/health': {
        target: 'http://localhost:5000',
        changeOrigin: true
      }
    }
  }
})
