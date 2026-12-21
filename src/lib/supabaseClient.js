import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL =
  import.meta.env.NEXT_PUBLIC_SUPABASE_URL ||
  import.meta.env.VITE_SUPABASE_URL ||
  '';

const SUPABASE_KEY =
  import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  '';

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);

export const supabase = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: {
        persistSession: false,
      },
    })
  : null;

const CONTENT_ROW_ID = 'pragnotsav_2k27';

function isMissingTableError(error) {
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

/**
 * Fetch live fest content from Supabase `fest_content` table.
 * Falls back cleanly if the table has not been created yet or the network is unavailable.
 */
export async function fetchSiteContent() {
  if (!supabase) {
    return { status: 'unconfigured', payload: null, error: null };
  }

  const { data, error } = await supabase
    .from('fest_content')
    .select('payload, updated_at')
    .eq('id', CONTENT_ROW_ID)
    .maybeSingle();

  if (error) {
    return {
      status: isMissingTableError(error) ? 'setup-needed' : 'error',
      payload: null,
      error: error.message || 'Supabase fetch failed',
    };
  }

  return {
    status: 'connected',
    payload: data?.payload ?? null,
    updatedAt: data?.updated_at ?? null,
    error: null,
  };
}

/**
 * Save fest content snapshot to Supabase `fest_content` table.
 */
export async function saveSiteContent(payload) {
  if (!supabase) {
    return { status: 'unconfigured', error: 'Supabase credentials missing' };
  }

  const { error } = await supabase.from('fest_content').upsert(
    {
      id: CONTENT_ROW_ID,
      payload,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' }
  );

  if (error) {
    return {
      status: isMissingTableError(error) ? 'setup-needed' : 'error',
      error: error.message || 'Supabase save failed',
    };
  }

  return { status: 'synced', error: null };
}
