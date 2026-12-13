import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The API runs on 4000. Proxying in development keeps the browser on one
// origin, so no CORS negotiation is needed while building.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/v1': { target: 'http://127.0.0.1:4000', changeOrigin: true },
      '/healthz': { target: 'http://127.0.0.1:4000', changeOrigin: true },
    },
  },
});
