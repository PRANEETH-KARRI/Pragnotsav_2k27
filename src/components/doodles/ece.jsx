import PopWord from './PopWord';
import { clamp, rand, ease } from './kit';

/* ECE: satellite whose dish tracks your cursor */
function SatelliteDoodle({ look, hot, clicks, mood }) {
  const aim = clamp((Math.atan2(look.y - 38, look.x - 80) * 180) / Math.PI + 90, -75, 75);
  const beaming = hot || mood.near;

  return (
    <>
      <rect x="20" y="42" width="40" height="16" rx="1.5" className="d-ink d-paper" />
      <path d="M30 42 L30 58 M40 42 L40 58 M50 42 L50 58 M20 50 L60 50" className="d-acc d-thin" />
      <rect x="100" y="42" width="40" height="16" rx="1.5" className="d-ink d-paper" />
      <path d="M110 42 L110 58 M120 42 L120 58 M130 42 L130 58 M100 50 L140 50" className="d-acc d-thin" />
      <path d="M60 50 L68 50 M92 50 L100 50" className="d-ink" />
      <rect x="68" y="38" width="24" height="24" rx="4" className="d-ink d-soft" />
      <circle cx="80" cy="50" r="3" className={`d-solid ${beaming ? 'doodle-pulse' : ''}`} />
      <g className="d-move" style={{ transform: `rotate(${aim}deg)`, transformOrigin: '80px 38px' }}>
        <path d="M80 38 L80 32" className="d-ink" />
        <path d="M69 30 Q80 40 91 30" className="d-ink d-paper" />
        <path d="M80 33 L80 25" className="d-ink d-thin" />
        <circle cx="80" cy="23.5" r="2" className="d-solid" />
        {beaming &&
          [0, 1, 2].map((i) => (
            <path
              key={i}
              d={`M${74 - i * 4} ${16 - i * 5} Q80 ${11 - i * 6} ${86 + i * 4} ${16 - i * 5}`}
              className="d-acc doodle-pulse"
              style={{ animationDelay: `${i * 0.18}s` }}
            />
          ))}
        {clicks > 0 && (
          <g key={clicks}>
            {[0, 0.18, 0.36].map((delay) => (
              <circle
                key={delay}
                cx="80"
                cy="20"
                r="6"
                className="d-acc doodle-ring"
                style={{ animationDelay: `${delay}s` }}
              />
            ))}
          </g>
        )}
      </g>
      <PopWord clicks={clicks} x={128} y={88} words={['ping', 'signal', '5G', 'copy that']} />
    </>
  );
}

/* ECE satellite: orbits your cursor and slows down when you reach for it */
const ece = {
  label: 'ECE satellite doodle',
  Drawing: SatelliteDoodle,
  bubble: "move around, i'll orbit you",
  init(s, c) {
    s.cx = c.vw * 0.68;
    s.cy = c.vh * 0.62;
    s.gx = s.cx;
    s.gy = s.cy;
    s.th = 0;
    s.spin = 1.1;
    s.Rb = Math.min(120, c.vw * 0.2);
    s.R = s.Rb;
    s.x = s.cx + s.R - c.w / 2;
    s.y = s.cy - c.h / 2;
  },
  step(s, dt, c) {
    const m = c.mouse;
    const scr = c.scroll;
    // only slows down when you actually reach for it (the orbit itself never comes this close)
    const close = c.hot || (m.recent && Math.hypot(m.x - (s.x + c.w / 2), m.y - (s.y + c.h / 2)) < c.w * 0.45);
    if (m.recent && !scr.scrolling && !close) {
      s.gx = m.x;
      s.gy = m.y;
    } else if (!m.recent && !scr.scrolling && Math.hypot(s.gx - s.cx, s.gy - s.cy) < 20) {
      s.wait -= dt;
      if (s.wait <= 0) {
        s.gx = rand(c.vw * 0.2, c.vw * 0.8);
        s.gy = rand(c.b.minY + 80, c.vh - 80);
        s.wait = rand(2, 4);
      }
    }
    if (!c.hot && Math.abs(scr.dy) > 0.2) {
      s.cy = clamp(s.cy - scr.dy * 0.22, c.b.minY + 40, c.vh - 40);
      s.gy = clamp(s.gy - scr.dy * 0.16, c.b.minY + 40, c.vh - 40);
    }
    if (!close) {
      s.cx = ease(s.cx, s.gx, dt * 1.6);
      s.cy = ease(s.cy, s.gy, dt * 1.6);
    }
    const spinBoost = scr.scrolling ? Math.min(2.8, Math.abs(scr.vy) * 0.0025) : 0;
    s.spin = ease(s.spin, (close ? 0.12 : 1.1) + spinBoost, dt * (s.spin > 2 ? 0.9 : 3));
    s.th += s.spin * dt;
    s.R = ease(s.R, s.Rb, dt * 1.5);
    s.x = clamp(s.cx + Math.cos(s.th) * s.R - c.w / 2, c.b.minX, c.b.maxX);
    s.y = clamp(s.cy + Math.sin(s.th) * s.R * 0.6 - c.h / 2, c.b.minY, c.b.maxY);
    s.rot = Math.cos(s.th) * 10;
    c.mood({ near: m.recent || scr.scrolling });
  },
  tap(s, c) {
    s.spin = 7;
    s.R = s.Rb * 1.6;
    c.react('pulse');
  },
};

export default ece;
