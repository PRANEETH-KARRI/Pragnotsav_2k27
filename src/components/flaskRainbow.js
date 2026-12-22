/*
 * The rainbow that pours out of the chemical flask doodle. It draws on one
 * full-screen canvas that ignores the pointer, and its loop only runs while
 * there is something to see.
 *
 *   pour(x, y)  call every frame while the flask is pouring; x, y is its mouth
 *   stop()      let the rainbow fade out
 *   burst(x, y) pour by itself for a moment (used for taps and reduced motion)
 */
const COLOURS = ['#ff3b4e', '#ff8a2a', '#ffd932', '#3ed66b', '#27c4f5', '#4a6cff', '#b04dff'];
const STEPS = 72;
const GRAVITY = 520;

const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smooth = (t) => t * t * (3 - 2 * t);

export function createFlaskRainbow(canvas) {
  const g = canvas.getContext('2d');
  const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let raf = 0;
  let last = 0;
  let reach = 0; // how far along its path the rainbow has grown
  let fade = 0;
  let pouringUntil = 0;
  let held = false;
  let side = 1;
  let mouth = { x: 0, y: 0 };
  let drops = [];
  let spawn = 0;

  /* Up out of the flask, over, and down to the floor on the roomier side. */
  const path = (vw, vh) => {
    const spanX = Math.min(vw * 0.72, 980, (side > 0 ? vw - mouth.x : mouth.x) + 40);
    const lift = Math.max(120, Math.min(vh * 0.66, 560, mouth.y - 70));
    const p0 = mouth;
    const p1 = { x: mouth.x + side * spanX * 0.06, y: mouth.y - lift * 1.28 };
    const p2 = { x: mouth.x + side * spanX * 0.94, y: mouth.y - lift * 1.28 };
    const p3 = { x: mouth.x + side * spanX, y: vh + 30 };
    return (t) => {
      const u = 1 - t;
      const a = u * u * u;
      const b = 3 * u * u * t;
      const c = 3 * u * t * t;
      const d = t * t * t;
      const dx = 3 * u * u * (p1.x - p0.x) + 6 * u * t * (p2.x - p1.x) + 3 * t * t * (p3.x - p2.x);
      const dy = 3 * u * u * (p1.y - p0.y) + 6 * u * t * (p2.y - p1.y) + 3 * t * t * (p3.y - p2.y);
      const n = Math.hypot(dx, dy) || 1;
      return {
        x: a * p0.x + b * p1.x + c * p2.x + d * p3.x,
        y: a * p0.y + b * p1.y + c * p2.y + d * p3.y,
        nx: (dy / n) * side,
        ny: (-dx / n) * side,
      };
    };
  };

  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(vw * dpr) || canvas.height !== Math.round(vh * dpr)) {
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, vw, vh);

    const pouring = held || now < pouringUntil;
    if (pouring) {
      fade = Math.min(1, fade + dt * 5);
      reach = still ? 1 : Math.min(1, reach + dt / 0.95);
    } else {
      fade = Math.max(0, fade - dt * 1.5);
    }

    const at = path(vw, vh);
    const band = Math.max(5, Math.min(13, vw * 0.0125));
    const head = smooth(reach);
    if (fade > 0) {
      const pts = [];
      for (let i = 0; i <= STEPS; i += 1) {
        const t = (i / STEPS) * head;
        const p = at(t);
        // A thin jet at the flask mouth that opens into full bands
        const open = lerp(0.13, 1, smooth(clamp01(t / 0.34)));
        const ripple = still ? 0 : Math.sin(t * 15 - now * 0.007) * 2.2 * open;
        pts.push({ ...p, w: band * open, ripple });
      }
      const ribbon = (from, to) => {
        g.beginPath();
        pts.forEach((p, i) => {
          const d = from * p.w + p.ripple;
          if (i) g.lineTo(p.x + p.nx * d, p.y + p.ny * d);
          else g.moveTo(p.x + p.nx * d, p.y + p.ny * d);
        });
        for (let i = pts.length - 1; i >= 0; i -= 1) {
          const p = pts[i];
          const d = to * p.w + p.ripple;
          g.lineTo(p.x + p.nx * d, p.y + p.ny * d);
        }
        g.closePath();
        g.fill();
      };
      // Soft light around the arc, then the seven bands
      g.globalAlpha = 0.1 * fade;
      g.fillStyle = '#ffffff';
      ribbon(5.2, -5.2);
      g.globalAlpha = 0.16 * fade;
      ribbon(4.3, -4.3);
      g.globalAlpha = 0.88 * fade;
      COLOURS.forEach((colour, i) => {
        g.fillStyle = colour;
        ribbon(3.55 - i, 2.45 - i);
      });
      // A glint running down the outer edge
      g.globalAlpha = 0.4 * fade;
      g.fillStyle = '#ffffff';
      ribbon(3.4, 3.12);
      g.globalAlpha = 1;
    }

    // Coloured droplets fizz from the mouth and from the growing tip
    if (pouring && !still) {
      spawn += dt * (reach < 1 ? 95 : 42);
      while (spawn > 1) {
        spawn -= 1;
        const tip = reach < 1 && Math.random() < 0.55;
        const p = tip ? at(head) : mouth;
        const spread = tip ? band * 3 : 5;
        drops.push({
          x: p.x + (Math.random() - 0.5) * spread * 2,
          y: p.y + (Math.random() - 0.5) * spread,
          vx: (Math.random() - 0.5) * (tip ? 260 : 220) + side * (tip ? 40 : 30),
          vy: -(tip ? 60 : 260) - Math.random() * 190,
          r: 1.6 + Math.random() * 4,
          life: 1,
          c: COLOURS[Math.floor(Math.random() * COLOURS.length)],
          ring: Math.random() < 0.35,
        });
      }
    }
    drops = drops.filter((d) => d.life > 0 && d.y < vh + 20);
    drops.forEach((d) => {
      d.vy += GRAVITY * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.life -= dt * 0.85;
      g.globalAlpha = clamp01(d.life * 1.6);
      g.beginPath();
      g.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      if (d.ring) {
        g.strokeStyle = d.c;
        g.lineWidth = 1.6;
        g.stroke();
      } else {
        g.fillStyle = d.c;
        g.fill();
      }
    });
    g.globalAlpha = 1;

    if (!pouring && fade <= 0 && drops.length === 0) {
      cancelAnimationFrame(raf);
      raf = 0;
      reach = 0;
      g.clearRect(0, 0, vw, vh);
    }
  };

  const wake = (x, y) => {
    mouth = { x, y };
    if (raf) return;
    side = x < window.innerWidth / 2 ? 1 : -1;
    reach = 0;
    fade = 0;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };

  return {
    pour(x, y) {
      held = true;
      wake(x, y);
    },
    stop() {
      if (!held) return;
      held = false;
      // Always let the arc finish forming before it fades
      pouringUntil = performance.now() + 900;
    },
    burst(x, y) {
      pouringUntil = performance.now() + 2800;
      wake(x, y);
    },
    dispose() {
      cancelAnimationFrame(raf);
      raf = 0;
    },
  };
}
