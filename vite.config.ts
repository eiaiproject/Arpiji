import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as {
  version: string
}
export default defineConfig({
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'storage', test: /node_modules[\\/]dexie[\\/]/ },
            { name: 'schema', test: /node_modules[\\/]zod[\\/]/ },
          ],
        },
      },
    },
  },
  plugins: [
    react(),
    tailwind(),
    VitePWA({
      registerType: 'prompt',
      manifest: {
        name: 'Arpiji',
        short_name: 'Arpiji',
        description: 'Plan weekly runs, train for races, calculate pace and log workouts offline.',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'any',
        theme_color: '#FC4C02',
        background_color: '#101010',
        icons: [
          { src: '/icon192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon512.png', sizes: '512x512', type: 'image/png' },
          { src: '/maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        shortcuts: [
          { name: "Today's workout", url: '/?today=1' },
          { name: 'Create plan', url: '/plans/new' },
          { name: 'Pace calculator', url: '/tools/pace-calculator' },
        ],
      },
      workbox: {
        globIgnores: ['**/og-image.png'],
        globPatterns: ['**/*.{html,js,css,png,svg,webp,woff2,webmanifest}'],
        navigateFallback: '/index.html',
        cleanupOutdatedCaches: true,
        clientsClaim: true,
      },
    }),
  ],
})
