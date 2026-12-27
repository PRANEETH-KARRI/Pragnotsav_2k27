import PopWord from './PopWord';
import { clamp, rand, ease } from './kit';
import { startBottomRight } from './motion';

/* CHEMICAL: bubbling flask with a face */
const IDLE_BUBBLES = [
  { cx: 66, cy: 82, r: 2.4, delay: 0 },
  { cx: 92, cy: 81, r: 2.8, delay: 1.1 },
];
const FIZZ = [-18, -8, 2, 10, 20];

/* `mood.brew` (0 to 4) is how close the mixture is to making a rainbow */
const BREW = ['#ff3b4e', '#ff8a2a', '#ffd932', '#3ed66b', '#27c4f5', '#4a6cff', '#b04dff'];

function FlaskDoodle({ hot, clicks, mood, ids }) {
  const brew = mood.brew || 0;
  const flask = 'M72 14 L72 38 L50 80 Q47 87 56 87 L104 87 Q113 87 110 80 L88 38 L88 14';

  return (
    <>
      <defs>
        <clipPath id={ids.clip}>
          <path d={`${flask} Z`} />
        </clipPath>
        <linearGradient id={ids.brew} x1="0" y1="0" x2="1" y2="0">
          {BREW.map((colour, i) => (
            <stop key={colour} offset={i / (BREW.length - 1)} stopColor={colour} />
          ))}
        </linearGradient>
      </defs>
      <g clipPath={`url(#${ids.clip})`}>
        <path d="M30 60 Q42 54 54 60 T78 60 T102 60 T126 60 L126 100 L30 100 Z" className="d-soft-strong" />
        {/* The liquid takes on colour and rises up the neck as it brews */}
        <path
          d="M30 60 Q42 54 54 60 T78 60 T102 60 T126 60 L126 110 L30 110 Z"
          className="doodle-brew"
          fill={`url(#${ids.brew})`}
          style={{ opacity: brew ? 0.3 + brew * 0.17 : 0, transform: `translateY(${-brew * 11}px)` }}
        />
        {IDLE_BUBBLES.map((b) => (
          <circle
            key={b.cx}
            cx={b.cx}
            cy={b.cy}
            r={b.r}
            className="d-acc doodle-bubble"
            style={{ animationDelay: `${b.delay}s` }}
          />
        ))}
      </g>
      <path d={flask} className="d-ink" />
      <path d="M68 14 L92 14" className="d-ink" />
      <circle cx="73" cy="70" r="2.6" className="d-dot" />
      <circle cx="87" cy="70" r="2.6" className="d-dot" />
      {brew >= 4 ? (
        <circle cx="80" cy="77.5" r="3.4" className="d-ink" />
      ) : (
        <path d={hot || clicks > 0 ? 'M75 76 Q80 81 85 76' : 'M76 77 L84 77'} className="d-ink" />
      )}
      {clicks > 0 && (
        <g key={clicks}>
          {FIZZ.map((dx, i) => (
            <circle
              key={dx}
              cx={80 + dx * 0.2}
              cy="12"
              r={2 + (i % 3)}
              className="d-acc doodle-fizz"
              style={{ '--dx': `${dx}px`, animationDelay: `${i * 0.05}s` }}
            />
          ))}
        </g>
      )}
      <PopWord clicks={clicks} x={126} y={30} words={['pop', 'fizz', 'H2O', 'boom']} />
    </>
  );
}

/* Screen position of the flask's opening, from its place in the drawing */
function flaskMouth(s, c) {
  return [s.x + c.w * 0.5, s.y + c.h * 0.13];
}

/* CHEMICAL flask: a bouncy ball with gravity. Hold it, or tap it four times
   in a row, and the mixture turns into a rainbow that pours out of the neck */
const chemical = {
  label: 'Chemical flask doodle',
  Drawing: FlaskDoodle,
  bubble: 'hold me, or tap me 4 times',
  origin: '50% 92%',
  drag: true,
  init(s, c) {
    startBottomRight(s, c);
    s.vx = 0;
    s.vy = 0;
    s.rest = 1.2;
    s.sq = 0;
    s.brew = 0;
    s.taps = [];
  },
  step(s, dt, c) {
    if (s.holding) {
      // Held still: shake harder as it brews, then let the rainbow out
      s.brew = Math.min(1, s.brew + dt / 0.95);
      const j = 0.5 + s.brew * 3.2;
      s.ox = (Math.random() - 0.5) * j;
      s.oy = (Math.random() - 0.5) * j;
      s.rot = ease(s.rot, 0, dt * 10);
      s.sq = ease(s.sq, 0, dt * 9);
      s.sx = 1 + s.sq + s.brew * 0.05;
      s.sy = 1 - s.sq - s.brew * 0.03;
      c.mood({ brew: Math.floor(s.brew * 4) });
      if (s.brew >= 1) {
        s.poured = true;
        c.rainbow?.pour(...flaskMouth(s, c));
      }
      return;
    }
    s.ox = 0;
    s.oy = 0;
    s.taps = s.taps.filter((t) => c.now - t < 5);
    if (s.glow > 0) {
      s.glow -= dt;
      c.mood({ brew: 4 });
    } else {
      s.brew = Math.max(0, s.brew - dt * 1.4);
      c.mood({ brew: Math.max(Math.ceil(s.brew * 4), Math.min(3, s.taps.length)) });
    }
    const scr = c.scroll;
    if (!c.hot && Math.abs(scr.dy) > 0.3) {
      s.vy -= clamp(scr.dy * 5.8, -190, 190);
      if (Math.abs(scr.vy) > 260) {
        s.vx += clamp(scr.dy * 1.1, -48, 48);
      }
    }
    s.vy += 1700 * dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    let onFloor = false;
    if (s.y >= c.b.maxY) {
      s.y = c.b.maxY;
      if (s.vy > 160) {
        s.sq = Math.min(0.3, s.vy / 2800);
        s.vy = -s.vy * 0.66;
        s.vx *= 0.9;
      } else {
        s.vy = 0;
        onFloor = true;
      }
    }
    if (s.y < c.b.minY) {
      s.y = c.b.minY;
      s.vy = Math.abs(s.vy) * 0.5;
    }
    if (s.x < c.b.minX) {
      s.x = c.b.minX;
      s.vx = Math.abs(s.vx) * 0.8;
    }
    if (s.x > c.b.maxX) {
      s.x = c.b.maxX;
      s.vx = -Math.abs(s.vx) * 0.8;
    }
    if (onFloor) {
      s.vx *= Math.exp(-5 * dt);
      s.rest -= dt;
      if (s.rest <= 0) {
        s.vy = -rand(520, 820);
        s.vx = rand(140, 300) * (Math.random() < 0.5 ? -1 : 1);
        s.rest = rand(1.4, 3.2);
      }
    }
    s.sq = ease(s.sq, 0, dt * 9);
    s.sx = 1 + s.sq;
    s.sy = 1 - s.sq;
    s.rot = ease(s.rot, onFloor ? 0 : clamp(s.vx * 0.05, -20, 20), dt * 8);
  },
  down(s) {
    s.holding = true;
    s.poured = false;
    s.brew = 0;
    s.glow = 0;
    s.vx = 0;
    s.vy = 0;
  },
  up(s, p, c) {
    s.holding = false;
    s.rest = 2.4;
    if (!s.poured) return s.brew > 0.35;
    c.rainbow?.stop();
    s.glow = 0.9;
    s.brew = 1;
    return true;
  },
  tap(s, c) {
    s.brew = 0;
    s.taps.push(c.now);
    if (s.taps.length >= 4) {
      s.taps = [];
      s.glow = 2.8;
      s.rest = 4;
      s.vy = 0;
      s.vx = 0;
      s.sq = 0.26;
      c.rainbow?.burst(...flaskMouth(s, c));
      return;
    }
    // Small hops, so the next tap can still land
    s.vy = -430;
    s.vx = rand(-60, 60);
    s.rest = 2.4;
  },
};

export default chemical;
