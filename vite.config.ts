import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  server: {
    port: 5173,
    strictPort: true,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normId = id.replace(/\\/g, '/');
          if (!normId.includes('/node_modules/')) return undefined;
          if (
            normId.includes('/node_modules/socket.io-client/') ||
            normId.includes('/node_modules/engine.io-client/')
          ) {
            return 'vendor-socket';
          }
          if (
            normId.includes('/node_modules/react/') ||
            normId.includes('/node_modules/react-dom/') ||
            normId.includes('/node_modules/react-router/') ||
            normId.includes('/node_modules/scheduler/')
          ) {
            return 'vendor-react';
          }
          if (
            normId.includes('/node_modules/@tanstack/react-query') ||
            normId.includes('/node_modules/@reduxjs/toolkit/') ||
            normId.includes('/node_modules/react-redux/') ||
            normId.includes('/node_modules/axios/')
          ) {
            return 'vendor-state';
          }
          return undefined;
        },
      },
    },
  },
});
