import * as THREE from 'three';
import { V, mix, clamp01, smooth, skin, mould, torso, airbrush, sculptor } from './sculpt.js';

/*
 * The Hanuman statue beside the main gate, after the photograph: orange body
 * blown with deeper red, antique gold crown, wine-coloured muzzle, blue stones
 * on the arms, an orange dhoti, flower garlands, one hand raised in blessing and
 * the other resting on the mace. Real metres, 4 m to the top of the crown,
 * standing on y = 0 and facing +z.
 */
const ORANGE = '#ee8234';
const DEEP = '#b8330f';
const LIGHT = '#ffb765';
const ANTIQUE = '#a87a2c';
const GOLD = '#c8982f';
const CLOTH = '#e2421b';
const CREASE = '#9c1f0c';
const HEM = '#d79a5a';
const PALM = '#de3f8c';
const MUZZLE = '#b41c4f';
const HAIR = '#1b1210';
const TEAL = '#2b7f78';
const BLUE = '#2456b4';
const RUBY = '#b01f2c';

export function buildHanuman(p, { mobile = false } = {}) {
  const S = sculptor(p, { fine: mobile ? 0.5 : 0.78 });
  const body = airbrush(DEEP, 0.85, LIGHT);
  const flesh = (points, radii, more) => S.tube(points, radii, ORANGE, { shade: body, seg: 34, sides: 26, ...more });
  const bump = (d, w) => Math.exp(-(d * d) / (w * w));

  // --- Legs, anklets and feet
  [-1, 1].forEach((k) => {
    flesh([[k * 0.25, 0.27, -0.02], [k * 0.25, 0.38, -0.026], [k * 0.25, 0.56, -0.05], [k * 0.25, 0.8, -0.005], [k * 0.245, 1.1, 0], [k * 0.22, 1.5, 0]], [0.05, 0.096, 0.148, 0.122, 0.165, 0.185]);
    S.orb([0.1, 0.13, 0.05], [k * 0.25, 0.82, 0.079], ORANGE, { shade: body });
    S.foot([k * 0.25, 0.156, -0.008], { toward: [k * 0.16, 0, 1], left: k > 0, size: 0.52, wide: 1.2, skin: ORANGE, shade: body, nail: '#f2c79a' });
    // Three rings at the ankle, the middle one of bells, and a band under the knee
    S.bangle([k * 0.25, 0.262, -0.02], [0, 1, 0], 0.076, 0.016, GOLD, { seg: 30 });
    S.bangle([k * 0.25, 0.332, -0.024], [0, 1, 0], 0.09, 0.013, ANTIQUE, { seg: 30 });
    for (let i = 0; i < 16; i += 1) {
      const a = (i / 16) * Math.PI * 2;
      p.ball(0.02, 0.024, 0.02, k * 0.25 + Math.cos(a) * 0.087, 0.297, -0.022 + Math.sin(a) * 0.087, GOLD, { seg: 9, rings: 7 });
    }
    S.bangle([k * 0.25, 0.7, -0.03], [0, 1, 0.05], 0.142, 0.014, ANTIQUE, { seg: 30 });
  });

  // --- The dhoti: wrapped round both legs, its folds running up to the knot in front
  const wrap = skin(44, S.count(150), (u, a, out) => {
    const front = Math.max(0, Math.sin(a));
    const hem = 0.92 - 0.13 * front ** 2 * Math.abs(Math.cos(a)) + 0.03 * Math.cos(a);
    const y = mix(1.96, hem, u);
    const legs = 1 - 0.16 * u * bump(Math.cos(a), 0.2) * front; // it dips between the thighs
    const [w, d] = [mix(0.37, 0.485, u ** 0.7) * legs, mix(0.265, 0.36, u ** 0.8) * legs];
    const fan = Math.cos(a) * (5.5 + 9 * (1 - u)) + u * 2.2 * Math.sign(Math.cos(a));
    const fold = Math.sin(fan * 3.1) * 0.6 + 0.4 * Math.sin(fan * 6.4 + 1.3);
    const r = 1 + (0.024 + 0.05 * u) * fold;
    out.set(Math.cos(a) * w * r, y + 0.012 * u * fold, Math.sin(a) * d * r);
  });
  const dark = new THREE.Color(CREASE);
  const hemTone = new THREE.Color(HEM);
  const cloth = (c, at, n, u, v) => {
    // Folds: darker where the cloth turns away, a border along the hem
    const round = new THREE.Vector3(at.x / 0.23, 0, at.z / 0.13).normalize();
    c.lerp(dark, clamp01((0.93 - n.dot(round)) * 1.8) * 0.75);
    if (v > 0.945) c.copy(hemTone).lerp(dark, v > 0.985 || v < 0.955 ? 0.5 : 0);
  };
  S.put(wrap, CLOTH, { shade: cloth });
  // The end of the cloth, pleated down the front with its border
  const pleats = skin(30, S.count(60), (u, a, out) => {
    const y = mix(1.94, 0.82, u);
    const w = mix(0.07, 0.15, u);
    const x = Math.cos(a) * w;
    out.set(x - 0.03 + 0.03 * Math.sin(u * 3), y - 0.03 * Math.abs(Math.cos(a * 3)) * u, mix(0.275, 0.375, u ** 0.7) + Math.sin(a) * 0.03 + 0.014 * Math.cos(x * 95) * (0.3 + u));
  });
  S.put(pleats, CLOTH, { shade: (c, at, n, u, v) => {
    c.lerp(dark, clamp01(0.5 - Math.cos(at.x * 95) * 0.5) * 0.55);
    if (v > 0.95 || Math.abs(at.x + 0.03 - 0.03 * Math.sin(v * 3)) > mix(0.052, 0.12, v)) c.copy(hemTone);
  } });

  // --- Chest and belly, with the belt
  S.put(torso([[0.335, 0.25, 1.86], [0.32, 0.235, 2.0], [0.335, 0.235, 2.14], [0.41, 0.262, 2.32], [0.455, 0.27, 2.48], [0.44, 0.235, 2.6], [0.31, 0.18, 2.7], [0.17, 0.145, 2.77], [0.125, 0.125, 2.83]], { chest: 2.47, navel: 2.06, size: 2.3 }), ORANGE, { shade: body });
  [-1, 1].forEach((k) => S.orb([0.02, 0.02, 0.012], [k * 0.2, 2.42, 0.305], '#a8431f', { seg: 10, rings: 7 }));
  p.lathe([[0.335, 1.885], [0.36, 1.89], [0.372, 1.93], [0.36, 1.97], [0.335, 1.975]], 0, 0, 0, GOLD, { scale: [1, 1, 0.76], seg: S.count(60) });
  S.beads(Array.from({ length: 24 }, (_, i) => [Math.cos((i / 24) * Math.PI * 2) * 0.366, 1.9, Math.sin((i / 24) * Math.PI * 2) * 0.279]), 64, 0.012, [GOLD, ANTIQUE], { closed: true });
  S.gem([0, 1.93, 0.29], [0, 0, 1], 0.055, RUBY, GOLD, { dots: 14 });
  [-1, 1].forEach((k) => S.scroll([k * 0.12, 1.93, 0.272], [k * 0.35, 0, 1], 0.036, ANTIQUE, { flip: k }));
  // A chain round the ribs
  S.beads(Array.from({ length: 24 }, (_, i) => [Math.cos((i / 24) * Math.PI * 2) * 0.375, 2.21, Math.sin((i / 24) * Math.PI * 2) * 0.262]), 70, 0.013, [GOLD, ANTIQUE], { closed: true });
  flesh([[0, 2.7, -0.03], [0, 2.86, 0], [0, 2.98, 0.02]], [0.155, 0.128, 0.135], { seg: 16 });

  // Necklaces: a collar, a broad plate of scrolls, and strings below it
  const drop = (w, top, low, z0, z1) => [[-w, top, z0], [-w * 0.8, mix(top, low, 0.5), mix(z0, z1, 0.75)], [0, low, z1], [w * 0.8, mix(top, low, 0.5), mix(z0, z1, 0.75)], [w, top, z0]];
  S.bangle([0, 2.79, 0.01], [0, 1, 0.25], 0.142, 0.02, GOLD, { seg: 34 });
  S.beads(drop(0.17, 2.76, 2.6, 0.08, 0.245), 30, 0.017, [GOLD, RUBY, GOLD]);
  S.tube(drop(0.21, 2.74, 2.51, 0.08, 0.285), [0.014, 0.026, 0.034, 0.026, 0.014], ANTIQUE, { seg: 34, sides: 10 });
  S.beads(drop(0.225, 2.74, 2.46, 0.08, 0.305), 32, 0.014, GOLD);
  S.beads(drop(0.24, 2.74, 2.3, 0.08, 0.305), 44, 0.0125, [GOLD, '#efe6cf']);
  S.gem([0, 2.43, 0.312], [0, 0.05, 1], 0.05, TEAL, GOLD, { dots: 12 });
  S.gem([0, 2.27, 0.3], [0, 0, 1], 0.04, RUBY, GOLD, { dots: 10 });
  [-1, 1].forEach((k) => {
    S.scroll([k * 0.085, 2.5, 0.318], [k * 0.2, 0.05, 1], 0.036, GOLD, { flip: k });
    S.scroll([k * 0.155, 2.565, 0.282], [k * 0.45, 0.1, 1], 0.03, GOLD, { flip: k, turn: 1 });
    S.scroll([k * 0.06, 2.35, 0.315], [k * 0.2, 0, 1], 0.026, ANTIQUE, { flip: k, turn: 3 });
  });

  // --- Arms, with gold on the shoulders, stones above the elbows and bangles
  const arm = (a, b, c) => {
    const k = Math.sign(a[0]);
    const run = (from, to, t) => from.map((n, i) => mix(n, to[i], t));
    const dir = (from, to) => to.map((n, i) => n - from[i]);
    flesh([run(a, b, -0.12), run(a, b, 0.22), run(a, b, 0.52), run(a, b, 0.86), b, run(b, c, 0.28), run(b, c, 0.66), run(b, c, 0.93)], [0.13, 0.15, 0.133, 0.112, 0.104, 0.113, 0.08, 0.05], { seg: 56, sides: 28 });
    // Shoulder piece
    const up = dir(b, a);
    const cap = run(a, b, 0.05);
    const outward = [k, 0.35, 0.25];
    S.bangle(run(a, b, 0.16), up, 0.155, 0.022, ANTIQUE, { seg: 36, wide: 1.5 });
    S.beads(Array.from({ length: 20 }, (_, i) => {
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), V(up).normalize());
      return new THREE.Vector3(Math.cos((i / 20) * Math.PI * 2) * 0.16, Math.sin((i / 20) * Math.PI * 2) * 0.16, 0).applyQuaternion(q).add(V(run(a, b, 0.24))).toArray();
    }), 40, 0.013, GOLD, { closed: true });
    S.gem([cap[0] + k * 0.146, cap[1] + 0.045, cap[2] + 0.045], outward, 0.04, RUBY, GOLD, { dots: 10 });
    [-1, 1].forEach((side) => S.scroll([cap[0] + k * 0.108, cap[1] + 0.058, cap[2] + side * 0.08 + 0.02], [k * 0.8, 0.5, side * 0.6], 0.042, GOLD, { flip: side * k }));
    // Armlet with its blue stone
    const at = run(a, b, 0.6);
    S.bangle(at, up, 0.132, 0.022, GOLD, { seg: 34, wide: 1.5 });
    [0.53, 0.67].forEach((t) => S.bangle(run(a, b, t), up, 0.133, 0.011, ANTIQUE, { seg: 34 }));
    const face = new THREE.Vector3(k * 0.62, 0, 0.78);
    face.addScaledVector(V(up).normalize(), -face.dot(V(up).normalize())).normalize();
    const spot = (s, h) => V(at).addScaledVector(face, 0.14 + (h || 0)).add(new THREE.Vector3(0, 0, 0).crossVectors(V(up).normalize(), face).multiplyScalar(s)).toArray();
    S.gem(spot(0, 0.012), face.toArray(), 0.05, BLUE, GOLD, { tall: 0.8, dots: 14 });
    [-1, 1].forEach((side) => S.scroll(spot(side * 0.088, -0.012), face.clone().add(new THREE.Vector3(0, 0, 0).crossVectors(V(up).normalize(), face).multiplyScalar(side * 0.7)).toArray(), 0.034, GOLD, { flip: side }));
    [[0.7, 0.1, 0.012, ANTIQUE], [0.765, 0.094, 0.017, GOLD], [0.83, 0.089, 0.012, ANTIQUE], [0.885, 0.085, 0.016, GOLD]].forEach(([t, r, thick, tone]) => S.bangle(run(b, c, t), dir(b, c), r, thick, tone, { seg: 28 }));
  };
  arm([0.55, 2.52, 0], [0.7, 1.98, 0.06], [0.57, 1.72, 0.49]);
  S.group([0.565, 1.7, 0.515], 2.35, null, () => S.hand([0, 0, 0], [-0.08, -0.94, 0.3], [0, -0.3, -0.95], { skin: ORANGE, shade: body, curl: 0.34, spread: 0.3, flip: -1, full: 1.12, nails: '#f6d3a8', ring: GOLD }));
  arm([-0.55, 2.52, 0], [-0.75, 2.04, 0.1], [-0.8, 2.33, 0.46]);
  S.group([-0.8, 2.345, 0.47], 2.35, null, () => S.hand([0, 0, 0], [0.02, 1, 0.1], [0.05, -0.1, 1], { skin: ORANGE, shade: body, inner: PALM, spread: 0.35, flip: 1, full: 1.12, nails: '#f6d3a8', ring: GOLD }));

  // --- Garlands: rolled petals in blue, violet and green, then marigolds to the thighs
  const loop = (w, top, low, z0, z1) => [[-w * 0.86, top, z0 - 0.1], [-w, mix(top, low, 0.3), mix(z0, z1, 0.7)], [-w * 0.8, mix(top, low, 0.75), z1], [0, low, z1 + 0.02], [w * 0.8, mix(top, low, 0.75), z1], [w, mix(top, low, 0.3), mix(z0, z1, 0.7)], [w * 0.86, top, z0 - 0.1]];
  const thick = new THREE.CatmullRomCurve3(loop(0.24, 2.76, 1.98, 0.14, 0.315).map(V));
  const bands = [[0, '#6b55b0'], [0.1, '#3f63b4'], [0.18, '#4e9a5a'], [0.25, '#c9a53a'], [0.29, '#7d3f94'], [0.42, '#3f63b4'], [0.5, '#4e9a5a']];
  const petals = S.count(210);
  for (let i = 0; i < petals; i += 1) {
    const t = i / (petals - 1);
    const q = thick.getPointAt(t);
    const half = t < 0.5 ? t : 1 - t;
    const tone = bands.filter(([from]) => half >= from).pop()[1];
    // Petals set round the string in a spiral
    const a = i * 2.4;
    const d = thick.getTangentAt(t);
    const side = new THREE.Vector3(0, 0, 1).addScaledVector(d, -d.z).normalize();
    const other = new THREE.Vector3().crossVectors(d, side);
    q.addScaledVector(side, Math.cos(a) * 0.024).addScaledVector(other, Math.sin(a) * 0.024);
    p.ball(0.03, 0.021, 0.03, q.x, q.y, q.z, tone, { seg: 8, rings: 6, rot: [a, i, 0], shade: (c, v) => c.multiplyScalar(0.75 + 0.35 * Math.abs(v.y)) });
  }
  S.garland(loop(0.33, 2.74, 1.38, 0.13, 0.42), S.count(82), 0.036, ['#ec8a16', '#ec8a16', '#e8761a', '#f6cf2c', '#ec8a16', '#7a2c1a'], { each: 2 });
  [[0, 1.33, 0.44, '#c8262c', 0.045], [0, 1.27, 0.445, '#f6cf2c', 0.034], [0, 1.215, 0.445, '#ee7d18', 0.028], [0, 1.17, 0.445, '#c8262c', 0.02]].forEach(([x, y, z, c, r], i) => S.flower([x, y, z], r, c, { turn: i }));

  // The head and crown together, set on the neck
  S.group([0, 0.3, 0], 0.895, null, () => {
    // --- Head: the broad muzzle grows out of the face
    const wine = new THREE.Color(MUZZLE);
    const wineDeep = new THREE.Color('#6d0c30');
    const headShade = (c, at, n) => {
      body(c, at, n);
      const y = at.y / 0.31;
      const x = at.x / 0.25;
      const m = smooth(0.11, 0.22, at.z) * (1 - smooth(0.76, 1.02, Math.hypot(x / 0.74, (y + 0.4) / 0.44)));
      c.lerp(wine, m).lerp(wineDeep, m * clamp01(0.75 * Math.max(0, -n.y) + 0.5 * (1 - n.z)));
      c.lerp(wineDeep, 0.8 * m * bump(y + 0.55 - 0.3 * x * x, 0.05) * bump(x, 0.5)); // the line of the lips
      c.lerp(new THREE.Color(DEEP), 0.55 * bump(Math.abs(x) - 0.42, 0.2) * bump(y - 0.24, 0.17) * (at.z > 0 ? 1 : 0)); // sockets
    };
    const head = mould(S.count(120), S.count(90), (v) => {
      const { x, y, z } = v;
      const f = Math.max(0, z);
      const jaw = y < 0 ? 1 - 0.13 * (-y) ** 1.8 : 1;
      let out = z * 0.255;
      out += f * 0.13 * bump(x, 0.5) * bump(y + 0.42, 0.34); // muzzle
      out += f * 0.036 * bump(x, 0.2) * bump(y + 0.2, 0.12); // nose
      out += f * 0.026 * bump(Math.abs(x) - 0.27, 0.17) * bump(y + 0.4, 0.17); // cheeks of the muzzle
      out -= f * 0.036 * bump(y + 0.55 - 0.3 * x * x, 0.045) * bump(x, 0.45); // the mouth
      out += f * 0.022 * bump(y + 0.67, 0.08) * bump(x, 0.3); // lower lip
      out -= f * 0.028 * bump(Math.abs(x) - 0.42, 0.18) * bump(y - 0.16, 0.13); // sockets
      out += f * 0.022 * bump(y - 0.36, 0.09) * bump(Math.abs(x) - 0.3, 0.3); // brow
      v.set(x * 0.25 * jaw * (1 + 0.06 * bump(y + 0.4, 0.3) * f), y * 0.31, out);
    });
    p.put(head, ORANGE, 0, 3.08, 0.03, { shade: headShade });
    S.orb([0.268, 0.31, 0.25], [0, 3.1, -0.045], HAIR, { seg: 34, rings: 24 });
    [-1, 1].forEach((k) => {
      // Nostrils and the line of the lips
      p.ball(0.016, 0.011, 0.012, k * 0.032, 3.002, 0.412, '#3d0719', { seg: 10, rings: 7 });
      // Eyes: large, long and lined with black
      p.ball(0.055, 0.03, 0.03, k * 0.103, 3.135, 0.243, '#fbf5e8', { seg: 22, rings: 15, rot: [0, k * 0.3, k * 0.1] });
      p.ball(0.0245, 0.0262, 0.014, k * 0.1, 3.136, 0.267, '#4a2410', { seg: 18, rings: 12 });
      p.ball(0.0135, 0.0145, 0.009, k * 0.1, 3.136, 0.2755, '#0b0706', { seg: 12, rings: 8 });
      p.ball(0.0052, 0.0052, 0.004, k * 0.1 + 0.008, 3.146, 0.2835, '#ffffff', { seg: 7, rings: 5 });
      S.tube([[k * 0.043, 3.127, 0.274], [k * 0.075, 3.16, 0.278], [k * 0.12, 3.166, 0.262], [k * 0.172, 3.146, 0.215]], [0.003, 0.0068, 0.0075, 0.003], HAIR, { seg: 20, sides: 8 });
      S.tube([[k * 0.045, 3.122, 0.272], [k * 0.095, 3.104, 0.272], [k * 0.155, 3.128, 0.232]], [0.002, 0.0042, 0.002], HAIR, { seg: 16, sides: 7 });
      S.tube([[k * 0.03, 3.198, 0.284], [k * 0.09, 3.228, 0.27], [k * 0.15, 3.22, 0.232], [k * 0.192, 3.188, 0.185]], [0.006, 0.012, 0.009, 0.002], HAIR, { seg: 20, sides: 9 });
      // Ears with bell drops
      const ear = mould(18, 14, (v) => {
        const cup = v.z > 0 ? 0.55 * bump(Math.hypot(v.x, v.y), 0.6) : 0;
        v.set(v.x * 0.05, v.y * 0.088, v.z * 0.03 - cup * 0.03);
      });
      p.put(ear, ORANGE, k * 0.262, 3.09, 0.02, { rot: [0, k * 1.05, 0], shade: body });
      S.gem([k * 0.284, 3.005, 0.04], [k, 0, 0.6], 0.025, RUBY, GOLD, { dots: 8, tall: 1 });
      p.lathe([[0.008, 0], [0.022, -0.012], [0.03, -0.035], [0.05, -0.06], [0.053, -0.075], [0.044, -0.078]], k * 0.287, 2.98, 0.04, GOLD, { seg: S.count(20) });
      for (let i = 0; i < 10; i += 1) p.ball(0.009, 0.011, 0.009, k * 0.287 + Math.cos(i * 0.628) * 0.047, 2.896, 0.04 + Math.sin(i * 0.628) * 0.047, '#efe6cf', { seg: 7, rings: 5 });
      // Locks of hair waving down on the shoulders
      for (let i = 0; i < 5; i += 1) {
        const [d, b] = [i * 0.05, Math.sin(i * 2.1) * 0.018];
        S.tube([[k * (0.215 + d * 0.15), 3.2, 0.03 - d], [k * (0.265 + b), 3.0, -0.02 - d], [k * (0.245 + d * 0.3), 2.86, -0.01 - d + b], [k * (0.315 + d * 0.2), 2.74, 0.05 - d], [k * (0.33 + b), 2.6 + d * 0.5, 0.1 - d], [k * (0.3 + d * 0.3), 2.52 + d * 0.6, 0.13 - d]], [0.05, 0.05, 0.045, 0.045, 0.034, 0.006], HAIR, { seg: 34, sides: 14, ripple: 0.12, folds: 4 });
      }
    });
    // The mark on the brow
    S.tube([[-0.034, 3.3, 0.262], [-0.024, 3.235, 0.287], [0, 3.212, 0.294], [0.024, 3.235, 0.287], [0.034, 3.3, 0.262]], [0.007, 0.0085, 0.0085, 0.0085, 0.007], '#fbf3e2', { seg: 20, sides: 8 });
    S.tube([[0, 3.3, 0.27], [0, 3.225, 0.295]], [0.005, 0.0075], '#c21f2b', { seg: 8, sides: 8 });

    // --- The crown: tiers of dark old gold, scrolls, and green and red stones
    p.lathe([[0.262, 3.235], [0.292, 3.245], [0.3, 3.28], [0.292, 3.315], [0.302, 3.33], [0.312, 3.36], [0.3, 3.385], [0.268, 3.4], [0.285, 3.47], [0.292, 3.55], [0.275, 3.63], [0.232, 3.69], [0.222, 3.71], [0.23, 3.725], [0.205, 3.75], [0.168, 3.775], [0.16, 3.79], [0.168, 3.803], [0.14, 3.825], [0.095, 3.848], [0.088, 3.865], [0.098, 3.88], [0.07, 3.905], [0.035, 3.925], [0.028, 3.945], [0.04, 3.965], [0.026, 3.99], [0, 4.02]], 0, 0, 0, ANTIQUE, { seg: S.count(64) });
    [[0.302, 3.262, 70, 0.0125], [0.312, 3.345, 70, 0.0125], [0.232, 3.722, 48, 0.0115], [0.17, 3.8, 36, 0.0105]].forEach(([r, y, n, size]) => S.beads(Array.from({ length: 24 }, (_, i) => [Math.cos((i / 24) * Math.PI * 2) * r, y, Math.sin((i / 24) * Math.PI * 2) * r]), S.count(n), size, [GOLD, GOLD, '#d8c48a'], { closed: true }));
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      const [sx, cz] = [Math.sin(a), Math.cos(a)];
      // Pointed leaves standing on the band, stones and scrolls between them
      p.put(mould(12, 12, (v) => v.set(v.x * 0.058 * (1 - Math.max(0, v.y) * 0.65), v.y * 0.085, v.z * 0.018)), GOLD, sx * 0.302, 3.45, cz * 0.302, { rot: [-0.08, a, 0] });
      p.ball(0.02, 0.03, 0.012, sx * 0.32, 3.44, cz * 0.32, i % 2 ? TEAL : RUBY, { seg: 10, rings: 8, rot: [0, a, 0] });
      const b = a + Math.PI / 12;
      S.scroll([Math.sin(b) * 0.296, 3.545, Math.cos(b) * 0.296], [Math.sin(b), 0, Math.cos(b)], 0.046, GOLD, { flip: i % 2 ? 1 : -1 });
      S.scroll([sx * 0.262, 3.645, cz * 0.262], [sx, 0.5, cz], 0.03, GOLD, { flip: i % 2 ? 1 : -1, turn: 2 });
    }
    // The tall piece in front
    p.put(mould(20, 18, (v) => v.set(v.x * 0.125 * (1 - Math.max(0, v.y) * 0.55), v.y * 0.17, v.z * 0.03)), ANTIQUE, 0, 3.52, 0.292, { rot: [-0.06, 0, 0] });
    S.gem([0, 3.47, 0.325], [0, 0, 1], 0.05, TEAL, GOLD, { dots: 14, tall: 1.4 });
    S.gem([0, 3.61, 0.31], [0, 0.15, 1], 0.024, RUBY, GOLD, { dots: 8 });
    [-1, 1].forEach((k) => S.scroll([k * 0.09, 3.5, 0.315], [k * 0.3, 0, 1], 0.036, GOLD, { flip: k }));
  });

  // --- The tail, up behind the shoulder and over to the crown
  flesh([[0, 1.9, -0.1], [0.12, 1.82, -0.32], [0.42, 1.9, -0.42], [0.66, 2.3, -0.42], [0.74, 2.85, -0.34], [0.72, 3.35, -0.28], [0.58, 3.66, -0.24], [0.38, 3.72, -0.2], [0.24, 3.66, -0.17]], [0.095, 0.095, 0.098, 0.096, 0.09, 0.084, 0.075, 0.062, 0.04], { seg: 60, sides: 20 });

  // --- The mace, head down: a lobed ball of scrolls under a ringed handle
  const [mx, mz] = [0.54, 0.47];
  const globe = skin(40, S.count(108), (u, a, out) => {
    const r = [0.0, 0.1, 0.17, 0.25, 0.302, 0.32, 0.31, 0.27, 0.195, 0.135, 0.135, 0.09];
    const k = u * (r.length - 1);
    const n = Math.min(r.length - 2, Math.floor(k));
    const e = k - n;
    const lobe = Math.sin(Math.min(1, u * 1.15) * Math.PI);
    const q = mix(r[n], r[n + 1], e * e * (3 - 2 * e)) * (1 + 0.045 * lobe * Math.abs(Math.cos(a * 6)));
    out.set(mx + Math.cos(a) * q, 0.01 + u * 0.72, mz + Math.sin(a) * q);
  });
  S.put(globe, ANTIQUE, { shade: (c, at) => c.lerp(new THREE.Color('#d8a53a'), 0.55 * smooth(0.2, 0.31, Math.hypot(at.x - mx, at.z - mz))) });
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const at = (r, y) => [mx + Math.sin(a) * r, y, mz + Math.cos(a) * r];
    S.scroll(at(0.322, 0.375), [Math.sin(a), 0.1, Math.cos(a)], 0.055, GOLD, { flip: i % 2 ? 1 : -1 });
    S.scroll(at(0.292, 0.225), [Math.sin(a), -0.6, Math.cos(a)], 0.036, GOLD, { flip: i % 2 ? -1 : 1, turn: 2 });
    p.ball(0.02, 0.04, 0.012, ...at(0.262, 0.485), GOLD, { rot: [-0.7, a, 0], seg: 10, rings: 8 });
  }
  p.lathe([[0.085, 0.7], [0.1, 0.72], [0.1, 0.75], [0.078, 0.77], [0.074, 1.0], [0.09, 1.015], [0.09, 1.045], [0.072, 1.06], [0.069, 1.3], [0.086, 1.315], [0.086, 1.345], [0.067, 1.36], [0.064, 1.5], [0.08, 1.52], [0.074, 1.57], [0.03, 1.6], [0, 1.605]], mx, 0, mz, GOLD, { seg: S.count(30) });
  [0.735, 1.03, 1.33].forEach((y, j) => S.beads(Array.from({ length: 16 }, (_, i) => [mx + Math.cos((i / 16) * Math.PI * 2) * (0.103 - j * 0.007), y, mz + Math.sin((i / 16) * Math.PI * 2) * (0.103 - j * 0.007)]), 26, 0.0095, '#dcb95a', { closed: true }));
}
