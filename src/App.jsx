import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import {
  ArrowRight,
  Bell,
  BellRing,
  Calendar,
  CalendarPlus,
  Search,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  DEPARTMENT_FESTS,
  FEST_EXPERIENCES,
  FEST_META,
} from './data/festData';
import Header from './components/Header';
import HologramCrest from './components/HologramCrest';
import TiltedCard from './components/TiltedCard';
import DeptEmblem from './components/DeptEmblem';
import DepartmentPage from './components/DepartmentPage';
import TimelineSection from './components/TimelineSection';
import PlannerModal from './components/PlannerModal';
import SponsorsSection from './components/SponsorsSection';
import RulesSection from './components/RulesSection';
import GallerySection from './components/GallerySection';
import StatsBand from './components/StatsBand';
import AboutFaqSection from './components/AboutFaqSection';
import MouseEffects from './components/MouseEffects';
import Footer from './components/Footer';

gsap.registerPlugin(ScrollTrigger, useGSAP);

function getCountdownParts(targetIso) {
  const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

const GOOGLE_CALENDAR_URL = (() => {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: 'Pragnotsav 2K27 | Inauguration Ceremony & 3-Day Fest (ANITS)',
    dates: '20270107T090000/20270109T180000',
    ctz: 'Asia/Kolkata',
    location: 'ANITS Campus, Sangivalasa, Visakhapatnam, Andhra Pradesh',
    details:
      'Pragnotsav 2K27 Silver Jubilee Edition organized by ANITS Student Council. Inauguration Ceremony starts January 7, 2027 at 9:00 AM.',
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
})();

function getDeptIdFromHash() {
  if (typeof window === 'undefined') return null;
  const match = window.location.hash.match(/^#\/fest\/([a-z0-9-]+)$/i);
  if (!match) return null;
  const found = DEPARTMENT_FESTS.find((d) => d.id === match[1].toLowerCase());
  return found ? found.id : null;
}

const REMEMBER_STORAGE_KEY = 'pragnotsav_2k27_dates_remembered';
const THEME_STORAGE_KEY = 'pragnotsav_2k27_theme';

function getSystemTheme() {
  if (typeof window === 'undefined' || !window.matchMedia) return 'dark';
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

export default function App() {
  const rootRef = useRef(null);
  const lenisRef = useRef(null);
  const [themeMode, setThemeMode] = useState(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'light' || saved === 'dark' || saved === 'system'
        ? saved
        : 'system';
    } catch {
      return 'system';
    }
  });
  const [systemTheme, setSystemTheme] = useState(getSystemTheme);
  const resolvedTheme = themeMode === 'system' ? systemTheme : themeMode;
  const [activeBranchId, setActiveBranchId] = useState(getDeptIdFromHash);
  const [searchQuery, setSearchQuery] = useState('');
  const [plannerOpen, setPlannerOpen] = useState(false);
  const [savedEvents, setSavedEvents] = useState([]);
  const [datesRemembered, setDatesRemembered] = useState(() => {
    try {
      return window.localStorage.getItem(REMEMBER_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [countdown, setCountdown] = useState(() =>
    getCountdownParts(FEST_META.targetIso)
  );

  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    const onChange = (e) => setSystemTheme(e.matches ? 'light' : 'dark');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', resolvedTheme);
  }, [resolvedTheme]);

  useEffect(() => {
    function onHashChange() {
      const branchId = getDeptIdFromHash();
      setActiveBranchId(branchId);
      if (branchId) {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    }
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(getCountdownParts(FEST_META.targetIso));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced) return undefined;

    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useGSAP(
    () => {
      if (activeBranchId) return;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.hero-stagger', {
          y: 24,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform',
        });

        gsap.from('.holo-stage', {
          y: 28,
          opacity: 0,
          duration: 0.75,
          delay: 0.14,
          ease: 'power3.out',
          clearProps: 'transform',
        });

        const revealGroups = [
          { selector: '.experience-card', trigger: '.experiences-grid' },
          { selector: '.dept-cell', trigger: '.dept-grid' },
          { selector: '.sponsor-card', trigger: '.sponsors-grid' },
          { selector: '.legacy-stat', trigger: '.legacy-stats-grid' },
          { selector: '.faq-item', trigger: '.faq-list' },
        ];

        revealGroups.forEach(({ selector, trigger }) => {
          gsap.from(selector, {
            y: 22,
            opacity: 0,
            duration: 0.52,
            stagger: 0.06,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger,
              start: 'top 88%',
              once: true,
            },
          });
        });
      });
    },
    { scope: rootRef, dependencies: [activeBranchId], revertOnUpdate: true }
  );

  const openBranchPage = useCallback((deptId) => {
    setActiveBranchId(deptId);
    window.location.hash = `#/fest/${deptId}`;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const navigateHomeSection = useCallback(
    (sectionId) => {
      const targetId = sectionId || 'top';
      const wasInBranch = Boolean(activeBranchId);
      setActiveBranchId(null);
      if (window.location.hash !== `#${targetId}`) {
        window.history.pushState(null, '', `#${targetId}`);
      }

      const scrollToTarget = () => {
        if (targetId === 'top') {
          if (lenisRef.current) {
            lenisRef.current.scrollTo(0);
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
          return;
        }
        const target = document.getElementById(targetId);
        if (!target) return;
        if (lenisRef.current) {
          lenisRef.current.scrollTo(target, { offset: -90 });
        } else {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      };

      if (wasInBranch) {
        setTimeout(scrollToTarget, 50);
      } else {
        scrollToTarget();
      }
    },
    [activeBranchId]
  );

  const activeBranchDept = useMemo(
    () => DEPARTMENT_FESTS.find((d) => d.id === activeBranchId) || null,
    [activeBranchId]
  );

  const filteredDepartments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return DEPARTMENT_FESTS;
    return DEPARTMENT_FESTS.filter(
      (dept) =>
        dept.festName.toLowerCase().includes(query) ||
        dept.deptCode.toLowerCase().includes(query) ||
        dept.deptName.toLowerCase().includes(query) ||
        dept.events.some((ev) => ev.title.toLowerCase().includes(query))
    );
  }, [searchQuery]);

  function handleToggleSaveEvent(eventItem) {
    setSavedEvents((prev) => {
      const exists = prev.some((item) => item.key === eventItem.key);
      if (exists) {
        return prev.filter((item) => item.key !== eventItem.key);
      }
      return [...prev, eventItem];
    });
  }

  function handleToggleRememberDates() {
    setDatesRemembered((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(REMEMBER_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
  }

  function handleChangeTheme(nextMode) {
    setThemeMode(nextMode);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextMode);
    } catch {
      // Ignore storage restrictions
    }
  }

  return (
    <div ref={rootRef}>
      <MouseEffects resolvedTheme={resolvedTheme} />
      <Header
        savedCount={savedEvents.length}
        onOpenItinerary={() => setPlannerOpen(true)}
        onNavigateHomeSection={navigateHomeSection}
        themeMode={themeMode}
        onChangeTheme={handleChangeTheme}
      />

      {activeBranchDept ? (
        <DepartmentPage
          dept={activeBranchDept}
          onBackHome={() => navigateHomeSection('departments')}
          onSelectDept={openBranchPage}
          savedEvents={savedEvents}
          onToggleSaveEvent={handleToggleSaveEvent}
        />
      ) : (
        <main id="top">
          {/* Neon Hero with Interactive 3D Hologram Deck */}
          <section className="hero">
            <div className="container hero__grid">
              <div className="hero__content">
                <h1 className="hero__title hero-stagger">Pragnotsav 2K27</h1>
                <p className="hero__serif-sub hero-stagger">
                  {FEST_META.tagline} ({FEST_META.motto})
                </p>
                <p className="hero__desc hero-stagger">
                  Organized by the <strong>{FEST_META.organizer}</strong> of{' '}
                  <strong>{FEST_META.institution}</strong>. Nine engineering
                  departments organize their respective departmental fests under
                  one Silver Jubilee national symposium.
                </p>

                <div className="hero__cta-group hero-stagger">
                  <a href="#departments" className="btn btn--neon btn--lg">
                    <span>Explore 9 Departments</span>
                    <ArrowRight size={17} />
                  </a>
                  <a href="#schedule" className="btn btn--crimson btn--lg">
                    <Calendar size={17} />
                    <span>View 3-Day Schedule</span>
                  </a>
                </div>

                {/* Inauguration Countdown & Remember Dates */}
                <div
                  className="countdown-panel hero-stagger"
                  aria-label="Countdown to Inauguration Ceremony"
                >
                  <div className="countdown-header">
                    <span>
                      Inauguration Ceremony — {FEST_META.inaugurationLabel}
                    </span>
                    <span className="countdown-dates-pill">{FEST_META.dates}</span>
                  </div>

                  <div className="countdown-bar">
                    <div className="countdown-cell">
                      <span className="countdown-cell__val">{countdown.days}</span>
                      <span className="countdown-cell__label">Days</span>
                    </div>
                    <div className="countdown-cell">
                      <span className="countdown-cell__val">
                        {String(countdown.hours).padStart(2, '0')}
                      </span>
                      <span className="countdown-cell__label">Hours</span>
                    </div>
                    <div className="countdown-cell">
                      <span className="countdown-cell__val">
                        {String(countdown.minutes).padStart(2, '0')}
                      </span>
                      <span className="countdown-cell__label">Minutes</span>
                    </div>
                    <div className="countdown-cell">
                      <span className="countdown-cell__val">
                        {String(countdown.seconds).padStart(2, '0')}
                      </span>
                      <span className="countdown-cell__label">Seconds</span>
                    </div>
                  </div>

                  <div className="remember-actions">
                    <button
                      type="button"
                      className={`btn btn--sm ${
                        datesRemembered ? 'btn--neon' : 'btn--outline'
                      }`}
                      aria-pressed={datesRemembered}
                      onClick={handleToggleRememberDates}
                    >
                      {datesRemembered ? (
                        <BellRing size={15} />
                      ) : (
                        <Bell size={15} />
                      )}
                      <span>
                        {datesRemembered
                          ? 'Dates Remembered: Jan 7 - 9, 2027'
                          : 'Remember Fest Dates'}
                      </span>
                    </button>

                    <a
                      href={GOOGLE_CALENDAR_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn--outline btn--sm"
                    >
                      <CalendarPlus size={15} />
                      <span>Save in Google Calendar</span>
                    </a>
                  </div>
                </div>
              </div>

              <HologramCrest resolvedTheme={resolvedTheme} />
            </div>
          </section>

          <StatsBand />

          {/* Campus Experiences Strip */}
          <section className="experiences-strip">
            <div className="container experiences-grid">
              {FEST_EXPERIENCES.map((exp) => (
                <TiltedCard
                  key={exp.id}
                  className="experience-card"
                  style={{ '--exp-accent': exp.accent }}
                  maxTilt={5}
                >
                  <div className="experience-card__meta">
                    <Zap size={14} />
                    <span>{exp.meta}</span>
                  </div>
                  <h3>{exp.title}</h3>
                  <p>{exp.desc}</p>
                </TiltedCard>
              ))}
            </div>
          </section>

          {/* Department Fests Section */}
          <section id="departments" className="section">
            <div className="container">
              <div className="section-header">
                <div>
                  <span className="section-pill">
                    <Sparkles size={14} />
                    Respective Department Fests
                  </span>
                  <h2 className="section-header__title">
                    Departmental Fests
                  </h2>
                  <p className="section-header__sub">
                    Nine engineering departments bring their flagship technical
                    competitions and exhibitions to Pragnotsav 2K27. Open any
                    fest to see its full lineup.
                  </p>
                </div>
              </div>

              {/* Search Bar */}
              <div className="directory-controls">
                <div className="search-box">
                  <Search size={16} />
                  <input
                    type="search"
                    placeholder="Search fest, department, or event..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    aria-label="Search department fests"
                  />
                </div>
                <span className="search-count">
                  Showing {filteredDepartments.length} of{' '}
                  {DEPARTMENT_FESTS.length} department fests
                </span>
              </div>

              {/* 3D Department Wing Grid — Tapping any branch opens its dedicated page */}
              <div className="dept-grid">
                {filteredDepartments.map((dept) => (
                  <TiltedCard
                    key={dept.id}
                    className="dept-cell"
                    style={{ '--dept-accent': dept.accent }}
                    maxTilt={6}
                    onClick={() => openBranchPage(dept.id)}
                  >
                    <div className="dept-cell__inner">
                      <div className="dept-cell__top">
                        <div>
                          <span className="dept-cell__badge">{dept.deptCode}</span>
                          <h3 className="dept-cell__fest">{dept.festName}</h3>
                          <p className="dept-cell__fullname">{dept.deptName}</p>
                        </div>
                        <DeptEmblem dept={dept} />
                      </div>

                      <p className="dept-cell__desc">{dept.shortDesc}</p>
                      <p className="dept-cell__hod">HOD: {dept.hod.name}</p>
                    </div>

                    <div className="dept-cell__flagship">
                      <span className="dept-cell__flagship-name">
                        Flagship: {dept.events[0].title}
                      </span>
                      <button
                        type="button"
                        className="btn btn--outline btn--sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          openBranchPage(dept.id);
                        }}
                      >
                        <span>View Fest</span>
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  </TiltedCard>
                ))}
              </div>
            </div>
          </section>

          <TimelineSection
            savedEvents={savedEvents}
            onToggleSaveEvent={handleToggleSaveEvent}
            onOpenBranchPage={openBranchPage}
          />

          <RulesSection onNavigateHomeSection={navigateHomeSection} />

          <GallerySection />

          <SponsorsSection />

          <AboutFaqSection />
        </main>
      )}

      <Footer />

      <PlannerModal
        isOpen={plannerOpen}
        onClose={() => setPlannerOpen(false)}
        savedEvents={savedEvents}
        onRemoveEvent={(key) =>
          setSavedEvents((prev) => prev.filter((item) => item.key !== key))
        }
        onClearAll={() => setSavedEvents([])}
      />
    </div>
  );
}
