import PopWord from './PopWord';
import { clamp, ease } from './kit';
import { moveToward, idleWander, applyFloatScroll, startBottomRight } from './motion';

/* CSE: little robot on treads */
function RobotDoodle({ look, hot, clicks, mood }) {
  const ex = clamp((look.x - 80) / 40, -1, 1) * 2.4;
  const ey = clamp((look.y - 29) / 40, -1, 1) * 2.2;
  const happy = hot || clicks > 0;

  return (
    <>
      <path d="M80 15 L80 8" className="d-ink" />
      <circle cx="80" cy="6" r="3.2" className={`d-solid ${hot ? 'doodle-pulse' : ''}`} />
      <rect x="58" y="15" width="44" height="30" rx="9" className="d-ink d-paper" />
      <path d="M58 27 L53 27 M102 27 L107 27" className="d-ink" />
      <circle cx="71" cy="29" r="5.4" className="d-ink d-paper" />
      <circle cx="89" cy="29" r="5.4" className="d-ink d-paper" />
      <g className="doodle-blink">
        <circle cx={71 + ex} cy={29 + ey} r="2.4" className="d-dot" />
        <circle cx={89 + ex} cy={29 + ey} r="2.4" className="d-dot" />
      </g>
      <path d={happy ? 'M73 38 Q80 43 87 38' : 'M74 39 L86 39'} className="d-ink" />
      <path d="M80 45 L80 49" className="d-ink" />
      <rect x="63" y="49" width="34" height="27" rx="6" className="d-ink d-soft" />
      <circle cx="80" cy="60" r="4" className={hot ? 'd-acc d-solid' : 'd-acc'} />
      <path d="M71 70 L89 70" className="d-ink d-faint" />
      <path d="M63 54 Q54 58 52 68" className="d-ink" />
      <g key={`arm-${clicks}`} className={clicks > 0 ? 'robot-wave' : undefined}>
        <path d="M97 54 Q106 58 108 68" className="d-ink" />
      </g>
      <rect x="61" y="78" width="38" height="13" rx="6.5" className="d-ink d-paper" />
      {[70, 80, 90].map((cx) => (
        <g key={cx} className={`car-wheel ${mood.moving ? 'is-spinning' : ''}`}>
          <circle cx={cx} cy="84.5" r="3.6" className="d-ink" />
          <path d={`M${cx - 2} 84.5 L${cx + 2} 84.5`} className="d-ink d-thin" />
        </g>
      ))}
      <PopWord clicks={clicks} x={126} y={14} words={['hello, world', 'beep boop', '0101', 'hi human']} />
    </>
  );
}

/* CSE robot: a pet that comes to your cursor and waits to be tapped */
const cse = {
  label: 'CSE robot doodle',
  Drawing: RobotDoodle,
  bubble: "hi, i'll follow you around",
  init: startBottomRight,
  step(s, dt, c) {
    const m = c.mouse;
    const cx = s.x + c.w / 2;
    const cy = s.y + c.h / 2;
    const scr = c.scroll;
    let moving = false;
    if (m.recent && !scr.scrolling) {
      const close = c.hot || Math.hypot(m.x - cx, m.y - cy) < c.w * 0.75;
      if (!close) {
        const side = cx >= m.x ? 1 : -1;
        s.tx = clamp(m.x + side * (c.w * 0.5 + 36) - c.w / 2, c.b.minX, c.b.maxX);
        s.ty = clamp(m.y - c.h / 2 + 20, c.b.minY, c.b.maxY);
        moving = moveToward(s, dt, 230);
      }
    } else if (!scr.scrolling) {
      moving = idleWander(s, dt, c, 70);
    }
    if (applyFloatScroll(s, c, 0.25)) {
      s.x = clamp(s.x + scr.dy * 0.12, c.b.minX, c.b.maxX);
    }
    s.t += dt * 13;
    s.oy = moving || scr.scrolling ? -Math.abs(Math.sin(s.t)) * 2.5 : 0;
    const scrollTilt = scr.scrolling ? clamp(scr.vy * 0.012, -8, 8) : 0;
    const lean = m.recent ? clamp((m.x - cx) / 60, -7, 7) : scrollTilt;
    s.rot = ease(s.rot, moving ? s.dirX * 5 : lean, dt * 7);
    c.mood({ moving: moving || scr.scrolling });
  },
  tap(s, c) {
    s.hv = -340;
    c.react('pulse');
  },
};

export default cse;
