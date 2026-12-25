/*
 * Builds the site and shows it to phones on the same Wi-Fi: npm run phone
 * Then open the "Network" address on the phone with ?check at the end.
 * It runs on the content in the code, without Supabase, so a kill switch on
 * the live site does not blank it. Add "here" to keep it on this computer.
 */
process.env.NEXT_PUBLIC_SUPABASE_URL = '';
process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = '';
const { build, preview } = await import('vite');

const outDir = 'dist/phone';
await build({ logLevel: 'warn', build: { outDir, emptyOutDir: true, chunkSizeWarningLimit: 3000 } });
const server = await preview({
  build: { outDir },
  preview: { host: !process.argv.includes('here'), port: 5198, strictPort: true },
});
server.printUrls();
console.log('\n  On the phone (same Wi-Fi) add /?check to the Network address. Ctrl+C stops it.\n');
