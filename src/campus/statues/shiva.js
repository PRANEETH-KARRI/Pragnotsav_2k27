import * as THREE from 'three';
import { mix, clamp01, skin, mould, torso, face, airbrush, sculptor } from './sculpt.js';

/*
 * The Shiva statue on the lawn behind the admin block, after the photographs:
 * seated in meditation on a tiger skin, blue shaded with violet, the hair wound
 * up in a tall knot with the moon in it, strings of rudraksha, a saffron cloth
 * over one shoulder and the hands laid open in his lap. Real metres, 1 m high,
 * on y = 0 and facing +z.
 */
const BLUE = '#4a84d4';
const VIOLET = '#25308a';
const LIGHT = '#bcd6f4';
const PALM = '#a98cc4';
const HAIR = '#241a19';
const BEAD = '#5e3320';
const GOLD = '#c8982f';
const HIDE = '#d8ab63';
const SAFFRON = '#e8961f';

const bump = (d, w) => Math.exp(-(d * d) / (w * w));

export function buildShiva(p, { mobile = false } = {}) {
  const S = sculptor(p, { fine: mobile ? 0.5 : 0.8, rough: mobile ? 1.6 : 1 });
  const body = airbrush(VIOLET, 0.95, LIGHT);
  const flesh = (points, radii, more) => S.tube(points, radii, BLUE, { shade: body, seg: 34, sides: 26, ...more });
  const [bark, cream] = [new THREE.Color('#2b1a12'), new THREE.Color('#f0dcb0')];

  // --- The tiger skin he sits on, rolled at the front, the head hanging in the middle
  const hide = skin(30, S.count(230), (u, a, out) => {
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const square = 1 / (Math.abs(c) ** 5 + Math.abs(s) ** 5) ** (1 / 5);
    const roll = Math.sin(u * Math.PI);
    const w = u < 0.62 ? 1.03 - 0.1 * Math.abs((u / 0.62) * 2 - 1) ** 3 : 0.93 * (1 - ((u - 0.62) / 0.38) ** 2.2);
    const edge = 1 + 0.012 * Math.sin(a * 9) + 0.03 * roll;
    out.set(c * 0.375 * square * w * edge, mix(0.002, 0.125, Math.min(1, u / 0.62)) + (u > 0.62 ? 0.012 * roll : 0), 0.02 + s * 0.27 * square * w * edge);
  });
  S.put(hide, HIDE, { shade: (c, at, n) => {
    // Stripes that taper in from the edges
    const run = at.x * 62 + Math.sin(at.z * 20 + at.y * 34) * 1.2;
    const stripe = Math.max(0, Math.cos(run) - 0.58 + 0.28 * Math.sin(at.x * 41 + at.z * 21 + at.y * 25));
    c.lerp(cream, 0.5 * clamp01(1 - at.y / 0.05));
    c.lerp(bark, clamp01(stripe * 2.6));
    c.multiplyScalar(0.8 + 0.25 * n.y);
  } });
  S.group([0, 0.075, 0.305], 1, [0.25, 0, 0], () => {
    const head = mould(S.count(44), S.count(32), (v) => {
      const f = Math.max(0, v.z);
      const muzzle = 0.024 * f * bump(v.x, 0.42) * bump(v.y + 0.35, 0.36);
      v.set(v.x * 0.072, v.y * 0.055, v.z * 0.036 + muzzle);
    });
    p.put(head, HIDE, 0, 0, 0, { shade: (c, at) => {
      c.lerp(cream, clamp01(bump(at.y + 0.02, 0.018) * bump(at.x, 0.04) * 1.3 + bump(Math.abs(at.x) - 0.034, 0.014) * bump(at.y - 0.024, 0.01)));
      if (at.y > 0.008) c.lerp(bark, clamp01((Math.cos(at.x * 210) - 0.45) * 2.4) * clamp01((at.y - 0.004) * 60));
      if (Math.abs(at.x) > 0.045) c.lerp(bark, clamp01((Math.cos(at.y * 230) - 0.4) * 2.4));
    } });
    [-1, 1].forEach((k) => {
      p.ball(0.02, 0.021, 0.009, k * 0.055, 0.048, -0.006, HIDE, { seg: 14, rings: 10 });
      p.ball(0.012, 0.013, 0.006, k * 0.055, 0.048, 0, '#3a241a', { seg: 12, rings: 8 });
      p.ball(0.0085, 0.0068, 0.005, k * 0.027, 0.01, 0.037, '#d8c24a', { seg: 12, rings: 9 });
      p.ball(0.0038, 0.0055, 0.003, k * 0.027, 0.01, 0.0415, '#120d0a', { seg: 9, rings: 7 });
      S.tube([[0, -0.024, 0.06], [k * 0.013, -0.031, 0.056], [k * 0.028, -0.026, 0.045]], [0.0014, 0.0022, 0.0008], '#2b1a12', { seg: 12, sides: 7 });
      p.ball(0.0035, 0.009, 0.0035, k * 0.013, -0.035, 0.053, '#f4eddc', { seg: 8, rings: 6 });
    });
    p.ball(0.0115, 0.0075, 0.007, 0, -0.01, 0.061, '#7a3a30', { seg: 12, rings: 9 });
  });
  // Its paws, lying out to the sides
  [-1, 1].forEach((k) => {
    S.tube([[k * 0.25, 0.08, 0.26], [k * 0.3, 0.05, 0.32], [k * 0.325, 0.022, 0.345]], [0.034, 0.028, 0.026], HIDE, { shade: (c, at) => c.lerp(bark, clamp01((Math.cos(at.y * 190 + at.x * 40) - 0.45) * 2.2)) });
    [-1, 0, 1].forEach((t) => p.ball(0.0105, 0.0095, 0.014, k * 0.333 + t * 0.015, 0.014, 0.364, '#e6c47c', { seg: 9, rings: 7 }));
  });

  // --- Crossed legs: thighs out to the knees, shins folded in, the soles turned up
  const wrap = { shade: (c, at, n) => { body(c, at, n); c.multiplyScalar(0.9); }, seg: 40, sides: 44, ripple: 0.018, folds: 9 };
  [-1, 1].forEach((k) => {
    const up = k > 0 ? 0.034 : 0;
    S.tube([[k * 0.07, 0.205, -0.03], [k * 0.19, 0.208, 0.07], [k * 0.295, 0.193, 0.14]], [0.105, 0.098, 0.07], '#4478cc', wrap);
    S.tube([[k * 0.3, 0.19, 0.143], [k * 0.2, 0.178 + up * 0.6, 0.235], [k * 0.07, 0.17 + up, 0.262], [k * 0.02, 0.17 + up, 0.268]], [0.072, 0.066, 0.05, 0.044], '#4478cc', wrap);
    S.bangle([k * 0.03, 0.17 + up, 0.267], [1, 0, -0.1 * k], 0.046, 0.0052, GOLD);
    S.beads(Array.from({ length: 12 }, (_, i) => [k * -0.012, 0.169 + up + Math.sin((i / 12) * Math.PI * 2) * 0.039, 0.268 + Math.cos((i / 12) * Math.PI * 2) * 0.039]), 18, 0.0062, BEAD, { closed: true });
    S.foot([k * -0.045, 0.156 + up * 0.2, 0.28 + up * 0.5], { toward: [-k * 0.86, -0.13 - up, 0.46], shin: [k * 0.94, 0.16 + up * 3, -0.1], left: k > 0, size: 0.215, wide: 1.05, skin: BLUE, nail: '#cdbfe6', shade: body });
  });
  // A loincloth of the same skin over the hips
  S.put(skin(12, S.count(90), (u, a, out) => {
    const r = 1 + 0.03 * Math.sin(a * 13) * u;
    out.set(Math.cos(a) * mix(0.138, 0.176, u) * r, mix(0.315, 0.2, u), -0.005 + Math.sin(a) * mix(0.098, 0.142, u) * r);
  }), HIDE, { shade: (c, at) => c.lerp(bark, clamp01((Math.cos(Math.atan2(at.z, at.x) * 13 + at.y * 60) - 0.5) * 2.4)) });

  // --- Body
  S.put(torso([[0.122, 0.09, 0.25], [0.118, 0.086, 0.32], [0.13, 0.09, 0.39], [0.157, 0.099, 0.46], [0.166, 0.097, 0.52], [0.148, 0.082, 0.562], [0.095, 0.06, 0.59], [0.052, 0.05, 0.61]], { chest: 0.488, navel: 0.335, size: 0.95 }), BLUE, { shade: body });
  p.ball(0.0065, 0.0065, 0.004, -0.072, 0.468, 0.114, '#2c3f97', { seg: 9, rings: 7 });
  p.ball(0.0065, 0.0065, 0.004, 0.072, 0.468, 0.114, '#2c3f97', { seg: 9, rings: 7 });
  flesh([[0, 0.575, 0], [0, 0.625, 0.004], [0, 0.67, 0.012]], [0.054, 0.0455, 0.047], { seg: 14 });

  // --- Arms resting, the hands one upon the other with the palms open
  [-1, 1].forEach((k) => {
    const [a, b, c] = [[k * 0.176, 0.536, -0.008], [k * 0.238, 0.355, 0.02], [k * 0.075, 0.273, 0.192]];
    const run = (from, to, t) => from.map((n, i) => mix(n, to[i], t));
    const dir = (from, to) => to.map((n, i) => n - from[i]);
    flesh([run(a, b, -0.04), run(a, b, 0.2), run(a, b, 0.5), run(a, b, 0.85), b, run(b, c, 0.28), run(b, c, 0.66), run(b, c, 0.94)], [0.05, 0.058, 0.052, 0.043, 0.041, 0.043, 0.031, 0.0165], { seg: 50 });
    // Rudraksha round the arm and the wrist, a gold clasp in the middle
    [[a, b, 0.42, 0.0555, 26, 0.0075], [a, b, 0.5, 0.0545, 26, 0.0075], [b, c, 0.8, 0.034, 18, 0.0062], [b, c, 0.88, 0.0315, 18, 0.0062]].forEach(([from, to, t, r, n, size]) => {
      const turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...dir(from, to)).normalize());
      const at = new THREE.Vector3(...run(from, to, t));
      S.beads(Array.from({ length: 16 }, (_, i) => new THREE.Vector3(Math.cos((i / 16) * Math.PI * 2) * r, Math.sin((i / 16) * Math.PI * 2) * r, 0).applyQuaternion(turn).add(at).toArray()), n, size, [BEAD, BEAD, '#7a4526'], { closed: true });
    });
    const mid = run(a, b, 0.46);
    S.gem([mid[0] + k * 0.022, mid[1], mid[2] + 0.054], [k * 0.35, 0, 1], 0.011, '#b3262a', GOLD, { dots: 8 });
    S.group([k * 0.074, 0.27 + (k > 0 ? 0.03 : 0), 0.194], 0.82, null, () => S.hand([0, 0, 0], [-k * 1, 0.02, 0.24], [0, 1, 0.12], { skin: BLUE, shade: body, inner: PALM, curl: 0.22, spread: 0.12, flip: k > 0 ? 1 : -1, nails: '#e4d0e0' }));
  });

  // --- The saffron cloth over his right shoulder, falling to the lap in folds
  for (let i = 0; i < 6; i += 1) {
    const d = i * 0.0125;
    S.tube([[-0.13 + d * 0.8, 0.42, -0.108], [-0.138 + d, 0.555, -0.062], [-0.128 + d, 0.592, 0.0], [-0.115 + d, 0.555, 0.082], [-0.085 + d * 0.95, 0.465, 0.128], [-0.05 + d * 0.8, 0.375, 0.118], [-0.03 + d * 1.3, 0.3, 0.135]], [0.01, 0.0115, 0.012, 0.0115, 0.0115, 0.0115, 0.013], [SAFFRON, '#d9801a', '#f0ab35', SAFFRON, '#cf7418', '#f0ab35'][i], { seg: 50, sides: 12, ripple: 0.1, folds: 3, shade: (c, at, n) => c.multiplyScalar(0.7 + 0.38 * clamp01(n.z * 0.8 + 0.3)) });
  }
  // White thread on the other side, and strings of beads at three lengths
  const drop = (w, top, low, z0, z1) => [[-w, top, z0], [-w * 0.78, mix(top, low, 0.55), mix(z0, z1, 0.8)], [0, low, z1], [w * 0.78, mix(top, low, 0.55), mix(z0, z1, 0.8)], [w, top, z0]];
  S.tube([[0.115, 0.578, 0.02], [0.105, 0.525, 0.095], [0.06, 0.42, 0.119], [0.01, 0.33, 0.112], [-0.05, 0.28, 0.105]], [0.0038, 0.0038], '#ece7da', { seg: 40, sides: 9, ripple: 0.3, folds: 3 });
  S.beads(drop(0.062, 0.6, 0.548, 0.045, 0.099), 20, 0.0092, [BEAD, '#7a4526']);
  S.beads(drop(0.085, 0.588, 0.497, 0.045, 0.131), 30, 0.0085, [BEAD, BEAD, '#8a5230']);
  S.beads(drop(0.1, 0.582, 0.435, 0.045, 0.137), 40, 0.0078, [BEAD, '#6b3d22']);
  S.beads(drop(0.112, 0.576, 0.375, 0.045, 0.133), 48, 0.007, ['#6d7078', '#4d4f58', '#6d7078', BEAD]);
  S.gem([0, 0.482, 0.139], [0, 0.1, 1], 0.0125, '#b3262a', GOLD, { dots: 9 });
  // The cobra round his neck, its hood raised beside him
  const scales = (c, at, n) => c.multiplyScalar(0.72 + 0.3 * clamp01(n.z + 0.4) + 0.16 * Math.cos(at.x * 420) * Math.cos(at.y * 420));
  S.tube([[0.1, 0.52, -0.075], [0.088, 0.592, -0.03], [0.045, 0.612, 0.05], [-0.02, 0.6, 0.074], [-0.072, 0.61, 0.035], [-0.098, 0.625, -0.02], [-0.135, 0.655, -0.005], [-0.142, 0.7, 0.018], [-0.13, 0.735, 0.045]], [0.005, 0.0105, 0.0135, 0.0135, 0.0135, 0.013, 0.0125, 0.012, 0.0105], '#8c8d63', { seg: 90, sides: 16, shade: scales });
  S.group([-0.132, 0.738, 0.043], 1, [0.15, -0.15, 0], () => {
    p.put(mould(26, 20, (v) => v.set(v.x * 0.035 * (1 - 0.35 * v.y * v.y), v.y * 0.042, v.z * 0.0075 - 0.009 * v.x * v.x)), '#8c8d63', 0, 0.004, 0, { shade: (c, at, n) => { scales(c, at, n); if (n.z > 0.2) c.lerp(new THREE.Color('#d9cf9c'), 0.6 * bump(at.x, 0.016)); } });
    p.ball(0.0145, 0.0115, 0.019, 0, 0.036, 0.013, '#9a9b70', { seg: 16, rings: 12 });
    [-1, 1].forEach((k) => {
      p.ball(0.0026, 0.0026, 0.0022, k * 0.009, 0.0405, 0.026, '#120d0a', { seg: 8, rings: 6 });
    });
  });

  // --- Head: calm, the eyes lowered, the third eye and lines of ash on the brow
  S.group([0, 0.722, 0.006], 0.73, null, () => {
    p.put(face(), BLUE, 0, 0, 0, { shade: body });
    S.orb([0.114, 0.146, 0.114], [0, 0.03, -0.032], HAIR, { seg: 30, rings: 22 });
    [-1, 1].forEach((k) => {
      p.ball(0.0235, 0.0105, 0.012, k * 0.04, 0.012, 0.0905, '#f6f3ee', { seg: 20, rings: 14 });
      p.ball(0.0092, 0.0085, 0.006, k * 0.0385, 0.0085, 0.0998, '#1c1214', { seg: 14, rings: 10 });
      p.ball(0.0258, 0.0098, 0.0142, k * 0.04, 0.0178, 0.0908, '#4a7ccb', { seg: 20, rings: 12, shade: body });
      S.tube([[k * 0.0145, 0.0085, 0.1035], [k * 0.03, 0.0138, 0.1062], [k * 0.05, 0.0138, 0.1002], [k * 0.071, 0.0115, 0.0828]], [0.0008, 0.0021, 0.0023, 0.0008], HAIR, { seg: 18, sides: 8 });
      S.tube([[k * 0.0165, 0.005, 0.1022], [k * 0.038, -0.0005, 0.1032], [k * 0.063, 0.0075, 0.09]], [0.0005, 0.0013, 0.0006], HAIR, { seg: 12, sides: 7 });
      S.tube([[k * 0.0125, 0.0355, 0.1045], [k * 0.036, 0.0465, 0.1005], [k * 0.061, 0.044, 0.086], [k * 0.079, 0.034, 0.07]], [0.0018, 0.0042, 0.0034, 0.0008], HAIR, { seg: 18, sides: 9 });
      p.ball(0.0084, 0.0064, 0.0078, k * 0.011, -0.0315, 0.1105, BLUE, { seg: 12, rings: 9, shade: body });
      p.ball(0.0125, 0.0285, 0.019, k * 0.1035, -0.002, 0.004, BLUE, { seg: 16, rings: 12, shade: body });
      // Rings in the ears
      p.ring(0.0185, 0.0048, k * 0.109, -0.045, 0.012, GOLD, { rot: [0, k * 0.9, 0], seg: 22, tube: 8 });
      p.ball(0.0068, 0.0068, 0.0068, k * 0.109, -0.065, 0.012, '#b3262a', { seg: 10, rings: 8 });
      // Locks falling behind and over the shoulders
      for (let i = 0; i < 5; i += 1) {
        const [d, b] = [i * 0.022, Math.sin(i * 2.3 + k) * 0.014];
        S.tube([[k * (0.085 + d * 0.2), 0.085, 0.028 - d], [k * (0.117 + b * 0.4), 0.0, 0.0 - d], [k * (0.126 + b), -0.1, -0.012 - d], [k * (0.15 + d * 0.5), -0.18, 0.018 - d], [k * (0.182 + b + d * 0.4), -0.245, 0.05 - d], [k * (0.178 + d * 0.8), -0.315 + d, 0.07 - d]], [0.018, 0.0195, 0.0185, 0.017, 0.013, 0.003], HAIR, { seg: 40, sides: 13, ripple: 0.16, folds: 3 });
      }
    });
    S.tube([[-0.0235, -0.0595, 0.0965], [-0.0075, -0.056, 0.104], [0, -0.0578, 0.1045], [0.0075, -0.056, 0.104], [0.0235, -0.0595, 0.0965]], [0.0008, 0.0036, 0.003, 0.0036, 0.0008], '#8d3f66', { seg: 20, sides: 9 });
    S.tube([[-0.019, -0.0625, 0.097], [0, -0.0672, 0.103], [0.019, -0.0625, 0.097]], [0.0008, 0.0048, 0.0008], '#a35079', { seg: 16, sides: 10 });
    [0.058, 0.069, 0.08].forEach((y, i) => S.tube([[-0.046, y - 0.001, 0.0935 - i * 0.004], [0, y, 0.1065 - i * 0.0045], [0.046, y - 0.001, 0.0935 - i * 0.004]], [0.0014, 0.0029, 0.0014], '#efece2', { seg: 18, sides: 8 }));
    p.ball(0.0062, 0.0148, 0.004, 0, 0.069, 0.1065, '#f6f0e2', { seg: 14, rings: 10 });
    p.ball(0.0034, 0.0058, 0.003, 0, 0.069, 0.1095, '#7a1e22', { seg: 10, rings: 8 });

    // Hair combed up from the brow and wound into the knot
    for (let i = 0; i < 17; i += 1) {
      const a = ((i / 16) * 1.24 - 0.12) * Math.PI;
      const [cx, sz] = [Math.cos(a), Math.sin(a)];
      S.tube([[cx * 0.1, 0.098 - 0.028 * Math.abs(cx), -0.018 + Math.max(0, sz) * 0.09 + Math.min(0, sz) * 0.12], [cx * 0.108, 0.13, -0.026 + sz * 0.112], [cx * 0.072, 0.172, -0.028 + sz * 0.074], [cx * 0.045, 0.19, -0.028 + sz * 0.045]], [0.003, 0.0135, 0.0145, 0.0105], i % 2 ? HAIR : '#32241f', { seg: 20, sides: 11 });
    }
    S.beads(Array.from({ length: 20 }, (_, i) => [Math.cos((i / 20) * Math.PI * 2) * 0.062, 0.192, -0.028 + Math.sin((i / 20) * Math.PI * 2) * 0.062]), 24, 0.0088, [BEAD, '#7a4526'], { closed: true });
    // The coil: a rope of hair climbing in narrowing turns
    const turns = 5.2;
    const coil = Array.from({ length: 68 }, (_, i) => {
      const t = i / 67;
      const r = mix(0.052, 0.006, t ** 0.85);
      const a = t * turns * Math.PI * 2;
      return [Math.cos(a) * r, 0.212 + t * 0.158, -0.028 + Math.sin(a) * r];
    });
    S.tube(coil, [0.0225, 0.022, 0.02, 0.0165, 0.012, 0.006], HAIR, { seg: 260, sides: 14, ripple: 0.13, folds: 5 });
    p.lathe([[0.058, 0.195], [0.056, 0.25], [0.034, 0.32], [0.004, 0.372]], 0, 0, -0.028, HAIR, { seg: 20 });
    S.beads(Array.from({ length: 20 }, (_, i) => [Math.cos((i / 20) * Math.PI * 2) * 0.051, 0.293, -0.028 + Math.sin((i / 20) * Math.PI * 2) * 0.051]), 20, 0.0074, [BEAD, '#7a4526'], { closed: true });
    // The crescent moon, and a marigold laid on the very top
    const moon = new THREE.Shape();
    moon.absarc(0, 0, 0.036, -2.5, 0.55, false);
    moon.absarc(-0.0105, 0.0135, 0.0315, 0.25, -2.2, true);
    const crescent = new THREE.ExtrudeGeometry(moon, { depth: 0.006, bevelEnabled: true, bevelSize: 0.0016, bevelThickness: 0.0016, bevelSegments: 2, curveSegments: 18 });
    crescent.setIndex(Array.from({ length: crescent.attributes.position.count }, (_, i) => i));
    p.put(crescent, '#f3ecc8', 0.052, 0.178, 0.068, { rot: [-0.35, 0.45, 0] });
    S.flower([0, 0.378, -0.028], 0.017, '#ec8a16', { turn: 1 });
    S.flower([0.012, 0.366, -0.012], 0.013, '#f6cf2c', { turn: 2 });
  });
}
