import { defineConfig } from 'astro/config';
import solidJs from '@astrojs/solid-js';
import tailwind from '@astrojs/tailwind';

export default defineConfig({
  integrations: [
    solidJs(),
    tailwind({ applyBaseStyles: false }),
  ],
  output: 'static',
  prefetch: {
    prefetchAll: false,
    defaultStrategy: 'hover',
  },
  vite: {
    server: {
      proxy: {
        '/api': {
          target: 'http://app-prem.test',
          changeOrigin: true,
          secure: false,
        },
      },
    },
    build: {
      // Code splitting: separate vendor chunks
      rollupOptions: {
        output: {
          manualChunks: {
            'solid-vendor': ['solid-js', 'solid-js/web', 'solid-js/store'],
            'lucide': ['lucide-solid'],
          },
        },
      },
      // Smaller chunk size for better caching
      chunkSizeWarningLimit: 150,
    },
    ssr: {
      noExternal: ['lucide-solid'],
    },
  },
});
