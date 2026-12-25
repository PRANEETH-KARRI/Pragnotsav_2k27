import * as THREE from 'three';
import { mark } from './finish.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { rand, canvasTexture, speckle, translucent, enamel } from './campusKit.js';
import { buildHanuman } from './hanuman.js';

/*
 * The outside main gate, rebuilt from the photographs taken on the road.
 * Left to right as you face it: the Hanuman statue under its tiled shelter, a
 * short cream wall, the small gate, the red pillars, the closed double gate, the
 * cream tower with the logo, the open double gate, the navy pillars, the second
 * small gate, the end post and the long name wall with bikes in front.
 *
 * Real metres inside the group: x = 0 is the middle of the tower, z = +2 the
 * face towards the road. The caller scales and places it.
 */

const CREAM = '#e6dfd0';
const RED = '#a65347';
const NAVY = '#3f618d';
const SKY = '#4d9fe4';
const STEEL = '#e9e6dc';
const GOLD = '#c99a35';
const ORANGE = '#ee7d24';
const INK = '#26262d';

// ---------------------------------------------------------------------------
// Surfaces
// ---------------------------------------------------------------------------

/* Scratched "bark" plaster: short trowel marks, light on one side. */
function makeRoughcast() {
  return canvasTexture(
    1024,
    1024,
    (g, w, h) => {
      g.fillStyle = '#ececec';
      g.fillRect(0, 0, w, h);
      speckle(g, w, h, 16000, ['rgba(0,0,0,0.05)', 'rgba(255,255,255,0.12)'], [1, 3]);
      g.lineCap = 'round';
      for (let i = 0; i < 5200; i += 1) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        const upright = Math.random() < 0.55;
        const len = rand(6, 30);
        const dx = upright ? rand(-3, 3) : len;
        const dy = upright ? len : rand(-3, 3);
        [[0, 'rgba(60,54,48,0.2)'], [-1.7, 'rgba(255,255,255,0.34)']].forEach(([off, colour]) => {
          g.strokeStyle = colour;
          g.lineWidth = rand(1, 2.2);
          g.beginPath();
          g.moveTo(x + off, y + off);
          g.lineTo(x + dx + off, y + dy + off);
          g.stroke();
        });
      }
      // Rain marks
      for (let i = 0; i < 26; i += 1) {
        const x = Math.random() * w;
        const run = g.createLinearGradient(0, 0, 0, h);
        run.addColorStop(0, 'rgba(92,80,62,0)');
        run.addColorStop(rand(0.3, 0.6), `rgba(92,80,62,${rand(0.03, 0.09)})`);
        run.addColorStop(1, 'rgba(92,80,62,0)');
        g.fillStyle = run;
        g.fillRect(x, 0, rand(5, 26), h);
      }
    },
    { repeat: [1, 1] }
  );
}

function makeWood() {
  return canvasTexture(
    512,
    256,
    (g, w, h) => {
      g.fillStyle = '#6a3a28';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 150; i += 1) {
        const y = Math.random() * h;
        const wave = rand(1, 7);
        g.strokeStyle = Math.random() < 0.6 ? `rgba(38,16,10,${rand(0.12, 0.42)})` : `rgba(176,112,74,${rand(0.08, 0.26)})`;
        g.lineWidth = rand(0.6, 2.6);
        g.beginPath();
        for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin((x / w) * Math.PI * 4 + i) * wave);
        g.stroke();
      }
    },
    { repeat: [1, 1] }
  );
}

/* Clay-red profiled roof sheet. */
export function makeRoofSheet() {
  return canvasTexture(
    256,
    256,
    (g, w, h) => {
      for (let x = 0; x < w; x += 1) {
        const k = 0.5 + 0.5 * Math.sin((x / w) * Math.PI * 16);
        g.fillStyle = `rgb(${132 + k * 60}, ${54 + k * 28}, ${38 + k * 18})`;
        g.fillRect(x, 0, 1, h);
      }
      for (let y = 0; y < h; y += 32) {
        g.fillStyle = 'rgba(50,14,8,0.42)';
        g.fillRect(0, y, w, 3);
        g.fillStyle = 'rgba(255,190,150,0.16)';
        g.fillRect(0, y + 3, w, 4);
      }
      speckle(g, w, h, 1500, ['rgba(0,0,0,0.12)', 'rgba(255,220,190,0.08)']);
    },
    { repeat: [1, 1] }
  );
}

/* One feathered palm leaf, stalk at the bottom. White, tinted per palm. */
function makeFrond() {
  return canvasTexture(256, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.lineCap = 'round';
    for (let i = 0; i < 64; i += 1) {
      const t = i / 63;
      const y = h - 34 - t * (h - 60);
      const reach = (w / 2 - 6) * Math.sin(Math.PI * Math.min(1, 0.2 + t * 0.8)) ** 0.6;
      [-1, 1].forEach((k) => {
        const l = rand(150, 246);
        g.strokeStyle = `rgb(${l}, ${l}, ${l * 0.86})`;
        g.lineWidth = rand(5, 7.4) * (1 - t * 0.35);
        g.beginPath();
        g.moveTo(w / 2, y);
        g.quadraticCurveTo(w / 2 + k * reach * 0.6, y - 16, w / 2 + k * reach * rand(0.86, 1), y - rand(18, 44) * (0.5 + t));
        g.stroke();
      });
    }
    g.strokeStyle = '#efe9c4';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(w / 2, h);
    g.lineTo(w / 2, 26);
    g.stroke();
  });
}

/* Damp marks that climb from the ground. */
function makeDamp() {
  return canvasTexture(512, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < 90; i += 1) {
      const x = Math.random() * w;
      const top = rand(0.2, 0.95) * h;
      const run = g.createLinearGradient(0, h, 0, h - top);
      run.addColorStop(0, `rgba(74,66,54,${rand(0.05, 0.16)})`);
      run.addColorStop(1, 'rgba(74,66,54,0)');
      g.fillStyle = run;
      g.fillRect(x, h - top, rand(8, 60), top);
    }
  });
}

/* The lotus of the college logo in one dark colour, without words. */
function drawLotus(g, logo, x, y, width) {
  const c = document.createElement('canvas');
  c.width = 1100;
  c.height = 760;
  const p = c.getContext('2d');
  const k = 1100 / logo.width;
  p.drawImage(logo, 0, 0, 1100, logo.height * k);
  // The ends of the motto reach up beside the lowest petals
  p.clearRect(0, 650, 96, 110);
  p.clearRect(1008, 650, 92, 110);
  p.globalCompositeOperation = 'source-in';
  p.fillStyle = INK;
  p.fillRect(0, 0, 1100, 760);
  // Twice, so the thin strokes stay solid when cut out
  for (let i = 0; i < 2; i += 1) g.drawImage(c, x - width / 2, y, width, (width * 760) / 1100);
}

/* The motto, set on the curve under the lotus. */
function drawMotto(g, x, y, width) {
  const u = width / 550; // in units of the logo drawing
  const words = 'PRAGNANAM BRAHMA';
  g.save();
  g.fillStyle = INK;
  g.font = `700 ${46 * u}px Georgia, "Times New Roman", serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const wide = [...words].map((ch) => g.measureText(ch).width + 7 * u);
  const total = wide.reduce((a, b) => a + b, 0);
  let run = -total / 2;
  [...words].forEach((ch, i) => {
    const a = ((run + wide[i] / 2) / total) * 1.86;
    run += wide[i];
    g.save();
    g.translate(x + Math.sin(a) * 331 * u, y + (147 + Math.cos(a) * 331) * u);
    g.rotate(-a);
    g.fillText(ch, 0, 0);
    g.restore();
  });
  g.restore();
}

/* Text of an exact width; size is the height of the capitals. */
function lettering(g, text, x, y, width, size, font, gap = 0) {
  g.save();
  g.font = font.replace('$', `${(size / 0.716).toFixed(1)}px`);
  if (gap && 'letterSpacing' in g) g.letterSpacing = `${(size * gap).toFixed(1)}px`;
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
  g.fillStyle = INK;
  g.translate(x, y);
  g.scale(width / g.measureText(text).width, 1);
  g.fillText(text, 0, 0);
  g.restore();
}
const WIDE = '900 $ "Arial Black", "Archivo Black", Arial, sans-serif';

// 2.8 x 2.8 m of the tower, from y = 3.6 up
function makeTowerSign(logo) {
  return canvasTexture(1024, 1024, (g, w) => {
    const m = w / 2.8;
    drawLotus(g, logo, w / 2, 0.2 * m, 1.6 * m);
    drawMotto(g, w / 2, 0.2 * m, 1.6 * m);
    lettering(g, 'ANITS', w / 2, 2.2 * m, 2.62 * m, 0.38 * m, WIDE, 0.22);
    lettering(g, 'Estd.2001', w / 2, 2.6 * m, 1.76 * m, 0.26 * m, WIDE, 0.04);
  });
}

// 9.6 x 2.4 m of the name wall
function makeWallSign(logo) {
  return canvasTexture(2048, 512, (g, w) => {
    const m = w / 9.6;
    lettering(g, 'ANITS', 2.05 * m, 1.14 * m, 3.2 * m, 0.54 * m, WIDE, 0.12);
    drawLotus(g, logo, 4.78 * m, 0.3 * m, 1.34 * m);
    lettering(g, 'అనిట్స్', 7.5 * m, 1.14 * m, 3.5 * m, 0.6 * m, '700 $ "Nirmala UI", "Noto Sans Telugu", "Telugu Sangam MN", Gautami, sans-serif');
    lettering(g, 'ANIL NEERUKONDA INSTITUTE OF TECHNOLOGY & SCIENCES', w / 2, 1.98 * m, 8.7 * m, 0.24 * m, '900 $ Arial, sans-serif', 0.14);
  });
}

// ---------------------------------------------------------------------------
// Collecting many painted pieces into one mesh
// ---------------------------------------------------------------------------
const UP = new THREE.Vector3(0, 1, 0);

export function collector() {
  const list = [];
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const v = new THREE.Vector3();
  const s = new THREE.Vector3();
  const c = new THREE.Color();
  let frame = null; // set to place a whole group of pieces
  let kit = null;
  const put = (geo, colour, x, y, z, { rot = null, scale = null, foot = 1, shade = null, shape = 'other' } = {}) => {
    q.setFromEuler(e.set(...(rot || [0, 0, 0]), 'YXZ'));
    m.compose(v.set(x, y, z), q, scale ? s.set(...scale) : s.set(1, 1, 1));
    geo.computeBoundingBox();
    const { min, max } = geo.boundingBox;
    const p = geo.attributes.position;
    const tint = new Float32Array(p.count * 3);
    c.set(colour);
    // shade(colour, point, normal, u, v) paints each point by hand, before it is placed
    const [n, uv] = [geo.attributes.normal, geo.attributes.uv];
    const base = shade && c.clone();
    for (let i = 0; i < p.count; i += 1) {
      if (shade) shade(c.copy(base), v.fromBufferAttribute(p, i), s.fromBufferAttribute(n, i), uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0);
      const k = foot + (1 - foot) * ((p.getY(i) - min.y) / (max.y - min.y || 1));
      tint[i * 3] = c.r * k;
      tint[i * 3 + 1] = c.g * k;
      tint[i * 3 + 2] = c.b * k;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(tint, 3));
    mark(geo, c.set(colour), shape, kit.gloss);
    geo.applyMatrix4(m);
    if (frame) geo.applyMatrix4(frame);
    list.push(geo);
    return geo;
  };
  const box = (w, h, d, x, y, z, colour, more) => put(new THREE.BoxGeometry(w, h, d), colour, x, y, z, { shape: 'box', ...more });
  const ball = (rx, ry, rz, x, y, z, colour, more = {}) => put(new THREE.SphereGeometry(1, more.seg || 16, more.rings || 12), colour, x, y, z, { shape: 'ball', ...more, scale: [rx, ry, rz] });
  // Square or round bar between two points
  const bar = (a, b, r, colour, { r2 = r, seg = 4 } = {}) => {
    const from = new THREE.Vector3(...a);
    const to = new THREE.Vector3(...b);
    const dir = to.clone().sub(from);
    const geo = new THREE.CylinderGeometry(r2, r, dir.length(), seg);
    if (seg === 4) geo.rotateY(Math.PI / 4);
    geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, dir.clone().normalize()));
    const mid = from.add(to).multiplyScalar(0.5);
    return put(geo, colour, mid.x, mid.y, mid.z, { shape: 'bar' });
  };
  const ring = (radius, tube, x, y, z, colour, more = {}) => put(new THREE.TorusGeometry(radius, tube, more.tube || 7, more.seg || 24), colour, x, y, z, { shape: 'ring', ...more });
  const lathe = (profile, x, y, z, colour, more = {}) => put(new THREE.LatheGeometry(profile.map(([a, b]) => new THREE.Vector2(a, b)), more.seg || 24), colour, x, y, z, more);
  kit = {
    gloss: false, // a vehicle: its colours are lacquer
    put,
    box,
    ball,
    bar,
    ring,
    lathe,
    within(matrix, fn) {
      const outer = frame;
      frame = outer ? outer.clone().multiply(matrix) : matrix;
      fn();
      frame = outer;
    },
    merge() {
      const out = mergeGeometries(list);
      list.forEach((geo) => geo.dispose());
      return out;
    },
  };
  return kit;
}

// ---------------------------------------------------------------------------
// Things that stand at the gate
// ---------------------------------------------------------------------------

/* A parked motorcycle, front towards -z. White parts take the paint colour. */
export function makeBike() {
  const p = collector();
  p.gloss = true;
  const K = '#17181b';
  const S = '#9aa0a6';
  [-0.66, 0.66].forEach((z) => {
    p.ring(0.27, 0.06, 0, 0.32, z, K, { rot: [0, Math.PI / 2, 0], tube: 8, seg: 22 });
    p.ring(0.19, 0.015, 0, 0.32, z, S, { rot: [0, Math.PI / 2, 0], tube: 5, seg: 18 });
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2;
      p.bar([0, 0.32, z], [0, 0.32 + Math.cos(a) * 0.24, z + Math.sin(a) * 0.24], 0.015, S);
    }
  });
  p.box(0.24, 0.3, 0.4, 0, 0.42, -0.04, '#3a3c40'); // engine
  p.box(0.27, 0.05, 0.3, 0, 0.5, -0.06, '#74787e');
  p.ball(0.15, 0.13, 0.29, 0, 0.83, -0.18, '#ffffff'); // tank
  p.box(0.2, 0.12, 0.3, 0, 0.66, 0.12, '#ffffff');
  p.ball(0.13, 0.055, 0.36, 0, 0.84, 0.3, K); // seat
  p.box(0.15, 0.1, 0.34, 0, 0.78, 0.55, '#ffffff', { rot: [0.2, 0, 0] });
  p.box(0.12, 0.07, 0.03, 0, 0.8, 0.74, '#c41f1f');
  p.box(0.15, 0.2, 0.02, 0, 0.56, 0.86, '#24262a', { rot: [0.35, 0, 0] });
  p.box(0.12, 0.02, 0.4, 0, 0.62, 0.68, K, { rot: [0.25, 0, 0] });
  [-1, 1].forEach((k) => {
    p.bar([k * 0.08, 0.32, -0.66], [k * 0.08, 0.98, -0.42], 0.024, S, { seg: 6 });
    p.bar([k * 0.1, 0.32, 0.66], [k * 0.1, 0.72, 0.42], 0.022, K, { seg: 6 });
    p.bar([0, 1.0, -0.42], [k * 0.34, 1.06, -0.3], 0.017, K, { seg: 6 });
    p.bar([k * 0.27, 1.05, -0.34], [k * 0.34, 1.24, -0.38], 0.009, K);
    p.ball(0.062, 0.042, 0.015, k * 0.36, 1.27, -0.38, '#31353b', { seg: 8, rings: 6 });
  });
  p.box(0.13, 0.03, 0.42, 0, 0.64, -0.64, '#ffffff', { rot: [0.12, 0, 0] });
  p.ball(0.1, 0.1, 0.09, 0, 0.92, -0.5, K);
  p.ball(0.078, 0.078, 0.03, 0, 0.92, -0.58, '#dfe6ea', { seg: 10, rings: 8 });
  p.bar([0.16, 0.3, -0.1], [0.17, 0.36, 0.78], 0.045, '#5d6167', { r2: 0.055, seg: 8 });
  p.bar([-0.06, 0.34, 0.1], [-0.3, 0.02, 0.16], 0.014, K);
  return p.merge();
}

export function makeScooter() {
  const p = collector();
  p.gloss = true;
  const K = '#17181b';
  [-0.6, 0.55].forEach((z) => {
    p.ring(0.17, 0.065, 0, 0.23, z, K, { rot: [0, Math.PI / 2, 0], tube: 8, seg: 20 });
    p.ball(0.03, 0.12, 0.12, 0, 0.23, z, '#8d9298', { seg: 10, rings: 8 });
  });
  p.ball(0.19, 0.24, 0.46, 0, 0.55, 0.4, '#ffffff');
  p.box(0.34, 0.06, 0.5, 0, 0.29, -0.12, '#2b2d31');
  p.box(0.36, 0.56, 0.06, 0, 0.62, -0.42, '#ffffff', { rot: [-0.24, 0, 0] });
  p.ball(0.13, 0.12, 0.2, 0, 0.44, -0.6, '#ffffff');
  p.ball(0.16, 0.12, 0.12, 0, 0.98, -0.4, '#ffffff');
  p.ball(0.07, 0.06, 0.03, 0, 0.98, -0.51, '#e3e9ec', { seg: 10, rings: 8 });
  p.ball(0.15, 0.06, 0.4, 0, 0.8, 0.34, K);
  p.box(0.2, 0.07, 0.03, 0, 0.62, 0.85, '#c41f1f');
  p.box(0.16, 0.16, 0.02, 0, 0.42, 0.84, '#24262a');
  [-1, 1].forEach((k) => {
    p.bar([0, 1.0, -0.38], [k * 0.32, 1.02, -0.3], 0.017, K, { seg: 6 });
    p.bar([k * 0.24, 1.02, -0.33], [k * 0.31, 1.22, -0.36], 0.009, K);
    p.ball(0.06, 0.045, 0.015, k * 0.33, 1.25, -0.36, '#31353b', { seg: 8, rings: 6 });
  });
  return p.merge();
}

/* Yellow and black passenger auto, front towards -x. */
export function buildAuto(p) {
  p.gloss = true;
  const Y = '#eba915';
  const K = '#1b1b1f';
  p.box(1.75, 0.5, 1.4, 0.75, 0.68, 0, Y, { foot: 0.8 });
  p.box(1.0, 0.1, 1.3, -0.5, 0.42, 0, '#33302c');
  p.ball(0.5, 0.52, 0.56, -1.1, 0.72, 0, Y);
  p.box(0.06, 0.62, 1.1, -1.1, 1.32, 0, '#4b5963', { rot: [0, 0, -0.22] });
  p.box(1.7, 0.05, 1.42, 0.75, 0.95, 0, '#c22a22');
  // Hood
  p.box(2.7, 0.1, 1.42, 0.2, 1.8, 0, K);
  p.put(new THREE.CylinderGeometry(0.71, 0.71, 2.7, 14, 1, false, 0, Math.PI), K, 0.2, 1.8, 0, { rot: [Math.PI / 2, 0, Math.PI / 2], scale: [1, 1, 0.24] });
  p.box(0.9, 0.86, 1.42, 1.18, 1.36, 0, K);
  p.box(0.05, 0.4, 0.9, 1.65, 1.45, 0, '#5b666f');
  [-1, 1].forEach((k) => {
    p.bar([-0.95, 0.95, k * 0.62], [-1.0, 1.8, k * 0.62], 0.03, K);
    p.bar([0.05, 0.9, k * 0.68], [0.05, 1.8, k * 0.68], 0.03, K);
    p.ring(0.2, 0.075, 1.05, 0.27, k * 0.62, K, { tube: 8, seg: 20 });
    p.ball(0.13, 0.13, 0.05, 1.05, 0.27, k * 0.64, '#8d9298', { seg: 10, rings: 8 });
    p.box(0.03, 0.12, 0.2, 1.64, 0.62, k * 0.55, '#c41f1f');
    p.ball(0.03, 0.09, 0.09, -1.55, 0.82, k * 0.24, '#f3ead0', { seg: 10, rings: 8 });
  });
  p.ring(0.2, 0.07, -1.3, 0.27, 0, K, { tube: 8, seg: 20 });
  p.box(0.5, 0.12, 1.2, 0.25, 0.88, 0, '#2c2a2c');
  p.box(0.12, 0.5, 1.2, 0.62, 1.15, 0, '#2c2a2c');
  p.box(0.4, 0.4, 0.5, -0.55, 0.65, 0, '#2c2a2c');
  p.gloss = false;
}

// ---------------------------------------------------------------------------
// The gate
// ---------------------------------------------------------------------------
export function buildMainGate({ std, track, logo, mobile, lit, wallTo = 240, wallFrom = [-124, -30.2], hanuman = true }) {
  const group = new THREE.Group();
  const add = (geo, mat, { cast = true, receive = true } = {}) => {
    const mesh = new THREE.Mesh(track(geo), mat);
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    group.add(mesh);
    return mesh;
  };
  const wall = collector(); // rough plaster
  const ceiling = collector(); // the same, always in the shade of the canopy
  const paint = collector(); // smooth painted things
  const wood = collector();
  const roof = collector();
  const statue = collector();

  // Plaster box with the texture at its true size on every face
  const slab = (x0, x1, y0, y1, z0, z1, colour = CREAM, { to = wall, ...more } = {}) => {
    const w = x1 - x0;
    const h = y1 - y0;
    const d = z1 - z0;
    const geo = new THREE.BoxGeometry(w, h, d);
    const uv = geo.attributes.uv;
    const sizes = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    const [ou, ov] = [Math.random(), Math.random()];
    for (let i = 0; i < uv.count; i += 1) {
      const [a, b] = sizes[Math.floor(i / 4)];
      uv.setXY(i, ou + (uv.getX(i) * a) / 2.6, ov + (uv.getY(i) * b) / 2.6);
    }
    return to.put(geo, colour, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, { foot: h > 2 ? 0.87 : 1, ...more });
  };

  // --- Tower: guard room below, an open loft above, the sign wall in front -----
  const T = 1.87;
  slab(-T, T, 0, 3.75, -2, 2);
  slab(-T, T, 3.75, 7.75, 1.25, 2);
  slab(-T, T, 3.75, 7.0, -2, -1.35);
  slab(-0.12, 0.12, 3.75, 6.9, -1.35, 1.25, '#cfc6b4');
  // --- Canopy: thin edge beams with a recessed ceiling ------------------------
  const L = -9.8;
  const R = 9.75;
  slab(L, R, 6.86, 7.02, -1.98, 1.98, '#b9ad98', { to: ceiling });
  slab(L, R, 7.0, 7.05, -1.99, 1.99);
  slab(L, -T, 6.4, 7.04, 1.72, 2);
  slab(T, R, 6.4, 7.04, 1.72, 2);
  slab(L, R, 6.4, 7.04, -2, -1.72, '#c6bba6', { to: ceiling });
  [[L, L + 0.28], [-8.05, -7.77], [-T - 0.2, -T], [T, T + 0.2], [6.75, 7.03], [R - 0.28, R]].forEach(([a, b]) => slab(a, b, 6.42, 6.9, -1.72, 1.72, '#bfb39e', { to: ceiling }));
  // --- Red pillars, front and back, tied with a panel and a cross-piece --------
  slab(-8.5, -7.35, 0, 6.42, 1.05, 1.96, RED);
  slab(-8.5, -7.35, 0, 6.42, -1.96, -1.05, RED);
  slab(-8.5, -7.35, 2.95, 3.55, -1.05, 1.05, RED);
  slab(-8.1, -7.85, 0, 6.42, -1.05, 1.05, '#7a2723');
  // --- Navy pillars: an open H ---------------------------------------------------
  slab(6.3, 7.45, 0, 6.42, 1.05, 1.96, NAVY);
  slab(6.3, 7.45, 0, 6.42, -1.96, -1.05, NAVY);
  slab(6.5, 7.25, 3.0, 3.55, -1.05, 1.05, NAVY);
  // --- End posts, with the low wall between them -----------------------------------
  slab(9.1, R, 0, 6.42, 1.35, 1.98);
  slab(9.1, R, 0, 6.42, -1.98, -1.35);
  slab(9.25, 9.6, 0, 3.2, -1.35, 1.35);
  // --- Cream wall by the shelter ------------------------------------------------------
  slab(-11.3, -10.6, 0, 3.3, -2.6, 1.9);

  // --- Name wall ---------------------------------------------------------------------
  const N0 = R;
  const N1 = 20.35;
  slab(N0, N1, 0, 3.4, 1.55, 1.95, '#ebe5d8');
  {
    const [a, b, y0, y1, t] = [N0 + 0.34, N1 - 0.28, 0.42, 3.08, 0.035];
    const z = 1.96;
    paint.box(b - a, t * 2, 0.02, (a + b) / 2, y0, z, INK);
    paint.box(b - a, t * 2, 0.02, (a + b) / 2, y1, z, INK);
    paint.box(t * 2, y1 - y0, 0.02, a, (y0 + y1) / 2, z, INK);
    paint.box(t * 2, y1 - y0, 0.02, b, (y0 + y1) / 2, z, INK);
  }
  // Compound wall beyond it: white panels between navy and red posts in pairs
  {
    slab(N1, wallTo, 0, 2.15, 1.2, 1.42, '#e9e4d9');
    let i = 0;
    for (let x = N1 + 0.45; x < wallTo; x += i % 2 ? 0.75 : 4.1) {
      const colour = i % 2 ? '#a33a30' : NAVY;
      slab(x - 0.26, x + 0.26, 0, 2.5, 1.05, 1.57, colour);
      if (x < 90) {
        paint.box(0.66, 0.1, 0.66, x, 2.55, 1.31, colour);
        const cap = new THREE.ConeGeometry(0.44, 0.24, 4);
        cap.rotateY(Math.PI / 4);
        paint.put(cap, colour, x, 2.72, 1.31);
      }
      i += 1;
    }
    slab(wallFrom[0], wallFrom[1], 0, 2.1, 1.2, 1.45, '#ddd2bd');
  }

  // --- Raised letters: a few cut-outs, one behind the other, read as solid ------
  const raised = (map, w, h, x, y, z) => {
    const layers = 5;
    const inst = new THREE.InstancedMesh(track(new THREE.PlaneGeometry(w, h)), std({ map: track(map), alphaTest: 0.45 }), layers);
    const m = new THREE.Matrix4();
    const c = new THREE.Color();
    for (let i = 0; i < layers; i += 1) {
      inst.setMatrixAt(i, m.makeTranslation(x, y, z + 0.012 + i * 0.009));
      inst.setColorAt(i, c.setScalar(i === layers - 1 ? 1 : 0.55));
    }
    inst.castShadow = true;
    group.add(inst);
  };
  raised(makeTowerSign(logo), 2.8, 2.8, 0, 5.0, 2);
  raised(makeWallSign(logo), 9.6, 2.4, (N0 + N1) / 2 + 0.03, 1.86, 1.95);

  // --- Guard room windows, conduit and cameras -----------------------------------
  const glass = collector();
  const pane = (matrix) => {
    const build = (fn) => [paint, glass].forEach((c) => c.within(matrix, () => fn(c)));
    build((c) => {
      if (c === glass) {
        c.box(1.72, 1.06, 0.02, 0, 0, 0.012, '#7c857c');
        return;
      }
      const F = '#f4f3ee';
      c.box(1.9, 0.08, 0.09, 0, 0.58, 0.03, F);
      c.box(1.96, 0.09, 0.14, 0, -0.58, 0.05, F);
      [-0.91, 0.91].forEach((x) => c.box(0.08, 1.2, 0.09, x, 0, 0.03, F));
      c.box(0.09, 1.1, 0.07, 0.02, 0, 0.04, F);
      c.box(0.05, 1.1, 0.06, -0.8, 0, 0.035, F);
      c.box(0.05, 1.1, 0.06, 0.8, 0, 0.035, F);
    });
  };
  const place = (x, y, z, turn = 0) => new THREE.Matrix4().makeRotationY(turn).setPosition(x, y, z);
  pane(place(0.05, 2.25, 2));
  pane(place(-T, 2.25, -0.4, -Math.PI / 2));
  pane(place(T, 2.25, -0.4, Math.PI / 2));
  paint.box(3.62, 0.035, 0.035, 0, 3.66, 2.02, '#f1efe8');
  paint.box(0.03, 0.42, 0.03, 0.02, 3.45, 2.02, '#f1efe8');
  paint.ball(0.045, 0.045, 0.04, 0.02, 3.22, 2.03, '#d9d6cc', { seg: 8, rings: 6 });
  [-1, 1].forEach((k) => {
    paint.box(0.12, 0.12, 0.08, k * 1.76, 3.67, 2.05, '#f4f3ee');
    paint.bar([k * 1.76, 3.66, 2.1], [k * 1.98, 3.6, 2.3], 0.055, '#f4f3ee', { seg: 10 });
    paint.ball(0.05, 0.05, 0.03, k * 1.99, 3.6, 2.31, '#17181b', { seg: 8, rings: 6 });
  });
  // Pole with the dome camera on the canopy
  paint.bar([-7.7, 7.0, 0.9], [-7.62, 8.75, 0.9], 0.06, '#3b3234', { seg: 10 });
  paint.bar([-7.62, 8.75, 0.9], [-7.62, 8.95, 0.9], 0.13, '#eceae4', { r2: 0.09, seg: 12 });
  paint.ball(0.09, 0.09, 0.09, -7.62, 9.0, 0.9, '#eceae4', { seg: 10, rings: 8 });

  // Lamps in the ceiling: lit in the evening
  const bulbs = collector();
  [-9.0, -6.0, -3.6, 3.1, 5.3, 8.2].forEach((x) => bulbs.bar([x, 6.62, 0.2], [x, 6.86, 0.2], 0.075, '#fff4df', { seg: 12 }));

  // --- Blue gates: tube frame, bars in the middle, wood boards above and below ----
  const leaf = (w, x, z, turn, { back = false } = {}) => {
    const s = back ? -1 : 1; // which way it reaches from the hinge
    const at = place(x, 0, z, turn);
    paint.within(at, () => {
      const f = 0.075;
      const mid = (s * w) / 2;
      [0.13, 0.52, 1.5, 1.98].forEach((y) => paint.box(w, f, 0.06, mid, y, 0, SKY));
      [f / 2, w - f / 2].forEach((a) => paint.box(f, 1.92, 0.065, s * a, 1.055, 0, SKY));
      const n = Math.round(w / 0.19);
      for (let i = 1; i < n; i += 1) paint.box(0.042, 0.95, 0.03, (s * w * i) / n, 1.01, 0, SKY);
      [0.4, 1.7].forEach((y) => paint.bar([-s * 0.03, y - 0.09, 0], [-s * 0.03, y + 0.09, 0], 0.045, '#3580c6', { seg: 8 }));
      paint.box(0.3, 0.05, 0.05, s * (w - 0.18), 1.0, 0.06, '#3580c6');
      paint.box(0.09, 0.16, 0.06, s * (w - 0.1), 0.96, 0.06, '#3580c6');
    });
    wood.within(at, () => {
      wood.box(w - 0.1, 0.42, 0.028, (s * w) / 2, 1.74, 0, '#ffffff');
      wood.box(w - 0.1, 0.33, 0.028, (s * w) / 2, 0.325, 0, '#ffffff');
    });
  };
  leaf(2.0, -8.55, 1.6, 0, { back: true }); // people
  leaf(2.68, -7.3, 1.75, 0); // closed pair
  leaf(2.68, -T - 0.06, 1.75, 0, { back: true });
  leaf(2.15, T + 0.07, 1.62, 0.62); // open pair, swung in
  leaf(2.05, 6.24, 1.7, -0.98, { back: true });
  leaf(1.5, 9.04, 1.5, 0, { back: true });

  // --- Shelter over the statue -----------------------------------------------------
  {
    const [x0, x1, z0, z1] = [-17.0, -10.75, -2.7, 2.35];
    const cx = (x0 + x1) / 2;
    const [ey, ry] = [4.25, 5.75];
    const half = (x1 - x0) / 2;
    const slope = Math.atan2(ry - ey, half);
    const run = Math.hypot(ry - ey, half);
    [-1, 1].forEach((k) => {
      const geo = new THREE.BoxGeometry(run + 0.3, 0.05, z1 - z0 + 0.5);
      const uv = geo.attributes.uv;
      for (let i = 8; i < 16; i += 1) uv.setXY(i, uv.getY(i) * 3, uv.getX(i) * 2.4); // ribs run down the slope
      roof.put(geo, '#ffffff', cx + (k * half) / 2 + k * 0.08, (ey + ry) / 2 + 0.06, (z0 + z1) / 2, { rot: [0, 0, -k * slope] });
      // Purlins
      for (let i = 0; i <= 3; i += 1) {
        const t = i / 3;
        paint.bar([cx + k * half * t, ry - (ry - ey) * t - 0.03, z0], [cx + k * half * t, ry - (ry - ey) * t - 0.03, z1], 0.035, '#cfc9ba');
      }
      [z0, z1, (z0 + z1) / 2].forEach((z) => {
        paint.bar([cx, ry, z], [cx + k * half, ey, z], 0.045, STEEL);
        [0.33, 0.66].forEach((t) => paint.bar([cx + k * half * t, ey, z], [cx + k * half * t, ry - (ry - ey) * t, z], 0.032, STEEL));
        paint.bar([cx, ey, z], [cx + k * half * 0.33, ry - (ry - ey) * 0.33, z], 0.03, STEEL);
        paint.bar([cx + k * half * 0.33, ey, z], [cx + k * half * 0.66, ry - (ry - ey) * 0.66, z], 0.03, STEEL);
      });
    });
    [z0, z1, (z0 + z1) / 2].forEach((z) => {
      paint.bar([x0, ey, z], [x1, ey, z], 0.045, STEEL);
      paint.bar([cx, ey, z], [cx, ry, z], 0.035, STEEL);
    });
    [[x0 + 0.1, 0], [x1 - 0.2, 3.3]].forEach(([x, from]) => [z0 + 0.3, z1 - 0.6].forEach((z) => paint.bar([x, from, z], [x, ey, z], 0.05, STEEL)));

    // Plinth and statue
    slab(-15.6, -12.1, 0, 0.35, -1.9, 1.35, '#74402f');
    slab(-15.3, -12.4, 0.35, 0.82, -1.6, 1.05, '#6a3426');
    if (hanuman) statue.within(place(-13.8, 0.82, -0.1), () => buildHanuman(statue, { mobile }));

    // Low blue fence with yellow flowers
    const [f0, f1, fz] = [-17.0, -11.34, 1.85];
    [0.16, 0.62, 0.98, 1.16].forEach((y) => paint.box(f1 - f0, 0.035, 0.035, (f0 + f1) / 2, y, fz, SKY));
    const n = 40;
    for (let i = 0; i <= n; i += 1) {
      const x = f0 + ((f1 - f0) * i) / n;
      const post = i % 10 === 0;
      paint.box(post ? 0.06 : 0.022, post ? 1.24 : 1.0, post ? 0.06 : 0.022, x, post ? 0.62 : 0.66, fz, SKY);
      if (i % 2) paint.ball(0.045, 0.045, 0.022, x, i % 4 === 1 ? 0.8 : 0.4, fz + 0.03, '#f0bf1d', { seg: 7, rings: 5 });
      if (i % 4 === 2) paint.ring(0.12, 0.012, x, 0.8, fz + 0.01, SKY, { tube: 4, seg: 14 });
    }

    // Old low building on the hospital side
    slab(-19.4, -17.15, 0, 2.7, -4.2, 0.9, '#d8c3a8');
    slab(-19.6, -16.95, 2.7, 2.86, -4.4, 1.15, '#b59b7f');
    slab(-17.15, -11.3, 0, 1.7, -3.3, -3.05, '#8d8474');
  }

  // Guard's table, stools
  paint.box(0.95, 0.05, 0.6, 6.1, 0.8, -3.1, '#5a4636');
  [[-0.42, -0.25], [0.42, -0.25], [-0.42, 0.25], [0.42, 0.25]].forEach(([x, z]) => paint.box(0.035, 0.8, 0.035, 6.1 + x, 0.4, -3.1 + z, '#1f1f22'));
  const stool = (x, z, colour, h = 0.46) => {
    paint.box(0.36, 0.04, 0.36, x, h, z, colour);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => paint.bar([x + a * 0.19, 0, z + b * 0.19], [x + a * 0.14, h, z + b * 0.14], 0.03, colour));
    paint.box(0.32, 0.03, 0.32, x, h * 0.45, z, colour);
  };
  stool(5.75, -1.9, '#7d4549');
  stool(5.3, -2.7, '#7d4549');
  stool(7.95, 2.45, '#2a2d31', 0.62);

  // --- The dark skirt of asphalt round the tower; no painted lines on the road (the user's wish) ---
  paint.box(4.7, 0.012, 0.75, -0.05, 0.154, 2.34, '#2e2c2b');

  // --- Concrete pole, its fittings and the wires over the road side ----------------------
  const wires = [];
  {
    const pole = (x, z) => {
      paint.bar([x, 0, z], [x, 9.6, z], 0.17, '#a9a294', { r2: 0.11, seg: 10 });
      [[9.0, 0.75], [8.3, 0.6], [6.9, 0.8]].forEach(([y, reach]) => {
        paint.box(0.09, 0.09, reach * 2, x, y, z, '#5b3f33');
        [-1, 1].forEach((k) => paint.bar([x, y + 0.05, z + k * reach * 0.92], [x, y + 0.24, z + k * reach * 0.92], 0.045, '#4b2d25', { seg: 8 }));
      });
      paint.bar([x, 9.6, z], [x, 9.85, z], 0.05, '#4b2d25', { seg: 8 });
    };
    const xs = [-52, -21.5, 22.6, 58, 94];
    const z = 3.1;
    xs.forEach((x) => pole(x, z));
    paint.ring(0.2, 0.03, 22.6, 4.3, z + 0.2, '#1c1c1f', { tube: 5, seg: 16 });
    paint.box(0.32, 0.55, 0.22, 22.6, 4.8, z + 0.22, '#33353a');
    const spots = [[9.85, 0], [9.24, -0.69], [9.24, 0.69], [8.54, -0.55], [8.54, 0.55], [7.14, 0.74], [6.0, 0.15]];
    for (let i = 1; i < xs.length; i += 1) {
      spots.forEach(([y, dz], k) => {
        const sag = 0.5 + k * 0.12;
        let last = null;
        for (let s = 0; s <= 14; s += 1) {
          const t = s / 14;
          const at = [xs[i - 1] + (xs[i] - xs[i - 1]) * t, y - sag * 4 * t * (1 - t), z + dz];
          if (last) wires.push(...last, ...at);
          last = at;
        }
      });
    }
    const geo = track(new THREE.BufferGeometry());
    geo.setAttribute('position', new THREE.Float32BufferAttribute(wires, 3));
    group.add(new THREE.LineSegments(geo, track(new THREE.LineBasicMaterial({ color: '#3a3b40', transparent: true, opacity: 0.7 }))));
  }

  // --- Fruit stalls under umbrellas, past the name wall ------------------------------------
  const umbrella = (x, z, r, h, colours) => {
    paint.bar([x, 0, z], [x, h + 0.3, z], 0.03, '#8b8f94', { seg: 6 });
    for (let i = 0; i < 8; i += 1) {
      const geo = new THREE.CylinderGeometry(0.03, r, r * 0.36, 2, 1, true, (i / 8) * Math.PI * 2, Math.PI / 4);
      paint.put(geo, colours[i % colours.length], x, h, z);
    }
  };
  umbrella(27.5, 4.2, 1.5, 2.3, ['#d9b78c', '#cfa67a']);
  umbrella(29.8, 5.0, 1.25, 2.1, ['#c9533c', '#e7d9b8', '#3f8f6b', '#e09a3a']);
  [[27.6, 3.9, '#c8402c'], [30, 4.6, '#d98a24']].forEach(([x, z, colour]) => {
    paint.box(1.7, 0.4, 0.9, x, 0.8, z, colour);
    paint.box(1.8, 0.05, 1.0, x, 1.02, z, '#8a6a47');
    for (let i = 0; i < 14; i += 1) paint.ball(0.09, 0.09, 0.09, x + rand(-0.75, 0.75), 1.12, z + rand(-0.35, 0.35), ['#e8892b', '#d9b43a', '#6f9c3a', '#c23b2c'][i % 4], { seg: 7, rings: 6 });
    [-0.7, 0.7].forEach((k) => paint.ring(0.24, 0.04, x + k, 0.3, z + 0.48, '#1b1b1f', { tube: 5, seg: 14 }));
  });

  paint.within(place(-15.6, 0.13, 5.9, 0.16), () => buildAuto(paint));

  // --- Put the pieces together ---------------------------------------------------------------
  const rough = std({ map: track(makeRoughcast()), vertexColors: true });
  add(wall.merge(), rough);
  add(ceiling.merge(), rough, { receive: false });
  // It stands in the shade of its roof, so more of the light from around reaches it
  if (hanuman) add(statue.merge(), enamel(std({ vertexColors: true, side: THREE.DoubleSide }), { fill: 0.75 }));
  // Umbrellas are seen from below as well
  add(paint.merge(), std({ vertexColors: true, side: THREE.DoubleSide }));
  add(wood.merge(), std({ map: track(makeWood()), vertexColors: true }));
  add(roof.merge(), std({ map: track(makeRoofSheet()), vertexColors: true }));
  const glow = std({ vertexColors: true, emissive: '#c9803c' });
  add(glass.merge(), glow, { cast: false });
  const lamp = std({ vertexColors: true, emissive: '#ffc27a' });
  add(bulbs.merge(), lamp, { cast: false });
  lit.push(glow, lamp);

  const damp = std({ map: track(makeDamp()), transparent: true, depthWrite: false });
  [[3.74, 0, 2.006], [10.6, (N0 + N1) / 2, 1.956]].forEach(([w, x, z]) => {
    const m = add(new THREE.PlaneGeometry(w, 1.5), damp, { cast: false });
    m.position.set(x, 0.75, z);
  });

  // --- Bikes in front of the name wall -----------------------------------------------------------
  {
    const bikes = [
      [10.9, 3.15, 0.3, '#2a2b30'], [13.3, 3.2, 0.12, '#26272c'], [15.6, 3.15, 0.34, '#d9dcde'], [18.0, 3.1, 0.42, '#7d1d1f'], [19.1, 3.05, 0.46, '#23407a'],
      [23.8, 3.3, 0.7, '#25262b'], [24.8, 3.5, 0.74, '#8c1f22'], [-12.4, 3.0, 1.35, '#4a56a0'], [-9.7, 3.15, 0.5, '#24252a'],
    ];
    const scooters = [[12.1, 3.1, 0.2, '#31406b'], [14.5, 3.1, 0.1, '#c9cdd1'], [16.8, 3.05, 0.3, '#7fb3a6'], [26.0, 3.6, 0.7, '#c9d3c8']];
    const mat = std({ vertexColors: true });
    [[bikes, makeBike()], [scooters, makeScooter()]].forEach(([list, geo]) => {
      const inst = new THREE.InstancedMesh(track(geo), mat, list.length);
      const m = new THREE.Matrix4();
      const c = new THREE.Color();
      list.forEach(([x, z, turn, colour], i) => {
        m.makeRotationFromEuler(new THREE.Euler(0, turn, 0.12, 'YXZ')).setPosition(x, 0.13, z);
        inst.setMatrixAt(i, m);
        inst.setColorAt(i, c.set(colour));
      });
      inst.castShadow = true;
      inst.receiveShadow = true;
      group.add(inst);
    });
  }

  // --- Palms ---------------------------------------------------------------------------------------
  {
    const geo = new THREE.PlaneGeometry(1, 1, 2, 6);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i += 1) {
      const t = pos.getY(i) + 0.5;
      const across = pos.getX(i);
      // Rises from the crown, arches out and hangs; folded along the stalk
      pos.setXYZ(i, across * 0.42, 0.42 * t - 0.78 * t * t - Math.abs(across) * 0.16, t * (1 - 0.18 * t));
    }
    geo.computeVertexNormals();
    const fronds = [];
    const trunks = [];
    const palm = (x, z, h, r, n, size, tint, base = '#8b8071', green = 0.72) => {
      trunks.push([x, h / 2, z, r, h, base]);
      for (let i = 0; i < n; i += 1) {
        const old = i >= n * green;
        fronds.push([x, h - 0.05, z, i * 2.4 + rand(-0.2, 0.2), old ? rand(0.25, 0.6) : rand(-0.95, -0.1), size * rand(0.85, 1.1), tint, old ? 0.8 : 1]);
      }
    };
    [[14.2, -1.6, 7.6], [18.9, -2.4, 7.0], [22.6, -1.6, 6.4], [28.5, -2.0, 7.4], [35, -1.6, 6.8], [41.6, -1.7, 7.3], [48.4, -1.6, 6.9], [55, -1.8, 7.5], [61.4, -1.6, 7], [68.4, -1.7, 7.6], [75.6, -1.6, 7.2], [94.2, -12, 7.4], [94.4, -21, 8], [94.6, -38, 7.6], [91.5, -46, 7.2]].forEach(([x, z, h]) => {
      palm(x, z, h, 0.24, 17, 4.1, '#7da654', '#b3a996', 0.9);
      trunks.push([x, h - 0.1, z, 0.19, 1.5, '#7c9a4a']);
    });
    palm(-10.0, -4.2, 5.4, 0.17, 18, 4.3, '#a8c04a');
    palm(-21.2, -3.4, 7.6, 0.17, 17, 4.2, '#8fb24a');
    // Golden palms down the middle of the double road
    for (let z = -16.6, i = 0; z > -47.5; z -= mobile ? 4.6 : 3.1, i += 1) {
      const [h, r] = i ? [rand(1.7, 2.7), rand(1.9, 2.4)] : [2.3, 2.2];
      palm(rand(-0.12, 0.12), z, h, 0.075, mobile ? 13 : 20, r, ['#ffe23a', '#ffee4c', '#e6d83c'][i % 3], '#b9b25a', 0.86);
    }
    // One more coconut palm past the last stall
    palm(-15.4, -51.8, 6.2, 0.17, 17, 3.9, '#7f9c48');
    // Potted ones beside the admin entrance
    [[30.9, -62.5], [29.6, -62.6]].forEach(([x, z]) => palm(x, z, 0.75, 0.03, 15, 1.35, '#8fbf45', '#7c8a4a', 1));
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const c = new THREE.Color();
    const leaves = new THREE.InstancedMesh(track(geo), translucent(std({ map: track(makeFrond()), alphaTest: 0.4, side: THREE.DoubleSide }), 0.16), fronds.length);
    fronds.forEach(([x, y, z, turn, lift, size, tint, dry], i) => {
      m.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(lift, turn, 0, 'YXZ')), new THREE.Vector3(size, size, size));
      leaves.setMatrixAt(i, m);
      c.set(tint);
      if (dry < 1) c.lerp(new THREE.Color('#b59a45'), 0.45);
      leaves.setColorAt(i, c.multiplyScalar(rand(0.85, 1.2)));
    });
    leaves.castShadow = true;
    group.add(leaves);
    const stems = new THREE.InstancedMesh(track(new THREE.CylinderGeometry(0.72, 1, 1, 8)), std({}), trunks.length);
    trunks.forEach(([x, y, z, r, h, colour], i) => {
      m.compose(new THREE.Vector3(x, y, z), q.identity(), new THREE.Vector3(r, h, r));
      stems.setMatrixAt(i, m);
      stems.setColorAt(i, c.set(colour));
    });
    stems.castShadow = true;
    group.add(stems);
  }

  // The creeper on the back navy pillar, once the leaf material exists
  const creeper = (geo, mat) => {
    const count = mobile ? 260 : 620;
    const inst = new THREE.InstancedMesh(geo, mat, count);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const v = new THREE.Vector3();
    const c = new THREE.Color();
    const lobes = [[6.0, 5.1, -2.2, 0.75, 0.8], [5.6, 4.1, -2.3, 1.0, 1.0], [5.75, 3.0, -2.3, 0.85, 0.9], [7.3, 4.6, -2.5, 0.9, 1.1], [7.9, 3.2, -2.5, 1.0, 1.1], [7.0, 1.9, -2.6, 0.7, 0.8]];
    for (let i = 0; i < count; i += 1) {
      const [x, y, z, r, tall] = lobes[i % lobes.length];
      const u = Math.random() * 2 - 1;
      const a = Math.random() * Math.PI * 2;
      const k = Math.sqrt(1 - u * u);
      const d = Math.cbrt(rand(0.25, 1));
      v.set(x + Math.cos(a) * k * r * d, y + u * tall * d, z + Math.sin(a) * k * r * 0.7 * d);
      const size = rand(0.32, 0.56);
      m.compose(v, q.setFromEuler(e.set(rand(-1.1, 1.1), Math.random() * 6.3, rand(1.8, 4.4))), new THREE.Vector3(size, size, size));
      inst.setMatrixAt(i, m);
      const b = 0.5 + 0.5 * (u * 0.5 + 0.5) * d + rand(-0.1, 0.1);
      inst.setColorAt(i, c.setRGB(b * 1.02, b, b * 0.7));
    }
    inst.castShadow = true;
    group.add(inst);
  };

  return { group, creeper };
}
