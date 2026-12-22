import { useEffect, useImperativeHandle, useRef } from 'react';

/*
 * The 3D campus behind everything: it plays the intro film full screen, then
 * the same canvas stays on as the home page backdrop with the bird living
 * beside the lamp. One canvas for both means there is no cut between them.
 *
 * The 3D code loads on demand. When it is missing (no WebGL, blocked, lost),
 * onFail fires and the site falls back to its plain hero.
 */
const MIN_OPENING_MS = 1700; // the lamp is on screen at least this long
const HOME_FRAME_MS = 1000 / 31; // the backdrop does not need more than 30 fps

const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

export default function CampusStage({ film, theme, active, title, onFrame, onLive, onFilmEnd, onFail, ref }) {
  const hostRef = useRef(null);
  const engineRef = useRef(null);
  // Always read the latest props from inside the long-lived loop
  const live = useRef({});
  live.current = { theme, active, onFrame, onLive, onFilmEnd, onFail };
  const filmRef = useRef(film);
  const titleRef = useRef(title);

  useImperativeHandle(ref, () => ({ skip: () => engineRef.current?.skip() }), []);

  useEffect(() => {
    const host = hostRef.current;
    const still = prefersReduced();
    const canvas = document.createElement('canvas');
    canvas.className = 'campus-stage__canvas';
    canvas.setAttribute('aria-hidden', 'true');
    host.appendChild(canvas);

    const mounted = performance.now();
    let filming = filmRef.current && !still;
    let scene = null;
    let gone = false;
    let raf = 0;
    let shownTheme = live.current.theme;
    let onScreen = true;

    const size = () => ({ width: host.clientWidth || window.innerWidth, height: host.clientHeight || window.innerHeight });

    const fail = () => {
      if (gone) return;
      gone = true;
      cancelAnimationFrame(raf);
      scene?.dispose();
      scene = null;
      canvas.remove();
      live.current.onFail?.();
    };

    const endFilm = () => {
      if (!filming) return;
      filming = false;
      filmRef.current = false;
      live.current.onFilmEnd?.();
    };
    engineRef.current = { skip: endFilm, repaint: () => still && onResize() };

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
      if (!scene || !repaint) return;
      const { width, height } = size();
      scene.resize(width, height);
      repaint();
    };
    const watcher = new ResizeObserver(onResize);
    watcher.observe(host);
    const sight = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
    });
    sight.observe(host);
    canvas.addEventListener('webglcontextlost', fail);

    const start = async () => {
      const logo = new Image();
      logo.src = '/assets/anits-logo.webp';
      const [{ createCampusScene }] = await Promise.all([
        import('./intro/campusScene'),
        logo.decode(),
        document.fonts?.load('800 104px "Bricolage Grotesque"').catch(() => {}),
      ]);
      if (gone) return;
      const { width, height } = size();
      scene = createCampusScene({
        canvas,
        width,
        height,
        dpr: window.devicePixelRatio || 1,
        mobile: Math.min(width, height) < 600,
        logo,
        title: titleRef.current,
      });
      shownTheme = live.current.theme;
      scene.setTheme(shownTheme);
      await scene.prepare(nextFrame, filming);
      if (gone) return;
      if (import.meta.env.DEV) window.__stage = scene;

      if (still) {
        repaint = () => {
          scene.setTheme(live.current.theme);
          scene.home(3, 0.016);
        };
        onResize();
        live.current.onLive?.();
        return;
      }

      let t = 0;
      let clock = 0;
      let last = performance.now();
      let lastDraw = 0;
      let slow = 0;
      let count = 0;
      let announced = false;
      repaint = () => (filming ? scene.seek(t) : scene.home(clock, 0));
      onResize();
      const loop = (now) => {
        raf = requestAnimationFrame(loop);
        const dt = Math.min((now - last) / 1000, 0.1);
        last = now;
        clock += dt;
        if (live.current.theme !== shownTheme) {
          shownTheme = live.current.theme;
          scene.setTheme(shownTheme);
          lastDraw = 0;
        }

        if (filming) {
          if (now - mounted < MIN_OPENING_MS) return;
          if (!announced) {
            announced = true;
            live.current.onLive?.();
          }
          t += dt;
          scene.seek(t);
          live.current.onFrame?.(t, scene.CUT);
          // Falling behind: trade a little sharpness for smooth motion
          count += 1;
          slow += dt;
          if (count === 14) {
            if (slow / count > 0.042 && scene.easeLoad()) repaint();
            count = 0;
            slow = 0;
          }
          if (t >= scene.CUT.home) endFilm();
          return;
        }

        if (!announced) {
          announced = true;
          live.current.onLive?.();
        }
        if (!live.current.active || !onScreen || document.hidden) return;
        if (now - lastDraw < HOME_FRAME_MS - 4) return;
        const step = lastDraw ? Math.min((now - lastDraw) / 1000, 0.1) : 0.033;
        lastDraw = now;
        if (now - pointerAt > 3500) pointer = null;
        scene.home(clock, step, { pointer, scroll: Math.min(1, window.scrollY / window.innerHeight) });
      };
      raf = requestAnimationFrame(loop);
    };
    start().catch(fail);

    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      canvas.removeEventListener('webglcontextlost', fail);
      window.removeEventListener('pointermove', onPointer);
      watcher.disconnect();
      sight.disconnect();
      scene?.dispose();
      canvas.remove();
      engineRef.current = null;
    };
  }, []);

  // Reduced motion shows a still, so redraw it when the theme changes
  useEffect(() => {
    engineRef.current?.repaint();
  }, [theme]);

  return <div ref={hostRef} className="campus-stage__host" />;
}
