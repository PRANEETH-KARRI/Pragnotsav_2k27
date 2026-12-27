/* The database for Sys Admin: signing in, saving and the view counts */
import { createClient } from '@supabase/supabase-js';
import { CONTENT_ROW_ID, SUPABASE_KEY, SUPABASE_URL, isMissingTableError, isSupabaseConfigured } from './liveContent';

export const SYS_ADMIN_EMAIL = 'karripraneeth.23.cse@anits.edu.in';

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
