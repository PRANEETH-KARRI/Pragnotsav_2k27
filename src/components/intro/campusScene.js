import * as THREE from 'three';
import { createBird } from './bird.js';
import { drawFlame } from './flame.js';

/*
 * Real-time 3D stage for the intro and the home page backdrop: the ANITS
 * Sangivalasa campus at sunset, modelled after reference photos, with the
 * Pragnotsav bird (./bird.js) as the guide.
 *  - Main block: long white front with blue framed bays of grey vertical fins,
 *    red accent strips, a taller central tower (red strip flanked by dark glass),
 *    a blue entrance canopy and white "ANITS" letters on the roof.
 *  - Behind it: parallel rows of wings joined by a central spine, solar panels
 *    on the roofs and tree-filled courtyards.
 *  - Salmon / beige older blocks around, green hills on the northern horizon.
 *  - Main gate: white portal beam carrying the fest name, logo pillar
 *    (Estd. 2001), red and blue pillars, maroon gates, signboard, palms.
 *
 * Units are metres. North is -z, the gate and main road lie to the south (+z).
 * Everything on screen is a pure function of the intro time (see seek), so any
 * frame can be reproduced exactly.
 */

const rand = (min, max) => min + Math.random() * (max - min);

// ---------------------------------------------------------------------------
// Small value noise for terrain and texture variation
// ---------------------------------------------------------------------------
function hash2(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function valueNoise(x, y) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi);
  const b = hash2(xi + 1, yi);
  const c = hash2(xi, yi + 1);
  const d = hash2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y, octaves = 4) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i += 1) {
    sum += amp * valueNoise(x * freq, y * freq);
    freq *= 2;
    amp *= 0.5;
  }
  return sum;
}

// ---------------------------------------------------------------------------
// Canvas texture helpers
// ---------------------------------------------------------------------------
function canvasTexture(width, height, draw, { repeat = null, srgb = true } = {}) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const g = c.getContext('2d');
  draw(g, width, height);
  const tex = new THREE.CanvasTexture(c);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  return tex;
}

function speckle(g, w, h, count, colors, size = [1, 3]) {
  for (let i = 0; i < count; i += 1) {
    g.fillStyle = colors[Math.floor(Math.random() * colors.length)];
    const s = rand(size[0], size[1]);
    g.fillRect(Math.random() * w, Math.random() * h, s, s);
  }
}

// While true, the facade painters draw only the lit windows (emissive maps).
let paintLights = false;
function lightsOf(paint) {
  paintLights = true;
  try {
    return paint();
  } finally {
    paintLights = false;
  }
}

const BLUE = '#1f4fa6';
const RED = '#b7302e';
const FIN_BG = '#c6ccd5';
const FIN = '#8f99a7';

/* Window grid for a white facade section. */
function drawWindows(g, x0, x1, ppm, heightM, floors, opts = {}) {
  const fh = (heightM - 1) / floors;
  const pitch = opts.pitch || 2.6;
  const ww = opts.ww || 1.5;
  const wh = opts.wh || 1.9;
  const first = x0 + ((x1 - x0) % pitch) / 2 + (pitch - ww) / 2;
  for (let f = 0; f < floors; f += 1) {
    const yTop = heightM - (f + 1) * fh + (fh - wh) * 0.55;
    for (let x = first; x + ww <= x1 + 0.01; x += pitch) {
      const px = x * ppm;
      const py = yTop * ppm;
      if (paintLights) {
        const lit = hash2(Math.round(x * 3.1) + floors * 7, f * 5.7 + pitch);
        if (lit > 0.6) {
          const k = 0.35 + (lit - 0.6) * 1.6;
          g.fillStyle = `rgba(255, ${Math.round(168 + lit * 40)}, ${Math.round(80 + lit * 50)}, ${k.toFixed(2)})`;
          g.fillRect(px, py, ww * ppm, wh * ppm);
        }
        continue;
      }
      const grad = g.createLinearGradient(px, py, px + ww * ppm, py + wh * ppm);
      grad.addColorStop(0, '#5b7088');
      grad.addColorStop(0.55, '#2c3a4b');
      grad.addColorStop(1, '#3f5065');
      const pw = ww * ppm;
      const ph = wh * ppm;
      // Rain streaks below the sill, then a recessed frame, glass and sky glint
      const streak = g.createLinearGradient(0, py + ph, 0, py + ph + 1.3 * ppm);
      streak.addColorStop(0, 'rgba(70, 60, 52, 0.26)');
      streak.addColorStop(1, 'rgba(70, 60, 52, 0)');
      g.fillStyle = streak;
      g.fillRect(px + pw * 0.06, py + ph, pw * 0.88, 1.3 * ppm);
      g.fillStyle = '#8d9299';
      g.fillRect(px - 0.09 * ppm, py - 0.09 * ppm, pw + 0.18 * ppm, ph + 0.18 * ppm);
      g.fillStyle = grad;
      g.fillRect(px, py, pw, ph);
      g.fillStyle = 'rgba(0,0,0,0.5)';
      g.fillRect(px, py, pw, 0.16 * ppm);
      g.fillRect(px, py, 0.1 * ppm, ph);
      if (hash2(x * 2.3, f * 3.1) > 0.55) {
        g.fillStyle = 'rgba(214, 196, 170, 0.3)';
        g.fillRect(px + pw * 0.54, py + 0.16 * ppm, pw * 0.44, ph * 0.72);
      }
      g.fillStyle = 'rgba(255, 214, 180, 0.16)';
      g.beginPath();
      g.moveTo(px + pw * 0.15, py + ph);
      g.lineTo(px + pw * 0.5, py);
      g.lineTo(px + pw * 0.75, py);
      g.lineTo(px + pw * 0.4, py + ph);
      g.fill();
      g.fillStyle = '#c3c7cc';
      g.fillRect(px + pw / 2 - 0.035 * ppm, py, 0.07 * ppm, ph);
      g.fillRect(px, py + ph * 0.3, pw, 0.05 * ppm);
      g.fillStyle = 'rgba(255,255,255,0.5)';
      g.fillRect(px - 0.12 * ppm, py + ph + 0.08 * ppm, pw + 0.24 * ppm, 0.07 * ppm);
    }
  }
}

/* Blue framed bay with grey vertical louvres, full height. */
function drawBlueBay(g, x0, x1, ppm, heightM) {
  if (paintLights) return;
  const top = 0.9;
  const bottom = heightM - 1.4;
  g.fillStyle = BLUE;
  g.fillRect(x0 * ppm, top * ppm, (x1 - x0) * ppm, (bottom - top) * ppm);
  const inset = 0.75;
  const ix0 = x0 + inset;
  const ix1 = x1 - inset;
  g.fillStyle = FIN_BG;
  g.fillRect(ix0 * ppm, (top + inset) * ppm, (ix1 - ix0) * ppm, (bottom - top - inset * 2) * ppm);
  g.strokeStyle = FIN;
  g.lineWidth = Math.max(1, 0.12 * ppm);
  for (let x = ix0 + 0.18; x < ix1; x += 0.34) {
    g.beginPath();
    g.moveTo(x * ppm, (top + inset) * ppm);
    g.lineTo(x * ppm, (bottom - inset) * ppm);
    g.stroke();
  }
  // Shadow inside the frame for depth
  const sh = g.createLinearGradient(ix0 * ppm, 0, (ix0 + 0.9) * ppm, 0);
  sh.addColorStop(0, 'rgba(0,0,0,0.28)');
  sh.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = sh;
  g.fillRect(ix0 * ppm, (top + inset) * ppm, 0.9 * ppm, (bottom - top - inset * 2) * ppm);
}

/* Damp patches, run-off streaks from the parapet and panel joints. */
function weather(g, w, h, ppm) {
  for (let i = 0; i < w / (ppm * 1.1); i += 1) {
    const x = Math.random() * w;
    const len = rand(0.12, 0.6) * h;
    const grad = g.createLinearGradient(0, 0, 0, len);
    grad.addColorStop(0, `rgba(58, 50, 44, ${rand(0.08, 0.24)})`);
    grad.addColorStop(1, 'rgba(58, 50, 44, 0)');
    g.fillStyle = grad;
    g.fillRect(x, 0, rand(0.08, 0.5) * ppm, len);
  }
  for (let i = 0; i < 26; i += 1) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const r = rand(1, 4) * ppm;
    const blot = g.createRadialGradient(x, y, 0, x, y, r);
    const dark = Math.random() < 0.6;
    blot.addColorStop(0, dark ? 'rgba(80, 70, 62, 0.08)' : 'rgba(255, 250, 240, 0.1)');
    blot.addColorStop(1, 'rgba(120, 110, 100, 0)');
    g.fillStyle = blot;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const damp = g.createLinearGradient(0, h - 2.6 * ppm, 0, h);
  damp.addColorStop(0, 'rgba(70, 62, 50, 0)');
  damp.addColorStop(1, 'rgba(64, 58, 46, 0.36)');
  g.fillStyle = damp;
  g.fillRect(0, h - 2.6 * ppm, w, 2.6 * ppm);
}

function facadeBase(g, w, h, ppm) {
  if (paintLights) {
    g.fillStyle = '#000000';
    g.fillRect(0, 0, w, h);
    return;
  }
  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#f4f6f8');
  grad.addColorStop(1, '#e2e6eb');
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);
  speckle(g, w, h, (w * h) / 60, ['rgba(0,0,0,0.03)', 'rgba(255,255,255,0.05)']);
  weather(g, w, h, ppm);
  // Parapet line and ground floor plinth
  g.fillStyle = 'rgba(0,0,0,0.06)';
  g.fillRect(0, 0.75 * ppm, w, 2);
  g.fillStyle = 'rgba(70,74,80,0.35)';
  g.fillRect(0, h - 0.5 * ppm, w, 0.5 * ppm);
}

/* Front facade of one main-block wing, drawn from segment list. */
function makeWingFrontTexture(segments, widthM, heightM, floors, ppm = 14) {
  return canvasTexture(Math.round(widthM * ppm), Math.round(heightM * ppm), (g, w, h) => {
    facadeBase(g, w, h, ppm);
    let x = 0;
    segments.forEach(([type, sw]) => {
      if (type === 'w') drawWindows(g, x, x + sw, ppm, heightM, floors);
      if (type === 'b') drawBlueBay(g, x, x + sw, ppm, heightM);
      if (type === 'r' && !paintLights) {
        g.fillStyle = RED;
        g.fillRect(x * ppm, 0.9 * ppm, sw * ppm, (heightM - 1.4) * ppm);
      }
      x += sw;
    });
  });
}

/* Central tower: white, red strip flanked by dark glass, small windows. */
function makeTowerTexture(widthM, heightM) {
  const ppm = 16;
  return canvasTexture(Math.round(widthM * ppm), Math.round(heightM * ppm), (g, w, h) => {
    facadeBase(g, w, h, ppm);
    const cx = widthM / 2;
    const glass = (x0, x1) => {
      if (paintLights) {
        for (let y = 1.8; y < heightM - 1.2; y += 1.6) {
          if (hash2(x0 * 3.7, y) < 0.45) continue;
          g.fillStyle = 'rgba(255, 186, 110, 0.5)';
          g.fillRect(x0 * ppm + 2, y * ppm, (x1 - x0) * ppm - 4, 1.3 * ppm);
        }
        return;
      }
      const grad = g.createLinearGradient(x0 * ppm, 0, x1 * ppm, h);
      grad.addColorStop(0, '#26303d');
      grad.addColorStop(0.5, '#3d4d61');
      grad.addColorStop(1, '#1c242e');
      g.fillStyle = grad;
      g.fillRect(x0 * ppm, 1.4 * ppm, (x1 - x0) * ppm, (heightM - 2.2) * ppm);
      g.strokeStyle = 'rgba(180,200,220,0.25)';
      g.lineWidth = 1;
      for (let y = 1.4; y < heightM - 0.8; y += 1.6) {
        g.beginPath();
        g.moveTo(x0 * ppm, y * ppm);
        g.lineTo(x1 * ppm, y * ppm);
        g.stroke();
      }
    };
    glass(cx - 6.2, cx - 3.6);
    glass(cx + 3.6, cx + 6.2);
    if (!paintLights) g.fillStyle = RED;
    if (!paintLights) g.fillRect((cx - 1.3) * ppm, 1.2 * ppm, 2.6 * ppm, (heightM - 1.6) * ppm);
    drawWindows(g, 0.6, cx - 7, ppm, heightM, 6, { pitch: 2.2, ww: 1.1, wh: 1.7 });
    drawWindows(g, cx + 7, widthM - 0.6, ppm, heightM, 6, { pitch: 2.2, ww: 1.1, wh: 1.7 });
  });
}

/* Tileable generic facade for rear wings (30 m module). */
function makeGenericFacadeTexture(heightM, floors) {
  const ppm = 10;
  const widthM = 30;
  return canvasTexture(widthM * ppm, Math.round(heightM * ppm), (g, w, h) => {
    facadeBase(g, w, h, ppm);
    drawWindows(g, 0.5, 11, ppm, heightM, floors);
    drawBlueBay(g, 11.5, 18.5, ppm, heightM);
    drawWindows(g, 19, 28, ppm, heightM, floors);
    if (!paintLights) g.fillStyle = RED;
    if (!paintLights) g.fillRect(28.4 * ppm, 0.9 * ppm, 1.2 * ppm, (heightM - 1.4) * ppm);
  });
}

function makePlainFacadeTexture(base, windowTint, heightM, floors) {
  const ppm = 8;
  const widthM = 24;
  return canvasTexture(widthM * ppm, Math.round(heightM * ppm), (g, w, h) => {
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    speckle(g, w, h, (w * h) / 40, ['rgba(0,0,0,0.04)', 'rgba(255,255,255,0.05)']);
    const fh = heightM / floors;
    for (let f = 0; f < floors; f += 1) {
      for (let x = 1; x < widthM - 1; x += 3) {
        g.fillStyle = windowTint;
        g.fillRect(x * ppm, (f * fh + fh * 0.3) * ppm, 1.6 * ppm, fh * 0.45 * ppm);
      }
      g.fillStyle = 'rgba(0,0,0,0.12)';
      g.fillRect(0, (f + 1) * fh * ppm - 2, w, 2);
    }
  });
}

function makeRoofTexture() {
  return canvasTexture(
    256,
    256,
    (g, w, h) => {
      g.fillStyle = '#c9ccce';
      g.fillRect(0, 0, w, h);
      speckle(g, w, h, 5000, ['#bfc2c5', '#d4d7d9', '#b5b9bd', '#dadcdf'], [1, 3]);
    },
    { repeat: [1, 1] }
  );
}

function makeGrassTexture() {
  return canvasTexture(
    256,
    256,
    (g, w, h) => {
      g.fillStyle = '#5f8f3e';
      g.fillRect(0, 0, w, h);
      speckle(g, w, h, 9000, ['#557f36', '#6a9a45', '#4c7330', '#77a54f', '#5a8a3a'], [1, 2.5]);
    },
    { repeat: [1, 1] }
  );
}

function makeAsphaltTexture() {
  return canvasTexture(
    128,
    128,
    (g, w, h) => {
      g.fillStyle = '#4a4d52';
      g.fillRect(0, 0, w, h);
      speckle(g, w, h, 3000, ['#3f4247', '#55585d', '#45484c'], [1, 2]);
    },
    { repeat: [1, 1] }
  );
}

function makeLettersTexture(text) {
  return canvasTexture(1024, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.font = '900 200px "Arial Black", Arial, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.lineWidth = 14;
    g.strokeStyle = '#1f4fa6';
    g.strokeText(text, w / 2, h / 2 + 8);
    g.fillStyle = '#f7f9fb';
    g.fillText(text, w / 2, h / 2 + 8);
  });
}

function makeGatePillarTexture(logo) {
  return canvasTexture(512, 1024, (g, w, h) => {
    g.fillStyle = '#eceef0';
    g.fillRect(0, 0, w, h);
    speckle(g, w, h, 5000, ['rgba(0,0,0,0.035)', 'rgba(255,255,255,0.06)']);
    weather(g, w, h, 60);
    const lh = 330;
    const lw = (lh * logo.width) / logo.height;
    g.drawImage(logo, w / 2 - lw / 2, 180, lw, lh);
    g.fillStyle = '#1b2f63';
    g.font = '700 46px Georgia, "Times New Roman", serif';
    g.textAlign = 'center';
    g.fillText('Estd. 2001', w / 2, 575);
    // Windows of the security cabin below
    g.fillStyle = '#39444f';
    g.fillRect(136, 770, 108, 96);
    g.fillRect(268, 770, 108, 96);
    g.fillStyle = 'rgba(255, 190, 120, 0.5)';
    g.fillRect(272, 774, 100, 88);
  });
}

function makeSignboardTexture(logo) {
  return canvasTexture(1024, 256, (g, w, h) => {
    g.fillStyle = '#f7f8f9';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#9aa3ad';
    g.lineWidth = 10;
    g.strokeRect(14, 14, w - 28, h - 28);
    g.fillStyle = '#1b2f57';
    g.font = '900 96px "Arial Black", Arial, sans-serif';
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.fillText('ANITS', 250, 108);
    g.drawImage(logo, 62, 34, 148, (148 * logo.height) / logo.width);
    g.font = '700 28px Arial, sans-serif';
    g.font = '700 25px Arial, sans-serif';
    g.fillText('ANIL NEERUKONDA INSTITUTE OF TECHNOLOGY & SCIENCES', 236, 196);
  });
}

function makeGateBarsTexture() {
  return canvasTexture(256, 64, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#5b2121';
    g.fillRect(0, 0, w, 6);
    g.fillRect(0, h - 6, w, 6);
    g.fillRect(0, h / 2 - 2, w, 4);
    for (let x = 4; x < w; x += 10) g.fillRect(x, 0, 3, h);
  });
}

/* "PRAGNOTSAV 2K27" lettering for the gate beam. */
function makeGateNameTexture(text) {
  return canvasTexture(1536, 128, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.font = '800 104px "Bricolage Grotesque", "Arial Black", Arial, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    if ('letterSpacing' in g) g.letterSpacing = '16px';
    const gold = g.createLinearGradient(0, 14, 0, h - 14);
    gold.addColorStop(0, '#fff0c9');
    gold.addColorStop(0.5, '#ffc765');
    gold.addColorStop(1, '#f39a2e');
    g.fillStyle = gold;
    g.fillText(text, w / 2, h / 2 + 5);
  });
}

/* A sprig of leaves for the close trees and the bird's branch. */
function makeSprigTexture() {
  return canvasTexture(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < 17; i += 1) {
      const t = i / 16;
      const side = i % 2 ? 1 : -1;
      const x = w / 2 + Math.sin(t * 3) * 12;
      const y = h - 14 - t * (h - 70);
      const a = side * (1.15 - t * 0.75) + rand(-0.15, 0.15);
      const len = 62 - t * 18;
      g.save();
      g.translate(x, y);
      g.rotate(a);
      const l = rand(0, 1);
      const leaf = g.createLinearGradient(0, 0, 0, -len);
      leaf.addColorStop(0, l > 0.5 ? '#3f5f22' : '#33521d');
      leaf.addColorStop(1, l > 0.5 ? '#86a445' : '#67883a');
      g.fillStyle = leaf;
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(len * 0.32, -len * 0.45, 0, -len);
      g.quadraticCurveTo(-len * 0.32, -len * 0.45, 0, 0);
      g.fill();
      g.strokeStyle = 'rgba(222, 236, 170, 0.45)';
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, -len * 0.92);
      g.stroke();
      g.restore();
    }
  });
}

/* Weathered paint and plaster, tinted by the material colour. */
function makePlasterTexture() {
  return canvasTexture(
    512,
    512,
    (g, w, h) => {
      g.fillStyle = '#e9e9e9';
      g.fillRect(0, 0, w, h);
      speckle(g, w, h, 16000, ['rgba(0,0,0,0.05)', 'rgba(255,255,255,0.12)', 'rgba(90,80,70,0.05)'], [1, 3]);
      weather(g, w, h, 34);
      weather(g, w, h, 60);
      for (let i = 0; i < 9; i += 1) {
        g.strokeStyle = `rgba(50, 44, 40, ${rand(0.12, 0.3)})`;
        g.lineWidth = rand(0.6, 1.4);
        let x = Math.random() * w;
        let y = Math.random() * h;
        g.beginPath();
        g.moveTo(x, y);
        for (let k = 0; k < 9; k += 1) {
          x += rand(-14, 14);
          y += rand(6, 20);
          g.lineTo(x, y);
        }
        g.stroke();
      }
    },
    { repeat: [1, 1] }
  );
}

/* Wet paving for the forecourt. Alpha stores how much water lies on it. */
function makePavingTexture() {
  const S = 1024;
  const tex = canvasTexture(
    S,
    S,
    (g, w, h) => {
      g.fillStyle = '#2b2a2c';
      g.fillRect(0, 0, w, h);
      const rows = 32;
      const bh = h / rows;
      const bw = bh * 2;
      for (let r = 0; r < rows; r += 1) {
        for (let c = -1; c < w / bw + 1; c += 1) {
          const v = 58 + Math.random() * 34;
          g.fillStyle = `rgb(${v + 5}, ${v}, ${v - 3})`;
          g.fillRect(c * bw + (r % 2) * (bw / 2) + 1.5, r * bh + 1.5, bw - 3, bh - 3);
          g.fillStyle = 'rgba(255, 240, 225, 0.09)';
          g.fillRect(c * bw + (r % 2) * (bw / 2) + 1.5, r * bh + 1.5, bw - 3, 2);
        }
      }
      speckle(g, w, h, 42000, ['rgba(0,0,0,0.16)', 'rgba(255,255,255,0.07)', 'rgba(120,96,76,0.1)'], [1, 2.6]);
    },
    { repeat: [1, 1] }
  );
  const g = tex.image.getContext('2d');
  const img = g.getImageData(0, 0, S, S);
  const L = 128;
  const mask = new Float32Array(L * L);
  for (let y = 0; y < L; y += 1) for (let x = 0; x < L; x += 1) mask[y * L + x] = tileNoise(x / L, y / L);
  const at = (x, y) => mask[(y & (L - 1)) * L + (x & (L - 1))];
  for (let y = 0; y < S; y += 1) {
    const fy = (y / S) * L;
    const yi = Math.floor(fy);
    const v = fy - yi;
    for (let x = 0; x < S; x += 1) {
      const fx = (x / S) * L;
      const xi = Math.floor(fx);
      const u = fx - xi;
      const n = (at(xi, yi) * (1 - u) + at(xi + 1, yi) * u) * (1 - v) + (at(xi, yi + 1) * (1 - u) + at(xi + 1, yi + 1) * u) * v;
      const water = Math.min(1, Math.max(0, (n - 0.47) * 7));
      const i = (y * S + x) * 4;
      const wet = 1 - water * 0.5;
      img.data[i] *= wet;
      img.data[i + 1] *= wet;
      img.data[i + 2] *= wet;
      // Never fully transparent, so the colour survives
      img.data[i + 3] = 120 + water * 135;
    }
  }
  const data = new THREE.DataTexture(new Uint8Array(img.data.buffer), S, S);
  data.colorSpace = THREE.SRGBColorSpace;
  data.wrapS = THREE.RepeatWrapping;
  data.wrapT = THREE.RepeatWrapping;
  data.generateMipmaps = true;
  data.minFilter = THREE.LinearMipmapLinearFilter;
  data.magFilter = THREE.LinearFilter;
  data.anisotropy = 8;
  data.needsUpdate = true;
  tex.dispose();
  return data;
}
const lattice = (x, y, n) => hash2((((x % n) + n) % n) * 1.31 + n, (((y % n) + n) % n) * 2.17);
function tileNoise(u, v) {
  let sum = 0;
  let amp = 0.5;
  for (let n = 5; n <= 40; n *= 2) {
    const x = u * n;
    const y = v * n;
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const f = (t) => t * t * (3 - 2 * t);
    const a = f(x - xi);
    const b = f(y - yi);
    sum += amp * ((lattice(xi, yi, n) * (1 - a) + lattice(xi + 1, yi, n) * a) * (1 - b) + (lattice(xi, yi + 1, n) * (1 - a) + lattice(xi + 1, yi + 1, n) * a) * b);
    amp *= 0.5;
  }
  return sum;
}

/* One billowing cloud bank, bright on top and shaded below. */
function makePuffTexture() {
  return canvasTexture(384, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < 150; i += 1) {
      const t = Math.random();
      const a = Math.random() * Math.PI * 2;
      const d = Math.sqrt(t);
      const x = w / 2 + Math.cos(a) * d * w * 0.34;
      const y = h * 0.56 + Math.sin(a) * d * h * (Math.sin(a) < 0 ? 0.3 : 0.16);
      const r = rand(12, 46) * (1.15 - d * 0.65);
      const lightness = Math.min(1, Math.max(0, 1 - (y - h * 0.26) / (h * 0.46)));
      const v = Math.round(166 + 89 * lightness);
      const blot = g.createRadialGradient(x, y - r * 0.2, 0, x, y, r);
      blot.addColorStop(0, `rgba(${v}, ${v - 5}, ${v - 8}, 0.34)`);
      blot.addColorStop(0.6, `rgba(${v}, ${v - 6}, ${v - 8}, 0.15)`);
      blot.addColorStop(1, `rgba(${v}, ${v - 6}, ${v - 8}, 0)`);
      g.fillStyle = blot;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
  });
}

function makeBarkTexture() {
  return canvasTexture(
    256,
    256,
    (g, w, h) => {
      g.fillStyle = '#6a4f3a';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 260; i += 1) {
        g.strokeStyle = Math.random() < 0.5 ? `rgba(30, 18, 10, ${rand(0.2, 0.6)})` : `rgba(190, 155, 120, ${rand(0.08, 0.3)})`;
        g.lineWidth = rand(1, 4);
        const x = Math.random() * w;
        const y = Math.random() * h;
        g.beginPath();
        g.moveTo(x, y);
        g.bezierCurveTo(x + rand(-7, 7), y + 20, x + rand(-7, 7), y + 45, x + rand(-5, 5), y + rand(40, 90));
        g.stroke();
      }
    },
    { repeat: [2, 5] }
  );
}

// ---------------------------------------------------------------------------
// Light moods. The sun is moved between shots the way a film crew would.
// ---------------------------------------------------------------------------
const SUNSET = {
  zenith: [0.022, 0.036, 0.13],
  midAway: [0.13, 0.066, 0.17],
  midSun: [0.4, 0.1, 0.09],
  lowAway: [0.42, 0.15, 0.115],
  lowSun: [0.98, 0.29, 0.035],
  darkAway: [0.07, 0.036, 0.085],
  darkSun: [0.15, 0.04, 0.045],
  glowAway: [0.62, 0.2, 0.14],
  glowSun: [1.3, 0.4, 0.07],
  halo: [0.85, 0.33, 0.06],
  clouds: 0.41,
};
const MOODS = {
  // Low sun from the south-west: warm raking light across the front facade
  facade: {
    dir: [-0.78, 0.27, 0.56],
    sun: '#ffa558',
    power: 4.2,
    skyLight: '#a7a0d8',
    groundLight: '#80553a',
    fill: 1.15,
    fog: '#dd9474',
    haze: 0.00055,
    exposure: 0.98,
    windows: 0.5,
    trees: '#d8a878',
    meadow: '#1c120a',
    puffs: '#ffc9a0',
    sky: SUNSET,
  },
  // Sun setting through the gate: burning sky, rim light, lamps take over
  gate: {
    dir: [0.215, 0.15, -0.965],
    sun: '#ff8a3c',
    power: 4.4,
    skyLight: '#d79a92',
    groundLight: '#7d4c36',
    fill: 1.75,
    fog: '#cf6a38',
    haze: 0.00085,
    exposure: 1.0,
    windows: 1.9,
    trees: '#b98a62',
    meadow: '#3f5a2c',
    puffs: '#ffbf92',
    sky: SUNSET,
  },
  // Light theme: a clear golden morning, sun over the visitor's shoulder
  day: {
    dir: [0.56, 0.46, 0.69],
    sun: '#ffe0b0',
    power: 3.5,
    skyLight: '#a9cdf5',
    groundLight: '#8d8058',
    fill: 1.35,
    fog: '#b9cfe2',
    haze: 0.00042,
    exposure: 0.8,
    windows: 0.0,
    trees: '#d9d6b4',
    meadow: '#000000',
    puffs: '#fff6ea',
    sky: {
      zenith: [0.05, 0.2, 0.56],
      midAway: [0.17, 0.4, 0.74],
      midSun: [0.4, 0.54, 0.7],
      lowAway: [0.62, 0.74, 0.86],
      lowSun: [1.05, 0.86, 0.62],
      darkAway: [0.5, 0.58, 0.7],
      darkSun: [0.66, 0.64, 0.66],
      glowAway: [1.12, 1.08, 1.04],
      glowSun: [1.4, 1.22, 1.0],
      halo: [0.7, 0.5, 0.28],
      clouds: 0.5,
    },
  },
};

// ---------------------------------------------------------------------------
// Scene
// ---------------------------------------------------------------------------
export function createCampusScene({ canvas, width, height, dpr, mobile, logo, title = 'PRAGNOTSAV 2K27' }) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  let pixelRatio = Math.min(dpr, 1.5);
  let viewW = width;
  let viewH = height;
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(width, height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  // The campus never moves, so its shadows are only redrawn when the sun does
  renderer.shadowMap.autoUpdate = false;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2('#e08a5c', 0.0008);
  const world = new THREE.Group(); // campus
  const perch = new THREE.Group(); // close-up branch set
  const air = new THREE.Group(); // cloud pass
  scene.add(world, perch, air);

  const camera = new THREE.PerspectiveCamera(40, width / height, 0.05, 7000);

  const disposables = [];
  const track = (obj) => {
    disposables.push(obj);
    return obj;
  };

  // --- Sky: painted once per mood into a panorama, then just looked up ----------
  const skyU = {};
  Object.keys(SUNSET).forEach((k) => {
    skyU[k] = { value: k === 'clouds' ? 0.44 : new THREE.Vector3() };
  });
  skyU.uSunDir = { value: new THREE.Vector3(0, 0.1, -1) };
  const pano = track(
    new THREE.WebGLRenderTarget(mobile ? 1024 : 2048, mobile ? 384 : 512, {
      type: THREE.HalfFloatType,
      depthBuffer: false,
      wrapS: THREE.RepeatWrapping,
    })
  );
  const painter = new THREE.Mesh(
    track(new THREE.PlaneGeometry(2, 2)),
    track(
      new THREE.ShaderMaterial({
        uniforms: skyU,
        depthTest: false,
        depthWrite: false,
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = vec4(position.xy, 0.0, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uSunDir, zenith, midAway, midSun, lowAway, lowSun, darkAway, darkSun, glowAway, glowSun, halo;
          uniform float clouds;
          varying vec2 vUv;
          float h21(vec2 p) {
            vec3 q = fract(vec3(p.xyx) * 0.1031);
            q += dot(q, q.yzx + 33.33);
            return fract((q.x + q.y) * q.z);
          }
          float vn(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y);
          }
          float fbm(vec2 p) {
            float s = 0.0;
            float a = 0.5;
            for (int i = 0; i < 7; i += 1) {
              s += a * vn(p);
              p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1;
              a *= 0.5;
            }
            return s;
          }
          void main() {
            float a = (vUv.x - 0.5) * 6.2831853;
            float h = vUv.y * vUv.y;
            float r = sqrt(max(0.0, 1.0 - h * h));
            vec3 d = vec3(sin(a) * r, h, cos(a) * r);
            float az = clamp(dot(normalize(d.xz + 1e-5), normalize(uSunDir.xz)) * 0.5 + 0.5, 0.0, 1.0);
            float s = max(dot(d, uSunDir), 0.0);
            float toward = pow(az, 2.2);
            vec3 col = mix(mix(lowAway, lowSun, toward), mix(midAway, midSun, toward), smoothstep(0.0, 0.24, h));
            col = mix(col, zenith, smoothstep(0.16, 0.78, h));
            col += halo * (pow(s, 8.0) * 0.6 + pow(s, 70.0) * 1.5);

            // Two decks: broken banks low down and fine streaks above
            vec2 uv = d.xz / (h + 0.075);
            vec2 q = uv * vec2(0.5, 0.95) + fbm(uv * 0.7) * 0.9;
            float n = fbm(q);
            float cov = smoothstep(clouds, clouds + 0.2, n);
            float lit = clamp((n - fbm(q + normalize(uSunDir.xz) * 0.17)) * 4.2 + 0.42, 0.0, 1.0);
            vec3 cloud = mix(mix(darkAway, darkSun, toward), mix(glowAway, glowSun, toward), lit * lit);
            cloud += halo * pow(s, 12.0) * 0.9;
            col = mix(col, cloud, cov * smoothstep(0.012, 0.09, h) * 0.95);
            float wisps = smoothstep(0.5, 0.86, fbm(uv * vec2(0.22, 1.5) + 7.0));
            col = mix(col, mix(glowAway, glowSun, toward), wisps * smoothstep(0.05, 0.25, h) * 0.45);
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      })
    )
  );
  painter.frustumCulled = false;
  const paintScene = new THREE.Scene();
  paintScene.add(painter);
  const domeU = { uPano: { value: pano.texture }, uSunDir: skyU.uSunDir, uDisc: { value: 1 }, uTurn: { value: 0 } };
  const sky = new THREE.Mesh(
    track(new THREE.SphereGeometry(3000, 32, 20)),
    track(
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: domeU,
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = position;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform sampler2D uPano;
          uniform vec3 uSunDir;
          uniform float uDisc;
          uniform float uTurn;
          varying vec3 vDir;
          void main() {
            vec3 d = normalize(vDir);
            vec2 uv = vec2(atan(d.x, d.z) * 0.15915494 + 0.5 + uTurn, sqrt(max(d.y, 0.0)));
            vec3 col = texture2D(uPano, uv).rgb;
            float s = dot(d, uSunDir);
            col += vec3(1.0, 0.62, 0.24) * smoothstep(0.99915, 0.99965, s) * 5.0 * uDisc;
            gl_FragColor = vec4(col, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
      })
    )
  );
  sky.renderOrder = -1;
  sky.frustumCulled = false;
  scene.add(sky);

  // --- Lights ----------------------------------------------------------------
  const hemi = new THREE.HemisphereLight('#b9b4e0', '#7a5636', 1);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight('#ffb066', 3);
  sun.castShadow = true;
  const sm = mobile ? 1024 : 2048;
  sun.shadow.mapSize.set(sm, sm);
  Object.assign(sun.shadow.camera, { left: -210, right: 210, top: 150, bottom: -150, near: 50, far: 1100 });
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.7;
  scene.add(sun, sun.target);
  sun.target.position.set(0, 0, 40);

  const sunDir = new THREE.Vector3();
  let moodName = '';
  const lit = [];
  let birdTone = null;
  let nameMat = null;
  let groundMat = null;
  const treeTints = [];
  const puffMats = [];
  let shadowsStale = true;
  let theme = 'dark';
  const setMood = (wanted) => {
    const name = theme === 'light' ? 'day' : wanted;
    if (name === moodName) return;
    moodName = name;
    const m = MOODS[name];
    sunDir.set(...m.dir).normalize();
    skyU.uSunDir.value.copy(sunDir);
    Object.keys(m.sky).forEach((k) => {
      if (k === 'clouds') skyU[k].value = m.sky[k];
      else skyU[k].value.set(...m.sky[k]);
    });
    renderer.setRenderTarget(pano);
    renderer.render(paintScene, camera);
    renderer.setRenderTarget(null);
    sun.color.set(m.sun);
    sun.intensity = m.power;
    sun.position.copy(sun.target.position).addScaledVector(sunDir, 520);
    hemi.color.set(m.skyLight);
    hemi.groundColor.set(m.groundLight);
    hemi.intensity = m.fill;
    scene.fog.color.set(m.fog);
    scene.fog.density = m.haze;
    renderer.toneMappingExposure = m.exposure;
    lit.forEach((mat) => {
      mat.emissiveIntensity = m.windows;
    });
    // Lit gold after dark, painted ANITS navy by day
    nameMat?.color.setRGB(...(name === 'day' ? [0.05, 0.13, 0.55] : [1.15, 1.05, 0.95]));
    groundMat?.emissive.set(m.meadow);
    treeTints.forEach((mat) => mat.color.set(m.trees));
    puffMats.forEach((mat) => mat.color.set(m.puffs));
    birdTone?.(name === 'day' ? 0.6 : 1);
    shadowsStale = true;
  };

  const GLOW = { emissive: '#ffb878', emissiveIntensity: 1 };

  // --- Materials -----------------------------------------------------------
  const std = (params) => {
    const { roughness, metalness, ...rest } = params;
    const mat = track(new THREE.MeshLambertMaterial(rest));
    if (params.emissiveMap && params.emissive === GLOW.emissive) lit.push(mat);
    return mat;
  };
  const roofTex = track(makeRoofTexture());
  const roofMat = std({ map: roofTex, color: '#ffffff' });
  const plaster = track(makePlasterTexture());
  const whiteMat = std({ color: '#f4f4f2', map: plaster });
  const blueMat = std({ color: '#2a5fc0', map: plaster });
  const redMat = std({ color: '#c83a34', map: plaster });

  const tiled = (tex, rx, ry = 1) => {
    const t = track(tex.clone());
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.needsUpdate = true;
    return t;
  };

  // Box with per-face materials: [px, nx, py, ny, pz, nz]
  const addBox = (w, h, d, x, y, z, mats, { cast = true, receive = true } = {}) => {
    const mesh = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), mats);
    mesh.position.set(x, y, z);
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    mesh.matrixAutoUpdate = false;
    mesh.updateMatrix();
    world.add(mesh);
    return mesh;
  };

  // --- Ground --------------------------------------------------------------
  const grassTex = track(makeGrassTexture());
  const groundGeo = track(new THREE.PlaneGeometry(7000, 7000, 70, 70));
  groundGeo.rotateX(-Math.PI / 2);
  {
    const pos = groundGeo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const n = fbm(x * 0.004 + 10, z * 0.004 + 3);
      const field = fbm(x * 0.012, z * 0.012, 2);
      c.setRGB(0.62 + n * 0.35 + field * 0.1, 0.72 + n * 0.25, 0.48 + n * 0.12);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    groundGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  }
  const groundGrass = tiled(grassTex, 700, 700);
  groundMat = std({ map: groundGrass, vertexColors: true, emissiveMap: groundGrass, emissive: '#000000' });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.receiveShadow = true;
  world.add(ground);

  // Manicured lawns (brighter) in front of the main block
  const lawnTex = tiled(grassTex, 30, 24);
  const lawnMat = std({ map: lawnTex, color: '#c2dc9a', emissiveMap: lawnTex, emissive: '#1a1206' });
  const addFlat = (w, d, x, z, mat, y = 0.05) => {
    const m = new THREE.Mesh(track(new THREE.PlaneGeometry(w, d)), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    m.receiveShadow = true;
    world.add(m);
    return m;
  };
  addFlat(84, 120, -50, 90, lawnMat);
  addFlat(84, 120, 54, 90, lawnMat);

  // Roads
  const asphalt = track(makeAsphaltTexture());
  const roadMat = (rx, ry) => std({ map: tiled(asphalt, rx, ry), roughness: 0.95 });
  addFlat(1600, 11, 0, 203, roadMat(160, 1), 0.08); // main road outside the gate
  addFlat(8, 148, 2, 90, roadMat(1, 18), 0.09); // driveway gate -> portico
  addFlat(200, 7, 0, 25, roadMat(28, 1), 0.08); // road along the facade
  addFlat(7, 200, -100, -60, roadMat(1, 28), 0.08); // west campus road
  addFlat(7, 200, 100, -60, roadMat(1, 28), 0.08); // east campus road
  {
    // Centre line on the main road
    const lineMat = std({ color: '#e9e4d6', roughness: 0.7 });
    for (let x = -240; x < 240; x += 12) addFlat(5, 0.25, x, 203, lineMat, 0.1);
  }

  // --- Hills on the northern horizon (Eastern Ghats) --------------------------
  {
    const geo = track(new THREE.PlaneGeometry(6000, 1800, 150, 44));
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i);
      const z = pos.getZ(i); // -900..900 local
      const depth = (900 - z) / 1800; // 0 near edge -> 1 far edge
      const ridge = Math.pow(fbm(x * 0.0016 + 4, 1.7, 5), 1.4);
      const envelope = Math.min(1, depth * 2.2) * (0.6 + 0.4 * Math.sin(x * 0.0011 + 1.3));
      const y = Math.max(0, ridge * 330 * envelope + fbm(x * 0.01, z * 0.01, 3) * 18 - 25);
      pos.setY(i, y);
      const shade = 0.55 + fbm(x * 0.006, z * 0.006, 3) * 0.35;
      colors[i * 3] = 0.36 * shade;
      colors[i * 3 + 1] = 0.47 * shade;
      colors[i * 3 + 2] = 0.31 * shade;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    const hills = new THREE.Mesh(geo, std({ vertexColors: true, roughness: 1 }));
    hills.position.set(0, 0, -1250);
    world.add(hills);
  }

  // --- Main academic block ---------------------------------------------------
  const WING_W = 75;
  const WING_H = 22;
  const WING_D = 18;
  const wingSegments = [
    ['w', 5],
    ['b', 12],
    ['w', 3],
    ['b', 12],
    ['w', 8],
    ['r', 2.5],
    ['w', 10],
    ['b', 12],
    ['w', 10.5],
  ];
  const wingPpm = mobile ? 14 : 24;
  const wingFront = track(makeWingFrontTexture(wingSegments, WING_W, WING_H, 5, wingPpm));
  const wingGlow = track(lightsOf(() => makeWingFrontTexture(wingSegments, WING_W, WING_H, 5, 8)));
  const flipped = (tex) => {
    const t = track(tex.clone());
    t.wrapS = THREE.RepeatWrapping;
    t.repeat.x = -1;
    t.offset.x = 1;
    t.needsUpdate = true;
    return t;
  };
  const genericFacade = track(makeGenericFacadeTexture(18, 4));
  const genericFacade22 = track(makeGenericFacadeTexture(WING_H, 5));
  genericFacade.userData.glow = track(lightsOf(() => makeGenericFacadeTexture(18, 4)));
  genericFacade22.userData.glow = track(lightsOf(() => makeGenericFacadeTexture(WING_H, 5)));

  const sideMat = (len, tex = genericFacade22) => {
    const n = Math.max(1, len / 30);
    return std({ map: tiled(tex, n, 1), emissiveMap: tiled(tex.userData.glow, n, 1), ...GLOW });
  };

  // Left wing (x -90..-15) and right wing (x 15..90)
  addBox(WING_W, WING_H, WING_D, -52.5, WING_H / 2, 0, [
    whiteMat,
    sideMat(WING_D),
    roofMat,
    whiteMat,
    std({ map: wingFront, emissiveMap: wingGlow, ...GLOW }),
    sideMat(WING_W),
  ]);
  addBox(WING_W, WING_H, WING_D, 52.5, WING_H / 2, 0, [
    sideMat(WING_D),
    whiteMat,
    roofMat,
    whiteMat,
    std({ map: flipped(wingFront), emissiveMap: flipped(wingGlow), ...GLOW }),
    sideMat(WING_W),
  ]);

  // Central tower
  const TOWER_H = 27;
  const towerTex = track(makeTowerTexture(30, TOWER_H));
  const towerGlow = track(lightsOf(() => makeTowerTexture(30, TOWER_H)));
  addBox(30, TOWER_H, 24, 0, TOWER_H / 2, 3, [whiteMat, whiteMat, roofMat, whiteMat, std({ map: towerTex, emissiveMap: towerGlow, ...GLOW }), whiteMat]);
  // Parapets
  addBox(181, 1.1, 0.5, 0, WING_H + 0.55, 8.75, whiteMat);
  addBox(31, 1.1, 0.5, 0, TOWER_H + 0.55, 14.75, whiteMat);

  // The blue bays stand proud of the wall: frame boxes and real vertical fins
  {
    const front = WING_D / 2;
    const fins = [];
    const frames = [];
    const strips = [];
    [-1, 1].forEach((side) => {
      let x = -90;
      wingSegments.forEach(([type, w]) => {
        const cx = side * (x + w / 2) * -1;
        if (type === 'b') {
          const h = 19.7;
          const cy = 11.25;
          frames.push([cx, cy + h / 2 - 0.4, w, 0.8], [cx, cy - h / 2 + 0.4, w, 0.8]);
          frames.push([cx - w / 2 + 0.4, cy, 0.8, h], [cx + w / 2 - 0.4, cy, 0.8, h]);
          for (let f = 1.1; f < w - 0.9; f += mobile ? 0.62 : 0.42) fins.push([cx - w / 2 + f, cy]);
        }
        if (type === 'r') strips.push([cx, w]);
        x += w;
      });
    });
    const box = track(new THREE.BoxGeometry(1, 1, 1));
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const fill = (list, mat, place) => {
      const inst = new THREE.InstancedMesh(box, mat, list.length);
      list.forEach((item, i) => {
        const [px, py, pz, sx, sy, sz] = place(item);
        m.compose(new THREE.Vector3(px, py, pz), q, new THREE.Vector3(sx, sy, sz));
        inst.setMatrixAt(i, m);
      });
      inst.castShadow = true;
      inst.receiveShadow = true;
      world.add(inst);
    };
    fill(frames, blueMat, ([x, y, w, h]) => [x, y, front + 0.55, w, h, 1.1]);
    fill(fins, std({ color: '#b9c0ca', roughness: 0.5, metalness: 0.25 }), ([x, y]) => [x, y, front + 0.4, 0.09, 18.2, 0.62]);
    fill(strips, redMat, ([x, w]) => [x, WING_H / 2, front + 0.25, w, WING_H - 1.2, 0.5]);
    // Tower: the red strip and its two glass bays
    addBox(2.7, TOWER_H - 1.8, 0.7, 0, TOWER_H / 2 + 0.2, 15.3, redMat);
    [-7.1, -2.9, 2.9, 7.1].forEach((x) => addBox(0.55, TOWER_H - 1.4, 0.9, x, TOWER_H / 2 + 0.2, 15.3, whiteMat));
  }

  // Blue entrance canopy (portico) at the base of the tower
  addBox(13, 0.9, 8, 0, 6.2, 19, [blueMat, blueMat, blueMat, blueMat, blueMat, blueMat]);
  [-6, 6].forEach((x) => [22.6].forEach((z) => addBox(0.9, 5.8, 0.9, x, 2.9, z, blueMat)));
  addBox(13, 0.5, 0.5, 0, 6.9, 22.8, blueMat);

  // "ANITS" letters on the roof above the tower
  {
    const lettersTex = track(makeLettersTexture('ANITS'));
    const letterMat = std({ map: lettersTex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.5, emissiveMap: lettersTex, emissive: '#ffe2bd', emissiveIntensity: 0.35 });
    const backMat = std({ map: lettersTex, alphaTest: 0.5, color: '#7f8da8', side: THREE.DoubleSide });
    const geo = track(new THREE.PlaneGeometry(26, 6.5));
    const front = new THREE.Mesh(geo, letterMat);
    front.position.set(0, TOWER_H + 3.6, 12.4);
    front.castShadow = true;
    world.add(front);
    for (let i = 1; i <= 8; i += 1) {
      const back = new THREE.Mesh(geo, backMat);
      back.position.set(0, TOWER_H + 3.6, 12.4 - i * 0.18);
      world.add(back);
    }
    addBox(24, 0.5, 1.2, 0, TOWER_H + 0.35, 12.2, whiteMat);
  }

  // --- Rear wings: comb of rows joined by a spine -------------------------------
  const REAR_H = 18;
  const rearRows = [
    { x: 0, z: -43, w: 150 },
    { x: 0, z: -88, w: 150 },
    { x: 0, z: -133, w: 120 },
  ];
  rearRows.forEach((row) =>
    addBox(row.w, REAR_H, 14, row.x, REAR_H / 2, row.z, [
      sideMat(14, genericFacade),
      sideMat(14, genericFacade),
      roofMat,
      whiteMat,
      sideMat(row.w, genericFacade),
      sideMat(row.w, genericFacade),
    ])
  );
  addBox(16, REAR_H, 130, 0, REAR_H / 2, -74, [
    sideMat(130, genericFacade),
    sideMat(130, genericFacade),
    roofMat,
    whiteMat,
    whiteMat,
    whiteMat,
  ]);
  [-83, 83].forEach((x) =>
    addBox(14, REAR_H, 92, x, REAR_H / 2, -55, [
      sideMat(92, genericFacade),
      sideMat(92, genericFacade),
      roofMat,
      whiteMat,
      std({ map: tiled(genericFacade, 0.5, 1) }),
      whiteMat,
    ])
  );
  // Red end strips like the reference photos
  [-75.2, 75.2].forEach((x) => [-43, -88].forEach((z) => addBox(0.4, REAR_H - 1, 6, x, (REAR_H - 1) / 2, z, redMat)));

  // Solar panels on the rear roofs
  {
    const panels = [];
    const pushPanels = (x0, x1, z0, z1, y) => {
      for (let x = x0 + 2; x < x1 - 2; x += 3.2) {
        for (let z = z0 + 1.5; z < z1 - 1.5; z += 2.6) panels.push([x, y, z]);
      }
    };
    rearRows.forEach((row) => pushPanels(row.x - row.w / 2 + 3, row.x + row.w / 2 - 3, row.z - 6, row.z + 6, REAR_H + 0.6));
    [-83, 83].forEach((x) => pushPanels(x - 6, x + 6, -100, -10, REAR_H + 0.6));
    const geo = track(new THREE.BoxGeometry(2.8, 0.12, 1.7));
    const mat = std({ color: '#1c2a47', roughness: 0.35, metalness: 0.4 });
    const inst = new THREE.InstancedMesh(geo, mat, panels.length);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.26, 0, 0));
    panels.forEach(([x, y, z], i) => {
      m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, 1, 1));
      inst.setMatrixAt(i, m);
    });
    inst.castShadow = true;
    world.add(inst);
  }

  // --- Surrounding older buildings ---------------------------------------------
  const salmonTex = track(makePlainFacadeTexture('#d28a69', 'rgba(70,45,35,0.55)', 32, 8));
  const beigeTex = track(makePlainFacadeTexture('#d8c8a6', 'rgba(70,65,55,0.5)', 26, 6));
  const creamTex = track(makePlainFacadeTexture('#e6dfd0', 'rgba(60,70,80,0.5)', 14, 3));
  const orangeRoof = std({ color: '#df8a3e' });
  const plainBox = (tex, w, h, d, x, z, roof = roofMat) =>
    addBox(w, h, d, x, h / 2, z, [
      std({ map: tiled(tex, d / 24, 1) }),
      std({ map: tiled(tex, d / 24, 1) }),
      roof,
      whiteMat,
      std({ map: tiled(tex, w / 24, 1) }),
      std({ map: tiled(tex, w / 24, 1) }),
    ]);
  plainBox(salmonTex, 42, 32, 40, -175, -20);
  plainBox(salmonTex, 36, 24, 30, -180, -90);
  plainBox(beigeTex, 60, 26, 44, 175, -55);
  plainBox(beigeTex, 46, 20, 36, 190, -140);
  plainBox(creamTex, 120, 14, 28, -10, -215, orangeRoof);
  plainBox(creamTex, 60, 12, 26, -130, -200, orangeRoof);
  plainBox(creamTex, 70, 12, 26, 120, -230, orangeRoof);
  plainBox(beigeTex, 50, 22, 30, -260, -300);
  plainBox(creamTex, 80, 16, 30, 240, -320);

  // --- Main gate ---------------------------------------------------------------
  const GATE_Z = 160;
  {
    const pillarTex = track(makeGatePillarTexture(logo));
    // Central logo pillar block with the security cabin
    addBox(4.4, 9.2, 3.2, -6, 4.6, GATE_Z, [whiteMat, whiteMat, whiteMat, whiteMat, std({ map: pillarTex }), whiteMat]);
    // Portal beam spanning the gate
    addBox(36, 1.4, 2.4, 0, 7.6, GATE_Z, whiteMat);
    addBox(36, 0.4, 2.6, 0, 8.4, GATE_Z, whiteMat);
    // The fest name in lit gold letters across the beam
    {
      const nameTex = track(makeGateNameTexture(title));
      nameMat = track(new THREE.MeshBasicMaterial({ map: nameTex, transparent: true, fog: false }));
      const name = new THREE.Mesh(track(new THREE.PlaneGeometry(16.4, 1.367)), nameMat);
      name.position.set(4.75, 7.6, GATE_Z + 1.23);
      world.add(name);
      const strip = std({ color: '#2a1a10', emissive: '#ffb765', emissiveIntensity: 1.6 });
      addBox(20.4, 0.07, 0.1, 6.7, 6.86, GATE_Z + 1.25, strip, { cast: false });
    }
    // Red pillar (west) and blue pillars (east)
    addBox(1.9, 7.6, 1.9, -17, 3.8, GATE_Z, redMat);
    addBox(1.5, 7.4, 1.5, 11.5, 3.7, GATE_Z, blueMat);
    addBox(1.5, 7.4, 1.5, 14.5, 3.7, GATE_Z, blueMat);
    addBox(1.4, 7.6, 1.4, 17.4, 3.8, GATE_Z, whiteMat);
    // Maroon sliding gates (west closed, east slid open behind the blue pillars)
    const bars = track(makeGateBarsTexture());
    const gateMat = std({ map: bars, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, color: '#ffffff' });
    const gateGeo = track(new THREE.PlaneGeometry(9.5, 2.3));
    const g1 = new THREE.Mesh(gateGeo, gateMat);
    g1.position.set(-11.6, 1.2, GATE_Z + 0.4);
    g1.castShadow = true;
    world.add(g1);
    const g2 = new THREE.Mesh(gateGeo, gateMat);
    g2.position.set(16, 1.2, GATE_Z - 1.4);
    g2.castShadow = true;
    world.add(g2);
    // Signboard on the east side
    const signTex = track(makeSignboardTexture(logo));
    addBox(15, 3.6, 0.7, 27, 2.6, GATE_Z + 2, [whiteMat, whiteMat, whiteMat, whiteMat, std({ map: signTex }), whiteMat]);
    addBox(16, 0.8, 1.2, 27, 0.4, GATE_Z + 2, std({ color: '#9aa1a8' }));
    // Compound wall with railing
    const wallMat = std({ color: '#e7e2d6' });
    const railMat = std({ map: tiled(bars, 40, 1), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide });
    [
      [-220, -18],
      [35, 240],
    ].forEach(([x0, x1]) => {
      const w = x1 - x0;
      addBox(w, 1.2, 0.5, (x0 + x1) / 2, 0.6, GATE_Z, wallMat);
      const rail = new THREE.Mesh(track(new THREE.PlaneGeometry(w, 1.1)), railMat);
      rail.position.set((x0 + x1) / 2, 1.75, GATE_Z);
      world.add(rail);
    });
    // Blossoms over the clipped shrubs just inside the gate (shrubs: see trees)
    const petals = ['#e8576e', '#ffd36b', '#ff9db0', '#fff2e2', '#d8405a'];
    const petalGeo = track(new THREE.IcosahedronGeometry(0.075, 0));
    const blossoms = new THREE.InstancedMesh(petalGeo, std({ color: '#ffffff' }), mobile ? 420 : 900);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const c = new THREE.Color();
    for (let i = 0; i < blossoms.count; i += 1) {
      const right = i % 2 === 0;
      const x = right ? rand(7.5, 21) : rand(-30, -10);
      const s = rand(0.6, 1.5);
      m.compose(new THREE.Vector3(x, rand(0.35, 1.05), rand(GATE_Z - 22, GATE_Z - 3)), q, new THREE.Vector3(s, s, s));
      blossoms.setMatrixAt(i, m);
      blossoms.setColorAt(i, c.set(petals[Math.floor(Math.random() * petals.length)]));
    }
    world.add(blossoms);
  }

  // --- Trees -------------------------------------------------------------------
  const blocked = [
    [-95, 95, -15, 26], // main block + canopy
    [-92, 92, -145, -15], // rear complex footprint
    [-200, -150, -45, 5],
    [-200, -160, -110, -70],
    [140, 210, -80, -30],
    [160, 220, -160, -120],
    [-75, 55, -232, -198],
    [-165, -95, -215, -185],
    [80, 160, -245, -215],
    [-4, 10, 20, 172], // driveway
    [-34, 42, 140, 198], // gate zone and forecourt
    [-800, 800, 193, 213], // main road
    [-104, -96, -160, 40],
    [96, 104, -160, 40],
  ];
  const courtyards = [
    [-72, -12, -34, -14],
    [12, 72, -34, -14],
    [-72, -12, -79, -52],
    [12, 72, -79, -52],
    [-58, -12, -124, -97],
    [12, 58, -124, -97],
  ];
  const isBlocked = (x, z) => blocked.some(([x0, x1, z0, z1]) => x > x0 && x < x1 && z > z0 && z < z1);
  const inCourtyard = (x, z) => courtyards.some(([x0, x1, z0, z1]) => x > x0 && x < x1 && z > z0 && z < z1);

  const treeSpots = [];
  courtyards.forEach(([x0, x1, z0, z1]) => {
    for (let i = 0; i < 22; i += 1) treeSpots.push([rand(x0 + 2, x1 - 2), rand(z0 + 2, z1 - 2), rand(3, 5)]);
  });
  // Front lawn edges and along the facade road, keeping the central view open
  for (let i = 0; i < 140; i += 1) {
    const side = Math.random() < 0.5 ? -1 : 1;
    const x = side * rand(34, 100);
    const z = rand(32, 152);
    if (!isBlocked(x, z)) treeSpots.push([x, z, rand(3.5, 6.5)]);
  }
  // Dense tree cover around the campus fading into the countryside
  let guard = 0;
  while (treeSpots.length < (mobile ? 700 : 1500) && guard < 20000) {
    guard += 1;
    const r = Math.pow(Math.random(), 0.7) * 700 + 60;
    const a = Math.random() * Math.PI * 2;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r * 0.9 - 40;
    if (isBlocked(x, z) || inCourtyard(x, z)) continue;
    if (Math.abs(x) < 120 && z > -20 && z < 160 && Math.random() < 0.7) continue;
    const clump = fbm(x * 0.01 + 7, z * 0.01 + 2, 3);
    if (clump < 0.42) continue;
    treeSpots.push([x, z, rand(3.5, 7.5)]);
  }

  // Trees are built once leaf by leaf, photographed from the side and from
  // above, and every tree on campus is one camera-facing card of those photos.
  const sprigMat = std({ map: track(makeSprigTexture()), alphaTest: 0.45, side: THREE.DoubleSide });
  const sprigGeo = track(new THREE.PlaneGeometry(1, 1));
  const barkMat = std({ map: track(makeBarkTexture()) });
  const TILES = 4; // three side views and one top view
  const tile = mobile ? 256 : 512;
  const atlas = track(
    new THREE.WebGLRenderTarget(tile * TILES, tile, {
      type: THREE.HalfFloatType,
      generateMipmaps: true,
      minFilter: THREE.LinearMipmapLinearFilter,
      samples: 4,
    })
  );
  {
    const studio = new THREE.Scene();
    studio.add(new THREE.HemisphereLight('#ffffff', '#54492f', 1.5));
    const key = new THREE.DirectionalLight('#fff1d8', 2.6);
    key.position.set(-2, 3.2, 2.2);
    studio.add(key);
    const cam = new THREE.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 0.1, 10);
    const old = new THREE.Color();
    renderer.getClearColor(old);
    renderer.setRenderTarget(atlas);
    renderer.setClearColor('#2c3a1a', 0);
    renderer.clear();
    renderer.autoClear = false;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const v = new THREE.Vector3();
    const c = new THREE.Color();
    const COUNT = mobile ? 1500 : 3000;
    for (let k = 0; k < 3; k += 1) {
      const tree = new THREE.Group();
      const trunkGeo = new THREE.CylinderGeometry(0.016, 0.034, 0.5, 9);
      const trunk = new THREE.Mesh(trunkGeo, barkMat);
      trunk.position.y = 0.23;
      tree.add(trunk);
      const branchGeo = new THREE.CylinderGeometry(0.006, 0.014, 0.34, 6);
      for (let b = 0; b < 7; b += 1) {
        const branch = new THREE.Mesh(branchGeo, barkMat);
        const ba = (b / 7) * Math.PI * 2 + k;
        branch.rotation.set(Math.sin(ba) * 0.75, 0, Math.cos(ba) * 0.75);
        branch.position.set(-Math.cos(ba) * 0.11, 0.5, Math.sin(ba) * 0.11);
        tree.add(branch);
      }
      const lobes = [];
      for (let l = 0; l < 13; l += 1) {
        const la = l * 2.4 + k * 1.7;
        const lr = l === 0 ? 0 : rand(0.12, 0.27);
        lobes.push([Math.cos(la) * lr, rand(0.42, 0.8) - lr * 0.35, Math.sin(la) * lr, rand(0.11, 0.17)]);
      }
      const leaves = new THREE.InstancedMesh(sprigGeo, sprigMat, COUNT);
      for (let i = 0; i < COUNT; i += 1) {
        const [lx, ly, lz, lr] = lobes[i % lobes.length];
        const u = Math.random() * 2 - 1;
        const a = Math.random() * Math.PI * 2;
        const ring = Math.sqrt(1 - u * u);
        const depth = Math.cbrt(rand(0.3, 1));
        v.set(lx + ring * Math.cos(a) * lr * depth, ly + u * lr * 0.82 * depth, lz + ring * Math.sin(a) * lr * depth);
        q.setFromEuler(e.set(rand(-1.2, 1.2), Math.random() * Math.PI * 2, rand(-1.2, 1.2)));
        const size = rand(0.05, 0.085) * (mobile ? 1.35 : 1);
        m.compose(v, q, new THREE.Vector3(size, size, size));
        leaves.setMatrixAt(i, m);
        // Lobes catch light on top and fall into shade beneath
        const b = 0.36 + 0.5 * depth * (u * 0.5 + 0.5) + 0.5 * ((ly - 0.4) / 0.45) + rand(-0.1, 0.1);
        leaves.setColorAt(i, c.setRGB(b * 1.06, b, b * 0.72));
      }
      tree.add(leaves);
      studio.add(tree);
      cam.position.set(0, 0.5, 5);
      cam.up.set(0, 1, 0);
      cam.lookAt(0, 0.5, 0);
      atlas.viewport.set(k * tile, 0, tile, tile);
      atlas.scissor.set(k * tile, 0, tile, tile);
      renderer.setRenderTarget(atlas);
      renderer.render(studio, cam);
      if (k === 0) {
        cam.position.set(0, 5, 0);
        cam.up.set(0, 0, -1);
        cam.lookAt(0, 0, 0);
        atlas.viewport.set(3 * tile, 0, tile, tile);
        atlas.scissor.set(3 * tile, 0, tile, tile);
        renderer.setRenderTarget(atlas);
        renderer.render(studio, cam);
      }
      studio.remove(tree);
      leaves.dispose();
      trunkGeo.dispose();
      branchGeo.dispose();
    }
    renderer.setRenderTarget(null);
    renderer.autoClear = true;
    renderer.setClearColor(old, 1);
  }

  // Trees standing close to the gate, chosen to frame it
  [
    [-22, 146, 8.6],
    [-33, 152, 9.4],
    [-47, 149, 8.2],
    [-27, 128, 8],
    [24, 141, 7.4],
    [38, 150, 8.8],
    [52, 153, 9],
    [31, 126, 7.6],
    [-62, 156, 9],
    [68, 156, 9.4],
  ].forEach((t) => treeSpots.push(t));

  // Low shrubs: the same crowns, sunk so only the leaves show
  const shrubs = [];
  for (let i = 0; i < 46; i += 1) shrubs.push([i % 2 ? rand(7.5, 21) : rand(-30, -10), rand(138, 157), rand(1.0, 1.5)]);
  for (let i = 0; i < 26; i += 1) shrubs.push([i % 2 ? rand(36, 74) : rand(-74, -20), rand(157, 158.6), rand(1.1, 1.7)]);

  const casters = new THREE.InstancedMesh(
    track(new THREE.IcosahedronGeometry(1, 1)),
    std({ colorWrite: false, depthWrite: false }),
    treeSpots.length
  );
  {
    const mat = track(new THREE.MeshBasicMaterial({ map: atlas.texture, alphaTest: 0.36, side: THREE.DoubleSide }));
    mat.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <uv_vertex>',
          `#include <uv_vertex>
          vec3 stem = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
          float tall = length(instanceMatrix[1].xyz);
          vec3 eye = normalize(cameraPosition - stem);
          // From above, switch to the photograph of the crown
          float above = step(0.62, eye.y);
          float shot = mix(mod(float(gl_InstanceID), 3.0), 3.0, above);
          vMapUv = vec2((uv.x * 0.996 + 0.002 + shot) / 4.0, uv.y);`
        )
        .replace(
          '#include <project_vertex>',
          `vec4 mvPosition = viewMatrix * vec4(stem + vec3(0.0, tall * 0.5, 0.0), 1.0);
          mvPosition.xy += position.xy * tall * mix(1.0, 1.25, above);
          gl_Position = projectionMatrix * mvPosition;`
        );
    };
    treeTints.push(mat);
    const cards = new THREE.InstancedMesh(sprigGeo, mat, treeSpots.length + shrubs.length);
    cards.frustumCulled = false;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const c = new THREE.Color();
    treeSpots.forEach(([x, z, s], i) => {
      const h = s * 2.1;
      m.compose(new THREE.Vector3(x, -0.1, z), q, new THREE.Vector3(h, h, h));
      cards.setMatrixAt(i, m);
      const b = rand(0.82, 1.2);
      cards.setColorAt(i, c.setRGB(b * rand(0.94, 1.12), b, b * rand(0.8, 1)));
      m.compose(new THREE.Vector3(x, h * 0.62, z), q, new THREE.Vector3(h * 0.36, h * 0.3, h * 0.36));
      casters.setMatrixAt(i, m);
    });
    shrubs.forEach(([x, z, s], i) => {
      const h = s * 1.9;
      m.compose(new THREE.Vector3(x, -h * 0.36, z), q, new THREE.Vector3(h, h, h));
      cards.setMatrixAt(treeSpots.length + i, m);
      const b = rand(0.85, 1.15);
      cards.setColorAt(treeSpots.length + i, c.setRGB(b, b * 1.05, b * 0.8));
    });
    world.add(cards);
    casters.castShadow = true;
    casters.frustumCulled = false;
    world.add(casters);
  }

  // Palms along the wall near the gate
  {
    const palmSpots = [
      [-40, GATE_Z - 6],
      [-62, GATE_Z - 9],
      [44, GATE_Z - 7],
      [60, GATE_Z - 5],
      [-28, GATE_Z - 18],
      [36, GATE_Z - 20],
    ];
    const trunkMat = std({ color: '#7d6a55' });
    const frondMat = std({ color: '#3f6f2a', side: THREE.DoubleSide, roughness: 0.9 });
    const frondGeo = track(new THREE.PlaneGeometry(1.1, 5.2, 1, 4));
    {
      const p = frondGeo.attributes.position;
      for (let i = 0; i < p.count; i += 1) {
        const y = p.getY(i) + 2.6;
        p.setZ(i, -0.06 * y * y);
        p.setX(i, p.getX(i) * (1 - y / 6.5));
      }
      frondGeo.translate(0, 2.6, 0);
      frondGeo.computeVertexNormals();
    }
    palmSpots.forEach(([x, z]) => {
      const h = rand(9, 12);
      const trunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.32, h, 7)), trunkMat);
      trunk.position.set(x, h / 2, z);
      trunk.rotation.z = rand(-0.06, 0.06);
      trunk.castShadow = true;
      world.add(trunk);
      for (let f = 0; f < 9; f += 1) {
        const frond = new THREE.Mesh(frondGeo, frondMat);
        frond.position.set(x, h, z);
        frond.rotation.set(-1.05 + rand(-0.15, 0.2), (f / 9) * Math.PI * 2, 0, 'YXZ');
        frond.castShadow = true;
        world.add(frond);
      }
    });
  }

  // --- Wet forecourt with a live reflection of the gate ----------------------------
  const mirrorSize = new THREE.Vector2();
  let mirror = null;
  const mirrorU = { uMirror: { value: null }, uRes: { value: new THREE.Vector2(1, 1) }, uWet: { value: 0 } };
  {
    const paving = track(makePavingTexture());
    paving.repeat.set(7, 3.2);
    const mat = track(new THREE.MeshLambertMaterial({ map: paving }));
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, mirrorU);
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform sampler2D uMirror;
          uniform vec2 uRes;
          uniform float uWet;
          float gWater;`
        )
        .replace('#include <map_fragment>', '#include <map_fragment>\n gWater = clamp((diffuseColor.a - 0.47) / 0.53, 0.0, 1.0); diffuseColor.a = 1.0;')
        .replace(
          '#include <dithering_fragment>',
          `#include <dithering_fragment>
          {
            // Screen-space lookup into the mirrored view, smeared by the paving
            vec2 suv = gl_FragCoord.xy / uRes;
            suv.y = 1.0 - suv.y;
            float rough = 1.0 - gWater;
            float grain = (texture2D(map, vMapUv * 2.7).r - 0.25);
            suv.x += grain * 0.012 * rough;
            float spread = mix(0.004, 0.03, rough);
            vec3 refl = texture2D(uMirror, suv).rgb * 0.34;
            refl += texture2D(uMirror, suv + vec2(0.002, spread)).rgb * 0.24;
            refl += texture2D(uMirror, suv - vec2(0.002, spread)).rgb * 0.24;
            refl += texture2D(uMirror, suv + vec2(-0.003, spread * 2.1)).rgb * 0.18;
            float facing = clamp(dot(normalize(vViewPosition), normalize(vNormal)), 0.0, 1.0);
            float fresnel = 0.16 + 0.84 * pow(1.0 - facing, 3.0);
            gl_FragColor.rgb = mix(gl_FragColor.rgb, refl, uWet * fresnel * mix(0.42, 0.96, gWater));
          }`
        );
    };
    const court = addFlat(112, 34, 4, 179.5, mat, 0.12);
    court.name = 'court';
  }

  // --- Lamp post at the gate: the brass lamp from the logo, and the bird's seat -----
  const LAMP = new THREE.Vector3(5.45, 1.14, 178);
  const flames = [];
  const contact = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.25, 0.8)),
    track(
      new THREE.MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
        map: track(
          canvasTexture(64, 64, (g) => {
            const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
            r.addColorStop(0, 'rgba(18, 10, 8, 0.72)');
            r.addColorStop(0.55, 'rgba(18, 10, 8, 0.3)');
            r.addColorStop(1, 'rgba(18, 10, 8, 0)');
            g.fillStyle = r;
            g.fillRect(0, 0, 64, 64);
          })
        ),
      })
    )
  );
  {
    const stone = std({ color: '#b9a894', map: plaster });
    const dark = std({ color: '#8f7f6e', map: plaster });
    addBox(2.7, 0.2, 1.25, 6.2, 1.02, 178, stone);
    addBox(2.45, 0.12, 1.05, 6.2, 0.86, 178, dark);
    addBox(2.1, 0.62, 0.86, 6.2, 0.5, 178, stone);
    addBox(2.45, 0.2, 1.05, 6.2, 0.1, 178, dark);
    const brassTex = track(
      canvasTexture(256, 128, (g, w, h) => {
        // Painted reflections: metal without the cost of real ones
        const v = g.createLinearGradient(0, 0, 0, h);
        v.addColorStop(0, '#ffe3a0');
        v.addColorStop(0.18, '#c98a2e');
        v.addColorStop(0.42, '#6f3f10');
        v.addColorStop(0.6, '#d99b3a');
        v.addColorStop(1, '#4a280a');
        g.fillStyle = v;
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < 5; i += 1) {
          const x = rand(0, w);
          const b = g.createLinearGradient(x - 14, 0, x + 14, 0);
          b.addColorStop(0, 'rgba(255, 240, 190, 0)');
          b.addColorStop(0.5, 'rgba(255, 240, 190, 0.5)');
          b.addColorStop(1, 'rgba(255, 240, 190, 0)');
          g.fillStyle = b;
          g.fillRect(x - 14, 0, 28, h);
        }
        speckle(g, w, h, 900, ['rgba(60,30,0,0.18)', 'rgba(255,230,160,0.12)']);
      })
    );
    const brass = std({ map: brassTex, emissiveMap: brassTex, emissive: '#5a3412', side: THREE.DoubleSide });
    const profile = [
      [0.0, 0.0], [0.2, 0.0], [0.23, 0.03], [0.12, 0.07], [0.09, 0.12], [0.2, 0.17], [0.38, 0.25], [0.5, 0.36], [0.54, 0.44], [0.5, 0.45], [0.36, 0.37], [0.0, 0.34],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const bowlGeo = track(new THREE.LatheGeometry(profile, 40));
    {
      // Pull one side of the rim into the spout that holds the wick
      const p = bowlGeo.attributes.position;
      for (let i = 0; i < p.count; i += 1) {
        const y = p.getY(i);
        const z = p.getZ(i);
        const x = p.getX(i);
        if (y > 0.2 && z > 0) p.setZ(i, z * (1 + 0.42 * Math.max(0, 1 - Math.abs(x) * 3.2) * ((y - 0.2) / 0.25)));
      }
      bowlGeo.computeVertexNormals();
    }
    const bowl = new THREE.Mesh(bowlGeo, brass);
    bowl.position.copy(LAMP);
    bowl.scale.setScalar(0.92);
    world.add(bowl);
    const oil = new THREE.Mesh(track(new THREE.CircleGeometry(0.4, 32)), std({ color: '#5a2a08', emissive: '#c0611a', emissiveIntensity: 0.7 }));
    oil.rotation.x = -Math.PI / 2;
    oil.position.set(LAMP.x, LAMP.y + 0.36, LAMP.z);
    world.add(oil);

    const c = document.createElement('canvas');
    c.width = 192;
    c.height = 256;
    drawFlame(c.getContext('2d'), 192, 256);
    const flameTex = track(new THREE.CanvasTexture(c));
    flameTex.colorSpace = THREE.SRGBColorSpace;
    const haloTex = track(
      canvasTexture(128, 128, (g) => {
        const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
        r.addColorStop(0, 'rgba(255, 176, 80, 0.7)');
        r.addColorStop(0.3, 'rgba(255, 130, 40, 0.26)');
        r.addColorStop(1, 'rgba(255, 110, 20, 0)');
        g.fillStyle = r;
        g.fillRect(0, 0, 128, 128);
      })
    );
    const glow = (map, w, h, y) => {
      const sp = new THREE.Sprite(
        track(new THREE.SpriteMaterial({ map, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false, toneMapped: false }))
      );
      sp.position.set(LAMP.x, LAMP.y + y, LAMP.z + 0.42);
      sp.scale.set(w, h, 1);
      world.add(sp);
      flames.push({ sp, w, h });
    };
    glow(haloTex, 2.6, 2.6, 0.72);
    glow(flameTex, 0.66, 0.88, 0.76);
    contact.rotation.x = -Math.PI / 2;
    contact.position.set(6.86, 1.13, 178.05);
    contact.renderOrder = 1;
    world.add(contact);
  }
  const lampLight = new THREE.PointLight('#ff9a3e', 5, 9, 1.6);
  lampLight.position.set(LAMP.x + 0.1, LAMP.y + 0.95, LAMP.z + 0.75);
  scene.add(lampLight);

  // --- Cloud banks for the short pass through the clouds -------------------------------
  const puffs = [];
  {
    const texes = [0, 1, 2].map(() => track(makePuffTexture()));
    const n = mobile ? 9 : 14;
    for (let i = 0; i < n; i += 1) {
      const mat = track(new THREE.MeshBasicMaterial({ map: texes[i % 3], transparent: true, depthWrite: false, fog: false }));
      puffMats.push(mat);
      const puff = new THREE.Mesh(sprigGeo, mat);
      const side = i % 2 ? 1 : -1;
      puff.userData = { x: side * rand(1.5, 9), y: rand(-5.5, 1.2), z: -6 - (i / n) * 52, w: rand(13, 22) };
      puff.renderOrder = 5 + i;
      air.add(puff);
      puffs.push(puff);
    }
  }

  // --- The branch from the drawing, for the opening close-ups ---------------------
  const PERCH = new THREE.Vector3(0, 60, 260);
  perch.position.copy(PERCH);
  {
    const tube = (points, r0, r1, seg = 60) => {
      const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
      const geo = track(new THREE.TubeGeometry(curve, seg, 1, 14, false));
      const p = geo.attributes.position;
      const centre = new THREE.Vector3();
      const v = new THREE.Vector3();
      for (let i = 0; i < p.count; i += 1) {
        const ringIndex = Math.floor(i / 15);
        const t = ringIndex / seg;
        curve.getPointAt(t, centre);
        v.fromBufferAttribute(p, i).sub(centre);
        const knots = 1 + (fbm(v.x * 2.2 + t * 14, v.y * 2.2 + v.z * 1.7, 3) - 0.45) * 0.42;
        v.multiplyScalar((r0 + (r1 - r0) * t) * knots).add(centre);
        p.setXYZ(i, v.x, v.y, v.z);
      }
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, barkMat);
      perch.add(mesh);
      return curve;
    };
    tube([[-3.4, -0.02, -0.25], [-1.4, -0.13, -0.05], [0, -0.115, 0.05], [1.6, -0.1, 0.0], [3.6, 0.12, -0.35]], 0.14, 0.085);
    // The fork falling away to the lower left
    const fork = tube([[-0.45, -0.14, 0.0], [-0.95, -0.42, 0.08], [-1.5, -0.95, 0.05], [-1.9, -1.7, -0.1]], 0.1, 0.045, 36);
    const twig = tube([[1.9, -0.08, -0.02], [2.3, 0.2, 0.1], [2.55, 0.62, 0.12]], 0.045, 0.012, 24);
    const n = 46;
    const leaves = new THREE.InstancedMesh(sprigGeo, sprigMat, n);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const v = new THREE.Vector3();
    for (let i = 0; i < n; i += 1) {
      if (i < 20) twig.getPointAt(rand(0.35, 1), v);
      else if (i < 34) fork.getPointAt(rand(0.45, 1), v);
      else v.set(rand(2.7, 3.7), rand(-0.05, 0.3), rand(-0.4, 0));
      v.add(new THREE.Vector3(rand(-0.16, 0.16), rand(-0.05, 0.2), rand(-0.14, 0.14)));
      q.setFromEuler(new THREE.Euler(rand(-0.7, 0.7), rand(-0.9, 0.9), rand(-1.4, 1.4)));
      const size = rand(0.32, 0.56);
      m.compose(v, q, new THREE.Vector3(size, size, size));
      leaves.setMatrixAt(i, m);
      const b = rand(0.75, 1.25);
      leaves.setColorAt(i, new THREE.Color(b, b, b * 0.85));
    }
    perch.add(leaves);
  }

  // --- Bird -------------------------------------------------------------------------
  const bird = createBird({ track, mobile });
  birdTone = bird.setTone;
  const BIRD_SCALE = 1.3;
  scene.add(bird.group);

  // --- Pollen drifting in the light ---------------------------------------------------
  const MOTES = mobile ? 70 : 160;
  const moteGeo = track(new THREE.BufferGeometry());
  const moteSeed = [];
  for (let i = 0; i < MOTES; i += 1) moteSeed.push([Math.random(), Math.random(), Math.random(), rand(0.3, 1)]);
  moteGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MOTES * 3), 3));
  const moteTex = track(
    canvasTexture(32, 32, (g) => {
      const r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      r.addColorStop(0, 'rgba(255, 226, 170, 1)');
      r.addColorStop(0.4, 'rgba(255, 196, 120, 0.45)');
      r.addColorStop(1, 'rgba(255, 180, 90, 0)');
      g.fillStyle = r;
      g.fillRect(0, 0, 32, 32);
    })
  );
  const motes = new THREE.Points(
    moteGeo,
    track(
      new THREE.PointsMaterial({
        map: moteTex,
        size: 0.05,
        transparent: true,
        opacity: 0.75,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
      })
    )
  );
  motes.frustumCulled = false;
  scene.add(motes);
  const driftMotes = (time, centre, spread, size) => {
    const p = moteGeo.attributes.position;
    for (let i = 0; i < MOTES; i += 1) {
      const [a, b, c, v] = moteSeed[i];
      const x = ((a + time * 0.012 * v) % 1) - 0.5;
      const y = ((b + time * 0.007 * v + Math.sin(time * 0.4 * v + a * 9) * 0.01) % 1) - 0.5;
      p.setXYZ(i, centre.x + x * spread, centre.y + y * spread * 0.7, centre.z + (c - 0.5) * spread * 0.8);
    }
    p.needsUpdate = true;
    motes.material.size = size;
  };

  // --- Shared helpers for the shots ----------------------------------------------------
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const span = (t, a, b) => clamp01((t - a) / (b - a));
  const bump = (t, at, w) => Math.max(0, 1 - Math.abs(t - at) / w) ** 0.7;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const tall = () => viewW / viewH < 0.85;
  const tmp = new THREE.Vector3();
  const tmp2 = new THREE.Vector3();

  const lens = (fov) => {
    if (Math.abs(camera.fov - fov) < 0.001) return;
    camera.fov = fov;
    camera.updateProjectionMatrix();
  };
  const aim = (px, py, pz, tx, ty, tz, fov, roll = 0) => {
    camera.position.set(px, py, pz);
    camera.up.set(0, 1, 0);
    camera.lookAt(tx, ty, tz);
    if (roll) camera.rotateZ(roll);
    lens(fov);
  };
  const placeBird = (x, y, z, yaw, bank, scale) => {
    bird.group.position.set(x, y, z);
    bird.group.rotation.set(0, yaw, bank, 'YXZ');
    bird.group.scale.setScalar(scale);
  };

  // The bird settles on the lamp post outside the gate, next to the flame
  const LAND = V(6.9, 1.12, 178.02);
  const homeCam = () => {
    if (tall()) return { x: 6.3, y: 1.95, z: 184.6, pitch: -0.13, yaw: 0.015, fov: 54 };
    // Wider windows push the lamp and the bird further to the right
    const wide = clamp01((viewW / viewH - 1.2) / 0.8);
    return { x: mix(5.6, 3.75, wide), y: 2.0, z: 184.4, pitch: 0.055, yaw: mix(0.02, -0.02, wide), fov: 43 };
  };

  // --- Drawing ----------------------------------------------------------------------------
  const drawMirror = () => {
    renderer.getDrawingBufferSize(mirrorSize);
    const w = Math.max(64, Math.floor(mirrorSize.x * 0.4));
    const h = Math.max(64, Math.floor(mirrorSize.y * 0.4));
    if (!mirror || mirror.image.width !== w || mirror.image.height !== h) {
      mirror?.dispose();
      mirror = new THREE.FramebufferTexture(w, h);
      mirror.magFilter = THREE.LinearFilter;
      mirror.minFilter = THREE.LinearFilter;
      mirrorU.uMirror.value = mirror;
    }
    mirrorU.uRes.value.copy(mirrorSize);
    const { x: rx, y: ry, z: rz } = camera.rotation;
    const y = camera.position.y;
    camera.position.y = 0.24 - y;
    camera.rotation.set(-rx, ry, -rz, 'YXZ');
    renderer.setViewport(0, 0, w / pixelRatio, h / pixelRatio);
    renderer.render(scene, camera);
    renderer.copyFramebufferToTexture(mirror);
    renderer.setViewport(0, 0, viewW, viewH);
    camera.position.y = y;
    camera.rotation.set(rx, ry, rz, 'YXZ');
  };

  const flicker = (time) => {
    const f = 0.9 + Math.sin(time * 9.1) * 0.05 + Math.sin(time * 23.7) * 0.04 + Math.sin(time * 14.3 + 1) * 0.04;
    flames.forEach(({ sp, w, h }, i) => sp.scale.set(w * (i ? 1.04 - (f - 0.9) * 0.8 : f), h * f, 1));
    lampLight.intensity = (moodName === 'day' ? 2.2 : 10) * f;
  };

  const draw = (time, { reflect = false } = {}) => {
    sky.position.copy(camera.position);
    domeU.uTurn.value = Math.sin(time * 0.012) * 0.006;
    flicker(time);
    // Shadows are static: redraw them only after the sun has moved
    const redraw = shadowsStale && world.visible;
    casters.visible = redraw;
    renderer.shadowMap.needsUpdate = redraw;
    bird.setPixel((2 * Math.tan((camera.fov * Math.PI) / 360)) / (viewH * pixelRatio * bird.group.scale.x));
    if (reflect) drawMirror();
    renderer.render(scene, camera);
    if (redraw) {
      shadowsStale = false;
      casters.visible = false;
    }
  };

  // --- Soft-focus backdrop for the close-ups: the campus itself, blurred ------------------
  let backdrop = null;
  const makeBackdrop = () => {
    const gl = renderer.getContext();
    const w = 160;
    const h = Math.max(60, Math.min(300, Math.round((w * viewH) / viewW)));
    const keep = camera.aspect;
    camera.aspect = w / h;
    camera.near = 1;
    aim(46, 26, 150, -30, 34, -120, 34.01);
    camera.updateProjectionMatrix();
    bird.group.visible = false;
    motes.visible = false;
    perch.visible = false;
    air.visible = false;
    world.visible = true;
    scene.background = null;
    renderer.setViewport(0, 0, w / pixelRatio, h / pixelRatio);
    draw(0);
    const px = new Uint8Array(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
    renderer.setViewport(0, 0, viewW, viewH);
    camera.aspect = keep;
    camera.near = 0.05;
    camera.updateProjectionMatrix();
    bird.group.visible = true;
    motes.visible = true;

    // Three box passes read as a lens blur at this size
    let src = Float32Array.from(px);
    let dst = new Float32Array(src.length);
    const blur = (r, dx, dy) => {
      for (let y = 0; y < h; y += 1) {
        for (let x = 0; x < w; x += 1) {
          for (let c = 0; c < 3; c += 1) {
            let sum = 0;
            for (let k = -r; k <= r; k += 1) {
              const sx = Math.min(w - 1, Math.max(0, x + k * dx));
              const sy = Math.min(h - 1, Math.max(0, y + k * dy));
              sum += src[(sy * w + sx) * 4 + c];
            }
            dst[(y * w + x) * 4 + c] = sum / (r * 2 + 1);
          }
        }
      }
      [src, dst] = [dst, src];
    };
    for (let i = 0; i < 3; i += 1) {
      blur(3, 1, 0);
      blur(3, 0, 1);
    }
    const out = new Uint8Array(w * h * 4);
    const strength = theme === 'light' ? 0.55 : 1;
    const discs = [];
    for (let i = 0; i < 26; i += 1) discs.push([rand(0, w), rand(h * 0.12, h * 0.5), rand(2.5, 6.5), rand(14, 50) * strength]);
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        const i = (y * w + x) * 4;
        let add = 0;
        discs.forEach(([dx, dy, r, a]) => {
          const d = Math.hypot(x - dx, y - dy);
          add += a * clamp01(r - d + 0.5) * (0.75 + 0.25 * clamp01(d / r));
        });
        out[i] = Math.min(255, src[i] + add);
        out[i + 1] = Math.min(255, src[i + 1] + add * 0.66);
        out[i + 2] = Math.min(255, src[i + 2] + add * 0.3);
        out[i + 3] = 255;
      }
    }
    backdrop?.dispose();
    backdrop = new THREE.DataTexture(out, w, h);
    backdrop.colorSpace = THREE.SRGBColorSpace;
    backdrop.magFilter = THREE.LinearFilter;
    backdrop.minFilter = THREE.LinearFilter;
    backdrop.wrapS = THREE.MirroredRepeatWrapping;
    backdrop.wrapT = THREE.MirroredRepeatWrapping;
    backdrop.needsUpdate = true;
  };

  const useSet = (name) => {
    world.visible = name === 'campus';
    perch.visible = name === 'branch';
    air.visible = name === 'air';
    sky.visible = name !== 'branch';
    scene.background = name === 'branch' ? backdrop : null;
    scene.fog.density = name === 'campus' ? MOODS[moodName].haze : 0;
  };
  // Drift the soft background a little so the camera move has parallax
  const slide = (x, y, zoom) => {
    backdrop.repeat.set(1 / zoom, 1 / zoom);
    backdrop.offset.set(0.5 - 0.5 / zoom + x, 0.5 - 0.5 / zoom + y);
  };

  // --- The film ----------------------------------------------------------------------------
  const CUT = { eye: 0, perch: 1.6, fins: 2.95, roof: 3.7, clouds: 4.5, name: 5.3, grow: 6.1, dive: 6.7, land: 8.35, home: 8.85 };

  const diveCurve = () => {
    const h = homeCam();
    return new THREE.CatmullRomCurve3(
      [V(-10, 172, -52), V(2, 150, -34), V(16, 112, 118), V(12, 42, 214), V(h.x + 1.2, h.y + 6, h.z + 13), V(h.x, h.y, h.z)],
      false,
      'centripetal'
    );
  };
  let dive = diveCurve();

  const shots = {
    // The lamp flame, reflected in the eye. The bird blinks, we ease back.
    eye(t) {
      setMood('facade');
      useSet('branch');
      const k = ease(span(t, 0.15, CUT.perch));
      const wide = tall() ? 1.55 : 1;
      const s = BIRD_SCALE;
      const d = mix(0.5, 1.15 * wide, k);
      const ex = PERCH.x - 0.18 * s;
      const ey = PERCH.y + 0.9 * s;
      const ez = PERCH.z + 0.24 * s;
      aim(ex - 0.44 * d * s, ey + 0.03 * s, ez + 0.86 * d * s, ex + mix(0, 0.1, k) * s, ey + mix(0.004, -0.02, k) * s, ez, mix(15, 27, k), mix(0.05, 0, k));
      slide(k * 0.03, 0.02, 1.5 - k * 0.12);
      placeBird(PERCH.x, PERCH.y, PERCH.z, 0, 0, s);
      const flame = 0.92 + Math.sin(t * 31) * 0.05 + Math.sin(t * 47) * 0.04;
      bird.pose({
        flame: flame * (1 - ease(span(t, 0.8, 1.45))),
        cornea: mix(0.35, 0.75, k),
        blink: bump(t, 0.92, 0.13),
        nod: Math.sin(t * 1.7) * 0.012,
        puff: 0.5 + 0.5 * Math.sin(t * 3),
      });
      driftMotes(t, tmp.set(ex, ey, ez + 0.6), 2.4, 0.016);
      draw(t);
    },

    // The drawing come to life: three-quarter view on the branch, then take-off
    perch(t) {
      setMood('facade');
      useSet('branch');
      const u = t - CUT.perch;
      const s = BIRD_SCALE;
      const back = tall() ? 1.55 : 1;
      const k = span(t, CUT.perch, CUT.fins);
      const jump = span(u, 0.92, 1.35);
      const lift = jump * jump * 2.6;
      aim(PERCH.x - 1.75 * back + k * 0.2, PERCH.y + 0.95 - k * 0.12, PERCH.z + 3.9 * back - k * 0.35, PERCH.x + 0.02, PERCH.y + 0.72 + lift * 0.3, PERCH.z, 30);
      slide(0.03 + k * 0.035, -k * 0.01, 1.32);
      const crouch = ease(span(u, 0.58, 0.84)) * (1 - span(u, 0.9, 1.0));
      const narrow = tall() ? 0.3 : 1;
      placeBird(PERCH.x + jump * jump * 1.3 * narrow, PERCH.y + lift * 0.62, PERCH.z + jump * jump * 1.7, 0.12 + jump * 0.5, -jump * 0.16, s);
      bird.pose({
        yaw: mix(0.62, -0.5, ease(span(u, 0.18, 0.48))) * (1 - jump),
        tilt: Math.sin(ease(span(u, 0.1, 0.55)) * Math.PI) * 0.16,
        nod: -0.22 * ease(span(u, 0.5, 0.8)) * (1 - jump),
        blink: bump(u, 0.3, 0.09),
        crouch,
        open: ease(span(u, 0.8, 1.02)),
        phase: 1.2 + (u - 0.86) * 21,
        amp: 1.0,
        pitch: ease(jump) * 0.8,
        fan: jump,
        cornea: 0.6,
        puff: 0.4,
      });
      driftMotes(t, tmp.set(PERCH.x, PERCH.y + 0.8, PERCH.z + 0.8), 5, 0.03);
      draw(t);
    },

    // Fast tracking shot along the blue fins
    fins(t) {
      setMood('facade');
      useSet('campus');
      const u = span(t, CUT.fins, CUT.roof);
      const x = mix(-84, -44, u);
      const y = 10.6 + Math.sin(u * 3) * 0.8;
      const z = 16.2;
      const far = tall() ? 1.35 : 1;
      aim(x + 3.2 - u * 1.4, y + 0.3, z + 5 * far, x + 0.8, y + 0.2, z - 1.5, 46, 0.05);
      placeBird(x, y - 0.55, z, Math.PI / 2 - 0.35, 0.2, 1.5);
      bird.pose({ open: 1, phase: t * 23, amp: 0.7, pitch: 0.95, yaw: -0.2, nod: 0.05, cornea: 0.5 });
      motes.visible = false;
      draw(t);
    },

    // Climbing past the red strip to the ANITS letters
    roof(t) {
      setMood('facade');
      useSet('campus');
      const u = span(t, CUT.roof, CUT.clouds);
      const back = tall() ? 1.5 : 1;
      aim(mix(-15, -10, u), mix(14, 19, u), 12 + 27 * back, mix(-1, 1.5, u), mix(23, 28, u), 12, 44, mix(-0.1, -0.02, u));
      // Rises from below left, crosses in front of the letters, sweeps past the lens
      const e = ease(u);
      const reach = tall() ? 0.42 : 1;
      tmp.set(mix(-3.4, 3.1, e) * reach, mix(-3.4, 1.5, Math.sqrt(u)), mix(-9.5, -4.4, u * u) * (tall() ? 1.25 : 1));
      tmp.applyQuaternion(camera.quaternion).add(camera.position);
      placeBird(tmp.x, tmp.y, tmp.z, mix(1.9, 0.75, e), mix(-0.55, 0.15, u), 1.3);
      bird.pose({ open: 1, phase: t * 20, amp: 0.8, pitch: mix(0.55, 0.85, u), yaw: -0.25, cornea: 0.5 });
      motes.visible = false;
      draw(t);
    },

    // A short burst through the clouds, into the sun
    clouds(t) {
      setMood('gate');
      useSet('air');
      const u = span(t, CUT.clouds, CUT.name);
      const yaw = Math.atan2(-sunDir.x, -sunDir.z) + 0.16;
      camera.position.set(0, 320, 0);
      camera.rotation.set(mix(0.12, 0.02, u), yaw, mix(-0.12, 0.08, u), 'YXZ');
      lens(48);
      camera.updateMatrixWorld();
      air.position.copy(camera.position);
      air.quaternion.copy(camera.quaternion);
      puffs.forEach((puff) => {
        const { x, y, z, w } = puff.userData;
        const zz = z + u * 46;
        puff.visible = zz < -0.8;
        puff.position.set(x * (tall() ? 0.55 : 1), y, zz);
        puff.scale.set(w, w * 0.62, 1);
        puff.material.opacity = 0.96 * clamp01((-zz - 0.8) / 5);
      });
      tmp.set(mix(-1.1, 0.7, ease(u)), mix(-0.9, 0.15, ease(u)), -5.6).applyQuaternion(camera.quaternion).add(camera.position);
      placeBird(tmp.x, tmp.y, tmp.z, yaw + Math.PI + mix(0.7, 0.25, u), mix(-0.45, 0.35, u), 1.3);
      bird.pose({ open: 1, phase: t * 18, amp: 0.75, pitch: 0.92, yaw: -0.3, cornea: 0.5 });
      motes.visible = false;
      draw(t);
    },

    // From straight above, seen through the letters, then the long dive to the gate
    dive(t) {
      setMood('gate');
      useSet('campus');
      const h = homeCam();
      const u = span(t, CUT.name, CUT.home);
      const early = span(t, CUT.name, CUT.dive);
      const turn = CUT.dive - 0.25;
      const late = ease(span(t, turn, CUT.home));
      dive.getPoint(t < turn ? mix(0, 0.2, ease(span(t, CUT.name, turn))) : mix(0.2, 1, late), camera.position);
      const tilt = ease(span(t, CUT.dive - 0.15, CUT.home - 0.2));
      camera.rotation.set(mix(-1.52, h.pitch, tilt), mix(-0.22, h.yaw, ease(u)), 0, 'YXZ');
      lens(mix(46, h.fov, late));

      // The bird leads the camera down, then settles by the flame
      const settle = ease(span(t, CUT.dive + 0.95, CUT.land));
      camera.updateMatrixWorld();
      const sway = Math.sin(t * 2.6);
      tmp.set(sway * 0.9, -0.5 + Math.sin(t * 3.3) * 0.35, mix(-11.5, -7.5, early)).applyQuaternion(camera.quaternion).add(camera.position);
      tmp2.copy(LAND);
      tmp2.y += Math.sin(settle * Math.PI) * 1.5;
      tmp.lerp(tmp2, settle);
      tmp.y = Math.max(tmp.y, LAND.y);
      const flare = ease(span(t, CUT.land - 0.6, CUT.land - 0.05));
      const fold = ease(span(t, CUT.land - 0.02, CUT.land + 0.32));
      const heading = mix(Math.PI - 0.1, -0.3, ease(span(t, CUT.land - 0.7, CUT.land)));
      placeBird(tmp.x, tmp.y, tmp.z, heading, sway * -0.22 * (1 - settle), BIRD_SCALE * mix(1.4, 1, settle));
      bird.pose({
        open: 1 - fold,
        phase: t * mix(17, 24, flare),
        amp: mix(0.55, 1, flare),
        pitch: (1 - flare * 0.95) * (1 - fold),
        crouch: Math.sin(span(t, CUT.land - 0.03, CUT.land + 0.4) * Math.PI) * 0.8,
        fan: flare * (1 - fold),
        yaw: -0.3 * fold,
        cornea: 0.5,
      });
      contact.material.opacity = ease(span(t, CUT.land - 0.25, CUT.land));
      motes.visible = late > 0.85;
      if (motes.visible) driftMotes(t, tmp.set(h.x + 1, 2.6, h.z - 5), 9, 0.035);
      const wet = ease(span(camera.position.y, 90, 45));
      mirrorU.uWet.value = wet;
      draw(t, { reflect: wet > 0.01 });
    },
  };

  // t: seconds since the 3D film started
  const seek = (t) => {
    motes.visible = true;
    if (t < CUT.perch) shots.eye(t);
    else if (t < CUT.fins) shots.perch(t);
    else if (t < CUT.roof) shots.fins(t);
    else if (t < CUT.clouds) shots.roof(t);
    else if (t < CUT.name) shots.clouds(t);
    else shots.dive(Math.min(t, CUT.home));
  };

  // --- Home page: the bird lives beside the lamp ---------------------------------------------
  const life = { yaw: -0.3, nod: 0, tilt: 0, aimYaw: -0.3, aimNod: 0, aimTilt: 0, next: 0, blinkAt: 1.2, hopAt: 7, px: 0, py: 0 };
  const home = (time, dt, { pointer = null, scroll = 0 } = {}) => {
    setMood('gate');
    useSet('campus');
    motes.visible = true;
    const h = homeCam();
    if (time > life.next) {
      life.next = time + rand(1.4, 3.6);
      life.aimYaw = rand(-0.85, 0.65);
      life.aimNod = rand(-0.14, 0.16);
      life.aimTilt = rand(-0.16, 0.16);
    }
    if (time > life.blinkAt + 0.3) life.blinkAt = time + (Math.random() < 0.25 ? 0.12 : rand(1.8, 4.6));
    if (time > life.hopAt + 0.5) life.hopAt = time + rand(7, 13);
    // It watches the pointer when there is one
    const wantYaw = pointer ? mix(-0.95, 0.75, clamp01(pointer.x * 0.5 + 0.5)) : life.aimYaw;
    const wantNod = pointer ? pointer.y * 0.26 : life.aimNod;
    // Birds move their heads in quick, settled steps
    const quick = 1 - Math.exp(-dt * 11);
    life.yaw += (wantYaw - life.yaw) * quick;
    life.nod += (wantNod - life.nod) * quick;
    life.tilt += ((pointer ? 0 : life.aimTilt) - life.tilt) * quick;
    const slow = 1 - Math.exp(-dt * 2.2);
    life.px += ((pointer ? pointer.x : 0) - life.px) * slow;
    life.py += ((pointer ? pointer.y : 0) - life.py) * slow;

    camera.rotation.set(h.pitch - life.py * 0.005, h.yaw - life.px * 0.012, 0, 'YXZ');
    camera.position.set(h.x + life.px * 0.14 + Math.sin(time * 0.23) * 0.04, h.y - life.py * 0.05 + Math.sin(time * 0.31) * 0.025 + scroll * 0.5, h.z);
    lens(h.fov);
    const hop = clamp01((time - life.hopAt) / 0.42);
    const air01 = Math.sin(hop * Math.PI);
    placeBird(LAND.x, LAND.y + air01 * 0.13, LAND.z, -0.3, 0, BIRD_SCALE);
    bird.pose({
      yaw: life.yaw,
      nod: life.nod,
      tilt: life.tilt,
      blink: bump(time, life.blinkAt, 0.085),
      puff: 0.5 + 0.5 * Math.sin(time * 1.9),
      crouch: Math.max(0, Math.sin(clamp01((time - life.hopAt + 0.14) / 0.14) * Math.PI)) * 0.5,
      open: air01 * 0.24,
      phase: 1.4,
      amp: 0.3,
      fan: air01 * 0.6,
      cornea: 0.5,
    });
    contact.material.opacity = 1 - air01 * 0.5;
    driftMotes(time, tmp.set(h.x + 1, 2.6, h.z - 5), 9, 0.035);
    mirrorU.uWet.value = 1;
    draw(time, { reflect: true });
  };

  const resize = (w, h) => {
    viewW = w;
    viewH = h;
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    dive = diveCurve();
  };

  // Drop resolution a step on devices that cannot keep up
  const MIN_RATIO = 0.6;
  const easeLoad = (factor = 0.8) => {
    if (pixelRatio <= MIN_RATIO) return false;
    pixelRatio = Math.max(MIN_RATIO, pixelRatio * factor);
    resize(viewW, viewH);
    return true;
  };

  const setTheme = (next) => {
    theme = next;
    moodName = '';
  };

  /*
   * Compile every material and upload every texture before the first shot, a
   * piece per frame, while the opening flame (plain CSS) covers the screen.
   * Then time real frames and pick a resolution this device can hold.
   */
  const prepare = async (nextFrame, film) => {
    const gl = renderer.getContext();
    const px = new Uint8Array(4);
    const time = (fn) => {
      const a = performance.now();
      fn();
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      return performance.now() - a;
    };
    setMood('facade');
    [world, perch, air].forEach((set) => {
      set.visible = true;
    });
    casters.visible = true;
    await renderer.compileAsync(scene, camera);
    if (film) {
      makeBackdrop();
      await nextFrame();
      for (const t of [CUT.perch + 1.25, CUT.fins + 0.3, CUT.clouds + 0.3, CUT.land - 0.3]) {
        seek(t);
        await nextFrame();
      }
    } else {
      home(0, 0.016);
      await nextFrame();
    }
    const probe = film ? () => seek(0.05) : () => home(0, 0.016);
    time(probe);
    let ms = (time(probe) + time(probe)) / 2;
    const budget = 24;
    for (let i = 0; i < 3 && ms > budget * 1.15 && pixelRatio > MIN_RATIO; i += 1) {
      easeLoad(Math.max(0.55, Math.sqrt(budget / ms)));
      time(probe);
      ms = (time(probe) + time(probe)) / 2;
      await nextFrame();
    }
    if (film) seek(0);
    return { ms: Math.round(ms), ratio: +pixelRatio.toFixed(2) };
  };

  const dispose = () => {
    scene.traverse((obj) => {
      if (obj.isInstancedMesh) obj.dispose();
    });
    disposables.forEach((d) => d.dispose?.());
    backdrop?.dispose();
    mirror?.dispose();
    renderer.dispose();
    renderer.forceContextLoss?.();
  };

  moodName = '';
  setMood('facade');
  return { seek, home, resize, prepare, easeLoad, setTheme, dispose, CUT };
}
