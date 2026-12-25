/*
 * Records the films again after the 3D has changed: npm run film
 * Open the address it prints and press the buttons one after the other. The films land in
 * public/assets/film and the moments for the sound in src/data/film.
 */
import { mkdir, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createServer } from 'vite';

process.env.NEXT_PUBLIC_SUPABASE_URL = '';
process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = '';
const FILMS = path.resolve('public/assets/film');
const MOMENTS = path.resolve('src/data/film');
await Promise.all([FILMS, MOMENTS].map((dir) => mkdir(dir, { recursive: true })));

// Windows does not write over a film that a page has open, but lets it be taken away first
async function save(file, data) {
  await writeFile(`${file}.new`, data);
  await rm(file, { force: true, maxRetries: 10, retryDelay: 1000 });
  await rename(`${file}.new`, file);
}

const server = await createServer({
  server: { host: 'localhost', port: 5197, strictPort: true, hmr: false, watch: null },
  plugins: [
    {
      name: 'save-the-film',
      configureServer({ middlewares }) {
        middlewares.use('/__film', async (req, res) => {
          const name = new URL(req.url, 'http://localhost').searchParams.get('name') || '';
          if (req.method !== 'POST' || !/^[a-z]+(-[a-z]+)*\.(mp4|webp|json)$/.test(name)) {
            res.statusCode = 400;
            return res.end();
          }
          const parts = [];
          for await (const part of req) parts.push(part);
          try {
            await save(path.join(name.endsWith('.json') ? MOMENTS : FILMS, name), Buffer.concat(parts));
          } catch (error) {
            console.error(error);
            res.statusCode = 500;
          }
          return res.end();
        });
      },
    },
  ],
});
await server.listen();
console.log('\n  Open http://localhost:5197/record.html and press the buttons one after the other. Ctrl+C stops it.\n');
