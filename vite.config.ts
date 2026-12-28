import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Relative base so the same build works at a domain root or a GitHub Pages sub-path.
export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png', 'pieces/*.svg'],
      manifest: {
        name: 'Chess Fundamentals',
        short_name: 'Chess',
        description: 'Interactive chess strategy trainer with Capablanca lessons, daily puzzles, and Stockfish 19.',
        start_url: '.',
        scope: '.',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#121512',
        theme_color: '#121512',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Keep app shell fast; cache Stockfish WASM + puzzle pack on first load for full offline use.
        globPatterns: ['**/*.{js,css,html,svg,png,webmanifest}'],
        globIgnores: ['stockfish/**'],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.includes('/stockfish/'),
            handler: 'CacheFirst',
            options: { cacheName: 'stockfish-engine', expiration: { maxEntries: 6 } },
          },
          {
            urlPattern: ({ url }) => url.pathname.includes('/data/'),
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'chess-data', expiration: { maxEntries: 10 } },
          },
        ],
      },
    }),
  ],
})
