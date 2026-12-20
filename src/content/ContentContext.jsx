import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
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

export const CONTENT_STORAGE_KEY = 'pragnotsav_2k27_content';

/* Deep copy of the mock data so editing never changes the defaults. */
function buildMockContent() {
  return {
    meta: { ...FEST_META },
    departments: DEPARTMENT_FESTS.map((dept) => ({
      ...dept,
      hod: { ...dept.hod },
      facultyMembers: dept.facultyMembers.map((member) => ({ ...member })),
      events: dept.events.map((ev) => ({
        ...ev,
        rules: [...ev.rules],
      })),
    })),
    scheduleDays: SCHEDULE_DAYS.map((day) => ({
      ...day,
      items: day.items.map((item) => ({ ...item })),
    })),
    experiences: FEST_EXPERIENCES.map((exp) => ({ ...exp })),
    sponsors: SPONSORS.map((sponsor) => ({ ...sponsor })),
    faqs: FEST_FAQS.map((faq) => ({ ...faq })),
    legacyStats: SILVER_JUBILEE_STATS.map((stat) => ({ ...stat })),
    homeStats: HOME_STATS.map((stat) => ({ ...stat })),
    socials: { ...SOCIAL_LINKS },
  };
}

export const MOCK_CONTENT = buildMockContent();

/* Merge saved edits over the mock defaults. Bad or missing keys fall back. */
function loadContent() {
  const base = buildMockContent();
  try {
    const raw = window.localStorage.getItem(CONTENT_STORAGE_KEY);
    if (!raw) return base;
    const saved = JSON.parse(raw);
    if (!saved || typeof saved !== 'object') return base;

    const merged = { ...base };
    for (const key of Object.keys(base)) {
      if (key === 'meta' || key === 'socials') {
        if (saved[key] && typeof saved[key] === 'object') {
          merged[key] = { ...base[key], ...saved[key] };
        }
      } else if (Array.isArray(base[key]) && Array.isArray(saved[key])) {
        merged[key] = saved[key];
      }
    }
    return merged;
  } catch {
    return base;
  }
}

const ContentContext = createContext(null);

export function ContentProvider({ children }) {
  const [content, setContent] = useState(loadContent);

  // Keep the browser copy in sync. Swap this for an API call later.
  useEffect(() => {
    try {
      window.localStorage.setItem(CONTENT_STORAGE_KEY, JSON.stringify(content));
    } catch {
      // Ignore storage restrictions
    }
  }, [content]);

  const updateContent = useCallback((key, value) => {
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
    setContent(buildMockContent());
  }, []);

  const value = useMemo(
    () => ({ content, updateContent, resetContent }),
    [content, updateContent, resetContent]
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
