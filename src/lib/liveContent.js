/*
 * What a visitor needs of the database: read the live content and count the view. Plain requests do
 * that, so nobody but Sys Admin waits for the library of Supabase (supabaseClient.js).
 */
export const SUPABASE_URL =
  import.meta.env.NEXT_PUBLIC_SUPABASE_URL ||
  import.meta.env.VITE_SUPABASE_URL ||
  '';

export const SUPABASE_KEY =
  import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  '';

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);

export const CONTENT_ROW_ID = 'pragnotsav_2k27';

export function isMissingTableError(error) {
  if (!error) return false;
  const code = String(error.code || '');
  const msg = String(error.message || '');
  return (
    code === '42P01' ||
    code === 'PGRST205' ||
    msg.includes('Could not find the table') ||
    msg.includes('does not exist')
  );
}

const ask = (path, options) =>
  fetch(`${SUPABASE_URL}/rest/v1/${path}`, { ...options, headers: { apikey: SUPABASE_KEY, ...options?.headers } });

/* The one row of the content with these columns, or null while there is none */
async function readRow(columns) {
  const answer = await ask(`fest_content?select=${columns}&id=eq.${CONTENT_ROW_ID}`);
  const body = await answer.json();
  if (!answer.ok) throw body;
  return body[0] ?? null;
}

/* The live content. Falls back cleanly if the table is not there yet or the network is unavailable */
export async function fetchSiteContent() {
  try {
    const row = await readRow('payload');
    return { status: 'connected', payload: row?.payload ?? null, error: null };
  } catch (error) {
    return {
      status: isMissingTableError(error) ? 'setup-needed' : 'error',
      payload: null,
      error: error.message || 'Supabase fetch failed',
    };
  }
}

/* Only the kill switch: visitors ask for it each time they come back to the tab */
export async function fetchSiteControl() {
  try {
    return (await readRow('siteControl:payload->siteControl'))?.siteControl ?? null;
  } catch {
    return null;
  }
}

/* One more view of the website today. The database only keeps the number of each day */
export function countView() {
  if (!isSupabaseConfigured) return;
  ask('rpc/count_view', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }).catch(() => {});
}
