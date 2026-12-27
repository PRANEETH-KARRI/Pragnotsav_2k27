import PopWord from './PopWord';
import { clamp, rand, ease } from './kit';
import { idleWander, startBottomRight } from './motion';

/* MECH: race car (drawn facing right) */
function RaceCarDoodle({ clicks, mood }) {
  const flip = mood.facing === -1;
  const wheel = (cx) => (
    <g key={cx} className={`car-wheel ${mood.moving ? 'is-spinning' : ''} ${mood.zoom ? 'is-fast' : ''}`}>
      <circle cx={cx} cy="74" r="11" className="d-ink d-paper" />
      <circle cx={cx} cy="74" r="4" className="d-ink d-soft" />
      <path
        d={`M${cx} 64 L${cx} 68 M${cx} 80 L${cx} 84 M${cx - 10} 74 L${cx - 6} 74 M${cx + 6} 74 L${cx + 10} 74`}
        className="d-ink d-thin"
      />
    </g>
  );

  return (
    <>
      {mood.zoom && <path d="M-4 46 L-28 46 M-8 57 L-36 57 M-2 67 L-22 67" className="d-acc d-faint" />}
      {mood.rev &&
        [0, 1, 2].map((i) => (
          <circle
            key={i}
            cx={10 - i * 8}
            cy={66 - i * 5}
            r={3 + i * 1.6}
            className="d-ink d-faint doodle-puff"
            style={{ animationDelay: `${i * 0.12}s` }}
          />
        ))}
      <path d="M24 58 L17 42 L36 42 L38 55" className="d-ink d-paper" />
      <path
        d="M16 70 L18 60 Q22 56 40 55 L66 52 L80 40 L106 40 L118 52 L144 56 Q156 59 152 70 Z"
        className="d-ink d-soft"
      />
      <path d="M84 44 L103 44 L111 52 L78 52 Z" className="d-ink d-glass" />
      <path d="M30 63 L142 63" className="d-acc" />
      <circle cx="58" cy="61" r="7.5" className="d-ink d-paper" />
      <g transform={flip ? 'translate(116 0) scale(-1 1)' : undefined}>
        <text x="58" y="65" textAnchor="middle" className="d-scribble d-scribble--ink d-num">
          27
        </text>
      </g>
      {wheel(44)}
      {wheel(126)}
      <PopWord clicks={clicks} x={100} y={26} flip={flip} words={['vroom', 'zoom', 'nitro', 'pit stop']} />
    </>
  );
}

/* MECH race car: drag it back and let go to launch it */
const mech = {
  label: 'Mechanical race car doodle',
  Drawing: RaceCarDoodle,
  bubble: 'pull me back and let go',
  flip: true,
  drag: true,
  origin: '50% 85%',
  init(s, c) {
    startBottomRight(s, c);
    s.vx = 0;
    s.facing = -1;
    s.revT = 0;
  },
  step(s, dt, c) {
    s.y = c.b.maxY;
    s.ty = c.b.maxY;
    if (s.drag || s.revT > 0) {
      const power = s.drag ? s.drag.power : 0.7;
      s.ox = (Math.random() - 0.5) * (1 + power * 4);
      s.rot = -s.facing * 2 * power;
      if (s.revT > 0) {
        s.revT -= dt;
        if (s.revT <= 0) s.vx = s.facing * 980;
      }
      c.mood({ moving: true, rev: true, zoom: false, facing: s.facing });
      return;
    }
    s.ox = 0;
    if (Math.abs(s.vx) > 30) {
      s.vx -= Math.sign(s.vx) * 430 * dt;
      s.x += s.vx * dt;
      if (s.x <= c.b.minX) {
        s.x = c.b.minX;
        s.vx = Math.abs(s.vx) * 0.4;
        s.hv = -170;
      }
      if (s.x >= c.b.maxX) {
        s.x = c.b.maxX;
        s.vx = -Math.abs(s.vx) * 0.4;
        s.hv = -170;
      }
      s.facing = Math.sign(s.vx);
      const fast = Math.abs(s.vx) > 420;
      s.rot = ease(s.rot, fast ? -s.facing * 4 : 0, dt * 6);
      s.tx = s.x;
      s.wait = rand(1, 2.5);
      c.mood({ moving: true, rev: false, zoom: fast, facing: s.facing });
      return;
    }
    s.vx = 0;
    const scr = c.scroll;
    let scrollDrive = false;
    if (!c.hot && Math.abs(scr.dy) > 0.25) {
      s.x = clamp(s.x + scr.dy * 0.42, c.b.minX, c.b.maxX);
      s.tx = s.x;
      s.facing = Math.sign(scr.dy) || s.facing;
      scrollDrive = true;
    }
    const moving = !scrollDrive && idleWander(s, dt, c, 90, true);
    const m = c.mouse;
    if (moving) s.facing = s.dirX || s.facing;
    else if (!scr.scrolling && m.recent && Math.abs(m.x - (s.x + c.w / 2)) < 180) {
      s.facing = m.x >= s.x + c.w / 2 ? 1 : -1;
    }
    const scrollFast = Math.abs(scr.vy) > 650;
    s.rot = ease(s.rot, scrollFast ? -s.facing * 3.5 : 0, dt * 6);
    c.mood({ moving: moving || scr.scrolling, rev: false, zoom: scrollFast, facing: s.facing });
  },
  down(s, p) {
    s.drag = { x0: p.x, sx: s.x, pull: 0, power: 0 };
    s.vx = 0;
    s.revT = 0;
  },
  move(s, p, c) {
    if (!s.drag) return;
    const pull = clamp(p.x - s.drag.x0, -170, 170);
    s.drag.pull = pull;
    s.drag.power = Math.abs(pull) / 170;
    s.x = clamp(s.drag.sx + pull * 0.35, c.b.minX, c.b.maxX);
    if (Math.abs(pull) > 6) s.facing = -Math.sign(pull);
  },
  up(s) {
    const pull = s.drag ? s.drag.pull : 0;
    s.drag = null;
    if (Math.abs(pull) < 14) return false;
    s.vx = -Math.sign(pull) * (380 + Math.abs(pull) * 6.5);
    return true;
  },
  tap(s, c) {
    s.facing = c.b.maxX - s.x >= s.x - c.b.minX ? 1 : -1;
    s.revT = 0.55;
  },
};

export default mech;
