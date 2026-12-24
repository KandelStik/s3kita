import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    // Permintaan /api diteruskan ke server Express.
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
});
