import * as THREE from 'three';

/* Kerbs, hedges and lines all follow paths of [x, z] points in real metres. */
const YELLOW = '#dfa51c';
const BLACK = '#2b2a2b';

/* Corners [x, z, radius] joined by straight runs and smooth bends. */
export function bend(corners, closed = false) {
  const out = [];
  const n = corners.length;
  corners.forEach(([x, z, r = 0], i) => {
    if (!r || (!closed && (i === 0 || i === n - 1))) {
      out.push([x, z]);
      return;
    }
    const [ax, az] = corners[(i - 1 + n) % n];
    const [bx, bz] = corners[(i + 1) % n];
    const la = Math.hypot(ax - x, az - z);
    const lb = Math.hypot(bx - x, bz - z);
    const p = [x + ((ax - x) / la) * r, z + ((az - z) / la) * r];
    const q = [x + ((bx - x) / lb) * r, z + ((bz - z) / lb) * r];
    for (let k = 0; k <= 9; k += 1) {
      const t = k / 9;
      // Close to a true quarter circle
      const [u, w] = [(1 - t) ** 3, t ** 3];
      const [ka, kb] = [3 * (1 - t) ** 2 * t, 3 * (1 - t) * t * t];
      const c1 = [p[0] + (x - p[0]) * 0.552, p[1] + (z - p[1]) * 0.552];
      const c2 = [q[0] + (x - q[0]) * 0.552, q[1] + (z - q[1]) * 0.552];
      out.push([u * p[0] + ka * c1[0] + kb * c2[0] + w * q[0], u * p[1] + ka * c1[1] + kb * c2[1] + w * q[1]]);
    }
  });
  if (closed) out.push(out[0]);
  return out;
}

/* The path cut into even steps: { x, z, dx, dz, l } */
export function walk(points, step) {
  const lens = [0];
  for (let i = 1; i < points.length; i += 1) lens.push(lens[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  const total = lens[lens.length - 1];
  const at = (d) => {
    let i = 1;
    while (i < lens.length - 1 && lens[i] < d) i += 1;
    const t = (d - lens[i - 1]) / (lens[i] - lens[i - 1] || 1);
    return [points[i - 1][0] + (points[i][0] - points[i - 1][0]) * t, points[i - 1][1] + (points[i][1] - points[i - 1][1]) * t];
  };
  const n = Math.max(1, Math.round(total / step));
  const out = [];
  for (let i = 0; i < n; i += 1) {
    const [a, b] = [at((i / n) * total), at(((i + 1) / n) * total)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-4;
    out.push({ x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, dx: (b[0] - a[0]) / l, dz: (b[1] - a[1]) / l, l });
  }
  return out;
}

export const patch = (points) => {
  const geo = new THREE.ShapeGeometry(new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x, -z))));
  geo.rotateX(-Math.PI / 2);
  return geo;
};

/* Striped kerb, one stone every half metre. */
export const kerb = (p, path, h = 0.24) =>
  walk(path, 0.5).forEach(({ x, z, dx, dz, l }, i) => p.box(l + 0.01, h, 0.17, x, h / 2, z, i % 2 ? YELLOW : BLACK, { rot: [0, -Math.atan2(dz, dx), 0] }));

/* White line on the road side: to the right of the way walked, `off` from the path. */
export const line = (p, path, off, step = 0.9) =>
  walk(path, step).forEach(({ x, z, dx, dz, l }) => p.box(l + 0.05, 0.012, 0.13, x + dz * off, 0.108, z - dx * off, '#ddd6c6', { rot: [0, -Math.atan2(dz, dx), 0] }));

/* Slim black lamp post; the arm leans over the road. */
export function lamp(p, x, z, dx, dz) {
  p.bar([x, 0, z], [x, 4.9, z], 0.055, '#26282b', { r2: 0.045, seg: 8 });
  p.box(0.17, 0.3, 0.17, x, 4.95, z, '#6b3b26');
  p.bar([x, 5.0, z], [x + dx * 0.5, 5.5, z + dz * 0.5], 0.035, '#33302e', { seg: 7 });
  p.bar([x + dx * 0.5, 5.5, z + dz * 0.5], [x + dx * 1.3, 5.68, z + dz * 1.3], 0.03, '#33302e', { seg: 7 });
  p.box(Math.abs(dx) * 0.5 + 0.18, 0.07, Math.abs(dz) * 0.5 + 0.18, x + dx * 1.5, 5.7, z + dz * 1.5, '#4a4d52');
}

/* Big concrete blocks standing on a low kerb, bare or painted yellow and black. */
export const castle = (p, path, painted = false) => {
  walk(path, 0.9).forEach(({ x, z, dx, dz, l }, i) => {
    const turn = [0, -Math.atan2(dz, dx), 0];
    const [a, b] = painted ? (i % 2 ? [YELLOW, BLACK] : [BLACK, YELLOW]) : ['#a89f92', '#b3aa9c'];
    p.box(l + 0.02, 0.16, 0.2, x, 0.08, z, painted ? b : '#9d9488', { rot: turn });
    p.box(l * 0.56, 0.4, 0.22, x - dx * l * 0.2, 0.2, z - dz * l * 0.2, a, { rot: turn });
    p.box(l * 0.56, 0.01, 0.222, x - dx * l * 0.2, 0.402, z - dz * l * 0.2, painted ? a : '#c2b9ab', { rot: turn });
  });
};

/* The stepped kerb round the gardens: stones high and low by turns, each half black and half yellow. */
export const steps = (p, path) =>
  walk(path, 0.31).forEach(({ x, z, dx, dz, l }, i) => {
    const h = i % 4 < 2 ? 0.44 : 0.23;
    p.box(l + 0.008, h, 0.19, x, h / 2, z, i % 4 === 1 || i % 4 === 2 ? '#dfa51c' : '#2b2a2b', { rot: [0, -Math.atan2(dz, dx), 0] });
  });
