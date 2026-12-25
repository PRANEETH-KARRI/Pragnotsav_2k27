import * as THREE from 'three';
import { V, mix, clamp01, skin, limb, mould, face, airbrush, sculptor } from './sculpt.js';

/*
 * The Saraswati statue in the entrance hall, after the photographs from all
 * four sides: seated on her swan in a cream and green sari, the veena across
 * her lap, long hair down her back and a disc behind the crown.
 * Real metres, 1.78 m high, standing on y = 0 and facing +z.
 */
const SKIN = '#e99f6c';
const FLUSH = '#b8401f';
const GOLD = '#d3a03a';
const DEEP = '#a87a24';
const GREEN = '#2f7050';
const CREAM = '#efe7c4';
const FOLD = '#dcd2a0';
const BLOUSE = '#bb2f30';
const HAIR = '#1d1615';
const SWAN = '#e4dcee';
const BLUE = '#34619a';

const bump = (d, w) => Math.exp(-(d * d) / (w * w));

/* The sari falling over the hanging leg, in pleats that open towards the hem. It parts over the foot. */
const PARTING = 0.085; // where along x
function fall(from, to, rows, columns) {
  const [top, hem] = [V([-0.03, 0.7, 0.35]), V([0.01, 0.045, 0.4])];
  return skin(rows, columns, (u, a, out) => {
    const v = mix(from, to, u);
    out.lerpVectors(top, hem, v);
    const r = mix(0.142, 0.205, v ** 0.9);
    const front = 0.35 + 0.65 * Math.max(0, Math.sin(a)); // the pleats are gathered in front
    const crease = Math.cos(17 * a + Math.sin(v * 5) * 0.7) + 0.35 * Math.cos(34 * a + 1);
    const k = 1 + 0.085 * v ** 0.7 * front * crease;
    out.x += Math.cos(a) * r * k;
    out.z += Math.sin(a) * r * k * 0.92;
    out.y += Math.cos(17 * a) * 0.008 * v * front;
    if (Math.sin(a) > 0) out.y += 0.185 * v ** 6 * Math.sin(a) * bump(out.x - PARTING, 0.07);
  });
}

export function buildSaraswati(p, { mobile = false } = {}) {
  const S = sculptor(p, { fine: mobile ? 0.72 : 1, rough: mobile ? 1.25 : 1 });
  const { put, orb, beads, bangle } = S;
  const tint = (hex) => new THREE.Color(hex);
  const flesh = airbrush(FLUSH, 0.6, '#ffd2a4');
  const soft = airbrush('#c9562e', 0.36, '#ffd6ac');
  // Folds of cloth: shadow where it turns in, and fine yellow lines along the pleats
  const [shadow, straw, plum, mint, white] = ['#7d6a30', '#dcbc2c', '#6d4ba6', '#3f9270', '#fbf8ff'].map(tint);
  const silk = (c, at, n, u, v) => {
    c.lerp(shadow, 0.55 * clamp01(0.62 - n.z * 0.75 - n.y * 0.35));
    c.lerp(straw, 0.75 * clamp01(Math.sin(u * Math.PI * 36 + Math.sin(v * 7) * 0.8) * 2.2 - 0.9));
  };
  const deepen = (c, at, n) => c.multiplyScalar(0.62 + 0.5 * clamp01(n.z * 0.6 + n.y * 0.45 + 0.35));
  const TONE = { [SKIN]: flesh, [CREAM]: silk, [GREEN]: deepen, [BLOUSE]: deepen };
  const tube = (points, radii, colour, more = {}) => S.tube(points, radii, colour, { shade: TONE[colour], ...more });

  // --- The swan: breast and neck to one side, plumes curling up on the other
  // Its down is brushed on in rows of small lilac strokes
  const down = (long, round, strong = 1) => (c, at, n, u, v) => {
    const row = v * long;
    const across = (u * round + (Math.floor(row) % 2) * 0.5) % 1;
    const r = row % 1;
    const rim = bump(r - 0.86 + 1.5 * (across - 0.5) ** 2, 0.16);
    c.lerp(white, 0.5 * clamp01(n.y * 0.6 + n.z * 0.5)).lerp(plum, 0.5 * strong * rim + 0.34 * clamp01(-n.y));
  };
  orb([0.6, 0.25, 0.36], [0.02, 0.27, -0.02], SWAN, { seg: 104, rings: 70, shade: down(13, 26) });
  orb([0.225, 0.31, 0.26], [-0.42, 0.32, 0.06], SWAN, { seg: 88, rings: 64, shade: down(13, 19) });
  // The neck stands up slim, bows over at the top and carries the head out in front
  tube([[-0.42, 0.36, 0.08], [-0.49, 0.51, 0.115], [-0.505, 0.655, 0.14], [-0.522, 0.765, 0.16], [-0.562, 0.845, 0.178], [-0.63, 0.866, 0.193], [-0.7, 0.85, 0.203]], [0.218, 0.152, 0.089, 0.067, 0.056, 0.05, 0.052], SWAN, { seg: 150, sides: 76, shade: down(23, 11, 0.55) });
  // The collar: a ribbed gold strap round the foot of the neck, high at the back and low in front
  const strap = [[-0.61, 0.3, -0.03], [-0.646, 0.31, 0.09], [-0.614, 0.335, 0.2], [-0.542, 0.378, 0.284], [-0.468, 0.436, 0.303], [-0.4, 0.515, 0.262], [-0.345, 0.6, 0.18]];
  S.tube(strap, [0.02, 0.021, 0.021, 0.02], GOLD, { seg: 150, sides: 14, along: (t) => 1 + 0.07 * Math.cos(t * 260) });
  [-1, 1].forEach((k) => S.tube(strap.map(([x, y, w]) => [x - k * 0.011, y + k * 0.019, w - (k > 0 ? 0.004 : 0)]), [0.007, 0.007], '#5b3a1c', { seg: 60, sides: 8 }));

  // The head looks along -x and a little to the front: small and round, the bill pointing down
  S.group([-0.722, 0.838, 0.206], 1, [0, 0.16, 0], () => {
    const bill = (v) => clamp01(-v.x * 0.5 - v.y * 0.87); // 1 where the bill sits
    const eye = [0.006, 0.007]; // x, y
    p.put(mould(64, 48, (v) => {
      const d = bill(v);
      v.set(v.x * 0.072 - 0.007 * d * d, v.y * 0.077 - 0.01 * d * d, v.z * 0.062 * (1 - 0.34 * d ** 3));
      v.x += 0.007 * bump(v.x - 0.04, 0.035) * bump(v.y + 0.035, 0.03); // the cheek
    }), SWAN, 0, 0, 0, { shade: (c, at, n) => {
      const round = Math.hypot(at.x - eye[0], (at.y - eye[1]) * 1.1);
      c.lerp(white, 0.35 * clamp01(n.y * 0.5 + Math.abs(n.z) * 0.5));
      c.lerp(plum, clamp01(0.55 * bump(round - 0.02, 0.013) + 0.4 * bump(at.x + 0.056, 0.022) + 0.22 * clamp01(-n.y)));
    } });
    // A tuft of short feathers combed back over the crown
    [-0.024, -0.012, 0, 0.012, 0.024].forEach((w, i) => {
      const k = 1 - Math.abs(w) * 14;
      S.tube([[-0.062, 0.024, w * 0.8], [-0.045, 0.055, w], [-0.018, 0.073 + k * 0.004, w * 1.1], [0.01, 0.079 + k * 0.009, w * 1.2]], [0.006, 0.0115, 0.015, 0.009], i % 2 ? '#8d7fa6' : '#a99cc0', { seg: 26, sides: 12 });
    });
    // The bill, upper half over the lower, with the dark line of the mouth between them
    const flat = (points, radii, colour, wide, shade) => {
      const geo = limb(points, radii, { seg: 40, sides: 26 });
      geo.scale(1, 1, wide);
      geo.computeVertexNormals();
      p.put(geo, colour, 0, 0, 0, { shade });
    };
    const red = (c, at, n) => c.lerp(tint('#ee8a63'), 0.5 * clamp01(-n.x * 0.8 + n.y * 0.4)).lerp(tint('#8d2c1c'), 0.45 * clamp01(-n.y));
    flat([[-0.028, -0.036, 0], [-0.046, -0.078, 0], [-0.064, -0.118, 0], [-0.077, -0.148, 0]], [0.0245, 0.0205, 0.0145, 0.0105], '#cf4a2e', 1.25, red);
    flat([[-0.014, -0.05, 0], [-0.033, -0.09, 0], [-0.052, -0.122, 0], [-0.066, -0.145, 0]], [0.021, 0.0165, 0.0115, 0.007], '#a93a25', 1.2, red);
    [-1, 1].forEach((k) => {
      S.tube([[-0.012, -0.062, k * 0.0285], [-0.034, -0.094, k * 0.0225], [-0.053, -0.122, k * 0.0155], [-0.069, -0.146, k * 0.01]], [0.0022, 0.0022, 0.0016], '#5a1d14', { seg: 18, sides: 7 });
      p.ball(0.0028, 0.0065, 0.0022, -0.053, -0.079, k * 0.0195, '#6e2416', { seg: 9, rings: 6, rot: [0, 0, -0.42] });
    });
    // Painted eyes, as on the statue: long and dark, drawn out to the back, a thin brow over them
    const on = (x, y, lift = 0) => 0.062 * Math.sqrt(Math.max(0, 1 - (x / 0.072) ** 2 - (y / 0.077) ** 2)) + lift;
    [-1, 1].forEach((k) => {
      const line = (points, radii, colour, lift) => S.tube(points.map(([x, y]) => [x, y, k * on(x, y, lift)]), radii, colour, { seg: 22, sides: 8 });
      const [ex, ey] = eye;
      p.ball(0.0185, 0.0125, 0.005, ex, ey, k * on(ex, ey, -0.001), '#f6f1ea', { seg: 20, rings: 12, rot: [0, k * 0.42, 0.42] });
      p.ball(0.0098, 0.0108, 0.005, ex - 0.002, ey - 0.001, k * on(ex - 0.002, ey, 0.0015), '#1b1512', { seg: 18, rings: 12, rot: [0, k * 0.4, 0] });
      p.ball(0.0028, 0.0028, 0.002, ex - 0.005, ey + 0.004, k * on(ex - 0.005, ey, 0.0062), '#ffffff', { seg: 8, rings: 6 });
      line([[ex - 0.02, ey - 0.012], [ex - 0.013, ey + 0.006], [ex, ey + 0.0135], [ex + 0.014, ey + 0.0155], [ex + 0.028, ey + 0.021]], [0.0018, 0.0038, 0.0042, 0.0014], HAIR, 0.002);
      line([[ex - 0.02, ey - 0.012], [ex - 0.006, ey - 0.0135], [ex + 0.01, ey - 0.005], [ex + 0.018, ey + 0.012]], [0.0012, 0.0019, 0.001], HAIR, 0.002);
      line([[ex - 0.031, ey + 0.002], [ex - 0.024, ey + 0.02], [ex - 0.008, ey + 0.0295], [ex + 0.01, ey + 0.031]], [0.0009, 0.0017, 0.0008], '#4a3f58', 0.0008);
    });
  });
  // Webbed feet: a scaly shank, three jointed toes with claws, and the skin stretched between them
  const horn = (c, at, n) => c.lerp(tint('#b0523f'), 0.45 * clamp01(-n.y + 0.25) + 0.22 * bump(((at.z * 78) % 1) - 0.5, 0.16)).lerp(tint('#f3b9a0'), 0.35 * clamp01(n.y));
  [[-0.52, -0.1], [-0.33, 0.12]].forEach(([x, turn]) => {
    const heel = [x, 0.05, 0.245];
    const out = (a, r, y) => [x + Math.sin(a + turn) * r, y, 0.245 + Math.cos(a + turn) * r];
    const toes = [[-0.52, 0.132], [0, 0.156], [0.52, 0.132]];
    tube([[x, 0.15, 0.2], [x, 0.09, 0.232], heel], [0.03, 0.02, 0.023], '#dd8f78', { seg: 18, sides: 18, shade: horn });
    toes.forEach(([a, len]) => {
      tube([heel, out(a, len * 0.36, 0.041), out(a, len * 0.7, 0.026), out(a, len, 0.013)], [0.0185, 0.0145, 0.0125, 0.008], '#dd8f78', { seg: 34, sides: 18, along: (t) => 1 + 0.16 * bump(t - 0.4, 0.07) + 0.18 * bump(t - 0.72, 0.06), shade: horn });
      tube([out(a, len * 0.99, 0.014), out(a, len * 1.07, 0.011), out(a, len * 1.13, 0.003)], [0.0066, 0.0048, 0.001], '#6b3a30', { seg: 10, sides: 10 });
    });
    put(skin(14, 60, (u, w, q) => {
      // A thin sheet, scalloped between the toe tips
      const a = Math.cos(w) * 0.52;
      const edge = 0.142 - 0.034 * Math.sin(Math.abs(a / 0.52) * Math.PI) ** 0.8;
      const r = 0.012 + (edge - 0.012) * u;
      const [px, , pz] = out(a, r, 0);
      q.set(px, mix(0.046, 0.0125, u ** 0.8) + Math.sin(w) * 0.0022 - 0.004 * Math.sin(Math.abs(a / 0.52) * Math.PI) * u, pz);
    }), '#e6a08b', { shade: horn });
  });
  // Overlapping feathers along the wing, each with its shaft, barbs and pale edge
  const quill = (r, colour, deep) => [mould(20, 15, (v) => {
    const taper = 1 - 0.32 * Math.max(0, v.x) ** 2;
    v.set(v.x * r[0], v.y * r[1] * taper, v.z * r[2] + (v.z > 0 ? 0.004 * bump(v.y, 0.1) : 0));
  }), colour, (c, at) => {
    const [x, y] = [at.x / r[0], Math.abs(at.y) / r[1]];
    c.lerp(tint(deep), 0.55 * clamp01(Math.cos((x * 2.4 - y * 1.5) * 9) * 0.8) * clamp01(y * 3) + 0.45 * bump(y, 0.07));
    c.lerp(white, 0.75 * clamp01((Math.hypot(x, y) - 0.8) * 6));
  }];
  const tones = [['#ddd0ec', '#8d6fbd'], ['#c3aedd', '#6b4fa3'], ['#a98fcd', '#5b4197'], ['#b9dccb', '#4f9a7c']];
  for (let row = 0; row < 5; row += 1) {
    for (let i = 0; i < 11; i += 1) {
      const x = -0.32 + i * 0.078 + (row % 2) * 0.039;
      const y = 0.445 - row * 0.07 + i * 0.006;
      const s = 1 - ((x - 0.02) / 0.6) ** 2 - ((y - 0.27) / 0.25) ** 2;
      if (s < 0.05) continue;
      const slant = Math.asin(Math.max(-1, Math.min(1, (y - 0.27) / 0.25)));
      const [colour, deep] = tones[(row + (i > 6 ? 1 : 0)) % 4];
      const [geo, base, shade] = quill([0.078, 0.041, 0.012], colour, deep);
      p.put(geo, base, x, y, -0.02 + 0.36 * Math.sqrt(s) + 0.007 + (4 - row) * 0.0015, { rot: [-slant * 0.9, ((x - 0.02) / 0.6) * 0.6, 0.16 + (row - 2) * 0.05], shade });
    }
  }
  // The tail: nine plumes rolled over at the top, ribbed like the statue's
  const plume = ['#8f6fc0', '#d8cbea', '#5aa286', '#b49ad8', '#7450ac', '#e2d8f1', '#68ab8f', '#9a7dc8', '#d5c8e8'];
  plume.forEach((c, i) => {
    const k = i / 8;
    const [x, y, z] = [0.545 - k * 0.05, 0.72 + k * 0.23, 0.14 - k * 0.14];
    const rib = i % 3 === 2 ? mint : plum;
    const barbs = (t, at, n, u, v) => {
      t.lerp(rib, 0.72 * clamp01(Math.cos(v * 150 + Math.abs(((u * 4) % 2) - 1) * 5) * 1.4 - 0.2));
      t.lerp(white, 0.16 * clamp01(n.y * 0.5 + n.z * 0.6)).multiplyScalar(0.84 + 0.2 * n.z);
    };
    S.tube([[0.12 + k * 0.14, 0.22, 0.22 - k * 0.3], [0.42 + k * 0.1, 0.2 + k * 0.1, 0.25 - k * 0.3], [0.64 + k * 0.06, 0.4 + k * 0.12, 0.2 - k * 0.22], [0.665, 0.62 + k * 0.18, 0.15 - k * 0.15], [0.61 - k * 0.02, 0.72 + k * 0.21, 0.14 - k * 0.14], [x, y, z]], [0.05, 0.062, 0.058, 0.05, 0.044, 0.026], c, { seg: 170, sides: 22, ripple: 0.05, folds: 6, shade: barbs });
    // The eye of the plume: rings of mint, violet and gold
    const eye = [x + 0.012, y - 0.012, z];
    orb([0.044, 0.044, 0.042], eye, plume[(i + 1) % 9], { seg: 26, rings: 20, shade: (t, at) => t.lerp(at.z > 0 && Math.hypot(at.x, at.y) < 0.36 ? tint('#3f7f9c') : rib, Math.hypot(at.x, at.y) < 0.36 ? 0.9 : 0.55 * clamp01(Math.cos(Math.hypot(at.x, at.y) * 17))) });
    // A bead of gold along the outer edge
    beads([[0.685, 0.46 + k * 0.13, 0.19 - k * 0.2], [0.712, 0.62 + k * 0.17, 0.15 - k * 0.15], [0.672, 0.75 + k * 0.19, 0.14 - k * 0.14]], 9, 0.0062, i % 2 ? GOLD : '#d9cbea');
  });

  // --- Seat, the leg that hangs and the one laid across it, with the pleats of the sari
  orb([0.4, 0.18, 0.32], [0, 0.58, 0], BLUE, { seg: 90, rings: 60, shade: (c, at, n, u, v) => { deepen(c, at, n); if (bump(((u * 26) % 1) - 0.5, 0.11) * bump(((v * 13) % 1) - 0.5, 0.16) > 0.45) c.set(GOLD); } });
  bangle([0, 0.55, 0], [0, 1, 0], 0.355, 0.018, GOLD);
  beads(Array.from({ length: 13 }, (_, i) => [Math.cos((i / 12) * Math.PI) * 0.4, 0.59, Math.sin((i / 12) * Math.PI) * 0.32]), 40, 0.012, GOLD);
  const cloth = { ripple: 0.034, folds: 11, seg: 40, sides: 120 };
  tube([[0.13, 0.68, -0.04], [0.14, 0.7, 0.16], [0.09, 0.66, 0.35]], [0.15, 0.145, 0.125], CREAM, cloth);
  tube([[-0.13, 0.69, -0.04], [-0.11, 0.7, 0.16], [-0.04, 0.68, 0.34]], [0.15, 0.15, 0.14], CREAM, cloth);
  const [olive, teal] = ['#8f9a62', '#16463f'].map(tint);
  const green = tint(GREEN);
  const PETALS = 23;
  // The hem is worked finer, for its painted edge
  [[0, 0.843, 34, 238], [0.838, 1, 44, 476]].forEach(([from, to, rows, columns]) => put(fall(from, to, rows, columns), CREAM, { shade: (c, at, n, u, t) => {
    const v = mix(from, to, t);
    // Dark between the pleats, straw-coloured along their crests
    const crest = Math.cos(17 * u * Math.PI * 2 + 0.4);
    // The hem: a row of petals standing on dark green, and a green edge down the open side
    const across = ((u * PETALS) % 1) * 2 - 1;
    const low = (v - 0.855) / 0.145;
    const petal = low - 0.42 * (1 - Math.sqrt(1 - across * across));
    if (petal > 0) {
      const inside = low + 0.36 * Math.abs(across) ** 2.4 < 0.78;
      c.copy(inside ? olive : teal).lerp(green, inside ? 0.75 * bump(petal, 0.13) + 0.35 * low : 0.25);
      c.multiplyScalar(0.8 + 0.22 * crest);
      return;
    }
    c.lerp(shadow, 0.62 * clamp01(-crest * 0.8 + 0.1) + 0.2 * clamp01(-n.z)).lerp(straw, 0.8 * clamp01(crest * 3 - 1.9));
    if (Math.abs(u - 0.415 - 0.02 * v) < 0.017) c.copy(green).multiplyScalar(0.82 + 0.25 * crest);
  } }));

  // The leg laid across: the sari hangs over it, longer below, with a thin green edge
  const way = new THREE.CatmullRomCurve3([[-0.15, 0.7, 0.02], [-0.09, 0.752, 0.24], [0.02, 0.755, 0.385], [0.14, 0.7, 0.43], [0.262, 0.622, 0.452]].map(V), false, 'centripetal');
  const [here, ahead, over, side] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const drape = (t, a, out, inner = 0) => {
    way.getPoint(t, here);
    way.getTangent(t, ahead);
    over.set(0, 1, 0).addScaledVector(ahead, -ahead.y).normalize();
    side.crossVectors(ahead, over); // towards us
    const below = Math.max(0, -Math.sin(a));
    const wave = Math.sin(t * 15 + 0.6) * 0.5 + Math.sin(t * 27) * 0.25;
    const r = mix(0.148, 0.069, t ** 1.1) - inner;
    // Folds sag along the leg like hammocks
    const fold = Math.sin(a * 9 + 7 * t * (1 - 0.5 * Math.cos(a))) * (0.0065 - 0.003 * t) * (inner ? 0.4 : 1);
    const hang = inner ? 0 : (0.04 + 0.012 * wave) * below ** 7;
    out.copy(here).addScaledVector(side, Math.cos(a) * (r + fold) * (1 - 0.35 * below ** 5)).addScaledVector(over, Math.sin(a) * (r + fold + hang));
    // The end is cut aslant and waves a little
    if (t > 0.8) out.addScaledVector(ahead, ((t - 0.8) / 0.2) * (0.007 * Math.sin(a * 3 + 0.5) + 0.012 * Math.cos(a) + 0.008 * Math.sin(a)));
  };
  put(skin(S.count(110), S.count(170), (u, a, out) => drape(u, a, out)), CREAM, { shade: (c, at, n, u, v) => {
    const a = u * Math.PI * 2;
    const line = Math.sin(a * 9 + 7 * v * (1 - 0.5 * Math.cos(a)));
    c.lerp(shadow, 0.55 * clamp01(-line * 0.75 + 0.05) + 0.25 * clamp01(-n.y)).lerp(straw, 0.75 * clamp01(line * 2.6 - 1.5));
    const edge = Math.max((v - 0.945) / 0.03, (0.21 - Math.abs(a - Math.PI * 1.5)) / 0.04);
    if (edge > 0) c.copy(green).multiplyScalar(0.72 + 0.4 * clamp01(n.y * 0.5 + n.z * 0.6));
  } });
  // Its inside, seen in the opening
  put(skin(S.count(14), S.count(60), (u, a, out) => drape(1 - u * 0.25, a, out, 0.003 + u * 0.05)), FOLD, { shade: (c, at, n, u, v) => c.lerp(shadow, 0.35 + 0.65 * v).multiplyScalar(1 - 0.6 * v) });

  // --- Feet, after the photographs: broad, the toes short and side by side, deep orange towards
  // their tips; a wide gold anklet set with blue stones, and rings on two toes
  const warm = airbrush('#b23a1a', 0.62, '#ffc48c');
  const anklet = (at, dir, r) => {
    const z = V(dir).normalize();
    const x = new THREE.Vector3(0, 0, 1).addScaledVector(z, -z.z).normalize(); // the side we see
    const y = new THREE.Vector3().crossVectors(z, x);
    const place = (a, up, out) => V(at).addScaledVector(z, up).addScaledVector(x, Math.cos(a) * out).addScaledVector(y, Math.sin(a) * out);
    const band = (low, high, grow, colour) => put(skin(S.count(12), S.count(48), (u, a, out) => {
      const q = u * Math.PI * 2;
      out.copy(place(a, mix(low, high, 0.5 - 0.5 * Math.cos(q)), r + (Math.sin(q) > 0 ? grow * Math.sin(q) ** 0.6 : -0.002)));
    }), colour);
    band(-0.0105, 0.0105, 0.0045, GOLD);
    band(-0.0135, -0.0098, 0.0058, HAIR);
    band(0.0095, 0.0135, 0.0062, DEEP);
    for (let i = -3; i <= 3; i += 1) {
      const a = i * 0.36;
      const out = place(a, 0, 1).sub(V(at)).toArray();
      S.gem(place(a, 0, r + 0.0045).toArray(), out, i % 2 ? 0.0042 : 0.0056, i % 2 ? '#b3262a' : '#2a62b8', GOLD, { tall: 1.1 });
    }
  };
  const foot = (ankle, more) => {
    const world = S.foot(ankle, { skin: '#e98f55', shade: warm, alta: '#d2452c', nail: '#b81f24', even: true, ...more });
    const turn = (v) => V(v).transformDirection(world).toArray();
    // Rings on the second and the third toe
    [[0.0375, 0.672, 0.0395], [-0.032, 0.652, 0.037]].forEach(([x, z, r]) => bangle(V([x * more.wide, 0.069, z]).applyMatrix4(world).toArray(), turn([0, -0.12, 1]), r * more.size * 1.17, 0.0023, GOLD));
    return world;
  };
  // The one on the stone, coming out where the hem parts
  foot([0.06, 0.104, 0.495], { toward: [0.24, -0.33, 0.91], shin: [-0.1, 0.8, -0.6], top: [0, 0.95, 0.3], left: true, size: 0.225, wide: 1.2, leg: 1.25 });
  anklet([0.059, 0.119, 0.486], [-0.1, 0.8, -0.6], 0.0355);
  // The one laid across, its back turned to us
  tube([[0.17, 0.685, 0.44], [0.25, 0.63, 0.453], [0.316, 0.578, 0.464]], [0.052, 0.0485, 0.0395], '#e98f55', { shade: warm, seg: 40, sides: 40 });
  foot([0.356, 0.543, 0.47], { toward: [0.56, -0.7, 0.44], shin: [-0.75, 0.65, -0.1], top: [-0.28, 0.33, 0.9], size: 0.215, wide: 1.25, leg: 1.3 });
  anklet([0.342, 0.556, 0.468], [-0.75, 0.65, -0.1], 0.0405);

  // --- Body, blouse, the end of the sari over the shoulder, necklaces and belt
  p.lathe([[0.178, 0.68], [0.155, 0.76], [0.138, 0.83], [0.142, 0.89], [0.155, 0.93]], 0, 0, 0, SKIN, { scale: [1, 1, 0.78], seg: 48, shade: flesh });
  p.lathe([[0.15, 0.905], [0.158, 0.91], [0.158, 0.922], [0.15, 0.926]], 0, 0, 0, GOLD, { scale: [1, 1, 0.77], seg: 48 });
  p.lathe([[0.15, 0.915], [0.172, 0.96], [0.187, 1.02], [0.188, 1.08], [0.166, 1.135], [0.12, 1.172], [0.06, 1.19]], 0, 0, 0, CREAM, { scale: [1, 1, 0.74], seg: 96, shade: (c, at, n) => {
    // The sari covers the chest; the red blouse shows on the shoulder of the lifted arm, with the green edge between
    const over = at.y - 1.112 - (at.x + 0.175) * 1.05;
    if (at.x < -0.085 && over > 0) c.set(BLOUSE);
    else if (at.x < -0.07 && over > -0.034) c.set(GREEN);
    else c.lerp(shadow, 0.4 * clamp01(-Math.sin(at.x * 95 - at.y * 60) - 0.1)).lerp(straw, 0.6 * clamp01(Math.sin(at.x * 95 - at.y * 60) * 2 - 1.1));
    deepen(c, at, n);
  } });
  [-1, 1].forEach((k) => orb([0.077, 0.074, 0.062], [k * 0.076, 1.025, 0.098], CREAM, { shade: (c, at, n) => { c.lerp(straw, 0.5 * clamp01(Math.sin(at.x * 9 - at.y * 5) * 2 - 1.1)); deepen(c, at, n); } }));
  p.lathe([[0.176, 0.735], [0.178, 0.752], [0.166, 0.79], [0.158, 0.792]], 0, 0, 0, GOLD, { scale: [1, 1, 0.8], seg: 48 });
  beads(Array.from({ length: 9 }, (_, i) => [Math.cos((i / 8) * Math.PI) * 0.172, 0.765, Math.sin((i / 8) * Math.PI) * 0.139]), 24, 0.0105, ['#b3262a', GOLD, '#efe7c4']);
  for (let i = 0; i < 8; i += 1) {
    const d = i * 0.0175;
    tube([[-0.165 + d, 0.79, 0.085 + d * 0.15], [-0.09 + d * 0.95, 0.9, 0.165], [-0.005 + d * 0.8, 1.01, 0.187 - d * 0.08], [0.085 + d * 0.62, 1.13, 0.118], [0.105 + d * 0.6, 1.178, -0.01], [0.095 + d * 0.6, 1.05, -0.15], [0.08 + d * 0.62, 0.66, -0.21]], [0.013, 0.0145, 0.0145, 0.014, 0.014, 0.017, 0.019], i === 0 || i === 7 ? GREEN : i === 6 || i === 1 ? GOLD : i % 2 ? FOLD : CREAM, { seg: 60, sides: 14, ripple: 0.07, folds: 3, shade: (c, at, n) => c.lerp(i > 1 && i < 6 ? shadow : tint('#1a3a28'), 0.5 * clamp01(0.55 - n.z * 0.8)) });
  }
  S.gem([0, 0.765, 0.148], [0, 0, 1], 0.021, '#b3262a', GOLD, { dots: 12 });
  [-1, 1].forEach((k) => S.scroll([k * 0.055, 0.766, 0.14], [k * 0.35, 0, 1], 0.017, GOLD, { flip: k }));
  tube([[0, 1.14, 0], [0, 1.22, 0.008], [0, 1.3, 0.02]], [0.062, 0.049, 0.05], SKIN);
  beads(Array.from({ length: 9 }, (_, i) => [Math.cos((i / 8) * Math.PI) * 0.06, 1.193 - Math.sin((i / 8) * Math.PI) * 0.012, 0.008 + Math.sin((i / 8) * Math.PI) * 0.058]), 16, 0.0085, [GOLD, '#b3262a']);
  beads([[-0.085, 1.165, 0.045], [-0.065, 1.1, 0.13], [0, 1.062, 0.17], [0.065, 1.1, 0.13], [0.085, 1.165, 0.045]], 26, 0.0085, GOLD);
  beads([[-0.1, 1.16, 0.045], [-0.09, 1.05, 0.165], [0, 0.94, 0.168], [0.09, 1.05, 0.165], [0.1, 1.16, 0.045]], 34, 0.0095, [GOLD, DEEP, GOLD]);
  S.tube([[-0.093, 1.163, 0.045], [-0.078, 1.082, 0.147], [0, 1.028, 0.176], [0.078, 1.082, 0.147], [0.093, 1.163, 0.045]], [0.008, 0.0145, 0.0175, 0.0145, 0.008], GOLD, { seg: 44, sides: 12 });
  S.gem([0, 1.034, 0.192], [0, 0.1, 1], 0.0155, '#b3262a', GOLD, { dots: 12 });
  [-1, 1].forEach((k) => {
    S.scroll([k * 0.039, 1.044, 0.185], [k * 0.3, 0.1, 1], 0.0155, GOLD, { flip: k });
    S.scroll([k * 0.066, 1.074, 0.167], [k * 0.55, 0.15, 1], 0.0125, GOLD, { flip: k, turn: 1 });
  });
  S.gem([0, 0.915, 0.172], [0, 0, 1], 0.017, '#2f7a5a', GOLD, { dots: 12 });

  // --- Four arms: two lifted, two on the veena
  const hand = (wrist, to, palm, more) => S.hand(wrist, to, palm, { ...more, skin: SKIN, shade: flesh, inner: '#e0785c', nails: '#c8443f', ring: GOLD });
  const arm = (a, b, c, sleeve = BLOUSE) => {
    const between = (u, v, t) => u.map((n, i) => mix(n, v[i], t));
    const half = between(a, b, 0.56);
    const fore = c.map((n, i) => n - b[i]);
    tube([a, between(a, b, 0.5), b, between(b, c, 0.42), between(b, c, 0.93)], [0.06, 0.053, 0.046, 0.041, 0.0195], SKIN, { seg: 40 });
    tube([between(a, b, -0.12), between(a, b, 0.25), half], [0.064, 0.066, 0.061], sleeve);
    bangle(half, b.map((n, i) => n - a[i]), 0.06, 0.007, GOLD);
    bangle(between(a, b, 0.75), b.map((n, i) => n - a[i]), 0.054, 0.009, DEEP);
    [[0.74, GOLD], [0.79, '#b23a34'], [0.84, GOLD], [0.89, '#2f7a5a'], [0.94, GOLD]].forEach(([t, colour]) => bangle(between(b, c, t), fore, 0.034 - (t - 0.74) * 0.045, 0.006, colour));
  };
  arm([-0.175, 1.1, -0.03], [-0.38, 0.97, 0.02], [-0.42, 1.2, 0.12]);
  hand([-0.42, 1.205, 0.121], [0.05, 1, 0.12], [0.55, -0.1, 0.8], { curl: 0.55, spread: 0.35, flip: 1 });
  arm([0.175, 1.1, -0.03], [0.4, 0.98, 0.02], [0.43, 1.2, 0.12], CREAM);
  hand([0.43, 1.205, 0.121], [0.05, 1, 0.12], [-0.1, -0.1, 1], { curl: 1.1, spread: 0, flip: -1 });
  // Her right hand comes over the lid and plucks the strings; the left holds the neck from below, fingers over it
  arm([-0.175, 1.08, 0.04], [-0.35, 0.965, 0.12], [-0.318, 0.99, 0.292]);
  hand([-0.317, 0.992, 0.298], [0.1, -0.55, 0.8], [0.05, -0.8, -0.56], { curl: 0.62, spread: 0.3, flip: 1 });
  arm([0.175, 1.08, 0.04], [0.36, 0.875, 0.18], [0.374, 0.966, 0.398], CREAM);
  hand([0.374, 0.973, 0.403], [-0.1, 1, 0.12], [0, 0.12, -1], { curl: 0.8, spread: 0.2, flip: -1 });
  // Palm leaves of a book, tied with a thread
  for (let i = 0; i < 5; i += 1) p.box(0.17, 0.009, 0.055, 0.45, 1.292 + i * 0.0115, 0.165, i % 2 ? '#e3d3ae' : '#f1e7cd', { rot: [0, -0.15, 0.12] });
  [0.41, 0.49].forEach((x) => p.box(0.006, 0.062, 0.059, x, 1.314 + (x - 0.45) * 0.12, 0.165, '#b3262a', { rot: [0, -0.15, 0.12] }));

  // Veena, measured from the front photograph: it rests low on her lap and rises to her left. In its
  // own measure x runs along the strings and the lid of the bowl lies at y = 0
  S.group([-0.33, 0.858, 0.375], 1, [0, 0.03, 0.319], () => {
    const wood = '#472b40';
    const pale = tint('#b79ab8');
    // The bowl: round below, nearly flat on top, drawn out to a pointed gold end
    const bowl = (v) => v.set(v.x * (v.x < 0 ? 0.17 : 0.19) + 0.01, v.y * (v.y < 0 ? 0.2 : 0.022), v.z * 0.13);
    p.put(mould(64, 44, bowl), '#2b1a20', 0, 0, 0);
    orb([0.176, 0.02, 0.12], [0.012, 0.008, 0], '#7d5a52', { seg: 48, rings: 14 });
    tube([[-0.115, -0.07, 0], [-0.17, -0.052, 0], [-0.225, -0.027, 0], [-0.29, 0.002, 0]], [0.098, 0.073, 0.043, 0.007], GOLD, { seg: 40, sides: 40, ripple: 0.012, folds: 18 });
    bangle([-0.152, -0.06, 0], [1, -0.36, 0], 0.086, 0.006, HAIR);
    bangle([-0.203, -0.037, 0], [1, -0.4, 0], 0.058, 0.0045, DEEP);
    // Leaves of gold carved all over the bowl
    const on = new THREE.Vector3();
    [[-0.62, -0.3, 0.034, 1], [-0.2, -0.24, 0.036, -1], [0.24, -0.26, 0.037, 1], [0.66, -0.3, 0.033, -1], [-0.42, -0.62, 0.035, -1], [0.02, -0.6, 0.039, 1], [0.46, -0.62, 0.035, -1], [-0.16, -0.88, 0.028, 1], [0.24, -0.88, 0.028, -1]].forEach(([x, y, size, flip], i) => {
      [1, -1].forEach((k) => {
        const z = k * Math.sqrt(Math.max(0.02, 1 - x * x - y * y));
        bowl(on.set(x, y, z));
        const out = [x / 0.18, y / 0.2, z / 0.13];
        S.scroll([on.x, on.y, on.z], out, size, GOLD, { flip: flip * k, turn: i * 0.9, thick: 0.2 });
      });
    });
    // The gold edge under the lid, and the fluted collar where the neck begins
    [1, -1].forEach((k) => S.tube(Array.from({ length: 11 }, (_, i) => {
      const x = -0.94 + i * 0.188;
      return [x * (x < 0 ? 0.172 : 0.192) + 0.01, -0.012, k * 0.134 * Math.sqrt(1 - x * x)];
    }), [0.009, 0.0105, 0.0105, 0.009], GOLD, { seg: 60, sides: 12 }));
    tube([[0.15, -0.034, 0], [0.185, -0.028, 0], [0.225, -0.024, 0]], [0.088, 0.074, 0.056], GOLD, { seg: 24, sides: 60, ripple: 0.05, folds: 16 });
    bangle([0.232, -0.024, 0], [1, 0, 0], 0.056, 0.006, HAIR);
    // The neck: dark plum with a row of small pale leaves, a gold line, and frets along the top
    tube([[0.16, -0.024, 0], [0.5, -0.022, 0], [0.92, -0.02, 0]], [0.054, 0.05, 0.045], wood, { seg: 170, sides: 44, shade: (c, at, n) => {
      const leaf = Math.abs(((at.x * 34) % 1) - 0.5);
      if (at.x > 0.24 && n.y < 0.5) c.lerp(pale, 0.75 * bump(at.y + 0.024 - 0.016 * leaf, 0.0042) * clamp01(Math.abs(n.z) * 2 - 0.6));
      c.multiplyScalar(0.8 + 0.35 * clamp01(n.y * 0.5 + n.z * 0.5));
    } });
    [1, -1].forEach((k) => S.tube([[0.235, 0.012, k * 0.045], [0.55, 0.012, k * 0.0415], [0.9, 0.011, k * 0.0375]], [0.0062, 0.0058, 0.0052], GOLD, { seg: 40, sides: 10 }));
    p.box(0.68, 0.012, 0.062, 0.575, 0.031, 0, '#8a6456');
    for (let i = 0; i < 19; i += 1) p.box(0.019, 0.0125, 0.058, 0.262 + i * 0.0345, 0.042, 0, i % 6 === 5 ? GOLD : '#241820');
    // Bridge and strings
    p.box(0.014, 0.026, 0.07, -0.12, 0.032, 0, '#1d1418');
    [-0.021, -0.007, 0.007, 0.021].forEach((d) => p.bar([-0.2, 0.026, d], [-0.12, 0.047, d], 0.0013, '#f3e6bd', { seg: 5 }));
    [-0.021, -0.007, 0.007, 0.021].forEach((d) => p.bar([-0.12, 0.047, d], [0.93, 0.052, d], 0.0013, '#f3e6bd', { seg: 5 }));
    // The small gold gourd under the far end, and two pegs
    orb([0.05, 0.046, 0.046], [0.815, -0.092, -0.012], GOLD, { seg: 30, rings: 20, shade: (c, at) => c.lerp(tint(DEEP), 0.5 * clamp01(Math.cos(Math.atan2(at.z, at.x) * 9))) });
    p.ball(0.017, 0.02, 0.017, 0.82, -0.146, -0.012, DEEP, { seg: 14, rings: 10 });
    bangle([0.813, -0.058, -0.012], [0, 1, 0], 0.036, 0.007, DEEP);
    [0.86, 0.905].forEach((x) => p.bar([x, -0.012, 0.03], [x - 0.004, 0.004, 0.098], 0.0085, DEEP, { seg: 12 }));
    // The end bows over and down, gold along its back, and opens in a carved leaf
    bangle([0.925, -0.02, 0], [1, 0, 0], 0.05, 0.009, GOLD);
    const bow = [[0.915, -0.02, 0], [1.0, -0.036, 0], [1.063, -0.093, 0.004], [1.07, -0.18, 0.008], [1.02, -0.248, 0.012]];
    tube(bow, [0.044, 0.041, 0.038, 0.034, 0.03], wood, { seg: 60, sides: 32 });
    S.tube([[0.93, 0.022, 0], [1.018, 0.004, 0], [1.1, -0.075, 0.004], [1.106, -0.19, 0.008], [1.04, -0.278, 0.012]], [0.012, 0.016, 0.018, 0.017, 0.014], GOLD, { seg: 60, sides: 14 });
    [[0, 0.036, 0], [0.6, 0.03, 0.03], [-0.55, 0.029, -0.028], [1.15, 0.022, 0.05], [-1.05, 0.02, -0.046]].forEach(([w, size, off]) => {
      const [x, y] = [0.955, -0.292];
      S.tube([[1.035, -0.232 + off * 0.3, 0.012], [mix(1.035, x, 0.5) + off * 0.2, -0.268 + off, 0.012 + w * 0.012], [x + 0.005, y + off * 1.5, 0.012 + w * 0.016], [x - 0.055 + Math.abs(off) * 0.9, y + 0.004 + off * 2.0, 0.012 + w * 0.01]], [0.02, size * 0.72, size * 0.56, 0.004], w ? GOLD : DEEP, { seg: 36, sides: 14 });
    });
  });

  // --- Head, hair down her back, and jewels
  const Y = 1.385;
  orb([0.126, 0.15, 0.122], [0, 1.4, -0.034], HAIR);
  tube([[0, 1.4, -0.1], [0, 1.15, -0.18], [0, 0.85, -0.215], [0, 0.6, -0.235], [0, 0.5, -0.235]], [0.115, 0.118, 0.1, 0.075, 0.03], HAIR, { ripple: 0.05, folds: 9, seg: 40, sides: 60 });
  // Rounder than our other faces, with full cheeks
  const head = face();
  const skull = head.attributes.position;
  for (let i = 0; i < skull.count; i += 1) {
    const y = skull.getY(i) * 0.93;
    const full = 1 + 0.055 * bump(y + 0.048, 0.045);
    skull.setXYZ(i, skull.getX(i) * full * 0.985, y, skull.getZ(i) * (1 + 0.02 * bump(y + 0.045, 0.04)));
  }
  head.computeVertexNormals();
  // How far out the face is at a point of it, to paint on (put() moves the head itself, so this keeps a copy)
  const front = Array.from({ length: skull.count }, (_, i) => [skull.getX(i), skull.getY(i), skull.getZ(i)]).filter((q) => q[2] > 0);
  const out = (x, y) => {
    let [sum, all] = [0, 0];
    front.forEach(([a, b, c]) => {
      const w = 1 / ((a - x) ** 2 + (b - y) ** 2 + 2e-6) ** 2;
      sum += w * c;
      all += w;
    });
    return sum / all + 0.03;
  };
  const paint = (points, radii, colour, lift = 0) => S.tube(points.map(([x, y]) => [x, Y + y, out(x, y) + lift]), radii, colour, { seg: 30, sides: 9 });
  const [blush, dusk] = ['#d8583c', '#6d3047'].map(tint);
  const EYE = [0.0415, 0.013];
  p.put(head, SKIN, 0, Y, 0.03, { shade: (c, at, n) => {
    soft(c, at, n);
    const ahead = clamp01(at.z * 14);
    c.lerp(blush, 0.46 * bump(Math.abs(at.x) - 0.06, 0.028) * bump(at.y + 0.032, 0.026) * ahead);
    c.lerp(dusk, 0.62 * bump((Math.abs(at.x) - EYE[0] - 0.002) / 0.034, 0.85) * bump((at.y - EYE[1] - 0.006) / 0.017, 0.85) * ahead); // the painted shade round the eyes
  } });
  [-1, 1].forEach((k) => {
    // Hair parted in the middle, tucked behind the ear, falling back over the shoulder
    tube([[0.02 * k, 1.464, 0.09], [k * 0.066, 1.452, 0.084], [k * 0.098, 1.415, 0.05], [k * 0.112, 1.36, 0.008], [k * 0.13, 1.29, -0.03], [k * 0.172, 1.225, -0.045], [k * 0.205, 1.165, -0.075], [k * 0.19, 1.07, -0.13]], [0.008, 0.015, 0.02, 0.028, 0.041, 0.043, 0.036, 0.012], HAIR, { ripple: 0.09, folds: 6, seg: 70, sides: 34 });
    // Large eyes, long and dark at the corners, under high arched brows
    const [ex, ey] = EYE;
    const side = (list) => list.map(([x, y]) => [k * (ex + x), ey + y]);
    const z = out(k * ex, ey);
    const turn = [0, k * 0.3, k * 0.06];
    p.ball(0.0285, 0.0142, 0.011, k * ex, Y + ey, z - 0.0052, '#fbf6ea', { seg: 26, rings: 16, rot: turn });
    p.ball(0.0122, 0.0128, 0.0062, k * (ex - 0.001), Y + ey + 0.0008, z + 0.0014, '#3c4757', { seg: 20, rings: 12, rot: turn });
    p.ball(0.0066, 0.007, 0.0042, k * (ex - 0.001), Y + ey + 0.0008, z + 0.0042, '#0d0a0c', { seg: 14, rings: 9, rot: turn });
    p.ball(0.0026, 0.0026, 0.002, k * (ex - 0.001) + 0.0035, Y + ey + 0.0055, z + 0.0074, '#ffffff', { seg: 8, rings: 6 });
    p.ball(0.0298, 0.0072, 0.0118, k * ex, Y + ey + 0.0112, z - 0.0052, '#8f4a40', { seg: 24, rings: 12, rot: turn });
    paint(side([[-0.029, -0.0035], [-0.02, 0.0062], [-0.004, 0.012], [0.013, 0.0102], [0.027, 0.0042], [0.038, 0.0035]]), [0.0014, 0.0029, 0.0036, 0.0031, 0.0008], HAIR, 0.0042);
    paint(side([[-0.029, -0.0035], [-0.016, -0.0105], [0.003, -0.0135], [0.02, -0.0075], [0.032, 0.002]]), [0.001, 0.0018, 0.0021, 0.001], HAIR, 0.0022);
    paint(side([[-0.029, 0.026], [-0.016, 0.0365], [0.004, 0.0405], [0.022, 0.034], [0.038, 0.0215]]), [0.0024, 0.0045, 0.0046, 0.0034, 0.0008], HAIR, 0.0006);
    paint([[k * 0.0036, -0.0352], [k * 0.0072, -0.0362], [k * 0.011, -0.0345]], [0.0006, 0.0016, 0.0006], '#7c3224', -0.0004);
    p.ball(0.0092, 0.0066, 0.0085, k * 0.0098, Y - 0.0285, out(k * 0.0098, -0.0285) - 0.0062, SKIN, { seg: 12, rings: 9, shade: flesh });
    // Ears and the long gold earrings
    p.ball(0.0125, 0.028, 0.018, k * 0.103, Y - 0.002, 0.034, SKIN, { seg: 14, rings: 10, shade: flesh });
    p.ball(0.0125, 0.0125, 0.0105, k * 0.109, Y - 0.028, 0.047, GOLD, { seg: 12, rings: 9 });
    p.lathe([[0.004, 0], [0.0125, -0.008], [0.0135, -0.03], [0.019, -0.046], [0.021, -0.053], [0.016, -0.053]], k * 0.111, Y - 0.036, 0.047, GOLD, { seg: 18 });
  });
  // Full lips with the hint of a smile
  paint([[-0.031, -0.0495], [-0.0165, -0.051], [-0.006, -0.0488], [0, -0.0503], [0.006, -0.0488], [0.0165, -0.051], [0.031, -0.0495]], [0.0009, 0.0043, 0.0046, 0.0043, 0.0009], '#a32f38', 0.0012);
  paint([[-0.027, -0.0525], [-0.013, -0.0592], [0, -0.0612], [0.013, -0.0592], [0.027, -0.0525]], [0.0009, 0.0052, 0.0062, 0.0052, 0.0009], '#b93f46', 0.0008);
  paint([[-0.032, -0.0497], [-0.015, -0.0542], [0, -0.0548], [0.015, -0.0542], [0.032, -0.0497]], [0.0007, 0.0012, 0.0007], '#5d161c', 0.0056);
  // The marks on the forehead: a red flame, a dark crescent and a dot
  paint([[0, 0.07], [0, 0.062], [0, 0.054]], [0.0012, 0.0036, 0.0022], '#c21f2b', 0.0004);
  paint([[-0.0085, 0.0475], [0, 0.0455], [0.0085, 0.0475]], [0.0008, 0.0021, 0.0008], HAIR, 0.0006);
  p.ball(0.0033, 0.0035, 0.002, 0, Y + 0.0375, out(0, 0.0375), '#c21f2b', { seg: 12, rings: 8 });

  // The crown, a helmet of gold: ribbed bands on the forehead, carved leaves with blue between
  // them, stones up the middle and a spire in steps. The disc stands behind it
  p.lathe([[0.112, 1.462], [0.127, 1.464], [0.132, 1.473], [0.13, 1.482], [0.125, 1.486], [0.13, 1.491], [0.133, 1.501], [0.129, 1.511], [0.124, 1.515], [0.128, 1.519], [0.126, 1.526]], 0, 0, 0, GOLD, { seg: 64 });
  const dome = [[0.126, 1.526], [0.124, 1.56], [0.117, 1.595], [0.106, 1.622], [0.098, 1.634]];
  p.lathe(dome, 0, 0, 0, DEEP, { seg: 120, shade: (c, at) => {
    const a = Math.abs(Math.atan2(at.x, at.z));
    if (at.y > 1.583 && at.y < 1.618 && ((a > 0.42 && a < 0.95) || (a > 1.35 && a < 1.9))) c.set('#2c4a94');
  } });
  p.lathe([[0.098, 1.632], [0.102, 1.642], [0.09, 1.666], [0.07, 1.684], [0.061, 1.688], [0.062, 1.7], [0.05, 1.708], [0.041, 1.711], [0.042, 1.722], [0.033, 1.738], [0.016, 1.762], [0, 1.782]], 0, 0, 0, GOLD, { seg: 48 });
  const wide = (y) => {
    const i = Math.max(1, dome.findIndex(([, h]) => h >= y));
    const [[r0, y0], [r1, y1]] = [dome[i - 1], dome[i]];
    return mix(r0, r1, (y - y0) / (y1 - y0)) + 0.003;
  };
  const leaf = (a, y, size, turn = 0.6) => [1, -1].forEach((k) => S.scroll([Math.sin(a * k) * wide(y), y, Math.cos(a) * wide(y)], [Math.sin(a * k), 0.12, Math.cos(a)], size, GOLD, { flip: k, turn, thick: 0.2 }));
  [[0.33, 1.553, 0.024], [0.66, 1.551, 0.022], [0.98, 1.551, 0.022], [1.32, 1.551, 0.022], [1.68, 1.551, 0.022], [2.05, 1.551, 0.022], [2.45, 1.551, 0.022], [2.85, 1.551, 0.022], [0.26, 1.592, 0.0165], [1.15, 1.594, 0.018], [2.1, 1.594, 0.018], [2.6, 1.594, 0.018], [0.2, 1.618, 0.012]].forEach(([a, y, size]) => leaf(a, y, size));
  S.gem([0, 1.497, 0.135], [0, 0, 1], 0.0125, '#6f1f1c', GOLD, { tall: 1 });
  p.ring(0.0205, 0.0045, 0, 1.497, 0.133, '#2f7a5a', { seg: 26, tube: 8 });
  S.gem([0, 1.547, 0.13], [0, 0.05, 1], 0.021, '#2450b0', GOLD, { tall: 0.74 });
  S.gem([0, 1.577, 0.124], [0, 0.2, 1], 0.0085, '#2f7a5a', GOLD, { tall: 1 });
  S.gem([0, 1.6, 0.117], [0, 0.3, 1], 0.0085, '#2450b0', GOLD, { tall: 1.1 });
  [-1, 0, 1].forEach((k) => S.tube([[k * 0.003, 1.614, 0.112], [k * 0.007, 1.632, 0.106], [k * 0.0105, 1.65, 0.101]], [0.003, 0.0045, 0.0022], GOLD, { seg: 14, sides: 9 }));
  p.put(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 48), GREEN, 0, 1.55, -0.13, { rot: [Math.PI / 2 - 0.12, 0, 0] });
  for (let i = 0; i < 18; i += 1) {
    // Rays of gold on the green of the disc
    const a = (i / 18) * Math.PI * 2;
    [0.0125, -0.0125].forEach((dz) => p.ball(0.036, 0.0068, 0.004, Math.cos(a) * 0.115, 1.55 + Math.sin(a) * 0.115, -0.13 + dz - Math.sin(a) * 0.0139, GOLD, { seg: 10, rings: 6, rot: [-0.12, 0, a] }));
  }
  p.ring(0.17, 0.016, 0, 1.55, -0.13, GOLD, { rot: [-0.12, 0, 0], seg: 56, tube: 10 });
  for (let i = 0; i < 44; i += 1) {
    // Notches cut across the rim
    const a = (i / 44) * Math.PI * 2;
    p.ball(0.0125, 0.0042, 0.004, Math.cos(a) * 0.171, 1.55 + Math.sin(a) * 0.171, -0.114 - Math.sin(a) * 0.0206, DEEP, { seg: 9, rings: 6, rot: [-0.12, 0, a] });
  }
}
