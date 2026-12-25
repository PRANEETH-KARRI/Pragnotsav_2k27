import * as THREE from 'three';
import { V, mix, clamp01, skin, mould, face, airbrush, sculptor } from './sculpt.js';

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
  const down = (long, round) => (c, at, n, u, v) => {
    const row = v * long;
    const across = (u * round + (Math.floor(row) % 2) * 0.5) % 1;
    const r = row % 1;
    const rim = bump(r - 0.86 + 1.5 * (across - 0.5) ** 2, 0.16);
    c.lerp(white, 0.5 * clamp01(n.y * 0.6 + n.z * 0.5)).lerp(plum, 0.5 * rim + 0.34 * clamp01(-n.y));
  };
  orb([0.6, 0.25, 0.36], [0.02, 0.27, -0.02], SWAN, { seg: 104, rings: 70, shade: down(13, 26) });
  orb([0.26, 0.31, 0.26], [-0.44, 0.32, 0.06], SWAN, { seg: 88, rings: 64, shade: down(13, 19) });
  tube([[-0.44, 0.36, 0.07], [-0.55, 0.5, 0.12], [-0.635, 0.64, 0.15], [-0.645, 0.77, 0.17], [-0.6, 0.86, 0.19]], [0.21, 0.145, 0.095, 0.08, 0.082], SWAN, { seg: 130, sides: 76, shade: down(21, 13) });
  orb([0.108, 0.094, 0.086], [-0.625, 0.868, 0.192], SWAN, { seg: 40, rings: 28, shade: (c, at, n) => c.lerp(white, 0.4 * clamp01(n.y)).lerp(plum, 0.5 * bump(at.x + 0.42, 0.28) * bump(at.y - 0.22, 0.3) + 0.25 * clamp01(-n.y)) });
  tube([[-0.7, 0.868, 0.203], [-0.77, 0.83, 0.216], [-0.84, 0.765, 0.229]], [0.04, 0.03, 0.007], '#d9552f');
  tube([[-0.695, 0.842, 0.203], [-0.755, 0.805, 0.214], [-0.8, 0.77, 0.222]], [0.034, 0.02, 0.006], '#b8402a');
  bangle([-0.695, 0.862, 0.203], [-0.9, -0.35, 0.16], 0.043, 0.008, HAIR);
  [[-0.668, 0.892, 0.27, 1], [-0.69, 0.892, 0.13, -1]].forEach(([x, y, z, k]) => {
    p.ball(0.02, 0.018, 0.009, x, y, z - k * 0.002, '#fbf8f2', { seg: 14, rings: 9, rot: [0, k > 0 ? -0.35 : 0.2, 0] });
    p.ball(0.012, 0.0125, 0.009, x - 0.002, y, z + k * 0.003, HAIR, { seg: 12, rings: 9 });
  });
  // Nostrils on the bill, and its necklace
  [1, -1].forEach((k) => p.ball(0.007, 0.0028, 0.002, -0.742, 0.853, 0.211 + k * 0.03, '#6e2416', { seg: 9, rings: 6, rot: [0, k > 0 ? 0 : Math.PI, 0.45] }));
  beads([[-0.69, 0.56, 0.12], [-0.6, 0.47, 0.25], [-0.44, 0.42, 0.318], [-0.31, 0.43, 0.3]], 20, 0.014, GOLD);
  S.tube([[-0.7, 0.535, 0.12], [-0.61, 0.445, 0.255], [-0.44, 0.395, 0.326], [-0.3, 0.405, 0.305]], [0.009, 0.0135, 0.0135, 0.009], GOLD, { seg: 34, sides: 12 });
  S.gem([-0.5, 0.352, 0.327], [-0.28, -0.1, 1], 0.024, '#b3262a', GOLD, { dots: 12 });
  [-1, 1].forEach((k) => S.scroll([-0.5 + k * 0.055, 0.375, 0.322 + k * 0.004], [-0.28, 0.1, 1], 0.026, GOLD, { flip: k }));
  [0, 1, 2].forEach((i) => p.ball(0.0095 - i * 0.002, 0.013 - i * 0.002, 0.0085, -0.5, 0.308 - i * 0.021, 0.325 - i * 0.004, GOLD, { seg: 10, rings: 8 }));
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
  p.lathe([[0.15, 0.915], [0.172, 0.96], [0.187, 1.02], [0.188, 1.08], [0.166, 1.135], [0.12, 1.172], [0.06, 1.19]], 0, 0, 0, BLOUSE, { scale: [1, 1, 0.74], seg: 48, shade: deepen });
  [-1, 1].forEach((k) => orb([0.077, 0.074, 0.062], [k * 0.076, 1.025, 0.098], BLOUSE, { shade: deepen }));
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
  beads([[-0.1, 1.16, 0.045], [-0.09, 1.05, 0.165], [0, 0.94, 0.168], [0.09, 1.05, 0.165], [0.1, 1.16, 0.045]], 34, 0.0095, ['#f6efdc', '#f6efdc', GOLD]);
  S.tube([[-0.093, 1.163, 0.045], [-0.078, 1.082, 0.147], [0, 1.028, 0.176], [0.078, 1.082, 0.147], [0.093, 1.163, 0.045]], [0.004, 0.0105, 0.0135, 0.0105, 0.004], GOLD, { seg: 44, sides: 12 });
  S.gem([0, 1.034, 0.192], [0, 0.1, 1], 0.0155, '#b3262a', GOLD, { dots: 12 });
  [-1, 1].forEach((k) => {
    S.scroll([k * 0.039, 1.044, 0.185], [k * 0.3, 0.1, 1], 0.0155, GOLD, { flip: k });
    S.scroll([k * 0.066, 1.074, 0.167], [k * 0.55, 0.15, 1], 0.0125, GOLD, { flip: k, turn: 1 });
  });
  S.gem([0, 0.915, 0.172], [0, 0, 1], 0.017, '#2f7a5a', GOLD, { dots: 12 });

  // --- Four arms: two lifted, two on the veena
  const hand = (wrist, to, palm, more) => S.hand(wrist, to, palm, { ...more, skin: SKIN, shade: flesh, inner: '#e0785c', nails: '#c8443f', ring: GOLD });
  const arm = (a, b, c) => {
    const between = (u, v, t) => u.map((n, i) => mix(n, v[i], t));
    const half = between(a, b, 0.56);
    const fore = c.map((n, i) => n - b[i]);
    tube([a, between(a, b, 0.5), b, between(b, c, 0.42), between(b, c, 0.93)], [0.06, 0.053, 0.046, 0.041, 0.0195], SKIN, { seg: 40 });
    tube([between(a, b, -0.12), between(a, b, 0.25), half], [0.064, 0.066, 0.061], BLOUSE);
    bangle(half, b.map((n, i) => n - a[i]), 0.06, 0.007, GOLD);
    bangle(between(a, b, 0.75), b.map((n, i) => n - a[i]), 0.054, 0.009, DEEP);
    [[0.74, GOLD], [0.79, '#b23a34'], [0.84, GOLD], [0.89, '#2f7a5a'], [0.94, GOLD]].forEach(([t, colour]) => bangle(between(b, c, t), fore, 0.034 - (t - 0.74) * 0.045, 0.006, colour));
  };
  arm([-0.175, 1.1, -0.03], [-0.38, 0.97, 0.02], [-0.42, 1.2, 0.12]);
  hand([-0.42, 1.205, 0.121], [-0.06, 1, 0.12], [0.1, -0.1, 1], { flip: 1 });
  arm([0.175, 1.1, -0.03], [0.4, 0.98, 0.02], [0.43, 1.2, 0.12]);
  hand([0.43, 1.205, 0.121], [0.05, 1, 0.12], [-0.1, -0.1, 1], { curl: 1.1, spread: 0, flip: -1 });
  arm([-0.175, 1.08, 0.04], [-0.335, 0.93, 0.2], [-0.175, 0.955, 0.464]);
  hand([-0.17, 0.957, 0.47], [0.95, 0.2, 0.06], [0.1, -0.4, -0.92], { curl: 0.5, spread: 0.3, flip: -1 });
  arm([0.175, 1.08, 0.04], [0.345, 0.9, 0.17], [0.305, 0.99, 0.424]);
  hand([0.304, 0.996, 0.429], [-0.05, 1, 0.12], [0, 0.1, -1], { curl: 0.8, spread: 0.5, flip: 1 });
  // Palm leaves of a book, tied with a thread
  for (let i = 0; i < 5; i += 1) p.box(0.17, 0.009, 0.055, 0.45, 1.292 + i * 0.0115, 0.165, i % 2 ? '#e3d3ae' : '#f1e7cd', { rot: [0, -0.15, 0.12] });
  [0.41, 0.49].forEach((x) => p.box(0.006, 0.062, 0.059, x, 1.314 + (x - 0.45) * 0.12, 0.165, '#b3262a', { rot: [0, -0.15, 0.12] }));

  // Veena: the carved gourd, the long neck with its frets, and the scroll turning down at the end
  orb([0.185, 0.15, 0.13], [-0.3, 0.84, 0.35], '#2c1a18', { seg: 48, rings: 32 });
  for (let i = 0; i < 15; i += 1) {
    // Gold vines over the dark gourd
    const [a, h] = [-1.15 + (i % 5) * 0.575, 0.5 - Math.floor(i / 5) * 0.55];
    const n = [Math.sin(a) * Math.cos(h), Math.sin(h), Math.cos(a) * Math.cos(h)];
    S.scroll([-0.3 + n[0] * 0.187, 0.84 + n[1] * 0.152, 0.35 + n[2] * 0.132], [n[0] / 0.185, n[1] / 0.15, n[2] / 0.13], 0.029, GOLD, { flip: i % 2 ? 1 : -1, turn: i });
  }
  [-3, 3].forEach((i) => {
    const x = i * 0.046;
    const k = Math.sqrt(1 - (x / 0.185) ** 2) * 1.012;
    put(new THREE.TorusGeometry(1, 0.06, 8, 44).scale(0.13 * k, 0.15 * k, 0.09).rotateY(Math.PI / 2).translate(-0.3 + x, 0.84, 0.35), GOLD);
  });
  tube([[-0.3, 0.9, 0.42], [0.1, 1.033, 0.4], [0.52, 1.17, 0.38]], [0.045, 0.039, 0.035], '#3a2130', { seg: 150, sides: 40, shade: (c, at, n, u, v) => { c.lerp(tint('#8d6fa8'), 0.5 * clamp01(Math.cos(v * 95) * Math.cos(u * Math.PI * 12) * 3 - 1.1)); } });
  p.bar([-0.3, 0.938, 0.435], [0.52, 1.207, 0.392], 0.016, '#8f6650', { seg: 6 });
  for (let i = 0; i < 22; i += 1) p.box(0.0075, 0.013, 0.07, -0.2 + i * 0.0325, 0.985 + i * 0.01066, 0.427 - i * 0.0017, i % 2 ? GOLD : DEEP, { rot: [0, 0, 0.32] });
  [-0.02, -0.007, 0.007, 0.02].forEach((d) => p.bar([-0.42, 0.915, 0.445 + d], [0.52, 1.225, 0.394 + d], 0.0016, '#f3e6bd', { seg: 5 }));
  orb([0.085, 0.09, 0.08], [0.375, 0.985, 0.33], '#2c1a18');
  for (let i = 0; i < 5; i += 1) {
    const a = -1.2 + i * 0.6;
    S.scroll([0.375 + Math.sin(a) * 0.086, 0.98, 0.33 + Math.cos(a) * 0.081], [Math.sin(a), 0, Math.cos(a)], 0.022, GOLD, { flip: i % 2 ? 1 : -1 });
  }
  bangle([0.375, 1.045, 0.336], [0, 1, 0.05], 0.066, 0.008, GOLD);
  tube([[0.51, 1.165, 0.38], [0.62, 1.185, 0.38], [0.695, 1.12, 0.38], [0.685, 1.02, 0.38], [0.615, 0.985, 0.385], [0.575, 1.03, 0.39]], [0.036, 0.038, 0.037, 0.034, 0.03, 0.022], GOLD, { seg: 40 });
  [0.44, 0.49].forEach((x) => p.bar([x, 1.1 + (x - 0.4) * 0.33, 0.33], [x - 0.02, 1.2 + (x - 0.4) * 0.33, 0.44], 0.0085, DEEP, { seg: 10 }));

  // --- Head, hair down her back, and jewels
  const Y = 1.367;
  orb([0.128, 0.158, 0.122], [0, 1.385, -0.032], HAIR);
  tube([[0, 1.4, -0.1], [0, 1.15, -0.18], [0, 0.85, -0.215], [0, 0.6, -0.235], [0, 0.5, -0.235]], [0.115, 0.108, 0.098, 0.075, 0.03], HAIR, { ripple: 0.05, folds: 9, seg: 40, sides: 60 });
  p.put(face(), SKIN, 0, Y, 0.03, { shade: (c, at, n) => { soft(c, at, n); c.lerp(tint('#d8583c'), 0.42 * bump(Math.abs(at.x) - 0.062, 0.026) * bump(at.y + 0.033, 0.026) * clamp01(at.z * 14)); } });
  [-1, 1].forEach((k) => {
    // Hair parted in the middle, one lock falling in front of the shoulder
    tube([[0.004 * k, 1.482, 0.098], [k * 0.06, 1.462, 0.104], [k * 0.1, 1.405, 0.07], [k * 0.112, 1.33, 0.04], [k * 0.118, 1.24, 0.035], [k * 0.13, 1.15, 0.065], [k * 0.137, 1.03, 0.115], [k * 0.13, 0.95, 0.13]], [0.013, 0.021, 0.022, 0.021, 0.022, 0.022, 0.018, 0.005], HAIR, { ripple: 0.09, folds: 5, seg: 60, sides: 26 });
    // Eyes: white, iris, lowered lid, kohl and brow
    p.ball(0.0235, 0.0112, 0.012, k * 0.04, Y + 0.014, 0.1215, '#fbf6ea', { seg: 20, rings: 14 });
    p.ball(0.0098, 0.0102, 0.006, k * 0.0385, Y + 0.0135, 0.1305, '#3a2016', { seg: 14, rings: 10 });
    p.ball(0.0052, 0.0056, 0.004, k * 0.0385, Y + 0.0135, 0.1335, '#0d0808', { seg: 10, rings: 8 });
    p.ball(0.0022, 0.0022, 0.002, k * 0.0385 + 0.003, Y + 0.0175, 0.1368, '#ffffff', { seg: 6, rings: 5 });
    p.ball(0.0252, 0.0074, 0.0134, k * 0.04, Y + 0.0225, 0.1212, '#c4643f', { seg: 18, rings: 10 });
    tube([[k * 0.0145, Y + 0.0125, 0.1335], [k * 0.03, Y + 0.0215, 0.1355], [k * 0.05, Y + 0.0215, 0.1295], [k * 0.0705, Y + 0.0175, 0.1135]], [0.0008, 0.0018, 0.0021, 0.0008], HAIR, { seg: 16, sides: 7 });
    tube([[k * 0.017, Y + 0.0095, 0.1325], [k * 0.038, Y + 0.0035, 0.1335], [k * 0.062, Y + 0.0115, 0.121]], [0.0005, 0.0011, 0.0006], HAIR, { seg: 12, sides: 6 });
    tube([[k * 0.0125, Y + 0.037, 0.1335], [k * 0.036, Y + 0.047, 0.1295], [k * 0.0605, Y + 0.0445, 0.1155], [k * 0.077, Y + 0.0355, 0.101]], [0.0014, 0.003, 0.0024, 0.0006], HAIR, { seg: 16, sides: 8 });
    p.ball(0.0078, 0.006, 0.0075, k * 0.0105, Y - 0.0315, 0.1405, SKIN, { seg: 12, rings: 9, shade: flesh });
    // Ears and bell earrings
    p.ball(0.012, 0.026, 0.018, k * 0.103, Y - 0.002, 0.034, SKIN, { seg: 14, rings: 10, shade: flesh });
    p.ball(0.0125, 0.0125, 0.0105, k * 0.109, Y - 0.026, 0.047, GOLD, { seg: 12, rings: 9 });
    p.lathe([[0.004, 0], [0.012, -0.006], [0.021, -0.024], [0.023, -0.03], [0.018, -0.03]], k * 0.111, Y - 0.038, 0.047, GOLD, { seg: 18 });
    for (let i = 0; i < 7; i += 1) p.ball(0.0036, 0.0036, 0.0036, k * 0.111 + Math.cos(i * 0.9) * 0.02, Y - 0.0715, 0.047 + Math.sin(i * 0.9) * 0.02, '#f6efdc', { seg: 7, rings: 5 });
  });
  tube([[-0.0235, Y - 0.0535, 0.126], [-0.0075, Y - 0.056, 0.134], [0, Y - 0.0578, 0.1345], [0.0075, Y - 0.056, 0.134], [0.0235, Y - 0.0535, 0.126]], [0.0008, 0.0035, 0.003, 0.0035, 0.0008], '#b5383d', { seg: 20, sides: 9 });
  tube([[-0.0195, Y - 0.0572, 0.1268], [0, Y - 0.0658, 0.1335], [0.0195, Y - 0.0572, 0.1268]], [0.0008, 0.0047, 0.0008], '#c2484a', { seg: 16, sides: 10 });
  p.ball(0.0042, 0.0042, 0.003, 0.0185, Y - 0.03, 0.142, GOLD, { seg: 9, rings: 7 });
  p.ball(0.0078, 0.0095, 0.004, 0, Y + 0.055, 0.1355, '#c21f2b', { seg: 14, rings: 10 });

  // The crown: gold bands round a blue one, and the disc standing behind it
  p.lathe([[0.124, 1.452], [0.14, 1.462], [0.143, 1.478], [0.139, 1.492], [0.13, 1.5]], 0, 0, 0, GOLD, { seg: 56 });
  beads(Array.from({ length: 25 }, (_, i) => [Math.sin((i / 24) * Math.PI * 2) * 0.144, 1.477, Math.cos((i / 24) * Math.PI * 2) * 0.144]), 48, 0.0075, ['#f6efdc', '#b3262a']);
  p.lathe([[0.13, 1.5], [0.126, 1.59]], 0, 0, 0, BLUE, { seg: 56 });
  p.lathe([[0.126, 1.59], [0.14, 1.6], [0.137, 1.614], [0.12, 1.63], [0.09, 1.645], [0.086, 1.668], [0.06, 1.685], [0.054, 1.708], [0.028, 1.725], [0.016, 1.745], [0.012, 1.765], [0, 1.78]], 0, 0, 0, GOLD, { seg: 48 });
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    S.scroll([Math.sin(a) * 0.131, 1.547, Math.cos(a) * 0.131], [Math.sin(a), 0, Math.cos(a)], 0.0215, GOLD, { flip: i % 2 ? 1 : -1, turn: i % 2 ? 0.6 : 0.6, thick: 0.19 });
    p.ball(0.0062, 0.0085, 0.006, Math.sin(a + 0.196) * 0.131, 1.52, Math.cos(a + 0.196) * 0.131, i % 2 ? '#b3262a' : '#efe7c4', { seg: 9, rings: 7, rot: [0, a, 0] });
    // Little petals standing up round the rim
    p.ball(0.018, 0.026, 0.007, Math.sin(a) * 0.129, 1.625, Math.cos(a) * 0.129, GOLD, { seg: 12, rings: 9, rot: [-0.15, a, 0] });
  }
  S.gem([0, 1.545, 0.142], [0, 0, 1], 0.0175, '#2456b4', GOLD, { dots: 12, tall: 1.35 });
  beads(Array.from({ length: 24 }, (_, i) => [Math.sin((i / 24) * Math.PI * 2) * 0.142, 1.462, Math.cos((i / 24) * Math.PI * 2) * 0.142]), 64, 0.0042, GOLD, { closed: true });
  beads(Array.from({ length: 24 }, (_, i) => [Math.sin((i / 24) * Math.PI * 2) * 0.09, 1.657, Math.cos((i / 24) * Math.PI * 2) * 0.09]), 40, 0.0048, ['#f6efdc', GOLD], { closed: true });
  // A jewel hanging in the parting
  tube([[0, 1.478, 0.138], [0, 1.46, 0.137]], [0.0025, 0.0025], GOLD, { seg: 6, sides: 7 });
  p.ball(0.0085, 0.0085, 0.004, 0, 1.452, 0.136, GOLD, { seg: 12, rings: 9 });
  p.put(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 48), GREEN, 0, 1.55, -0.13, { rot: [Math.PI / 2 - 0.12, 0, 0] });
  for (let i = 0; i < 18; i += 1) {
    // Rays of gold on the green of the disc
    const a = (i / 18) * Math.PI * 2;
    [0.0125, -0.0125].forEach((dz) => p.ball(0.036, 0.0068, 0.004, Math.cos(a) * 0.115, 1.55 + Math.sin(a) * 0.115, -0.13 + dz - Math.sin(a) * 0.0139, GOLD, { seg: 10, rings: 6, rot: [-0.12, 0, a] }));
  }
  p.ring(0.17, 0.016, 0, 1.55, -0.13, GOLD, { rot: [-0.12, 0, 0], seg: 56, tube: 10 });
  for (let i = 0; i < 28; i += 1) {
    const a = (i / 28) * Math.PI * 2;
    p.ball(0.0135, 0.0135, 0.009, Math.cos(a) * 0.19, 1.55 + Math.sin(a) * 0.19, -0.13 - Math.sin(a) * 0.022, GOLD, { seg: 10, rings: 7 });
  }
}
