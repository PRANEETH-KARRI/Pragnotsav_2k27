import { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import wideMoments from '../../data/film/wide.json';
import tallMoments from '../../data/film/tall.json';
import wideFlights from '../../data/film/flights-wide.json';
import tallFlights from '../../data/film/flights-tall.json';
import { callTimes, loadFilm } from '../../campus/film/filmPlayer';
import { filmFile, filmUrl, prefersReduced, savesData, shapeOf } from '../../lib/films';

/*
 * The campus behind everything. The intro film is a video, recorded from our own 3D
 * (npm run film), so it starts at once and runs smoothly on any phone. Its last picture
 * is the home page. After it the 3D gets ready below and then takes over, with the bird
 * living beside the deepam of the idol. The flights to the departments are films too.
 *
 * A device that cannot show the 3D, or not fast enough, keeps the picture.
 */
const MIN_OPENING_MS = 1700; // the crest is on screen at least this long
const HOME_FRAME_MS = 1000 / 31; // the backdrop does not need more than 30 fps
const FILM_WAIT_MS = 9000; // a film that has not started by then is left out
const SLIDE_MS = 2400; // the title screen, see PageTransition
const FLIGHT_WAIT_MS = 3500; // the home page stands there meanwhile
const BACK_WAIT_MS = 1800; // the department page does
const LOGO_AT = -0.35; // seconds from the moment the colours are out: the logo of the department
const TITLE_AT = 1.05; // and its title screen
const TOO_SLOW_MS = 95; // a home page at under 10 pictures a second is no good: keep the still picture

const MOMENTS = { wide: wideMoments, tall: tallMoments };
const FLIGHTS = { wide: wideFlights, tall: tallFlights };
const flightOf = (id, back) => (back ? 'back' : id);
const pictureOnly = () => savesData() || (navigator.deviceMemory || 8) <= 2;

// While loading: the next frame, or a moment later when the tab is not being drawn.
// Browsers slow timers to one a second in a hidden tab, but not messages.
const nextFrame = () =>
  new Promise((resolve) => {
    const until = performance.now() + 60;
    const { port1, port2 } = new MessageChannel();
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      port1.close();
      resolve();
    };
    port1.onmessage = () => {
      if (performance.now() >= until) finish();
      else if (!done) port2.postMessage(0);
    };
    port2.postMessage(0);
    requestAnimationFrame(finish);
  });

// Open the site with ?check at the end of the address to read how a device copes with the 3D
const checking = () => new URLSearchParams(window.location.search).has('check');

export default function CampusStage({ film, ready, theme, active, onLive, onFilmEnd, onFail, onTourGo, onTourLogo, onTour, onTourLost, onSpot, sound, ref }) {
  const hostRef = useRef(null);
  const filmHostRef = useRef(null);
  const flightHostRef = useRef(null);
  const engineRef = useRef(null);
  // Always read the latest props from inside the long-lived loop
  const live = useRef({});
  live.current = { ready, theme, active, onLive, onFilmEnd, onFail, onTourGo, onTourLogo, onTour, onTourLost, onSpot, sound };
  const filmRef = useRef(film);
  const [report, setReport] = useState(null);

  useImperativeHandle(
    ref,
    () => ({
      skip: () => engineRef.current?.skip(),
      replay: () => engineRef.current?.replay(),
      // Is there a flight to this department now? tour() starts it. onTourGo() tells when it can
      // be seen, onTourLogo() when the colours are out, onTour() when the title may fall, onTourLost() that the film does not come.
      canTour: (id) => Boolean(engineRef.current?.canTour(id)),
      // Somebody is about to choose it: load it
      warmTour: (id, back) => engineRef.current?.warmTour(id, back),
      tour: (id, back) => engineRef.current?.tour(id, back),
      endTour: () => engineRef.current?.endTour(),
      // Somebody tapped the bird
      greet: () => engineRef.current?.greet(),
    }),
    []
  );

  useEffect(() => {
    const host = hostRef.current;
    const still = prefersReduced();
    const canvas = document.createElement('canvas');
    canvas.className = 'campus-stage__canvas';
    canvas.setAttribute('aria-hidden', 'true');
    host.appendChild(canvas);

    let clock = 0; // seconds of the home page
    let filming = false;
    let scene = null; // set once the 3D is ready to be seen
    let gone = false;
    let flat = false; // no 3D here, the picture stays
    let raf = 0;
    let freeWay = () => {};
    const filmRolls = new Promise((resolve) => (freeWay = resolve));
    let shownTheme = live.current.theme;
    let onScreen = true;
    let touring = null; // { film, back, seen }
    let warm = null; // the flight that is loaded, { src, film }
    let scrolledAt = 0;
    let quietTill = 0; // the title screen falls and lifts: nothing else may hold up the page
    let waking = 0;
    const onScroll = () => {
      scrolledAt = performance.now();
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    const size = () => ({ width: host.clientWidth || window.innerWidth, height: host.clientHeight || window.innerHeight });

    // What a device made of it, for the ?check panel
    const seen = checking() ? { start: 0, video: null, home: [], wait: 0 } : null;
    let fitted = null;
    const tell = () => {
      if (!seen) return;
      const rate = (list) => (list.length > 5 ? `${Math.round(list.length / list.reduce((a, b) => a + b, 0))} pictures a second, longest wait ${Math.round(Math.max(...list) * 1000)} ms` : 'not shown');
      const { width, height } = size();
      setReport([
        ['Film starts after', seen.start ? `${(seen.start / 1000).toFixed(1)} s` : 'not shown'],
        ['Film', seen.video ? `${seen.video.droppedVideoFrames} of ${seen.video.totalVideoFrames} pictures left out` : 'not shown'],
        ['Living 3D after', `${(seen.wait / 1000).toFixed(1)} s`],
        ['Home page', rate(seen.home)],
        ['Lighter version', fitted?.light ? 'yes' : 'no'],
        ['Sharpness', fitted ? Object.entries(scene?.explore.ratios || fitted.ratios).map(([k, v]) => `${k} ${v.toFixed(2)}`).join(', ') : 'none'],
        ['Screen', `${width} x ${height}, ${window.devicePixelRatio}x`],
        ['Device', `${navigator.hardwareConcurrency || '?'} cores, ${navigator.deviceMemory || '?'} GB`],
      ]);
    };

    // The still picture of the home page, and the film over it. They lie on the canvas until the 3D is there.
    const filmHost = filmHostRef.current;
    const paper = new Image();
    paper.className = 'campus-stage__film';
    paper.alt = '';
    let shape = '';
    const hang = () => {
      const { width, height } = size();
      const src = filmFile(`${(shape = shapeOf(width, height))}-${live.current.theme}.webp`);
      if (!paper.src.endsWith(src)) paper.src = src;
    };
    hang();
    filmHost.append(paper);
    let intro = null;
    let begin = null;

    // From the picture to the living 3D: the same view, so it only wakes up
    const show3d = () => {
      if (!scene || filming || gone) return;
      filmHost.classList.add('is-over');
    };
    const endFilm = () => {
      if (!filming) return;
      filming = false;
      filmRef.current = false;
      freeWay();
      const { film } = intro;
      const done = film.ended || film.currentTime > film.duration - 0.1;
      intro.stop(done ? 1500 : 0); // the still below shows the same as its last picture
      intro = null;
      if (!still) quietTill = performance.now() + SLIDE_MS;
      live.current.onFilmEnd?.();
      clearTimeout(waking);
      waking = setTimeout(show3d, Math.max(0, quietTill - performance.now()));
    };

    const startFilm = () => {
      filming = true;
      filmHost.classList.remove('is-over');
      hang();
      intro = loadFilm(filmHost, filmUrl(`${shape}-${live.current.theme}`));
      const { film, go } = intro;
      const { bell, flaps } = MOMENTS[shape];
      const asked = performance.now();
      // Not before it is known that the website is on: until its launch nobody sees the bird
      begin = () => {
        begin = null;
        go({
          hold: MIN_OPENING_MS - (performance.now() - asked),
          wait: FILM_WAIT_MS,
          bell,
          flaps,
          calls: callTimes(flaps),
          sound: () => live.current.sound,
          marks: seen ? [1, 5, 10, 15, 20, 25, 27.5].map((at) => [at, () => (seen.video = film.getVideoPlaybackQuality?.())]) : [],
          onStart: () => {
            freeWay();
            if (seen && !seen.start) seen.start = performance.now();
            live.current.onLive?.();
          },
          onEnd: endFilm,
          // It does not come, or not fast enough: the opening melts into the home page
          onLost: () => {
            live.current.onLive?.();
            setTimeout(endFilm, 480);
          },
        });
      };
      if (live.current.ready) begin();
    };

    // The flights to the departments and home again, over the picture or the living 3D
    const flightHost = flightHostRef.current;
    const flightFilm = (id, back) => {
      const { width, height } = size();
      const on = shapeOf(width || window.innerWidth, height || window.innerHeight);
      return { src: filmUrl(`${flightOf(id, back)}-${on}-${live.current.theme}`), moments: FLIGHTS[on][flightOf(id, back)] };
    };
    const canTour = (id) => Boolean(!gone && !still && !prefersReduced() && !savesData() && !filming && !touring && FLIGHTS.wide[flightOf(id)]);
    const warmTour = (id, back = false) => {
      if (!canTour(id)) return;
      const { src } = flightFilm(id, back);
      if (warm?.src === src) return;
      warm?.film.stop();
      warm = { src, film: loadFilm(flightHost, src) };
    };
    const tour = (id, back = false) => {
      if (!canTour(id)) return;
      warmTour(id, back);
      const { film } = warm;
      const { arrive, flaps } = flightFilm(id, back).moments;
      const now = { film, back, seen: false };
      warm = null;
      touring = now;
      film.go({
        wait: back ? BACK_WAIT_MS : FLIGHT_WAIT_MS,
        flaps,
        calls: callTimes(flaps, arrive + 0.3),
        sound: () => live.current.sound,
        marks: back ? [] : [[arrive + LOGO_AT, () => live.current.onTourLogo?.()], [arrive + TITLE_AT, () => live.current.onTour?.()]],
        onStart: () => {
          flightHost.classList.add('is-on');
          setTimeout(() => (now.seen = true), 350); // the 3D below may rest
          live.current.onTourGo?.();
        },
        onEnd: () => back && live.current.onTour?.(),
        onLost: () => live.current.onTourLost?.(),
      });
    };
    const endTour = () => {
      if (!touring) return;
      flightHost.classList.remove('is-on');
      if (touring.back) quietTill = performance.now() + SLIDE_MS / 2; // half of it has fallen by now
      touring.film.stop(touring.back ? 450 : 0); // home again it melts into the home page
      touring = null;
    };

    // Without 3D: the picture stays, the rest of the page works as always
    const fail = () => {
      if (gone || flat) return;
      flat = true;
      if (seen) setReport([['3D', 'not available here, the still picture is shown']]);
      cancelAnimationFrame(raf);
      scene?.dispose();
      scene = null;
      canvas.remove();
      filmHost.classList.remove('is-over');
      hang();
      live.current.onFail?.();
    };

    const replay = () => {
      if (still || filming || touring) return;
      startFilm();
    };
    engineRef.current = {
      replay,
      begin: () => filming && begin?.(),
      skip: endFilm,
      repaint: () => (still ? onResize() : !filming && hang()),
      canTour,
      warmTour,
      tour,
      endTour,
      greet: () => {
        if (scene && !still && !filming && !touring && scene.greet(clock) === 'chirp') live.current.sound?.chirp(scene.CHIRPS);
      },
    };
    // The picture tells the sound when the wings strike
    let stroke = 0;
    const hear = () => {
      const { count, force, far } = scene.strokes;
      if (count !== stroke) live.current.sound?.flap(force, far);
      stroke = count;
    };

    // The bird watches the mouse, and looks around by itself when it rests
    let pointer = null;
    let pointerAt = 0;
    const onPointer = (e) => {
      if (e.pointerType === 'touch') return;
      pointer = { x: (e.clientX / window.innerWidth) * 2 - 1, y: (e.clientY / window.innerHeight) * 2 - 1 };
      pointerAt = performance.now();
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    // Resizing clears the canvas, so always repaint in the same frame
    let repaint = null;
    const onResize = () => {
      if (!filming) hang();
      if (!scene || !repaint) return;
      const { width, height } = size();
      scene.resize(width, height);
      repaint();
      if (!still) live.current.onSpot?.(scene.birdSpot());
    };
    const watcher = new ResizeObserver(onResize);
    watcher.observe(host);
    const sight = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
    });
    sight.observe(host);
    canvas.addEventListener('webglcontextlost', fail);

    // Getting the 3D ready holds up the page for moments: never while the visitor scrolls, a film plays or another page is open
    const calm = async () => {
      while (!gone && !flat && (filming || touring || !live.current.active || performance.now() < quietTill || performance.now() - scrolledAt < 250)) await new Promise((resolve) => setTimeout(resolve, 60));
    };
    const start = async () => {
      if (filming) await filmRolls; // until then the film has the network to itself
      // Only the home page shows it: whoever opens a department by its link does not load it
      while (!live.current.active && !gone && !flat) await new Promise((resolve) => setTimeout(resolve, 250));
      if (gone || flat) return;
      // Not decode(): browsers put that off while the tab is not on screen
      const load = (src) =>
        new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = src;
        });
      const [{ createCampusScene, carveStatues }, logo, crest] = await Promise.all([
        import('../../campus/campusScene'),
        load('/assets/anits-logo.webp'),
        load('/assets/anits-emblem.webp').catch(() => null),
        document.fonts?.load('800 104px "Bricolage Grotesque"').catch(() => {}),
      ]);
      if (gone || flat) return;
      const { width, height } = size();
      const mobile = Math.min(width, height) < 600;
      const statues = carveStatues(mobile); // in workers, beside the film
      // The rest holds up the page and the graphics chip, and the film with them: only after it
      while (filming && !gone && !flat) await new Promise((resolve) => setTimeout(resolve, 60));
      if (gone || flat) return;
      const made = await createCampusScene({
        canvas,
        width,
        height,
        dpr: window.devicePixelRatio || 1,
        mobile,
        logo,
        crest,
        statues,
        calm,
      });
      if (gone || flat) {
        made.dispose();
        return;
      }
      const now = size();
      if (now.width !== width || now.height !== height) made.resize(now.width, now.height);
      shownTheme = live.current.theme;
      made.setTheme(shownTheme);
      fitted = await made.prepare(() => nextFrame().then(calm), false);
      if (gone || flat || fitted.ms.home > TOO_SLOW_MS) {
        made.dispose();
        fail();
        return;
      }
      scene = made;
      if (seen) seen.wait = performance.now();
      const homeEvery = Math.max(HOME_FRAME_MS, (fitted.ms.home || 0) * 1.8); // leave a slow device time for the page
      if (import.meta.env.DEV) window.__stage = scene;

      if (still) {
        repaint = () => {
          scene.setTheme(live.current.theme);
          scene.home(3, 0.016);
        };
        onResize();
        show3d();
        return;
      }

      let last = performance.now();
      let lastDraw = 0;
      repaint = () => scene.home(clock, 0);
      onResize();
      show3d();
      const loop = (now) => {
        raf = requestAnimationFrame(loop);
        const gap = (now - last) / 1000;
        const dt = Math.min(gap, 0.1);
        last = now;
        clock += dt;
        if (filming || touring?.seen || now < quietTill) return;
        if (live.current.theme !== shownTheme) {
          shownTheme = live.current.theme;
          scene.setTheme(shownTheme);
          lastDraw = 0;
        }

        if (seen && !document.hidden && !touring && seen.home.length < 90) {
          seen.home.push(gap);
          if (seen.home.length === 90) tell();
        }
        if (!live.current.active || !onScreen || document.hidden) return;
        if (now - lastDraw < homeEvery - 4) return;
        const step = lastDraw ? Math.min((now - lastDraw) / 1000, 0.1) : 0.033;
        lastDraw = now;
        if (now - pointerAt > 3500) pointer = null;
        scene.home(clock, step, { pointer, scroll: Math.min(1, window.scrollY / window.innerHeight) });
        hear();
      };
      raf = requestAnimationFrame(loop);
    };
    if (filmRef.current && !still && !savesData()) startFilm();
    else {
      live.current.onLive?.();
      if (filmRef.current) live.current.onFilmEnd?.(); // straight to the page
    }
    if (pictureOnly()) fail();
    else start().catch(fail);

    return () => {
      gone = true;
      clearTimeout(waking);
      freeWay();
      [intro, warm?.film, touring?.film].forEach((film) => film?.stop());
      paper.remove();
      cancelAnimationFrame(raf);
      canvas.removeEventListener('webglcontextlost', fail);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('scroll', onScroll);
      watcher.disconnect();
      sight.disconnect();
      scene?.dispose();
      canvas.remove();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (ready) engineRef.current?.begin();
  }, [ready]);

  // Reduced motion shows a still, so redraw it when the theme changes
  useEffect(() => {
    engineRef.current?.repaint();
  }, [theme]);

  return (
    <>
      <div ref={hostRef} className="campus-stage__host" />
      <div ref={filmHostRef} className="campus-stage__host campus-stage__films" aria-hidden="true" />
      <div ref={flightHostRef} className="campus-stage__host campus-stage__flights" aria-hidden="true" />
      {report &&
        createPortal(
          <div className="stage-report" role="status">
            <strong>Device check</strong>
            <dl>
              {report.map(([name, value]) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <button type="button" onClick={() => setReport(null)}>
              Close
            </button>
          </div>,
          document.body
        )}
    </>
  );
}
