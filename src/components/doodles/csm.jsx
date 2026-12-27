import PopWord from './PopWord';
import { clamp, ease } from './kit';
import { moveToward, idleWander, applyFloatScroll } from './motion';

/* CSM: floating AI chat buddy that follows your cursor */
function NeuralBotDoodle({ look, hot, clicks, mood }) {
  const lit = hot || mood.near || clicks > 0;
  const ex = clamp((look.x - 80) / 34, -1, 1) * 3.4;
  const ey = clamp((look.y - 46) / 34, -1, 1) * 2.8;
  const happy = lit || mood.happy;

  return (
    <>
      {/* AI spark sticker */}
      <g className={lit ? 'doodle-pulse' : undefined}>
        <path
          d="M22 6 L24.5 11 L30 13 L24.5 15 L22 20 L19.5 15 L14 13 L19.5 11 Z"
          className="d-solid"
        />
      </g>
      {/* chat bubble body with a tail */}
      <path
        d="M42 20 H118 Q130 20 130 32 V58 Q130 70 118 70 H76 L58 88 L62 70 H42 Q30 70 30 58 V32 Q30 20 42 20 Z"
        className={`d-ink ${lit ? 'd-soft' : 'd-paper'}`}
      />
      {/* face screen */}
      <rect x="43" y="30" width="74" height="30" rx="13" className="d-ink d-glass" />
      <circle cx="66" cy="44" r="7.5" className="d-ink d-paper" />
      <circle cx="94" cy="44" r="7.5" className="d-ink d-paper" />
      <g className="doodle-blink">
        <circle cx={66 + ex} cy={44 + ey} r="3.2" className="d-dot" />
        <circle cx={94 + ex} cy={44 + ey} r="3.2" className="d-dot" />
      </g>
      <path d={happy ? 'M73 53 Q80 59 87 53' : 'M75 54 H85'} className="d-ink" />
      {/* hover puffs while moving */}
      {(mood.moving || lit) && (
        <path d="M50 94 q4 4 8 0 M102 94 q4 4 8 0" className="d-acc d-thin doodle-pulse" />
      )}
      {clicks > 0 && (
        <g key={clicks} className="doodle-burst" style={{ transformOrigin: '80px 48px' }}>
          <circle cx="80" cy="48" r="38" className="d-acc" strokeDasharray="4 6" />
          {[0, 60, 120, 180, 240, 300].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <path
                key={deg}
                d={`M${80 + Math.cos(rad) * 48} ${48 + Math.sin(rad) * 48} l${Math.cos(rad) * 8} ${Math.sin(rad) * 8}`}
                className="d-acc"
              />
            );
          })}
        </g>
      )}
      <PopWord clicks={clicks} x={130} y={18} words={['learning', 'neural', 'token', 'aha']} />
    </>
  );
}

/* CSM neural bot: floaty AI buddy that trails your cursor and beams when tapped */
const csm = {
  label: 'CSM AI chat buddy doodle',
  Drawing: NeuralBotDoodle,
  bubble: "i'm your AI buddy, lead and i'll follow",
  origin: '50% 60%',
  init(s, c) {
    s.x = clamp(c.vw * 0.68 - c.w / 2, c.b.minX, c.b.maxX);
    s.y = clamp(c.vh * 0.52 - c.h / 2, c.b.minY, c.b.maxY);
    s.tx = s.x;
    s.ty = s.y;
    s.wait = 1.2;
  },
  step(s, dt, c) {
    const m = c.mouse;
    const cx = s.x + c.w / 2;
    const cy = s.y + c.h / 2;
    const scr = c.scroll;
    let moving = false;
    if (m.recent && !scr.scrolling) {
      const close = c.hot || Math.hypot(m.x - cx, m.y - cy) < c.w * 0.8;
      if (!close) {
        const side = cx >= m.x ? 1 : -1;
        s.tx = clamp(m.x + side * (c.w * 0.5 + 44) - c.w / 2, c.b.minX, c.b.maxX);
        s.ty = clamp(m.y - c.h * 0.55, c.b.minY, c.b.maxY);
        moving = moveToward(s, dt, 175);
      }
    } else if (!scr.scrolling) {
      moving = idleWander(s, dt, c, 78);
    }
    applyFloatScroll(s, c, 0.3);
    s.t += dt * 6;
    s.oy = Math.sin(s.t) * 3 + (moving || scr.scrolling ? Math.sin(s.t * 2.2) * 1.4 : 0);
    const scrollTilt = scr.scrolling ? clamp(scr.vy * 0.014, -10, 10) : 0;
    const lean = m.recent ? clamp((m.x - cx) / 70, -8, 8) : scrollTilt;
    s.rot = ease(s.rot, moving ? (s.dirX || 0) * 4 : lean, dt * 6);
    c.mood({
      moving: moving || scr.scrolling,
      near: m.recent || scr.scrolling,
      happy: c.hot || Math.abs(scr.vy) > 260,
    });
  },
  tap(s, c) {
    s.hv = -280;
    c.react('pulse');
  },
};

export default csm;
