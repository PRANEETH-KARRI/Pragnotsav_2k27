import * as THREE from 'three';
import { createBird } from './bird/bird.js';
import { wingClock } from './bird/wings.js';
import { buildMainGate } from './places/mainGate.js';
import { buildEntryRoad, makePavers } from './places/entryRoad.js';
import { buildRoadShops } from './places/roadShops.js';
import { buildAdminFront, buildHospitalFront, TOWER_TOP } from './places/frontages.js';
import { FLOOR_Y } from './places/lobby.js';
import { cutIntoPatches } from './scene/patches';
import { carveStatues } from './statues/carve';
import { buildDeepam, SEAT } from './statues/deepam.js';
import { createGreenery } from './scene/greenery.js';
import { buildAdminBack, WING, ROAD } from './places/adminBack.js';
import { buildSideRoad, SIDE } from './places/sideRoad.js';
import { buildBlockSide, G as BLOCK_G, I as BLOCK_I } from './places/blockSide.js';
import { buildWalkway, DOOR } from './places/walkway.js';
import { buildExitSide, CIVIL, REAR } from './places/exitSide.js';
import { buildGateYard, DINING, CREAM as CREAM_BLOCK, WHITE as WHITE_BLOCK, YARD_END } from './places/gateYard.js';
import { buildMechSide, REACH, ROAD as MECH_ROAD } from './places/mechSide.js';
import { createGoldDots } from './scene/goldDots.js';
import { createColourBurst } from './scene/colourBurst.js';
import { createGrass } from './scene/grass.js';
import { createFinish, markStuff } from './scene/finish.js';
import { createAround } from './scene/around.js';
import { createFilmLens } from './scene/filmLens.js';
import { buildLawnSide } from './places/lawnSide.js';
import { buildGroundSide, STAGE } from './places/groundSide.js';
import {
  rand,
  canvasTexture,
  speckle,
  makeDetailTexture,
  makeFlatRoofTexture,
  makePanelTexture,
  makeLandMaterial,
  makeBuildingMaterial,
  paintLand,
  LAND as LAND_SHEET,
  worldMapped,
  translucent,
} from './kit/campusKit.js';

/*
 * Real-time 3D stage for the intro and the home page backdrop: the ANITS
 * Sangivalasa campus at sunset, modelled after reference photos, with the
 * Pragnotsav bird (./bird.js) as the guide.
 *  - Main block: long white front with blue framed bays of grey vertical fins,
 *    red accent strips, a taller central tower (red strip flanked by dark glass),
 *    a blue entrance canopy and white "ANITS" letters on the roof.
 *  - This is the admin block. Behind it stand the department blocks, a pair to a
 *    row: CSE and ECE, then CHEM and EEE, with a walkway down the middle.
 *  - The walkway ends at the Mechanical department, a U-shaped block with an
 *    entrance tower and open balconies that faces the admin block.
 *  - In front: the double road from the gate, the open ground and the stage.
 *  - The hospital beside the college road; playground, basketball court and the
 *    CSD / CSM block on the other side. Trees around, hills beyond.
 *  - Main gate (./mainGate.js): cream tower and canopy, red and navy pillars,
 *    sky-blue gates, name wall, statue shelter, palms.
 *
 * One scale throughout: everything is REAL (1.4) times its true size, plan,
 * heights, vehicles and people alike, measured on the satellite view (scale
 * bar) and in the photographs. +z is the road side (true north), so the hospital
 * (east) is at -x and the playground (west) at +x.
 *
 * A real metre is REAL units. The gate and main road lie at +z.
 * Everything on screen is a pure function of the intro time (see seek), so any
 * frame can be reproduced exactly.
 */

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

function makeAsphaltTexture() {
  return canvasTexture(
    512,
    512,
    (g, w, h) => {
      // Sun-bleached and dusty, with the stones showing
      g.fillStyle = '#8d877d';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 26; i += 1) {
        const [x, y, r] = [rand(90, w - 90), rand(90, h - 90), rand(30, 90)];
        const b = g.createRadialGradient(x, y, 0, x, y, r);
        b.addColorStop(0, i % 2 ? 'rgba(70,66,62,0.08)' : 'rgba(178,162,138,0.09)');
        b.addColorStop(1, i % 2 ? 'rgba(70,66,62,0)' : 'rgba(178,162,138,0)');
        g.fillStyle = b;
        g.fillRect(x - r, y - r, r * 2, r * 2);
      }
      speckle(g, w, h, 26000, ['rgba(52,50,48,0.42)', 'rgba(188,180,166,0.4)', 'rgba(92,86,80,0.5)', 'rgba(140,130,116,0.5)'], [0.8, 2.1]);
      for (let i = 0; i < 4; i += 1) {
        let x = rand(80, w - 80);
        let y = rand(80, h - 80);
        g.strokeStyle = 'rgba(48,46,44,0.35)';
        g.lineWidth = rand(0.5, 1);
        g.beginPath();
        g.moveTo(x, y);
        for (let k = 0; k < 7; k += 1) {
          x += rand(-20, 20);
          y += rand(-20, 20);
          g.lineTo(x, y);
        }
        g.stroke();
      }
    },
    { repeat: [1, 1] }
  );
}

/* Painted sign: navy capitals on white. */
function makeSignTexture(lines, w = 512, h = 128) {
  return canvasTexture(w, h, (g) => {
    g.fillStyle = '#f3f2ec';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#1d3f7c';
    g.lineWidth = 6;
    g.strokeRect(5, 5, w - 10, h - 10);
    g.fillStyle = '#1d3f7c';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    lines.forEach(([text, size, y]) => {
      g.font = `900 ${size}px "Arial Black", Arial, sans-serif`;
      g.fillText(text, w / 2, h * y, w - 40);
    });
  });
}

/* Widely spaced capitals, each on its own spot: x runs from 0 to 1. */
function makeLettersTexture(text) {
  return canvasTexture(1024, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.font = '900 236px "Arial Black", Arial, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'alphabetic';
    g.fillStyle = '#f4f3ee';
    const spots = [0.13, 0.365, 0.545, 0.7, 0.88];
    [...text].forEach((letter, i) => g.fillText(letter, spots[i] * w, h - 36));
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

/* Asphalt of the forecourt. Alpha stores how much water lies on it. */
function makeForecourtTexture() {
  const S = 1024;
  const tex = canvasTexture(
    S,
    S,
    (g, w, h) => {
      g.fillStyle = '#989187';
      g.fillRect(0, 0, w, h);
      // Broad worn patches, then the stones, then hairline cracks
      for (let i = 0; i < 60; i += 1) {
        const [x, y, r] = [Math.random() * w, Math.random() * h, 60 + Math.random() * 150];
        const tone = ['60,56,54', '168,150,122', '112,106,98'][i % 3];
        for (let ox = -w; ox <= w; ox += w) {
          for (let oy = -h; oy <= h; oy += h) {
            const b = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
            b.addColorStop(0, `rgba(${tone},0.2)`);
            b.addColorStop(1, `rgba(${tone},0)`);
            g.fillStyle = b;
            g.fillRect(x + ox - r, y + oy - r, r * 2, r * 2);
          }
        }
      }
      speckle(g, w, h, 90000, ['rgba(30,28,28,0.3)', 'rgba(222,212,196,0.24)', 'rgba(150,132,108,0.22)', 'rgba(20,20,22,0.2)'], [1, 2.8]);
      for (let i = 0; i < 7; i += 1) {
        let x = Math.random() * w;
        let y = Math.random() * h;
        g.strokeStyle = 'rgba(32,30,30,0.5)';
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(x, y);
        for (let k = 0; k < 16; k += 1) {
          x += rand(4, 26);
          y += rand(-14, 14);
          g.lineTo(x, y);
        }
        g.stroke();
      }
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
      const water = Math.min(1, Math.max(0, (n - 0.53) * 7));
      const i = (y * S + x) * 4;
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
    hall: -0.42, // the change of exposure in the entrance hall
    windows: 0.5,
    trees: '#d8a878',
    meadow: '#1c120a',
    puffs: '#ffc9a0',
    sky: SUNSET,
  },
  // Sun setting through the gate: burning sky, rim light, lamps take over
  gate: {
    dir: [0.537, 0.15, -0.829],
    sun: '#ff8a3c',
    power: 4.4,
    skyLight: '#d79a92',
    groundLight: '#7d4c36',
    fill: 1.75,
    fog: '#cf6a38',
    haze: 0.00085,
    exposure: 1.0,
    hall: -0.3,
    windows: 1.9,
    trees: '#b98a62',
    meadow: '#5c5540',
    puffs: '#ffbf92',
    sky: SUNSET,
  },
  // Up the double road into the sun, low beside the college
  drive: {
    dir: [-0.15, 0.135, -1],
    sun: '#ff8f3e',
    power: 5.2,
    skyLight: '#d8a898',
    groundLight: '#84543c',
    fill: 1.7,
    fog: '#e2783a',
    haze: 0.0011,
    exposure: 0.92,
    hall: -0.3,
    windows: 1.5,
    trees: '#a67450',
    meadow: '#2a1a0e',
    puffs: '#ffbf92',
    sky: { ...SUNSET, lowSun: [0.98, 0.34, 0.08], midSun: [0.5, 0.2, 0.17], halo: [0.75, 0.26, 0.04], darkSun: [0.12, 0.04, 0.06], clouds: 0.34 },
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
    hall: 0,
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
// The same morning with the sun ahead
MOODS.dayDrive = {
  ...MOODS.day,
  dir: [-0.15, 0.2, -1],
  sun: '#ffd08a',
  power: 4.2,
  fill: 1.9,
  fog: '#e8bd80',
  haze: 0.0014,
  exposure: 0.82,
  sky: { ...MOODS.day.sky, midAway: [0.1, 0.3, 0.66], midSun: [0.2, 0.36, 0.6], lowAway: [0.62, 0.55, 0.5], lowSun: [1.0, 0.56, 0.2], darkSun: [0.42, 0.36, 0.42], glowSun: [1.25, 0.8, 0.4], halo: [0.5, 0.26, 0.07], clouds: 0.38 },
};

// ---------------------------------------------------------------------------
// Scene
// ---------------------------------------------------------------------------
const nextTurn = () => new Promise((go) => {
  const line = new MessageChannel();
  line.port1.onmessage = () => {
    line.port1.close();
    go();
  };
  line.port2.postMessage(0);
});

export { carveStatues }; // so that the page can start them early

// The website shows the films of the flights, so what stands behind Admin is left out of it.
// It is there while recording (npm run film) and in the map viewer (built with mode 'campus').
const WHOLE = import.meta.env.DEV || import.meta.env.MODE === 'campus';

// surroundings: also build what stands outside the college, for the map viewer
export async function createCampusScene({ canvas, width, height, dpr, mobile, logo, crest = null, surroundings = false, statues = carveStatues(mobile), calm: atRest = null, fine = false }) {
  markStuff(fine); // fine: the finish of the films, see finish.js
  // Built in stretches, so the page stays awake; atRest() holds them while the visitor scrolls
  const breathe = async () => {
    await nextTurn();
    await atRest?.();
  };
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  // Asking for each shader's error log holds up the first picture by seconds; switch on to debug one
  renderer.debug.checkShaderErrors = false;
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
  const air = new THREE.Group(); // cloud pass
  scene.add(world, air);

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
  // One panorama for each sun, painted once and kept
  const panos = {};
  const newPano = () => track(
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
  const domeU = { uPano: { value: null }, uFloor: { value: new THREE.Vector3() }, uSunDir: skyU.uSunDir, uDisc: { value: 1 }, uTurn: { value: 0 } };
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
          uniform vec3 uFloor;
          uniform vec3 uSunDir;
          uniform float uDisc;
          uniform float uTurn;
          varying vec3 vDir;
          void main() {
            vec3 d = normalize(vDir);
            vec2 uv = vec2(atan(d.x, d.z) * 0.15915494 + 0.5 + uTurn, sqrt(max(d.y, 0.0)));
            vec3 col = texture2D(uPano, uv).rgb;
            col = mix(col, uFloor, smoothstep(0.0, 0.4, -d.y) * 0.8); // cloud below, seen from the air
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

  await breathe();
  // --- Lights ----------------------------------------------------------------
  const hemi = new THREE.HemisphereLight('#b9b4e0', '#7a5636', 1);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight('#ffb066', 3);
  sun.castShadow = true;
  const sm = mobile ? 1024 : 2048;
  sun.shadow.mapSize.set(sm * 1.5, sm); // wide enough for the yard outside the back gate
  Object.assign(sun.shadow.camera, { left: -310, right: 340, top: 215, bottom: -215, near: 50, far: 1200 });
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.7;
  scene.add(sun, sun.target);
  sun.target.position.set(0, 0, -20);

  const sunDir = new THREE.Vector3();
  let moodName = '';
  const lit = [];
  let birdTone = null;
  let groundMat = null;
  const windowGlow = { value: 0 };
  const treeTints = [];
  const puffMats = [];
  let shadowsStale = true;
  const shades = {}; // mood: { map, matrix }
  let exposure = 1;
  let fogNow = 0;
  let theme = 'dark';
  const setMood = (wanted) => {
    const name = theme === 'light' ? (wanted === 'drive' ? 'dayDrive' : 'day') : wanted;
    if (name === moodName) return;
    moodName = name;
    const m = MOODS[name];
    fogNow = m.haze;
    windowGlow.value = m.windows;
    sunDir.set(...m.dir).normalize();
    skyU.uSunDir.value.copy(sunDir);
    Object.keys(m.sky).forEach((k) => {
      if (k === 'clouds') skyU[k].value = m.sky[k];
      else skyU[k].value.set(...m.sky[k]);
    });
    if (!panos[name]) {
      panos[name] = newPano();
      renderer.setRenderTarget(panos[name]);
      renderer.render(paintScene, camera);
      renderer.setRenderTarget(null);
    }
    domeU.uPano.value = panos[name].texture;
    domeU.uFloor.value.set(...(theme === 'light' ? [0.62, 0.62, 0.72] : [0.36, 0.13, 0.12]));
    exposure = m.exposure;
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
    groundMat?.emissive.set(m.meadow);
    treeTints.forEach((mat) => mat.color.set(m.trees));
    puffMats.forEach((mat) => mat.color.set(m.puffs));
    birdTone?.(theme === 'light' ? 0.84 : 1);
    // The shadows of a sun that was there before are still kept
    const kept = shades[name];
    if (kept) {
      sun.shadow.map = kept.map;
      sun.shadow.matrix.copy(kept.matrix);
    } else if (Object.values(shades).some(({ map }) => map === sun.shadow.map)) sun.shadow.map = null;
    shadowsStale = !kept;
  };

  const GLOW = { emissive: '#ffb878', emissiveIntensity: 1 };

  // --- Materials -----------------------------------------------------------
  const std = (params) => {
    const { roughness, metalness, ...rest } = params;
    const mat = track(new THREE.MeshLambertMaterial(rest));
    if (params.emissiveMap && params.emissive === GLOW.emissive) lit.push(mat);
    return mat;
  };
  const roofTex = track(makeFlatRoofTexture());
  const roofMat = worldMapped(std({ map: roofTex, color: '#ffffff' }));
  const plaster = track(makePlasterTexture());

  const tiled = (tex, rx, ry = 1) => {
    const t = track(tex.clone());
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.needsUpdate = true;
    return t;
  };

  // New meshes go into this group
  const into = world;

  // Box with per-face materials: [px, nx, py, ny, pz, nz]
  const addBox = (w, h, d, x, y, z, mats, { cast = true, receive = true } = {}) => {
    const mesh = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), mats);
    mesh.position.set(x, y, z);
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    mesh.matrixAutoUpdate = false;
    mesh.updateMatrix();
    into.add(mesh);
    return mesh;
  };

  // Many plain boxes in one draw: [x, y, z, w, h, d, colour, turn]
  const unitBox = track(new THREE.BoxGeometry(1, 1, 1));
  const addBoxes = (list, mat, { cast = true, geo = unitBox } = {}) => {
    const inst = new THREE.InstancedMesh(geo, mat, list.length);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const at = new THREE.Vector3();
    const size = new THREE.Vector3();
    const c = new THREE.Color();
    list.forEach(([x, y, z, w, h, d, colour = '#ffffff', turn = 0, lean = 0], i) => {
      m.compose(at.set(x, y, z), q.setFromEuler(e.set(lean, turn, 0, 'YXZ')), size.set(w, h, d));
      inst.setMatrixAt(i, m);
      inst.setColorAt(i, c.set(colour));
    });
    inst.castShadow = cast;
    inst.receiveShadow = true;
    into.add(inst);
    return inst;
  };

  // --- Site plan ---------------------------------------------------------------
  // The gate stands at the corner of the ground, 65 m from the admin block. The
  // double road between them runs either side of x = GX - 5, the gate tower.
  const REAL = 1.4; // units to a real metre
  const GX = -48;
  const GATE_Z = 100;
  const ROAD_Z = GATE_Z + 30; // NRI Medical College Road, right before the gate
  const ROAD_W = 15;
  // Outside the gate, towards the main block: trees keep out of this line of sight
  const EYE = { x: -63.7, z: 123 };
  const inView = (x, z) => {
    const a = Math.atan2(x - EYE.x, EYE.z - z);
    return z < GATE_Z - 6 && z > 8 && a > 0.0 && a < 0.7;
  };

  const GARDEN_Z = -15; // back wall of the admin block
  const ROW_Z = [-66.5, -125.5]; // centre lines of the block pairs
  const CROSS_Z = -96;
  const MECH_Z = -180; // front wall of the Mechanical block, facing the admin block
  // [x, z, width, depth]
  const YARD_OUT = GARDEN_Z + (YARD_END + 3) * REAL;
  const roads = [
    [0, ROAD_Z, 1600, ROAD_W], // main road
    [GX + 0.9, 60, 9.3, 80], // double road from the gate...
    [GX - 10.9, 60, 9.3, 80], // ...and its other half
    [9.6, 18.9, 120.8, 10.6], // along the front of the main block
    [SIDE.x * REAL, -149.7, SIDE.w * REAL, 356.6], // down the side of the blocks and out by the exit gate
    [0, -95.6, 5, 158.8], // the walkway from admin to Mechanical
    [35, CROSS_Z, 70, 7], // between ECE and EEE
    [-91, (ROAD_Z - 340) / 2, 7, ROAD_Z + 340], // college road beside the hospital
    // As on the layout board at the gate: behind Blocks G, I and H, and out to NH 16; the path before them is in blockSide.js
    [34, GARDEN_Z + ROAD.z * REAL, 62, ROAD.w * REAL], // between the admin garden and ECE
    [36.5, GARDEN_Z + MECH_ROAD.z * REAL, 59.4, MECH_ROAD.w * REAL], // between EEE and Mechanical, on to Block G
    [155, -294, 5, 296],
    [178, YARD_OUT, 276, 6], // from the bus parking out to NH 16
    ...(surroundings ? [[-156, 84, 132, 7]] : []), // into the hospital
  ];
  // Plain buildings, all drawn at once: [x, z, w, d, h, kind, wall, roof]
  const buildings = [];
  const parapets = [];
  const parapet = (x, z, w, d, h, colour = '#eceae4', high = 0.95) => {
    const y = h + high / 2;
    parapets.push(
      [x, y, z - d / 2 + 0.2, w, high, 0.4, colour],
      [x, y, z + d / 2 - 0.2, w, high, 0.4, colour],
      [x - w / 2 + 0.2, y, z, 0.4, high, d, colour],
      [x + w / 2 - 0.2, y, z, 0.4, high, d, colour]
    );
  };
  const building = (x, z, w, d, h, kind, wall, roof = '#d8d2c8') => {
    buildings.push([x, z, w, d, h, kind, wall, roof]);
    parapet(x, z, w, d, h, wall);
  };

  await breathe();
  // --- Ground --------------------------------------------------------------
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
      const bare = Math.max(0, Math.min(1, (n * 0.6 + field * 0.4 - 0.4) * 5));
      c.setRGB(0.13 + bare * 0.2, 0.155 + bare * 0.045, 0.045 + bare * 0.05);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    groundGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  }
  const landU = { land: { value: null }, detail: { value: track(makeDetailTexture()) } };
  groundMat = track(makeLandMaterial(landU));
  groundMat.userData.stuff = 'soil';
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.receiveShadow = true;
  world.add(ground);

  const addFlat = (w, d, x, z, mat, y = 0.05) => {
    const m = new THREE.Mesh(track(new THREE.PlaneGeometry(w, d)), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    m.receiveShadow = true;
    world.add(m);
    return m;
  };

  // Roads: one tile is 8 m, laid by world position so it never stretches
  const asphalt = track(makeAsphaltTexture());
  asphalt.repeat.set(1 / 8, 1 / 8);
  const roadMat = worldMapped(std({ map: asphalt }));
  const pathMat = worldMapped(std({ map: asphalt }));
  pathMat.color.setRGB(2.7, 2.15, 1.75); // worn concrete
  pathMat.userData.stuff = 'concrete';
  const laneMat = worldMapped(std({ map: asphalt }));
  laneMat.color.setRGB(1.8, 1.52, 1.32); // the sun-bleached lanes between the blocks
  roads.forEach(([x, z, w, d], i) => addFlat(w, d, x, z, i === 5 ? pathMat : [4, 6, 8, 9].includes(i) ? laneMat : roadMat, 0.07 + i * 0.006));
  {
    const paint = [];
    for (let z = -280; z < -20; z += 10) paint.push([-91, 0.14, z, 0.18, 0.02, 3.6]);
    // Asphalt under the canopy, up to the forecourt
    addFlat(22.4, 25, GX - 5, 95, roadMat, 0.115);
    // Where the double road opens out in front of the main block
    addFlat(22, 12, GX - 5, 26, roadMat, 0.112);
    // Volleyball and throw ball courts, marked out on the bare earth
    [128, 151].forEach((cx) => {
      addFlat(15, 28, cx, -58, std({ color: '#b98a62', map: plaster }), 0.1);
      [[0, -12.6, 12.6, 0.14], [0, 12.6, 12.6, 0.14], [-6.3, 0, 0.14, 25.2], [6.3, 0, 0.14, 25.2], [0, 0, 12.6, 0.14]].forEach(([x, z, w, d]) => paint.push([cx + x, 0.13, -58 + z, w, 0.02, d]));
      [-6.6, 6.6].forEach((x) => paint.push([cx + x, 1.75, -58, 0.14, 3.5, 0.14]));
      paint.push([cx, 2.75, -58, 13, 1.4, 0.04]);
    });
    addBoxes(paint, std({ color: '#efe9dc' }), { cast: false });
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
      // The foot of the sheet stays under the fields; the hills come up out of them further back
      const foot = Math.max(0, 1 - depth / 0.22);
      const y = Math.max(-14, ridge * 330 * envelope + fbm(x * 0.01, z * 0.01, 3) * 18 - 25 - foot * foot * 40);
      pos.setY(i, y);
      const shade = 0.55 + fbm(x * 0.006, z * 0.006, 3) * 0.35;
      const up = Math.min(1, Math.max(0, y / 55));
      colors[i * 3] = (0.27 + 0.09 * up) * shade;
      colors[i * 3 + 1] = (0.28 + 0.19 * up) * shade;
      colors[i * 3 + 2] = (0.11 + 0.2 * up) * shade;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    const hills = new THREE.Mesh(geo, std({ vertexColors: true, roughness: 1 }));
    hills.position.set(0, 0, -1250);
    world.add(hills);
  }

  await breathe();
  // --- Main academic block ---------------------------------------------------
  const WING_H = 22;
  const genericFacade22 = track(makeGenericFacadeTexture(WING_H, 5));
  genericFacade22.userData.glow = track(lightsOf(() => makeGenericFacadeTexture(WING_H, 5)));

  const sideMat = (len, tex = genericFacade22) => {
    const n = Math.max(1, len / 30);
    return std({ map: tiled(tex, n, 1), emissiveMap: tiled(tex.userData.glow, n, 1), ...GLOW });
  };

  {
    // Tiled footpath along the front, with its kerb
    const pavers = track(makePavers());
    pavers.repeat.set(1 / 2.24, 1 / 2.24);
    addFlat(50.4, 4, -32.6, 11.8, worldMapped(std({ map: pavers })), 0.3);
    addFlat(50, 4, 33, 11.8, std({ color: '#7d6246', map: plaster }), 0.16); // planting bed on the other side
    const kerb = [];
    for (let x = -73; x < 83; x += 1) if (Math.abs(x + 0.5) > 11) kerb.push([(x + 0.5) * 0.7, 0.17, 13.9, 0.7, 0.34, 0.24, x % 2 ? '#dfa51c' : '#2b2a2b']);
    for (let x = -50; x < 58; x += 1) if (Math.abs(x + 0.5) > 8) kerb.push([x + 0.5, 0.15, 14.5, 1, 0.02, 0.18, '#ddd6c6']);
    addBoxes(kerb, std({}), { cast: false });
  }
  const addMesh = (geo, mat, at = [0, 0, 0], lean = 0) => {
    const mesh = new THREE.Mesh(track(geo), mat);
    mesh.position.set(...at);
    mesh.rotation.x = lean;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    world.add(mesh);
    return mesh;
  };
  const mirrorU = { uMirror: { value: null }, uRes: { value: new THREE.Vector2(1, 1) }, uWet: { value: 0 }, uGloss: { value: 0 } };
  // Asphalt after rain: puddles hold the sky, the rest only shines towards the light
  {
    const before = roadMat.onBeforeCompile;
    roadMat.onBeforeCompile = (shader, gl) => {
      before(shader, gl);
      Object.assign(shader.uniforms, mirrorU);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
          uniform sampler2D uMirror;
          uniform vec2 uRes;
          uniform float uWet;
          float wetNoise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            vec4 h = fract(sin(vec4(dot(i, vec2(12.99, 78.23)), dot(i + vec2(1, 0), vec2(12.99, 78.23)), dot(i + vec2(0, 1), vec2(12.99, 78.23)), dot(i + 1.0, vec2(12.99, 78.23)))) * 43758.55);
            return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y);
          }`)
        .replace('#include <dithering_fragment>', `#include <dithering_fragment>
          if (uWet > 0.0) {
            float pool = smoothstep(0.42, 0.68, wetNoise(vMapUv * 2.3) * 0.65 + wetNoise(vMapUv * 7.0) * 0.35);
            vec2 suv = gl_FragCoord.xy / uRes;
            suv.y = 1.0 - suv.y;
            float spread = mix(0.03, 0.005, pool);
            vec3 refl = texture2D(uMirror, suv).rgb * 0.34;
            refl += texture2D(uMirror, suv + vec2(0.002, spread)).rgb * 0.24;
            refl += texture2D(uMirror, suv - vec2(0.002, spread)).rgb * 0.24;
            refl += texture2D(uMirror, suv + vec2(-0.003, spread * 2.1)).rgb * 0.18;
            float facing = clamp(dot(normalize(vViewPosition), normalize(vNormal)), 0.0, 1.0);
            float fresnel = 0.12 + 0.88 * pow(1.0 - facing, 3.4);
            gl_FragColor.rgb = mix(gl_FragColor.rgb * (1.0 - 0.4 * uWet), refl, uWet * fresnel * mix(0.5, 0.95, pool));
          }`);
    };
    roadMat.customProgramCacheKey = () => 'wet asphalt';
    roadMat.needsUpdate = true;
  }
  // Polished tiles: they hold a soft reflection of the hall
  const polish = (mat) => {
    const before = mat.onBeforeCompile;
    mat.onBeforeCompile = (shader, gl) => {
      before(shader, gl);
      Object.assign(shader.uniforms, mirrorU);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform sampler2D uMirror;\nuniform vec2 uRes;\nuniform float uGloss;')
        .replace(
          '#include <dithering_fragment>',
          `#include <dithering_fragment>
          if (uGloss > 0.0) {
            vec2 suv = gl_FragCoord.xy / uRes;
            suv.y = 1.0 - suv.y;
            vec3 refl = texture2D(uMirror, suv).rgb * 0.4;
            refl += texture2D(uMirror, suv + vec2(0.002, 0.007)).rgb * 0.24;
            refl += texture2D(uMirror, suv + vec2(-0.002, -0.007)).rgb * 0.2;
            refl += texture2D(uMirror, suv + vec2(0.0, 0.017)).rgb * 0.16;
            float facing = clamp(dot(normalize(vViewPosition), normalize(vNormal)), 0.0, 1.0);
            float fresnel = 0.2 + 0.6 * pow(1.0 - facing, 2.4);
            gl_FragColor.rgb = mix(gl_FragColor.rgb, refl, uGloss * fresnel);
          }`
        );
    };
    mat.customProgramCacheKey = () => 'polished';
  };
  await breathe();
  const adminFront = buildAdminFront({ std, track, addBox, addBoxes, addMesh, lit, logo, mobile, plaster, roofMat, sideMat, polish, statues });

  // "ANITS" standing on the parapet of the tower, in front of its steel rails
  {
    const lettersTex = track(makeLettersTexture('ANITS'));
    const letterMat = std({ map: lettersTex, alphaTest: 0.5, side: THREE.DoubleSide, emissiveMap: lettersTex, emissive: '#ffe2bd', emissiveIntensity: 0.3 });
    const backMat = std({ map: lettersTex, alphaTest: 0.5, color: '#a9a8a2', side: THREE.DoubleSide });
    const geo = track(new THREE.PlaneGeometry(12.6, 3.15));
    for (let i = 0; i <= 6; i += 1) {
      const sheet = new THREE.Mesh(geo, i ? backMat : letterMat);
      sheet.position.set(0, TOWER_TOP + 1.3, 12.75 - i * 0.07);
      sheet.castShadow = !i;
      world.add(sheet);
    }
    const rails = [];
    for (let i = 0; i < 9; i += 1) rails.push([0, TOWER_TOP + 0.2 + i * 0.23, 12.2, 13.6, 0.07, 0.07]);
    for (let x = -5.4; x < 6; x += 2.16) rails.push([x, TOWER_TOP + 0.95, 12.1, 0.09, 2.1, 0.09]);
    addBoxes(rails, std({ color: '#8b9cb8' }), { cast: false });
  }

  await breathe();
  // --- Roofs of the admin block, and the Mechanical block facing it: a range with two wings ----
  const WHITE = '#efede8';
  const DARK_ROOF = '#8b857e';
  const solar = []; // [x, z, width, depth, roof height]
  const trims = []; // white pilasters, ledges and slabs
  const reds = [];
  const tanks = [];
  const FLOOR = 3.55 * REAL; // slab to slab
  const DEPT_H = 0.7 * REAL + 4 * FLOOR;
  // The back of the admin block is in adminBack.js; only its panels are up here
  [-1, 1].forEach((k) => [-17.5, -23.2, -28.9].forEach((z) => solar.push([k * 47.5, z, 15.5, 4.2, DEPT_H])));

  building(0, MECH_Z - 14, 116, 28, DEPT_H, 2, WHITE, DARK_ROOF);
  // Its wings; the walls towards the court are in mechSide.js
  [-1, 1].forEach((k) => {
    const reach = REACH * REAL;
    building(k * 47.5, MECH_Z + reach / 2, 21, reach, DEPT_H, 2, WHITE, DARK_ROOF);
    for (let i = 0; i < 3; i += 1) solar.push([k * 47.5, MECH_Z + 3.6 + i * 6.2, 15.5, 4.2, DEPT_H]);
  });
  [-44, -27, 27, 44].forEach((x) => [-7, -14, -21].forEach((z) => solar.push([x, MECH_Z + z, 14.5, 4.6, DEPT_H])));
  building(-14, MECH_Z - 17, 8, 8, DEPT_H + 2.8, 1, WHITE, '#cfc9bf');
  building(13, MECH_Z - 19, 9, 6, DEPT_H + 2.4, 1, '#8fb4d6', '#e6e2da');
  tanks.push([5, MECH_Z - 20, DEPT_H], [1.5, MECH_Z - 20, DEPT_H]);
  await breathe();
  // --- Department blocks: two long bars and a core, a pair to every row ---------------
  // From the admin block: CSE and ECE, then CHEM and EEE
  const BLOCK = { bar: 21, core: 9, d: 45 };
  const NAMES = [['CSE', 'ECE'], ['CHEM', 'EEE']];
  const roofNames = [];
  const coverMat = worldMapped(std({ map: roofTex, color: DARK_ROOF }));
  ROW_Z.forEach((z, row) =>
    [-1, 1].forEach((side, s) => {
      const w = BLOCK.bar * 2 + BLOCK.core;
      const x = side * (9 + w / 2);
      const inner = side * 9;
      [-1, 1].forEach((k) => {
        const bx = x + k * (BLOCK.bar / 2 + BLOCK.core / 2);
        if (k === side) building(bx, z, BLOCK.bar, BLOCK.d, DEPT_H, 2, WHITE, DARK_ROOF);
        else {
          // Along the walkway a corridor runs in at the entrance; the fronts are in walkway.js
          const [gap, deep] = [DOOR.half * REAL * 2, DOOR.deep * REAL];
          const part = (BLOCK.d - gap) / 2;
          [-1, 1].forEach((e) => buildings.push([bx, z + (e * (gap + part)) / 2, BLOCK.bar, part, DEPT_H, 2, WHITE, DARK_ROOF]));
          buildings.push([bx + (side * deep) / 2, z, BLOCK.bar - deep, gap, DEPT_H, 2, WHITE, DARK_ROOF]);
          trims.push([inner + (side * deep) / 2, DEPT_H - 0.35, z, deep, 0.6, gap + 0.1]);
          addFlat(deep, gap + 0.1, inner + (side * deep) / 2, z, coverMat, DEPT_H + 0.02);
          parapet(bx, z, BLOCK.bar, BLOCK.d, DEPT_H, WHITE);
        }
        for (let i = 0; i < 5; i += 1) solar.push([bx, z - 17.4 + i * 8.5, 16.4, 4.9, DEPT_H]);
      });
      building(x, z, BLOCK.core, BLOCK.d - 9, DEPT_H - 1.2, 1, WHITE, '#a49d94');
      // Stair room and the blue and white tank house
      building(x - side * 0.4, z - 11.5, 7.4, 7, DEPT_H + 2.6, 1, WHITE, '#cfc9bf');
      building(x, z + 13, 8, 5.4, DEPT_H + 2.2, 1, '#8fb4d6', '#e6e2da');
      tanks.push([x + 1.6, z + 5.4, DEPT_H - 1.2], [x - 1.6, z + 5.4, DEPT_H - 1.2]);
      const name = NAMES[row][s];
      if (name) roofNames.push([name, x, z - 0.4]);
    })
  );
  roofNames.forEach(([name, x, z]) => {
    const board = addFlat(8.4, 4.2, x, z, std({ map: track(makeSignTexture([[name, 74, 0.54]], 256, 128)) }), DEPT_H - 1.1);
    board.castShadow = false;
  });

  await breathe();
  // --- Hospital, the CSD / CSM block and the older buildings -----------------------------
  const CREAM = '#dccbb2';
  if (surroundings) {
    [-124, -192].forEach((x) => {
      building(x, -10, 44, 160, 27, 1, x > -150 ? '#d2a98e' : CREAM, '#bdb5aa');
      for (let i = 0; i < 24; i += 1) solar.push([x, -84 + i * 6.4, 38, 4.6, 27]);
    });
    buildHospitalFront({ std, track, addBox, addBoxes, plaster, glow: GLOW, x: -102, z0: 70, z1: -90, high: 27 });
    building(-158, -10, 24.2, 46, 31, 1, '#e3d6c2', '#cdc5b8');
    building(-158, -62, 24.2, 24, 23, 1, CREAM);
    building(-158, -102, 112, 24, 24, 1, CREAM, '#c7bfb3');
    building(-158, 62, 24.2, 10, 9, 1, '#e8dfd0');
    tanks.push([-162, -18, 31], [-154, -18, 31], [-162, -2, 31]);
  }

  // Blocks G and I across the side road; the walls seen from the road and the path are in blockSide.js
  const across = ({ x0, x1, z0, z1, h }, wall, roof, deep = 0) => {
    const [a, b, n, f] = [(x0 + deep) * REAL, x1 * REAL, GARDEN_Z + z0 * REAL, GARDEN_Z + z1 * REAL];
    building((a + b) / 2, (n + f) / 2, b - a, n - f, h * REAL, 1, wall, roof);
    return [(a + b) / 2, (n + f) / 2, h * REAL];
  };
  const onG = across(BLOCK_G, '#a39a88', '#b9b2a7', BLOCK_G.body);
  // Block I: a range along the path and a wing behind it, round the court it shares with Block G
  const turn = BLOCK_I.yard.z + 2.2;
  const onI = across({ ...BLOCK_I, z1: turn }, '#93a5cb', '#b9b2a7');
  const wing = across({ ...BLOCK_I, x0: BLOCK_I.yard.x + 2.2, z0: turn, h: BLOCK_I.low }, '#93a5cb', '#b9b2a7');
  for (let i = 0; i < 7; i += 1) solar.push([onG[0] + 1, -222 + i * 7, 11, 4.2, onG[2]], [wing[0], -228 + i * 7, 15, 4.2, wing[2]]);
  building(onG[0], -172, 7, 5, onG[2] + 3.2, 1, '#e6e0d4');
  tanks.push([onG[0] - 3, -166.8, onG[2]], [onG[0] + 3, -166.8, onG[2]]);
  // The blue block with maroon bands behind the panel room
  if (surroundings) {
    building(118, -6, 18, 18, 22, 1, '#8fb9de', '#c9c2b4');
    for (let f = 1; f < 5; f += 1) reds.push([108.9, f * 4.4, -6, 0.3, 0.3, 18.2], [118, f * 4.4, -15.1, 18.2, 0.3, 0.3]);
  }
  addFlat(9, 4.5, onG[0], -178, std({ map: track(makeSignTexture([['BLOCK G', 58, 0.54]], 256, 128)) }), onG[2] + 0.1);
  addFlat(11, 5.5, onI[0], -171, std({ map: track(makeSignTexture([['BLOCK I', 58, 0.54]], 256, 128)) }), onI[2] + 0.1);

  const onH = across(CIVIL, '#a79c8c', '#b5afa4'); // Block H, Civil Engineering
  addFlat(12, 6, onH[0], onH[1], std({ map: track(makeSignTexture([['CIVIL', 74, 0.54]], 256, 128)) }), onH[2] + 0.1);
  across(REAR, '#ece6e8', '#b5aea4'); // the one block behind Mechanical

  // Outside the back gate: the dining block round two sides of its court, the cream block and the white one
  {
    const { x0, x1, z0, z1, h, deep, wide } = DINING;
    across({ x0, x1: x1 - 4.2, z0, z1: z0 - deep, h }, '#8f9585', '#aeaca0');
    across({ x0: x1 - wide, x1: x1 - 4.2, z0: z0 - deep, z1, h }, '#a3a593', '#aeaca0');
    across(CREAM_BLOCK, '#e9dcb4', '#b9b2a2');
    across(WHITE_BLOCK, '#eef0f1', '#bdb9b0');
    building(74, -500, 96, 20, 15, 1, '#93a8a4', '#aeb4ae'); // the long hostel that closes the view
  }

  // Flats beyond the compound wall, as seen across the ground
  if (surroundings) {
    building(66, 121, 24, 25, 23, 1, '#efe5c6', '#c9c2b4');
    building(22, 168, 34, 18, 26, 1, '#f1efe9', '#c9c7c0');
    building(113, 66, 22, 18, 17, 1, '#bfdfda', '#cfd2cc');
    building(108, 32, 18, 34, 19, 1, '#ecebe6', '#bdb9b0');
    // Their balconies: a slab, a wall in front and a dark doorway behind, floor by floor
    const slabs = [];
    const doors = [];
    const rows = (floors, spots, colour, put) => {
      for (let f = 1; f < floors; f += 1) spots.forEach((u) => {
        slabs.push(put(u, f * 4.5, 0.75, 5.4, 0.2, 1.5, colour), put(u, f * 4.5 + 0.7, 1.45, 5.4, 1.2, 0.14, colour));
        doors.push(put(u, f * 4.5 + 1.7, 0.03, 4.4, 2.9, 0.06, '#6b625a'));
      });
    };
    rows(5, [57.5, 66, 74.5], '#f6eed4', (u, y, out, w, h, d, c) => [u, y, 108.5 - out, w, h, d, c]);
    rows(5, [9, 17.7, 26.3, 35], '#faf8f2', (u, y, out, w, h, d, c) => [u, y, 159 - out, w, h, d, c]);
    rows(4, [21, 32, 43], '#f4f2ea', (u, y, out, w, h, d, c) => [99 - out, y, u, d, h, w, c]);
    addBoxes(slabs, std({}));
    addBoxes(doors, std({}), { cast: false });
  }

  // The shops along both sides of the road before the gate: [x0, x1, z0, z1]
  const SHOPS = { left: [-172, -98, 104, ROAD_Z - ROAD_W / 2], near: [-40, 66, ROAD_Z + ROAD_W / 2, ROAD_Z + ROAD_W / 2 + 14] };
  {
    const at = (x, z, turn) => new THREE.Matrix4().makeRotationY(turn).setPosition(x / REAL, 0, z / REAL);
    await breathe();
    const shops = buildRoadShops({
      std,
      track,
      mobile,
      lit,
      runs: [
        { at: at(-101, ROAD_Z - ROAD_W / 2 - 6, 0), shops: 11 },
        { at: at(-37, ROAD_Z + ROAD_W / 2 + 6, Math.PI), shops: 16, from: 5 },
      ],
    });
    shops.group.scale.setScalar(REAL);
    world.add(shops.group);
  }
  const atShops = (x, z, r = 3) => Object.values(SHOPS).some(([x0, x1, z0, z1]) => x > x0 - r && x < x1 + r && z > z0 - r && z < z1 + r);

  // Ground that is already spoken for: [x0, x1, z0, z1]
  const blocked = [
    [-60, 60, -40, 32], // main block and its court
    [-61, 61, -232, -38], // department blocks and Mechanical
    ...(surroundings ? [[-218, -98, -118, 92], [52, 80, 106, 135], [3, 41, 157, 179], [97, 129, -17, 77]] : []), // hospital, flats beyond the wall
    [-98, -58, -232, 20], // tree belt and cycle shed beside the blocks
    [88, 216, -290, -18], // playground, CSD / CSM
    [69, 114, -290, 14], // side road, panel room, basketball court, Blocks G and I
    [-50, 172, -478, -286], // the bus parking and the blocks round it
    [-98, -50, -352, -290], // the lane to the hospital
    [20, 128, -516, -478],
    [-37, 84, 30, GATE_Z - 2], // the ground and the stage
    [-86, -34, 16, GATE_Z + 8], // double road, shops
    [GX - 50, GX + 72, GATE_Z - 22, ROAD_Z - 4], // gate and forecourt
    [-62, 92, -338, -214],
    [-800, 800, ROAD_Z - 11, ROAD_Z + 11], // main road
    ...Object.values(SHOPS),
    ...roads.map(([x, z, w, d]) => [x - w / 2 - 2, x + w / 2 + 2, z - d / 2 - 2, z + d / 2 + 2]),
  ];
  const isBlocked = (x, z, r = 0) => blocked.some(([x0, x1, z0, z1]) => x > x0 - r && x < x1 + r && z > z0 - r && z < z1 + r);

  // Every plain building in one draw
  {
    const geo = track(unitBox.clone());
    const kinds = new Float32Array(buildings.length);
    const tints = new Float32Array(buildings.length * 3);
    const c = new THREE.Color();
    buildings.forEach(([, , , , , kind, , roof], i) => {
      kinds[i] = kind;
      c.set(roof).toArray(tints, i * 3);
    });
    geo.setAttribute('aKind', new THREE.InstancedBufferAttribute(kinds, 1));
    geo.setAttribute('aRoof', new THREE.InstancedBufferAttribute(tints, 3));
    addBoxes(
      buildings.map(([x, z, w, d, h, , wall]) => [x, h / 2, z, w, h, d, wall]),
      Object.assign(track(makeBuildingMaterial({ plaster, roof: roofTex, glow: windowGlow })), { userData: { stuff: 'print' } }),
      { geo }
    );
    addBoxes(parapets, std({ map: plaster }));
    addBoxes(trims, std({ color: WHITE, map: plaster }));
    addBoxes(reds, std({ color: '#a8352c', map: plaster }));
    addBoxes(
      tanks.map(([x, z, y], i) => [x, y + 1, z, 2, 2, 2, i % 3 ? '#26272b' : '#e2e4e6']),
      std({}),
      { geo: track(new THREE.CylinderGeometry(0.5, 0.52, 1, 14)) }
    );
  }

  // Solar tables: modules on a light steel frame, leaning to the noon sun
  {
    const table = track(makePanelTexture(mobile ? 5 : 8, 2));
    const top = std({ map: table });
    const edge = std({ color: '#8d959e' });
    const list = [];
    const legs = [];
    solar.forEach(([x, z, w, d, y]) => {
      list.push([x, y + 2, z, w, 0.14, d, '#ffffff', 0, -0.17]);
      const n = Math.max(2, Math.round(w / 5));
      for (let i = 0; i <= n; i += 1) {
        const lx = x - w / 2 + 0.4 + (i / n) * (w - 0.8);
        legs.push([lx, y + 1.25, z + d * 0.33, 0.14, 2.5, 0.14], [lx, y + 0.8, z - d * 0.33, 0.14, 1.6, 0.14]);
      }
    });
    addBoxes(list, [edge, edge, top, edge, edge, edge]);
    addBoxes(legs, edge, { cast: false });
  }

  await breathe();
  // --- Buses, cars and street lamps -------------------------------------------------
  {
    const paint = [];
    const glass = [];
    const coats = ['#e9e9e6', '#c9ccd0', '#8e1f1f', '#2f3b4c', '#e9e9e6', '#4a4d52', '#b9b2a4', '#23508a'];
    const car = (x, z, turn) => {
      paint.push([x, 1.0, z, 5.6, 1.05, 2.4, coats[Math.floor(Math.random() * coats.length)], turn]);
      glass.push([x, 1.82, z, 3.1, 0.8, 2.1, '#1d2228', turn]);
    };
    const bus = (x, z, turn) => {
      paint.push([x, 2.4, z, 13.6, 3.4, 3.4, '#e2a51f', turn], [x, 4.2, z, 13.4, 0.26, 3.2, '#f1efe8', turn]);
      glass.push([x, 3.05, z, 13.66, 1.15, 3.46, '#1d2228', turn]);
    };
    const q = Math.PI / 2;
    for (let i = 0; i < 9; i += 1) bus(119 + i * 4.7, -27, q + 0.06);
    if (surroundings) for (let i = 0; i < 26; i += 1) if (Math.random() < 0.8) car(-210 + i * 4.2, 94, q + rand(-0.05, 0.05));
    [[-89, 40], [-93, -60], [-89, -130], [-93, 118]].forEach(([x, z]) => car(x, z, q));
    [[74, 3.4], [150, -3.4], [-190, 3.4]].forEach(([x, k]) => car(x, ROAD_Z + k, 0));
    bus(-93, -20, q);
    bus(34, ROAD_Z - 3.4, 0);
    addBoxes(paint, std({}));
    addBoxes(glass, std({}), { cast: false });

    const poles = [];
    for (let z = -150; z < -146; z += 26) poles.push([63.4, 4.9, z, 0.18, 9.8, 0.18], [64.6, 9.8, z, 2.8, 0.13, 0.16]);
    addBoxes(poles, std({ color: '#7b8086' }), { cast: false });
  }

  // --- Main gate: real metres inside, placed at the one scale ----------------
  const gateX = (x) => GX - 5 + x * REAL;
  const gateZ = (z) => GATE_Z + z * REAL;
  await breathe();
  const mainGate = buildMainGate({ std, track, logo, mobile, lit, hanuman: surroundings }); // the film never looks at him, only the map viewer does
  mainGate.group.position.set(GX - 5, 0, GATE_Z);
  mainGate.group.scale.setScalar(REAL);
  world.add(mainGate.group);
  await breathe();
  const entryRoad = buildEntryRoad({ std, track, logo, mobile, lit, statues });
  entryRoad.group.position.copy(mainGate.group.position);
  entryRoad.group.scale.setScalar(REAL);
  world.add(entryRoad.group);

  await breathe();
  // --- Trees -------------------------------------------------------------------
  const treeSpots = [];
  // The way the camera comes down to the road and the gate stays open
  const underWay = (x, z) => {
    if (z < GATE_Z + 6 || z > 330) return false;
    const mid = GX - 5 - Math.max(0, z - GATE_Z) * 0.52;
    return z < 190 ? x > mid - 26 && x < -14 : Math.abs(x - mid) < 20;
  };
  const plant = (x, z, size) => {
    if (!inView(x, z) && !underWay(x, z) && !atShops(x, z)) treeSpots.push([x, z, size]);
  };
  const onRoad = (x, z, r = 1.5) => roads.some(([rx, rz, w, d]) => Math.abs(x - rx) < w / 2 + r && Math.abs(z - rz) < d / 2 + r);
  // Thick belts down both sides of the department blocks
  for (let z = 16; z > -226; z -= mobile ? 8 : 4.6) {
    [[-66, 3.5], [-75, 3.5], [77, 5]].forEach(([x, wide]) => {
      const tx = x + rand(-wide, wide);
      const tz = z + rand(-2.5, 2.5);
      // The cycle shed runs along this side of the main block
      if (x < 0 && z > -46) return;
      // Leaf by leaf along the side road, in sideRoad.js and blockSide.js
      if (x > 0) return;
      if (!onRoad(tx, tz)) plant(tx, tz, rand(4.6, 7.6));
    });
    if (z > -96) plant(-98 + rand(-1.6, 1.6), z + rand(-2, 2), rand(3.4, 5.4));
  }
  // The belt of trees behind the Mechanical block
  for (let x = -60; x < 54; x += 5.5) plant(x + rand(-1.5, 1.5), -229 + rand(-3, 3), rand(4.2, 6));
  // Big dark trees closing the far end of the garden on the CSE side
  [[-63.5, -23, 6.2], [-66, -29, 7], [-64, -35.5, 6.6], [-69, -38, 7.2], [-71, -25, 6.8]].forEach((t) => plant(...t));
  // Round the playground, and a few standing in the open
  for (let i = 0; i < 60; i += 1) {
    const along = i / 60;
    const x = along < 0.5 ? 92 + along * 2 * 122 : 214 + rand(-3, 3);
    const z = along < 0.5 ? -18 + rand(-3, 3) : -20 - (along - 0.5) * 2 * 160;
    if (z > -104 && (along > 0.5 || x < 116 || x > 160)) plant(x, z, rand(3.2, 5.8));
  }
  for (let i = 0; i < 26; i += 1) plant(rand(196, 213), rand(-172, -80), rand(2.4, 4));
  // Edges of the ground: open in the middle and towards the gate
  for (let i = 0; i < 40; i += 1) {
    if (i < 24) plant(rand(76, 81), rand(34, 96), rand(3.6, 6));
    if (i < 6) plant(rand(-10, 76), 93 + rand(-2, 2), rand(2.6, 4));
      }
  // Beside the college road, in front of the hospital
  for (let z = 95; z > 72; z -= 5) plant(-99 + rand(-2, 2), z, rand(3.4, 5.4));
  if (!surroundings) {
    // Nothing but trees where the college ends
    const [reach, gap] = mobile ? [150, 11] : [200, 8];
    for (let x = -100; x > -100 - reach; x -= gap) for (let z = 108; z > -130; z -= gap) plant(x + rand(-3, 3), z + rand(-3, 3), rand(4.2, 7.2));
    for (let z = 104; z > 2; z -= gap) for (let x = 90; x < 90 + reach * 0.6; x += gap) plant(x + rand(-3, 3), z + rand(-3, 3), rand(4, 6.8));
    for (let x = 30; x < 330; x += gap) plant(x + rand(-2, 2), ROAD_Z - 14 + rand(-1.5, 1.5), rand(3.6, 5.4)); // along the road
    for (let x = -330; x < 330; x += gap) if (x < -110 || x > -12) [15, 25, 33].forEach((d) => plant(x + rand(-2, 2), ROAD_Z + d + rand(-2, 2), rand(3.6, 5.8)));
  }
  // Open ground round the block behind Mechanical
  for (let i = 0; i < 62; i += 1) plant(rand(-58, 34), rand(-318, -278), rand(2.6, 5));
  for (let i = 0; i < 20; i += 1) plant(rand(-58, -20), rand(-264, -226), rand(2.6, 4.6));
  // Dense tree cover around the campus fading into the countryside
  let guard = 0;
  while (treeSpots.length < (mobile ? 1200 : 2500) && guard < 24000) {
    guard += 1;
    const r = Math.pow(Math.random(), 0.7) * 700 + 60;
    const a = Math.random() * Math.PI * 2;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r * 0.9 - 40;
    if (isBlocked(x, z) || inView(x, z) || underWay(x, z)) continue;
    const clump = fbm(x * 0.01 + 7, z * 0.01 + 2, 3);
    if (clump < 0.36) continue;
    treeSpots.push([x, z, rand(2.6, 6.6)]);
  }

  const mix01 = (a, b, t) => a + (b - a) * t;
  // Trees are built once leaf by leaf, photographed from the side and from
  // above, and every tree on campus is one camera-facing card of those photos.
  const sprigMat = std({ map: track(makeSprigTexture()), alphaTest: 0.45, side: THREE.DoubleSide });
  const sprigGeo = track(new THREE.PlaneGeometry(1, 1));
  const leafMat = translucent(std({ map: sprigMat.map, alphaTest: 0.42, side: THREE.DoubleSide }), 0.13); // the same leaves out in the sun
  leafMat.color.setRGB(2.5, 2.35, 1.9);
  const barkMat = std({ map: track(makeBarkTexture()) });
  const TILES = 6; // three kinds of tree: side views, then the crowns from above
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
    const COUNT = mobile ? 1900 : 4200;
    // Broad neem, upright mango, wide rain tree: [spread, low, high, lobe, squash]
    const KINDS = [[0.27, 0.42, 0.8, 0.135, 0.85], [0.17, 0.36, 0.86, 0.125, 1.05], [0.34, 0.54, 0.76, 0.125, 0.62]];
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
      const [spread, low, high, lobe, squash] = KINDS[k];
      for (let l = 0; l < 19; l += 1) {
        const la = l * 2.4 + k * 1.7;
        const lr = l === 0 ? 0 : spread * Math.sqrt(l / 18) * rand(0.85, 1.12);
        lobes.push([Math.cos(la) * lr, mix01(low, high, 1 - (lr / spread) * rand(0.35, 0.95)), Math.sin(la) * lr, lobe * rand(0.7, 1.15)]);
      }
      const leaves = new THREE.InstancedMesh(sprigGeo, sprigMat, COUNT);
      for (let i = 0; i < COUNT; i += 1) {
        const [lx, ly, lz, lr] = lobes[i % lobes.length];
        const u = Math.random() * 2 - 1;
        const a = Math.random() * Math.PI * 2;
        const ring = Math.sqrt(1 - u * u);
        const depth = Math.cbrt(rand(0.3, 1));
        v.set(lx + ring * Math.cos(a) * lr * depth, ly + u * lr * squash * depth, lz + ring * Math.sin(a) * lr * depth);
        q.setFromEuler(e.set(rand(-1.2, 1.2), Math.random() * Math.PI * 2, rand(-1.2, 1.2)));
        const size = rand(0.036, 0.066) * (mobile ? 1.35 : 1);
        m.compose(v, q, new THREE.Vector3(size, size, size));
        leaves.setMatrixAt(i, m);
        // Lobes catch light on top and fall into shade beneath
        const b = 0.2 + 0.62 * depth * (u * 0.5 + 0.5) + 0.5 * ((ly - 0.36) / 0.5) + rand(-0.1, 0.1);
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
      cam.position.set(0, 5, 0);
      cam.up.set(0, 0, -1);
      cam.lookAt(0, 0, 0);
      key.position.set(-0.6, 4, 0.5);
      atlas.viewport.set((3 + k) * tile, 0, tile, tile);
      atlas.scissor.set((3 + k) * tile, 0, tile, tile);
      renderer.setRenderTarget(atlas);
      renderer.render(studio, cam);
      key.position.set(-2, 3.2, 2.2);
      studio.remove(tree);
      leaves.dispose();
      trunkGeo.dispose();
      branchGeo.dispose();
    }
    renderer.setRenderTarget(null);
    renderer.autoClear = true;
    renderer.setClearColor(old, 1);
  }

  // Trees standing close to the gate, as in the photographs [x, z in real metres]
  [
    [-14.6, -7, 5.4], [-18.6, -8, 6.4], [-16.6, -11, 5.8],
    [12.4, -3.2, 4.9], [16.6, -4.2, 5.4], [20.6, -4.6, 5], [25.4, -4, 5.6], [31.5, -4.4, 5.8], [38, -3.6, 5.4], [44, -4.2, 5.8], [51, -4, 5.4],
  ].forEach(([x, z, size]) => treeSpots.push([gateX(x), gateZ(z), size]));
  entryRoad.trees.forEach(([x, z, size]) => treeSpots.push([gateX(x), gateZ(z), size]));
  mainGate.creeper(sprigGeo, sprigMat);

  await breathe();
  // The right side of the double road, the lawn edge and the entrance island
  const green = createGreenery({ std, track, mobile, sprigMat: leafMat, barkMap: barkMat.map });
  const lawnSide = buildLawnSide({ std, track, roadMat, green, plaster });
  const sandMat = worldMapped(std({ map: asphalt, color: '#ffd9a6' }));
  sandMat.color.setRGB(1.75, 1.32, 0.84);
  buildGroundSide({ std, track, mobile, roadMat, green, plaster, sandMat, group: lawnSide.group });
  adminFront.planters.forEach(([x, z], i) => [-0.45, 0, 0.45].forEach((d) => green.scrub((x + d + 53) / REAL, 0.72, (z - GATE_Z) / REAL, 0.24, 0.55, [['#9fb53a', '#c3cf45', '#6f9a35'], ['#8c4a44', '#a8654a', '#6f7a3a'], ['#4d3a48', '#6b4a58', '#5a6a3a']][i % 3])));
  green.finish(lawnSide.group);
  lawnSide.group.position.copy(mainGate.group.position);
  lawnSide.group.scale.setScalar(REAL);
  world.add(lawnSide.group);
  await breathe();
  // The garden behind the admin block: the hall is open to it, behind the idol
  const garden = createGreenery({ std, track, mobile, sprigMat: leafMat, barkMap: barkMat.map, gapTo: (at) => Math.hypot(Math.max(0, Math.abs(at.x) - 40), at.y, Math.max(0, at.z, -20 - at.z)) });
  const adminBack = buildAdminBack({ std, track, mobile, logo, plaster, roofMat, roadMat, green: garden, statues });
  garden.finish(adminBack.group);
  adminBack.group.position.set(0, 0, GARDEN_Z);
  adminBack.group.scale.setScalar(REAL);
  world.add(adminBack.group);
  // The places behind that garden and out to the back gate. The film and the home page never see
  // them, so the site opens without; they are added when somebody goes there.
  let behindAdmin = adminBack.group.children.filter((o) => !o.userData.walls);
  let pastRoad = [];
  let exitPart = null;
  let yardPart = null;
  const addPart = (part) => {
    part.position.set(0, 0, GARDEN_Z);
    part.scale.setScalar(REAL);
    world.add(part);
    return part;
  };
  // Between the departments, and along the lane that crosses there
  let walkway = null;
  const buildWalk = async () => {
    await breathe();
    const walkGreen = createGreenery({ std, track, mobile, sprigMat: leafMat, barkMap: barkMat.map, barkTone: [2.9, 2.6, 2.25], gapTo: (at) => Math.min(Math.hypot(Math.max(0, Math.abs(at.x) - 4), at.y, Math.max(0, at.z + 21, -96 - at.z)), Math.hypot(Math.max(0, Math.abs(at.x) - 42), at.y, Math.max(0, Math.abs(at.z + 58) - 4))) });
    const made = buildWalkway({ std, track, mobile, plaster, land: adminBack.land, roadMat: laneMat, green: walkGreen });
    await breathe();
    walkGreen.finish(made.group);
    walkway = made;
    addPart(walkway.group);
    // Bare walls stay: a corner of CSE shows past the end of Admin
    behindAdmin = [...behindAdmin, ...walkway.group.children.filter((o) => !o.userData.walls)];
    return walkway.group;
  };
  const buildRear = async (calm = breathe) => {
    if (!walkway) await buildWalk();
    await calm();
    // Down the outer side of the blocks
    const sideGreen = createGreenery({ std, track, mobile, sprigMat: leafMat, barkMap: barkMat.map, barkTone: [2.0, 1.9, 1.75], gapTo: (at) => Math.hypot(Math.max(0, Math.abs(at.x - 48) - 6), at.y, Math.max(0, at.z - 18, -52 - at.z)) });
    const sideRoad = buildSideRoad({ std, track, mobile, plaster, roadMat: laneMat, green: sideGreen });
    sideGreen.finish(sideRoad.group);
    await calm();
    // The court of Mechanical at the end of the walk
    const mechGreen = createGreenery({ std, track, mobile, sprigMat: leafMat, barkMap: barkMat.map, barkTone: [2.9, 2.6, 2.25], gapTo: (at) => Math.hypot(Math.max(0, Math.abs(at.x - 8) - 35), at.y, Math.max(0, at.z + 97, -117 - at.z)) });
    const mechSide = buildMechSide({ std, track, mobile, plaster, land: walkway.land, green: mechGreen });
    mechGreen.finish(mechSide.group);
    await calm();
    // Across the side road: the court, the path, Blocks G and I
    const blockGreen = createGreenery({ std, track, mobile, sprigMat: leafMat, barkMap: barkMat.map, barkTone: [2.0, 1.9, 1.75], gapTo: (at) => Math.hypot(Math.max(0, 44 - at.x, at.x - 82), at.y, Math.max(0, at.z + 56, -106 - at.z)) });
    const blockSide = buildBlockSide({ std, track, mobile, plaster, roadMat: laneMat, land: walkway.land, green: blockGreen });
    blockGreen.finish(blockSide.group);
    await calm();
    // Past Mechanical and Block G, out to the exit gate
    const exitGreen = createGreenery({ std, track, mobile, sprigMat: leafMat, barkMap: barkMat.map, barkTone: [3.0, 2.75, 2.4], gapTo: (at) => {
      // Along the road, and over the gap, the court and the lane behind Civil
      const to = (x0, x1, z0, z1) => Math.hypot(Math.max(0, x0 - at.x, at.x - x1), at.y, Math.max(0, at.z - z0, z1 - at.z));
      return Math.min(to(43, 58, -110, -200), to(58, 104, -118, -204));
    } });
    const exitSide = buildExitSide({ std, track, mobile, plaster, roadMat: laneMat, land: walkway.land, green: exitGreen });
    exitGreen.finish(exitSide.group);
    await calm();
    // Outside the back gate: bus parking, dining block, the lane to the hospital. The website never goes there
    let gateYard = null;
    if (surroundings) {
      const yardGreen = createGreenery({ std, track, mobile, sprigMat: leafMat, barkMap: barkMat.map, barkTone: [3.0, 2.75, 2.4], gapTo: (at) => Math.hypot(Math.max(0, 28 - at.x, at.x - 60), at.y, Math.max(0, at.z + 207, -292 - at.z)) });
      gateYard = buildGateYard({ std, track, mobile, plaster, roadMat: laneMat, green: yardGreen });
      yardGreen.finish(gateYard.group);
    }
    const parts = [sideRoad.group, mechSide.group, blockSide.group, exitSide.group, gateYard?.group].filter(Boolean).map(addPart);
    // The front corner of the admin block covers the side road from the gate and the double road
    behindAdmin = [mechSide.group, ...behindAdmin];
    pastRoad = [sideRoad.group, exitSide.group, ...(gateYard ? [gateYard.group] : []), ...blockSide.group.children.filter((o) => !o.userData.walls)];
    exitPart = exitSide.group;
    yardPart = gateYard?.group;
    return parts;
  };
  if (WHOLE && surroundings) await buildRear();
  // From the gate, the road and the ground, the admin block hides everything behind it
  const gardenHidden = ({ x, y, z }) => z > 9 && y < 19 && Math.abs(x) < 75 && (Math.abs(x) > 25 || z > 70);
  const sideHidden = ({ x, y, z }) => y < 11 && z > 70 && x < 12;
  // Everything in exitSide.js: skipped when out of the picture, or behind Admin from close in front of it
  const exitBox = new THREE.Box3(new THREE.Vector3(-62, -1, -336), new THREE.Vector3(156, 44, -150));
  const yardBox = new THREE.Box3(new THREE.Vector3(-104, -1, -446), new THREE.Vector3(154, 34, -270));
  const inShot = new THREE.Frustum();
  const shotMat = new THREE.Matrix4();
  const exitHidden = ({ x, y, z }, box = exitBox) => {
    if (z > 16 && z < 50 && y < 21 && Math.abs(x) < 30) return true;
    camera.updateWorldMatrix(true, false);
    shotMat.copy(camera.matrixWorld).invert().premultiply(camera.projectionMatrix);
    return !inShot.setFromProjectionMatrix(shotMat).intersectsBox(box);
  };
  const lawnTrees = green.neemSpots().map(([x, z, size]) => [gateX(x), gateZ(z), size * 4.6]);

  // Low shrubs: the same crowns, sunk so only the leaves show [x, z, size, tint]
  const shrubs = [];
  for (let i = 0; i < 26; i += 1) shrubs.push([GX + rand(30, 100), GATE_Z - rand(1.6, 3.2), rand(1.1, 1.7)]);
  // Scrub in the open plots
  for (let i = 0; i < (mobile ? 120 : 420); i += 1) {
    const x = rand(-330, 330);
    const z = rand(-330, 130);
    if (!isBlocked(x, z)) shrubs.push([x, z, rand(0.7, 1.9)]);
  }

  const casters = new THREE.InstancedMesh(
    track(new THREE.IcosahedronGeometry(1, 1)),
    std({ colorWrite: false, depthWrite: false }),
    treeSpots.length * 4
  );
  const treeSun = { value: sunDir };
  {
    const mat = track(new THREE.MeshBasicMaterial({ map: atlas.texture, alphaTest: 0.36, side: THREE.DoubleSide }));
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uSun = treeSun;
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vCrown;')
        .replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb *= max(vCrown, vec3(0.3));');
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform vec3 uSun;\nvarying vec3 vCrown;')
        .replace(
          '#include <uv_vertex>',
          `#include <uv_vertex>
          vec3 stem = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
          float tall = length(instanceMatrix[1].xyz);
          vec3 eye = normalize(cameraPosition - stem);
          // From above, switch to the photograph of the crown
          float above = step(0.62, eye.y);
          float shot = mod(float(gl_InstanceID), 3.0) + above * 3.0;
          float dice = fract(sin(float(gl_InstanceID) * 12.9898) * 43758.5453);
          // Mirror half of the side views; turn every crown its own way
          float ux = mix(uv.x, 1.0 - uv.x, step(0.5, dice) * (1.0 - above));
          vMapUv = vec2((ux * 0.992 + 0.004 + shot) / 6.0, uv.y);
          float spin = dice * 6.2831 * above;
          vec2 card = mat2(cos(spin), sin(spin), -sin(spin), cos(spin)) * position.xy;
          // The side of the crown towards the sun is lit, the far side falls off
          vec3 toSun = (viewMatrix * vec4(uSun, 0.0)).xyz;
          float side = dot(card * 2.0, toSun.xy);
          vCrown = vec3(0.92) + vec3(0.62, 0.52, 0.36) * side + vec3(0.12) * toSun.z;`
        )
        .replace(
          '#include <project_vertex>',
          `vec4 mvPosition = viewMatrix * vec4(stem + vec3(0.0, tall * 0.5, 0.0), 1.0);
          mvPosition.xy += card * tall * mix(1.0, 1.2, above);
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
      const b = rand(0.68, 1.18);
      const dry = Math.random() < 0.12 ? 1.35 : rand(0.94, 1.14);
      cards.setColorAt(i, c.setRGB(b * dry, b, b * rand(0.72, 1)));
      // Four lumps, so the shadow on the ground is a crown and not a disc
      for (let k = 0; k < 4; k += 1) {
        const a = k * 1.9 + i;
        const r = k ? h * 0.17 : 0;
        m.compose(
          new THREE.Vector3(x + Math.cos(a) * r, h * (k ? 0.56 : 0.66), z + Math.sin(a) * r),
          q,
          new THREE.Vector3(h * 0.2, h * 0.19, h * 0.2)
        );
        casters.setMatrixAt(i * 4 + k, m);
      }
    });
    const tinge = new THREE.Color();
    shrubs.forEach(([x, z, s, tint, bed = 0], i) => {
      const h = s * 1.9;
      m.compose(new THREE.Vector3(x, bed - h * 0.36, z), q, new THREE.Vector3(h, h, h));
      cards.setMatrixAt(treeSpots.length + i, m);
      const b = rand(0.85, 1.15);
      c.setRGB(b, b * 1.05, b * 0.8);
      if (tint) c.multiply(tinge.set(tint)).multiplyScalar(1.5);
      cards.setColorAt(treeSpots.length + i, c);
    });
    world.add(cards);
    casters.castShadow = true;
    casters.frustumCulled = false;
    world.add(casters);
  }

  // --- The land under all of it ---------------------------------------------------
  await breathe();
  landU.land.value = track(
    paintLand({
      size: mobile ? 1024 : 2048,
      roads,
      footprints: [...buildings.map(([x, z, w, d]) => [x, z, w, d]), [0, 0, 116, 18], [0, 2, 25, 22], [0, GARDEN_Z + 3, 116, 6], [77.4, -40.8, 8.2, 12.3], [82, -7.4, 6.4, 6.2], [79, -53.4, 5, 5.9], ...[-1, 1].map((k) => [k * 47.5, GARDEN_Z - (WING * REAL) / 2, 21, WING * REAL]), [gateX(STAGE.x), gateZ(STAGE.z), STAGE.w * REAL, STAGE.d * REAL], [-73.8, 55.8, 7, 47.6]],
      trees: [...treeSpots, ...lawnTrees],
      areas: [
        { x0: -36, x1: 78, z0: 30, z1: 97, soft: 4, tone: [150, 152, 76], amount: 0.88 }, // the ground: dry grass...
        { x0: -20, x1: 56, z0: 42, z1: 86, soft: 11, tone: [176, 154, 96], amount: 0.4, patchy: 0.2 }, // ...worn thin in the middle
        { x0: -36, x1: -14, z0: 25, z1: 90, soft: 3, tone: [104, 128, 54], amount: 0.8 }, // greener under the neem trees
        { x0: 30, x1: 72, z0: 25, z1: 35, soft: 2, tone: [104, 128, 54], amount: 0.8 },
        { x0: 17, x1: 32, z0: 23, z1: 37, soft: 4, tone: [190, 160, 118], amount: 0.8 }, // sandy way in
        { x0: 14, x1: 19, z0: 50, z1: 78, soft: 1.5, tone: [196, 164, 126], amount: 0.8 }, // cricket strip
        { x0: -36, x1: 36, z0: -44, z1: -16, soft: 1.5, tone: [98, 122, 52], amount: 0.85 }, // admin garden
        { x0: -37, x1: 37, z0: -180, z1: -150, soft: 2, tone: [172, 138, 102], amount: 0.8 }, // Mechanical court
        { x0: -9, x1: 9, z0: -152, z1: -40, soft: 1.5, tone: [84, 88, 44], amount: 0.85 }, // walkway garden
        { x0: -80, x1: 62, z0: -234, z1: -209, soft: 3, tone: [74, 70, 40], amount: 0.8 },
        { x0: -80, x1: -61, z0: -214, z1: 20, soft: 3, tone: [74, 70, 40], amount: 0.8 }, // tree belts
        { x0: 71, x1: 87, z0: -214, z1: 30, soft: 3, tone: [80, 74, 42], amount: 0.75 },
        { x0: 88, x1: 216, z0: -178, z1: -20, soft: 4, tone: [178, 122, 84], amount: 0.95 }, // playground
        { x0: 114, x1: 212, z0: -158, z1: -86, soft: 9, tone: [150, 150, 72], amount: 0.85, patchy: 0.25 }, // cricket ground, past the basketball court
        surroundings
          ? { x0: -220, x1: -98, z0: -116, z1: 104, soft: 4, tone: [160, 148, 130], amount: 0.75 } // hospital yard
          : { x0: -400, x1: -96, z0: -200, z1: ROAD_Z - 12, soft: 6, tone: [66, 78, 38], amount: 0.85 }, // under the trees
        { x0: -400, x1: 400, z0: ROAD_Z - ROAD_W / 2 - 4, z1: ROAD_Z + ROAD_W / 2 + 4, soft: 2, tone: [150, 122, 92], amount: 0.9 }, // earth beside the road
        ...Object.values(SHOPS).map(([x0, x1, z0, z1]) => ({ x0, x1, z0, z1, soft: 2, tone: [158, 132, 102], amount: 0.9 })), // trodden earth before the shops
        { x0: -400, x1: 400, z0: ROAD_Z + ROAD_W / 2 + 5, z1: 330, soft: 6, tone: [96, 112, 52], amount: 0.7, patchy: 0.2 }, // open green across it
        { x0: GX - 26, x1: GX - 17, z0: 78, z1: 98, soft: 1.5, tone: [92, 112, 50], amount: 0.9 }, // verge by the boards
        { x0: GX + 7.6, x1: GX + 13, z0: 26, z1: 97, soft: 1, tone: [98, 134, 50], amount: 0.95 }, // verge beside the footpath
      ],
    })
  );
  landU.land.value.wrapS = THREE.ClampToEdgeWrapping;

  await breathe();
  // --- Wet forecourt with a live reflection of the gate ----------------------------
  const mirrorSize = new THREE.Vector2();
  let mirror = null;
  {
    const paving = track(makeForecourtTexture());
    paving.repeat.set(7, 1.65);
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
        .replace('#include <map_fragment>', '#include <map_fragment>\n gWater = clamp((diffuseColor.a - 0.47) / 0.53, 0.0, 1.0); diffuseColor.a = 1.0; diffuseColor.rgb *= 1.0 - uWet * (0.3 + 0.3 * gWater);')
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
    const court = addFlat(112, 17.5, GX + 14, GATE_Z + 11.25, mat, 0.16);
    court.name = 'court';
  }

  // --- The deepam of the logo at the feet of the idol, on her own granite base, and the
  // --- bird's place beside it. Real sizes: a 33 cm lamp and a bird that fits in two hands.
  const FEET = { x: 0.47, y: 1.375, z: -0.33, turn: 0.1 };
  const deepam = buildDeepam({ std, track });
  deepam.group.position.set(FEET.x, FEET.y, FEET.z);
  deepam.group.rotation.y = FEET.turn;
  deepam.group.updateMatrix();
  deepam.rangoli.position.set(0, FLOOR_Y + 0.012, 1.0);
  world.add(deepam.group, deepam.rangoli);
  const { flames, contact } = deepam;
  const atFeet = (at) => new THREE.Vector3(...at).applyMatrix4(deepam.group.matrix);
  const lampLight = new THREE.PointLight('#ff9a3e', 5, 11, 1.6);
  lampLight.position.copy(atFeet(deepam.wick));
  scene.add(lampLight);

  // Dusty light falling into the hall from the floor above, only drawn for the film and home
  const shafts = new THREE.Group();
  const shaftMat = track(
    new THREE.MeshBasicMaterial({
      map: track(
        canvasTexture(128, 256, (g, w, h) => {
          const image = g.createImageData(w, h);
          for (let y = 0; y < h; y += 1) {
            for (let x = 0; x < w; x += 1) {
              const u = x / w;
              const v = y / h;
              const streak = 0.55 + 0.45 * fbm(u * 9 + 3, v * 0.7, 3);
              const a = Math.sin(u * Math.PI) ** 1.6 * Math.min(1, v * 5) * (1 - v) ** 1.2 * streak;
              image.data.set([255, 255, 255, a * 255], (y * w + x) * 4);
            }
          }
          g.putImageData(image, 0, 0);
        })
      ),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      fog: false,
    })
  );
  [[-1.7, 3.2, 1.9, 0.34], [-0.2, 2.4, 2.4, 0.26], [1.6, 3.4, 1.7, 0.3]].forEach(([x, z, w, lean]) => {
    const sheet = new THREE.Mesh(track(new THREE.PlaneGeometry(w, 9)), shaftMat);
    sheet.position.set(x, 5.4, z - 1.6);
    sheet.rotation.set(lean * 0.6, 0.18, lean, 'YXZ');
    sheet.renderOrder = 4;
    shafts.add(sheet);
  });
  shafts.visible = false;
  world.add(shafts);

  await breathe();
  // --- Cloud banks for the short pass through the clouds -------------------------------
  const puffs = [];
  {
    const texes = [0, 1, 2].map(() => track(makePuffTexture()));
    const n = mobile ? 12 : 20;
    for (let i = 0; i < n; i += 1) {
      const mat = track(new THREE.MeshBasicMaterial({ map: texes[i % 3], transparent: true, depthWrite: false, fog: false }));
      puffMats.push(mat);
      const puff = new THREE.Mesh(sprigGeo, mat);
      const side = i % 2 ? 1 : -1;
      puff.userData = { x: side * rand(5, 17), y: rand(-7, 13), z: (i / n) * 74, w: rand(12, 24) };
      air.add(puff);
      puffs.push(puff);
    }
  }

  await breathe();
  // --- Bird -------------------------------------------------------------------------
  const bird = createBird({ track, mobile });
  birdTone = bird.setTone;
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
  const clamp = THREE.MathUtils.clamp;
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const span = (t, a, b) => clamp01((t - a) / (b - a));
  const bump = (t, at, w) => Math.max(0, 1 - Math.abs(t - at) / w) ** 0.7;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const tall = () => viewW / viewH < (viewW <= 760 ? 1.05 : 0.85); // the narrow page has its words below the picture
  const tmp = new THREE.Vector3();
  const tmp2 = new THREE.Vector3();

  const lens = (fov) => {
    if (Math.abs(camera.fov - fov) < 0.001) return;
    camera.fov = fov;
    camera.updateProjectionMatrix();
  };
  const placeBird = (x, y, z, yaw, bank, scale, dive = 0) => {
    bird.group.position.set(x, y, z);
    bird.group.rotation.set(dive, yaw, bank, 'YXZ');
    bird.group.scale.setScalar(scale);
  };

  // The bird settles at the feet of the idol, next to the flame
  const LAND = atFeet(SEAT);
  const BIRD_HOME = 0.27; // 21 cm tall
  const REST_YAW = 0.12;
  const view = {
    wide: { x: 1.85, y: 2.1, z: 3.6, yaw: 0.58, pitch: 0.05, fov: 38 },
    narrow: { x: 1.85, y: 2.1, z: 3.9, yaw: 0.5, pitch: 0.05, fov: 40 },
    tall: { x: 1.3, y: 2.3, z: 5.2, yaw: 0.175, pitch: -0.134, fov: 50 },
  };
  const homeCam = () => {
    if (tall()) {
      // A squat window hides the crown behind the menu: step back a little
      const squat = clamp01((viewW / viewH - 0.7) / 0.25);
      return { ...view.tall, fov: view.tall.fov + 7 * squat, pitch: view.tall.pitch + 0.035 * squat };
    }
    // Wider windows leave room for the headline on the left
    const wide = clamp01((viewW / viewH - 1.2) / 0.55);
    const c = {};
    Object.keys(view.wide).forEach((k) => (c[k] = mix(view.narrow[k], view.wide[k], wide)));
    return c;
  };

  await breathe();
  // --- Drawing ----------------------------------------------------------------------------
  // The scene again from below the floor: wet paving at the gate, polished tiles in the hall
  await breathe();
  await statues.done();
  cutIntoPatches(world, track, [casters]);
  const finish = WHOLE && fine ? createFinish({ renderer, scene, camera, track }) : null;
  const maps = new Map([[plaster, 'plaster'], [roofTex, 'concrete'], [asphalt, 'asphalt'], [barkMat.map, 'bark']].map(([tex, name]) => [tex.source, name]));
  finish?.dressAll(world, maps);

  await breathe();
  // --- Leaving out what the picture cannot show ---------------------------------------------
  // The campus is a few hundred large meshes, most of them far wider than their centre
  // suggests. Each is tested by its own box, and on the home page also by what a set of
  // trial pictures showed (see `survey`), since walls hide nearly everything there.
  const leaves = [];
  const lookFrustum = new THREE.Frustum();
  const listLeaves = () => {
    world.updateMatrixWorld(true);
    world.traverse((o) => {
      if (!(o.isMesh || o.isPoints || o.isSprite) || o === casters || o === motes || flames.some(({ sp }) => sp === o)) return;
      let box = null;
      if (!o.isSprite) {
        const of = o.isInstancedMesh ? o : o.geometry;
        if (!of.boundingBox) of.computeBoundingBox();
        box = of.boundingBox.clone().applyMatrix4(o.matrixWorld).expandByScalar(1);
      }
      leaves.push({ o, box, mask: o.layers.mask });
    });
  };
  // Adds more of the campus to a scene that is already on show
  const settle = async (parts, calm = breathe) => {
    for (const part of parts) {
      await calm();
      cutIntoPatches(part, track);
      finish?.dressAll(part, maps);
    }
    finish?.forget();
    around.forget();
    putBack();
    leaves.length = 0;
    if (shows) shows.shape = ''; // look again at what the home page shows
    Object.keys(shades).forEach((name) => {
      shades[name].map?.dispose();
      delete shades[name];
    });
    sun.shadow.map = null;
    moodName = '';
  };
  let walk = surroundings ? Promise.resolve() : null;
  let rear = surroundings ? Promise.resolve() : null;
  const openWalk = () => (walk ||= buildWalk().then((part) => settle([part])));
  const openRear = (calm) =>
    (rear ||= openWalk()
      .then(() => buildRear(calm))
      .then(async (parts) => {
        await clearTours(parts, calm);
        await settle(parts, calm);
      }));
  let keepAll = false; // for checking that nothing visible is ever left out
  const leaveOut = (seen, puddle = false) => {
    if (keepAll) return;
    if (!leaves.length) listLeaves();
    camera.updateMatrixWorld();
    lookFrustum.setFromProjectionMatrix(shotMat.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    leaves.forEach((leaf) => {
      leaf.o.layers.mask = (seen && !seen.has(leaf.o)) || (puddle && leaf.box && leaf.box.distanceToPoint(camera.position) > (leaf.o.userData.thin ? 45 : 190)) || (leaf.box && !lookFrustum.intersectsBox(leaf.box)) ? 0 : leaf.mask;
    });
  };
  const putBack = () => leaves.forEach((leaf) => (leaf.o.layers.mask = leaf.mask));

  // Draw the same picture again over its own depth, asking the graphics card which meshes still show
  let trial = null; // { view: [], glass: [] } while looking
  const ask = (list) => {
    const gl = renderer.getContext();
    const hooks = leaves.map(({ o }) => [o, o.onBeforeRender, o.onAfterRender]);
    hooks.forEach(([o, before, after]) => {
      o.onBeforeRender = function start(...a) {
        before.apply(this, a);
        const query = gl.createQuery();
        list.push([o, query]);
        gl.beginQuery(gl.ANY_SAMPLES_PASSED, query);
      };
      o.onAfterRender = function stop(...a) {
        gl.endQuery(gl.ANY_SAMPLES_PASSED);
        after.apply(this, a);
      };
    });
    renderer.autoClear = false;
    renderer.render(scene, camera);
    renderer.autoClear = true;
    hooks.forEach(([o, before, after]) => {
      o.onBeforeRender = before;
      o.onAfterRender = after;
    });
  };

  const drawMirror = (plane, hidden, seen) => {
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
    camera.position.y = plane * 2 - y;
    camera.rotation.set(-rx, ry, -rz, 'YXZ');
    renderer.setViewport(0, 0, w / pixelRatio, h / pixelRatio);
    if (finish) finish.u.uShadeOn.value = 0;
    const shown = hidden.filter((part) => part.visible);
    shown.forEach((part) => (part.visible = false));
    leaveOut(seen, plane !== FLOOR_Y);
    renderer.render(scene, camera);
    if (trial) ask(trial.glass);
    shown.forEach((part) => (part.visible = true));
    renderer.copyFramebufferToTexture(mirror);
    renderer.setViewport(0, 0, viewW, viewH);
    camera.position.y = y;
    camera.rotation.set(rx, ry, rz, 'YXZ');
  };

  let light = false; // the lighter version, for devices that cannot keep up: no mirrored floors, no shafts of light
  let alight = 1; // how far the flame stands up
  let spread = 1; // how far its light has travelled through the hall
  // The wing strokes, for the sound of them: which stroke it is on, how strong, how far away
  const strokes = { count: 0, force: 0, far: 0 };
  {
    const pose = bird.pose;
    bird.pose = (how) => {
      strokes.count = Math.floor((how.phase || 0) / (Math.PI * 2));
      strokes.force = clamp01((how.open || 0) * 1.4 - 0.3) * (1 - (how.tuck || 0)) * (how.amp ?? 0.7);
      strokes.far = bird.group.position.distanceTo(camera.position);
      pose(how);
    };
  }
  // On a tour the one lamp of the scene lights the entrance the bird flies to: 0 .. 1, null at home
  let porch = null;
  const LAMP = { at: lampLight.position.clone(), color: lampLight.color.clone(), reach: lampLight.distance };
  const setPorch = (k, at) => {
    porch = k;
    lampLight.position.copy(k === null ? LAMP.at : at);
    lampLight.color.copy(LAMP.color);
    if (k !== null) lampLight.color.set('#ffc07a');
    lampLight.distance = k === null ? mix(0.7, LAMP.reach, spread) : 22;
  };
  const flicker = (time) => {
    const f = 0.9 + Math.sin(time * 9.1) * 0.05 + Math.sin(time * 23.7) * 0.04 + Math.sin(time * 14.3 + 1) * 0.04;
    flames.forEach(({ sp, w, h }, i) => {
      sp.visible = alight > 0.01;
      sp.scale.set(w * (i ? 1.04 - (f - 0.9) * 0.8 : f) * (0.35 + 0.65 * Math.min(1.15, alight)), Math.max(0.001, h * f * alight), 1);
    });
    around.flame(tmp.copy(LAMP.at).setY(LAMP.at.y + 0.05), f * (theme === 'light' ? 0.55 : 1));
    lampLight.intensity = porch === null ? (theme === 'light' ? 1.6 + 2.6 * (1 - spread) : 6.5) * f * alight : (theme === 'light' ? 10 : 26) * porch;
  };

  // How far into the entrance hall the camera is: 0 out on the road .. 1 by the idol
  const indoors = ({ x, y, z }) => (Math.abs(x) < 6.5 && y < 6.2 ? ease(span(z, 19, 9)) * ease(span(z, -18, -12)) : 0);

  const lensPass = createFilmLens({ renderer, track });
  const around = createAround({ renderer, scene, track });
  let settling = false;
  let odd = false; // on the home page the floor is mirrored for every second picture, which nobody can tell
  // living: on the home page the metal and the stone mirror what is around them; seconds since the last picture
  const draw = (time, { cinema = false, seen = null, rain = 0, living = null } = {}) => {
    const eye = camera.position;
    let up = 0;
    if (living === null || shadowsStale) around.off();
    else {
      if (!leaves.length) listLeaves();
      mirrorU.uGloss.value = 0;
      up = around.step({ dt: living, now: moodName, hidden: [shafts, motes, ...flames.map(({ sp }) => sp)], leaves, still: light });
    }
    if (finish && world.visible) {
      if (shadowsStale && !settling) {
        settling = true;
        draw(time, { cinema, seen });
        settling = false;
      }
      finish.u.uFine.value = 1 - indoors(eye); // in the hall the picture melts into the live one
      mirrorU.uWet.value = 0;
      mirrorU.uGloss.value = 0;
      if (!shadowsStale) finish.look(moodName, sky, scene.children.filter((o) => o !== world && o !== sky && !o.isLight));
    }
    sky.position.copy(eye);
    domeU.uTurn.value = Math.sin(time * 0.012) * 0.006;
    flicker(time);
    const inside = world.visible ? indoors(eye) : 0;
    const inHall = inside > 0.6;
    // The hall is alight by the flame more than by the sky
    renderer.toneMappingExposure = exposure * (cinema ? 1 + inside * MOODS[moodName].hall : 1) * (1 - inside * (1 - spread) * (theme === 'light' ? 0.5 : 0.62));
    shafts.visible = cinema && !light && inside > 0.02;
    shaftMat.color.set(theme === 'light' ? '#fff3dc' : '#ffb271');
    shaftMat.opacity = inside * (0.35 + 0.65 * spread) * (theme === 'light' ? 0.5 : 0.4) * (0.9 + 0.1 * Math.sin(time * 0.7));
    // Shadows are static: redraw them only after the sun has moved
    const redraw = shadowsStale && world.visible;
    casters.visible = redraw;
    renderer.shadowMap.needsUpdate = redraw;
    bird.setPixel((2 * Math.tan((camera.fov * Math.PI) / 360)) / (viewH * pixelRatio * bird.group.scale.x));
    // Places behind Admin are left out of the view from the gate, and of its puddles
    const garden = redraw || !gardenHidden(eye);
    behindAdmin.forEach((part) => (part.visible = garden));
    const road = redraw || !(sideHidden(eye) || (cinema && inHall));
    pastRoad.forEach((part) => (part.visible = road));
    if (!redraw && exitPart && exitHidden(eye)) exitPart.visible = false;
    if (!redraw && yardPart && exitHidden(eye, yardBox)) yardPart.visible = false;
    // One floor at a time can hold a reflection
    const wet = cinema && !light && !redraw && world.visible ? rain : 0;
    const gloss = cinema && !light && !redraw ? ease(span(inside, 0.35, 0.95)) : 0;
    mirrorU.uWet.value = wet;
    mirrorU.uGloss.value = gloss;
    if (wet > 0.01) drawMirror(0.12, [lawnSide.group]);
    else if (gloss > 0.01 && (!living || (odd = !odd))) drawMirror(FLOOR_Y, [...adminFront.hall.floor, deepam.rangoli, shafts, motes, ground, lawnSide.group, ...behindAdmin], seen?.glass);
    if (redraw || !world.visible) putBack();
    else leaveOut(seen?.view);
    if (finish && world.visible && !redraw) finish.shade(time, scene.children.filter((o) => o !== world && !o.isLight));
    renderer.render(scene, camera);
    if (trial) ask(trial.view);
    putBack();
    if (lensPass.u.uLook.value > 0.01) lensPass.apply(time);
    else if (up > 0 && !light) lensPass.applyHome(time, up, theme === 'light' ? 0.12 : 0.26);
    behindAdmin.forEach((part) => (part.visible = true));
    pastRoad.forEach((part) => (part.visible = true));
    if (redraw) {
      shades[moodName] = { map: sun.shadow.map, matrix: sun.shadow.matrix.clone() };
      shadowsStale = false;
      casters.visible = false;
    }
  };

  const pickSet = (name) => {
    world.visible = name === 'campus';
    air.visible = name === 'air';
    scene.fog.density = name === 'campus' ? fogNow : 0;
    // Far more depth precision for the wide shots, close focus for the bird
    const near = name === 'campus' ? 0.4 : 0.05;
    if (camera.near !== near) {
      camera.near = near;
      camera.updateProjectionMatrix();
    }
  };

  // --- The film: the bird who brings the light --------------------------------------------
  // The crest of the Silver Jubilee scatters into golden dots that rush past us, and we drop
  // through a cloud. Four looks at the college with nobody in them, each further in than the
  // last. Then the ANITS letters on the tower, and the sparrow for the first time: it comes out
  // from behind the A and stands beside it. It dives, and we see what it sees: off the tower,
  // low over the grass of the ground, past the open auditorium and back to the college. Before
  // the blue canopy of Admin it flies up before us, and down to the lamp at the feet of the idol.
  const CUT = { open: 3.1, close: [4.5, 5.8, 7.1], stage: 8.4, leave: 11.35, dive: 12, meet: 17.75, canopy: 20.05, land: 23.35, spark: 23.7, lit: 24.05, home: 27.6 };
  const EVENING = 'facade';

  // Beside the A of ANITS, and the way there: [start, end, from, to, height of the hop, wings]
  const STAND = [-6.35, TOWER_TOP, 12.97];
  const RAIL = TOWER_TOP + 0.695; // the third of the steel rails behind the letters
  const HOPS = [
    [8.85, 9.08, [-5.12, RAIL, 12.2], [-5.95, RAIL, 12.2], 0.12, 0.12], // out from behind the A
    [9.65, 10.02, [-5.95, RAIL, 12.2], STAND, 0.4, 0.55], // round it, onto the ledge
  ];
  // Which way it looks while it does: [time, yaw]
  const FACING = [[8.4, -0.5], [8.85, -0.7], [9.1, 0.12], [9.6, 0.12], [9.75, -0.4], [10.0, 0.5], [10.35, 0.5], [10.5, -0.15], [10.95, -0.15], [11.1, 0.12], [12, 0.12]];
  // [time, camera x, y, z, yaw, pitch, lens]
  const letters = [
    [8.3, -5.5, TOWER_TOP + 1.35, 19.6, -0.05, 0.02, 40], // the A, and what is behind it
    [10.1, -5.2, TOWER_TOP + 1.45, 19.9, -0.04, 0.02, 40],
    [11.2, -2.2, TOWER_TOP + 2.0, 23.2, -0.03, 0.0, 42], // the whole name
    [12.4, -2.0, TOWER_TOP + 2.15, 23.8, 0.05, -0.1, 43],
  ];
  // Through the eyes of the sparrow: [time, x, y, z]. It looks where it goes
  const DIVE = [
    [11.7, -5.9, TOWER_TOP + 1.7, 14], [12.05, -5.4, TOWER_TOP + 1.9, 17], [12.45, -4.4, TOWER_TOP - 1.4, 23], [12.85, -2.8, TOWER_TOP - 9.4, 31.5],
    [13.25, -0.2, 4.6, 41], [13.6, 3, 1.7, 50], [14.0, 8.5, 1.0, 60.5], [14.45, 17, 0.95, 70], [14.95, 27.5, 1.05, 76.8], [15.45, 38, 1.5, 78.2], // round the volleyball net
    [15.9, 46.2, 2.3, 74.5], [16.35, 50, 3.3, 66.5], [16.8, 46.6, 4.3, 59.6], [17.3, 38, 5.2, 57.2], [17.85, 27.5, 5.9, 57.6], [18.4, 17.5, 6.1, 58.6], // along the open auditorium
    [18.9, 9.3, 5.9, 57], [19.4, 3.9, 5.3, 51.2], [19.85, 1.6, 4.7, 44], [20.35, 0.2, 4.1, 35.5], [20.75, 0.3, 3.9, 30.2],
  ];
  const flight = [
    [20.75, 0.3, 3.9, 30.2, 0, 0.06, 53],
    [21.2, 0.4, 3.6, 22, -0.01, -0.02, 51],
    [22.2, 1.1, 2.55, 9.6, 0.15, -0.04, 45],
    [CUT.land, 0, 0, 0, 0, 0, 0], // close to the lamp, see fitFlight
    [CUT.lit + 0.75, 0, 0, 0, 0, 0, 0], // stays with the flame, then draws back as the light spreads
    [CUT.home, 0, 0, 0, 0, 0, 0],
  ];
  // The way of the bird: [time, x, y, z]. Off the ledge and down out of the picture; then it is
  // where we are, until it comes up from below, before us
  const LEAP = [[CUT.leave, ...STAND], [11.6, -6.9, TOWER_TOP + 0.75, 14.3], [11.85, -7.5, TOWER_TOP + 0.1, 17], [12.1, -7.9, TOWER_TOP - 2.6, 20.2]];
  const GUIDE = [
    [17.75, 29.5, 3.0, 57.5], [18.05, 21.5, 4.1, 58.2], [18.4, 13.8, 5.5, 57.8], [18.85, 6.4, 5.4, 53.2], [19.3, 2, 4.95, 45], [19.75, 0.7, 4.65, 35.5],
    [20.15, 0.6, 4.55, 30], [20.5, 0.45, 4.35, 26.3], [20.9, 0.6, 4.0, 21.4], [21.35, 0.75, 3.35, 16.6], [21.8, 1.35, 2.9, 10.4], [22.3, 1.72, 2.45, 5.7], [22.8, 1.6, 2.0, 2.45], [23.1, 1.26, 1.72, 0.72],
  ];
  // The looks at the college. eye and at: where the camera is and what it looks at, from first to last
  const closeUps = [
    { // the main gate, over the wet road
      mood: 'facade', rain: 1, lens: [42, 38],
      eye: [[-51.4, 1.7, 131], [-52.4, 2.3, 121]], at: [[-53, 5.6, 100], [-53, 5.4, 100]],
    },
    { // the double road and its golden plants, with the sun going down
      mood: 'drive', rain: 1, lens: [44, 42],
      eye: [[-60.5, 3.0, 63], [-57.5, 3.7, 55.5]], at: [[-41, 8, 15], [-39, 8.6, 15]],
    },
    { // low across the ground
      mood: 'facade', rain: 0, lens: [42, 39],
      eye: [[11, 1.5, 82], [3.5, 2.6, 76]], at: [[1, 9.5, 15], [0, 10.5, 15]],
    },
    { // up the front of Admin
      mood: 'facade', rain: 0, lens: [46, 44],
      eye: [[-31, 1.7, 31.5], [-23, 2.8, 32.5]], at: [[-9, 9.5, 15], [-3, 13.5, 15]],
    },
  ];
  const closeAt = (t) => {
    const ends = [CUT.open, ...CUT.close, CUT.stage];
    let n = 0;
    while (n < 3 && t >= ends[n + 1]) n += 1;
    return { n, from: ends[n], k: (t - ends[n]) / (ends[n + 1] - ends[n]) };
  };
  const DOWN = [-0.55, -0.6, -0.75]; // onto the stone from the open side, clear of the idol's foot; units a second

  // Smooth through every row, however far apart in time; coming to rest at the last
  const along = (rows, t, out, end = null) => {
    let i = 0;
    while (i < rows.length - 2 && t > rows[i + 1][0]) i += 1;
    const [a, b] = [rows[i], rows[i + 1]];
    const before = rows[i - 1];
    const after = rows[i + 2];
    const d = b[0] - a[0];
    const k = clamp01((t - a[0]) / d);
    const [k2, k3] = [k * k, k * k * k];
    for (let n = 1; n < a.length; n += 1) {
      const m0 = before ? (b[n] - before[n]) / (b[0] - before[0]) : (b[n] - a[n]) / d;
      const m1 = after ? (after[n] - a[n]) / (after[0] - a[0]) : end ? end[n - 1] : 0;
      out[n] = (2 * k3 - 3 * k2 + 1) * a[n] + (k3 - 2 * k2 + k) * d * m0 + (3 * k2 - 2 * k3) * b[n] + (k3 - k2) * d * m1;
    }
    return out;
  };
  {
    const end = DIVE[DIVE.length - 1][0];
    const spot = (t) => V(...along(DIVE, Math.min(t, end), []).slice(1));
    const rows = [];
    for (let t = DIVE[0][0]; t < end - 0.01; t += 0.1) {
      const at = spot(t);
      let u = t;
      while (u < end && spot(u).distanceTo(at) < 9) u += 0.02;
      const to = u < end ? spot(u) : V(0.3, 3.75, 20);
      const [dx, dy, dz] = to.sub(at).toArray();
      rows.push([t, ...at.toArray(), Math.atan2(-dx, -dz), Math.atan2(dy, Math.hypot(dx, dz)) * 0.86 + 0.02, mix(64, 53, ease(span(t, 17.2, 20)))]);
    }
    // Every turn the short way round, so that it ends as the next row begins
    for (let i = rows.length - 1, next = 0; i >= 0; next = rows[i][4], i -= 1) rows[i][4] += Math.round((next - rows[i][4]) / (Math.PI * 2)) * Math.PI * 2;
    [4, 5].forEach((n) => {
      const raw = rows.map((row) => row[n]);
      rows.forEach((row, i) => {
        let [sum, all] = [0, 0];
        for (let k = -3; k <= 3; k += 1) if (raw[i + k] !== undefined) [sum, all] = [sum + raw[i + k] * (4 - Math.abs(k)), all + 4 - Math.abs(k)];
        row[n] = sum / all;
      });
    });
    flight.unshift(...rows);
  }
  const own = [...LEAP, ...DIVE.filter(([t]) => t > 12.3 && t < 17.5), ...GUIDE];
  const way = []; // [time, x, y, z] of the bird from the stage to the stone
  const BY_LETTERS = [
    [10.1, [-5.2, 19.9], [-5.85, 20.6]],
    [11.2, [-2.2, 23.2], [-4.6, 23.8]],
    [12.4, [-2.0, 23.8], [-4.8, 24.2]],
  ];
  const fitFlight = () => {
    const h = homeCam();
    const n = flight.length;
    flight[n - 1].splice(1, 6, h.x, h.y, h.z, h.yaw, h.pitch, h.fov);
    // Close to the lamp for the lighting of it, then back to the home view
    const near = (share, up, open) => {
      const [x, y, z] = [mix(h.x, LAND.x, share), mix(h.y, LAND.y + 0.75, share), mix(h.z, LAND.z, share)];
      const [dx, dy, dz] = [LAND.x - 0.1 - x, LAND.y + up - y, LAND.z - z];
      return [x, y, z, Math.atan2(-dx, -dz), Math.atan2(dy, Math.hypot(dx, dz)), open];
    };
    flight[n - 3].splice(1, 6, ...near(0.36, 0.42, h.fov + 3));
    flight[n - 2].splice(1, 6, ...near(0.42, 0.46, h.fov + 1));
    // By the letters a phone stays with the bird: [time, x, z] wide, then tall
    BY_LETTERS.forEach(([t, wide, narrow]) => {
      const row = letters.find((r) => r[0] === t);
      [row[1], row[3]] = tall() ? narrow : wide;
    });
    way.length = 0;
    // A phone sees far less to the side: closer to the middle of the hall
    own.forEach(([t, x, y, z]) => {
      const share = tall() && t > 21.1 ? 0.62 : 1;
      way.push([t, x * share, y, z]);
    });
    way.push([CUT.land, LAND.x, LAND.y, LAND.z]);
  };
  fitFlight();

  // Takes away the leaves near any of the points: [point, reach squared]
  const cutBack = (part, free) => {
    const [m, whole, spot] = [new THREE.Matrix4(), new THREE.Matrix4(), V(0, 0, 0)];
    // Points sorted into cubes, so that a leaf only asks those around it
    const CUBE = 6;
    const cubes = new Map();
    const key = (x, y, z) => Math.floor(x / CUBE) + 500 + (Math.floor(y / CUBE) + 50) * 1000 + (Math.floor(z / CUBE) + 500) * 100000;
    free.forEach((point) => {
      const [{ x, y, z }] = point;
      for (let i = -1; i <= 1; i += 1) for (let j = -1; j <= 1; j += 1) for (let k = -1; k <= 1; k += 1) {
        const at = key(x + i * CUBE, y + j * CUBE, z + k * CUBE);
        if (!cubes.has(at)) cubes.set(at, []);
        cubes.get(at).push(point);
      }
    });
    part.traverse((o) => {
      if (o.name !== 'neem leaves' && o.name !== 'dark leaves') return;
      o.updateWorldMatrix(true, false);
      const all = o.userData.all || o.count;
      for (let i = 0; i < all; i += 1) {
        o.getMatrixAt(i, m);
        spot.setFromMatrixPosition(whole.multiplyMatrices(o.matrixWorld, m));
        if (cubes.get(key(spot.x, spot.y, spot.z))?.some(([p, far]) => p.distanceToSquared(spot) < far)) o.setMatrixAt(i, m.makeScale(0, 0, 0).setPosition(0, -5, 0));
      }
      o.instanceMatrix.needsUpdate = true;
    });
  };
  // No leaf hangs before the lens: the branches are cut back along the way of the camera
  // and along the line from it to the bird.
  {
    const free = [];
    const row = [];
    const clear = (rows, path, from, to) => {
      for (let t = from; t < to; t += 0.08) {
        const [, x, y, z] = along(rows, t, row);
        const eye = V(x, y, z);
        const [, bx, by, bz] = along(path, t, row);
        const to2 = V(bx, by, bz);
        [0, 0.35, 0.7, 1].forEach((k) => free.push([eye.clone().lerp(to2, k), mix(4.4, 1.8, k) ** 2]));
      }
    };
    clear(letters, way, CUT.stage, CUT.dive);
    clear(flight, way, CUT.dive, CUT.canopy + 0.4);
    closeUps.forEach(({ eye, at }) => {
      for (let k = 0; k <= 1; k += 0.1) {
        const from = V(...eye[0]).lerp(V(...eye[1]), k);
        const to2 = V(...at[0]).lerp(V(...at[1]), k);
        const far = from.distanceTo(to2);
        [0, 2, 4, 6, 8].forEach((d) => free.push([from.clone().lerp(to2, d / far), mix(3, 1.6, d / 8) ** 2]));
      }
    });
    cutBack(world, free);
  }

  // Quick strokes with short rests between.
  // The wings are half closed for the dives and beat without a pause for the landing.
  const flightBeat = wingClock(5.6, [[13.15, 0.24], [14.35, 0.22], [15.5, 0.2], [16.7, 0.22], [17.9, 0.3], [18.9, 0.2], [21.15, 0.26], [21.95, 0.2]]);
  const now = [];
  const place = (t, out) => {
    const at = along(way, clamp(t, own[0][0], CUT.land), now, DOWN);
    return out.set(at[1], at[2], at[3]);
  };

  // --- The light it carries: a small spark at the beak
  const sparkMat = track(new THREE.SpriteMaterial({ map: moteTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  const coreMat = track(new THREE.SpriteMaterial({ map: moteTex, color: '#fff6dc', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  const [halo, core] = [new THREE.Sprite(sparkMat), new THREE.Sprite(coreMat)];
  const spark = new THREE.Group();
  spark.add(halo, core);
  spark.visible = false;
  scene.add(spark);
  const beak = V(0, 0, 0);
  const beakAt = (scale) => {
    bird.eyeAt(0, beak);
    bird.eyeAt(1, tmp2);
    beak.add(tmp2).multiplyScalar(0.5);
    // Out along the head and a little below the eyes
    tmp2.set(0, -0.045, 0.2).multiplyScalar(scale).applyQuaternion(bird.group.quaternion);
    return beak.add(tmp2);
  };
  const showSpark = (t, at, size, strength) => {
    spark.visible = strength > 0.01;
    if (!spark.visible) return;
    const f = strength * (0.9 + 0.1 * Math.sin(t * 41) + 0.06 * Math.sin(t * 67));
    spark.position.copy(at);
    halo.scale.setScalar(size * 3.2 * f);
    core.scale.setScalar(size * 1.5 * f);
    sparkMat.opacity = 0.6 * Math.min(1, strength);
  };

  // The cloud they fly through, right before the lens: it closes over the picture at the
  // end of the sky and is the very same one that opens above the road
  const swallow = (k) => {
    for (let i = 0; i < 3; i += 1) {
      const puff = puffs[i];
      puff.visible = k > 0.005;
      const off = (1 - k) * (i - 1);
      tmp.set(off * 0.9, (1 - k) * (i === 1 ? -0.7 : 0.35), -1.1 - i * 0.03).applyQuaternion(camera.quaternion).add(camera.position);
      puff.position.copy(tmp);
      puff.quaternion.copy(camera.quaternion);
      const s = 7 * (tall() ? 1.2 : 1);
      puff.scale.set(i === 1 ? -s : s, s * 0.8, 1);
      puff.material.opacity = k;
      puff.renderOrder = 420 + i;
    }
  };

  // The last cloud, parting as the bird comes down out of it
  const veil = (t) => {
    const k = span(t, CUT.open + 0.1, CUT.open + 1.2);
    air.visible = k < 1 && t >= CUT.open;
    if (!air.visible) return;
    puffs.forEach((puff, i) => {
      puff.visible = i > 2 && i < 12;
      if (!puff.visible) return;
      const a = (i / 9) * Math.PI * 2 + 0.4;
      const go = ease(k) * (13 + (i % 3) * 5) + 2.2;
      tmp.set(Math.cos(a) * go, Math.sin(a) * go * 0.7 - 0.6 + k * 3, -6.5 - (i % 3) * 1.6).applyQuaternion(camera.quaternion).add(camera.position);
      puff.position.copy(tmp);
      puff.quaternion.copy(camera.quaternion);
      const s = 15 + (i % 4) * 2;
      puff.scale.set(s, s * 0.72, 1);
      puff.material.opacity = 1 - ease(span(k, 0.12 + (i % 3) * 0.1, 0.92));
      puff.renderOrder = 400 + i;
    });
    swallow(1 - ease(span(t, CUT.open + 0.04, CUT.open + 0.55)));
  };

  const [vel, acc, ahead, behind, own0] = [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)];
  // How a flying thing leans: into the turn, by as much as the turn asks
  const leanFor = (sideways, ease2) => Math.tanh(sideways * ease2) * 0.95;

  // Sets the lens for this moment: how fast, which way, and where the sun and the bird are
  const [heading3, sunRay, boxHit] = [V(0, 0, 0), new THREE.Ray(), V(0, 0, 0)];
  const ADMIN_BOX = new THREE.Box3(V(-58.5, 0, -35), V(58.5, 21, 15.5));
  const film = (t, rows, look) => {
    const { u } = lensPass;
    u.uLook.value = look;
    u.uDark.value = theme === 'light' ? 0.3 : 0.5;
    if (rows) {
      const a = along(rows, t - 0.05, []);
      const b = along(rows, t + 0.05, []);
      heading3.set(b[1] - a[1], b[2] - a[2], b[3] - a[3]).multiplyScalar(10);
      const speed = heading3.length();
      u.uRush.value = clamp(speed * 0.0019, 0, 0.06);
      if (speed > 0.01) tmp.copy(camera.position).addScaledVector(heading3, 20 / Math.max(speed, 1)).project(camera);
      else tmp.set(0, 0, 0); // standing still there is no way ahead
      u.uAim.value.set(clamp(tmp.x * 0.5 + 0.5, -0.2, 1.2), clamp(tmp.y * 0.5 + 0.5, -0.2, 1.2));
    } else {
      u.uRush.value = 0.03;
      u.uAim.value.set(0.5, 0.5);
    }
    const near = bird.group.position.distanceTo(camera.position);
    tmp.copy(bird.group.position).project(camera);
    u.uBird.value.set(tmp.x * 0.5 + 0.5, tmp.y * 0.5 + 0.5, clamp((bird.group.scale.x * 0.55) / (near * Math.tan((camera.fov * Math.PI) / 360)), 0.04, 0.4));
    // The sun glows only while it is before the camera and not behind the college
    let open = 0;
    if (world.visible) {
      for (let i = -2; i <= 2; i += 1) {
        sunRay.origin.copy(camera.position);
        sunRay.direction.copy(sunDir);
        sunRay.direction.x += i * 0.02;
        sunRay.direction.normalize();
        if (!sunRay.intersectBox(ADMIN_BOX, boxHit)) open += 0.2;
      }
    } else open = 0.6;
    tmp.copy(sunDir).multiplyScalar(500).add(camera.position).project(camera);
    const before = tmp2.copy(sunDir).applyQuaternion(camera.quaternion.clone().invert()).z < -0.2;
    u.uSun.value.set(tmp.x * 0.5 + 0.5, tmp.y * 0.5 + 0.5, before ? (0.2 + 0.8 * open) * (theme === 'light' ? 0.5 : 0.7) : 0);
    u.uSunTint.value.set(theme === 'light' ? '#ffd9a0' : '#ff8a3a');
  };
  // One shot melts into the next
  const melt = (t, from) => (lensPass.u.uMelt.value = 1 - ease(span(t, from, from + 0.34)));
  const aheadAt = V(0, 0, 0);
  const SKY_LENS = 52;
  const dots = createGoldDots({ scene, track, mobile, crest });

  // The bird along a path. All of how it holds itself comes from how it really moves.
  // path(t, out); land: when its feet touch the stone; leave: when they left it; brake: when it slows to hover
  const NEVER = 1e6;
  const WIDE = 2.5; // the moment of a stroke when the wings are at their widest
  const carry = (t, { path, beat, land = NEVER, leave = -NEVER, brake = NEVER, bow = 0, blink = 0, grow = 5, big = 1.25, rest = 1, look = -0.3, show = NEVER, lead = 0, glance = 0, wink = 0 }) => {
    const h = 0.1;
    path(t, own0);
    path(t + h, ahead);
    path(t - h, behind);
    vel.subVectors(ahead, behind).multiplyScalar(0.5 / h);
    acc.addVectors(ahead, behind).addScaledVector(own0, -2).multiplyScalar(1 / (h * h));
    const up = ease(span(t, leave, leave + 0.45));
    const down = Math.max(ease(span(t, land - 0.42, land - 0.02)), 1 - up);
    const hover = ease(span(t, brake, brake + 0.7));
    const flare = Math.max(ease(span(t, land - 0.8, land - 0.25)), hover * 0.55);
    const fold = Math.max(ease(span(t, land + 0.02, land + 0.36)), 1 - ease(span(t, leave - 0.1, leave + 0.16)));
    const level = Math.hypot(vel.x, vel.z);
    let heading = Math.atan2(vel.x, vel.z);
    heading += Math.atan2(Math.sin(REST_YAW - heading), Math.cos(REST_YAW - heading)) * down;
    // Come to show itself: it turns to us, and the wings open wide and stay so, swaying a little
    const bloom = ease(span(t, show - 0.12, show + 0.32));
    const facing = Math.atan2(camera.position.x - own0.x, camera.position.z - own0.z);
    heading += Math.atan2(Math.sin(facing - heading), Math.cos(facing - heading)) * ease(span(t, show - 0.7, show - 0.05));
    const sideways = acc.z * Math.sin(heading) - acc.x * Math.cos(heading);
    const bank = leanFor(sideways, 0.026) * (1 - flare) * up;
    const steep = Math.atan2(-vel.y, level + 2);
    const drop = clamp01(steep * 1.35) * (1 - flare); // wings half shut when it falls
    const wing = beat(Math.min(t, show - 0.12));
    const { tuck } = wing;
    let { phase } = wing;
    if (t > show - 0.12) {
      const last = Math.ceil((phase + 4 - WIDE) / (Math.PI * 2)) * Math.PI * 2 + WIDE;
      const k = span(t, show - 0.12, show + 0.4);
      phase = mix(phase, last, 1 - (1 - k) ** 2) + Math.sin((t - show - 0.4) * 2.4) * 0.22 * span(t, show + 0.4, show + 0.7);
    }
    const stroke = (1 - drop) * (1 - down) * (1 - tuck);
    // It is drawn a little larger when far off, as the eye would have it
    const far = own0.distanceTo(camera.position);
    const size = BIRD_HOME * mix(big, rest, down) * mix(1, 1.35, bloom) * mix(1, grow, ease(span(far, 3, 24)));
    own0.y += (0.024 * Math.cos(phase) * stroke - tuck * 0.03) * (size / BIRD_HOME) * 0.8;
    // One small hop as it finds its feet
    const hop = Math.sin(span(t, land + 0.55, land + 0.8) * Math.PI);
    own0.y += hop * 0.03;
    placeBird(own0.x, own0.y, own0.z, heading, bank, size, mix((-0.1 - 0.42 * lead + clamp(steep * 0.8, -0.35, 0.8)) * (1 - flare) - flare * (1 - fold) * 0.3, -0.5, bloom));
    const hurry = Math.max(0, t - (land - 0.8)); // quicker strokes to brake
    bird.pose({
      open: Math.max(1 - fold, hop * 0.25),
      phase: phase + hurry * hurry * 9,
      tuck: Math.max(tuck * 0.9, drop * 0.5) * (1 - flare) * (1 - bloom),
      amp: mix(mix(mix(0.92, 0.3, drop), 1.1, flare), 1.1, bloom) * (1 - fold * 0.6),
      pitch: (1 - flare * 0.9) * (1 - fold),
      reach: ease(span(t, land - 0.55, land - 0.15)) * (1 - ease(span(t, land - 0.03, land + 0.12))),
      crouch: Math.max(Math.sin(span(t, land - 0.03, land + 0.42) * Math.PI) * 0.8, Math.sin(span(t, leave - 0.24, leave + 0.04) * Math.PI)),
      fan: Math.max(bloom, flare * (1 - fold), (0.16 + 0.5 * lead) * (1 - down) * (1 - drop * 0.6) + Math.abs(bank) * 0.3),
      twist: clamp(bank * 0.9, -0.6, 0.6),
      wag: Math.sin(span(t, land + 0.8, land + 1.5) * Math.PI * 3) * (1 - span(t, land + 0.8, land + 1.5)) * 0.35,
      yaw: mix(clamp(-bank * 0.4, -0.4, 0.4), mix(look, -0.85, bow), down) + glance * 0.95,
      nod: bow * 0.22 + bloom * (0.85 - Math.abs(glance) * 0.3),
      tilt: wink * 0.2,
      blink,
      wink,
      cornea: 0.5,
    });
    contact.material.opacity = Math.max(ease(span(t, land - 0.25, land)), 1 - ease(span(t, leave - 0.02, leave + 0.2))) * (1 - hop * 0.5);
    return { size, down, far };
  };

  // On foot among the letters: from hop to hop, before it takes off
  const strut = (t, { grow, rest, look }) => {
    let n = 0;
    while (n < HOPS.length - 1 && t > HOPS[n][1] + 0.06) n += 1;
    const [a, b, from, to, high, wings] = HOPS[n];
    const k = span(t, a, b);
    const up = Math.sin(k * Math.PI);
    own0.set(mix(from[0], to[0], k), mix(from[1], to[1], to[1] > from[1] + 1 ? 1 - (1 - k) ** 2 : k) + up * high, mix(from[2], to[2], k) + (wings === 1 ? up * 0.35 : 0));
    let i = 0;
    while (i < FACING.length - 2 && t > FACING[i + 1][0]) i += 1;
    const yaw = mix(FACING[i][1], FACING[i + 1][1], ease(span(t, FACING[i][0], FACING[i + 1][0])));
    const size = BIRD_HOME * rest * mix(1, grow, ease(span(own0.distanceTo(camera.position), 3, 24)));
    const dip = Math.max(...HOPS.map(([start, end]) => Math.max(Math.sin(span(t, start - 0.16, start + 0.03) * Math.PI), Math.sin(span(t, end - 0.02, end + 0.2) * Math.PI) * 0.8)));
    // Quick glances, each held for a moment
    const glance = mix(0.5, -0.35, ease(span(t, 8.62, 8.7))) + mix(0, 0.5, ease(span(t, 9.3, 9.38))) + mix(0, -0.7, ease(span(t, 10.3, 10.38))) + mix(0, 0.55, ease(span(t, 10.72, 10.8)));
    const still = ease(span(t, 10.98, 11.08));
    placeBird(own0.x, own0.y, own0.z, yaw, 0, size, -up * wings * 0.25 - 0.1 * ease(span(t, 11.05, 11.25)));
    bird.pose({
      open: up * wings,
      phase: t * 34,
      amp: 0.35 + 0.6 * wings,
      pitch: 0.25 * up * wings,
      reach: wings > 0.5 ? ease(span(k, 0.6, 0.9)) * (1 - ease(span(k, 0.95, 1))) : 0,
      crouch: dip,
      fan: up * 0.6 * wings,
      yaw: glance * (1 - still) * (1 - up) + look,
      nod: 0.3 * ease(span(t, 10.98, 11.1)), // down at the ground
      tilt: 0.16 * ease(span(t, 9.2, 9.28)) * (1 - ease(span(t, 9.5, 9.58))),
      blink: bump(t, 8.7, 0.08) + bump(t, 9.45, 0.08) + bump(t, 10.55, 0.08),
      cornea: 0.5,
    });
    contact.material.opacity = 0;
    return { size, down: 1 };
  };

  const shots = {
    // The crest in dots above the clouds. It scatters, the dots rush past us, and we drop through a cloud.
    sky(t) {
      setMood(EVENING);
      alight = 0;
      pickSet('air');
      const heading = Math.atan2(-sunDir.x, -sunDir.z) + 0.35; // the sun behind: the dots shine on the deep side of the sky
      const [fx, fz] = [Math.sin(heading), Math.cos(heading)];
      camera.position.set(0, 320.2 + Math.sin(t * 1.9) * 0.04, 0);
      camera.rotation.set(mix(0.02, -0.16, ease(span(t, 1.7, CUT.open))), heading + Math.PI, 0.05 * ease(span(t, 1.0, 2.4)), 'YXZ');
      lens(SKY_LENS);
      camera.updateMatrixWorld();
      bird.group.visible = false;
      bird.group.position.copy(camera.position).add(tmp.set(0, 0, -3.3).applyQuaternion(camera.quaternion)); // what the lens holds sharp
      spark.visible = false;
      contact.material.opacity = 0;
      dots.show(t, 1.0);
      const speed = t * 5 + Math.max(0, t - 1.0) ** 2 * 10;
      puffs.forEach((puff, i) => {
        const { x, y, z, w } = puff.userData;
        const far01 = ((((z - speed) % 74) + 74) % 74) - 14; // ahead of us .. behind us
        puff.position.set(-fz * x + fx * far01, 320 + y, fx * x + fz * far01);
        let seen = Math.min(1, (60 - far01) / 14);
        if (i > 2) {
          const far = puff.position.distanceTo(camera.position);
          seen *= clamp01((far - 3) / 7);
          puff.scale.set(w, w * 0.62, 1);
          puff.material.opacity = 0.94 * clamp01(seen);
          puff.visible = seen > 0.01;
          puff.renderOrder = 300 - far;
        }
        puff.quaternion.copy(camera.quaternion);
      });
      swallow(ease(span(t, CUT.open - 0.55, CUT.open - 0.06)));
      motes.visible = false;
      film(t, null, 0.9 * ease(span(t, 0, 0.6)));
      draw(t);
      lensPass.u.uLook.value = 0;
      dots.hide();
      bird.group.visible = true;
    },

    // A look at the college: only the camera moves
    close(t) {
      const { n, from, k } = closeAt(t);
      const shot = closeUps[n];
      setMood(shot.mood);
      pickSet('campus');
      alight = 0;
      bird.group.visible = false;
      spark.visible = false;
      camera.position.set(...shot.eye[0]).lerp(tmp2.set(...shot.eye[1]), k);
      aheadAt.set(...shot.at[0]).lerp(tmp2.set(...shot.at[1]), k);
      camera.up.set(0, 1, 0);
      camera.lookAt(aheadAt);
      lens(mix(...shot.lens, k) + (tall() ? 12 : 0));
      camera.updateMatrixWorld();
      veil(t);
      contact.material.opacity = 0;
      motes.visible = false;
      bird.group.position.copy(aheadAt); // what the lens holds sharp
      film(t, null, 1);
      lensPass.u.uRush.value = 0.004;
      if (n) melt(t, from);
      draw(t, { cinema: true, rain: shot.rain });
      lensPass.u.uLook.value = 0;
      bird.group.visible = true;
    },

    flight(t) {
      setMood(EVENING);
      pickSet('campus');
      const rows = t < CUT.dive ? letters : flight;
      const [, x, y, z, yaw, pitch, fov] = along(rows, t, now);
      const turn = (along(rows, Math.min(CUT.home, t + 0.2), way.soon || (way.soon = []))[4] - along(rows, Math.max(rows[0][0], t - 0.2), way.late || (way.late = []))[4]) / 0.4;
      const eyes = t < CUT.dive ? 0 : 1 - ease(span(t, CUT.meet - 0.3, CUT.meet + 1)); // we see what the bird sees
      const rest = ease(span(t, 21.2, 22.8));
      const gone = ease(span(t, CUT.leave, CUT.leave + 1.3)); // off the letters
      bird.setTone(theme === 'light' ? mix(mix(1, 1.35, gone), 0.84, rest) : mix(mix(1.15, 2.1, gone), 1, rest)); // seen from behind on the way
      camera.position.set(x, y + 0.045 * eyes * Math.cos(flightBeat(t).phase), z);
      camera.rotation.set(pitch, yaw, mix(clamp(turn * 0.13, -0.14, 0.14), 0.42 * Math.tanh(turn * 0.42), eyes) * (1 - rest), 'YXZ');
      if (meadow) meadow.visible = t >= CUT.dive && t < 19.4;
      lens(tall() ? mix(fov + 10, fov, rest) : fov);
      camera.updateMatrixWorld();
      air.visible = false;

      const bow = ease(span(t, CUT.spark - 0.3, CUT.spark)) * (1 - ease(span(t, CUT.lit + 0.15, CUT.lit + 0.6))); // over the lamp
      const held = { big: mix(2.7, 1.25, gone), grow: mix(1.8, 5, gone), rest: mix(2.7, 1, gone) };
      const look = 0.2 * ease(span(t, 11.05, 11.15));
      const { size, down } =
        t < CUT.leave - 0.25
          ? strut(t, { ...held, look })
          : carry(t, { path: place, beat: flightBeat, leave: CUT.leave, land: CUT.land, bow, blink: bump(t, CUT.lit + 0.35, 0.1), look: gone < 1 ? look : -0.3, ...held });

      // The spark leaves the beak, falls into the lamp, and the flame stands up
      const fall = span(t, CUT.spark, CUT.lit);
      beakAt(size);
      if (fall > 0) {
        tmp2.copy(lampLight.position);
        beak.lerp(tmp2, fall);
        beak.y += Math.sin(fall * Math.PI) * 0.12;
      }
      const unseen = t >= CUT.dive && t < CUT.meet;
      showSpark(t, beak, 0.05 * (size / BIRD_HOME) * mix(mix(1.25, 0.6, down), 1, fall), unseen ? 0 : 1 - span(t, CUT.lit, CUT.lit + 0.12));
      alight = ease(span(t, CUT.lit, CUT.lit + 1.1)) + 0.4 * Math.sin(span(t, CUT.lit + 0.1, CUT.lit + 1.3) * Math.PI);
      spread = ease(span(t, CUT.lit + 0.1, CUT.home - 0.4));
      setPorch(null);
      motes.visible = z < 17 && y < 8;
      if (motes.visible) driftMotes(t, tmp.set(0.7, 2.4, 0.4), 5, 0.02);
      if (unseen) bird.group.position.copy(camera.position).add(tmp.set(0, -0.6, -9).applyQuaternion(camera.quaternion)); // what the lens holds sharp
      bird.group.visible = !unseen;
      film(t, rows, 1 - ease(span(t, 21.6, CUT.home - 0.5)));
      melt(t, t < CUT.dive ? CUT.stage : CUT.dive);
      draw(t, { cinema: true });
      lensPass.u.uLook.value = 0;
      bird.group.visible = true;
      if (meadow) meadow.visible = false;
    },
  };

  // The grass the sparrow skims over; the recorder asks for it
  let meadow = null;
  const openMeadow = () => {
    if (meadow) return;
    meadow = createGrass({ track, way: Array.from({ length: 300 }, (_, i) => along(DIVE, 13.2 + i * 0.02, []).slice(1)), land: landU.land.value.image });
    scene.add(meadow);
  };

  // t: seconds since the 3D film started
  // The clouds, the flight and the home page cost very different amounts, so each has
  // its own sharpness; they change over where the picture is covered or still
  const FULL = pixelRatio;
  const ratios = { sky: FULL, flight: FULL, tour: FULL, home: FULL };
  let part = 'home';
  const pickPart = (name) => {
    part = name;
    if (ratios[name] === pixelRatio) return;
    pixelRatio = ratios[name];
    resize(viewW, viewH);
  };
  const seek = (t) => {
    spread = 1;
    setPorch(null);
    pickPart(t < CUT.open ? 'sky' : 'flight');
    if (t < CUT.open) shots.sky(t);
    else if (t < CUT.stage) shots.close(t);
    else shots.flight(Math.min(t, CUT.home));
  };

  // --- Home page: the bird lives beside the deepam, in front of the idol -----------------------
  const CHIRPS = [[0.12, 0.13], [0.36, 0.11], [0.56, 0.24]]; // the song: [start, length]
  const life = { yaw: -0.3, nod: 0, tilt: 0, aimYaw: -0.3, aimNod: 0, aimTilt: 0, next: 0, blinkAt: 1.2, hopAt: 7, actAt: 5, was: 0, px: 0, py: 0 };
  // What it does when somebody taps it, one after the other: [seconds]
  const TRICKS = { chirp: 1.15, wink: 1.25, hop: 1.3, wings: 3.1, flap: 1.5, ruffle: 1.2 };
  const BY_ITSELF = ['wink', 'wings', 'wink', 'ruffle']; // and what it does when nobody does
  const act = { kind: '', at: 0, next: 0, own: 0 };
  const perform = (kind, time) => {
    act.kind = kind;
    act.at = time;
    life.hopAt = time + TRICKS[kind] + rand(5, 11);
    life.actAt = time + TRICKS[kind] + rand(5, 9);
  };
  // A quick look at one wing, then at the other: -1 .. 1
  const lookAlong = (t, a, b, c) => ease(span(t, a, a + 0.14)) - 2 * ease(span(t, b, b + 0.18)) + ease(span(t, c, c + 0.16));
  const greet = (time) => {
    if (act.kind && time < act.at + TRICKS[act.kind]) return null; // let it finish
    const all = Object.keys(TRICKS);
    perform(all[act.next % all.length], time);
    act.next += 1;
    return act.kind;
  };
  // Where the bird stands on the page, in pixels, and how large it is there
  const birdSpot = () => {
    const h = homeCam();
    const eye = camera.clone();
    eye.position.set(h.x, h.y, h.z);
    eye.rotation.set(h.pitch, h.yaw, 0, 'YXZ');
    eye.fov = h.fov;
    eye.aspect = viewW / viewH;
    eye.updateProjectionMatrix();
    eye.updateMatrixWorld();
    const at = (up) => new THREE.Vector3(LAND.x, LAND.y + up, LAND.z).project(eye);
    const [low, high] = [at(0), at(BIRD_HOME * 1.05)];
    return { x: ((low.x + 1) / 2) * viewW, y: ((1 - (low.y + high.y) / 2) / 2) * viewH, size: ((high.y - low.y) / 2) * viewH };
  };
  const homeLook = (time, px, py, scroll) => {
    const h = homeCam();
    camera.rotation.set(h.pitch - py * 0.005, h.yaw - px * 0.01, 0, 'YXZ');
    camera.position.set(h.x + px * 0.12 + Math.sin(time * 0.23) * 0.035, h.y - py * 0.05 + Math.sin(time * 0.31) * 0.02 + scroll * 0.4, h.z);
    lens(h.fov);
  };
  // What shows from anywhere the home camera can go, found once for each screen shape
  const SPOTS = [[1.3, 1.4, 0], [-1.3, -1.4, 0], [1.3, -1.4, 0.5], [-1.3, 1.4, 0.5], [0, 0, 1]];
  let shows = null; // { shape, spot, trials, view: Set, glass: Set, done }
  const survey = () => {
    const shape = `${viewW}x${viewH}`;
    if (shows?.shape !== shape) {
      const gl = renderer.getContext();
      shows?.trials.forEach((one) => [...one.view, ...one.glass].forEach(([, query]) => gl.deleteQuery(query)));
      shows = { shape, spot: 0, trials: [], view: new Set(), glass: new Set(), done: false };
    }
    if (shows.done || shadowsStale) return;
    if (shows.spot < SPOTS.length) {
      trial = { view: [], glass: [] };
      homeLook(0, ...SPOTS[shows.spot]);
      draw(0, { cinema: true });
      shows.trials.push(trial);
      trial = null;
      shows.spot += 1;
      return;
    }
    // The answers come a frame or two later
    const gl = renderer.getContext();
    const ready = ([, query]) => gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE);
    if (!shows.trials.every((one) => one.view.every(ready) && one.glass.every(ready))) return;
    shows.trials.forEach((one) => ['view', 'glass'].forEach((side) => one[side].forEach(([o, query]) => {
      if (gl.getQueryParameter(query, gl.QUERY_RESULT)) shows[side].add(o);
      gl.deleteQuery(query);
    })));
    shows.trials = [];
    shows.done = true;
  };
  const home = (time, dt, { pointer = null, scroll = 0 } = {}) => {
    pickPart('home');
    alight = 1;
    spread = 1;
    setPorch(null);
    spark.visible = false;
    setMood(EVENING);
    bird.setTone(theme === 'light' ? 0.84 : 1);
    pickSet('campus');
    motes.visible = true;
    survey();
    if (time > life.next) {
      life.next = time + rand(1.4, 3.6);
      life.aimYaw = rand(-0.85, 0.65);
      life.aimNod = rand(-0.14, 0.16);
      life.aimTilt = rand(-0.16, 0.16);
    }
    if (time > life.blinkAt + 0.3) life.blinkAt = time + (Math.random() < 0.25 ? 0.12 : rand(1.8, 4.6));
    if (time > life.hopAt + 0.5) life.hopAt = time + rand(7, 13);
    // Back after a while away it stands still first
    if (time - life.was > 1) {
      life.actAt = time + rand(3, 6);
      around.rest(); // a film may have been over it: without mirrors, like the film
    }
    life.was = time;
    if (time > life.actAt && !(act.kind && time < act.at + TRICKS[act.kind])) {
      perform(BY_ITSELF[act.own % BY_ITSELF.length], time);
      act.own += 1;
    }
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

    homeLook(time, life.px, life.py, scroll);
    const hop = clamp01((time - life.hopAt) / 0.42);
    const air01 = Math.sin(hop * Math.PI);
    // A song, a wink, two hops round itself, a look at its wings, a stretch of them, or it shakes its feathers
    const s = act.kind ? time - act.at : 9;
    const on = (kind) => (act.kind === kind && s < TRICKS[kind] ? 1 : 0);
    const held = on(act.kind) * ease(span(s, 0, 0.12)) * (1 - ease(span(s, TRICKS[act.kind] - 0.25, TRICKS[act.kind]))) || 0;
    const song = on('chirp') * CHIRPS.reduce((most, [from, long]) => Math.max(most, Math.sin(span(s, from, from + long) * Math.PI)), 0);
    const jump = on('hop') * Math.max(Math.sin(span(s, 0.12, 0.5) * Math.PI), Math.sin(span(s, 0.68, 1.06) * Math.PI));
    const spin = on('hop') * 0.75 * (ease(span(s, 0.12, 0.5)) - ease(span(s, 0.68, 1.06)));
    const beat = on('flap') * ease(span(s, 0.08, 0.3)) * (1 - ease(span(s, 1.1, 1.4)));
    const wink = on('wink') * ease(span(s, 0.3, 0.4)) * (1 - ease(span(s, 0.72, 0.86)));
    const shown = on('wings') * ease(span(s, 0.1, 0.5)) * (1 - ease(span(s, 2.6, 2.95)));
    const side = on('wings') * lookAlong(s, 0.5, 1.35, 2.2);
    const ruffle = on('ruffle') * Math.sin(span(s, 0.1, 1.05) * Math.PI);
    const dip = Math.max(on('hop') * Math.max(bump(s, 0.08, 0.1), bump(s, 0.58, 0.1), bump(s, 1.12, 0.1)), on('flap') * Math.max(bump(s, 0.08, 0.1), bump(s, 1.38, 0.1))) * 0.7;
    placeBird(LAND.x, LAND.y + air01 * 0.035 + jump * 0.075 + beat * 0.05, LAND.z, REST_YAW + spin, 0, BIRD_HOME);
    bird.pose({
      yaw: mix(life.yaw, act.kind === 'hop' ? 0 : -0.35, held) + side * 1.05 + ruffle * Math.sin(s * 42) * 0.3,
      nod: mix(life.nod, act.kind === 'chirp' ? -0.24 - song * 0.08 : -0.06, held) + Math.abs(side) * 0.16,
      tilt: mix(life.tilt, on('chirp') * 0.12, held) + wink * 0.22 + ruffle * Math.sin(s * 42 + 1) * 0.12,
      sing: song,
      blink: act.kind === 'wink' && held ? 0 : Math.max(bump(time, life.blinkAt, 0.085), ruffle * 0.7),
      wink,
      puff: 0.5 + 0.5 * Math.sin(time * 1.9) + ruffle * 2.2,
      crouch: Math.max(dip, Math.max(0, Math.sin(clamp01((time - life.hopAt + 0.14) / 0.14) * Math.PI)) * 0.5),
      open: Math.max(air01 * 0.24, jump * 0.35, beat, shown * 0.92, ruffle * (0.16 + 0.05 * Math.sin(s * 42))),
      phase: beat ? 1.4 + s * 38 : 1.4,
      amp: mix(mix(0.3, 0.8, beat), 0.12, shown),
      fan: Math.max(air01 * 0.6, jump * 0.6, beat * 0.8, shown, ruffle * 0.5),
      cornea: 0.5,
    });
    contact.material.opacity = 1 - Math.max(air01, jump, beat, shown * 0.5) * 0.5;
    driftMotes(time, tmp.set(0.7, 2.4, 0.4), 5, 0.02);
    draw(time, { cinema: true, seen: shows.done ? shows : null, living: shows.done ? dt : null });
  };

  // --- Tours: from the lamp to a department, and back ----------------------------------------
  // The hall is open at the back. Out through the garden door and up the walk between the
  // blocks to the doors of CSE, ECE, CHEM, EEE and MECH; the blocks across the side road are
  // reached by the roads. Every flight ends alike: the sparrow rises to the middle
  // of the picture, turns to us and opens its wings, and the title screen falls over it.
  // way: the camera, [time, x, y, z]; it looks where it goes, until it turns to its seat
  // aside: the bird goes up right (1) or left (-1) of the name over the doors, not across it
  // seat: how it stands at the end [yaw, pitch, lens]; open: when the wings open; lamp: over the doors
  const byWalk = (side, z, late) => ({
    aside: -side,
    open: 4.15 + late,
    turn: side * 0.13,
    way: [
      ...(late ? [[2.85, 0, 4.9, -46.5], [3.45, 0, 5.8, -72], [3.95, 0.5 * side, 5.2, z + 28]] : [[2.85, 0.9 * side, 4.7, z + 20]]),
      [3.35 + late, 2.5 * side, 4.3, z + 9.5],
      [3.95 + late, 5.4 * side, 3.6, z + 2.9], // out before the doors opposite, where no tree stands
      [5.9 + late, 6.1 * side, 3.4, z + 1.6],
    ],
    seat: [1.36 * side, 0.18, 52],
    lamp: [-6.6 * side, 4.4, z + 1.1],
  });
  // Never over the roofs: up the walk past the doors of all four, right into the road between
  // EEE and Mechanical, and out to the side road
  const ROADS = [
    [2.85, 0, 4.9, -46.5], [3.4, 0, 5.5, -71], [3.9, 0, 5.6, -96], [4.4, 0, 5.4, -121], [4.82, 0.4, 5.2, -140.5],
    [5.2, 7, 5, -152.2], [5.6, 23, 5, -154], [6.0, 41, 5, -154.2],
  ];
  const TURN = [...ROADS, [6.38, 57, 5.1, -155], [6.7, 65.2, 5.1, -161.5], [7.0, 66.8, 5.1, -173]]; // and left down that road
  const TOURS = {
    cse: byWalk(1, -66.5, 0),
    ece: byWalk(-1, -66.5, 0),
    chemical: byWalk(1, -126.5, 1.3),
    eee: byWalk(-1, -126.5, 1.3),
    mech: {
      aside: 1,
      open: 5.7,
      way: [[2.85, 0, 5.2, -46.5], [3.5, 0, 6.4, -75], [4.2, 0, 6, -110], [4.85, 0, 5, -141], [5.45, 0, 4.4, -158], [7.4, 0, 4.2, -162]],
      seat: [0, 0.13, 54],
      lamp: [0, 6, -174],
    },
    it: {
      open: 8,
      way: [...TURN, [7.4, 66.8, 4.8, -188], [7.75, 66.5, 4.4, -198], [9.6, 65.4, 3.8, -202.5]],
      seat: [-Math.PI / 2, 0.1, 54],
      lamp: [78, 5, -202],
    },
    csm: { // straight on, over the side road
      open: 8.15,
      way: [...ROADS, [6.38, 58, 5.1, -153], [6.75, 74, 5.1, -149], [7.15, 91, 5.1, -147.2], [7.5, 104, 5, -146.4], [7.92, 115, 4.9, -141.5], [9.75, 121.5, 4.8, -135]],
      seat: [-0.12, 0.13, 54],
      lamp: [122, 6, -150],
    },
    // The same block from behind: down the canteen way, and seen from the canteen front at the back entrance
    csd: {
      open: 9.85,
      way: [...TURN, [7.4, 66.8, 5.2, -194], [7.82, 66.9, 5.1, -217], [8.16, 68, 5, -233.5], [8.48, 73.5, 4.9, -242.5], [8.86, 85, 4.7, -244.6], [9.25, 97, 4.6, -245.2], [9.65, 105, 4.5, -246.3], [11.45, 108, 4.4, -247.5]],
      seat: [-2.6, 0.1, 54],
      lamp: [120, 6, -232],
    },
    civil: {
      open: 9.4,
      way: [...TURN, [7.4, 66.8, 5.2, -194], [7.87, 66.8, 5.1, -221], [8.3, 66.8, 4.9, -245.5], [8.68, 67, 4.4, -262], [9.1, 68, 3.9, -272], [11.05, 69.2, 3.4, -275.5]], // past the tree before it
      seat: [-Math.PI / 2, 0.1, 54],
      lamp: [80, 5, -272],
    },
  };
  // The long ways go faster, and the blocks rush past
  const HASTE = 0.75;
  const sooner = (t) => 2.35 + (t - 2.35) * HASTE;
  ['it', 'csm', 'csd', 'civil'].forEach((id) => {
    const plan = TOURS[id];
    plan.rush = 1;
    plan.open = sooner(plan.open);
    plan.way = plan.way.map(([t, ...at], i, all) => [i === all.length - 1 ? plan.open + 1.6 : sooner(t), ...at]);
  });
  Object.values(TOURS).forEach((plan) => {
    plan.arrive = plan.open + 1.55; // the title screen may fall from here: it has looked at its wings and winked, and the colours are out
    plan.beat = wingClock(5.8, [[1.62, 0.2], [2.55, 0.24], [3.7, 0.26], [4.6, 0.3], [5.4, 0.26], [6.3, 0.3], [7.1, 0.26], [7.9, 0.24], [8.65, 0.24]].filter(([at]) => at < plan.open - 1.2));
  });
  // The first stretch is the same for all: from the home view past the idol, down the hall
  const OUT_EYE = [
    [0.95, 2.35, 2.45, -0.9, 0.16, 0.02, 48],
    [1.4, 1.15, 2.75, -8.6, 0.09, 0.01, 53],
    [1.8, 0.15, 3.0, -17.5, 0.01, 0.03, 55],
  ];
  const OUT_BIRD = [
    [0.3, 0, 0, 0], // from the stone
    [0.62, 1.75, 1.95, -0.7],
    [0.95, 1.95, 2.35, -4.0],
    [1.4, 0.8, 2.85, -12.2],
    [1.8, 0.1, 3.35, -21.3],
  ];
  // The whole way of one tour for this screen: a row for the camera and one for the bird every tenth of a second
  const layTour = ({ way: via, seat, open, turn = 0, rush = 0, aside = 0 }) => {
    const path = [...OUT_EYE.map((row) => row.slice(0, 4)), [2.35, 0.1, 4.2, -33], ...via];
    const end = path[path.length - 1][0];
    const spot = (t) => along(path, Math.min(t, end), []).slice(1);
    const seatYaw = seat[0] + (tall() ? turn : 0);
    const lensTo = seat[2] + (tall() ? 15 : 0);
    // The point so far ahead of the camera on its own way
    const onward = (t, far) => {
      const from = V(...spot(t));
      for (let u = t; u < end; u += 0.02) {
        const at = V(...spot(u));
        if (at.distanceTo(from) >= far) return at;
      }
      return null;
    };
    const seen = [];
    for (let t = 1.9; t <= end + 0.001; t += 0.1) {
      const at = V(...spot(t));
      const to = onward(t, 11);
      const [dx, dy, dz] = to ? to.sub(at).toArray() : [-Math.sin(seatYaw), 0, -Math.cos(seatYaw)];
      const settle = ease(span(t, open - 1.45, open - 0.25));
      let yaw = Math.atan2(-dx, -dz);
      yaw += Math.atan2(Math.sin(seatYaw - yaw), Math.cos(seatYaw - yaw)) * (to ? settle : 1);
      seen.push([t, ...at.toArray(), yaw, mix(Math.atan2(dy, Math.hypot(dx, dz)) * 0.75, seat[1], to ? settle : 1), mix(55 + (tall() ? 9 : 0) + rush * 11 * ease(span(t, 2.3, 3.4)), lensTo, settle)]);
    }
    for (let i = 1; i < seen.length; i += 1) seen[i][4] += Math.round((seen[i - 1][4] - seen[i][4]) / (Math.PI * 2)) * Math.PI * 2;
    // A steady hand: every look is the mean of its neighbours
    [4, 5].forEach((n) => {
      const raw = seen.map((row) => row[n]);
      seen.forEach((row, i) => {
        let [sum, all] = [0, 0];
        for (let k = -4; k <= 4; k += 1) if (raw[i + k] !== undefined) [sum, all] = [sum + raw[i + k] * (5 - Math.abs(k)), all + 5 - Math.abs(k)];
        row[n] = sum / all;
      });
    });
    const bird = OUT_BIRD.map((row) => [...row]);
    for (let t = 2.1; t < open - 0.95; t += 0.15) {
      const at = onward(t, 4.2);
      if (at) bird.push([t, at.x, at.y - 1.05, at.z]); // below our eyes: its back, both wings and the tail
    }
    // Its place at the end, as seen from the seat: wide enough off for both wings on a narrow screen
    const last = seen[seen.length - 1];
    const aspect = viewW / viewH;
    const half = Math.tan((lensTo * Math.PI) / 360);
    const off = Math.max(3.3, 1.25 / (half * aspect));
    const place = (row, right, up, more) => {
      const look = new THREE.Euler(row[5], row[4], 0, 'YXZ');
      return V(right * off * half, up * off * half, -off - more).applyEuler(look).add(V(row[1], row[2], row[3]));
    };
    const rowAt = (t) => along(seen, Math.min(t, last[0]), []);
    const put = (t, ...where) => bird.push([t, ...place([0, ...rowAt(t).slice(1)], ...where).toArray()]);
    if (aside) { // up beside the name, so it can be read
      const right = Math.min(0.57 * aspect, 0.62) * aside;
      put(open - 0.8, right * 0.45, -0.16, -0.5);
      put(open - 0.45, right, 0.02, -0.3);
      put(open - 0.14, right * 0.76, 0.2, 0);
      put(open + 0.16, 0, 0.26, 0.02);
    } else {
      put(open - 0.62, 0.1, -0.42, 1.5); // low before the doors
      put(open - 0.3, 0.03, -0.2, 0.7);
      put(open + 0.1, 0, 0.2, 0.05); // up into the middle
    }
    for (let t = open + 0.4; t < last[0]; t += 0.3) put(t, 0, 0.24, 0);
    put(last[0], 0, 0.24, 0);
    return { eye: [[0, 0, 0, 0, 0, 0, 0], ...OUT_EYE.map((row) => [...row]), ...seen], bird };
  };
  // The trees along the side road make way for the flights that come down through them
  const clearTours = async (parts, calm = breathe) => {
    const free = [];
    ['mech', 'it', 'csm', 'csd', 'civil'].forEach((id) => {
      const { eye, bird: birdRows } = layTour(TOURS[id]);
      for (let t = 4.4; t < eye[eye.length - 1][0]; t += 0.06) {
        const [, x, y, z] = along(eye, t, []);
        const from = V(x, y, z);
        const to = V(...along(birdRows, t, []).slice(1));
        [[0, 3.6], [0.5, 2.6], [1, 2.2]].forEach(([k, far]) => free.push([from.clone().lerp(to, k), far * far]));
      }
      // And the view from the seat to the doors stays open
      const [, x, y, z, yaw, pitch] = eye[eye.length - 1];
      const look = V(0, 0, -1).applyEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ'));
      for (let d = 0; d < 16; d += 1.2) free.push([V(x, y, z).addScaledVector(look, d), (2.2 + d * 0.22) ** 2]);
    });
    for (const part of parts) {
      await calm();
      cutBack(part, free);
    }
  };
  // Home again: in under the canopy, down the hall to the lamp
  const BACK = {
    land: 2.0,
    done: 3.3,
    eye: [[0, 0.4, 3.6, 22, -0.01, -0.02, 51], [0.95, 1.1, 2.6, 10.2, 0.13, -0.04, 46], [3.2, 0, 0, 0, 0, 0, 0], [3.3, 0, 0, 0, 0, 0, 0]],
    bird: [[-0.3, 0.6, 4.0, 21.4], [0.15, 0.75, 3.35, 16], [0.55, 1.35, 2.9, 10.2], [1.0, 1.72, 2.45, 5.6], [1.45, 1.6, 2.0, 2.4], [1.75, 1.26, 1.72, 0.72], [2.0, 0, 0, 0]],
  };
  const backBeat = wingClock(5.6, [[0.35, 0.26], [1.0, 0.2]]);
  const trip = { id: '', eye: [], bird: [], shape: '' };
  let burst = null; // the colours of the department, see ./scene/colourBurst.js
  // The first row of the camera is where it stands at this moment, the bird starts from the stone
  const startTour = (id, back = false, colour = '') => {
    const from = back ? BACK : TOURS[id] && layTour(TOURS[id]);
    if (!from) return false;
    const h = homeCam();
    const seat = [h.x, h.y, h.z, h.yaw, h.pitch, h.fov];
    trip.id = id;
    trip.back = back;
    if (colour) (burst ||= createColourBurst({ scene, track, bird: bird.group })).setColour(colour);
    trip.burst = Boolean(colour);
    trip.look = life.yaw;
    if (back) life.yaw = -0.3;
    trip.shape = `${viewW}x${viewH}`;
    trip.eye = from.eye.map(([t, x, y, z, yaw, pitch, fov]) => (fov ? [t, x, y, z, yaw, pitch, fov + (tall() && t < 1.85 ? 9 : 0)] : [t, ...seat]));
    if (!back && part === 'home' && camera.position.distanceTo(tmp.set(h.x, h.y, h.z)) < 1) trip.eye[0] = [0, ...camera.position.toArray(), camera.rotation.y, camera.rotation.x, camera.fov];
    trip.bird = from.bird.map(([t, x, y, z]) => (x || y || z ? [t, x, y, z] : [t, LAND.x, LAND.y, LAND.z]));
    return true;
  };
  const tourPath = (t, out) => {
    const { bird: rows, back } = trip;
    const at = along(rows, clamp(t, rows[0][0], rows[rows.length - 1][0]), now, back ? DOWN : null);
    return out.set(at[1], at[2], at[3]);
  };
  const tour = (t) => {
    const { eye, back } = trip;
    const plan = back ? BACK : TOURS[trip.id];
    pickPart('tour');
    setMood(EVENING);
    pickSet('campus');
    air.visible = false;
    spark.visible = false;
    alight = 1;
    spread = 1;
    const end = eye[eye.length - 1][0];
    const at = clamp(t, 0, end);
    const [, x, y, z, yaw, pitch, fov] = along(eye, at, now);
    const turn = (along(eye, Math.min(end, at + 0.2), way.soon || (way.soon = []))[4] - along(eye, Math.max(0, at - 0.2), way.late || (way.late = []))[4]) / 0.4;
    const out = back ? 1 - ease(span(t, 1.0, 2.0)) : ease(span(t, 0.5, 1.3)); // how far it is from being at home
    camera.position.set(x, y, z);
    camera.rotation.set(pitch, yaw, turn * 0.1 * out, 'YXZ');
    lens(fov);
    camera.updateMatrixWorld();
    bird.setTone((theme === 'light' ? mix(0.84, 1.35, out) : mix(1, 2.1, out)) * (trip.burst ? 1 + 0.35 * ease(span(t, plan.open, plan.open + 0.5)) : 1)); // it stands out against the colours
    if (!back && z < -19) setPorch(ease(span(t, plan.open - 1.1, plan.open)), tmp.set(...plan.lamp));
    else setPorch(null);
    carry(t, back ? { path: tourPath, beat: backBeat, land: plan.land, big: 1.5 } : { path: tourPath, beat: plan.beat, leave: 0.3, brake: plan.open - 0.8, show: plan.open, grow: 3.4, big: 2, look: trip.look, lead: ease(span(t, 1.5, 2.2)), glance: lookAlong(t - plan.open, 0.24, 0.5, 0.78), wink: ease(span(t, plan.open + 1.02, plan.open + 1.12)) * (1 - ease(span(t, plan.open + 1.5, plan.open + 1.64))) });
    burst?.show(trip.burst ? t - plan.open + 0.02 : 0, bird.group.position, camera, 1.5);
    motes.visible = z > -14;
    if (motes.visible) driftMotes(t, tmp.set(0.7, 2.4, 0.4), 5, 0.02);
    film(t, eye, back ? 0.9 * (1 - ease(span(t, 0.9, 3))) : 0.95 * ease(span(t, 0.15, 1.3)));
    if (plan.rush) lensPass.u.uRush.value = Math.min(0.115, lensPass.u.uRush.value * (1 + 1.1 * ease(span(t, 2.3, 3.2)) * (1 - ease(span(t, plan.open - 1.3, plan.open - 0.5)))));
    lensPass.u.uMelt.value = 0;
    draw(t, { cinema: true });
    lensPass.u.uLook.value = 0;
  };
  const resize = (w, h) => {
    viewW = w;
    viewH = h;
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    fitFlight();
    dots.fit(w, h, SKY_LENS, pixelRatio);
  };

  // Drop resolution a step on devices that cannot keep up
  const MIN_RATIO = 0.6;
  const easeLoad = (factor = 0.8) => {
    if (pixelRatio <= MIN_RATIO) return false;
    pixelRatio = Math.max(MIN_RATIO, pixelRatio * factor);
    ratios[part] = pixelRatio;
    resize(viewW, viewH);
    return true;
  };

  dots.fit(viewW, viewH, SKY_LENS, pixelRatio);
  const setTheme = (next) => {
    theme = next;
    dots.setTheme(next);
    moodName = '';
  };

  /*
   * Compile every material and upload every texture before the first shot, a
   * piece per frame, while the opening flame (plain CSS) covers the screen.
   * Then time real frames and pick a resolution this device can hold.
   */
  const fitted = new Set();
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
    [world, air, shafts].forEach((set) => {
      set.visible = true;
    });
    casters.visible = true;
    await renderer.compileAsync(scene, camera);
    if (film) {
      for (const t of [0.2, 1.1, 2.4, CUT.open + 0.1, 3.9, 5.1, 6.4, 7.7, CUT.stage + 0.1, 11.2, 13.2, 14.7, 16.2, 18, CUT.canopy, 21.2, CUT.lit + 0.2]) {
        seek(t);
        await nextFrame();
      }
    } else {
      home(0, 0.016);
      await nextFrame();
    }
    // Find out what the home page shows now, behind the curtain
    for (let i = 0; i < 40 && !shows?.done; i += 1) {
      home(0, 0.016);
      await nextFrame();
    }
    // Measured once; a replay keeps what the first visit found
    const fit = async (name, probe, budget) => {
      if (fitted.has(name)) return null;
      fitted.add(name);
      ratios[name] = FULL;
      time(probe);
      let ms = Math.min(time(probe), time(probe), time(probe));
      // Not even near it with the picture made smaller: the lighter version, for good
      if (!light && ms * (MIN_RATIO / FULL) ** 2 > budget) {
        light = true;
        time(probe);
        ms = Math.min(time(probe), time(probe));
      }
      for (let i = 0; i < 2 && ms > budget * 1.15 && ratios[name] > MIN_RATIO; i += 1) {
        easeLoad(Math.max(0.55, Math.sqrt(budget / ms)));
        time(probe);
        ms = Math.min(time(probe), time(probe));
      }
      // Smaller did not help either: it is the number of things to draw
      if (!light && ms > budget * 1.3) {
        light = true;
        time(probe);
        ms = Math.min(time(probe), time(probe));
      }
      await nextFrame();
      return Math.round(ms);
    };
    const ms = {};
    if (film) {
      ms.sky = await fit('sky', () => seek(0.4), 24);
      // Whichever is the heavier: the college from the air, or the hall with its shining floor
      const [air1, hall1] = [16.6, 21.2].map((at) => (seek(at), time(() => seek(at + 0.02))));
      ms.flight = await fit('flight', () => seek(air1 > hall1 ? 16.6 : 21.2), 23);
    }
    while (!around.ready() && shows?.done) {
      home(0, 0.016);
      await nextFrame();
    }
    around.full(); // measured at its heaviest
    // Two at a time, since every second one is the heavier
    ms.home = Math.round((await fit('home', () => [0, 1].forEach(() => home(0, 0.016)), 54)) / 2);
    around.rest();
    if (film) seek(0);
    return { ms, ratios: { ...ratios }, light };
  };

  const dispose = () => {
    scene.traverse((obj) => {
      if (obj.isInstancedMesh) obj.dispose();
    });
    disposables.forEach((d) => d.dispose?.());
    mirror?.dispose();
    lensPass.dispose();
    Object.values(shades).forEach(({ map }) => map?.dispose());
    renderer.dispose();
    renderer.forceContextLoss?.();
  };

  // For looking round freely (src/tools/viewer.js): the caller moves the camera itself
  const explore = {
    view,
    flight,
    fitFlight,
    camera,
    world,
    planting: { trees: treeSpots, shrubs },
    land: { map: landU.land.value, ...LAND_SHEET },
    sharpness: (ratio) => {
      pixelRatio = ratio;
      Object.keys(ratios).forEach((name) => (ratios[name] = ratio));
      resize(viewW, viewH);
    },
    ratios,
    seen: () => shows,
    bird: bird.group,
    keepAll: (on) => (keepAll = on),
    around,
    draw: (mood) => {
      alight = 1;
      spread = 1;
      setPorch(null);
      spark.visible = false;
      setMood(mood);
      pickSet('campus');
      motes.visible = false;
      placeBird(LAND.x, LAND.y, LAND.z, REST_YAW, 0, BIRD_HOME);
      bird.pose({ yaw: -0.3, open: 0, phase: 1.4, amp: 0.3, cornea: 0.5, puff: 0.5 });
      contact.material.opacity = 1;
      draw(0);
    },
  };

  moodName = '';
  setMood('facade');
  return { greet, birdSpot, strokes, CHIRPS, seek, home, resize, prepare, openRear: WHOLE ? openRear : null, openMeadow: WHOLE ? openMeadow : null, startTour, tour, tourPlan: (id, back) => (back ? { done: BACK.done } : TOURS[id] && { arrive: TOURS[id].arrive }), easeLoad, setTheme, dispose, CUT, explore };
}
