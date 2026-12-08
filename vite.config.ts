import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
// Served from https://zhoheb.github.io/daily-challenge/ in production.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/daily-challenge/' : '/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Daily Challenge',
        short_name: 'Challenge',
        description: 'One fun, slightly useful challenge every day.',
        theme_color: '#ff7a59',
        background_color: '#fff8f0',
        display: 'standalone',
        // start_url and scope default to `base`.
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
}))
