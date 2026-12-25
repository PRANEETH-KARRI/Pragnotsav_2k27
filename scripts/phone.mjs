/*
 * Builds the site and shows it to phones on the same Wi-Fi: npm run phone
 * Then open the "Network" address on the phone with ?check at the end.
 * It runs on the content in the code, without Supabase, so a kill switch on
 * the live site does not blank it. Add "here" to keep it on this computer.
 * The security headers are the ones of the live site (vercel.json).
 */
import { readFileSync } from 'node:fs';

process.env.NEXT_PUBLIC_SUPABASE_URL = '';
process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = '';
const { build, preview } = await import('vite');

const everyPage = JSON.parse(readFileSync('vercel.json', 'utf8')).headers.find(({ source }) => source === '/(.*)');
const headers = Object.fromEntries(everyPage.headers.map(({ key, value }) => [key, value]));
const outDir = 'dist/phone';
await build({ logLevel: 'warn', build: { outDir, emptyOutDir: true } });
const server = await preview({
  build: { outDir },
  preview: { host: !process.argv.includes('here'), port: 5198, strictPort: true, headers },
});
server.printUrls();
console.log('\n  On the phone (same Wi-Fi) add /?check to the Network address. Ctrl+C stops it.\n');
