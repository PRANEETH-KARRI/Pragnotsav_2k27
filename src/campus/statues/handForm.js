import * as THREE from 'three';

/*
 * Hands and feet, each as a single skin. Bones are laid out joint by joint, flesh is a
 * smooth distance round them, and the surface is walked out of that, so palm,
 * webs and fingers run into each other with no joins.
 *
 * A hand in its own measure: the wrist at 0, fingers along +y, thumb on +x, palm to +z,
 * 0.15 from the wrist to the tip of the middle finger.
 */
const mix = (a, b, t) => a + (b - a) * t;

// [knuckle x, y, lengths of the three bones, radius, fan]
const FINGERS = [
  [0.0232, 0.0735, [0.0315, 0.0195, 0.0145], 0.0078, 0.1],
  [0.0074, 0.077, [0.0345, 0.022, 0.0155], 0.008, 0.015],
  [-0.0083, 0.0742, [0.032, 0.0208, 0.015], 0.0076, -0.075],
  [-0.023, 0.068, [0.0248, 0.015, 0.0132], 0.0066, -0.19],
];

function bones({ curl, spread, full }) {
  const dir = (fan, bend) => [Math.sin(fan) * Math.cos(bend), Math.cos(fan) * Math.cos(bend), Math.sin(bend)];
  const go = (a, d, n) => a.map((v, i) => v + d[i] * n);
  const chain = (from, dirs, lengths, r) => {
    const out = [];
    let a = from;
    dirs.forEach((d, i) => {
      const b = go(a, d, lengths[i]);
      out.push([...a, ...b, r[i] * full, r[i + 1] * full]);
      a = b;
    });
    return out;
  };
  const fingers = FINGERS.map(([x, y, len, r, fan], i) => {
    // Relaxed fingers curl a little more towards the little one
    const c = curl + i * 0.045;
    const [m, p, d] = [0.03 + 0.52 * c, 0.12 + 0.98 * c, 0.08 + 0.58 * c];
    const f = fan * (0.25 + spread * 0.95) * Math.max(0.25, 1 - curl * 0.5);
    return chain([x, y, 0.0025 * (x / 0.023) ** 2], [dir(f, m), dir(f, m + p), dir(f, m + p + d)], len, [r * 1.02, r * 0.97, r * 0.87, r * 0.73]);
  });
  const thumb = chain(
    [0.0165, 0.013, 0.0045],
    [dir(0.5 + 0.24 * spread, 0.22 + 0.34 * curl), dir(0.24 + 0.3 * spread - 0.28 * curl, 0.14 + 0.5 * curl), dir(0.02 + 0.24 * spread - 0.5 * curl, 0.08 + 0.72 * curl)],
    [0.031, 0.0245, 0.0185],
    [0.0112, 0.0088, 0.008, 0.0062]
  );
  const flat = (list) => list.map((b) => b.map((v, i) => (i > 5 ? v * full : v)));
  const palm = flat([
    [0.0085, -0.016, 0, 0.0078, 0.012, 0, 0.0118, 0.0122],
    [-0.0085, -0.016, 0, -0.0085, 0.012, 0, 0.0114, 0.0118],
    [0.009, 0.012, 0, 0.0215, 0.069, 0.0005, 0.0118, 0.0092],
    [0.003, 0.012, 0, 0.0072, 0.0725, -0.0008, 0.0118, 0.0094],
    [-0.004, 0.012, 0, -0.0083, 0.0695, -0.0004, 0.0118, 0.0092],
    [-0.0105, 0.012, 0, -0.0222, 0.063, 0.0012, 0.0112, 0.0084],
    // The pads of the thumb and of the little finger's side
    [0.0135, 0.016, 0.006, 0.0255, 0.036, 0.0085, 0.0118, 0.0102],
    [-0.015, 0.016, 0.004, -0.0215, 0.046, 0.0045, 0.0104, 0.0078],
  ]);
  return { palm, digits: [...fingers, thumb] };
}

// Worked out once for each bone: start, run, 1 / length squared, radius and its change
const ready = (b) => {
  const [ux, uy, uz] = [b[3] - b[0], b[4] - b[1], b[5] - b[2]];
  return [b[0], b[1], b[2], ux, uy, uz, 1 / (ux * ux + uy * uy + uz * uz), b[6], b[7] - b[6]];
};
const capsule = (b, x, y, z) => {
  const px = x - b[0];
  const py = y - b[1];
  const pz = z - b[2];
  let h = (px * b[3] + py * b[4] + pz * b[5]) * b[6];
  h = h < 0 ? 0 : h > 1 ? 1 : h;
  const dx = px - b[3] * h;
  const dy = py - b[4] * h;
  const dz = pz - b[5] * h;
  return Math.sqrt(dx * dx + dy * dy + dz * dz) - b[7] - b[8] * h; // far quicker than hypot
};
const blend = (a, b, k) => {
  const h = Math.max(0, k - Math.abs(a - b)) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};

const field = (frame, { join, web, bone, gap, floor }) => {
  const palm = frame.palm.map(ready);
  const digits = frame.digits.map((chain) => {
    const bones3 = chain.map(ready);
    // A ball round the whole finger, to pass it by from afar
    const mid = [0, 1, 2].map((k) => (chain[0][k] + chain[chain.length - 1][k + 3]) / 2);
    const r = Math.max(...chain.flatMap((b) => [0, 3].map((o) => Math.hypot(b[o] - mid[0], b[o + 1] - mid[1], b[o + 2] - mid[2])))) + chain[0][6];
    return { bones3, mid, r };
  });
  return (x, y, z) => {
    let p = 1;
    for (let i = 0; i < palm.length; i += 1) p = blend(p, capsule(palm[i], x, y, z), join);
    let d = p;
    for (let i = 0; i < 5; i += 1) {
      const { bones3, mid, r } = digits[i];
      const ax = x - mid[0];
      const ay = y - mid[1];
      const az = z - mid[2];
      if (Math.sqrt(ax * ax + ay * ay + az * az) - r > Math.max(0, d) + web[1] * 1.1) continue;
      let f = capsule(bones3[0], x, y, z);
      for (let j = 1; j < bones3.length; j += 1) f = blend(f, capsule(bones3[j], x, y, z), bone);
      // Webs where a finger leaves the palm, hardly any between two fingers
      d = blend(d, blend(f, p, i === 4 ? web[1] : web[0]), gap);
    }
    // The sole, pressed flat where it stands
    return floor ? -blend(-d, y, floor) : d;
  };
};

// Walks the skin out of the flesh. uv.x is how open each point lies: 0 deep in a fold, 1 clear
function walk(frame, melt, cell, room) {
  const at = field(frame, melt);
  const all = [...frame.palm, ...frame.digits.flat()];
  const low = [0, 1, 2].map((k) => Math.min(...all.map((b) => Math.min(b[k], b[k + 3]))) - room);
  const high = [0, 1, 2].map((k) => Math.max(...all.map((b) => Math.max(b[k], b[k + 3]))) + room);
  const STEP = 4;
  const size = [0, 1, 2].map((k) => Math.ceil((high[k] - low[k]) / cell / STEP) * STEP + 1);
  const [nx, ny, nz] = size;
  const id = (i, j, k) => i + nx * (j + ny * k);
  const val = new Float32Array(nx * ny * nz);
  // Look closely only near the skin
  const reach = cell * STEP * 0.87 * 1.1 + cell * 0.45;
  for (let K = 0; K < nz; K += STEP) for (let J = 0; J < ny; J += STEP) for (let I = 0; I < nx; I += STEP) {
    const mid = at(low[0] + (I + 1.5) * cell, low[1] + (J + 1.5) * cell, low[2] + (K + 1.5) * cell);
    const far = Math.abs(mid) > reach;
    for (let k = K; k < Math.min(nz, K + STEP); k += 1) for (let j = J; j < Math.min(ny, J + STEP); j += 1) for (let i = I; i < Math.min(nx, I + STEP); i += 1) {
      val[id(i, j, k)] = far ? mid : at(low[0] + i * cell, low[1] + j * cell, low[2] + k * cell);
    }
  }
  // Surface nets: one point in each cell the skin passes through
  const seat = new Int32Array(nx * ny * nz).fill(-1);
  const pos = [];
  const nor = [];
  const open = [];
  const CORNER = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
  const EDGE = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const v8 = new Array(8);
  const e = cell * 0.5;
  // The way out of the skin, from four looks round the point
  const slope = (x, y, z, g) => {
    const a = at(x + e, y - e, z - e);
    const b = at(x - e, y - e, z + e);
    const c = at(x - e, y + e, z - e);
    const d = at(x + e, y + e, z + e);
    g[0] = a - b - c + d;
    g[1] = -a - b + c + d;
    g[2] = -a + b - c + d;
    const n = Math.sqrt(g[0] * g[0] + g[1] * g[1] + g[2] * g[2]) || 1;
    g[0] /= n;
    g[1] /= n;
    g[2] /= n;
  };
  const g = [0, 0, 0];
  const m = [0, 0, 0];
  for (let k = 0; k < nz - 1; k += 1) for (let j = 0; j < ny - 1; j += 1) for (let i = 0; i < nx - 1; i += 1) {
    let inside = 0;
    for (let c = 0; c < 8; c += 1) {
      v8[c] = val[id(i + CORNER[c][0], j + CORNER[c][1], k + CORNER[c][2])];
      if (v8[c] < 0) inside += 1;
    }
    if (inside === 0 || inside === 8) continue;
    m[0] = 0;
    m[1] = 0;
    m[2] = 0;
    let n = 0;
    for (let q12 = 0; q12 < 12; q12 += 1) {
      const [a, b] = EDGE[q12];
      if (v8[a] < 0 === v8[b] < 0) continue;
      const t = v8[a] / (v8[a] - v8[b]);
      for (let q = 0; q < 3; q += 1) m[q] += mix(CORNER[a][q], CORNER[b][q], t);
      n += 1;
    }
    let [x, y, z] = [low[0] + (i + m[0] / n) * cell, low[1] + (j + m[1] / n) * cell, low[2] + (k + m[2] / n) * cell];
    slope(x, y, z, g);
    const d = at(x, y, z);
    x -= g[0] * d;
    y -= g[1] * d;
    z -= g[2] * d;
    seat[id(i, j, k)] = pos.length / 3;
    pos.push(x, y, z);
    nor.push(g[0], g[1], g[2]);
    const far = room * 0.28;
    open.push(Math.min(1, Math.max(0, at(x + g[0] * far, y + g[1] * far, z + g[2] * far) / far)), 0);
  }
  const index = [];
  const quad = (a, b, c, d, flip) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    if (flip) index.push(a, c, b, a, d, c);
    else index.push(a, b, c, a, c, d);
  };
  for (let k = 1; k < nz - 1; k += 1) for (let j = 1; j < ny - 1; j += 1) for (let i = 1; i < nx - 1; i += 1) {
    const s = val[id(i, j, k)] < 0;
    if (s !== val[id(i + 1, j, k)] < 0) quad(seat[id(i, j - 1, k - 1)], seat[id(i, j, k - 1)], seat[id(i, j, k)], seat[id(i, j - 1, k)], !s);
    if (s !== val[id(i, j + 1, k)] < 0) quad(seat[id(i - 1, j, k - 1)], seat[id(i - 1, j, k)], seat[id(i, j, k)], seat[id(i, j, k - 1)], !s);
    if (s !== val[id(i, j, k + 1)] < 0) quad(seat[id(i - 1, j - 1, k)], seat[id(i, j - 1, k)], seat[id(i, j, k)], seat[id(i - 1, j, k)], !s);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(open, 2));
  geo.setIndex(index);
  return { geo, digits: frame.digits };
}

export function handForm({ curl = 0.1, spread = 1, full = 1, cell = 0.0027 } = {}) {
  return walk(bones({ curl, spread, full }), { join: 0.0075, web: [0.0075, 0.011], bone: 0.0016, gap: 0.0012 }, cell, 0.028 * full);
}

/*
 * A foot, 1 from heel to toe: the sole on y = 0, toes along +z, the big toe on +x,
 * the ankle joint at (0, 0.3, 0). bend: how far the leg leans back from upright.
 * leg: how full the ankle and the shin are. even: the straight, full toes of a painted
 * idol, nearly in one line, instead of those of a walking foot.
 */
const TOES = [
  [[0.122, 0.064, 0.53], [0.13, 0.058, 0.66], [0.126, 0.049, 0.752], [0.05, 0.049, 0.045]],
  [[0.044, 0.064, 0.56], [0.044, 0.074, 0.648], [0.043, 0.05, 0.718], [0.043, 0.034, 0.764], [0.033, 0.0315, 0.029, 0.0285]],
  [[-0.022, 0.06, 0.535], [-0.024, 0.07, 0.614], [-0.023, 0.047, 0.678], [-0.021, 0.0325, 0.718], [0.031, 0.0295, 0.0275, 0.027]],
  [[-0.082, 0.055, 0.49], [-0.085, 0.063, 0.562], [-0.083, 0.043, 0.62], [-0.079, 0.031, 0.655], [0.0295, 0.028, 0.026, 0.0255]],
  [[-0.137, 0.05, 0.43], [-0.141, 0.055, 0.498], [-0.138, 0.039, 0.55], [-0.132, 0.029, 0.58], [0.029, 0.0275, 0.0255, 0.0245]],
];
// Side by side from the ball to the tip: [x at the ball, z, x at the tip, z, radius]
const EVEN = [
  [0.116, 0.565, 0.126, 0.765, 0.0585],
  [0.036, 0.6, 0.0395, 0.768, 0.0395],
  [-0.033, 0.585, -0.031, 0.742, 0.037],
  [-0.095, 0.545, -0.095, 0.7, 0.035],
  [-0.15, 0.49, -0.152, 0.645, 0.034],
].map(([x0, z0, x1, z1, r], i) => {
  const at = (t, y) => [mix(x0, x1, t), y, mix(z0, z1, t)];
  return [at(0, 0.078), at(0.42, 0.075), at(0.76, 0.06), at(1, r * 1.02), [r * 0.98, r, r * (i ? 1.02 : 1.05), r * 0.9]];
});
export function footForm({ bend = 0, wide = 1, leg = 1, even = false, cell = 0.012 } = {}) {
  // The leg turns about the ankle
  const lean = ([x, y, z], share = 1) => {
    const [c, s] = [Math.cos(bend * share), Math.sin(bend * share)];
    return [x, 0.3 + (y - 0.3) * c - z * s, z * c - (y - 0.3) * s];
  };
  const palm = [
    [...lean([0, 0.78, -0.035]), ...lean([0, 0.45, -0.028]), 0.104 * leg, 0.092 * leg],
    [...lean([0, 0.45, -0.028]), ...lean([0, 0.32, -0.005], 0.5), 0.092 * leg, 0.098 * mix(1, leg, 0.5)],
    [...lean([0, 0.32, -0.005], 0.5), 0, 0.2, 0.04, 0.098 * mix(1, leg, 0.5), 0.098],
    // The cord behind the ankle, and the heel
    [...lean([0, 0.5, -0.075], 0.9), 0, 0.12, -0.105, 0.05, 0.076],
    [0, 0.09, -0.118, 0, 0.088, -0.03, 0.09, 0.086],
    // Five long bones fanning from the instep to the ball
    [0.042, 0.2, 0.07, 0.112, 0.067, 0.52, 0.08, 0.063],
    [0.02, 0.212, 0.08, 0.044, 0.064, 0.55, 0.078, 0.049],
    [-0.004, 0.2, 0.08, -0.022, 0.058, 0.525, 0.078, 0.047],
    [-0.03, 0.165, 0.06, -0.082, 0.053, 0.48, 0.078, 0.045],
    [-0.045, 0.11, 0, -0.133, 0.049, 0.42, 0.074, 0.045],
    // The outer edge, that rests on the ground
    [-0.035, 0.066, -0.06, -0.118, 0.045, 0.4, 0.064, 0.044],
    // The ankle bones
    [0.078, 0.33, 0.0, 0.074, 0.3, 0.005, 0.036, 0.034],
    [-0.08, 0.292, -0.026, -0.074, 0.262, -0.024, 0.034, 0.032],
  ];
  const digits = (even ? EVEN : TOES).map((row) => {
    const radii = row[row.length - 1];
    return row.slice(1, -1).map((to, i) => [...row[i], ...to, radii[i], radii[i + 1]]);
  });
  const broad = (b) => b.map((v, i) => (i % 3 === 0 && i < 6 ? v * wide : i > 5 ? v * (0.4 + 0.6 * wide) : v));
  return walk({ palm: palm.map(broad), digits: digits.map((chain) => chain.map(broad)) }, { join: 0.05, web: [0.03, 0.026], bone: 0.007, gap: 0.006, floor: 0.02 }, cell, 0.13);
}
