import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { fetchSiteContent, fetchSiteControl, isSupabaseConfigured } from '../lib/liveContent';
import { finishedOnly } from './finished';
import { mergeSavedContent } from './mergeSavedContent';
import { startingContent } from './startingContent';

const CONTENT_STORAGE_KEY = 'pragnotsav_2k27_content_v10';
// How long visitors wait for Supabase before falling back to the cached copy.
const REMOTE_WAIT_MS = 5000;
const ASK_AGAIN_MS = 800;

/* Merge saved local edits over defaults. Bad or missing keys fall back. */
function loadLocalContent() {
  const base = startingContent();
  try {
    const raw = window.localStorage.getItem(CONTENT_STORAGE_KEY);
    if (!raw) return base;
    return mergeSavedContent(base, JSON.parse(raw));
  } catch {
    return base;
  }
}

const ContentContext = createContext(null);

export function ContentProvider({ children }) {
  const [content, setContent] = useState(loadLocalContent);
  const [syncStatus, setSyncStatus] = useState(
    isSupabaseConfigured ? 'connecting' : 'local-only'
  );
  const [syncError, setSyncError] = useState(null);
  // True when Supabase has no row yet, or the row is missing newer content keys.
  const [remoteNeedsSeed, setRemoteNeedsSeed] = useState(false);
  // False until the first Supabase answer (or timeout), so a kill switch set
  // remotely applies before any of the website is shown.
  const [remoteReady, setRemoteReady] = useState(!isSupabaseConfigured);
  const pendingPushRef = useRef(false);
  // Until the live content was read once, nothing may be saved over it
  const remoteReadRef = useRef(false);

  // Keep fast local browser copy in sync.
  useEffect(() => {
    try {
      window.localStorage.setItem(CONTENT_STORAGE_KEY, JSON.stringify(content));
    } catch {
      // Ignore storage restrictions
    }
  }, [content]);

  // Hydrate latest snapshot from Supabase on initial mount.
  useEffect(() => {
    let cancelled = false;
    if (!isSupabaseConfigured) return undefined;

    const readyTimer = window.setTimeout(() => setRemoteReady(true), REMOTE_WAIT_MS);

    (async () => {
      let res = await fetchSiteContent();
      if (res.status === 'error') {
        // A busy moment must not open a website that is turned off
        await new Promise((resolve) => setTimeout(resolve, ASK_AGAIN_MS));
        res = await fetchSiteContent();
      }
      if (cancelled) return;
      window.clearTimeout(readyTimer);
      setRemoteReady(true);

      if (res.status === 'connected') {
        remoteReadRef.current = true;
        if (res.payload) {
          const base = startingContent();
          setContent(mergeSavedContent(base, res.payload));
          setSyncStatus('synced');
          setRemoteNeedsSeed(Object.keys(base).some((key) => !(key in res.payload)));
        } else {
          setSyncStatus('connected');
          setRemoteNeedsSeed(true);
        }
        setSyncError(null);
      } else if (res.status === 'setup-needed') {
        setSyncStatus('setup-needed');
        setSyncError(res.error);
      } else if (res.status === 'error') {
        setSyncStatus('offline');
        setSyncError(res.error);
      }
    })();

    return () => {
      cancelled = true;
      window.clearTimeout(readyTimer);
    };
  }, []);

  const checkSiteControl = useCallback(async () => {
    const control = isSupabaseConfigured ? await fetchSiteControl() : null;
    if (control) setContent((prev) => ({ ...prev, siteControl: { ...prev.siteControl, ...control } }));
  }, []);

  // The Begin button: opens the website for everybody. It changes nothing else, also when the
  // content was edited on another device since this page was loaded.
  const openSite = useCallback(async () => {
    try {
      const { status, payload } = await fetchSiteContent();
      if (status !== 'connected' || !payload) return false;
      const siteControl = { ...payload.siteControl, killSwitch: false, opensAt: null, begin: false };
      const { saveSiteContent } = await import('../lib/supabaseClient');
      const saved = await saveSiteContent({ ...payload, siteControl });
      if (saved.status !== 'synced') return false;
      setContent((prev) => ({ ...prev, siteControl: { ...prev.siteControl, ...siteControl } }));
      return true;
    } catch {
      return false;
    }
  }, []);

  // When a visitor comes back to the tab, pick up a kill switch change.
  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;
    const onVisible = () => document.visibilityState === 'visible' && checkSiteControl();
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [checkSiteControl]);

  const syncNow = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    pendingPushRef.current = false;
    if (!remoteReadRef.current) {
      setSyncStatus('offline');
      setSyncError('The live content did not load, so nothing was saved. Reload the page and try again.');
      return;
    }
    setSyncStatus('syncing');
    const { saveSiteContent } = await import('../lib/supabaseClient'); // only Sys Admin saves
    const res = await saveSiteContent(content);
    if (res.status === 'synced') {
      setSyncStatus('synced');
      setSyncError(null);
      setRemoteNeedsSeed(false);
    } else {
      setSyncStatus(res.status === 'setup-needed' ? 'setup-needed' : 'offline');
      setSyncError(res.error);
    }
  }, [content]);

  // Debounced auto-save to Supabase whenever content is edited or reset.
  useEffect(() => {
    if (!isSupabaseConfigured || !pendingPushRef.current) return undefined;
    const timer = window.setTimeout(() => {
      syncNow();
    }, 800);

    return () => window.clearTimeout(timer);
  }, [content, syncNow]);

  const updateContent = useCallback((key, value) => {
    pendingPushRef.current = true;
    if (isSupabaseConfigured) setSyncStatus('syncing');
    setContent((prev) => ({
      ...prev,
      [key]: typeof value === 'function' ? value(prev[key]) : value,
    }));
  }, []);

  const resetContent = useCallback(() => {
    try {
      window.localStorage.removeItem(CONTENT_STORAGE_KEY);
    } catch {
      // Ignore storage restrictions
    }
    pendingPushRef.current = true;
    if (isSupabaseConfigured) setSyncStatus('syncing');
    setContent(startingContent());
  }, []);

  const finished = useMemo(() => finishedOnly(content), [content]);
  const value = useMemo(
    () => ({
      content: finished, // what the website shows
      draft: content, // what Sys Admin edits
      updateContent,
      resetContent,
      syncStatus,
      syncError,
      syncNow,
      remoteNeedsSeed,
      remoteReady,
      checkSiteControl,
      openSite,
    }),
    [content, finished, updateContent, resetContent, syncStatus, syncError, syncNow, remoteNeedsSeed, remoteReady, checkSiteControl, openSite]
  );

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent() {
  const ctx = useContext(ContentContext);
  if (!ctx) {
    throw new Error('useContent must be used inside ContentProvider');
  }
  return ctx;
}
