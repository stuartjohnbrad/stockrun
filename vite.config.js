import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    /* PWA: manifest plus a Workbox service worker that precaches the
     app shell, so the app installs and keeps working offline */
    VitePWA({
      registerType: 'prompt', // UpdateToast asks before reloading onto the new version
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'StockRun',
        short_name: 'StockRun',
        description: 'Log, track and profit-check stock bought on reselling runs.',
        theme_color: '#0f1115',
        background_color: '#0f1115',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
})
