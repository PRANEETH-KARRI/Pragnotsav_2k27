import { useCallback, useEffect, useRef } from 'react';
import { VB_H, VB_W, clamp, ease } from './kit';
import { playReaction } from './reactions';
import usePrefersReducedMotion from './usePrefersReducedMotion';

/* Runs a brain every frame and wires up press / drag / tap / keyboard */
export default function useRoamer({ brain, enabled, elRef, poseRef, reactRef, hotRef, onMood, onLook, onPress, onTapped, dropBlock, rainbowRef }) {
  const reduceMotion = usePrefersReducedMotion();
  const mouseRef = useRef({ x: -9999, y: -9999, t: -99, seen: false });
  const sRef = useRef(null);
  const cRef = useRef(null);
  const pressRef = useRef(null);

  /* Global cursor / touch tracking (for following, orbiting, fleeing, brushing) */
  useEffect(() => {
    function track(e) {
      const m = mouseRef.current;
      m.x = e.clientX;
      m.y = e.clientY;
      m.t = performance.now() / 1000;
      m.seen = true;
    }
    window.addEventListener('pointermove', track, { passive: true });
    window.addEventListener('pointerdown', track, { passive: true });
    return () => {
      window.removeEventListener('pointermove', track);
      window.removeEventListener('pointerdown', track);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;
    const el = elRef.current;
    const pose = poseRef.current;
    if (!el || !pose) return undefined;

    const s = { x: 0, y: 0, tx: 0, ty: 0, ox: 0, oy: 0, hop: 0, hv: 0, rot: 0, sx: 1, sy: 1, facing: 1, dirX: 0, t: 0, wait: 1 };
    const scrollState = {
      y: window.scrollY,
      vy: 0,
      t: -99,
      seen: false,
    };
    const c = {
      b: null,
      w: 0,
      h: 0,
      vw: 0,
      vh: 0,
      now: 0,
      hot: false,
      mouse: { x: -9999, y: -9999, recent: false },
      scroll: { dy: 0, vy: 0, scrolling: false },
      mood: onMood,
      react: (name) => playReaction(reactRef.current, name),
      dropBlock,
      get rainbow() {
        return rainbowRef.current;
      },
    };
    sRef.current = s;
    cRef.current = c;

    function onWindowScroll() {
      scrollState.t = performance.now() / 1000;
      scrollState.seen = true;
    }

    function measure(clampPos = false) {
      c.w = el.offsetWidth || 120;
      c.h = el.offsetHeight || 75;
      c.vw = document.documentElement.clientWidth || window.innerWidth;
      c.vh = window.visualViewport?.height || window.innerHeight;
      const topSafe = c.vw <= 1024 ? 116 : 88;
      const padX = c.vw <= 480 ? 12 : 14;
      const padBottom = c.vw <= 480 ? 12 : 16;
      const maxX = Math.max(padX, c.vw - c.w - padX);
      const maxY = Math.max(topSafe, c.vh - c.h - padBottom);
      c.b = {
        minX: padX,
        maxX,
        minY: topSafe,
        maxY,
      };

      if (typeof s.Rb === 'number') {
        s.Rb = Math.min(120, Math.max(40, (c.vw - c.w) * 0.28));
      }

      if (clampPos) {
        s.x = clamp(s.x, c.b.minX, c.b.maxX);
        s.y = clamp(s.y, c.b.minY, c.b.maxY);
        s.tx = clamp(s.tx, c.b.minX, c.b.maxX);
        s.ty = clamp(s.ty, c.b.minY, c.b.maxY);
        if (typeof s.cx === 'number') s.cx = clamp(s.cx, c.b.minX, c.b.maxX);
        if (typeof s.cy === 'number') s.cy = clamp(s.cy, c.b.minY, c.b.maxY);
        if (typeof s.gx === 'number') s.gx = clamp(s.gx, c.b.minX, c.b.maxX);
        if (typeof s.gy === 'number') s.gy = clamp(s.gy, c.b.minY, c.b.maxY);
        render();
      }
    }

    function render() {
      const flip = brain.flip && s.facing < 0 ? -1 : 1;
      el.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px, 0)`;
      // keep the speech bubble on the roomier side
      el.classList.toggle('is-left', s.x + c.w / 2 < c.vw / 2);
      pose.style.transform =
        `translate(${s.ox.toFixed(1)}px, ${(s.oy + s.hop).toFixed(1)}px) ` +
        `rotate(${s.rot.toFixed(2)}deg) scale(${(s.sx * flip).toFixed(3)}, ${s.sy.toFixed(3)})`;
    }

    function handleResize() {
      measure(true);
    }

    measure(false);
    pose.style.transformOrigin = brain.origin || '50% 60%';
    brain.init(s, c);
    render();
    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', onWindowScroll, { passive: true });
    window.visualViewport?.addEventListener('resize', handleResize);
    if (reduceMotion) {
      return () => {
        window.removeEventListener('resize', handleResize);
        window.removeEventListener('scroll', onWindowScroll);
        window.visualViewport?.removeEventListener('resize', handleResize);
      };
    }

    let raf = 0;
    let last = performance.now();
    let lastLook = 0;

    function tick(nowMs) {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (nowMs - last) / 1000);
      last = nowMs;
      if (document.hidden) return;

      const now = nowMs / 1000;
      const m = mouseRef.current;
      const sy = window.scrollY;
      const rawDy = sy - scrollState.y;
      scrollState.y = sy;
      // Cap sudden hash jumps so anchor navigation gently nudges rather than teleports
      const dy = Math.abs(rawDy) > 260 ? Math.sign(rawDy) * 32 : rawDy;
      scrollState.vy = ease(scrollState.vy, dy / Math.max(dt, 0.008), 0.35);
      if (Math.abs(dy) > 0.25) {
        scrollState.t = now;
        scrollState.seen = true;
      }

      c.now = now;
      c.hot = hotRef.current;
      c.mouse = {
        x: m.x,
        y: m.y,
        recent: m.seen && now - m.t < 4,
      };
      c.scroll = {
        dy,
        vy: scrollState.vy,
        scrolling: scrollState.seen && now - scrollState.t < 0.18,
      };

      brain.step(s, dt, c);
      s.x = clamp(s.x, c.b.minX, c.b.maxX);
      s.y = clamp(s.y, c.b.minY, c.b.maxY);

      // shared little hop (used by taps)
      if (s.hv !== 0 || s.hop < 0) {
        s.hv += 1500 * dt;
        s.hop += s.hv * dt;
        if (s.hop >= 0) {
          s.hop = 0;
          s.hv = 0;
        }
      }
      render();

      // where the cursor (or active scroll breeze) is, in the drawing's own units
      if (now - lastLook > 0.08 && (m.seen || c.scroll.scrolling)) {
        lastLook = now;
        let lx = m.seen ? ((m.x - s.x) / c.w) * VB_W : VB_W / 2;
        const ly = m.seen
          ? ((m.y - s.y) / c.h) * VB_H
          : VB_H / 2 + clamp(c.scroll.vy * 0.06, -55, 55);
        if (brain.flip && s.facing < 0) lx = VB_W - lx;
        onLook(lx, ly);
      }
    }

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', onWindowScroll);
      window.visualViewport?.removeEventListener('resize', handleResize);
    };
  }, [brain, enabled, elRef, poseRef, reactRef, hotRef, onMood, onLook, dropBlock, rainbowRef, reduceMotion]);

  const tap = useCallback(() => {
    const s = sRef.current;
    const c = cRef.current;
    if (!s || !c) return;
    brain.tap(s, c);
    onTapped();
  }, [brain, onTapped]);

  const handlers = {
    onPointerDown(e) {
      if (e.button) return;
      const s = sRef.current;
      if (!s) return;
      pressRef.current = { x: e.clientX, y: e.clientY, moved: 0 };
      onPress();
      if (brain.down) {
        e.currentTarget.setPointerCapture?.(e.pointerId);
        brain.down(s, { x: e.clientX, y: e.clientY }, cRef.current);
      }
    },
    onPointerMove(e) {
      const p = pressRef.current;
      if (!p) return;
      p.moved = Math.max(p.moved, Math.hypot(e.clientX - p.x, e.clientY - p.y));
      if (brain.move) brain.move(sRef.current, { x: e.clientX, y: e.clientY }, cRef.current);
    },
    onPointerUp(e) {
      const p = pressRef.current;
      pressRef.current = null;
      if (!p) return;
      const consumed = brain.up ? brain.up(sRef.current, { x: e.clientX, y: e.clientY }, cRef.current) : false;
      if (!consumed && p.moved < 10) tap();
    },
    onPointerCancel(e) {
      if (!pressRef.current) return;
      pressRef.current = null;
      if (brain.up) brain.up(sRef.current, { x: e.clientX, y: e.clientY }, cRef.current);
    },
    onKeyDown(e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      const s = sRef.current;
      const c = cRef.current;
      if (!s || !c) return;
      if (brain.key) {
        brain.key(s, c);
        onTapped();
      } else {
        tap();
      }
    },
  };

  return handlers;
}
