import react from '@vitejs/plugin-react';
import million from 'million/compiler';
import { defineConfig } from 'vite';
import viteTsconfigPaths from 'vite-tsconfig-paths';
import viteImagemin from 'vite-plugin-imagemin';
import { ViteImageOptimizer } from 'vite-plugin-image-optimizer';

export default defineConfig({
  plugins: [
    viteTsconfigPaths(),
    million.vite({ auto: true }),
    react(),
    viteImagemin({
      optipng: { optimizationLevel: 7 },
      pngquant: { quality: [0.65, 0.8] },
      svgo: { plugins: [{ name: 'removeViewBox' }] },
    }),
    ViteImageOptimizer({
      test: /\.(jpe?g|png|gif|tiff|webp|svg|avif)$/i, // Match these file types
      logStats: true, // Enable stats logging
      svg: {
        multipass: true,
        plugins: [
          {
            name: 'preset-default',
            params: {
              overrides: {
                removeViewBox: false, // Prevent removal of the `viewBox` attribute
                cleanupIds: {
                  minify: false,
                  remove: false,
                },
              },
            },
          },
        ],
      },
      png: {
        quality: 80, // Set PNG quality (adjust as needed)
      },
      jpeg: {
        quality: 80, // Set JPEG quality (adjust as needed)
      },
      webp: {
        lossless: true, // Use lossless compression for WebP
      },
      cache: true, // Enable caching to speed up builds
      cacheLocation: './node_modules/.cache/vite-plugin-image-optimizer', // Optional cache location
    }),
  ],
  define: {
    global: {},
  },
  optimizeDeps: {
    exclude: ['chunk-KQVXTJIT.js']
  },
  server: {
    host: '127.0.0.1',
    port: 3010
  },
  resolve: {
    alias: {
      './runtimeConfig': './runtimeConfig.browser',
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', '@mui/material'], // Group heavy dependencies
          muiIcons: ['@mui/icons-material'], // Split MUI icons into separate chunks
        },
      },
    },
  },
});