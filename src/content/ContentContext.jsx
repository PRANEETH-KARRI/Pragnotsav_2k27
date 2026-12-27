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
  FEST_FAQS,
  FEST_META,
  SCHEDULE_DAYS,
  SOCIAL_LINKS,
} from '../data/festData';
import { HOME_STATS } from '../data/statsData';
import { DEPT_GALLERIES, FEST_GALLERY } from '../data/galleryData';
import { GENERAL_RULES, PARTICIPATION_STEPS } from '../data/rulesData';
import { SECTION_CARDS } from '../data/sectionCards';
import { fetchSiteContent, fetchSiteControl, isSupabaseConfigured } from '../lib/liveContent';
import { RENAMED_EVENTS } from '../data/departmentEvents';
import { finishedOnly } from './finished';

const CONTENT_STORAGE_KEY = 'pragnotsav_2k27_content_v10';

// What a department publishes itself, on its poster or website
const PUBLISHED = [
  'deptName',
  'hod',
  'studentCoordinators',
  'facultyCoordinators',
  'shortDesc',
  'venue',
  'email',
  'instagram',
  'registerUrl',
  'registerNote',
  'websiteUrl',
  'fromPoster',
];

// Texts that do not match the programme any more: a saved copy that has one gets the new text
const OLD_TEXTS = {
  homeStats: ['INR 6,00,000+', '"Competitions"'],
  faqs: ['INR 6,00,000+', 'Use the My Planner tool'],
  participationSteps: ['Browse the 9 department fests', 'or write to its desk.', 'your participant badge', 'with your badge and ID'],
  generalRules: ['Your participant badge is required', 'Late teams may be disqualified at the coordinators’ discretion.","Copied', 'Every participant who attends gets'],
};
const SAME_BY = { faqs: 'q', homeStats: 'id', participationSteps: 'title', generalRules: 'id' };
const NEW_TITLES = { 'Collect your badge': 'Check the day' };

// Events a department renamed, by the name a saved copy can still have
const OLD_EVENT_NAMES = ['Find the Culprit', ...Object.keys(RENAMED_EVENTS).map((key) => key.split('::')[1])];

function sortDepartmentsAsc(list) {
  return [...list].sort((a, b) =>
    String(a?.deptCode || '').localeCompare(String(b?.deptCode || ''))
  );
}

/* A deep copy of the starting content, so editing never changes it. */
function startingContent() {
  return {
    meta: { ...FEST_META },
    departments: sortDepartmentsAsc(
      DEPARTMENT_FESTS.map((dept) => ({
        ...dept,
        // More are added in Sys Admin once they are confirmed
        sponsors: (dept.sponsors || []).map((sponsor) => ({
          code: '',
          tier: '',
          role: '',
          accent: dept.accent,
          ...sponsor,
        })),
        hod: { ...dept.hod },
        facultyCoordinators: (dept.facultyCoordinators || []).map((person) => ({ ...person })),
        studentCoordinators: (dept.studentCoordinators || []).map((person) => ({ ...person })),
        events: dept.events.map((ev) => ({
          ...ev,
          rules: [...ev.rules],
          rounds: (ev.rounds || []).map((round) => ({ ...round })),
        })),
      }))
    ),
    scheduleDays: SCHEDULE_DAYS.map((day) => ({
      ...day,
      items: day.items.map((item) => ({ ...item })),
    })),
    beforeFest: [], // what Pragnotsav itself holds before the fest, added in Sys Admin
    faqs: FEST_FAQS.map((faq) => ({ ...faq })),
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
    // Sys Admin kill switch: when on, visitors see only the countdown to the fest
    siteControl: { killSwitch: false },
  };
}

// How long visitors wait for Supabase before falling back to the cached copy.
const REMOTE_WAIT_MS = 2500;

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
          // The logos are files of the site, never saved data
          next.logo = def.logo;
          next.logoWide = def.logoWide;
          // The total prize money a department gave is kept in the code
          next.prizeTotal = def.prizeTotal;
          // The posters are files of the site too
          next.poster = def.poster;
          // A copy saved before the department published its details gets them once; from the
          // next save on, what Sys Admin keeps or removes counts
          if (def.fromPoster && item.fromPoster !== def.fromPoster) {
            for (const field of PUBLISHED) next[field] = def[field];
            const known = new Set([...def.events.map((ev) => ev.title), ...OLD_EVENT_NAMES]);
            // Events added in Sys Admin stay. One with nothing but a name came from a poster
            const added = (item.events || []).filter((ev) => !known.has(ev.title) && (ev.day || ev.slot || ev.format));
            next.events = [...def.events, ...added];
            const ours = new Set(def.sponsors.map((sponsor) => sponsor.id));
            next.sponsors = [...def.sponsors, ...(item.sponsors || []).filter((sponsor) => !ours.has(sponsor.id))];
          }
          return next;
        })
      );
    } else if (key === 'sectionCards' && saved[key] && typeof saved[key] === 'object') {
      const mergedCards = { ...base.sectionCards };
      for (const [id, card] of Object.entries(saved.sectionCards)) {
        // A card of a section that is gone from the site is left out
        if (base.sectionCards[id] && card && typeof card === 'object') {
          mergedCards[id] = { ...base.sectionCards[id], ...card };
          // The fest no longer calls itself the Silver Jubilee edition
          if (/silver jubilee/i.test(card.kicker)) mergedCards[id].kicker = base.sectionCards[id].kicker;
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
      const by = SAME_BY[key];
      merged[key] = by
        ? saved[key].map((item) => {
            const text = JSON.stringify(item);
            const name = NEW_TITLES[item[by]] || item[by];
            return (OLD_TEXTS[key].some((old) => text.includes(old)) && base[key].find((now) => now[by] === name)) || item;
          })
        : saved[key];
    }
  }
  return merged;
}

/* Merge saved local edits over defaults. Bad or missing keys fall back. */
function loadLocalContent() {
  const base = startingContent();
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
      const res = await fetchSiteContent();
      if (cancelled) return;
      window.clearTimeout(readyTimer);
      setRemoteReady(true);

      if (res.status === 'connected') {
        remoteReadRef.current = true;
        if (res.payload) {
          const base = startingContent();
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
      const control = await fetchSiteControl();
      if (!control) return;
      setContent((prev) => ({ ...prev, siteControl: { ...prev.siteControl, ...control } }));
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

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
    }),
    [content, finished, updateContent, resetContent, syncStatus, syncError, syncNow, remoteNeedsSeed, remoteReady]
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
