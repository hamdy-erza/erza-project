import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// During development the React app runs on port 5173 and forwards /api calls to
// the Express server on port 3000. In production Express serves the built files.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { '/api': 'http://localhost:3000' }
  },
  build: { outDir: 'dist', emptyOutDir: true }
});
