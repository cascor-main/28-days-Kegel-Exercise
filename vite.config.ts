import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

// Relative base keeps the build portable: GitHub Pages sub-paths,
// Cloudflare Pages roots and Capacitor's file-based WebView all work.
export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: ['icons/*.svg', 'icons/*.png', 'captions/*.vtt'],
      manifest: {
        id: './',
        name: 'Kegel 28',
        short_name: 'Kegel 28',
        description: 'A free, private 28-day guided pelvic floor exercise program.',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#F8FAF9',
        theme_color: '#087F78',
        categories: ['health', 'fitness', 'medical'],
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // App shell, fonts, captions and the MP4 lesson videos are precached for offline use.
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,vtt,mp4}'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        navigateFallback: 'index.html',
        runtimeCaching: [
          {
            // WebM alternates are cached the first time they are played.
            urlPattern: ({ url }) => url.pathname.endsWith('.webm'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'k28-webm',
              rangeRequests: true,
              expiration: { maxEntries: 30 },
            },
          },
        ],
      },
    }),
  ],
});
