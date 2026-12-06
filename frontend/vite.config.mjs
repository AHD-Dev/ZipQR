import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './',           // Electron file:// loading-ku MUST
  build: { outDir: 'dist' },
  server: { port: 5173, strictPort: true }
});