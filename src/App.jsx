import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import {
  ArrowRight,
  ArrowUp,
  Calendar,
  CalendarPlus,
  RotateCcw,
  Search,
} from 'lucide-react';
import { useContent } from './content/ContentContext';
import Header from './components/Header';
import HologramCrest from './components/HologramCrest';
import TiltedCard from './components/TiltedCard';
import DeptEmblem from './components/DeptEmblem';

const loadDepartmentPage = () => import('./components/DepartmentPage');
const DepartmentPage = lazy(loadDepartmentPage);
const SysAdminPage = lazy(() => import('./components/SysAdminPage'));
import TimelineSection from './components/TimelineSection';
import PlannerModal from './components/PlannerModal';
import SponsorsSection from './components/SponsorsSection';
import RulesSection from './components/RulesSection';
import GallerySection from './components/GallerySection';
import StatsBand from './components/StatsBand';
import AboutFaqSection from './components/AboutFaqSection';
import MouseEffects from './components/MouseEffects';
import IntroCurtain from './components/IntroCurtain';
import { createCampusSound } from './components/intro/campusSound';
import CampusStage from './components/CampusStage';
import PageTransition from './components/PageTransition';
import TourOverlay from './components/TourOverlay';
import Footer from './components/Footer';
import KillScreen from './components/KillScreen';

gsap.registerPlugin(ScrollTrigger, useGSAP);

function getCountdownParts(targetIso) {
  const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

const pad2 = (n) => String(n).padStart(2, '0');

/* Build a Google Calendar link from the current fest details (2-day fest). */
function buildCalendarUrl(meta) {
  let dates = '20270107T090000/20270108T180000';
  const match = String(meta.targetIso || '').match(
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/
  );
  if (match) {
    const start = new Date(
      Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    );
    const end = new Date(start);
    end.setUTCDate(end.getUTCDate() + 1);
    const dayStamp = (d) =>
      `${d.getUTCFullYear()}${pad2(d.getUTCMonth() + 1)}${pad2(d.getUTCDate())}`;
    dates = `${dayStamp(start)}T${match[4]}${match[5]}00/${dayStamp(end)}T180000`;
  }
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${meta.name} | Inauguration Ceremony & Fest (ANITS)`,
    dates,
    ctz: 'Asia/Kolkata',
    location: `${meta.institution}, ${meta.location}`,
    details: `${meta.name} ${meta.edition} organized by ${meta.organizer}. ${meta.inaugurationLabel}.`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function getDeptIdFromHash(departments) {
  if (typeof window === 'undefined') return null;
  const match = window.location.hash.match(/^#\/fest\/([a-z0-9-]+)$/i);
  if (!match) return null;
  const found = departments.find((d) => d.id === match[1].toLowerCase());
  return found ? found.id : null;
}

function isSysAdminRoute() {
  if (typeof window === 'undefined') return false;
  return (
    /^#\/sys-admin/i.test(window.location.hash) ||
    /^\/sys-admin\/?$/i.test(window.location.pathname)
  );
}

const INTRO_SEEN_KEY = 'pragnotsav_2k27_intro_seen_v2';
const SAVED_EVENTS_KEY = 'pragnotsav_2k27_saved_events';

function loadSavedEvents() {
  try {
    const raw = window.localStorage.getItem(SAVED_EVENTS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function shouldShowIntro() {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  // Do not cover a direct department fest link or the sys-admin area.
  if (isSysAdminRoute() || /^#\/fest\//i.test(window.location.hash)) return false;
  try {
    return window.sessionStorage.getItem(INTRO_SEEN_KEY) !== 'true';
  } catch {
    return true;
  }
}

function getSystemTheme() {
  if (typeof window === 'undefined' || !window.matchMedia) return 'dark';
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

/* Ticks on its own, so the rest of the page does not redraw every second. */
function CountdownBar({ targetIso }) {
  const [parts, setParts] = useState(() => getCountdownParts(targetIso));
  useEffect(() => {
    const tick = () => setParts(getCountdownParts(targetIso));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [targetIso]);

  return (
    <div className="countdown-bar">
      {[
        ['Days', parts.days],
        ['Hours', pad2(parts.hours)],
        ['Minutes', pad2(parts.minutes)],
        ['Seconds', pad2(parts.seconds)],
      ].map(([label, value]) => (
        <div key={label} className="countdown-cell">
          <span className="countdown-cell__val">{value}</span>
          <span className="countdown-cell__label">{label}</span>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const rootRef = useRef(null);
  const lenisRef = useRef(null);
  const transitionRef = useRef(null);
  const { content, remoteReady } = useContent();
  const { meta, departments, scheduleDays, experiences, sectionCards, siteControl } = content;
  // The website itself is only on screen once live settings are known and the kill switch is off.
  const siteVisible = remoteReady && !siteControl?.killSwitch;
  const calendarUrl = useMemo(() => buildCalendarUrl(meta), [meta]);
  // Always the light or dark of the device; a choice in the menu lasts for this visit
  const [themeMode, setThemeMode] = useState('system');
  const [systemTheme, setSystemTheme] = useState(getSystemTheme);
  const resolvedTheme = themeMode === 'system' ? systemTheme : themeMode;
  const [isSysAdmin, setIsSysAdmin] = useState(isSysAdminRoute);
  const [activeBranchId, setActiveBranchId] = useState(() =>
    getDeptIdFromHash(departments)
  );
  const [showIntro, setShowIntro] = useState(shouldShowIntro);
  const [introDone, setIntroDone] = useState(() => !shouldShowIntro());
  // The campus behind the page: loading until the film plays or the picture is there, then live
  const [stageState, setStageState] = useState('loading');
  const stageRef = useRef(null);
  // The sparrow on its way to a department or back: { id, back, soft, phase: fly | there | leave }
  const [tour, setTour] = useState(null);
  const tourRef = useRef(null);
  const tourSwapRef = useRef(null);
  const tourTimers = useRef([]);
  // With reduced motion the stage is a still picture, so there is no film to play
  const [stillOnly] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [searchQuery, setSearchQuery] = useState('');
  const [plannerOpen, setPlannerOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [savedEvents, setSavedEvents] = useState(loadSavedEvents);

  useEffect(() => {
    try {
      window.localStorage.setItem(SAVED_EVENTS_KEY, JSON.stringify(savedEvents));
    } catch {
      // Ignore storage restrictions
    }
  }, [savedEvents]);

  useEffect(() => {
    document.title = `${meta.name} | ${meta.edition} Techno-Cultural Fest`;
  }, [meta.name, meta.edition]);

  // Disable right click on the site, but keep it inside admin text fields.
  useEffect(() => {
    function onContextMenu(event) {
      const tag = event.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      event.preventDefault();
    }
    document.addEventListener('contextmenu', onContextMenu);
    return () => document.removeEventListener('contextmenu', onContextMenu);
  }, []);

  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    const onChange = (e) => {
      setSystemTheme(e.matches ? 'light' : 'dark');
      setThemeMode('system');
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', resolvedTheme);
  }, [resolvedTheme]);

  const handleBackToTop = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleIntroDone = useCallback(() => {
    setShowIntro(false);
    setIntroDone(true);
    try {
      window.sessionStorage.setItem(INTRO_SEEN_KEY, 'true');
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  // Veena, wings, bell and chirps: off until somebody asks for them
  const soundRef = useRef(null);
  const [sound, setSound] = useState(null); // the player, while it is on
  const toggleSound = () => {
    soundRef.current ||= createCampusSound();
    const player = soundRef.current;
    if (import.meta.env.DEV) window.__sound = player;
    if (sound) {
      player.stop();
      setSound(null);
      return;
    }
    setSound(player);
    player.start().catch(() => setSound(null));
  };
  useEffect(
    () => () => {
      soundRef.current?.dispose();
      soundRef.current = null;
    },
    []
  );
  const [birdSpot, setBirdSpot] = useState(null);
  const handleStageLive = useCallback(() => setStageState('live'), []);
  const changeTour = useCallback((next) => {
    tourRef.current = next;
    setTour(next);
  }, []);
  const closeTour = useCallback(() => {
    tourTimers.current.forEach(clearTimeout);
    tourTimers.current = [];
    tourSwapRef.current = null;
    stageRef.current?.endTour();
    changeTour(null);
    lenisRef.current?.start();
  }, [changeTour]);
  // The wings are open (or the flight is skipped, or its film does not come): the title screen of
  // the department falls over the sparrow, and the page changes behind it
  const landTour = useCallback(() => {
    const now = tourRef.current;
    if (!now || now.phase !== 'fly') return;
    const swap = tourSwapRef.current;
    if (now.back) {
      swap?.();
      closeTour();
      return;
    }
    changeTour({ ...now, phase: 'there' });
    now.plain(closeTour);
  }, [changeTour, closeTour]);
  // Home again: the department page stays until the film of the way back can be seen
  const handleTourGo = useCallback(() => {
    const now = tourRef.current;
    if (now?.phase !== 'wait') return;
    changeTour({ ...now, phase: 'fly' });
    tourTimers.current.push(
      setTimeout(() => {
        tourSwapRef.current?.();
        tourSwapRef.current = null;
      }, 420)
    );
  }, [changeTour]);
  // The film does not come: the title screen at once
  const handleTourLost = useCallback(() => {
    const now = tourRef.current;
    if (now?.phase === 'wait') {
      closeTour();
      now.plain();
    } else landTour();
  }, [closeTour, landTour]);
  const startTour = useCallback(
    (id, back, swap, plain) => {
      if (tourRef.current || !stageRef.current?.canTour(id)) return false;
      loadDepartmentPage().catch(() => {});
      const logo = departments.find((d) => d.id === id)?.logo;
      if (logo) new Image().src = logo;
      lenisRef.current?.stop();
      // Down the page or on another page the picture has to fade in first
      if (back) tourRef.current = { id, back, soft: true, phase: 'wait', plain };
      else changeTour({ id, back, soft: window.scrollY > window.innerHeight * 0.4, phase: 'fly', plain });
      tourSwapRef.current = swap;
      stageRef.current.tour(id, back);
      return true;
    },
    [changeTour, departments]
  );
  const handleStageFail = useCallback(() => setBirdSpot(null), []);
  // Pointing at a department already loads the flight there
  const warmTimer = useRef(0);
  const handleWarm = useCallback(
    (event) => {
      clearTimeout(warmTimer.current);
      const id = event.target.closest?.('[data-flight]')?.dataset.flight;
      if (!id) return;
      const load = () => (id === 'home' ? activeBranchId && stageRef.current?.warmTour(activeBranchId, true) : !activeBranchId && stageRef.current?.warmTour(id));
      // Not everything the mouse passes over, nor what a finger touches to scroll (pointercancel)
      warmTimer.current = setTimeout(load, event.pointerType === 'touch' ? 130 : 90);
    },
    [activeBranchId]
  );
  // The film again, from the clouds
  const handleReplayIntro = useCallback(() => {
    if (lenisRef.current) lenisRef.current.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo(0, 0);
    setStageState('loading');
    setIntroDone(false);
    setShowIntro(true);
    stageRef.current?.replay();
  }, []);
  const handleSkipIntro = useCallback(() => {
    stageRef.current?.skip();
    handleIntroDone();
  }, [handleIntroDone]);

  useEffect(() => {
    function onScroll() {
      setShowBackToTop(window.scrollY > 720);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!showIntro) return undefined;
    const html = document.documentElement;
    const prevOverflow = document.body.style.overflow;
    html.classList.add('intro-open');
    document.body.style.overflow = 'hidden';
    lenisRef.current?.stop();
    return () => {
      html.classList.remove('intro-open');
      document.body.style.overflow = prevOverflow;
      lenisRef.current?.start();
    };
  }, [showIntro]);

  useEffect(() => {
    function onRouteChange() {
      if (tourRef.current?.phase === 'wait' || (tourRef.current?.phase === 'fly' && !tourRef.current.back)) closeTour(); // the browser's own back or forward button
      const sysAdmin = isSysAdminRoute();
      setIsSysAdmin(sysAdmin);
      const branchId = sysAdmin ? null : getDeptIdFromHash(departments);
      setActiveBranchId(branchId);
      if (branchId || sysAdmin) {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    }
    window.addEventListener('hashchange', onRouteChange);
    window.addEventListener('popstate', onRouteChange);
    return () => {
      window.removeEventListener('hashchange', onRouteChange);
      window.removeEventListener('popstate', onRouteChange);
    };
  }, [departments, closeTour]);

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

  const tourOn = Boolean(tour?.back);
  useGSAP(
    () => {
      if (activeBranchId || !introDone || !siteVisible || tourOn) return;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // One short fade and rise for the main content on load.
        gsap.from('.hero-stagger', {
          y: 12,
          opacity: 0,
          duration: 0.45,
          stagger: 0.05,
          ease: 'power3.out',
          clearProps: 'transform',
        });

        gsap.from('.holo-stage', {
          y: 12,
          opacity: 0,
          duration: 0.5,
          delay: 0.1,
          ease: 'power3.out',
          clearProps: 'transform',
        });

        // Gentle rise and fade as each block scrolls into view.
        const revealBlocks = [
          '.stats-band__grid',
          '.experiences-grid',
          '.section-header',
          '.directory-controls',
          '.dept-grid',
          '.day-switcher',
          '.timeline-filter-header',
          '.timeline-rail',
          '.steps-row',
          '.rules-grid',
          '.rules-note',
          '.gallery-empty',
          '.gallery-grid',
          '.sponsors-grid',
          '.become-sponsor-banner',
          '.about-legacy',
          '.faq-column',
          '.council-grid',
        ];
        revealBlocks.forEach((selector) => {
          gsap.utils.toArray(selector).forEach((el) => {
            gsap.from(el, {
              y: 24,
              opacity: 0,
              duration: 0.65,
              ease: 'power3.out',
              scrollTrigger: { trigger: el, start: 'top 88%', once: true },
              clearProps: 'transform,opacity',
            });
          });
        });
      });
    },
    { scope: rootRef, dependencies: [activeBranchId, introDone, siteVisible, tourOn], revertOnUpdate: true }
  );

  const runPageCut = useCallback((options) => {
    const overlay = transitionRef.current;
    if (!overlay) {
      options.onCovered?.();
      return true;
    }
    lenisRef.current?.stop();
    return overlay.play({
      ...options,
      onComplete: () => {
        lenisRef.current?.start();
        options.onComplete?.();
      },
    });
  }, []);

  const openBranchPage = useCallback(
    (deptId) => {
      const dept = departments.find((item) => item.id === deptId);
      if (!dept || tourRef.current) return; // one flight at a time
      if (deptId === activeBranchId) {
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }

      const showBranch = () => {
        setActiveBranchId(deptId);
        window.location.hash = `#/fest/${deptId}`;
        window.scrollTo({ top: 0, behavior: 'auto' });
        lenisRef.current?.scrollTo(0, { immediate: true, force: true });
      };
      const cut = (after) => {
        const covered = () => {
          showBranch();
          after?.();
        };
        const falls = runPageCut({
          kicker: `Department of ${dept.deptCode}`,
          title: dept.festName,
          meta: `${dept.deptCode} · ${dept.events.length} competitions · ${dept.totalPrize} prize pool`,
          watermark: dept.deptCode,
          accent: dept.accent,
          onCovered: covered,
        });
        if (!falls && after) covered(); // still busy with the last one: a flight must not end nowhere
      };
      // The sparrow flies there first, if it can
      if (!activeBranchId && startTour(deptId, false, null, cut)) return;
      cut();
    },
    [activeBranchId, runPageCut, departments, startTour]
  );

  const navigateHomeSection = useCallback(
    (sectionId) => {
      const targetId = sectionId || 'top';
      const wasInBranch = Boolean(activeBranchId);

      const revealHome = () => {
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
      };

      const showHome = () => {
        revealHome();
        window.scrollTo(0, 0);
        lenisRef.current?.scrollTo(0, { immediate: true, force: true });
      };
      if (!wasInBranch) {
        revealHome();
        return;
      }
      const cutHome = () => {
        const card = { ...(sectionCards[targetId] || sectionCards.top) };
        if (targetId === 'top' || targetId === 'schedule') {
          card.meta = meta.dates;
        }
        runPageCut({
          ...card,
          accent: '#22d3ee',
          onCovered: revealHome,
        });
      };
      if (tourRef.current) return; // one flight at a time
      if (targetId !== 'top' || !startTour(activeBranchId, true, showHome, cutHome)) cutHome();
    },
    [activeBranchId, runPageCut, meta.dates, sectionCards, startTour]
  );

  const activeBranchDept = useMemo(
    () => departments.find((d) => d.id === activeBranchId) || null,
    [activeBranchId, departments]
  );

  const filteredDepartments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return departments;
    return departments.filter(
      (dept) =>
        dept.festName.toLowerCase().includes(query) ||
        dept.deptCode.toLowerCase().includes(query) ||
        dept.deptName.toLowerCase().includes(query) ||
        dept.events.some((ev) => ev.title.toLowerCase().includes(query))
    );
  }, [searchQuery, departments]);

  function handleToggleSaveEvent(eventItem) {
    setSavedEvents((prev) => {
      const exists = prev.some((item) => item.key === eventItem.key);
      if (exists) {
        return prev.filter((item) => item.key !== eventItem.key);
      }
      return [...prev, eventItem];
    });
  }

  if (isSysAdmin) {
    return (
      <Suspense
        fallback={
          <div className="branch-loading" role="status">
            Loading Sys Admin…
          </div>
        }
      >
        <SysAdminPage
          onExit={() => {
            if (/^\/sys-admin\/?$/i.test(window.location.pathname)) {
              window.history.replaceState(null, '', '/');
            }
            window.location.hash = '#/';
            setIsSysAdmin(false);
          }}
        />
      </Suspense>
    );
  }

  if (remoteReady && siteControl?.killSwitch) {
    return <KillScreen control={siteControl} />;
  }

  // The intro starts at once and hides the wait for the live Supabase settings.
  // Everyone else gets a blank moment, so a kill switch never flashes the site.
  const playIntro = showIntro && !siteControl?.killSwitch;
  if (!remoteReady && !playIntro) {
    return <div className="site-gate" aria-busy="true" />;
  }

  const onHome = !activeBranchDept;

  return (
    <div ref={rootRef} className={onHome ? 'has-stage' : undefined} onPointerOver={handleWarm} onPointerCancel={() => clearTimeout(warmTimer.current)} onFocus={handleWarm}>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      {playIntro && (
        <IntroCurtain
          rolling={stageState === 'live'}
          soundOn={Boolean(sound)}
          onToggleSound={toggleSound}
          onSkip={handleSkipIntro}
        />
      )}
      <div
        className={`campus-stage${playIntro ? ' is-film' : ''}${stageState === 'live' ? ' is-live' : ''}${tour ? ' is-tour' : ''}${tour?.soft ? ' is-soft' : ''}`}
        hidden={!onHome && !tour}
      >
        <CampusStage
          ref={stageRef}
          film={playIntro}
          theme={resolvedTheme}
          active={onHome}
          onLive={handleStageLive}
          onFilmEnd={handleIntroDone}
          onFail={handleStageFail}
          onTourGo={handleTourGo}
          onTour={landTour}
          onTourLost={handleTourLost}
          onSpot={setBirdSpot}
          sound={sound}
        />
      </div>
      {tour && <TourOverlay tour={tour} dept={departments.find((d) => d.id === tour.id)} onSkip={landTour} />}
      <MouseEffects resolvedTheme={resolvedTheme} />
      {siteVisible && (
      <div className={`page-shell${playIntro ? ' is-waiting' : ''}`} inert={playIntro || tour ? true : undefined}>
      <Header
        savedCount={savedEvents.length}
        onOpenItinerary={() => setPlannerOpen(true)}
        onNavigateHomeSection={navigateHomeSection}
        themeMode={themeMode}
        onChangeTheme={setThemeMode}
        soundOn={Boolean(sound)}
        onToggleSound={toggleSound}
      />

      {activeBranchDept ? (
        <Suspense
          fallback={
            <div className="branch-loading" role="status">
              Loading fest page…
            </div>
          }
        >
          <DepartmentPage
            key={activeBranchDept.id}
            dept={activeBranchDept}
            onBackHome={() => navigateHomeSection('top')}
            savedEvents={savedEvents}
            onToggleSaveEvent={handleToggleSaveEvent}
          />
        </Suspense>
      ) : (
        <main id="main-content" tabIndex={-1}>
          {/* Hero */}
          <section className="hero">
            <div className="container hero__grid">
              <div className="hero__content">
                <h1 className={`hero__title hero-stagger${introDone ? ' is-lit' : ''}`}>{meta.name}</h1>
                <p className="hero__serif-sub hero-stagger">
                  {meta.tagline} ({meta.motto})
                </p>
                <p className="hero__desc hero-stagger">
                  Organized by the <strong>{meta.organizer}</strong> of{' '}
                  <strong>{meta.institution}</strong>. All{' '}
                  {departments.length} engineering departments organize their
                  respective departmental fests under one Silver Jubilee
                  national symposium.
                </p>

                <div className="hero__cta-group hero-stagger">
                  <a href="#departments" className="btn btn--neon btn--lg">
                    <span>Explore {departments.length} departments</span>
                    <ArrowRight size={17} />
                  </a>
                  <a href="#schedule" className="btn btn--outline btn--lg">
                    <Calendar size={17} />
                    <span>View {scheduleDays.length}-day schedule</span>
                  </a>
                </div>

                {/* Inauguration Countdown & Remember Dates */}
                <div
                  className="countdown-panel hero-stagger"
                  aria-label="Countdown to Inauguration Ceremony"
                >
                  <div className="countdown-header">
                    <span>
                      Inauguration Ceremony — {meta.inaugurationLabel}
                    </span>
                    <span className="countdown-dates-pill">{meta.dates}</span>
                  </div>

                  <CountdownBar targetIso={meta.targetIso} />

                  <div className="remember-actions">
                    <a
                      href={calendarUrl}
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

              {/* Across from the clock, on the right */}
              {stageState === 'live' && !stillOnly && (
                <button type="button" className="replay-intro" onClick={handleReplayIntro} aria-label="Replay the intro">
                  <span className="replay-intro__icon" aria-hidden="true">
                    <RotateCcw size={18} strokeWidth={2.4} />
                  </span>
                  <span>Intro</span>
                </button>
              )}

              {/* This side belongs to the bird; the crest moves to the About section */}
              {!onHome && <HologramCrest resolvedTheme={resolvedTheme} />}
            </div>
            {/* The sparrow itself is part of the picture; this lies over it */}
            {stageState === 'live' && !stillOnly && birdSpot && (
              <button
                type="button"
                className="tap-bird"
                style={{ left: birdSpot.x, top: birdSpot.y, width: Math.max(60, birdSpot.size * 1.5) }}
                onClick={() => stageRef.current?.greet()}
                aria-label="Say hello to the sparrow"
              />
            )}
          </section>

          <StatsBand />

          {/* Campus Experiences Strip */}
          <section className="experiences-strip">
            <div className="container experiences-grid">
              {experiences.map((exp) => (
                <TiltedCard
                  key={exp.id}
                  className="experience-card"
                  style={{ '--exp-accent': exp.accent }}
                >
                  <div className="experience-card__meta">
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
                    {departments.length} department fests
                  </span>
                  <h2 className="section-header__title">
                    Departmental fests
                  </h2>
                  <p className="section-header__sub">
                    {departments.length} engineering departments bring their
                    flagship technical competitions and exhibitions to{' '}
                    {meta.name}. Open any fest to see its full lineup.
                  </p>
                </div>
              </div>

              {/* Search Bar */}
              <div className="directory-controls">
                <div className="search-box">
                  <Search size={16} />
                  <input
                    type="search"
                    placeholder="Search fests"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    aria-label="Search department fests"
                  />
                </div>
                <span className="search-count">
                  Showing {filteredDepartments.length} of{' '}
                  {departments.length} department fests
                </span>
              </div>
              {filteredDepartments.length === 0 && (
                <p className="search-empty" role="status">
                  No fest matches "{searchQuery.trim()}". Try a department such as CSE or a fest name.
                </p>
              )}

              {/* 3D Department Wing Grid — Tapping any branch opens its dedicated page */}
              <div className="dept-grid">
                {filteredDepartments.map((dept) => (
                  <TiltedCard
                    key={dept.id}
                    className="dept-cell"
                    style={{
                      '--dept-accent': dept.accent,
                      '--dept-ink': dept.accentInk || '#050814',
                    }}
                    onClick={() => openBranchPage(dept.id)}
                  >
                    <div className="dept-cell__inner" data-flight={dept.id}>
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

                    <div className="dept-cell__flagship" data-flight={dept.id}>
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

          <AboutFaqSection crest={onHome ? <HologramCrest resolvedTheme={resolvedTheme} wide /> : null} />
        </main>
      )}

      <Footer />

      <button
        type="button"
        className={`back-to-top${showBackToTop && introDone ? ' is-visible' : ''}`}
        onClick={handleBackToTop}
        aria-label="Back to top"
        tabIndex={showBackToTop && introDone ? 0 : -1}
      >
        <ArrowUp size={18} aria-hidden="true" />
      </button>
      </div>
      )}

      <PageTransition ref={transitionRef} />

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
