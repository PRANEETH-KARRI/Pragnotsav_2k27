import * as THREE from 'three';
import { mix, clamp01, smooth, skin, mould, sculptor } from './sculpt.js';

/*
 * The Vinayaka idol in the shrine before the admin block, after the photograph:
 * polished black stone, seated, four arms, a rounded crown of carved flowers,
 * dressed in white and red and hung with marigolds. Real metres, 0.86 m high,
 * standing on y = 0 and facing +z.
 */
const STONE = '#3b3d43';
const WORN = '#7d8088'; // where hands and cloths have polished it
const PIT = '#0e0f11';
const GOLD = '#c8982f';
const WHITE = '#efeadd';
const RED = '#b8222c';

const bump = (d, w) => Math.exp(-(d * d) / (w * w));

export function buildVinayaka(p, { mobile = false } = {}) {
  const S = sculptor(p, { fine: mobile ? 0.5 : 0.8, rough: mobile ? 1.6 : 1 });
  const [worn, pit] = [new THREE.Color(WORN), new THREE.Color(PIT)];
  // Black stone: pale where it bulges to the light, black in the hollows
  const stone = (c, at, n) => {
    c.lerp(worn, 0.5 * clamp01(n.z * 0.75 + n.y * 0.45) ** 3);
    c.lerp(pit, 0.6 * clamp01(-n.y * 0.8 - n.z * 0.3));
  };
  const rock = (points, radii, more) => S.tube(points, radii, STONE, { shade: stone, ...more });
  const lump = (r, at, more) => S.orb(r, at, STONE, { shade: stone, ...more });
  const relief = (geo, x, y, z, more) => p.put(geo, STONE, x, y, z, { shade: stone, ...more });

  // --- The seat: a double lotus in stone under a folded cloth
  p.lathe([[0.335, 0], [0.335, 0.018], [0.31, 0.026], [0.29, 0.045], [0.31, 0.064], [0.325, 0.07], [0.32, 0.082], [0, 0.082]], 0, 0, 0.01, STONE, { seg: S.count(60), scale: [1, 1, 0.76] });
  for (let i = 0; i < 26; i += 1) {
    const a = (i / 26) * Math.PI * 2;
    [[0.318, 0.028, -0.5], [0.314, 0.062, 0.6]].forEach(([r, y, tilt]) => relief(mould(10, 8, (v) => v.set(v.x * 0.038, v.y * 0.021, v.z * 0.013)), Math.sin(a) * r, y, 0.01 + Math.cos(a) * r * 0.76, { rot: [tilt, a, 0] }));
  }

  // --- Folded legs under a white cloth with a red and gold border, the feet bare
  const weave = (deep) => (c, at, n) => c.multiplyScalar(0.6 + 0.42 * clamp01(n.z * 0.65 + n.y * 0.65 + 0.2)).lerp(new THREE.Color(deep), 0.16 * clamp01(-n.y));
  const cloth = { ripple: 0.075, folds: 8, seg: 40, sides: 84, shade: weave('#8a7a5c') };
  [-1, 1].forEach((k) => {
    const up = k > 0 ? 0.03 : 0;
    S.tube([[k * 0.07, 0.165, 0], [k * 0.17, 0.168, 0.075], [k * 0.245, 0.145, 0.14]], [0.088, 0.086, 0.066], WHITE, cloth);
    S.tube([[k * 0.245, 0.143, 0.14], [k * 0.15, 0.128 + up * 0.6, 0.205], [k * 0.05, 0.118 + up, 0.225]], [0.064, 0.056, 0.046], WHITE, cloth);
    S.bangle([k * 0.052, 0.118 + up, 0.2245], [1, 0.05, -0.18 * k], 0.049, 0.0058, RED);
    S.bangle([k * 0.062, 0.12 + up, 0.223], [1, 0.05, -0.18 * k], 0.05, 0.0035, GOLD);
    rock([[k * 0.05, 0.117 + up, 0.225], [k * -0.03, 0.112 + up, 0.24]], [0.036, 0.03], { seg: 10 });
    S.bangle([k * 0.012, 0.115 + up, 0.232], [1, 0, -0.15 * k], 0.036, 0.0052, GOLD);
    S.foot([k * -0.03, 0.108 + up * 0.2, 0.24 + up * 0.55], { toward: [-k * 0.86, -0.12 - up, 0.5], shin: [k * 0.94, 0.16 + up * 3, -0.08], left: k > 0, size: 0.16, wide: 1.2, skin: STONE, nail: WORN, shade: stone });
  });
  // The end of the cloth in pleats between the knees
  const pleats = skin(16, S.count(72), (u, a, out) => {
    const w = mix(0.035, 0.105, u ** 0.8);
    const x = Math.cos(a) * w;
    out.set(x, mix(0.135, 0.062, u) - 0.012 * (x / 0.1) ** 2, mix(0.245, 0.29, u) + Math.sin(a) * 0.009 + 0.006 * Math.cos(x * 210) * u);
  });
  S.put(pleats, WHITE, { shade: (c, at, n, u, v) => {
    c.multiplyScalar(0.66 + 0.4 * (0.5 + 0.5 * Math.cos(at.x * 210)));
    if (v > 0.84) c.set(v > 0.9 ? RED : GOLD);
  } });

  // --- The great round belly, chest and shoulders
  relief(mould(S.count(60), S.count(44), (v) => {
    const f = Math.max(0, v.z);
    const navel = f * 0.022 * bump(v.x, 0.09) * bump(v.y + 0.12, 0.09);
    const roll = f * 0.012 * bump(v.y - 0.62 + 0.25 * v.x * v.x, 0.06) + f * 0.008 * bump(v.y + 0.52 - 0.3 * v.x * v.x, 0.06);
    v.set(v.x * 0.176, v.y * 0.16, v.z * 0.158 - navel - roll);
  }), 0, 0.285, 0.045);
  relief(mould(S.count(50), S.count(34), (v) => {
    const f = Math.max(0, v.z);
    v.set(v.x * 0.158, v.y * 0.118, v.z * 0.105 + f * 0.022 * bump(Math.abs(v.x) - 0.42, 0.3) * bump(v.y + 0.12, 0.35));
  }), 0, 0.43, 0.005);
  // The thread across it, the snake for a belt, necklaces
  S.tube([[-0.12, 0.505, 0.04], [-0.085, 0.42, 0.118], [-0.015, 0.31, 0.205], [0.08, 0.24, 0.19], [0.155, 0.21, 0.12]], [0.0048, 0.0048, 0.0048], '#e9e2cf', { seg: 40, sides: 8, ripple: 0.3, folds: 3 });
  S.tube([[-0.18, 0.225, 0.05], [-0.13, 0.2, 0.15], [0, 0.185, 0.198], [0.13, 0.2, 0.15], [0.18, 0.225, 0.05]], [0.0085, 0.0105, 0.012, 0.0105, 0.0085], WORN, { seg: 50, sides: 12, along: (t) => 1 + 0.12 * Math.sin(t * 170), shade: stone });
  const drop = (w, top, low, z0, z1) => [[-w, top, z0], [-w * 0.72, mix(top, low, 0.62), mix(z0, z1, 0.8)], [0, low, z1], [w * 0.72, mix(top, low, 0.62), mix(z0, z1, 0.8)], [w, top, z0]];
  S.beads(drop(0.088, 0.515, 0.442, 0.065, 0.128), 26, 0.0068, WORN);
  S.tube(drop(0.108, 0.51, 0.405, 0.06, 0.148), [0.005, 0.01, 0.0135, 0.01, 0.005], STONE, { shade: stone, seg: 34, sides: 10 });
  S.beads(drop(0.117, 0.51, 0.385, 0.06, 0.152), 34, 0.0062, WORN);
  S.gem([0, 0.392, 0.163], [0, 0.1, 1], 0.015, STONE, WORN, { dots: 10 });

  // --- Four arms, banded and bangled in the same stone
  const arm = (a, b, c) => {
    const run = (from, to, t) => from.map((n, i) => mix(n, to[i], t));
    const dir = (from, to) => to.map((n, i) => n - from[i]);
    rock([a, run(a, b, 0.5), b, run(b, c, 0.42), run(b, c, 0.92)], [0.05, 0.047, 0.04, 0.037, 0.0185], { seg: 40, sides: 24 });
    const at = run(a, b, 0.5);
    S.bangle(at, dir(a, b), 0.048, 0.007, WORN, { wide: 1.4 });
    const face = [at[0] * 0.55, 0, 0.09];
    const len = Math.hypot(...face);
    S.gem(at.map((n, i) => n + (face[i] / len) * 0.053), face, 0.0125, STONE, WORN, { dots: 8 });
    [[0.74, 0.0315], [0.82, 0.03], [0.9, 0.0285]].forEach(([t, r], i) => S.bangle(run(b, c, t), dir(b, c), r, 0.0052, i === 1 ? GOLD : WORN, { seg: 20 }));
  };
  const palm = (at, to, face, more) => S.group(at, 0.88, null, () => S.hand([0, 0, 0], to, face, { skin: STONE, shade: stone, nails: WORN, full: 1.12, ...more }));
  arm([-0.145, 0.475, -0.03], [-0.275, 0.435, -0.015], [-0.292, 0.555, 0.035]);
  arm([0.145, 0.475, -0.03], [0.275, 0.435, -0.015], [0.292, 0.555, 0.035]);
  palm([-0.292, 0.56, 0.037], [-0.02, 1, 0.08], [0.15, -0.1, 1], { curl: 1.35, spread: 0, flip: 1 });
  palm([0.292, 0.56, 0.037], [0.02, 1, 0.08], [-0.15, -0.1, 1], { curl: 1.35, spread: 0, flip: -1 });
  arm([-0.14, 0.455, 0.02], [-0.238, 0.335, 0.075], [-0.205, 0.38, 0.2]);
  palm([-0.204, 0.385, 0.204], [0, 1, 0.12], [0.1, -0.1, 1], { flip: 1 });
  arm([0.14, 0.455, 0.02], [0.245, 0.325, 0.08], [0.172, 0.27, 0.205]);
  palm([0.17, 0.268, 0.208], [-0.72, 0.05, 0.62], [0, 1, 0], { curl: 0.9, spread: 0.3, flip: 1 });
  // Goad, noose, and the bowl of modaks with one more on top
  S.tube([[-0.29, 0.56, 0.064], [-0.29, 0.66, 0.064], [-0.29, 0.75, 0.064]], [0.0085, 0.0075, 0.0075], GOLD, { seg: 16, sides: 12 });
  S.tube([[-0.29, 0.745, 0.064], [-0.262, 0.772, 0.064], [-0.235, 0.752, 0.064], [-0.24, 0.722, 0.064]], [0.009, 0.0085, 0.0065, 0.0015], GOLD, { seg: 22, sides: 12 });
  S.tube([[-0.29, 0.745, 0.064], [-0.29, 0.79, 0.064]], [0.0105, 0.0015], GOLD, { seg: 10 });
  [0.6, 0.7].forEach((y) => S.bangle([-0.29, y, 0.064], [0, 1, 0], 0.0095, 0.0032, WORN, { seg: 14 }));
  S.tube([[0.292, 0.6, 0.062], [0.268, 0.65, 0.062], [0.27, 0.71, 0.062], [0.298, 0.73, 0.062], [0.323, 0.7, 0.062], [0.318, 0.645, 0.062], [0.292, 0.6, 0.066]], [0.0078, 0.0078], GOLD, { seg: 48, sides: 12, ripple: 0.22, folds: 3 });
  p.lathe([[0, 0], [0.026, 0.002], [0.042, 0.018], [0.047, 0.028], [0.043, 0.029], [0.036, 0.02], [0, 0.016]], 0.118, 0.288, 0.248, GOLD, { seg: 24 });
  [[0.1, 0.24], [0.137, 0.243], [0.119, 0.267], [0.118, 0.25, 0.022]].forEach(([x, z, up = 0]) => p.put(skin(9, 24, (u, a, out) => {
    const r = [0.002, 0.0165, 0.019, 0.013, 0.005, 0.0008][Math.min(5, Math.round(u * 5))] * (1 + 0.1 * Math.cos(a * 8) * u);
    out.set(Math.cos(a) * r, u * 0.034, Math.sin(a) * r);
  }), '#eadbb4', x, 0.306 + up, z));

  // --- The head: two domes to the brow, full cheeks, and the trunk growing out of it
  const headForm = mould(S.count(72), S.count(56), (v) => {
    const { x, y, z } = v;
    const f = Math.max(0, z);
    const domes = 0.024 * bump(Math.abs(x) - 0.4, 0.34) * bump(y - 0.55, 0.42);
    const cheeks = 0.02 * f * bump(Math.abs(x) - 0.52, 0.28) * bump(y + 0.42, 0.34);
    const socket = 0.011 * f * bump(Math.abs(x) - 0.47, 0.16) * bump(y - 0.2, 0.15);
    const root = 0.034 * f * bump(x, 0.3) * smooth(0.55, -0.5, y);
    const narrow = 1 - 0.1 * Math.max(0, -y) ** 2;
    v.set(x * 0.124 * narrow + Math.sign(x) * domes * 0.25, y * 0.125 + domes * 0.5, z * 0.112 + domes * f + cheeks + root - socket);
  });
  relief(headForm, 0, 0.605, 0.045);
  const trunk = [[0, 0.62, 0.125], [0, 0.555, 0.185], [-0.01, 0.475, 0.222], [-0.02, 0.395, 0.238], [-0.006, 0.325, 0.252], [0.045, 0.283, 0.266], [0.095, 0.295, 0.272], [0.112, 0.33, 0.266], [0.094, 0.348, 0.262]];
  rock(trunk, [0.054, 0.056, 0.05, 0.043, 0.037, 0.031, 0.025, 0.02, 0.015], { seg: 150, sides: 30, along: (t) => 1 + (t > 0.13 ? 0.05 : 0) * (Math.abs(Math.sin(t * 74)) - 0.6) });
  // Carved flowers down the brow and the trunk
  const line = new THREE.CatmullRomCurve3(trunk.map((a) => new THREE.Vector3(...a)), false, 'centripetal');
  for (let i = 0; i < 9; i += 1) {
    const at = line.getPoint(0.06 + i * 0.05);
    const d = line.getTangent(0.06 + i * 0.05);
    const out = new THREE.Vector3(0, -d.z, 0).add(new THREE.Vector3(0, 0, -d.y)).normalize();
    at.addScaledVector(out, 0.0555 - i * 0.0011);
    p.ball(0.0062 - i * 0.0003, 0.0062 - i * 0.0003, 0.003, at.x, at.y, at.z, i % 2 ? WORN : GOLD, { seg: 10, rings: 7, rot: [Math.atan2(-out.y, out.z), 0, 0] });
  }
  [-1, 1].forEach((k) => {
    // Ears like fans, with their veins and a rolled edge
    const ear = skin(18, S.count(64), (u, a, out) => {
      const [c, s] = [Math.cos(a), Math.sin(a)];
      const edge = 1 + 0.05 * Math.sin(a * 7) * (c > 0 ? 1 : 0.2) - 0.14 * bump(a - 4.1, 0.5);
      const r = Math.sin((u * Math.PI) / 2) * edge;
      const rib = 0.0045 * Math.cos(a * 11) * Math.sin(u * Math.PI);
      out.set(k * (c * 0.108 * r), s * 0.135 * r, 0.012 * bump(u - 0.93, 0.06) - 0.03 * (1 - u * u) + rib + 0.02 * c * u);
    });
    p.put(ear, STONE, k * 0.205, 0.603, 0.03, { rot: [0, k * -0.38, k * 0.1], shade: (c, at, n, u, v) => { stone(c, at, new THREE.Vector3(n.x, n.y, Math.abs(n.z))); c.lerp(pit, 0.45 * (1 - v)); } });
    S.gem([k * 0.262, 0.5, 0.045], [k * 0.3, 0, 1], 0.0145, RED, GOLD, { dots: 9 });
    p.lathe([[0.004, 0], [0.012, -0.007], [0.02, -0.026], [0.015, -0.028]], k * 0.262, 0.482, 0.045, GOLD, { seg: 16 });
    // Long, kind eyes in silver
    p.ball(0.0225, 0.0108, 0.009, k * 0.062, 0.626, 0.148, '#f1ece0', { seg: 20, rings: 13, rot: [0, k * 0.42, k * -0.12] });
    p.ball(0.0082, 0.0088, 0.0055, k * 0.0605, 0.6255, 0.155, '#15110f', { seg: 14, rings: 10 });
    p.ball(0.0021, 0.0021, 0.0018, k * 0.0605 + 0.0025, 0.629, 0.16, '#ffffff', { seg: 6, rings: 5 });
    rock([[k * 0.036, 0.628, 0.158], [k * 0.058, 0.64, 0.159], [k * 0.088, 0.63, 0.142]], [0.0022, 0.0042, 0.002], { seg: 18, sides: 9 });
    rock([[k * 0.038, 0.619, 0.158], [k * 0.06, 0.6125, 0.157], [k * 0.086, 0.622, 0.142]], [0.0015, 0.0032, 0.0015], { seg: 18, sides: 9 });
    S.tube([[k * 0.026, 0.655, 0.158], [k * 0.056, 0.668, 0.155], [k * 0.092, 0.654, 0.132]], [0.0024, 0.0046, 0.0012], WORN, { seg: 18, sides: 9 });
    lump([0.03, 0.026, 0.026], [k * 0.066, 0.538, 0.118]);
  });
  // The whole tusk and the broken one
  S.tube([[0.058, 0.552, 0.135], [0.078, 0.522, 0.178], [0.092, 0.518, 0.222]], [0.0155, 0.0125, 0.003], '#efe7d3', { seg: 18, sides: 14 });
  S.tube([[-0.058, 0.552, 0.135], [-0.07, 0.532, 0.166]], [0.0155, 0.0138], '#efe7d3', { seg: 10, sides: 14 });
  S.bangle([0.0665, 0.538, 0.155], [0.4, -0.5, 0.8], 0.0155, 0.0035, GOLD, { seg: 16 });
  S.bangle([-0.0635, 0.543, 0.15], [-0.4, -0.5, 0.8], 0.0158, 0.0035, GOLD, { seg: 16 });
  // Three lines of ash and the red mark
  [0.672, 0.684, 0.696].forEach((y, i) => S.tube([[-0.046, y + 0.002, 0.158 - i * 0.003], [0, y, 0.1655 - i * 0.004], [0.046, y + 0.002, 0.158 - i * 0.003]], [0.0014, 0.0026, 0.0014], '#eee6d4', { seg: 18, sides: 8 }));
  p.ball(0.0085, 0.0135, 0.005, 0, 0.684, 0.166, '#c9252b', { seg: 14, rings: 10 });

  // --- The crown: a rounded dome set with carved flowers, over a jewelled band
  p.lathe([[0.1, 0.69], [0.114, 0.694], [0.117, 0.703], [0.112, 0.712], [0.104, 0.716], [0.108, 0.735], [0.106, 0.76], [0.096, 0.779], [0.09, 0.784], [0.093, 0.79], [0.088, 0.797], [0.076, 0.801], [0.074, 0.815], [0.06, 0.828], [0.052, 0.832], [0.053, 0.838], [0.036, 0.844], [0.03, 0.855], [0.014, 0.864], [0.012, 0.872], [0, 0.882]], 0, 0, 0.05, STONE, { seg: S.count(60), scale: [1, 1, 0.92], shade: stone });
  const round = (r, y, k = 0.92) => Array.from({ length: 24 }, (_, i) => [Math.cos((i / 24) * Math.PI * 2) * r, y, 0.05 + Math.sin((i / 24) * Math.PI * 2) * r * k]);
  S.beads(round(0.117, 0.703), S.count(62), 0.0058, [WORN, WORN, GOLD], { closed: true });
  S.beads(round(0.107, 0.7185), S.count(62), 0.0036, WORN, { closed: true });
  S.beads(round(0.093, 0.79), S.count(52), 0.0044, WORN, { closed: true });
  S.beads(round(0.053, 0.838), S.count(32), 0.0036, WORN, { closed: true });
  [[0.1085, 0.742, 13, 0.0145, 0.05], [0.074, 0.814, 9, 0.0105, 0.25]].forEach(([r, y, n, size, tilt], row) => {
    for (let i = 0; i < n; i += 1) {
      const a = ((i + row * 0.5) / n) * Math.PI * 2;
      const [sx, cz] = [Math.sin(a), Math.cos(a)];
      S.gem([sx * r, y, 0.05 + cz * r * 0.92], [sx, tilt, cz], size * 0.5, i % 3 ? WORN : GOLD, WORN, { tall: 1 });
      S.group([sx * r, y, 0.05 + cz * r * 0.92], 1, [-Math.atan(tilt), a, 0], () => {
        for (let j = 0; j < 8; j += 1) p.ball(size * 0.3, size * 0.2, 0.003, Math.cos((j * Math.PI) / 4) * size * 0.85, Math.sin((j * Math.PI) / 4) * size * 0.85, 0.001, WORN, { seg: 8, rings: 5, rot: [0, 0, (j * Math.PI) / 4] });
      });
    }
  });

  // --- Dressing: a red shawl on the shoulders, white cloth down each side, garlands
  [-1, 1].forEach((k) => {
    for (let i = 0; i < 4; i += 1) {
      const d = i * 0.017;
      S.tube([[k * (0.1 + d * 0.5), 0.535 + d * 0.2, -0.05], [k * (0.165 + d), 0.52, 0.05 - d * 0.5], [k * (0.215 + d), 0.43, 0.1 - d], [k * (0.222 + d * 0.8), 0.33, 0.115 - d * 1.4], [k * (0.25 + d * 0.9), 0.23, 0.1 - d], [k * (0.262 + d * 1.5), 0.16, 0.12 - d * 2], [k * (0.285 + d), 0.095, 0.1 - d * 2.4]], [0.012, 0.014, 0.016, 0.013, 0.017, 0.02, 0.013], [WHITE, '#d9d2c0', WHITE, RED][i], { seg: 36, sides: 14, ripple: 0.24, folds: 3, shade: weave('#8a7a5c') });
    }
    S.tube([[k * 0.02, 0.548, -0.085], [k * 0.13, 0.56, -0.03], [k * 0.185, 0.53, 0.05], [k * 0.21, 0.45, 0.115]], [0.014, 0.02, 0.022, 0.012], RED, { seg: 30, sides: 16, ripple: 0.16, folds: 4 });
  });
  const big = [[-0.12, 0.775, 0.07], [-0.205, 0.735, 0.1], [-0.272, 0.62, 0.115], [-0.262, 0.47, 0.15], [-0.2, 0.31, 0.235], [-0.1, 0.205, 0.292], [0, 0.17, 0.305], [0.1, 0.205, 0.292], [0.2, 0.31, 0.235], [0.262, 0.47, 0.15], [0.272, 0.62, 0.115], [0.205, 0.735, 0.1], [0.12, 0.775, 0.07]];
  S.garland(big, mobile ? 44 : 66, 0.0205, ['#f5cb26', '#f7d234', '#f5cb26', '#ec8a16', '#ec7a14', '#ec8a16'], { each: 4 });
  S.garland(drop(0.145, 0.5, 0.255, 0.085, 0.235), mobile ? 24 : 38, 0.0125, ['#f4efe0', '#f4efe0', '#f4efe0', '#c9252b']);
  [[-0.108, 0.782, 0.105], [0.108, 0.782, 0.105], [0, 0.166, 0.328], [-0.175, 0.095, 0.27], [0.165, 0.095, 0.275]].forEach(([x, y, z], n) => {
    // Red hibiscus: five petals and the long stamen
    S.group([x, y, z], 1, [0.5, n * 0.5, 0], () => {
      for (let i = 0; i < 5; i += 1) p.put(mould(10, 7, (v) => v.set(v.x * 0.0125, v.y * 0.015, v.z * 0.003 + 0.004 * v.y)), '#c81f2c', Math.sin(i * 1.257) * 0.012, Math.cos(i * 1.257) * 0.012, 0.004, { rot: [0, 0, -i * 1.257], shade: (c, q) => c.multiplyScalar(0.7 + 25 * (q.y + 0.015)) });
      S.tube([[0, 0, 0], [0, -0.003, 0.022]], [0.0012, 0.0018], '#f2c94c', { seg: 6, sides: 7 });
    });
  });
}
