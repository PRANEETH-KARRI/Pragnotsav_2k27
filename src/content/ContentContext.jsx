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
  SPONSORS,
} from '../data/festData';
import { HOME_STATS } from '../data/statsData';
import { DEPT_GALLERIES, FEST_GALLERY } from '../data/galleryData';
import { GENERAL_RULES, PARTICIPATION_STEPS } from '../data/rulesData';
import { SECTION_CARDS } from '../data/sectionCards';
import {
  fetchSiteContent,
  fetchSiteControl,
  isSupabaseConfigured,
  saveSiteContent,
} from '../lib/supabaseClient';

const CONTENT_STORAGE_KEY = 'pragnotsav_2k27_content_v9';

// What a department publishes itself, on its poster or website
const PUBLISHED = [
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
const OLD_TEXTS = [
  'regular shuttle and city bus',
  'INR 6,00,000+',
  '"Competitions"',
  '"value":12000',
  "Each fest page lists its desk's email.",
];
const SAME_BY = { faqs: 'q', homeStats: 'id', participationSteps: 'title' };

// Sample competitions from before the departments published theirs
const OLD_EVENTS = [
  'CodeSprint 24H Hackathon',
  'AlgoArena Competitive Programming',
  'UI/UX Craft Studio',
  'Systems & Research Paper Expo',
  'Silver Jubilee Predictive Datathon',
  'VoltQuest Technical Quiz',
  'Executive BI Dashboard Duel',
  'SQL & Data Pipeline Race',
  'Empirical Data Storytelling',
  'Smart Grid & EV Architecture',
  'PLC & Industrial Automation Sprint',
  'Power Electronics Hardware Build',
  'All-Terrain RC Rally & Torque Track',
  'CAD/CAM Precision Modeling',
  'Aero-Glider & Propulsion Test',
  'Lathe & Assembly Fabrication',
  'Zero-Day Capture The Flag',
  'Full-Stack Rapid Buildathon',
  'Cloud & DevOps Architecture Sprint',
  'Product Strategy & Tech Debate',
  'Agentic AI & LLM Hackathon',
  'Computer Vision Detection Arena',
  'Neural Optimization Sprint',
  'AI Safety & Research Colloquium',
  'VLSI & RTL Design Challenge',
  'Autonomous Line & Maze Rover',
  'Circuit Debugging Triathlon',
  'IoT & Edge Telemetry Ideathon',
  'Chem-E-Car Propulsion Challenge',
  'Aspen Process Plant Simulation',
  'Green Catalysis & Carbon Pitch',
  'Industrial HAZOP Case Study',
  'Seismic Bridge Load Test',
  'AutoCAD & BIM Urban Blueprint',
  'Green Concrete Cube Strength Lab',
  'Total Station Surveying Hunt',
];

// A copy saved before this number still has the made-up sponsors, ceremonies and number of colleges
const REAL_ONLY = 1;
const OLD_SPONSORS = ['vanguard', 'deccan', 'coromandel', 'bytecraft', 'kalinga', 'vizagport', 'alumni', 'coastal'];
const OLD_ITEMS = [
  'Delegate Welcome & Campus Check-In',
  'Inauguration Ceremony & Silver Jubilee Lamp Lighting',
  'Opening Cultural Showcase',
  'Final Jury Evaluation & Prototype Inspections',
  'Silver Jubilee Awards & Student Council Valedictory',
  'Neon Amphitheatre Pro-Show & Band Night',
];

/* What was added in Sys Admin stays */
function withoutSamples(base, saved) {
  const next = { ...saved };
  if (Array.isArray(saved.sponsors)) next.sponsors = saved.sponsors.filter(({ id }) => !OLD_SPONSORS.includes(id));
  if (Array.isArray(saved.homeStats)) {
    next.homeStats = saved.homeStats.map((stat) => (stat.id === 'colleges' && stat.value === 150 ? { ...stat, value: 0 } : stat));
  }
  if (Array.isArray(saved.scheduleDays)) {
    next.scheduleDays = saved.scheduleDays.map((day) => ({
      ...day,
      items: [
        ...(base.scheduleDays.find(({ id }) => id === day.id)?.items || []),
        ...(day.items || []).filter(({ title }) => !OLD_ITEMS.includes(title)),
      ],
    }));
  }
  return next;
}

function sortDepartmentsAsc(list) {
  return [...list].sort((a, b) =>
    String(a?.deptCode || '').localeCompare(String(b?.deptCode || ''))
  );
}

/* A deep copy of the starting content, so editing never changes it. */
function startingContent() {
  return {
    realOnly: REAL_ONLY,
    meta: { ...FEST_META },
    departments: sortDepartmentsAsc(
      DEPARTMENT_FESTS.map((dept) => ({
        ...dept,
        hod: { ...dept.hod },
        facultyMembers: dept.facultyMembers.map((member) => ({ ...member })),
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
    sponsors: SPONSORS.map((sponsor) => ({ ...sponsor })),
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
    // Sys Admin kill switch: when on, the public site shows a blank screen
    // (optionally with a title, message and images) instead of the website.
    siteControl: { killSwitch: false, title: '', message: '', images: [] },
  };
}

// How long visitors wait for Supabase before falling back to the cached copy.
const REMOTE_WAIT_MS = 2500;

function mergeContentSnapshot(base, stored) {
  if (!stored || typeof stored !== 'object') return base;
  const saved = stored.realOnly === REAL_ONLY ? stored : withoutSamples(base, stored);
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
          // The posters are files of the site too
          next.poster = def.poster;
          // A copy saved before the department published its details gets them once; from the
          // next save on, what Sys Admin keeps or removes counts
          if (def.fromPoster && item.fromPoster !== def.fromPoster) {
            for (const field of PUBLISHED) next[field] = def[field];
            const known = new Set([...OLD_EVENTS, ...def.events.map((ev) => ev.title)]);
            // Events added in Sys Admin stay. One with nothing but a name came from a poster
            const added = (item.events || []).filter((ev) => !known.has(ev.title) && (ev.day || ev.slot || ev.format));
            next.events = [...def.events, ...added];
          }
          // An introduction saved before the year stood in it
          if (item.shortDesc === def.shortDesc.replace(' 2K27', '')) next.shortDesc = def.shortDesc;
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
      const by = SAME_BY[key];
      merged[key] = by
        ? saved[key].map((item) => {
            const text = JSON.stringify(item);
            return (OLD_TEXTS.some((old) => text.includes(old)) && base[key].find((now) => now[by] === item[by])) || item;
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
    setContent(startingContent());
  }, []);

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
