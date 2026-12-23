import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base guarantees clean static deploys on Vercel, Netlify, and GitHub Pages.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    target: 'es2020',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'lucide-react'],
        },
      },
    },
  },
});
