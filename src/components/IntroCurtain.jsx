import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useContent } from '../content/ContentContext';
import { drawFlame } from './intro/flame';

/*
 * First-visit intro for Pragnotsav 2K27. This overlay only holds what sits on
 * top of the 3D film (see CampusStage and intro/campusScene.js):
 *
 *  1. The opening: the Pragnotsav lamp is lit in the dark. Pure CSS motion, so
 *     it appears at once and stays smooth while the 3D loads behind it.
 *  2. The film: flame in the bird's eye, the branch, a flight along the campus,
 *     a burst through the clouds.
 *  3. The fest name fills the screen with the campus showing only through the
 *     letters, which then grow past the camera.
 *  4. The bird lands by the lamp at the main gate and that view simply becomes
 *     the home page.
 */
const NO_3D_MS = 2900; // length of the lamp-only version
const MAX_WAIT_MS = 11000; // never hold a visitor longer than this

const ease = (t) => t * t * (3 - 2 * t);
const span = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));

/* The name as a stencil: everything is dark except the letters. */
function drawStencil(canvas, word, t, cut) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const g = canvas.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.globalCompositeOperation = 'source-over';
  g.clearRect(0, 0, w, h);
  if (t < cut.name || t > cut.dive) return;

  // Two lines on tall screens so the letters stay big
  const lines = w / h < 0.85 && word.length > 6 ? [word.slice(0, Math.ceil(word.length / 2)), word.slice(Math.ceil(word.length / 2))] : [word];
  const setFont = (px) => {
    g.font = `800 ${px}px "Bricolage Grotesque", "Arial Black", sans-serif`;
  };
  setFont(100);
  g.textAlign = 'left';
  g.textBaseline = 'alphabetic';
  const widest = Math.max(...lines.map((line) => g.measureText(line).width));
  const px = Math.min(((w * 0.94) / widest) * 100, (h * 0.62) / lines.length);
  setFont(px);
  const lineH = px * 0.86;
  const cap = px * 0.7;
  const top = h / 2 - ((lines.length - 1) * lineH + cap) / 2;

  // Grow about the solid stem of the T, so the letter opens over the camera
  let anchorX = w / 2;
  let anchorY = h / 2;
  lines.forEach((line, i) => {
    const at = line.lastIndexOf('T');
    if (at < 0) return;
    const left = w / 2 - g.measureText(line).width / 2;
    anchorX = left + g.measureText(line.slice(0, at)).width + g.measureText('T').width / 2;
    anchorY = top + i * lineH + cap * 0.16;
  });
  const settle = 1.06 - 0.06 * ease(span(t, cut.name, cut.grow));
  const grow = span(t, cut.grow, cut.dive);
  const scale = settle * Math.exp(grow * grow * 4.6);
  const pull = ease(span(t, cut.grow, cut.dive - 0.1));

  g.globalAlpha = 1 - span(grow, 0.82, 1);
  g.fillStyle = '#050307';
  g.fillRect(0, 0, w, h);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'destination-out';
  g.save();
  g.translate(anchorX + (w / 2 - anchorX) * pull, anchorY + (h / 2 - anchorY) * pull);
  g.scale(scale, scale);
  g.translate(-anchorX, -anchorY);
  g.fillStyle = `rgba(0, 0, 0, ${span(t, cut.name, cut.name + 0.16)})`;
  lines.forEach((line, i) => {
    g.fillText(line, w / 2 - g.measureText(line).width / 2, top + i * lineH + cap);
  });
  g.restore();
}

export default function IntroCurtain({ frameRef, rolling, failed, onSkip, onDone }) {
  const { content } = useContent();
  const { meta } = content;
  const flameRef = useRef(null);
  const stencilRef = useRef(null);
  const [leaving, setLeaving] = useState(false);
  const word = String(meta.name || 'Pragnotsav').trim().split(/\s+/)[0].toUpperCase();

  useLayoutEffect(() => {
    const flame = flameRef.current;
    if (!flame) return;
    flame.width = 384;
    flame.height = 512;
    drawFlame(flame.getContext('2d'), 384, 512);
  }, []);

  // The stage calls this for every film frame
  useEffect(() => {
    frameRef.current = (t, cut) => {
      if (stencilRef.current) drawStencil(stencilRef.current, word, t, cut);
    };
    return () => {
      frameRef.current = null;
    };
  }, [frameRef, word]);

  // Without 3D the lamp alone is the intro
  useEffect(() => {
    if (rolling) return undefined;
    const timer = window.setTimeout(() => setLeaving(true), failed ? NO_3D_MS : MAX_WAIT_MS);
    return () => window.clearTimeout(timer);
  }, [failed, rolling]);
  useEffect(() => {
    if (!leaving) return undefined;
    const timer = window.setTimeout(onDone, 480);
    return () => window.clearTimeout(timer);
  }, [leaving, onDone]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onSkip();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onSkip]);

  return createPortal(
    <div
      className={`intro${rolling ? ' is-rolling' : ''}${leaving ? ' is-leaving' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={`${meta.name} intro`}
    >
      <canvas className="intro__stencil" ref={stencilRef} aria-hidden="true" />
      <div className="intro__opening" aria-hidden="true">
        <div className="intro__glow" />
        {/* The bowl from the Pragnotsav logo, in brass */}
        <svg className="intro__lamp" viewBox="0 0 240 100" fill="none">
          <defs>
            <linearGradient id="lamp-body" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffd98a" />
              <stop offset="0.3" stopColor="#c77f2a" />
              <stop offset="0.62" stopColor="#6d3b12" />
              <stop offset="1" stopColor="#2a1206" />
            </linearGradient>
            <radialGradient id="lamp-oil" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#fff0bd" />
              <stop offset="0.4" stopColor="#f09a35" />
              <stop offset="1" stopColor="#5e2a0a" />
            </radialGradient>
          </defs>
          <path d="M8 24 C22 72 74 92 120 92 C166 92 218 72 232 24 C206 44 160 50 120 50 C80 50 34 44 8 24 Z" fill="url(#lamp-body)" />
          <ellipse cx="120" cy="28" rx="104" ry="17" fill="#3a1a08" />
          <ellipse cx="120" cy="29" rx="96" ry="13.5" fill="url(#lamp-oil)" />
          <path d="M8 24 C34 44 80 50 120 50 C160 50 206 44 232 24" stroke="#ffe6ae" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M44 62 C66 78 96 84 120 84" stroke="#ffd58c" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
          <path d="M92 91 L148 91 L156 98 L84 98 Z" fill="#7a4415" />
        </svg>
        <div className="intro__flame">
          <canvas ref={flameRef} />
        </div>
        <p className="intro__motto">{meta.motto}</p>
      </div>
      <button type="button" className="intro__skip" onClick={onSkip}>
        Skip intro
      </button>
    </div>,
    document.body
  );
}
