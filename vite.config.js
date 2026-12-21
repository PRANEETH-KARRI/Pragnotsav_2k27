import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  envPrefix: ['VITE_', 'NEXT_PUBLIC_'],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'lenis'],
          motion: ['gsap', '@gsap/react'],
          supabase: ['@supabase/supabase-js'],
        },
      },
    },
  },
});
