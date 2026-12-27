import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { ArrowUp } from 'lucide-react';
import { useContent } from './content/ContentContext';
import { RENAMED_EVENTS } from './data/departmentEvents';
import { eventsAndPrizes } from './data/eventTimes';
import { createCampusSound, whenSoundIsAllowed } from './campus/film/campusSound';
import { countView } from './lib/liveContent';
import AboutSection from './components/AboutSection';
import CampusStage from './components/CampusStage';
import Footer from './components/Footer';
import Header from './components/Header';
import IntroCurtain from './components/IntroCurtain';
import KillScreen from './components/KillScreen';
import MouseEffects from './components/MouseEffects';
import PageTransition from './components/PageTransition';
import RulesSection from './components/RulesSection';
import StatsBand from './components/StatsBand';
import TimelineSection from './components/TimelineSection';
import TourOverlay from './components/TourOverlay';
import DepartmentDirectory from './components/home/DepartmentDirectory';
import HologramCrest from './components/HologramCrest';
import Hero from './components/home/Hero';

const loadDepartmentPage = () => import('./components/DepartmentPage');
const DepartmentPage = lazy(loadDepartmentPage);
if (/^#\/fest\//i.test(window.location.hash)) loadDepartmentPage().catch(() => {}); // beside the live settings, not after them
const FaqPage = lazy(() => import('./components/FaqPage'));
const GalleryPage = lazy(() => import('./components/GalleryPage'));
const CampusMapPage = lazy(() => import('./components/CampusMapPage'));
const PlannerPage = lazy(() => import('./components/PlannerPage'));
const SysAdminPage = lazy(() => import('./components/admin/SysAdminPage'));

gsap.registerPlugin(ScrollTrigger, useGSAP);

function getDeptIdFromHash(departments) {
  const match = window.location.hash.match(/^#\/fest\/([a-z0-9-]+)$/i);
  if (!match) return null;
  const found = departments.find((d) => d.id === match[1].toLowerCase());
  return found ? found.id : null;
}

function isSysAdminRoute() {
  return (
    /^#\/sys-admin/i.test(window.location.hash) ||
    /^\/sys-admin\/?$/i.test(window.location.pathname)
  );
}

// The pages beside the home page and the departments: 'gallery', 'map', 'faq', 'planner', or null
const getSidePage = () => window.location.hash.match(/^#\/(gallery|map|faq|planner)\/?$/i)?.[1].toLowerCase() || null;

const INTRO_SEEN_KEY = 'pragnotsav_2k27_intro_seen_v2';
const SAVED_EVENTS_KEY = 'pragnotsav_2k27_saved_events';
const VIEW_KEY = 'pragnotsav_2k27_view_counted';
const SOUND_KEY = 'pragnotsav_2k27_sound'; // 'off' once the visitor turned it off, for this visit

function loadSavedEvents() {
  try {
    const raw = window.localStorage.getItem(SAVED_EVENTS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => typeof item?.key === 'string')
      .map((item) => {
        const title = RENAMED_EVENTS[item.key];
        return title ? { ...item, key: `${item.key.split('::')[0]}::${title}`, title } : item;
      });
  } catch {
    return [];
  }
}

function shouldShowIntro() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  // Do not cover a direct link to a department fest, the map, the FAQ or the planner, or the sys-admin area.
  if (isSysAdminRoute() || getSidePage() || /^#\/fest\//i.test(window.location.hash)) return false;
  try {
    return window.sessionStorage.getItem(INTRO_SEEN_KEY) !== 'true';
  } catch {
    return true;
  }
}

function getSystemTheme() {
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

export default function App() {
  const rootRef = useRef(null);
  const lenisRef = useRef(null);
  const transitionRef = useRef(null);
  const { content, remoteReady } = useContent();
  const { meta, departments, sectionCards, siteControl } = content;
  // The website itself is only on screen once live settings are known and the kill switch is off.
  const siteVisible = remoteReady && !siteControl?.killSwitch;
  // Always the light or dark of the device; a choice in the menu lasts for this visit
  const [themeMode, setThemeMode] = useState('system');
  const [systemTheme, setSystemTheme] = useState(getSystemTheme);
  const resolvedTheme = themeMode === 'system' ? systemTheme : themeMode;
  const [isSysAdmin, setIsSysAdmin] = useState(isSysAdminRoute);
  const [activeBranchId, setActiveBranchId] = useState(() =>
    getDeptIdFromHash(departments)
  );
  const [sidePage, setSidePage] = useState(getSidePage);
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
    document.title = `${meta.name} | ANITS Techno-Cultural Fest`;
  }, [meta.name]);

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

  // Music, wings, bell and chirps: on, unless the visitor turns them off
  const soundRef = useRef(null);
  const [sound, setSound] = useState(null); // the player, while it is on
  const turnSoundOn = useCallback(() => {
    soundRef.current ||= createCampusSound();
    const player = soundRef.current;
    if (import.meta.env.DEV) window.__sound = player;
    setSound(player);
    player.start().catch(() => setSound(null));
  }, []);
  const turnSoundOff = useCallback(() => {
    soundRef.current?.stop();
    setSound(null);
  }, []);
  const toggleSound = () => {
    if (sound) turnSoundOff();
    else turnSoundOn();
    try {
      window.sessionStorage.setItem(SOUND_KEY, sound ? 'off' : 'on');
    } catch {
      // Ignore storage restrictions
    }
  };
  const siteOpen = siteVisible && !isSysAdmin;
  // One view for each tab the website is opened in, on the real website only
  useEffect(() => {
    if (!siteOpen || !import.meta.env.PROD) return;
    try {
      if (window.sessionStorage.getItem(VIEW_KEY)) return;
      window.sessionStorage.setItem(VIEW_KEY, 'yes');
    } catch {
      return; // without it every reload would count
    }
    countView();
  }, [siteOpen]);
  useEffect(() => {
    if (!siteOpen) return undefined;
    let wanted = !navigator.connection?.saveData;
    try {
      wanted &&= window.sessionStorage.getItem(SOUND_KEY) !== 'off';
    } catch {
      // Ignore storage restrictions
    }
    if (!wanted) return turnSoundOff;
    const stopWaiting = whenSoundIsAllowed(turnSoundOn);
    return () => {
      stopWaiting();
      turnSoundOff();
    };
  }, [siteOpen, turnSoundOn, turnSoundOff]);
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
  // The wings are open, or it is back beside the lamp (or the flight is skipped, or its film does
  // not come): the title screen falls over the sparrow, and the page changes behind it
  const landTour = useCallback(() => {
    const now = tourRef.current;
    if (!now || now.phase !== 'fly') return;
    if (now.back) {
      tourSwapRef.current?.();
      tourSwapRef.current = null;
    }
    changeTour({ ...now, phase: 'there' });
    now.plain(closeTour);
  }, [changeTour, closeTour]);
  // The colours are out: its logo comes up under the bird
  const handleTourLogo = useCallback(() => {
    const now = tourRef.current;
    if (now?.phase === 'fly') changeTour({ ...now, logo: true });
  }, [changeTour]);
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
      else changeTour({ id, back, soft: sidePage || window.scrollY > window.innerHeight * 0.4, phase: 'fly', plain });
      tourSwapRef.current = swap;
      stageRef.current.tour(id, back);
      return true;
    },
    [changeTour, departments, sidePage]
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
      setSidePage(getSidePage());
      if (branchId || sysAdmin || getSidePage()) {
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
      if (activeBranchId || sidePage || !introDone || !siteVisible || tourOn) return;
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
          '.section-header',
          '.directory-controls',
          '.dept-grid',
          '.day-switcher',
          '.timeline-filter-header',
          '.timeline-rail',
          '.steps-row',
          '.rules-grid',
          '.ragging-card',
          '.rules-note',
          '.about-grid',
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
    { scope: rootRef, dependencies: [activeBranchId, sidePage, introDone, siteVisible, tourOn], revertOnUpdate: true }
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

  // After the intro the title screen of the fest falls, and lifts from the home page: when the
  // sparrow has landed beside the lamp, when the intro is skipped, and when its film does not come
  const fallTitle = useCallback(
    (onCovered) => runPageCut({ ...sectionCards.top, meta: meta.dates, accent: '#22d3ee', onCovered }),
    [runPageCut, sectionCards, meta.dates]
  );
  const handleFilmEnd = useCallback(() => {
    if (!fallTitle(handleIntroDone)) handleIntroDone();
  }, [fallTitle, handleIntroDone]);
  // The film goes on until it is covered
  const handleSkipIntro = useCallback(() => {
    fallTitle(() => {
      stageRef.current?.skip();
      handleIntroDone();
    });
  }, [fallTitle, handleIntroDone]);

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
        setSidePage(null);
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
          meta: `${dept.deptCode} · ${eventsAndPrizes(dept)}`,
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

  const openSidePage = useCallback((page) => {
    if (tourRef.current) return;
    const toTop = () => {
      window.scrollTo(0, 0);
      lenisRef.current?.scrollTo(0, { immediate: true, force: true });
    };
    if (sidePage === page) {
      toTop();
      return;
    }
    runPageCut({
      ...sectionCards[page],
      accent: '#fbbf24',
      onCovered: () => {
        setActiveBranchId(null);
        setSidePage(page);
        window.location.hash = `#/${page}`;
        toTop();
      },
    });
  }, [sidePage, runPageCut, sectionCards]);

  const navigateHomeSection = useCallback(
    (sectionId) => {
      const targetId = sectionId || 'top';
      const wasInBranch = Boolean(activeBranchId) || sidePage; // not on the home page

      const revealHome = () => {
        setActiveBranchId(null);
        setSidePage(null);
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
      const cutHome = (after) => {
        const card = { ...(sectionCards[targetId] || sectionCards.top) };
        if (targetId === 'top' || targetId === 'schedule') {
          card.meta = meta.dates;
        }
        const covered = () => {
          revealHome();
          after?.();
        };
        const falls = runPageCut({
          ...card,
          accent: '#22d3ee',
          onCovered: covered,
        });
        if (!falls && after) covered();
      };
      if (tourRef.current) return; // one flight at a time
      if (targetId !== 'top' || !activeBranchId || !startTour(activeBranchId, true, showHome, cutHome)) cutHome();
    },
    [activeBranchId, sidePage, runPageCut, meta.dates, sectionCards, startTour]
  );

  const activeBranchDept = useMemo(
    () => departments.find((d) => d.id === activeBranchId) || null,
    [activeBranchId, departments]
  );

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
    return <KillScreen targetIso={meta.targetIso} />;
  }

  // The intro starts at once and hides the wait for the live Supabase settings.
  // Everyone else gets a blank moment, so a kill switch never flashes the site.
  const playIntro = showIntro && !siteControl?.killSwitch;
  if (!remoteReady && !playIntro) {
    return <div className="site-gate" aria-busy="true" />;
  }

  const onHome = !activeBranchDept && !sidePage;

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
          onFilmEnd={handleFilmEnd}
          onFail={handleStageFail}
          onTourGo={handleTourGo}
          onTourLogo={handleTourLogo}
          onTour={landTour}
          onTourLost={handleTourLost}
          onSpot={setBirdSpot}
          sound={sound}
        />
      </div>
      {tour && <TourOverlay tour={tour} dept={departments.find((d) => d.id === tour.id)} soundOn={Boolean(sound)} onToggleSound={toggleSound} onSkip={landTour} />}
      <MouseEffects resolvedTheme={resolvedTheme} />
      {siteVisible && (
      <div className={`page-shell${playIntro ? ' is-waiting' : ''}`} inert={playIntro || tour ? true : undefined}>
      <Header
        savedCount={savedEvents.length}
        onNavigateHomeSection={navigateHomeSection}
        onOpenPage={openSidePage}
        onBack={onHome ? null : () => navigateHomeSection('top')}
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
            savedEvents={savedEvents}
            onToggleSaveEvent={handleToggleSaveEvent}
          />
        </Suspense>
      ) : sidePage ? (
        <Suspense
          fallback={
            <div className="branch-loading" role="status">
              Loading…
            </div>
          }
        >
          {sidePage === 'map' ? (
            <CampusMapPage onOpenBranchPage={openBranchPage} />
          ) : sidePage === 'gallery' ? (
            <GalleryPage />
          ) : sidePage === 'planner' ? (
            <PlannerPage
              savedEvents={savedEvents}
              onRemoveEvent={(key) => setSavedEvents((prev) => prev.filter((item) => item.key !== key))}
              onClearAll={() => setSavedEvents([])}
              onOpenBranchPage={openBranchPage}
              onOpenSchedule={() => navigateHomeSection('schedule')}
            />
          ) : (
            <FaqPage />
          )}
        </Suspense>
      ) : (
        <main id="main-content" tabIndex={-1}>
          <Hero
            introDone={introDone}
            living={stageState === 'live' && !stillOnly}
            birdSpot={birdSpot}
            onReplayIntro={handleReplayIntro}
            onGreetBird={() => stageRef.current?.greet()}
          />

          <StatsBand />

          {/* The slide board of every emblem, under the numbers */}
          <div className="emblem-band">
            <div className="container">
              <HologramCrest resolvedTheme={resolvedTheme} />
            </div>
          </div>

          <DepartmentDirectory onOpenBranchPage={openBranchPage} />

          <TimelineSection
            savedEvents={savedEvents}
            onToggleSaveEvent={handleToggleSaveEvent}
            onOpenBranchPage={openBranchPage}
          />

          <RulesSection onNavigateHomeSection={navigateHomeSection} />

          <AboutSection />
        </main>
      )}

      <Footer home={!activeBranchId && !sidePage} onOpenFaq={() => openSidePage('faq')} />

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
    </div>
  );
}
