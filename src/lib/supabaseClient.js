import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL =
  import.meta.env.NEXT_PUBLIC_SUPABASE_URL ||
  import.meta.env.VITE_SUPABASE_URL ||
  '';

const SUPABASE_KEY =
  import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  '';

export const SYS_ADMIN_EMAIL = 'karripraneeth.23.cse@anits.edu.in';

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);

const supabase = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  : null;

function isAuthorizedSysAdmin(user) {
  return Boolean(
    user?.email && user.email.trim().toLowerCase() === SYS_ADMIN_EMAIL.toLowerCase()
  );
}

export async function getSysAdminSession() {
  if (!supabase) return { user: null, error: 'Supabase is not configured.' };
  const { data, error } = await supabase.auth.getSession();
  if (error) return { user: null, error: error.message };
  const user = data?.session?.user || null;
  if (user && !isAuthorizedSysAdmin(user)) {
    await supabase.auth.signOut();
    return { user: null, error: 'Access is restricted to the authorized Sys Admin account.' };
  }
  return { user, error: null };
}

export async function signInSysAdmin(password) {
  if (!supabase) {
    return { user: null, error: 'Supabase is not configured.' };
  }
  const { data, error } = await supabase.auth.signInWithPassword({
    email: SYS_ADMIN_EMAIL,
    password,
  });
  if (error) {
    return { user: null, error: error.message };
  }
  if (!isAuthorizedSysAdmin(data?.user)) {
    await supabase.auth.signOut();
    return {
      user: null,
      error: 'Access is restricted to the single authorized Sys Admin account.',
    };
  }
  return { user: data.user, error: null };
}

export async function signOutSysAdmin() {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export function onSysAdminAuthChange(callback) {
  if (!supabase) return () => {};
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange(async (_event, session) => {
    const user = session?.user || null;
    if (user && !isAuthorizedSysAdmin(user)) {
      await supabase.auth.signOut();
      callback(null);
      return;
    }
    callback(user);
  });
  return () => subscription.unsubscribe();
}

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

/* Only the kill switch: visitors ask for it each time they come back to the tab */
export async function fetchSiteControl() {
  if (!supabase) return null;
  const { data } = await supabase
    .from('fest_content')
    .select('siteControl:payload->siteControl')
    .eq('id', CONTENT_ROW_ID)
    .maybeSingle();
  return data?.siteControl ?? null;
}

/* One more view of the website today. The database only keeps the number of each day */
export async function countView() {
  if (supabase) await supabase.rpc('count_view');
}

/* The views of each day, newest first; the database gives them to the Sys Admin only */
export async function fetchViews() {
  if (!supabase) return { status: 'error', days: [], error: 'Supabase is not configured.' };
  const { data, error } = await supabase
    .from('site_views')
    .select('day, views')
    .order('day', { ascending: false });
  if (error) return { status: isMissingTableError(error) ? 'setup-needed' : 'error', days: [], error: error.message };
  return { status: 'ok', days: data, error: null };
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
