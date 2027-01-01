import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  // Rutas relativas: funciona en la raíz de un dominio o en una subcarpeta (GitHub Pages).
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // Envía la cookie al pedir el manifiesto cuando el sitio está tras un inicio de sesión.
      useCredentials: true,
      includeAssets: ['apple-touch-icon.png'],
      manifest: {
        name: 'Mis rutinas de ejercicio',
        short_name: 'Rutinas',
        description: 'Planifica tu semana y registra series, repeticiones y peso.',
        lang: 'es',
        display: 'standalone',
        start_url: './',
        scope: './',
        theme_color: '#14532d',
        background_color: '#14532d',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg,webp,json,woff2}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      },
    }),
  ],
});
