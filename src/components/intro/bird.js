import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { drawFlame } from './flame.js';

/*
 * The Pragnotsav bird: the guide of the intro and the resident of the home
 * page. Modelled from a pen drawing, keeping its features:
 *  - a wide dome head sitting on a round bowl body, with a dark collar line
 *  - big round eyes with a pale ring, a small two-part beak set low
 *  - dark striped wing hanging down the back, short striped tail
 *  - two long slanted marks on the chest, thin legs with spread toes
 *
 * The plumage is shell-rendered fuzz (one instanced draw per body part) and
 * the wings and tail are individually placed feathers that blend between a
 * folded and an open pose.
 *
 * Units: the bird stands about 1.2 units tall, feet at y = 0, facing +z.
 */

const rand = (a, b) => a + Math.random() * (b - a);
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (v) => Math.max(0, Math.min(1, v));

// Body pitch at which the open wings lie flat in the air.
const FLIGHT_PITCH = 1.12;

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

function bodyColour(p) {
  const n = noise3(p.x * 9, p.y * 9, p.z * 9) - 0.5;
  const n2 = noise3(p.x * 26, p.y * 26, p.z * 26) - 0.5;
  const brown = [0.17, 0.085, 0.042];
  let c = blend([0.9, 0.76, 0.55], [0.95, 0.87, 0.72], sstep(0.1, -0.25, p.y + n * 0.1));
  // Warm bib under the collar
  c = blend(c, [0.55, 0.25, 0.09], sstep(0.02, 0.26, p.y + n * 0.16) * 0.55);
  // Brown back wrapping round the sides
  c = blend(c, brown, sstep(0.02, -0.16, p.z + n * 0.16 - Math.abs(p.x) * 0.12));
  // The two long slanted chest marks from the drawing
  const slant = p.x - p.y * 0.2;
  const len = sstep(-0.24, -0.06, p.y + n2 * 0.12) * sstep(0.34, 0.24, p.y);
  const m1 = sstep(0.022, 0.008, Math.abs(slant + 0.115 + n2 * 0.02));
  const m2 = sstep(0.034, 0.012, Math.abs(slant - 0.085 + n2 * 0.026));
  c = blend(c, [0.13, 0.065, 0.032], Math.max(m1, m2) * len * sstep(0.12, 0.24, p.z) * 0.94);
  // Dark collar where the head sits
  return blend(c, [0.12, 0.06, 0.03], sstep(0.235, 0.285, p.y + n2 * 0.03) * 0.75);
}

function headColour(p) {
  const n = noise3(p.x * 10, p.y * 10, p.z * 10) - 0.5;
  let c = blend([0.95, 0.86, 0.69], [0.86, 0.6, 0.33], sstep(-0.02, 0.24, p.y + n * 0.12) * 0.55);
  // Blushed cheeks below the eyes
  const cheek = Math.hypot(Math.abs(p.x) - 0.2, p.y + 0.1, p.z - 0.24);
  c = blend(c, [0.86, 0.4, 0.18], sstep(0.13, 0.02, cheek) * 0.5);
  // Dark cap and nape with a touch of ANITS blue at the crown
  const cap = sstep(0.05, -0.12, p.z - Math.max(p.y, 0) * 0.42 + n * 0.14);
  return blend(c, blend([0.18, 0.09, 0.045], [0.045, 0.13, 0.36], sstep(0.02, 0.26, p.y + n * 0.1) * 0.75), cap);
}

/* Paint a colour function onto a cylinder map wrapped round the blob. */
function plumageMap(track, shape, colour) {
  const W = 256;
  const H = 144;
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
  const mat = track(new THREE.MeshLambertMaterial({ alphaToCoverage: true }));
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
        float fine = smoothstep(0.14, 0.4, uPixel / gl_FragCoord.w * uDensity.x);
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
// Feathers
// ---------------------------------------------------------------------------
function featherGeometry(track) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(0.1, 0.05, 0.17, 0.25, 0.17, 0.55);
  s.bezierCurveTo(0.17, 0.82, 0.09, 0.97, 0.01, 1);
  s.bezierCurveTo(-0.1, 0.95, -0.14, 0.78, -0.14, 0.5);
  s.bezierCurveTo(-0.14, 0.24, -0.07, 0.05, 0, 0);
  // Grid clipped by the outline gives enough vertices to bend the vane
  const pts = s.getPoints(10);
  const rows = 9;
  const pos = [];
  const uv = [];
  const idx = [];
  const widthAt = (y, side) => {
    let best = 0;
    for (let i = 0; i < pts.length - 1; i += 1) {
      const a = pts[i];
      const b = pts[i + 1];
      if ((a.y - y) * (b.y - y) <= 0 && a.y !== b.y) {
        const x = a.x + ((y - a.y) / (b.y - a.y)) * (b.x - a.x);
        if (side > 0 ? x > best : x < best) best = x;
      }
    }
    return best;
  };
  for (let r = 0; r <= rows; r += 1) {
    const y = r / rows;
    const yy = Math.min(0.998, Math.max(0.002, y));
    const l = widthAt(yy, -1);
    const rr = widthAt(yy, 1);
    [l, 0, rr].forEach((x) => {
      const bend = -0.1 * y * y - Math.abs(x) * 0.28;
      pos.push(x, y, bend);
      uv.push(x / 0.34 + 0.5, y);
    });
  }
  for (let r = 0; r < rows; r += 1) {
    const a = r * 3;
    idx.push(a, a + 1, a + 3, a + 1, a + 4, a + 3);
    idx.push(a + 1, a + 2, a + 4, a + 2, a + 5, a + 4);
  }
  const geo = track(new THREE.BufferGeometry());
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

function featherTexture(track) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 512;
  const g = c.getContext('2d');
  const base = g.createLinearGradient(0, 512, 0, 0);
  base.addColorStop(0, '#b98552');
  base.addColorStop(0.5, '#8a5a35');
  base.addColorStop(1, '#3d2617');
  g.fillStyle = base;
  g.fillRect(0, 0, 128, 512);
  // Outer vane carries the ANITS blue
  const blue = g.createLinearGradient(64, 0, 128, 0);
  blue.addColorStop(0, 'rgba(28, 74, 160, 0)');
  blue.addColorStop(0.55, 'rgba(38, 88, 176, 0.6)');
  blue.addColorStop(1, 'rgba(70, 132, 220, 0.85)');
  g.fillStyle = blue;
  g.fillRect(64, 0, 64, 512);
  // Barbs
  for (let y = -60; y < 560; y += 3) {
    g.strokeStyle = Math.random() < 0.5 ? 'rgba(255,225,190,0.13)' : 'rgba(0,0,0,0.2)';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(64, y);
    g.lineTo(0, y - 46);
    g.moveTo(64, y);
    g.lineTo(128, y - 46);
    g.stroke();
  }
  // Pale edge and dark stripe, like the hatched wing in the drawing
  g.fillStyle = 'rgba(12, 8, 8, 0.45)';
  g.fillRect(28, 0, 14, 512);
  const edge = g.createLinearGradient(0, 0, 22, 0);
  edge.addColorStop(0, 'rgba(240, 205, 160, 0.75)');
  edge.addColorStop(1, 'rgba(240, 205, 160, 0)');
  g.fillStyle = edge;
  g.fillRect(0, 0, 22, 512);
  // Shaft
  g.fillStyle = 'rgba(235, 205, 170, 0.8)';
  g.fillRect(62.5, 0, 3, 512);
  const tex = track(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

const basisQuat = (dir, normal) => {
  const y = dir.clone().normalize();
  const x = new THREE.Vector3().crossVectors(y, normal).normalize();
  const z = new THREE.Vector3().crossVectors(x, y).normalize();
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
};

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
  g.fillStyle = '#f2e6cf';
  g.fillRect(0, 0, S, S);
  // Iris
  const iris = g.createRadialGradient(h, h, 60, h, h, 186);
  iris.addColorStop(0, '#2a1206');
  iris.addColorStop(0.5, '#4a2a10');
  iris.addColorStop(0.82, '#8a5a22');
  iris.addColorStop(1, '#2b1408');
  g.fillStyle = iris;
  g.beginPath();
  g.arc(h, h, 186, 0, Math.PI * 2);
  g.fill();
  for (let i = 0; i < 420; i += 1) {
    const a = Math.random() * Math.PI * 2;
    const r0 = rand(118, 142);
    const r1 = rand(145, 182);
    g.strokeStyle = Math.random() < 0.55 ? `rgba(255, 190, 95, ${rand(0.08, 0.34)})` : `rgba(30, 10, 2, ${rand(0.12, 0.4)})`;
    g.lineWidth = rand(0.8, 2.4);
    g.beginPath();
    g.moveTo(h + Math.cos(a) * r0, h + Math.sin(a) * r0);
    g.lineTo(h + Math.cos(a + rand(-0.04, 0.04)) * r1, h + Math.sin(a + rand(-0.04, 0.04)) * r1);
    g.stroke();
  }
  // Pupil and dark limbal ring
  const pupil = g.createRadialGradient(h, h, 112, h, h, 132);
  pupil.addColorStop(0, 'rgba(4, 2, 3, 1)');
  pupil.addColorStop(1, 'rgba(4, 2, 3, 0)');
  g.fillStyle = pupil;
  g.beginPath();
  g.arc(h, h, 134, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = 'rgba(20, 8, 4, 0.9)';
  g.lineWidth = 13;
  g.beginPath();
  g.arc(h, h, 186, 0, Math.PI * 2);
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
  g.fillStyle = '#c9ab82';
  g.fillRect(0, 0, 512, 128);
  for (let y = 0; y < 132; y += 5) {
    for (let x = -4; x < 516; x += 7) {
      const v = rand(-14, 14);
      g.fillStyle = `rgb(${205 + v}, ${174 + v}, ${130 + v})`;
      g.beginPath();
      g.ellipse(x + (y % 2) * 3.5 + rand(-1, 1), y, 4.2, 4.6, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = 'rgba(90, 58, 30, 0.28)';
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
    v.x *= 0.365 * full * (y > 0 ? 1 - 0.09 * y : 1);
    v.z *= 0.355 * full * (y > 0 ? 1 - 0.1 * y : 1);
    v.y = y * (y > 0 ? 0.31 : 0.335);
  };
  const bodyGeo = blob(track, mobile ? 8 : 12, bodyShape);
  const body = furMesh(
    bodyGeo,
    furMaterial(track, { shells, length: 0.085, density: new THREE.Vector3(58, 24, 58), map: plumageMap(track, bodyShape, bodyColour), tile, span: new THREE.Vector2(0.31, 0.335), comb, tone, pixel }),
    shells
  );
  body.position.set(0, 0.45, 0);
  torso.add(body);

  const neck = new THREE.Group();
  neck.position.set(0, 0.68, 0.01);
  torso.add(neck);
  const head = new THREE.Group();
  neck.add(head);
  const headShape = (v) => {
    const y = v.y;
    // Flat-bottomed dome, as wide as the shoulders
    const ring = Math.sqrt(Math.max(1e-6, 1 - y * y));
    const jowl = y < 0 ? Math.pow(1 - (-y) ** 3, 0.5) / ring : 1;
    v.x *= 0.35 * jowl;
    v.z *= 0.33 * jowl;
    v.y = y * (y > 0 ? 0.32 : 0.19);
  };
  const headGeo = blob(track, mobile ? 8 : 12, headShape);
  const HEAD_Y = 0.17;
  const skull = furMesh(
    headGeo,
    furMaterial(track, { shells, length: 0.055, density: new THREE.Vector3(74, 34, 74), map: plumageMap(track, headShape, headColour), tile, span: new THREE.Vector2(0.32, 0.19), comb, tone, pixel }),
    shells
  );
  skull.position.y = HEAD_Y;
  head.add(skull);

  // --- Eyes --------------------------------------------------------------------
  const EYE_R = 0.088;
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
  const ringMat = track(new THREE.MeshLambertMaterial({ color: '#fbf1dd' }));
  const lidUp = track(new THREE.SphereGeometry(EYE_R * 1.045, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2));
  const lidDown = track(new THREE.SphereGeometry(EYE_R * 1.045, 32, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2));
  const ringGeo = track(new THREE.TorusGeometry(EYE_R * 1.0, EYE_R * 0.12, 12, 48));
  const discGeo = track(new THREE.CircleGeometry(EYE_R * 0.9, 40));
  const glintGeo = track(new THREE.PlaneGeometry(EYE_R * 0.46, EYE_R * 0.4));
  const flameGeo = track(new THREE.PlaneGeometry(EYE_R * 0.75, EYE_R));
  const lids = [];
  [-1, 1].forEach((side) => {
    const az = side * 0.62;
    const eye = new THREE.Group();
    const el = 0.13;
    eye.position.set(Math.sin(az) * 0.31, HEAD_Y + 0.065, Math.cos(az) * 0.305);
    eye.rotation.set(-el * 0.4, az * 0.86, 0, 'YXZ');
    eye.add(new THREE.Mesh(eyeGeo, eyeMat));
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.z = EYE_R * 0.18;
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
    glint.position.set(-EYE_R * 0.3, EYE_R * 0.34, EYE_R * 1.03);
    eye.add(glint);
    const up = new THREE.Mesh(lidUp, lidMat);
    const down = new THREE.Mesh(lidDown, lidMat);
    eye.add(up, down);
    lids.push([up, down]);
    head.add(eye);
  });

  // --- Beak --------------------------------------------------------------------
  {
    const beakMat = track(new THREE.MeshPhysicalMaterial({ color: '#d98324', roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.3 }));
    const lowMat = track(new THREE.MeshPhysicalMaterial({ color: '#b5641a', roughness: 0.5, clearcoat: 0.3 }));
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
    upper.scale.set(0.052, 0.13, 0.036);
    upper.rotation.x = Math.PI / 2;
    upper.position.set(0, HEAD_Y - 0.035, 0.375);
    const lower = new THREE.Mesh(cone, lowMat);
    lower.scale.set(0.042, 0.1, 0.024);
    lower.rotation.x = Math.PI / 2;
    lower.position.set(0, HEAD_Y - 0.068, 0.36);
    head.add(upper, lower);
  }

  // --- Feathers: wings, tail and crest -----------------------------------------
  const featherGeo = featherGeometry(track);
  const featherMat = track(
    new THREE.MeshLambertMaterial({ map: featherTexture(track), side: THREE.DoubleSide })
  );
  const back = new THREE.Vector3(0, -Math.sin(FLIGHT_PITCH), -Math.cos(FLIGHT_PITCH));
  const skyward = new THREE.Vector3(0, Math.cos(FLIGHT_PITCH), -Math.sin(FLIGHT_PITCH));
  const out = new THREE.Vector3(1, 0, 0);

  const wing = [];
  const addRow = (count, o) => {
    for (let i = 0; i < count; i += 1) {
      const s = i / (count - 1); // 0 at the shoulder, 1 at the wing tip
      const arm = o.arm * s;
      const theta = lerp(o.fan0, o.fan1, s ** 1.35);
      const dirOpen = back.clone().multiplyScalar(Math.cos(theta)).addScaledVector(out, Math.sin(theta));
      const posOpen = new THREE.Vector3()
        .addScaledVector(out, arm)
        .addScaledVector(back, -0.1 * Math.sin(s * Math.PI * 0.8) + o.setback)
        .addScaledVector(skyward, o.lift + 0.05 * Math.sin(s * Math.PI));
      const dirFold = new THREE.Vector3(-0.2 - 0.1 * s, -0.84 + 0.12 * s, -0.42 - 0.22 * s);
      const normalFold = new THREE.Vector3(1, 0.05, -0.5 - 0.1 * s);
      const posFold = new THREE.Vector3(0.1 + o.lift * 1.0 - 0.085 * s, 0.03 - 0.17 * s * o.drop, -0.02 - 0.2 * s);
      wing.push({
        s,
        qOpen: basisQuat(dirOpen, skyward),
        pOpen: posOpen,
        lOpen: lerp(o.len0, o.len1, Math.sin(s * Math.PI * 0.5)),
        qFold: basisQuat(dirFold, normalFold),
        pFold: posFold,
        lFold: lerp(o.fold0, o.fold1, s),
        w: o.width,
        tint: o.tint + rand(-0.06, 0.06),
      });
    }
  };
  addRow(17, { arm: 0.74, fan0: 0.05, fan1: 1.32, setback: 0.02, lift: 0, len0: 0.44, len1: 0.72, fold0: 0.44, fold1: 0.6, drop: 1, width: 0.46, tint: 0.95 });
  addRow(14, { arm: 0.7, fan0: 0.05, fan1: 1.2, setback: 0, lift: 0.014, len0: 0.27, len1: 0.38, fold0: 0.3, fold1: 0.32, drop: 0.9, width: 0.5, tint: 1.25 });
  addRow(12, { arm: 0.66, fan0: 0.05, fan1: 1.1, setback: -0.02, lift: 0.026, len0: 0.17, len1: 0.22, fold0: 0.2, fold1: 0.18, drop: 0.8, width: 0.6, tint: 1.6 });

  const TAIL = 7;
  const feathers = new THREE.InstancedMesh(featherGeo, featherMat, wing.length * 2 + TAIL);
  feathers.frustumCulled = false;
  feathers.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  {
    const c = new THREE.Color();
    for (let i = 0; i < feathers.count; i += 1) {
      const tint = i < wing.length * 2 ? wing[i % wing.length].tint : 0.85 + Math.random() * 0.2;
      feathers.setColorAt(i, c.setRGB(tint, tint, tint));
    }
  }
  torso.add(feathers);

  {
    // Tuft swept back from the crown, as in the drawing
    const crest = new THREE.InstancedMesh(featherGeo, featherMat, 5);
    const m = new THREE.Matrix4();
    for (let i = 0; i < 5; i += 1) {
      const k = i - 2;
      const q = basisQuat(new THREE.Vector3(k * 0.1, 0.42 - Math.abs(k) * 0.06, -0.9), new THREE.Vector3(k * 0.2, 1, 0.35));
      const l = 0.2 - Math.abs(k) * 0.022;
      m.compose(new THREE.Vector3(k * 0.022, HEAD_Y + 0.3 - Math.abs(k) * 0.008, -0.05), q, new THREE.Vector3(l * 0.5, l, l));
      crest.setMatrixAt(i, m);
      crest.setColorAt(i, new THREE.Color(1.1, 1.1, 1.2));
    }
    head.add(crest);
  }

  // --- Legs ----------------------------------------------------------------------
  const legs = new THREE.Group();
  group.add(legs);
  {
    const mat = track(new THREE.MeshLambertMaterial({ color: '#8a5230' }));
    const claw = track(new THREE.MeshLambertMaterial({ color: '#2b1c14' }));
    const shin = track(new THREE.CylinderGeometry(0.017, 0.021, 0.24, 8));
    const toe = track(new THREE.CapsuleGeometry(0.0155, 0.09, 4, 8));
    const nail = track(new THREE.ConeGeometry(0.012, 0.045, 7));
    [-1, 1].forEach((side) => {
      const leg = new THREE.Group();
      leg.position.set(side * 0.13, 0, 0.05);
      const s = new THREE.Mesh(shin, mat);
      s.position.y = 0.13;
      leg.add(s);
      [-0.55, 0, 0.55, Math.PI].forEach((yaw) => {
        const f = new THREE.Group();
        f.rotation.y = yaw + side * 0.12;
        const t = new THREE.Mesh(toe, mat);
        t.rotation.x = Math.PI / 2 - 0.16;
        t.position.set(0, 0.02, 0.06);
        const n = new THREE.Mesh(nail, claw);
        n.rotation.x = Math.PI / 2 + 0.7;
        n.position.set(0, 0.006, 0.132);
        f.add(t, n);
        leg.add(f);
      });
      legs.add(leg);
    });
  }

  // --- Posing --------------------------------------------------------------------
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const qFlap = new THREE.Quaternion();
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3();
  const shoulder = new THREE.Vector3(0.3, 0.63, 0.0);
  const forward = back.clone().negate();
  const tailDir = new THREE.Vector3();
  const tailUp = new THREE.Vector3();

  const mirror = (m) => {
    const e = m.elements;
    e[1] = -e[1];
    e[2] = -e[2];
    e[4] = -e[4];
    e[8] = -e[8];
    e[12] = -e[12];
    return m;
  };

  /*
   * open: 0 folded .. 1 spread. phase/amp: wing beat. pitch: 0 standing ..
   * 1 flying. blink: 0 open .. 1 shut. crouch: sinks onto the legs.
   */
  const pose = ({
    open = 0,
    phase = 0,
    amp = 0.7,
    pitch = 0,
    yaw = 0,
    nod = 0,
    tilt = 0,
    blink = 0,
    crouch = 0,
    puff = 0,
    fan = 0,
    flame = 0,
    cornea = 0.5,
  } = {}) => {
    const p = pitch * FLIGHT_PITCH;
    rig.rotation.x = p;
    rig.position.y = HIP - crouch * 0.1;
    body.scale.set(1 + puff * 0.035, 1 - crouch * 0.07 + puff * 0.02, 1 + puff * 0.04);
    neck.rotation.set(0, 0, 0);
    head.rotation.set(nod - p * 0.92, yaw, tilt, 'XYZ');
    neck.position.y = 0.68 - crouch * 0.03 + puff * 0.008;

    lids.forEach(([up, down]) => {
      up.rotation.x = lerp(-0.92, 0.62, blink);
      down.rotation.x = lerp(0.98, 0.42, blink);
    });
    flameMat.opacity = flame;
    corneaMat.opacity = cornea * (1 - blink);
    glintMat.opacity = 0.95 * clamp01(1 - blink * 2.4);

    legs.visible = pitch < 0.75;
    legs.rotation.x = pitch * 1.2;
    legs.position.y = pitch * 0.1;

    const o = clamp01(open);
    const n = wing.length;
    for (let i = 0; i < n; i += 1) {
      const f = wing[i];
      // Outer feathers unfold a little later than the shoulder
      const k = clamp01(o * 1.35 - f.s * 0.35);
      const kk = k * k * (3 - 2 * k);
      q.copy(f.qFold).slerp(f.qOpen, kk);
      pos.copy(f.pFold).lerp(f.pOpen, kk);
      const beat = kk * amp * (Math.sin(phase) + 0.42 * f.s * Math.sin(phase - 0.95)) + kk * 0.12;
      qFlap.setFromAxisAngle(forward, beat);
      pos.applyQuaternion(qFlap);
      q.premultiply(qFlap);
      const l = lerp(f.lFold, f.lOpen, kk);
      scl.set(l * f.w * lerp(0.92, 1.25, kk), l, l);
      m4.compose(pos.add(shoulder), q, scl);
      feathers.setMatrixAt(i, m4);
      feathers.setMatrixAt(i + n, mirror(m4));
    }
    for (let i = 0; i < TAIL; i += 1) {
      const a = (i - (TAIL - 1) / 2) / ((TAIL - 1) / 2);
      const spread = 0.1 + fan * 0.42;
      const droop = lerp(-0.72, -0.9, pitch);
      tailDir.set(a * spread, droop, -0.72 + Math.abs(a) * 0.05);
      tailUp.set(a * 0.12, 0.7, -0.7);
      q.copy(basisQuat(tailDir, tailUp));
      const l = 0.36 - Math.abs(a) * 0.05;
      scl.set(l * 0.5, l, l);
      pos.set(a * 0.045, 0.3 - Math.abs(a) * 0.006, -0.3 - Math.abs(a) * 0.004);
      m4.compose(pos, q, scl);
      feathers.setMatrixAt(n * 2 + i, m4);
    }
    feathers.instanceMatrix.needsUpdate = true;
  };

  pose();

  const setTone = (v) => {
    tone.value = v;
  };

  const setPixel = (v) => {
    pixel.value = v;
  };

  return { group, pose, setTone, setPixel };
}
