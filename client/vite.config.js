import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The proxy keeps cookies same-origin and avoids CORS during development
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
   proxy: {
  '/api': 'http://127.0.0.1:5000',
  '/uploads': 'http://127.0.0.1:5000',
},
  },
});
