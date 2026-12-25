import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { drawFlame } from '../kit/flame.js';
import { limb } from '../statues/sculpt.js';
import { createWings, FLIGHT_PITCH } from './wings.js';

/*
 * The Pragnotsav bird: the guide of the intro and the resident of the home
 * page. A chubby tree sparrow, styled after a painted reference:
 *  - one round, neckless silhouette: big head, big cream belly
 *  - large glossy eyes and a tiny beak
 *  - milky brown cap, cream face with peach cheeks, a soft brown bib
 *  - cocoa wings with pale feather edges
 *
 * The plumage is shell-rendered fuzz (one instanced draw per body part). The
 * wings and tail are single feathers on a jointed arm: see ./wings.js.
 *
 * Units: the bird stands about 1.1 units tall, feet at y = 0, facing +z.
 */

const rand = (a, b) => a + Math.random() * (b - a);
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (v) => Math.max(0, Math.min(1, v));

// ---------------------------------------------------------------------------
// Plumage: shell fur. Colours are painted once into a small wrap-around map
// and the strand pattern comes from one 3D tile, so each shell fragment costs
// two texture reads.
// ---------------------------------------------------------------------------
const hash3 = (x, y, z) => {
  const h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return h - Math.floor(h);
};
const noise3 = (x, y, z) => {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const f = (t) => t * t * (3 - 2 * t);
  const u = f(x - xi);
  const v = f(y - yi);
  const w = f(z - zi);
  const at = (a, b, c) => hash3(xi + a, yi + b, zi + c);
  return lerp(
    lerp(lerp(at(0, 0, 0), at(1, 0, 0), u), lerp(at(0, 1, 0), at(1, 1, 0), u), v),
    lerp(lerp(at(0, 0, 1), at(1, 0, 1), u), lerp(at(0, 1, 1), at(1, 1, 1), u), v),
    w
  );
};
const sstep = (a, b, v) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const blend = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

// Colours taken from the reference painting
const ink = (hex) => {
  const c = new THREE.Color(hex);
  return [c.r, c.g, c.b];
};
const TONE = {
  milk: ink('#fcecd0'),
  cream: ink('#f6debc'),
  sand: ink('#e0bd9c'),
  peach: ink('#efb08c'),
  flank: ink('#c39a80'),
  crown: ink('#b0876c'),
  nape: ink('#7d5542'),
  back: ink('#8a6957'),
  straw: ink('#d6ba9a'),
  rump: ink('#a5846c'),
  cocoa: ink('#5b3b31'),
};

function bodyColour(p) {
  const n = noise3(p.x * 7, p.y * 7, p.z * 7) - 0.5;
  const n2 = noise3(p.x * 22, p.y * 22, p.z * 22) - 0.5;
  // Milky breast melting into sand below and along the flanks
  let c = blend(TONE.milk, TONE.cream, sstep(0.2, -0.1, p.y + n * 0.1));
  c = blend(c, TONE.sand, sstep(-0.06, -0.32, p.y + n * 0.1) * 0.85);
  c = blend(c, TONE.flank, sstep(0.16, 0.42, Math.abs(p.x) + n * 0.1 - p.z * 0.3) * 0.8);
  // Soft brown back: dark centres to the feathers, pale edges between, a plain warm rump
  const plain = sstep(-0.1, -0.24, p.y);
  const streak = sstep(0.46, 0.68, noise3(p.x * 24 + n2 * 0.9, p.y * 5.5, 3.7));
  const pale = sstep(0.58, 0.74, noise3(p.x * 30 + n2 * 0.7, p.y * 4.5, 9.2)) * (1 - streak);
  let mantle = blend(TONE.back, TONE.cocoa, streak * 0.95 * (1 - plain));
  mantle = blend(mantle, TONE.straw, pale * 0.75 * (1 - plain));
  mantle = blend(mantle, TONE.rump, plain * 0.7);
  c = blend(c, mantle, sstep(0.02, -0.18, p.z + n * 0.12 - Math.abs(p.x) * 0.1));
  // Small cocoa bib under the chin
  const bib = Math.hypot(p.x * 1.05, (p.y - 0.2) * 0.8);
  return blend(c, TONE.cocoa, sstep(0.125, 0.05, bib + n2 * 0.05) * sstep(0.04, 0.16, p.z) * 0.85);
}

function headColour(p) {
  const n = noise3(p.x * 8, p.y * 8, p.z * 8) - 0.5;
  const side = Math.abs(Math.atan2(p.x, p.z)); // 0 at the beak, pi at the nape
  let c = blend(TONE.milk, TONE.cream, sstep(0.0, -0.18, p.y) * 0.6);
  // Peach blush under the eyes
  const blush = Math.hypot((side - 0.86) * 0.3, p.y + 0.075);
  c = blend(c, TONE.peach, sstep(0.085, 0.015, blush) * 0.75);
  // Soft cocoa spot far back on the cheek
  const spot = Math.hypot((side - 1.5) * 0.3, p.y + 0.045);
  c = blend(c, TONE.cocoa, sstep(0.075, 0.03, spot + n * 0.015) * 0.72);
  // Milky brown cap that dips to a small point above the beak
  const line = 0.135 - sstep(0.32, 0.0, side) * 0.055 - sstep(1.45, 2.3, side) * 0.38;
  const cap = blend(TONE.crown, TONE.nape, sstep(1.0, 2.3, side) * 0.85);
  c = blend(c, cap, sstep(line - 0.03, line + 0.03, p.y + n * 0.03));
  // Chin joins the bib
  return blend(c, TONE.cocoa, sstep(0.34, 0.14, side + n * 0.08) * sstep(-0.05, -0.1, p.y) * 0.85);
}

/* Paint a colour function onto a cylinder map wrapped round the blob. */
function plumageMap(track, shape, colour, W = 256, H = 144) {
  const data = new Uint8Array(W * H * 4);
  const v = new THREE.Vector3();
  const c = new THREE.Color();
  for (let y = 0; y < H; y += 1) {
    const sy = Math.min(0.9995, Math.max(-0.9995, ((y + 0.5) / H) * 2 - 1));
    const ring = Math.sqrt(1 - sy * sy);
    for (let x = 0; x < W; x += 1) {
      const a = ((x + 0.5) / W - 0.5) * Math.PI * 2;
      v.set(Math.sin(a) * ring, sy, Math.cos(a) * ring);
      shape(v);
      c.setRGB(...colour(v)).convertLinearToSRGB();
      const i = (y * W + x) * 4;
      data[i] = c.r * 255;
      data[i + 1] = c.g * 255;
      data[i + 2] = c.b * 255;
      data[i + 3] = 255;
    }
  }
  const tex = track(new THREE.DataTexture(data, W, H));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/* Tiling cell pattern: distance to the nearest strand (r) and its id (g). */
const CELLS = 6;
function strandTile(track) {
  const N = 36;
  const per = N / CELLS;
  const table = new Float32Array(CELLS ** 3 * 3);
  for (let i = 0; i < table.length; i += 1) table[i] = Math.random();
  const wrapCell = (v) => ((v % CELLS) + CELLS) % CELLS;
  const seed = (x, y, z, k) => table[((wrapCell(z) * CELLS + wrapCell(y)) * CELLS + wrapCell(x)) * 3 + k];
  const data = new Uint8Array(N * N * N * 2);
  for (let z = 0; z < N; z += 1) {
    for (let y = 0; y < N; y += 1) {
      for (let x = 0; x < N; x += 1) {
        const px = (x + 0.5) / per;
        const py = (y + 0.5) / per;
        const pz = (z + 0.5) / per;
        const bx = Math.floor(px - 0.5);
        const by = Math.floor(py - 0.5);
        const bz = Math.floor(pz - 0.5);
        let best = 9;
        let id = 0;
        for (let k = 0; k < 8; k += 1) {
          const cx = bx + (k & 1);
          const cy = by + ((k >> 1) & 1);
          const cz = bz + ((k >> 2) & 1);
          const r = seed(cx, cy, cz, 0);
          const d = Math.hypot(px - cx - 0.15 - r * 0.7, py - cy - 0.15 - seed(cx, cy, cz, 1) * 0.7, pz - cz - 0.15 - seed(cx, cy, cz, 2) * 0.7);
          if (d < best) {
            best = d;
            id = r;
          }
        }
        const i = (z * N * N + y * N + x) * 2;
        data[i] = Math.min(255, best * 200);
        data[i + 1] = id * 255;
      }
    }
  }
  const tex = track(new THREE.Data3DTexture(data, N, N, N));
  tex.format = THREE.RGFormat;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.wrapR = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.unpackAlignment = 1;
  tex.needsUpdate = true;
  return tex;
}

function furMaterial(track, { shells, length, density, map, tile, span, comb, tone, pixel }) {
  const mat = track(
    new THREE.MeshLambertMaterial({
      alphaToCoverage: true,
      // Alpha is only for coverage: written to the canvas it would let the page shine through
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.ZeroFactor,
      blendSrcAlpha: THREE.ZeroFactor,
      blendDstAlpha: THREE.OneFactor,
    })
  );
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      uShells: { value: shells },
      uLen: { value: length },
      uDensity: { value: density },
      uComb: { value: comb },
      uPlumage: { value: map },
      uTile: { value: tile },
      uSpan: { value: span },
      uTone: tone,
      uPixel: pixel,
    });
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uShells;
        uniform float uLen;
        uniform vec3 uComb;
        varying float vShell;
        varying vec3 vBase;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        // Outermost shell first, so inner layers are rejected by depth
        float sh = max(0.0, 1.0 - float(gl_InstanceID) / (uShells - 1.0));
        vShell = sh;
        vBase = position;
        vec3 flow = uComb - objectNormal * dot(uComb, objectNormal);
        transformed += (objectNormal * (1.0 - 0.4 * sh) + flow * sh * 1.15) * sh * uLen;`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec3 uDensity;
        uniform sampler2D uPlumage;
        uniform mediump sampler3D uTile;
        uniform vec2 uSpan;
        uniform float uTone;
        uniform float uPixel;
        varying float vShell;
        varying vec3 vBase;`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec3 bp = vBase * uDensity + sin(vBase.yzx * 19.0) * 0.55;
        vec2 strand = texture(uTile, bp / ${CELLS.toFixed(1)}).rg;
        float bestD = strand.r * 1.275;
        float id = strand.g;
        float tall = 0.5 + 0.5 * fract(id * 7.31);
        float shell = max(vShell, 0.0);
        float radius = 0.78 * (1.0 - pow(shell / tall, 1.6));
        float cover = vShell < 0.001 ? 1.0 : 1.0 - smoothstep(radius - 0.16, radius + 0.04, bestD);
        if (vShell > tall) cover = 0.0;
        if (cover < 0.08) discard;
        vec2 wrap = vec2(atan(vBase.x, vBase.z) * 0.15915494 + 0.5, vBase.y / (vBase.y > 0.0 ? uSpan.x : uSpan.y) * 0.5 + 0.5);
        vec3 plume = texture2D(uPlumage, wrap).rgb;
        // Strands smaller than a couple of pixels would sparkle: fade to their average
        float fine = smoothstep(0.15, 0.26, uPixel / gl_FragCoord.w * uDensity.x);
        plume *= mix(mix(0.4, 1.14, pow(shell, 0.7)) * (0.84 + 0.32 * fract(id * 3.7)), 0.8 + 0.1 * shell, fine);
        plume *= uTone;
        diffuseColor = vec4(plume, cover);`
      );
  };
  mat.customProgramCacheKey = () => 'pragnotsav-fur';
  return mat;
}

function furMesh(geometry, material, shells) {
  const mesh = new THREE.InstancedMesh(geometry, material, shells);
  const id = new THREE.Matrix4();
  for (let i = 0; i < shells; i += 1) mesh.setMatrixAt(i, id);
  mesh.frustumCulled = false;
  return mesh;
}

/* Smooth blob: a welded icosphere pushed through a shaping function. */
function blob(track, detail, shape) {
  const raw = new THREE.IcosahedronGeometry(1, detail);
  raw.deleteAttribute('uv');
  raw.deleteAttribute('normal');
  const geo = track(mergeVertices(raw, 1e-4));
  raw.dispose();
  const p = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 1) {
    v.fromBufferAttribute(p, i);
    shape(v);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

// ---------------------------------------------------------------------------
// Eyes
// ---------------------------------------------------------------------------
function eyeTexture(track) {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const g = c.getContext('2d');
  const h = S / 2;
  g.fillStyle = '#120a07';
  g.fillRect(0, 0, S, S);
  // Iris
  const iris = g.createRadialGradient(h, h, 70, h, h, 214);
  iris.addColorStop(0, '#2a1206');
  iris.addColorStop(0.5, '#2a1710');
  iris.addColorStop(0.85, '#5a3524');
  iris.addColorStop(1, '#2b1408');
  g.fillStyle = iris;
  g.beginPath();
  g.arc(h, h, 214, 0, Math.PI * 2);
  g.fill();
  for (let i = 0; i < 420; i += 1) {
    const a = Math.random() * Math.PI * 2;
    const r0 = rand(140, 165);
    const r1 = rand(170, 208);
    g.strokeStyle = Math.random() < 0.55 ? `rgba(255, 190, 95, ${rand(0.08, 0.34)})` : `rgba(30, 10, 2, ${rand(0.12, 0.4)})`;
    g.lineWidth = rand(0.8, 2.4);
    g.beginPath();
    g.moveTo(h + Math.cos(a) * r0, h + Math.sin(a) * r0);
    g.lineTo(h + Math.cos(a + rand(-0.04, 0.04)) * r1, h + Math.sin(a + rand(-0.04, 0.04)) * r1);
    g.stroke();
  }
  // Pupil and dark limbal ring
  const pupil = g.createRadialGradient(h, h, 138, h, h, 164);
  pupil.addColorStop(0, 'rgba(4, 2, 3, 1)');
  pupil.addColorStop(1, 'rgba(4, 2, 3, 0)');
  g.fillStyle = pupil;
  g.beginPath();
  g.arc(h, h, 166, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = 'rgba(20, 8, 4, 0.9)';
  g.lineWidth = 16;
  g.beginPath();
  g.arc(h, h, 214, 0, Math.PI * 2);
  g.stroke();
  const tex = track(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/* What the eye sees: a dusk horizon curved across the cornea. */
function corneaTexture(track) {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const g = c.getContext('2d');
  const h = S / 2;
  g.save();
  g.beginPath();
  g.arc(h, h, h * 0.94, 0, Math.PI * 2);
  g.clip();
  const sky = g.createLinearGradient(0, 30, 0, 330);
  sky.addColorStop(0, 'rgba(60, 80, 150, 0.5)');
  sky.addColorStop(0.55, 'rgba(230, 120, 70, 0.34)');
  sky.addColorStop(1, 'rgba(255, 190, 100, 0.55)');
  g.fillStyle = sky;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(S, 0);
  g.lineTo(S, 330);
  g.quadraticCurveTo(h, 268, 0, 330);
  g.fill();
  // Skyline silhouette cuts the glow
  g.globalCompositeOperation = 'destination-out';
  for (let x = 20; x < S; x += rand(16, 34)) {
    const bh = rand(6, 26);
    const y = 300 - (1 - ((x - h) / h) ** 2) * 28;
    g.fillStyle = 'rgba(0,0,0,0.85)';
    g.fillRect(x, y - bh, rand(14, 30), bh + 40);
  }
  g.restore();
  // Fade toward the rim so it reads as a reflection
  g.globalCompositeOperation = 'destination-in';
  const fade = g.createRadialGradient(h, h, h * 0.4, h, h, h * 0.95);
  fade.addColorStop(0, 'rgba(0,0,0,1)');
  fade.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = fade;
  g.fillRect(0, 0, S, S);
  const tex = track(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function softDotTexture(track) {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255, 248, 232, 1)');
  r.addColorStop(0.42, 'rgba(255, 240, 214, 0.95)');
  r.addColorStop(0.62, 'rgba(255, 224, 180, 0.28)');
  r.addColorStop(1, 'rgba(255, 220, 170, 0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  const tex = track(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* Tiny overlapping feathers for the eyelids. */
function lidTexture(track) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#ecd2b0';
  g.fillRect(0, 0, 512, 128);
  for (let y = 0; y < 132; y += 5) {
    for (let x = -4; x < 516; x += 7) {
      const v = rand(-14, 14);
      g.fillStyle = `rgb(${238 + v}, ${214 + v}, ${182 + v})`;
      g.beginPath();
      g.ellipse(x + (y % 2) * 3.5 + rand(-1, 1), y, 4.2, 4.6, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = 'rgba(150, 108, 70, 0.2)';
      g.lineWidth = 0.8;
      g.stroke();
    }
  }
  const tex = track(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function flameTexture(track) {
  const c = document.createElement('canvas');
  c.width = 192;
  c.height = 256;
  drawFlame(c.getContext('2d'), 192, 256);
  const tex = track(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ---------------------------------------------------------------------------
// Bird
// ---------------------------------------------------------------------------
export function createBird({ track, mobile }) {
  const group = new THREE.Group();
  const rig = new THREE.Group(); // pitches between standing and flying
  const HIP = 0.32;
  rig.position.y = HIP;
  group.add(rig);
  const torso = new THREE.Group();
  torso.position.y = -HIP;
  rig.add(torso);

  const shells = mobile ? 13 : 22;
  const tile = strandTile(track);
  const comb = new THREE.Vector3(0, -1, -0.35);
  const pixel = { value: 0.001 }; // size of a screen pixel one unit away, in bird units
  const tone = { value: 1 }; // plumage exposure, lowered in full daylight

  // --- Body and head ---------------------------------------------------------
  const bodyShape = (v) => {
    const y = v.y;
    // Square off the top half into shoulders that meet the head
    const ring = Math.sqrt(Math.max(1e-6, 1 - y * y));
    const full = y > 0 ? Math.pow(1 - y ** 3.2, 0.5) / ring : 1;
    v.x *= 0.398 * full * (y > 0 ? 1 - 0.13 * y : 1);
    v.z = v.z * 0.39 * full * (y > 0 ? 1 - 0.14 * y : 1) + (v.z > 0 ? 0.035 * (1 - y * y) : 0);
    v.y = y * (y > 0 ? 0.3 : 0.335);
  };
  const bodyGeo = blob(track, mobile ? 8 : 12, bodyShape);
  const body = furMesh(
    bodyGeo,
    furMaterial(track, { shells, length: 0.066, density: new THREE.Vector3(66, 25, 66), map: plumageMap(track, bodyShape, bodyColour, mobile ? 256 : 384, mobile ? 144 : 208), tile, span: new THREE.Vector2(0.3, 0.335), comb, tone, pixel }),
    shells
  );
  body.position.set(0, 0.45, 0);
  torso.add(body);

  const neck = new THREE.Group();
  neck.position.set(0, 0.59, 0.03);
  torso.add(neck);
  const head = new THREE.Group();
  neck.add(head);
  const headShape = (v) => {
    const y = v.y;
    // Flat-bottomed dome, as wide as the shoulders
    const ring = Math.sqrt(Math.max(1e-6, 1 - y * y));
    const jowl = y < 0 ? Math.pow(1 - (-y) ** 3, 0.5) / ring : 1;
    v.x *= 0.362 * jowl;
    v.z *= 0.335 * jowl;
    v.y = y * (y > 0 ? 0.31 : 0.215);
  };
  const headGeo = blob(track, mobile ? 8 : 12, headShape);
  const HEAD_Y = 0.17;
  const skull = furMesh(
    headGeo,
    furMaterial(track, { shells, length: 0.04, density: new THREE.Vector3(84, 38, 84), map: plumageMap(track, headShape, headColour), tile, span: new THREE.Vector2(0.31, 0.215), comb, tone, pixel }),
    shells
  );
  skull.position.y = HEAD_Y;
  head.add(skull);

  // --- Eyes --------------------------------------------------------------------
  const EYE_R = 0.092;
  const eyeGeo = track(new THREE.SphereGeometry(EYE_R, 40, 28));
  {
    const p = eyeGeo.attributes.position;
    const uv = eyeGeo.attributes.uv;
    for (let i = 0; i < p.count; i += 1) {
      uv.setXY(i, (p.getX(i) / EYE_R) * 0.5 + 0.5, (p.getY(i) / EYE_R) * 0.5 + 0.5);
    }
  }
  const eyeMat = track(
    new THREE.MeshPhysicalMaterial({
      map: eyeTexture(track),
      roughness: 0.35,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
    })
  );
  const corneaTex = corneaTexture(track);
  const flameTex = flameTexture(track);
  const additive = (map, opacity) =>
    track(
      new THREE.MeshBasicMaterial({
        map,
        transparent: true,
        opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
        toneMapped: false,
      })
    );
  const corneaMat = additive(corneaTex, 0.5);
  const flameMat = additive(flameTex, 0);
  const glintMat = additive(softDotTexture(track), 0.95);
  const lidMat = track(new THREE.MeshLambertMaterial({ map: lidTexture(track) }));
  const ringMat = track(new THREE.MeshLambertMaterial({ color: '#5b3b31' }));
  const lidUp = track(new THREE.SphereGeometry(EYE_R * 1.045, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2));
  const lidDown = track(new THREE.SphereGeometry(EYE_R * 1.045, 32, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2));
  const lashGeo = track(new THREE.TorusGeometry(EYE_R * 1.06, EYE_R * 0.085, 10, 40, Math.PI * 0.86)); // the dark line of a shut eye
  lashGeo.rotateZ(Math.PI * 0.07).rotateX(Math.PI / 2);
  const lashMat = track(new THREE.MeshBasicMaterial({ color: '#2a1712' }));
  const ringGeo = track(new THREE.TorusGeometry(EYE_R * 0.97, EYE_R * 0.11, 12, 48));
  const discGeo = track(new THREE.CircleGeometry(EYE_R * 0.9, 40));
  const glintGeo = track(new THREE.PlaneGeometry(EYE_R * 0.78, EYE_R * 0.74));
  const flameGeo = track(new THREE.PlaneGeometry(EYE_R * 0.75, EYE_R));
  const lids = [];
  const eyes = [];
  [-1, 1].forEach((side) => {
    const az = side * 0.66;
    const eye = new THREE.Group();
    const el = 0.13;
    eye.position.set(Math.sin(az) * 0.314, HEAD_Y + 0.035, Math.cos(az) * 0.308);
    eye.rotation.set(-el * 0.4, az * 0.86, 0, 'YXZ');
    eye.add(new THREE.Mesh(eyeGeo, eyeMat));
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.z = EYE_R * 0.24;
    eye.add(ring);
    const cornea = new THREE.Mesh(discGeo, corneaMat);
    cornea.position.z = EYE_R * 1.012;
    cornea.renderOrder = 2;
    eye.add(cornea);
    const flame = new THREE.Mesh(flameGeo, flameMat);
    flame.position.z = EYE_R * 1.02;
    flame.renderOrder = 3;
    eye.add(flame);
    const glint = new THREE.Mesh(glintGeo, glintMat);
    glint.position.set(-EYE_R * 0.28, EYE_R * 0.36, EYE_R * 1.03);
    eye.add(glint);
    // A second, smaller sparkle opposite the first
    const spark = new THREE.Mesh(glintGeo, glintMat);
    spark.scale.setScalar(0.42);
    spark.position.set(EYE_R * 0.3, -EYE_R * 0.34, EYE_R * 1.03);
    eye.add(spark);
    const up = new THREE.Mesh(lidUp, lidMat);
    const down = new THREE.Mesh(lidDown, lidMat);
    const lash = new THREE.Mesh(lashGeo, lashMat);
    up.add(lash);
    eye.add(up, down);
    lids.push({ up, down, lash, ring, shine: [cornea, glint, spark] });
    head.add(eye);
    eyes.push(eye);
  });

  // --- Beak --------------------------------------------------------------------
  const jaw = new THREE.Group(); // the lower half, hinged at the face
  jaw.position.set(0, HEAD_Y - 0.034, 0.325);
  {
    const beakMat = track(new THREE.MeshPhysicalMaterial({ color: '#8a6350', roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.3 }));
    const lowMat = track(new THREE.MeshPhysicalMaterial({ color: '#a97c66', roughness: 0.5, clearcoat: 0.3 }));
    const cone = track(new THREE.ConeGeometry(1, 1, 22, 6));
    {
      const p = cone.attributes.position;
      for (let i = 0; i < p.count; i += 1) {
        const y = p.getY(i) + 0.5;
        // Rounded sides and a slight downward hook
        const bulge = 1 + 0.35 * Math.sin(y * Math.PI);
        p.setX(i, p.getX(i) * bulge);
        p.setZ(i, p.getZ(i) * bulge + y * y * 0.35);
      }
      cone.computeVertexNormals();
    }
    const upper = new THREE.Mesh(cone, beakMat);
    upper.scale.set(0.04, 0.095, 0.035);
    upper.rotation.x = Math.PI / 2;
    upper.position.set(0, HEAD_Y - 0.012, 0.372);
    const lower = new THREE.Mesh(cone, lowMat);
    lower.scale.set(0.034, 0.076, 0.022);
    lower.rotation.x = Math.PI / 2;
    lower.position.set(0, -0.006, 0.037);
    jaw.add(lower);
    head.add(upper, jaw);
  }

  // --- Wings and tail --------------------------------------------------------------
  const armShape = (v) => {
    v.set(v.x * 0.044, v.y * 0.5, v.z * 0.034);
  };
  const armGeo = blob(track, 4, armShape);
  const armShells = mobile ? 7 : 11;
  const armMat = furMaterial(track, {
    shells: armShells,
    length: 0.024,
    density: new THREE.Vector3(70, 9, 70),
    map: plumageMap(track, armShape, (p) => blend(TONE.cream, blend(TONE.back, TONE.cocoa, 0.25), sstep(-0.02, 0.012, p.z + (noise3(p.x * 60, p.y * 14, p.z * 60) - 0.5) * 0.02)), 48, 24),
    tile,
    span: new THREE.Vector2(0.5, 0.5),
    comb: new THREE.Vector3(0, 1, 0),
    tone,
    pixel,
  });
  const wings = createWings({ track, armFur: () => furMesh(armGeo, armMat, armShells) });
  torso.add(wings.mesh, ...wings.arms);

  // In flight the body draws out to the tail instead of ending round
  const rumpShape = (v) => {
    const slim = v.y < 0 ? 1 + v.y * 0.45 : 1;
    v.set(v.x * 0.235 * slim, v.y * 0.3, v.z * 0.2 * slim);
  };
  const rump = furMesh(
    blob(track, mobile ? 5 : 7, rumpShape),
    furMaterial(track, { shells: armShells, length: 0.05, density: new THREE.Vector3(66, 25, 66), map: plumageMap(track, rumpShape, (p) => blend(TONE.sand, blend(TONE.rump, TONE.back, 0.4 + (noise3(p.x * 24, p.y * 8, 5) - 0.5)), sstep(0.1, 0.02, p.z)), 96, 48), tile, span: new THREE.Vector2(0.3, 0.3), comb, tone, pixel }),
    armShells
  );
  torso.add(rump);

  // --- Legs ----------------------------------------------------------------------
  const legs = [];
  const HIP_AT = 0.24; // the legs swing from up inside the plumage
  {
    const mat = track(new THREE.MeshLambertMaterial({ color: '#b57a5c' }));
    const claw = track(new THREE.MeshLambertMaterial({ color: '#2b1c14' }));
    const shin = track(new THREE.LatheGeometry(Array.from({ length: 25 }, (_, i) => new THREE.Vector2(0.0155 + 0.004 * Math.abs(i / 12 - 1) ** 3 + (i % 2 ? 0.0016 : 0), i * 0.01 - 0.12)), 12));
    const toe = track(limb([[0, -0.052, 0], [0, 0.005, -0.004], [0, 0.056, 0]], [0.0155, 0.0135, 0.0105], { seg: 40, sides: 16, along: (t) => 1 + 0.2 * Math.exp(-(((t - 0.36) / 0.09) ** 2)) + 0.24 * Math.exp(-(((t - 0.72) / 0.08) ** 2)) }));
    const nail = track(limb([[0, -0.02, 0], [0, 0.004, -0.007], [0, 0.026, 0.004]], [0.0088, 0.0066, 0.0012], { seg: 16, sides: 12 }));
    [-1, 1].forEach((side) => {
      const hip = new THREE.Group();
      const leg = new THREE.Group();
      leg.position.y = -HIP_AT;
      hip.add(leg);
      hip.userData = { side, toes: [] };
      group.add(hip);
      const s = new THREE.Mesh(shin, mat);
      s.position.y = 0.13;
      leg.add(s);
      [-0.55, 0, 0.55, Math.PI].forEach((yaw) => {
        const f = new THREE.Group();
        f.rotation.order = 'YXZ';
        f.rotation.y = yaw + side * 0.12;
        const t = new THREE.Mesh(toe, mat);
        t.rotation.x = Math.PI / 2 - 0.16;
        t.position.set(0, 0.02, 0.06);
        const n = new THREE.Mesh(nail, claw);
        n.rotation.x = Math.PI / 2 + 0.7;
        n.position.set(0, 0.006, 0.132);
        f.add(t, n);
        leg.add(f);
        hip.userData.toes.push(f);
      });
      legs.push(hip);
    });
  }

  // --- Posing --------------------------------------------------------------------
  const [hipDown, hipUp] = [new THREE.Vector3(), new THREE.Vector3()];
  const xAxis = new THREE.Vector3(1, 0, 0);
  let tailFan = 0;

  /*
   * open, phase, amp, tuck, fan, twist: see ./wings.js. pitch: 0 standing ..
   * 1 flying. reach: 1 stretches the feet out for a landing. blink: 0 open ..
   * 1 shut. wink: the same for its left eye alone. crouch: sinks onto the legs. wag: flicks the tail. sing: opens the beak.
   */
  const pose = ({
    open = 0,
    phase = 0,
    amp = 0.7,
    tuck = 0,
    pitch = 0,
    reach = 0,
    yaw = 0,
    nod = 0,
    tilt = 0,
    blink = 0,
    wink = 0,
    crouch = 0,
    puff = 0,
    fan = 0,
    twist = 0,
    wag = 0,
    flame = 0,
    cornea = 0.5,
    sing = 0,
  } = {}) => {
    const beat = wings.pose({ open: clamp01(open), phase, amp, tuck, pitch, fan: fan + tailFan, twist, bob: wag });
    tailFan = beat.push * 0.12;
    // The body rocks with each stroke; the head stays level, as birds hold it
    const p = pitch * FLIGHT_PITCH + (beat.lift - beat.push) * 0.07;
    const sleek = pitch * clamp01(open + tuck);
    rig.rotation.x = p;
    rig.position.y = HIP - crouch * 0.1 + beat.heave * 0.045 * pitch;
    body.scale.set(1 + puff * 0.035 - sleek * 0.19, 1 - crouch * 0.07 + puff * 0.02 + sleek * 0.24, 1 + puff * 0.04 - sleek * 0.2);
    rump.visible = sleek > 0.05;
    rump.scale.set(0.6 + 0.2 * sleek, 0.6 + 0.75 * sleek, 0.6 + 0.2 * sleek); // drawn out towards the tail
    rump.position.set(0, 0.3 - sleek * 0.2, -0.12 + sleek * 0.03);
    rump.rotation.x = 0.22 - sleek * 0.12;
    head.rotation.set(nod - p * 0.92, yaw, tilt, 'XYZ');
    neck.position.set(0, 0.59 - crouch * 0.03 + puff * 0.008 + sleek * 0.085 - beat.heave * 0.02, 0.03);

    jaw.rotation.x = sing * 0.5;
    lids.forEach(({ up, down, lash, ring, shine }, side) => {
      const shut = Math.max(blink, side ? wink : wink * 0.16); // the other eye smiles along
      up.rotation.x = lerp(-1.2, 0.62, shut);
      down.rotation.x = lerp(1.25, 0.42, shut);
      shine.forEach((part) => (part.visible = shut < 0.45));
      lash.visible = shut > 0.3;
      ring.visible = shut < 0.8; // or it looks like an open eye from afar
    });
    flameMat.opacity = flame;
    corneaMat.opacity = cornea * (1 - blink);
    glintMat.opacity = 0.95 * clamp01(1 - blink * 2.4) * (1 - flame * 0.6);

    // In the air the feet are drawn up into the belly; for a landing they swing forward
    const air = clamp01(pitch * 1.25) * (1 - reach);
    legs.forEach((hip) => {
      const { side, toes } = hip.userData;
      hipDown.set(side * 0.13, HIP_AT + reach * 0.03, 0.05 + reach * 0.05);
      hipUp.set(side * 0.12, -0.02, 0.2).applyAxisAngle(xAxis, p).add(rig.position);
      hip.position.lerpVectors(hipDown, hipUp, air);
      hip.rotation.set(lerp(-reach * 0.75, p + 0.35, air), 0, 0);
      hip.scale.setScalar(lerp(1, 0.8, air));
      toes.forEach((toe, i) => {
        toe.rotation.x = air * 0.9 - reach * 0.35 * (i < 3 ? 1 : -1);
      });
    });
  };

  pose();

  const setTone = (v) => {
    tone.value = v;
    lidMat.color.setScalar(v); // the lids are plumage too
  };

  const setPixel = (v) => {
    pixel.value = v;
  };

  // Where an eye is in the world, for the close-up: 0 its right, 1 its left
  const eyeAt = (side, out) => {
    group.updateWorldMatrix(true, true);
    return eyes[side].getWorldPosition(out);
  };

  return { group, pose, setTone, setPixel, eyeAt };
}
