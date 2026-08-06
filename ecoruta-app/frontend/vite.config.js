import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'masked-icon.svg'],
      manifest: {
        name: 'RutAyni',
        short_name: 'RutAyni',
        description: 'Sistema inteligente de gestión de residuos urbanos.',
        theme_color: '#059669',
        background_color: '#f5f5f0',
        display: 'standalone',
        icons: [
          {
            src: 'https://cdn-icons-png.flaticon.com/512/3202/3202926.png', // Temporary generic icon for PWA
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      '/auth': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      '/rutas': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      '/contenedores': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      '/reportes': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      '/gamlp': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      '/lapazlimpia': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    }
  }
})
