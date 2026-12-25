import * as THREE from 'three';
import { handForm, footForm } from './handForm.js';

/*
 * Tools for the statues: smooth limbs, moulded forms, hands, feet, eyes, beads,
 * gold scrolls and flowers, and the way such statues are airbrushed. Sizes are
 * for a figure about 1.8 m high; group() scales them for others.
 */
export const V = (a) => new THREE.Vector3(...a);
export const mix = (a, b, t) => a + (b - a) * t;
export const clamp01 = (v) => Math.max(0, Math.min(1, v));
export const smooth = (a, b, v) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const bell = (d, w) => Math.exp(-(d * d) / (w * w));

/* A grid of rows x columns, closed round the columns, as one indexed surface. */
export function skin(rows, cols, at) {
  const pos = [];
  const uv = [];
  const index = [];
  const v = new THREE.Vector3();
  for (let i = 0; i <= rows; i += 1) {
    for (let j = 0; j <= cols; j += 1) {
      at(i / rows, (j / cols) * Math.PI * 2, v);
      pos.push(v.x, v.y, v.z);
      uv.push(j / cols, i / rows);
      if (i < rows && j < cols) {
        const k = i * (cols + 1) + j;
        index.push(k, k + 1, k + cols + 1, k + 1, k + cols + 2, k + cols + 1);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  // Whichever way the grid was walked, its faces look outwards
  let [mx, my, mz] = [0, 0, 0];
  for (let i = 0; i < pos.length; i += 3) {
    mx += pos[i];
    my += pos[i + 1];
    mz += pos[i + 2];
  }
  mx /= pos.length / 3;
  my /= pos.length / 3;
  mz /= pos.length / 3;
  let volume = 0;
  for (let i = 0; i < index.length; i += 3) {
    const a = index[i] * 3;
    const b = index[i + 1] * 3;
    const c = index[i + 2] * 3;
    const bx = pos[b] - mx;
    const by = pos[b + 1] - my;
    const bz = pos[b + 2] - mz;
    const cx = pos[c] - mx;
    const cy = pos[c + 1] - my;
    const cz = pos[c + 2] - mz;
    volume += (pos[a] - mx) * (by * cz - bz * cy) + (pos[a + 1] - my) * (bz * cx - bx * cz) + (pos[a + 2] - mz) * (bx * cy - by * cx);
  }
  if (volume < 0) for (let i = 0; i < index.length; i += 3) [index[i], index[i + 1]] = [index[i + 1], index[i]];
  geo.setIndex(index);
  geo.computeVertexNormals();
  // No seam where the last column meets the first
  const n = geo.attributes.normal;
  for (let i = 0; i <= rows; i += 1) {
    const [a, b] = [i * (cols + 1), i * (cols + 1) + cols];
    v.set(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
    n.setXYZ(a, v.x, v.y, v.z);
    n.setXYZ(b, v.x, v.y, v.z);
  }
  return geo;
}

/* A limb through some points, its thickness given at each, with round ends. */
export function limb(points, radii, { seg: long = 26, sides: round = 18, ripple = 0, folds = 9, along = null } = {}) {
  const seg = Math.max(6, Math.round(long * 0.6));
  const sides = Math.max(7, Math.round(round * 0.72));
  const curve = new THREE.CatmullRomCurve3(points.map(V), false, 'centripetal');
  const CAP = 3;
  const rows = seg + CAP * 2;
  const rings = [];
  const side = new THREE.Vector3();
  const dir = new THREE.Vector3();
  let last = null;
  for (let i = 0; i <= rows; i += 1) {
    const t = Math.min(1, Math.max(0, (i - CAP) / seg));
    const at = curve.getPoint(t);
    curve.getTangent(t, dir);
    if (!last) last = new THREE.Vector3(0, 1, 0).addScaledVector(dir, -dir.y).lengthSq() > 0.05 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    side.copy(last).addScaledVector(dir, -last.dot(dir)).normalize();
    last = side.clone();
    const k = t * (radii.length - 1);
    const n = Math.min(radii.length - 2, Math.floor(k));
    const e = k - n;
    let r = mix(radii[n], radii[n + 1], e * e * (3 - 2 * e)) * (along ? along(t) : 1);
    const over = i < CAP ? CAP - i : i > rows - CAP ? i - (rows - CAP) : 0;
    if (over) {
      const a = (over / CAP) * (Math.PI / 2);
      at.addScaledVector(dir, Math.sin(a) * r * (i < CAP ? -1 : 1));
      r *= Math.max(0.001, Math.cos(a));
    }
    rings.push({ at, r, t, open: 1 - over / CAP, side: last, up: new THREE.Vector3().crossVectors(dir, last) });
  }
  return skin(rows, sides, (u, a, out) => {
    const g = rings[Math.round(u * rows)];
    const r = g.r * (1 + ripple * g.open * Math.cos(folds * a + g.t * 5));
    out.copy(g.at).addScaledVector(g.side, Math.cos(a) * r).addScaledVector(g.up, Math.sin(a) * r);
  });
}

/* Head: a soft oval with brow, sockets, nose and chin drawn out of it. */
export function face() {
  const geo = new THREE.SphereGeometry(1, 52, 40);
  const p = geo.attributes.position;
  const g = (d, w) => Math.exp(-(d * d) / (w * w));
  for (let i = 0; i < p.count; i += 1) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const jaw = y < 0 ? 1 - 0.3 * (-y) ** 1.7 : 1;
    const ahead = Math.max(0, z);
    let out = z * 0.108 * (y < 0 ? 1 - 0.1 * y * y : 1);
    const bridge = y > -0.26 ? mix(1, 0.2, Math.min(1, (y + 0.26) / 0.5)) : Math.max(0, 1 - (-0.26 - y) / 0.09);
    out += ahead * (0.021 * bridge * g(x, 0.1 + 0.05 * bridge) * (y < 0.34 ? 1 : 0) + 0.008 * g(y + 0.82, 0.16) * g(x, 0.24) - 0.0075 * g(Math.abs(x) - 0.38, 0.17) * g(y - 0.12, 0.13) + 0.004 * g(Math.abs(x) - 0.5, 0.22) * g(y + 0.2, 0.22));
    p.setXYZ(i, x * 0.103 * jaw, y * 0.137, out);
  }
  geo.computeVertexNormals();
  return geo;
}

/* A ball pushed into shape: form(v) moves each point of the unit sphere. */
export function mould(seg, rings, form) {
  const geo = new THREE.SphereGeometry(1, seg, rings);
  const p = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 1) {
    form(v.fromBufferAttribute(p, i));
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

/*
 * A bare torso. rings: [half width, half depth, height], from the waist up.
 * The chest, the middle line, the belly and the spine are worked into it.
 */
export function torso(rings, { chest, navel, size = 1, belly = 1 }) {
  const last = rings.length - 1;
  return skin(34, 60, (u, a, out) => {
    const k = u * last;
    const n = Math.min(last - 1, Math.floor(k));
    const e = k - n;
    // A smooth curve through the rings
    const [w, d, y] = [0, 1, 2].map((i) => {
      const [a0, a1, a2, a3] = [rings[Math.max(0, n - 1)][i], rings[n][i], rings[n + 1][i], rings[Math.min(last, n + 2)][i]];
      return 0.5 * (2 * a1 + (a2 - a0) * e + (2 * a0 - 5 * a1 + 4 * a2 - a3) * e * e + (3 * a1 - a0 - 3 * a2 + a3) * e ** 3);
    });
    const [c, z] = [Math.cos(a), Math.sin(a)];
    let push = 0;
    if (z > 0) {
      push += 0.034 * size * (bell(c - 0.42, 0.3) + bell(c + 0.42, 0.3)) * bell(y - chest, 0.075 * size) * z;
      push -= 0.012 * size * bell(c, 0.09) * smooth(navel - 0.05 * size, chest, y);
      push -= 0.014 * size * bell(c, 0.075) * bell(y - navel, 0.02 * size);
      push += 0.006 * size * belly * bell(Math.abs(c) - 0.22, 0.14) * Math.sin(((y - navel) / (chest - navel)) * Math.PI * 3) * (y > navel && y < chest ? 1 : 0);
    } else push -= 0.016 * size * bell(c, 0.13);
    out.set(c * (w + push * 0.4), y, z * (d + push));
  });
}

/*
 * How the figures are painted: the colour as it is in front, a deeper one blown
 * into the sides, the undersides and between the limbs, a little light on top.
 */
export const airbrush = (deep, strong = 0.6, light = null) => {
  const [dark, pale] = [new THREE.Color(deep), light && new THREE.Color(light)];
  return (c, at, n) => {
    c.lerp(dark, strong * clamp01(0.75 * (1 - Math.abs(n.z)) ** 1.4 + 0.5 * Math.max(0, -n.y) + 0.35 * Math.max(0, -n.z)));
    if (pale) c.lerp(pale, 0.4 * Math.max(0, n.y * 0.6 + n.z * 0.5) ** 3);
  };
};

// rough: how much coarser hands and feet are worked, which takes most of the time (phones)
export function sculptor(p, { fine = 1, rough = 1 } = {}) {
  const put = (geo, colour, more) => p.put(geo, colour, 0, 0, 0, more);
  const count = (n) => Math.max(5, Math.round(n * fine));
  const tube = (points, radii, colour, more = {}) => put(limb(points, radii, { ...more, seg: count(more.seg || 26), sides: count(more.sides || 18) }), colour, { shade: more.shade || null });
  const orb = (r, at, colour, more = {}) => p.ball(...r, ...at, colour, { ...more, seg: count(more.seg || 22), rings: count(more.rings || 15) });
  const beads = (points, n, r, colour, more = {}) => {
    const curve = new THREE.CatmullRomCurve3(points.map(V), more.closed || false);
    for (let i = 0; i < n + (more.closed ? 0 : 1); i += 1) {
      const q = curve.getPointAt(i / n);
      p.ball(r, r, r, q.x, q.y, q.z, Array.isArray(colour) ? colour[i % colour.length] : colour, { seg: 7, rings: 5, shade: more.shade });
    }
  };
  // A bangle round a limb at a point, square to the way it runs
  const bangle = (at, dir, r, thick, colour, more = {}) => {
    const geo = new THREE.TorusGeometry(r, thick, 6, count(more.seg || 22));
    if (more.wide) geo.scale(1, 1, more.wide);
    geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), V(dir).normalize()));
    geo.translate(...at);
    put(geo, colour);
  };
  // Puts a group of pieces at a place, turned and scaled
  const group = (at, scale, rot, fn) => {
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(...(rot || [0, 0, 0]), 'YXZ'));
    const s = Array.isArray(scale) ? V(scale) : new THREE.Vector3(scale, scale, scale);
    p.within(new THREE.Matrix4().compose(V(at), q, s), fn);
  };
  // A scroll of gold wire lying on a surface: `out` is where that surface faces
  const scroll = (at, out, r, colour, { turn = 0, flip = 1, thick = 0.14, leaf = true } = {}) => {
    const z = V(out).normalize();
    const x = new THREE.Vector3(0, 1, 0).cross(z);
    if (x.lengthSq() < 0.01) x.set(1, 0, 0);
    x.normalize();
    const y = new THREE.Vector3().crossVectors(z, x);
    const point = (a, b, lift) => V(at).addScaledVector(x, a * flip).addScaledVector(y, b).addScaledVector(z, lift);
    const points = [];
    for (let i = 0; i <= 12; i += 1) {
      const a = turn + (i / 12) * Math.PI * 3.1;
      const d = r * (1 - 0.8 * (i / 12));
      points.push(point(Math.cos(a) * d, Math.sin(a) * d, r * 0.06).toArray());
    }
    put(limb(points, [r * thick * 0.5, r * thick, r * thick * 1.1, r * thick * 1.5], { seg: count(34), sides: 8 }), colour);
    if (leaf) {
      const tip = point(Math.cos(turn - 0.5) * r * 1.35, Math.sin(turn - 0.5) * r * 1.35, r * 0.05);
      const from = point(Math.cos(turn) * r, Math.sin(turn) * r, r * 0.05);
      put(limb([from.toArray(), from.clone().lerp(tip, 0.55).toArray(), tip.toArray()], [r * 0.1, r * 0.2, r * 0.03], { seg: 9, sides: 8 }), colour);
    }
  };
  // A cut stone in a gold setting
  const gem = (at, out, r, colour, gold, { tall = 1.25, dots = 0 } = {}) => {
    const z = V(out).normalize();
    const turn = [Math.asin(-z.y), Math.atan2(z.x, z.z), 0];
    group(at, 1, turn, () => {
      p.ring(r, r * 0.2, 0, 0, 0, gold, { scale: [1, tall, 0.8], seg: count(18), tube: 6 });
      p.ball(r * 0.88, r * 0.88 * tall, r * 0.5, 0, 0, 0, colour, { seg: count(14), rings: count(9), shade: (c, at2, n) => c.lerp(new THREE.Color('#ffffff'), 0.5 * Math.max(0, n.y * 0.7 + n.z * 0.4 - 0.45)) });
      for (let i = 0; i < dots; i += 1) {
        const a = (i / dots) * Math.PI * 2;
        p.ball(r * 0.17, r * 0.17, r * 0.17, Math.cos(a) * r * 1.32, Math.sin(a) * r * 1.32 * tall, 0, gold, { seg: 6, rings: 5 });
      }
    });
  };
  // A marigold: ruffled petals round a darker heart
  const flower = (at, r, colour, { turn = 0, flat = 0.72 } = {}) => {
    const geo = mould(count(16), count(8), (v) => {
      const a = Math.atan2(v.z, v.x);
      const k = 1 + 0.14 * Math.cos(a * 8 + v.y * 5 + turn) * (1 - Math.abs(v.y) * 0.6);
      v.set(v.x * k * r, v.y * r * flat, v.z * k * r);
    });
    p.put(geo, colour, ...at, { rot: [turn * 0.7, turn, turn * 0.4], shade: (c, q) => c.multiplyScalar(0.72 + 0.42 * clamp01(Math.hypot(q.x, q.z) / r) + 0.1 * Math.cos(Math.atan2(q.z, q.x) * 8)) });
  };
  const garland = (points, n, r, colours, more = {}) => {
    const curve = new THREE.CatmullRomCurve3(points.map(V), more.closed || false);
    for (let i = 0; i <= n; i += 1) flower(curve.getPointAt(i / n).toArray(), r * (0.92 + ((i * 7) % 5) * 0.04), colours[Math.floor(i / (more.each || 1)) % colours.length], { turn: i * 1.9, flat: more.flat });
  };

  /*
   * A hand at the wrist: fingers run along `to`, the palm looks along `palm`.
   * curl: 0 open .. 1.4 a fist. spread: fingers apart. full: heavier or slimmer.
   */
  const hand = (wrist, to, palm, { curl = 0.1, spread = 1, flip = 1, full = 1, skin: tone, inner = null, shade = null, nails = null, ring = null } = {}) => {
    const y = V(to).normalize();
    const z = V(palm).addScaledVector(y, -V(palm).dot(y)).normalize();
    const x = new THREE.Vector3().crossVectors(y, z).multiplyScalar(flip);
    const world = new THREE.Matrix4().makeBasis(x, y, z).setPosition(V(wrist));
    const inverse = world.clone().invert();
    const { geo, digits } = handForm({ curl, spread, full, cell: (0.00225 * rough) / Math.sqrt(fine) });
    geo.applyMatrix4(world);
    if (world.determinant() < 0) for (let i = 0, k = geo.index.array; i < k.length; i += 3) [k[i], k[i + 1]] = [k[i + 1], k[i]];
    // The palm can have a colour of its own; its lines and the finger joints are drawn in
    const rose = inner && new THREE.Color(inner);
    const spot = new THREE.Vector3();
    const g = (d, w) => Math.exp(-(d * d) / (w * w));
    const LINES = [[-0.026, 0.056, 0.018, 0.069, 0.009], [-0.024, 0.043, 0.024, 0.056, 0.004], [0.007, 0.018, 0.024, 0.054, -0.007]];
    put(geo, tone, { shade: (c, q, n, open) => {
      if (shade) shade(c, q, n);
      const face = n.dot(z);
      if (rose) c.lerp(rose, smooth(-0.15, 0.45, face));
      spot.copy(q).applyMatrix4(inverse);
      let dark = 0;
      if (face > 0.2 && spot.y < 0.074) LINES.forEach(([ax, ay, bx, by, bow]) => {
        const [ux, uy] = [bx - ax, by - ay];
        const t = ((spot.x - ax) * ux + (spot.y - ay) * uy) / (ux * ux + uy * uy);
        const off = ((spot.x - ax) * uy - (spot.y - ay) * ux) / Math.hypot(ux, uy) + bow * 4 * t * (1 - t);
        if (t > 0 && t < 1) dark = Math.max(dark, 0.2 * g(off, 0.0012) * Math.sin(t * Math.PI) ** 0.5);
      });
      digits.forEach((chain, i) => chain.forEach(([ax, ay, az, bx, by, bz, ra], j) => {
        if (i === 4 && !j) return;
        if (Math.abs(spot.x - ax) > ra * 1.5 || Math.abs(spot.y - ay) > ra * 1.5 || Math.abs(spot.z - az) > ra * 1.5) return;
        const len = Math.hypot(bx - ax, by - ay, bz - az);
        const along = ((spot.x - ax) * (bx - ax) + (spot.y - ay) * (by - ay) + (spot.z - az) * (bz - az)) / len;
        dark = Math.max(dark, (face > 0 ? 0.1 : j ? 0.07 : 0) * g(along, 0.0014));
      }));
      c.multiplyScalar((1 - dark) * mix(0.5, 1, open));
    } });
    // Nails, let into the back of each fingertip
    const tip = (chain) => {
      const [ax, ay, az, bx, by, bz, ra, rb] = chain[2];
      const d = new THREE.Vector3(bx - ax, by - ay, bz - az).normalize();
      return { d, a: new THREE.Vector3(ax, ay, az), b: new THREE.Vector3(bx, by, bz), ra, rb };
    };
    if (nails) digits.forEach((chain, i) => {
      const { d, a, b, ra, rb } = tip(chain);
      const back = new THREE.Vector3(i === 4 ? 0.75 : 0, 0, -1);
      back.addScaledVector(d, -back.dot(d)).normalize();
      const side = new THREE.Vector3().crossVectors(d, back);
      const mid = a.lerp(b, 0.86);
      const r = mix(ra, rb, 0.86);
      put(skin(count(8), count(20), (u, w, out) => {
        const q = u * Math.PI;
        const [s, l] = [Math.sin(q) * Math.cos(w), Math.sin(q) * Math.sin(w)];
        out.copy(mid).addScaledVector(side, s * r * 0.66).addScaledVector(d, l * r * 0.95).addScaledVector(back, r * (0.93 + Math.cos(q) * 0.1 - s * s * 0.24 - Math.max(0, l) ** 2 * 0.1)).applyMatrix4(world);
      }), nails);
    });
    if (ring) {
      const [ax, ay, az, bx, by, bz, ra] = digits[2][0];
      const at = new THREE.Vector3(ax, ay, az).lerp(new THREE.Vector3(bx, by, bz), 0.52).applyMatrix4(world);
      bangle(at.toArray(), new THREE.Vector3(bx - ax, by - ay, bz - az).transformDirection(world).toArray(), ra * 1.0, 0.0014, ring, { seg: 22 });
    }
  };

  /*
   * A foot in one skin, see footForm. ankle: the middle of the joint. toward: the
   * way the toes point. shin: the way the leg leaves it; the back of the foot then
   * faces between the two, as an ankle bends. top: where the back of the foot faces, if
   * it should be another way. left: a left foot. size: heel to toe. wide: fuller or slimmer.
   * leg, even: see footForm. Gives back the way from its own measure to the statue's.
   */
  const foot = (ankle, { toward = [0, 0, 1], shin = null, top = shin || [0, 1, 0], left = false, size, wide = 1, leg = 1, even = false, skin: tone, nail = '#c8443f', shade = null, alta = null }) => {
    const z = V(toward).normalize();
    const up = V(top);
    const y = up.addScaledVector(z, -up.dot(z)).normalize();
    const x = new THREE.Vector3().crossVectors(y, z).multiplyScalar(left ? -1 : 1); // to the big toe
    const world = new THREE.Matrix4().makeBasis(x, y, z).scale(new THREE.Vector3(size, size, size)).setPosition(V(ankle)).multiply(new THREE.Matrix4().makeTranslation(0, -0.3, 0));
    const bend = shin ? Math.atan2(-V(shin).normalize().dot(z), V(shin).normalize().dot(y)) : 0;
    const { geo, digits } = footForm({ bend, wide, leg, even, cell: (0.0168 * rough) / Math.max(1, Math.sqrt(fine)) });
    geo.applyMatrix4(world);
    if (world.determinant() < 0) for (let i = 0, k = geo.index.array; i < k.length; i += 3) [k[i], k[i + 1]] = [k[i + 1], k[i]];
    const inverse = world.clone().invert();
    const spot = new THREE.Vector3();
    const rose = alta && new THREE.Color(alta);
    put(geo, tone, { shade: (c, at, n, open) => {
      shade?.(c, at, n);
      spot.copy(at).applyMatrix4(inverse);
      if (rose) c.lerp(rose, 0.5 * smooth(0.075, 0.02, spot.y) + 0.22 * smooth(0.55, 0.75, spot.z));
      c.multiplyScalar(mix(0.42, 1, open));
    } });
    digits.forEach((chain, i) => {
      const [ax, ay, az, bx, by, bz, ra, rb] = chain[chain.length - 1];
      const d = new THREE.Vector3(bx - ax, by - ay, bz - az).normalize();
      const back = new THREE.Vector3(0, 1, 0).addScaledVector(d, -d.y).normalize();
      const side = new THREE.Vector3().crossVectors(d, back);
      const at = i ? 0.9 : 0.86;
      const mid = new THREE.Vector3(ax, ay, az).lerp(new THREE.Vector3(bx, by, bz), at);
      const r = mix(ra, rb, at);
      put(skin(count(9), count(22), (u, w, out) => {
        const q = u * Math.PI;
        const [s, l] = [Math.sin(q) * Math.cos(w), Math.sin(q) * Math.sin(w)];
        out.copy(mid).addScaledVector(side, s * r * 0.64).addScaledVector(d, l * r * (i ? 0.72 : 0.78)).addScaledVector(back, r * (1.05 + Math.cos(q) * 0.12 - s * s * 0.26 - Math.max(0, l) ** 2 * 0.2)).applyMatrix4(world);
      }), nail);
    });
    return world;
  };

  return { put, tube, orb, beads, bangle, group, scroll, gem, flower, garland, hand, foot, count };
}
