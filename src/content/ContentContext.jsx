import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  DEPARTMENT_FESTS,
  FEST_EXPERIENCES,
  FEST_FAQS,
  FEST_META,
  SCHEDULE_DAYS,
  SILVER_JUBILEE_STATS,
  SOCIAL_LINKS,
  SPONSORS,
} from '../data/festData';
import { HOME_STATS } from '../data/statsData';
import { DEPT_GALLERIES, FEST_GALLERY } from '../data/galleryData';
import { GENERAL_RULES, PARTICIPATION_STEPS } from '../data/rulesData';
import { SECTION_CARDS } from '../data/sectionCards';
import {
  fetchSiteContent,
  isSupabaseConfigured,
  saveSiteContent,
} from '../lib/supabaseClient';

const CONTENT_STORAGE_KEY = 'pragnotsav_2k27_content_v9';

function sortDepartmentsAsc(list) {
  return [...list].sort((a, b) =>
    String(a?.deptCode || '').localeCompare(String(b?.deptCode || ''))
  );
}

/* Deep copy of the mock data so editing never changes the defaults. */
function buildMockContent() {
  return {
    meta: { ...FEST_META },
    departments: sortDepartmentsAsc(
      DEPARTMENT_FESTS.map((dept) => ({
        ...dept,
        hod: { ...dept.hod },
        facultyMembers: dept.facultyMembers.map((member) => ({ ...member })),
        events: dept.events.map((ev) => ({
          ...ev,
          rules: [...ev.rules],
        })),
      }))
    ),
    scheduleDays: SCHEDULE_DAYS.map((day) => ({
      ...day,
      items: day.items.map((item) => ({ ...item })),
    })),
    experiences: FEST_EXPERIENCES.map((exp) => ({ ...exp })),
    sponsors: SPONSORS.map((sponsor) => ({ ...sponsor })),
    faqs: FEST_FAQS.map((faq) => ({ ...faq })),
    legacyStats: SILVER_JUBILEE_STATS.map((stat) => ({ ...stat })),
    homeStats: HOME_STATS.map((stat) => ({ ...stat })),
    festGallery: FEST_GALLERY.map((photo) => ({ ...photo })),
    deptGalleries: Object.fromEntries(
      Object.entries(DEPT_GALLERIES).map(([deptId, items]) => [
        deptId,
        items.map((photo) => ({ ...photo })),
      ])
    ),
    socials: { ...SOCIAL_LINKS },
    participationSteps: PARTICIPATION_STEPS.map((step) => ({ ...step })),
    generalRules: GENERAL_RULES.map((group) => ({ ...group, rules: [...group.rules] })),
    sectionCards: Object.fromEntries(
      Object.entries(SECTION_CARDS).map(([id, card]) => [id, { ...card }])
    ),
    // Sys Admin kill switch: when on, the public site shows a blank screen
    // (optionally with a title, message and images) instead of the website.
    siteControl: { killSwitch: false, title: '', message: '', images: [] },
  };
}

// How long visitors wait for Supabase before falling back to the cached copy.
const REMOTE_WAIT_MS = 2500;

const MOCK_CONTENT = buildMockContent();

function mergeContentSnapshot(base, saved) {
  if (!saved || typeof saved !== 'object') return base;
  const merged = { ...base };
  for (const key of Object.keys(base)) {
    if (key === 'meta' || key === 'socials' || key === 'siteControl') {
      if (saved[key] && typeof saved[key] === 'object') {
        merged[key] = { ...base[key], ...saved[key] };
      }
    } else if (key === 'departments' && Array.isArray(saved[key])) {
      const defaultsById = new Map(base.departments.map((d) => [d.id, d]));
      merged.departments = sortDepartmentsAsc(
        saved.departments.map((item) => {
          const def = defaultsById.get(item?.id);
          if (!def) return item;
          const next = { ...def, ...item };
          // How a logo is framed depends on the artwork file, never on saved data
          next.logoTone = def.logoTone;
          next.logoWide = def.logoWide;
          return next;
        })
      );
    } else if (key === 'sectionCards' && saved[key] && typeof saved[key] === 'object') {
      const mergedCards = { ...base.sectionCards };
      for (const [id, card] of Object.entries(saved.sectionCards)) {
        if (card && typeof card === 'object') {
          mergedCards[id] = { ...(base.sectionCards[id] || {}), ...card };
        }
      }
      merged.sectionCards = mergedCards;
    } else if (key === 'deptGalleries' && saved[key] && typeof saved[key] === 'object') {
      const mergedGalleries = { ...base.deptGalleries };
      for (const [deptId, list] of Object.entries(saved.deptGalleries)) {
        if (Array.isArray(list)) mergedGalleries[deptId] = list;
      }
      merged.deptGalleries = mergedGalleries;
    } else if (Array.isArray(base[key]) && Array.isArray(saved[key])) {
      merged[key] = saved[key];
    }
  }
  return merged;
}

/* Merge saved local edits over defaults. Bad or missing keys fall back. */
function loadLocalContent() {
  const base = buildMockContent();
  try {
    const raw = window.localStorage.getItem(CONTENT_STORAGE_KEY);
    if (!raw) return base;
    return mergeContentSnapshot(base, JSON.parse(raw));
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
      const res = await fetchSiteContent();
      if (cancelled) return;
      window.clearTimeout(readyTimer);
      setRemoteReady(true);

      if (res.status === 'connected') {
        if (res.payload) {
          const base = buildMockContent();
          setContent(mergeContentSnapshot(base, res.payload));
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

  // When a visitor comes back to the tab, pick up a kill switch change.
  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;
    const onVisible = async () => {
      if (document.visibilityState !== 'visible') return;
      const res = await fetchSiteContent();
      if (res.status !== 'connected' || !res.payload?.siteControl) return;
      setContent((prev) => ({
        ...prev,
        siteControl: { ...prev.siteControl, ...res.payload.siteControl },
      }));
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  // Debounced auto-save to Supabase whenever content is edited or reset.
  useEffect(() => {
    if (!isSupabaseConfigured || !pendingPushRef.current) return undefined;
    const timer = window.setTimeout(async () => {
      pendingPushRef.current = false;
      setSyncStatus('syncing');
      const res = await saveSiteContent(content);
      if (res.status === 'synced') {
        setSyncStatus('synced');
        setSyncError(null);
        setRemoteNeedsSeed(false);
      } else if (res.status === 'setup-needed') {
        setSyncStatus('setup-needed');
        setSyncError(res.error);
      } else {
        setSyncStatus('offline');
        setSyncError(res.error);
      }
    }, 800);

    return () => window.clearTimeout(timer);
  }, [content]);

  const updateContent = useCallback((key, value) => {
    pendingPushRef.current = true;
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
    setContent(buildMockContent());
  }, []);

  const syncNow = useCallback(async () => {
    if (!isSupabaseConfigured) return { status: 'unconfigured', error: null };
    pendingPushRef.current = false;
    setSyncStatus('syncing');
    const res = await saveSiteContent(content);
    if (res.status === 'synced') {
      setSyncStatus('synced');
      setSyncError(null);
      setRemoteNeedsSeed(false);
    } else if (res.status === 'setup-needed') {
      setSyncStatus('setup-needed');
      setSyncError(res.error);
    } else {
      setSyncStatus('offline');
      setSyncError(res.error);
    }
    return res;
  }, [content]);

  const value = useMemo(
    () => ({
      content,
      updateContent,
      resetContent,
      syncStatus,
      syncError,
      syncNow,
      remoteNeedsSeed,
      remoteReady,
    }),
    [content, updateContent, resetContent, syncStatus, syncError, syncNow, remoteNeedsSeed, remoteReady]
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
