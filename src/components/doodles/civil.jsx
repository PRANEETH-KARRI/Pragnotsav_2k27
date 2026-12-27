import PopWord from './PopWord';
import { VB_W, clamp } from './kit';
import { idleWander, startBottomRight } from './motion';

/* CIVIL: mobile crane truck (drawn facing right) */
const HOOK_X = 147;

function CraneTruckDoodle({ clicks, mood }) {
  const flip = mood.facing === -1;

  return (
    <>
      <path
        d="M46 60 L146 16 M54 62 L148 23 M66 52 L70 57 M88 42 L92 47 M110 33 L114 38 M132 23 L136 28"
        className="d-ink"
      />
      <path d={`M${HOOK_X} 20 L${HOOK_X} 38`} className="d-ink d-thin" />
      <path d={`M${HOOK_X} 38 q0 6 -5 5`} className="d-acc" />
      {mood.carrying !== false && (
        <rect x={HOOK_X - 7} y="42" width="14" height="10" rx="1.5" className="d-ink d-solid" />
      )}
      <rect x="16" y="60" width="114" height="14" rx="3" className="d-ink d-paper" />
      <path d="M104 60 L104 40 L120 40 L130 52 L130 60 Z" className="d-ink d-soft" />
      <path d="M108 44 L118 44 L125 52 L108 52 Z" className="d-ink d-glass" />
      <path d="M24 67 L96 67" className="d-acc" strokeDasharray="7 5" />
      {[34, 58, 114].map((cx) => (
        <g key={cx} className={`car-wheel ${mood.moving ? 'is-spinning' : ''}`}>
          <circle cx={cx} cy="80" r="8" className="d-ink d-paper" />
          <circle cx={cx} cy="80" r="2.6" className="d-ink" />
        </g>
      ))}
      <PopWord clicks={clicks} x={60} y={30} flip={flip} words={['thud', 'stack', 'built', 'solid']} />
    </>
  );
}

/* CIVIL crane truck: drives along the floor; tap to drop a block that stacks */
const civil = {
  label: 'Civil crane truck doodle',
  Drawing: CraneTruckDoodle,
  bubble: 'tap me to drop a block',
  flip: true,
  origin: '50% 90%',
  init(s, c) {
    startBottomRight(s, c);
    s.facing = -1;
    s.pause = 0;
    s.reload = 0;
  },
  step(s, dt, c) {
    s.y = c.b.maxY;
    s.ty = c.b.maxY;
    s.reload -= dt;
    const scr = c.scroll;
    let moving = false;
    if (s.pause > 0) s.pause -= dt;
    else if (!c.hot && Math.abs(scr.dy) > 0.25) {
      s.x = clamp(s.x + scr.dy * 0.36, c.b.minX, c.b.maxX);
      s.tx = s.x;
      s.facing = Math.sign(scr.dy) || s.facing;
      moving = true;
    } else if (!scr.scrolling) {
      moving = idleWander(s, dt, c, 50, true);
      if (moving) s.facing = s.dirX || s.facing;
    }
    const m = c.mouse;
    if (!moving && s.reload <= 0 && m.recent && Math.abs(m.x - (s.x + c.w / 2)) < 170) {
      s.facing = m.x >= s.x + c.w / 2 ? 1 : -1;
    }
    s.t += dt * 9;
    s.oy = moving || scr.scrolling ? Math.sin(s.t) * 0.8 : 0;
    c.mood({ moving: moving || scr.scrolling, facing: s.facing, carrying: s.reload <= 0 });
  },
  tap(s, c) {
    if (s.reload > 0) return;
    s.reload = 0.7;
    s.pause = 1;
    const fx = HOOK_X / VB_W;
    const hx = s.facing > 0 ? s.x + c.w * fx : s.x + c.w * (1 - fx);
    c.dropBlock(hx, s.y + c.h * 0.5);
    c.react('stomp');
  },
};

export default civil;
