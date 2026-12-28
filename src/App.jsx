import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useContent } from './content/ContentContext';
import { eventsAndPrizes } from './data/eventTimes';
import useHomeReveal from './hooks/useHomeReveal';
import useSavedEvents from './hooks/useSavedEvents';
import useSiteOff, { opensAtOf } from './hooks/useSiteOff';
import useSiteSound from './hooks/useSiteSound';
import useSmoothScroll from './hooks/useSmoothScroll';
import useSparrowTour from './hooks/useSparrowTour';
import useTheme from './hooks/useTheme';
import useViewCount from './hooks/useViewCount';
import { loadDepartmentPage } from './lib/loadDepartmentPage';
import { getDeptIdFromHash, getSidePage, isSysAdminRoute } from './lib/routes';
import AboutSection from './components/home/AboutSection';
import DepartmentDirectory from './components/home/DepartmentDirectory';
import Hero from './components/home/Hero';
import HologramCrest from './components/home/HologramCrest';
import RulesSection from './components/home/RulesSection';
import StatsBand from './components/home/StatsBand';
import TimelineSection from './components/home/TimelineSection';
import CampusStage from './components/intro/CampusStage';
import IntroCurtain from './components/intro/IntroCurtain';
import PageTransition from './components/intro/PageTransition';
import TourOverlay from './components/intro/TourOverlay';
import BackToTop from './components/layout/BackToTop';
import Footer from './components/layout/Footer';
import Header from './components/layout/Header';
import MouseEffects from './components/layout/MouseEffects';
import KillScreen from './components/pages/KillScreen';

const DepartmentPage = lazy(loadDepartmentPage);
if (/^#\/fest\//i.test(window.location.hash)) loadDepartmentPage().catch(() => {}); // beside the live settings, not after them
const FaqPage = lazy(() => import('./components/pages/FaqPage'));
const GalleryPage = lazy(() => import('./components/pages/GalleryPage'));
const CampusMapPage = lazy(() => import('./components/pages/CampusMapPage'));
const PlannerPage = lazy(() => import('./components/pages/PlannerPage'));
const SysAdminPage = lazy(() => import('./components/admin/SysAdminPage'));

const INTRO_SEEN_KEY = 'pragnotsav_2k27_intro_seen_v2';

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

export default function App() {
  const rootRef = useRef(null);
  const lenisRef = useRef(null);
  const transitionRef = useRef(null);
  const { content, remoteReady } = useContent();
  const { meta, departments, sectionCards, siteControl } = content;
  // The website itself is only on screen once live settings are known and the kill switch is off.
  const siteState = useSiteOff(siteControl);
  const siteVisible = remoteReady && siteState === 'on';
  const [isSysAdmin, setIsSysAdmin] = useState(isSysAdminRoute);
  const [activeBranchId, setActiveBranchId] = useState(() =>
    getDeptIdFromHash(departments)
  );
  const [sidePage, setSidePage] = useState(getSidePage);
  const activeBranchDept = departments.find((d) => d.id === activeBranchId) || null;
  const onHome = !activeBranchDept && !sidePage;
  const [showIntro, setShowIntro] = useState(shouldShowIntro);
  const [introDone, setIntroDone] = useState(() => !shouldShowIntro());
  // The campus behind the page: loading until the film plays or the picture is there, then live
  const [stageState, setStageState] = useState('loading');
  const stageRef = useRef(null);
  // With reduced motion the stage is a still picture, so there is no film to play
  const [stillOnly] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  // At the launch everybody who waited for it sees the intro, from its beginning
  const launching = remoteReady && siteState === 'off' && (opensAtOf(siteControl) > 0 || Boolean(siteControl.begin));
  useEffect(() => {
    if (!launching || stillOnly || !onHome || isSysAdmin) return;
    setStageState('loading');
    setIntroDone(false);
    setShowIntro(true);
  }, [launching, stillOnly, onHome, isSysAdmin]);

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

  const handleIntroDone = useCallback(() => {
    setShowIntro(false);
    setIntroDone(true);
    try {
      window.sessionStorage.setItem(INTRO_SEEN_KEY, 'true');
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const { themeMode, setThemeMode, resolvedTheme } = useTheme();
  const { savedEvents, toggleSavedEvent, removeSavedEvent, clearSavedEvents } = useSavedEvents();
  const siteOpen = siteVisible && !isSysAdmin;
  useViewCount(siteOpen);
  const { sound, toggleSound } = useSiteSound(siteOpen);
  const [birdSpot, setBirdSpot] = useState(null);
  const handleStageLive = useCallback(() => setStageState('live'), []);
  const { tour, tourRef, startTour, closeTour, landTour, warmTour, stopWarming, stageEvents } = useSparrowTour({
    stageRef,
    lenisRef,
    departments,
    activeBranchId,
    sidePage,
  });
  const handleStageFail = useCallback(() => setBirdSpot(null), []);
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
  }, [departments, tourRef, closeTour]);

  useSmoothScroll(lenisRef, showIntro);
  useHomeReveal(rootRef, onHome && introDone && siteVisible && !tour?.back);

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
    [activeBranchId, runPageCut, departments, tourRef, startTour]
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
  }, [sidePage, runPageCut, sectionCards, tourRef]);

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
    [activeBranchId, sidePage, runPageCut, meta.dates, sectionCards, tourRef, startTour]
  );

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

  if (remoteReady && siteState === 'off') {
    return <KillScreen name={siteControl?.title?.trim() || meta.name} targetIso={meta.targetIso} opensAt={opensAtOf(siteControl)} hideTime={siteControl?.hideTime} begin={siteControl?.begin} theme={resolvedTheme} />;
  }

  // The intro starts at once and hides the wait for the live Supabase settings.
  // Everyone else gets a blank moment, so a kill switch never flashes the site.
  const playIntro = showIntro && siteState === 'on';
  if (!siteVisible && !playIntro) {
    return <div className="site-gate" aria-busy="true" />;
  }

  return (
    <div ref={rootRef} className={onHome ? 'has-stage' : undefined} onPointerOver={warmTour} onPointerCancel={stopWarming} onFocus={warmTour}>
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
          ready={remoteReady}
          theme={resolvedTheme}
          active={onHome}
          onLive={handleStageLive}
          onFilmEnd={handleFilmEnd}
          onFail={handleStageFail}
          {...stageEvents}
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
            onToggleSaveEvent={toggleSavedEvent}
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
              onRemoveEvent={removeSavedEvent}
              onClearAll={clearSavedEvents}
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
            onToggleSaveEvent={toggleSavedEvent}
            onOpenBranchPage={openBranchPage}
          />

          <RulesSection onNavigateHomeSection={navigateHomeSection} />

          <AboutSection />
        </main>
      )}

      <Footer home={onHome} onOpenFaq={() => openSidePage('faq')} />

      <BackToTop ready={introDone} lenisRef={lenisRef} />
      </div>
      )}

      <PageTransition ref={transitionRef} />
    </div>
  );
}
