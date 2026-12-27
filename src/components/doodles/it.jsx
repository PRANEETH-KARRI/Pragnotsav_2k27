import PopWord from './PopWord';
import { clamp, rand, ease } from './kit';

/* IT: paper plane (drawn facing right) */
function PlaneDoodle({ clicks, mood }) {
  return (
    <>
      <path d="M4 68 Q22 50 40 62 T66 54" className="d-ink d-faint" strokeDasharray="3 6" />
      <path d="M50 28 L132 50 L50 72 L68 50 Z" className="d-ink d-paper" />
      <path d="M68 50 L132 50" className="d-acc" />
      <path d="M68 50 L57 63" className="d-ink d-thin" />
      <PopWord
        clicks={clicks}
        x={110}
        y={22}
        flip={mood.facing === -1}
        words={['sent', '200 OK', 'synced', 'online']}
      />
    </>
  );
}

/* IT paper plane: glides around and flies away from your cursor */
const it = {
  label: 'IT paper plane doodle',
  Drawing: PlaneDoodle,
  bubble: 'catch me if you can',
  flip: true,
  origin: '50% 50%',
  init(s, c) {
    s.x = c.b.maxX;
    s.y = (c.b.minY + c.b.maxY) / 2;
    s.a = Math.PI;
    s.v = 150;
    s.burst = 0;
    s.calm = 0;
    s.facing = -1;
    s.tx = c.vw / 2;
    s.ty = c.vh / 2;
  },
  step(s, dt, c) {
    const m = c.mouse;
    const scr = c.scroll;
    const cx = s.x + c.w / 2;
    const cy = s.y + c.h / 2;
    const L = c.b.minX + c.w / 2;
    const R = c.b.maxX + c.w / 2;
    const T = c.b.minY + c.h / 2;
    const B = c.b.maxY + c.h / 2;
    if (Math.hypot(s.tx - cx, s.ty - cy) < 60) {
      s.tx = rand(L, R);
      s.ty = rand(T, B);
    }
    let dx = s.tx - cx;
    let dy = s.ty - cy;
    let speed = 150;
    let turn = 2.4;
    s.calm -= dt;
    if (m.recent && s.calm <= 0 && Math.hypot(m.x - cx, m.y - cy) < 200) {
      // flee, but bend away from walls so it does not get stuck
      const n = Math.hypot(cx - m.x, cy - m.y) || 1;
      dx = (cx - m.x) / n;
      dy = (cy - m.y) / n;
      if (cx < L + 80 || cx > R - 80 || cy < T + 60 || cy > B - 60) {
        const ex = (L + R) / 2 - cx;
        const ey = (T + B) / 2 - cy;
        const en = Math.hypot(ex, ey) || 1;
        dx += (ex / en) * 0.9;
        dy += (ey / en) * 0.9;
      }
      speed = 380;
      turn = 5;
    } else if (scr.scrolling) {
      dy -= clamp(scr.vy * 0.25, -180, 180);
      speed = 230;
      s.y = clamp(s.y - scr.dy * 0.22, c.b.minY, c.b.maxY);
    }
    let diff = Math.atan2(dy, dx) - s.a;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    s.a += clamp(diff, -turn * dt, turn * dt);
    s.burst = ease(s.burst, 0, dt * 1.2);
    s.v = ease(s.v, speed + s.burst, dt * 3);
    s.x += Math.cos(s.a) * s.v * dt;
    s.y += Math.sin(s.a) * s.v * dt;
    if (s.x < c.b.minX || s.x > c.b.maxX) {
      s.x = clamp(s.x, c.b.minX, c.b.maxX);
      s.a = Math.PI - s.a;
    }
    if (s.y < c.b.minY || s.y > c.b.maxY) {
      s.y = clamp(s.y, c.b.minY, c.b.maxY);
      s.a = -s.a;
    }
    s.facing = Math.cos(s.a) < 0 ? -1 : 1;
    const deg = (s.a * 180) / Math.PI;
    s.rot = (s.facing < 0 ? deg - 180 : deg) + Math.sin(c.now * 3) * 4;
    s.oy = Math.sin(c.now * 2) * 4;
    c.mood({ facing: s.facing });
  },
  tap(s, c) {
    c.react('loop');
    s.burst = 450;
    s.calm = 1.4;
  },
};

export default it;
