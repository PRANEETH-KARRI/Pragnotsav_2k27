import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/*
 * The security rules in vercel.json allow the small script in index.html only by its hash.
 * Whoever changes that script gets the new hash here, instead of a broken live site.
 */
const inlineScriptIsAllowed = {
  name: 'inline-script-is-allowed',
  apply: 'build',
  transformIndexHtml(html) {
    const rules = readFileSync(new URL('./vercel.json', import.meta.url), 'utf8');
    for (const [, script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
      const hash = createHash('sha256').update(script.replace(/\r\n/g, '\n')).digest('base64');
      if (!rules.includes(`'sha256-${hash}'`)) throw new Error(`vercel.json: script-src needs 'sha256-${hash}'`);
    }
  },
};

export default defineConfig({
  plugins: [react(), inlineScriptIsAllowed],
  envPrefix: ['VITE_', 'NEXT_PUBLIC_'],
  build: {
    chunkSizeWarningLimit: 1000, // the 3D campus, loaded after the page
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
