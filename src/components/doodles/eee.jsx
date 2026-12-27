import PopWord from './PopWord';
import { clamp, rand, easeAngle } from './kit';
import { idleWander, startBottomRight } from './motion';

/* EEE: battery buddy whose cells fill while you hold it */
function BatteryDoodle({ clicks, mood }) {
  const level = mood.level ?? 1;
  const charging = Boolean(mood.charging);
  let mouth = 'M67 59 Q74 63 81 59';
  if (charging) mouth = 'M66 58 Q74 66 82 58';
  else if (level === 0) mouth = 'M67 62 Q74 56 81 62';

  return (
    <>
      <rect x="28" y="30" width="92" height="44" rx="9" className="d-ink d-paper" />
      <rect x="120" y="43" width="8" height="18" rx="2" className="d-ink d-paper" />
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x={34 + i * 21}
          y="36"
          width="17"
          height="32"
          rx="3"
          className={i < level ? 'd-solid d-cell' : 'd-cell d-cell--empty'}
        />
      ))}
      <circle cx="62" cy="48" r="3.2" className="d-dot" />
      <circle cx="86" cy="48" r="3.2" className="d-dot" />
      <path d={mouth} className="d-ink" />
      <text x="34" y="24" className="d-scribble d-scribble--ink">-</text>
      <text x="108" y="25" className="d-scribble d-scribble--ink">+</text>
      {(charging || mood.flying) && (
        <g className="doodle-zap">
          <path d="M138 6 L126 36 L136 36 L129 62 L152 28 L141 28 L148 6 Z" className="d-ink d-solid" />
        </g>
      )}
      {charging && level >= 3 && (
        <path d="M20 26 L12 20 M18 46 L8 46 M22 70 L14 78" className="d-acc doodle-pulse" />
      )}
      <PopWord clicks={clicks} x={74} y={92} words={['zap', 'bzzt', 'charged', '100%']} />
    </>
  );
}

/* EEE battery: press and hold to charge, let go to ricochet off the walls */
const eee = {
  label: 'EEE battery doodle',
  Drawing: BatteryDoodle,
  bubble: 'hold me down to charge',
  drag: true,
  init(s, c) {
    startBottomRight(s, c);
    s.vx = 0;
    s.vy = 0;
    s.charge = 0;
  },
  step(s, dt, c) {
    if (s.charging) {
      s.charge = Math.min(1, s.charge + dt / 1.1);
      const j = 0.6 + s.charge * 4;
      s.ox = (Math.random() - 0.5) * j;
      s.oy = (Math.random() - 0.5) * j;
      s.rot = (Math.random() - 0.5) * j;
      c.mood({ level: Math.ceil(s.charge * 4), charging: true, flying: false });
      return;
    }
    s.ox = 0;
    const scr = c.scroll;
    if (!c.hot && Math.abs(scr.dy) > 0.35) {
      s.y = clamp(s.y - scr.dy * 0.26, c.b.minY, c.b.maxY);
      s.ty = s.y;
      if (Math.abs(scr.vy) > 420 && Math.hypot(s.vx, s.vy) < 160) {
        s.vy = -Math.sign(scr.dy) * clamp(Math.abs(scr.vy) * 0.38, 120, 420);
        s.vx = (Math.random() < 0.5 ? -1 : 1) * clamp(Math.abs(scr.vy) * 0.22, 80, 240);
        s.charge = Math.max(s.charge, 0.35);
      }
    }
    if (Math.hypot(s.vx, s.vy) > 50) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      let hit = false;
      if (s.x < c.b.minX) {
        s.x = c.b.minX;
        s.vx = Math.abs(s.vx);
        hit = true;
      }
      if (s.x > c.b.maxX) {
        s.x = c.b.maxX;
        s.vx = -Math.abs(s.vx);
        hit = true;
      }
      if (s.y < c.b.minY) {
        s.y = c.b.minY;
        s.vy = Math.abs(s.vy);
        hit = true;
      }
      if (s.y > c.b.maxY) {
        s.y = c.b.maxY;
        s.vy = -Math.abs(s.vy);
        hit = true;
      }
      if (hit) {
        s.vx *= 0.88;
        s.vy *= 0.88;
        c.react('zap');
      }
      const k = Math.exp(-0.8 * dt);
      s.vx *= k;
      s.vy *= k;
      s.rot += s.vx * dt * 0.7;
      s.oy = 0;
      s.charge = Math.max(0, s.charge - dt * 0.35);
      s.tx = s.x;
      s.ty = s.y;
      c.mood({ level: Math.ceil(s.charge * 4), charging: false, flying: true });
      return;
    }
    s.vx = 0;
    s.vy = 0;
    s.rot = easeAngle(s.rot, 0, dt * 5);
    const moving = idleWander(s, dt, c, 55);
    s.oy = moving ? (Math.random() - 0.5) * 1.6 : 0;
    c.mood({ level: Math.max(1, Math.ceil(s.charge * 4)), charging: false, flying: false });
  },
  down(s) {
    s.charging = true;
    s.charge = 0;
    s.vx = 0;
    s.vy = 0;
  },
  up(s, p, c) {
    s.charging = false;
    s.oy = 0;
    if (s.charge < 0.2) return false;
    const a = rand(0, Math.PI * 2);
    const speed = 420 + s.charge * 1250;
    s.vx = Math.cos(a) * speed;
    s.vy = Math.sin(a) * speed;
    c.react('zap');
    return true;
  },
  tap(s, c) {
    s.charge = 0;
    s.hv = -220;
    c.react('zap');
  },
  key(s, c) {
    s.charge = 0.8;
    eee.up(s, null, c);
  },
};

export default eee;
