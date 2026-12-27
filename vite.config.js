import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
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

/*
 * Browsers keep a film for a day. Its address ends in a mark made from the file, so a film
 * that was recorded again is a new address and nobody is shown the old one.
 */
const filmMarks = () => {
  const folder = new URL('./public/assets/film/', import.meta.url);
  const mark = (name) => createHash('sha256').update(readFileSync(new URL(name, folder))).digest('hex').slice(0, 8);
  return Object.fromEntries(readdirSync(folder).map((name) => [name, mark(name)]));
};

/* Every visit asks Supabase for the live content: the connection is made while the code still loads */
let database = '';
const connectEarly = {
  name: 'connect-early',
  configResolved({ env }) {
    database = env.NEXT_PUBLIC_SUPABASE_URL || env.VITE_SUPABASE_URL;
  },
  transformIndexHtml: () => (database ? [{ tag: 'link', attrs: { rel: 'preconnect', href: database, crossorigin: true }, injectTo: 'head-prepend' }] : []),
};

export default defineConfig({
  define: { __FILM_MARKS__: JSON.stringify(filmMarks()) },
  plugins: [react(), inlineScriptIsAllowed, connectEarly],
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
