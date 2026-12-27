import PopWord from './PopWord';
import { clamp, ease } from './kit';
import { moveToward, idleWander, applyFloatScroll } from './motion';

/* CSD: hovering data drone that scans your cursor */
function DataDroneDoodle({ look, hot, clicks, mood }) {
  const scanning = hot || mood.scanning || clicks > 0;
  const ex = clamp((look.x - 80) / 36, -1, 1) * 3;
  const ey = clamp((look.y - 38) / 36, -1, 1) * 2.4;

  return (
    <>
      {scanning && (
        <g className="doodle-pulse">
          <path d="M62 68 L46 96 L114 96 L98 68 Z" className="d-beam" />
          <rect x="70" y="80" width="5" height="11" className="d-solid" />
          <rect x="78" y="76" width="5" height="15" className="d-solid" />
          <rect x="86" y="83" width="5" height="8" className="d-solid" />
        </g>
      )}
      <path d="M80 27 L80 17" className="d-ink" />
      <circle cx="80" cy="14" r="4" className={`d-solid ${scanning ? 'doodle-pulse' : ''}`} />
      <path d="M54 50 Q58 28 80 26 Q102 28 106 50 Z" className={`d-ink ${scanning ? 'd-soft' : 'd-glass'}`} />
      <circle cx="80" cy="38" r="8" className="d-ink d-paper" />
      <circle cx={80 + ex} cy={38 + ey} r="3.2" className="d-dot" />
      <ellipse cx="80" cy="55" rx="52" ry="14" className="d-ink d-paper" />
      <ellipse cx="80" cy="53" rx="41" ry="6" className="d-ink d-soft" />
      <circle cx="47" cy="56" r="4" className="d-ink d-solid" />
      <circle cx="113" cy="56" r="4" className="d-ink d-solid" />
      <g>
        <rect x="70" y="53" width="5" height="9" className="d-solid" />
        <rect x="78" y="48" width="5" height="14" className="d-solid" />
        <rect x="86" y="56" width="5" height="6" className="d-solid" />
      </g>
      {(mood.moving || scanning) && (
        <path d="M64 74 q-3 6 0 10 M96 74 q3 6 0 10" className="d-acc d-thin doodle-pulse" />
      )}
      {clicks > 0 && (
        <g key={clicks} className="doodle-burst" style={{ transformOrigin: '80px 55px' }}>
          <circle cx="80" cy="55" r="30" className="d-acc" />
          <circle cx="80" cy="55" r="42" className="d-acc" strokeDasharray="4 6" />
        </g>
      )}
      <PopWord clicks={clicks} x={128} y={20} words={['scanning', 'cluster', 'trend', 'insight']} />
    </>
  );
}

/* CSD data drone: hovers near your cursor and scans it for insights */
const csd = {
  label: 'CSD data drone doodle',
  Drawing: DataDroneDoodle,
  bubble: "point at something, i'll scan it",
  origin: '50% 55%',
  init(s, c) {
    s.x = clamp(c.vw * 0.3 - c.w / 2, c.b.minX, c.b.maxX);
    s.y = clamp(c.vh * 0.58 - c.h / 2, c.b.minY, c.b.maxY);
    s.tx = s.x;
    s.ty = s.y;
    s.wait = 1;
  },
  step(s, dt, c) {
    const m = c.mouse;
    const scr = c.scroll;
    const cx = s.x + c.w / 2;
    const cy = s.y + c.h / 2;
    let moving = false;
    let scanning = false;
    if (m.recent && !scr.scrolling) {
      const dist = Math.hypot(m.x - cx, m.y - cy);
      scanning = c.hot || dist < c.w * 1.1;
      if (dist > c.w * 0.45) {
        const side = cx >= m.x ? 1 : -1;
        s.tx = clamp(m.x + side * (c.w * 0.5 + 34) - c.w / 2, c.b.minX, c.b.maxX);
        s.ty = clamp(m.y - c.h * 1.05, c.b.minY, c.b.maxY);
        moving = moveToward(s, dt, 165);
      }
    } else if (!scr.scrolling) {
      moving = idleWander(s, dt, c, 72);
    }
    applyFloatScroll(s, c, 0.28);
    s.t += dt * 5;
    s.oy = Math.sin(s.t) * 4;
    const scrollTilt = scr.scrolling ? clamp(scr.vy * 0.015, -10, 10) : (s.dirX || 0) * 5;
    const tilt = m.recent ? clamp((m.x - cx) / 40, -9, 9) : scrollTilt;
    s.rot = ease(s.rot, tilt * 0.8, dt * 5);
    c.mood({ moving: moving || scr.scrolling, scanning: scanning || scr.scrolling });
  },
  tap(s, c) {
    s.hv = -240;
    c.react('shuffle');
  },
};

export default csd;
