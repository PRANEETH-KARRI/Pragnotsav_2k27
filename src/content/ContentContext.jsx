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
  };
}

const MOCK_CONTENT = buildMockContent();

function mergeContentSnapshot(base, saved) {
  if (!saved || typeof saved !== 'object') return base;
  const merged = { ...base };
  for (const key of Object.keys(base)) {
    if (key === 'meta' || key === 'socials') {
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
          if (next.logoTone === 'light') next.logoTone = def.logoTone;
          return next;
        })
      );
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

    (async () => {
      const res = await fetchSiteContent();
      if (cancelled) return;

      if (res.status === 'connected') {
        if (res.payload) {
          setContent(mergeContentSnapshot(buildMockContent(), res.payload));
          setSyncStatus('synced');
        } else {
          setSyncStatus('connected');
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
    };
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
    }),
    [content, updateContent, resetContent, syncStatus, syncError, syncNow]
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
