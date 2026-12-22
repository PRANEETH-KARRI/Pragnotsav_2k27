import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { createFlaskRainbow } from './flaskRainbow';

/*
 * Hand-drawn doodle buddies, one per department, shown only on that
 * department's own page. Each one has its own character AND its own way to play:
 *
 *   CSE       robot        follows your cursor like a pet, waves when tapped
 *   CSM       AI chat buddy floats around the screen, follows your cursor, looks at you, tap = burst
 *   MECH      race car     drag it back and let go to launch it (tap = rev + zoom), faces your cursor
 *   ECE       satellite    orbits your cursor; dish tracks you; tap = signal burst
 *   EEE       battery      press and hold to charge, release to ricochet around
 *   CHEMICAL  flask        bounces with gravity; hold it, or tap it a few times, and a rainbow pours out
 *   IT        paper plane  flies away from your cursor; catch it to make it loop
 *   CSD       data drone   hovers across the screen, scans your cursor, tap = spin wobble
 *   CIVIL     crane truck  drives along the floor; tap drops blocks that stack, turns toward you
 *
 * Every drawing lives in a 160 x 100 viewBox. `look` is the cursor position in
 * those units (it can be outside the box), `hot` means the pointer is on it,
 * `mood` is a small bag of flags each department's brain sets.
 */

const VB_W = 160;
const VB_H = 100;

const DOODLE_META = {
  cse: 'CSE robot doodle',
  csm: 'CSM AI chat buddy doodle',
  mech: 'Mechanical race car doodle',
  ece: 'ECE satellite doodle',
  eee: 'EEE battery doodle',
  chemical: 'Chemical flask doodle',
  it: 'IT paper plane doodle',
  csd: 'CSD data drone doodle',
  civil: 'Civil crane truck doodle',
};

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function ease(from, to, k) {
  return from + (to - from) * Math.min(1, k);
}

/* Eases an angle (degrees) the short way round */
function easeAngle(cur, target, k) {
  const diff = ((((target - cur) % 360) + 540) % 360) - 180;
  return cur + diff * Math.min(1, k);
}

function usePrefersReducedMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduce(mq.matches);
    const onChange = (e) => setReduce(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduce;
}

/* A short "pop" word that floats up and fades. Counter-flipped when the doodle faces left. */
function PopWord({ clicks, x, y, words, flip = false }) {
  if (clicks === 0) return null;
  return (
    <g transform={flip ? `translate(${2 * x} 0) scale(-1 1)` : undefined}>
      <text key={clicks} x={x} y={y} textAnchor="middle" className="d-scribble doodle-pop">
        {words[clicks % words.length]}
      </text>
    </g>
  );
}

/* ================================ DRAWINGS ================================ */

/* ---------- CSE: little robot on treads ---------- */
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

/* ---------- CSM: floating AI chat buddy that follows your cursor ---------- */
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

/* ---------- MECH: race car (drawn facing right) ---------- */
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

/* ---------- ECE: satellite whose dish tracks your cursor ---------- */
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

/* ---------- EEE: battery buddy whose cells fill while you hold it ---------- */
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

/* ---------- CHEMICAL: bubbling flask with a face ---------- */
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

/* ---------- IT: paper plane (drawn facing right) ---------- */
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

/* ---------- CSD: hovering data drone that scans your cursor ---------- */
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

/* ---------- CIVIL: mobile crane truck (drawn facing right) ---------- */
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

const ENGINE_MAP = {
  cse: RobotDoodle,
  csm: NeuralBotDoodle,
  mech: RaceCarDoodle,
  ece: SatelliteDoodle,
  eee: BatteryDoodle,
  chemical: FlaskDoodle,
  it: PlaneDoodle,
  csd: DataDroneDoodle,
  civil: CraneTruckDoodle,
};

/* The drawing, wrapped in a "rough pencil" filter that jitters while hovered */
function DoodleArt({ deptId, look, hot, clicks, mood }) {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const ids = { rough: `doodle-rough-${rawId}`, clip: `doodle-clip-${rawId}`, brew: `doodle-brew-${rawId}` };
  const reduceMotion = usePrefersReducedMotion();
  const Engine = ENGINE_MAP[deptId] || RobotDoodle;

  return (
    <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="dept-doodle__svg" aria-hidden="true">
      <defs>
        <filter id={ids.rough} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="2">
            {hot && !reduceMotion && (
              <animate attributeName="seed" values="2;6;9;4" dur="0.6s" calcMode="discrete" repeatCount="indefinite" />
            )}
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" scale="2.4" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
      <g filter={`url(#${ids.rough})`}>
        <Engine look={look} hot={hot} clicks={clicks} mood={mood} ids={ids} />
      </g>
    </svg>
  );
}

/* ================================ REACTIONS ================================ */

/* Quick body animations, played with the Web Animations API on the inner "react" layer */
const REACTIONS = {
  pulse: [
    [
      { transform: 'scale(1)' },
      { transform: 'scale(1.16)' },
      { transform: 'scale(0.92)' },
      { transform: 'scale(1.06)' },
      { transform: 'scale(1)' },
    ],
    540,
  ],
  flash: [
    [
      { transform: 'scale(1)', filter: 'brightness(1)' },
      { transform: 'scale(1.18)', filter: 'brightness(1.9) saturate(1.5)', offset: 0.3 },
      { transform: 'scale(1)', filter: 'brightness(1)' },
    ],
    560,
  ],
  zap: [
    [
      { transform: 'translateX(0)', filter: 'brightness(1)' },
      { transform: 'translateX(-4px) rotate(-4deg)', filter: 'brightness(1.8)' },
      { transform: 'translateX(4px) rotate(4deg)', filter: 'brightness(1.2)' },
      { transform: 'translateX(-3px) rotate(-3deg)', filter: 'brightness(1.8)' },
      { transform: 'translateX(0)', filter: 'brightness(1)' },
    ],
    340,
  ],
  loop: [
    [
      { transform: 'translateY(0) rotate(0deg)' },
      { transform: 'translateY(-24px) rotate(-180deg)' },
      { transform: 'translateY(0) rotate(-360deg)' },
    ],
    760,
  ],
  shuffle: [
    [
      { transform: 'scale(1, 1)' },
      { transform: 'scale(1.18, 0.68)' },
      { transform: 'scale(0.84, 1.2)' },
      { transform: 'scale(1.06, 0.94)' },
      { transform: 'scale(1, 1)' },
    ],
    480,
  ],
  stomp: [
    [
      { transform: 'translate(0, 0) scale(1, 1)' },
      { transform: 'translate(0, -6px) scale(0.97, 1.04)', offset: 0.35 },
      { transform: 'translate(0, 2px) scale(1.08, 0.9)', offset: 0.55 },
      { transform: 'translate(-2px, 0) scale(1, 1)', offset: 0.75 },
      { transform: 'translate(0, 0) scale(1, 1)' },
    ],
    520,
  ],
};

function playReaction(el, name) {
  const r = REACTIONS[name];
  if (!el || !el.animate || !r) return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  el.getAnimations().forEach((a) => a.cancel());
  el.animate(r[0], { duration: r[1], easing: 'ease-out' });
}

/* ================================ BRAINS ================================
 * Each brain moves its doodle. State `s` holds position (s.x, s.y = top-left
 * in viewport px) plus pose (ox, oy, rot, sx, sy, facing). `c` is the context:
 *   c.b      bounds for the top-left corner { minX, maxX, minY, maxY }
 *   c.w/c.h  doodle size, c.vw/c.vh viewport size
 *   c.mouse  { x, y, vx, vy, recent, moving } (viewport px)
 *   c.hot    pointer is on the doodle
 *   c.mood() set drawing flags, c.react() play a reaction, c.dropBlock(),
 *   c.rainbow the flask's rainbow (chemical only)
 * Optional: down/move/up for press-and-drag, key for keyboard activation.
 */

function moveToward(s, dt, speed) {
  const dx = s.tx - s.x;
  const dy = s.ty - s.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 1.5) return false;
  const v = Math.min(dist, speed * dt * (dist < 40 ? Math.max(0.3, dist / 40) : 1));
  s.x += (dx / dist) * v;
  s.y += (dy / dist) * v;
  if (Math.abs(dx) > 1) s.dirX = Math.sign(dx);
  return true;
}

/* Strolls to random spots, pausing between them. Returns true while moving. */
function idleWander(s, dt, c, speed, floorOnly = false) {
  const moving = moveToward(s, dt, speed);
  if (!moving) {
    s.wait -= dt;
    if (s.wait <= 0) {
      s.tx = rand(c.b.minX, c.b.maxX);
      s.ty = floorOnly ? c.b.maxY : rand(c.b.minY, c.b.maxY);
      s.wait = rand(0.8, 2.6);
    }
  }
  return moving;
}

function applyFloatScroll(s, c, factor = 0.26) {
  if (c.hot || Math.abs(c.scroll.dy) < 0.2) return false;
  const shift = c.scroll.dy * factor;
  s.y = clamp(s.y - shift, c.b.minY, c.b.maxY);
  s.ty = clamp(s.ty - shift * 0.45, c.b.minY, c.b.maxY);
  return true;
}

/* Screen position of the flask's opening, from its place in the drawing */
function flaskMouth(s, c) {
  return [s.x + c.w * 0.5, s.y + c.h * 0.13];
}

function startBottomRight(s, c) {
  s.x = clamp(c.b.maxX - 56, c.b.minX, c.b.maxX);
  s.y = c.b.maxY;
  s.tx = s.x;
  s.ty = s.y;
}

const BRAINS = {
  /* CSE robot: a pet that comes to your cursor and waits to be tapped */
  cse: {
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
  },

  /* CSM neural bot: floaty AI buddy that trails your cursor and beams when tapped */
  csm: {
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
  },

  /* MECH race car: drag it back and let go to launch it */
  mech: {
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
  },

  /* ECE satellite: orbits your cursor and slows down when you reach for it */
  ece: {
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
  },

  /* EEE battery: press and hold to charge, let go to ricochet off the walls */
  eee: {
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
      BRAINS.eee.up(s, null, c);
    },
  },

  /* CHEMICAL flask: a bouncy ball with gravity. Hold it, or tap it four times
     in a row, and the mixture turns into a rainbow that pours out of the neck */
  chemical: {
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
  },

  /* IT paper plane: glides around and flies away from your cursor */
  it: {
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
  },

  /* CSD data drone: hovers near your cursor and scans it for insights */
  csd: {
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
  },

  /* CIVIL crane truck: drives along the floor; tap to drop a block that stacks */
  civil: {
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
  },
};

/* ================================ ENGINE ================================ */

/* Runs a brain every frame and wires up press / drag / tap / keyboard */
function useRoamer({ brain, enabled, elRef, poseRef, reactRef, hotRef, onMood, onLook, onPress, onTapped, dropBlock, rainbowRef }) {
  const reduceMotion = usePrefersReducedMotion();
  const mouseRef = useRef({ x: -9999, y: -9999, vx: 0, vy: 0, t: -99, seen: false });
  const sRef = useRef(null);
  const cRef = useRef(null);
  const pressRef = useRef(null);

  /* Global cursor / touch tracking (for following, orbiting, fleeing, brushing) */
  useEffect(() => {
    function track(e) {
      const m = mouseRef.current;
      const now = performance.now() / 1000;
      const gap = Math.max(0.008, now - m.t);
      if (m.seen && gap < 0.2) {
        m.vx = ease(m.vx, (e.clientX - m.x) / gap, 0.5);
        m.vy = ease(m.vy, (e.clientY - m.y) / gap, 0.5);
      } else {
        m.vx = 0;
        m.vy = 0;
      }
      m.x = e.clientX;
      m.y = e.clientY;
      m.t = now;
      m.seen = true;
    }
    window.addEventListener('pointermove', track, { passive: true });
    window.addEventListener('pointerdown', track, { passive: true });
    return () => {
      window.removeEventListener('pointermove', track);
      window.removeEventListener('pointerdown', track);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;
    const el = elRef.current;
    const pose = poseRef.current;
    if (!el || !pose) return undefined;

    const s = { x: 0, y: 0, tx: 0, ty: 0, ox: 0, oy: 0, hop: 0, hv: 0, rot: 0, sx: 1, sy: 1, facing: 1, dirX: 0, t: 0, wait: 1 };
    const scrollState = {
      y: typeof window !== 'undefined' ? window.scrollY || window.pageYOffset || 0 : 0,
      vy: 0,
      t: -99,
      seen: false,
    };
    const c = {
      b: null,
      w: 0,
      h: 0,
      vw: 0,
      vh: 0,
      now: 0,
      hot: false,
      mouse: { x: -9999, y: -9999, vx: 0, vy: 0, recent: false, moving: false },
      scroll: { y: scrollState.y, dy: 0, vy: 0, scrolling: false, recent: false, dir: 0 },
      mood: onMood,
      react: (name) => playReaction(reactRef.current, name),
      dropBlock,
      get rainbow() {
        return rainbowRef.current;
      },
    };
    sRef.current = s;
    cRef.current = c;

    function onWindowScroll() {
      scrollState.t = performance.now() / 1000;
      scrollState.seen = true;
    }

    function measure(clampPos = false) {
      c.w = el.offsetWidth || 120;
      c.h = el.offsetHeight || 75;
      c.vw = document.documentElement.clientWidth || window.innerWidth;
      c.vh = window.visualViewport?.height || window.innerHeight;
      const topSafe = c.vw <= 1024 ? 116 : 88;
      const padX = c.vw <= 480 ? 12 : 14;
      const padBottom = c.vw <= 480 ? 12 : 16;
      const maxX = Math.max(padX, c.vw - c.w - padX);
      const maxY = Math.max(topSafe, c.vh - c.h - padBottom);
      c.b = {
        minX: padX,
        maxX,
        minY: topSafe,
        maxY,
      };

      if (typeof s.Rb === 'number') {
        s.Rb = Math.min(120, Math.max(40, (c.vw - c.w) * 0.28));
      }

      if (clampPos) {
        s.x = clamp(s.x, c.b.minX, c.b.maxX);
        s.y = clamp(s.y, c.b.minY, c.b.maxY);
        s.tx = clamp(s.tx, c.b.minX, c.b.maxX);
        s.ty = clamp(s.ty, c.b.minY, c.b.maxY);
        if (typeof s.cx === 'number') s.cx = clamp(s.cx, c.b.minX, c.b.maxX);
        if (typeof s.cy === 'number') s.cy = clamp(s.cy, c.b.minY, c.b.maxY);
        if (typeof s.gx === 'number') s.gx = clamp(s.gx, c.b.minX, c.b.maxX);
        if (typeof s.gy === 'number') s.gy = clamp(s.gy, c.b.minY, c.b.maxY);
        render();
      }
    }

    function render() {
      const flip = brain.flip && s.facing < 0 ? -1 : 1;
      el.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px, 0)`;
      // keep the speech bubble on the roomier side
      el.classList.toggle('is-left', s.x + c.w / 2 < c.vw / 2);
      pose.style.transform =
        `translate(${s.ox.toFixed(1)}px, ${(s.oy + s.hop).toFixed(1)}px) ` +
        `rotate(${s.rot.toFixed(2)}deg) scale(${(s.sx * flip).toFixed(3)}, ${s.sy.toFixed(3)})`;
    }

    function handleResize() {
      measure(true);
    }

    measure(false);
    pose.style.transformOrigin = brain.origin || '50% 60%';
    brain.init(s, c);
    render();
    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', onWindowScroll, { passive: true });
    window.visualViewport?.addEventListener('resize', handleResize);
    if (reduceMotion) {
      return () => {
        window.removeEventListener('resize', handleResize);
        window.removeEventListener('scroll', onWindowScroll);
        window.visualViewport?.removeEventListener('resize', handleResize);
      };
    }

    let raf = 0;
    let last = performance.now();
    let lastLook = 0;

    function tick(nowMs) {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (nowMs - last) / 1000);
      last = nowMs;
      if (document.hidden) return;

      const now = nowMs / 1000;
      const m = mouseRef.current;
      const sy = window.scrollY || window.pageYOffset || 0;
      const rawDy = sy - scrollState.y;
      scrollState.y = sy;
      // Cap sudden hash jumps so anchor navigation gently nudges rather than teleports
      const dy = Math.abs(rawDy) > 260 ? Math.sign(rawDy) * 32 : rawDy;
      scrollState.vy = ease(scrollState.vy, dy / Math.max(dt, 0.008), 0.35);
      if (Math.abs(dy) > 0.25) {
        scrollState.t = now;
        scrollState.seen = true;
      }

      c.now = now;
      c.hot = hotRef.current;
      c.mouse = {
        x: m.x,
        y: m.y,
        vx: m.vx,
        vy: m.vy,
        recent: m.seen && now - m.t < 4,
        moving: m.seen && now - m.t < 0.12,
      };
      c.scroll = {
        y: sy,
        dy,
        vy: scrollState.vy,
        scrolling: scrollState.seen && now - scrollState.t < 0.18,
        recent: scrollState.seen && now - scrollState.t < 0.9,
        dir: Math.abs(scrollState.vy) > 12 ? Math.sign(scrollState.vy) : 0,
      };

      brain.step(s, dt, c);
      s.x = clamp(s.x, c.b.minX, c.b.maxX);
      s.y = clamp(s.y, c.b.minY, c.b.maxY);

      // shared little hop (used by taps)
      if (s.hv !== 0 || s.hop < 0) {
        s.hv += 1500 * dt;
        s.hop += s.hv * dt;
        if (s.hop >= 0) {
          s.hop = 0;
          s.hv = 0;
        }
      }
      render();

      // where the cursor (or active scroll breeze) is, in the drawing's own units
      if (now - lastLook > 0.08 && (m.seen || c.scroll.scrolling)) {
        lastLook = now;
        let lx = m.seen ? ((m.x - s.x) / c.w) * VB_W : VB_W / 2;
        const ly = m.seen
          ? ((m.y - s.y) / c.h) * VB_H
          : VB_H / 2 + clamp(c.scroll.vy * 0.06, -55, 55);
        if (brain.flip && s.facing < 0) lx = VB_W - lx;
        onLook(lx, ly);
      }
    }

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', onWindowScroll);
      window.visualViewport?.removeEventListener('resize', handleResize);
    };
  }, [brain, enabled, elRef, poseRef, reactRef, hotRef, onMood, onLook, dropBlock, rainbowRef, reduceMotion]);

  const tap = useCallback(() => {
    const s = sRef.current;
    const c = cRef.current;
    if (!s || !c) return;
    brain.tap(s, c);
    onTapped();
  }, [brain, onTapped]);

  const handlers = {
    onPointerDown(e) {
      if (e.button) return;
      const s = sRef.current;
      if (!s) return;
      pressRef.current = { x: e.clientX, y: e.clientY, moved: 0 };
      onPress();
      if (brain.down) {
        e.currentTarget.setPointerCapture?.(e.pointerId);
        brain.down(s, { x: e.clientX, y: e.clientY }, cRef.current);
      }
    },
    onPointerMove(e) {
      const p = pressRef.current;
      if (!p) return;
      p.moved = Math.max(p.moved, Math.hypot(e.clientX - p.x, e.clientY - p.y));
      if (brain.move) brain.move(sRef.current, { x: e.clientX, y: e.clientY }, cRef.current);
    },
    onPointerUp(e) {
      const p = pressRef.current;
      pressRef.current = null;
      if (!p) return;
      const consumed = brain.up ? brain.up(sRef.current, { x: e.clientX, y: e.clientY }, cRef.current) : false;
      if (!consumed && p.moved < 10) tap();
    },
    onPointerCancel(e) {
      if (!pressRef.current) return;
      pressRef.current = null;
      if (brain.up) brain.up(sRef.current, { x: e.clientX, y: e.clientY }, cRef.current);
    },
    onKeyDown(e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      const s = sRef.current;
      const c = cRef.current;
      if (!s || !c) return;
      if (brain.key) {
        brain.key(s, c);
        onTapped();
      } else {
        tap();
      }
    },
  };

  return handlers;
}

/* ================================ COMPONENT ================================ */

const HIDE_KEY = 'pragnotsav-roamer-hidden';
const BLOCK_W = 26;
const BLOCK_H = 18;

export function RoamingDoodle({ deptId, accent }) {
  const brain = BRAINS[deptId] || BRAINS.cse;
  const label = DOODLE_META[deptId] || DOODLE_META.cse;
  const walkerRef = useRef(null);
  const poseRef = useRef(null);
  const reactRef = useRef(null);
  const hotRef = useRef(false);
  const moodRef = useRef({});
  const blocksRef = useRef([]);
  const rainbowCanvasRef = useRef(null);
  const rainbowRef = useRef(null);
  const clearTimer = useRef(0);

  const [hidden, setHidden] = useState(() => {
    try {
      return sessionStorage.getItem(HIDE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [showBubble, setShowBubble] = useState(true);
  const [hot, setHot] = useState(false);
  const [clicks, setClicks] = useState(0);
  const [mood, setMood] = useState({});
  const [look, setLook] = useState({ x: VB_W / 2, y: VB_H / 2 });
  const [blocks, setBlocks] = useState([]);

  useEffect(() => {
    const t = setTimeout(() => setShowBubble(false), 6000);
    return () => clearTimeout(t);
  }, [deptId]);

  useEffect(() => {
    function clampBlocksToViewport() {
      if (!blocksRef.current.length) return;
      const vw = document.documentElement.clientWidth || window.innerWidth;
      const vh = window.visualViewport?.height || window.innerHeight;
      const maxX = Math.max(12, vw - BLOCK_W - 12);
      const next = blocksRef.current.map((b) => ({
        ...b,
        x: clamp(b.x, 12, maxX),
        top: Math.min(b.top, vh - 6 - BLOCK_H),
      }));
      blocksRef.current = next;
      setBlocks(next);
    }
    window.addEventListener('resize', clampBlocksToViewport);
    return () => {
      clearTimeout(clearTimer.current);
      window.removeEventListener('resize', clampBlocksToViewport);
    };
  }, []);

  useEffect(() => {
    const canvas = rainbowCanvasRef.current;
    if (!canvas) return undefined;
    const rainbow = createFlaskRainbow(canvas);
    rainbowRef.current = rainbow;
    return () => {
      rainbow.dispose();
      rainbowRef.current = null;
    };
  }, [deptId, hidden]);

  const setHotBoth = useCallback((value) => {
    hotRef.current = value;
    setHot(value);
  }, []);

  /* Only re-render when a mood flag actually changes */
  const onMood = useCallback((patch) => {
    const cur = moodRef.current;
    const changed = Object.keys(patch).some((k) => cur[k] !== patch[k]);
    if (!changed) return;
    moodRef.current = { ...cur, ...patch };
    setMood(moodRef.current);
  }, []);

  const onLook = useCallback((x, y) => {
    setLook((prev) => (Math.abs(prev.x - x) < 2 && Math.abs(prev.y - y) < 2 ? prev : { x, y }));
  }, []);

  const onPress = useCallback(() => setShowBubble(false), []);

  const onTapped = useCallback(() => {
    setShowBubble(false);
    setClicks((n) => n + 1);
  }, []);

  /* Civil: blocks dropped by the crane stack up on the bottom of the screen */
  const commitBlocks = useCallback((next) => {
    blocksRef.current = next;
    setBlocks(next);
  }, []);

  const tumbleBlocks = useCallback(() => {
    if (!blocksRef.current.length) return;
    commitBlocks(blocksRef.current.map((b) => ({ ...b, tumble: true })));
    setTimeout(() => commitBlocks([]), 700);
  }, [commitBlocks]);

  const dropBlock = useCallback(
    (hx, hy) => {
      const cur = blocksRef.current;
      if (cur.some((b) => b.tumble)) return;
      const vw = document.documentElement.clientWidth || window.innerWidth;
      const vh = window.visualViewport?.height || window.innerHeight;
      const rawCol = Math.round((hx - BLOCK_W / 2) / BLOCK_W) * BLOCK_W;
      const col = clamp(rawCol, 12, Math.max(12, vw - BLOCK_W - 12));
      const level = cur.filter((b) => b.x === col).length;
      if (cur.length >= 10 || level >= 6) {
        tumbleBlocks();
        return;
      }
      const top = vh - 6 - BLOCK_H * (level + 1);
      commitBlocks([...cur, { id: `${Date.now()}-${cur.length}`, x: col, top, fall: Math.max(0, top - hy) }]);
      clearTimeout(clearTimer.current);
      clearTimer.current = setTimeout(tumbleBlocks, 15000);
    },
    [commitBlocks, tumbleBlocks]
  );

  const handlers = useRoamer({
    brain,
    enabled: !hidden,
    elRef: walkerRef,
    poseRef,
    reactRef,
    hotRef,
    onMood,
    onLook,
    onPress,
    onTapped,
    dropBlock,
    rainbowRef,
  });

  function hide(e) {
    e.stopPropagation();
    setHidden(true);
    commitBlocks([]);
    try {
      sessionStorage.setItem(HIDE_KEY, '1');
    } catch {
      /* storage unavailable: hide for this view only */
    }
  }

  if (hidden) return null;

  return createPortal(
    <>
      {deptId === 'chemical' && <canvas ref={rainbowCanvasRef} className="doodle-rainbow" aria-hidden="true" />}
      {blocks.length > 0 && (
        <div className="doodle-blocks" aria-hidden="true" style={{ '--dept-accent': accent }}>
          {blocks.map((b) => (
            <span
              key={b.id}
              className={`doodle-block ${b.tumble ? 'is-tumbling' : ''}`}
              style={{ left: b.x, top: b.top, '--fall': `${b.fall}px` }}
            />
          ))}
        </div>
      )}
      <div
        ref={walkerRef}
        className={`doodle-roamer ${hot ? 'is-hot' : ''}`}
        data-dept={deptId}
        style={{ '--dept-accent': accent }}
      >
        {showBubble && <span className="doodle-roamer__bubble">{brain.bubble}</span>}
        <div
          className="doodle-roamer__body"
          role="button"
          tabIndex={0}
          aria-label={`${label}: ${brain.bubble}`}
          style={brain.drag ? { touchAction: 'none' } : undefined}
          onPointerEnter={() => setHotBoth(true)}
          onPointerLeave={() => setHotBoth(false)}
          {...handlers}
        >
          <div ref={poseRef} className="doodle-pose">
            <div ref={reactRef} className="doodle-react">
              <DoodleArt deptId={deptId} look={look} hot={hot} clicks={clicks} mood={mood} />
            </div>
          </div>
        </div>
        <button type="button" className="doodle-roamer__close" onClick={hide} aria-label="Hide the doodle">
          <svg viewBox="0 0 12 12" aria-hidden="true">
            <path d="M2 2 L10 10 M10 2 L2 10" />
          </svg>
        </button>
      </div>
    </>,
    document.body
  );
}
