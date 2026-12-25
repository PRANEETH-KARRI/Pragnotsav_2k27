import * as THREE from 'three';
import { rand, translucent } from '../kit/campusKit.js';
import { collector } from '../places/mainGate.js';
import { makeClump } from '../places/entryRoad.js';

/*
 * Plants close enough to walk past, in real metres: neem trees with proper
 * limbs, leafy hedges and bushes, small street trees and cordylines. Everything
 * is gathered first and drawn in a handful of instanced meshes by finish().
 */

const UP = new THREE.Vector3(0, 1, 0);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

/* A handful of pointed leaves opening upwards; hedges are covered in these. */
function makeTuft(leaves) {
  const pos = [];
  const nor = [];
  const col = [];
  const idx = [];
  for (let i = 0; i < leaves; i += 1) {
    const a = i * 2.4 + rand(-0.4, 0.4);
    const lift = rand(0.15, 1.35);
    const l = rand(0.11, 0.18);
    const w = l * 0.17;
    const [ca, sa, cl, sl] = [Math.cos(a), Math.sin(a), Math.cos(lift), Math.sin(lift)];
    const base = [ca * 0.03 + rand(-0.05, 0.05), rand(-0.05, 0.03), sa * 0.03 + rand(-0.05, 0.05)];
    const at = pos.length / 3;
    const shade = rand(0.75, 1.1);
    [[0, 0, 0.5], [0.45, 1, 0.9], [0.45, -1, 0.8], [1, 0, 1.15]].forEach(([t, side, light]) => {
      const drop = t * t * l * 0.22;
      pos.push(base[0] + ca * cl * l * t - sa * w * side, base[1] + sl * l * t - drop, base[2] + sa * cl * l * t + ca * w * side);
      nor.push(ca * 0.4, 0.85, sa * 0.4);
      col.push(light * shade, light * shade, light * shade);
    });
    idx.push(at, at + 1, at + 2, at + 2, at + 1, at + 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  return geo;
}

/* One drooping twig of a mast tree: long wavy leaves hanging outwards along +x. */
function makeDrape(leaves) {
  const pos = [];
  const nor = [];
  const col = [];
  const idx = [];
  for (let i = 0; i < leaves; i += 1) {
    const a = rand(-1.05, 1.05); // to either side of the twig
    const l = rand(0.32, 0.5);
    const w = rand(0.03, 0.043);
    const fall = rand(0.62, 1.12);
    const [ca, sa] = [Math.cos(a), Math.sin(a)];
    const from = [rand(-0.08, 0.2), rand(-0.1, 0.1), rand(-0.16, 0.16)];
    const at = pos.length / 3;
    const shade = rand(0.72, 1.12);
    const turn = rand(0, 6.28);
    for (let s = 0; s <= 4; s += 1) {
      const t = s / 4;
      const out = l * Math.sin(t * 1.25) * Math.cos(fall * 0.8);
      const y = 0.05 * Math.sin(t * 3) - l * fall * t * t * 0.95 - l * 0.12 * t;
      const wave = Math.sin(t * 9 + turn) * 0.012;
      const half = w * [0.35, 1, 1.05, 0.72, 0.04][s];
      [-1, 1].forEach((k) => {
        pos.push(from[0] + ca * out - sa * (half * k + wave), from[1] + y, from[2] + sa * out + ca * (half * k + wave));
        nor.push(ca * 0.62 - sa * k * 0.45, 0.62, sa * 0.62 + ca * k * 0.45);
        const light = shade * (0.62 + 0.5 * t) * (k > 0 ? 1.08 : 0.92);
        col.push(light, light, light);
      });
      if (s) {
        const q = at + s * 2;
        idx.push(q - 2, q - 1, q, q, q - 1, q + 1);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  return geo;
}

/* A bending limb in one piece: a ring of points at every joint, [centre, radius, direction]. */
function limbTube(rings, seg) {
  const [pos, nor, uv, idx] = [[], [], [], []];
  const x = new THREE.Vector3();
  const y = new THREE.Vector3();
  const out = new THREE.Vector3();
  x.crossVectors(rings[0][2], Math.abs(rings[0][2].y) > 0.9 ? new THREE.Vector3(1, 0, 0) : UP);
  rings.forEach(([at, r, d], k) => {
    x.addScaledVector(d, -x.dot(d)).normalize();
    y.crossVectors(d, x);
    for (let i = 0; i <= seg; i += 1) {
      const a = (i / seg) * Math.PI * 2;
      out.copy(x).multiplyScalar(Math.cos(a)).addScaledVector(y, Math.sin(a));
      nor.push(out.x, out.y, out.z);
      pos.push(at.x + out.x * r, at.y + out.y * r, at.z + out.z * r);
      uv.push(i / seg, k);
      if (k && i) {
        const n = pos.length / 3 - 1;
        const under = n - seg - 1;
        idx.push(under - 1, under, n - 1, under, n, n - 1);
      }
    }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  return geo;
}

/* One neem, about 7 m: a leaning trunk that forks low, and where its leaves hang. */
function growNeem({ lean, forks, mobile, slim = false, full = 1 }) {
  const wood = collector();
  const tips = [];
  const v = () => new THREE.Vector3(rand(-1, 1), rand(-1, 1), rand(-1, 1));
  const LENGTH = slim ? [2.5, 1.5, 0.95, 0.6, 0.4] : [1.75, 2.0, 1.45, 1.05, 0.75];
  const open = slim ? 0.6 : 1; // how far limbs spread from the one that carries them
  const limb = (from, dir, r, level) => {
    const steps = level < 3 ? 3 : 2;
    const len = LENGTH[level] * rand(0.85, 1.15);
    const a = from.clone();
    const d = dir.clone();
    let thick = r;
    const rings = [[a.clone(), r, d.clone()]];
    for (let s = 0; s < steps; s += 1) {
      const b = a.clone().addScaledVector(d, len / steps + 0.02);
      const next = r * (1 - (0.36 * (s + 1)) / steps);
      thick = next;
      a.copy(b);
      if (level > 2 || (level === 2 && s === 2)) tips.push(a.clone());
      d.addScaledVector(v(), level < 2 ? 0.13 : 0.26);
      d.y += level < 2 ? 0.1 : 0.02;
      d.normalize();
      rings.push([b, next, d.clone()]);
    }
    wood.put(limbTube(rings, level < 2 ? 8 : 5), '#ffffff', 0, 0, 0);
    if (level === 4) return;
    const n = level === 0 ? forks : Math.random() < 0.45 ? 3 : 2;
    const side = new THREE.Vector3().crossVectors(d, Math.abs(d.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : UP).normalize();
    const turn = rand(0, 6.28);
    for (let i = 0; i < n; i += 1) {
      const child = d.clone().applyAxisAngle(side, (level === 0 ? rand(0.55, 0.8) : rand(0.4, 0.78)) * open);
      child.applyAxisAngle(d, turn + (i / n) * Math.PI * 2 + rand(-0.3, 0.3));
      // Limbs reach outwards and never dive to the ground
      if (child.y < 0.12) child.y = rand(0.12, 0.3);
      limb(a, child.normalize(), thick * (n === 2 ? 0.8 : 0.7), level + 1);
    }
  };
  limb(new THREE.Vector3(0, -0.15, 0), new THREE.Vector3(lean, 1, lean * 0.3).normalize(), slim ? 0.075 : 0.18, 0);

  const mid = tips.reduce((sum, t) => sum.add(t), new THREE.Vector3()).divideScalar(tips.length);
  const wide = Math.max(...tips.map((t) => t.distanceTo(mid)));
  const sprays = [];
  const total = (mobile ? 800 : 3200) * (slim ? 0.24 * full : 1);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const spin = new THREE.Quaternion();
  for (let i = 0; i < total; i += 1) {
    const at = tips[i % tips.length].clone().add(v().multiplyScalar(0.62));
    const out = at.clone().sub(mid);
    const far = Math.min(1, out.length() / wide);
    // Sprays point out of the crown and hang a little
    const way = out.normalize().addScaledVector(v(), 0.75);
    way.y -= 0.25;
    q.setFromUnitVectors(UP, way.normalize());
    spin.setFromAxisAngle(UP, rand(0, 6.28));
    const size = rand(0.32, 0.54) * (mobile ? 1.9 : 1);
    m.compose(at, q.multiply(spin), new THREE.Vector3(size, size, size));
    const b = 0.42 + 0.5 * far * far + 0.42 * Math.max(0, out.y) + rand(-0.08, 0.12);
    const young = Math.random() < 0.2 ? 1.3 : 1.08;
    sprays.push([m.clone(), new THREE.Color(b * young, b * 1.06, b * 0.6)]);
  }
  return { wood: wood.merge(), sprays };
}

/*
 * Fewer leaves the further away the camera is. The list is in random order, so
 * drawing only the first part of it thins everything evenly.
 */
const near = new THREE.Vector3();
// Metres to the planted strip: the road side, then the front of the building
const frontGap = (at) => Math.min(Math.hypot(at.x - 14, at.y, Math.max(0, at.z + 8, -60 - at.z)), Math.hypot(Math.max(0, 12 - at.x, at.x - 86), at.y, at.z + 53));

function thinOut(mesh, reach, least, gapTo) {
  const all = mesh.count;
  mesh.userData.all = all;
  mesh.userData.thin = [reach, least];
  mesh.onBeforeShadow = () => {
    mesh.count = all;
  };
  mesh.onBeforeRender = (renderer, scene, camera) => {
    near.setFromMatrixPosition(camera.matrixWorld);
    mesh.parent.worldToLocal(near);
    const gap = gapTo(near);
    mesh.count = Math.round(all * Math.max(least, Math.min(1, reach / Math.max(gap, 1))));
  };
}

export function createGreenery({ std, track, mobile, sprigMat, barkMap, gapTo = frontGap, barkTone = [1.9, 1.65, 1.45] }) {
  const thinned = (mesh, reach, least) => thinOut(mesh, reach, least, gapTo);
  const tufts = []; // [x, y, z, normal, size, tint]
  const cores = collector();
  const neems = [[], [], [], [], []];
  const blades = [];
  const taros = [];
  const lilies = [];
  const crowns = [];
  const cordylines = [];
  const drapes = [];
  const thin = mobile ? 0.4 : 1;
  cores.box(0.01, 0.01, 0.01, 0, -1, 0, '#28331a');

  const n3 = new THREE.Vector3();
  const tuft = (x, y, z, nx, ny, nz, size, tint) => tufts.push([x, y, z, n3.set(nx, ny + 0.35, nz).normalize().clone(), size * (mobile ? 1.5 : 1), tint]);

  /* Clipped hedge along a walked path of { x, z, dx, dz } half a metre apart. */
  const hedge = (steps, { w = 1.15, h = 1.15, top, side, y = 0, density = 46, core = '#33421f' }) => {
    steps.forEach(({ x, z, dx, dz, l }, step) => {
      cores.box(l + 0.1, h - 0.2, w - 0.3, x, y + (h - 0.2) / 2, z, core, { rot: [0, -Math.atan2(dz, dx), 0] });
      const place = (along, across, up, nx, ny, nz, tint) =>
        tuft(x + dx * along + nx * across, y + up, z + dz * along + nz * across, nx, ny, nz, rand(0.65, 1.05), tint);
      const count = (area) => Math.round(area * density * thin + Math.random() * 0.6);
      [-1, 1].forEach((k) => {
        const [nx, nz] = [-dz * k, dx * k];
        for (let i = 0; i < count(l * h); i += 1) {
          const up = rand(0.08, h - 0.05);
          place(rand(-l / 2, l / 2), w / 2 - 0.12 + rand(-0.06, 0.05), up, nx, 0, nz, up > h * rand(0.45, 0.95) ? pick(top) : pick(side));
        }
      });
      const end = step === 0 ? -1 : step === steps.length - 1 ? 1 : 0;
      for (let i = 0; end && i < count(w * h * 1.4); i += 1) {
        const up = rand(0.08, h - 0.05);
        const across = rand(-w / 2 + 0.05, w / 2 - 0.05);
        tuft(x + dx * end * (l / 2 + 0.07) - dz * across, y + up, z + dz * end * (l / 2 + 0.07) + dx * across, dx * end, 0, dz * end, rand(0.7, 1.1), up > h * 0.7 ? pick(top) : pick(side));
      }
      for (let i = 0; i < count(l * w * 1.5); i += 1) {
        const across = rand(-w / 2 + 0.08, w / 2 - 0.08);
        tuft(x + dx * rand(-l / 2, l / 2) - dz * across, y + h - 0.1 + rand(-0.05, 0.07), z + dz * rand(-l / 2, l / 2) + dx * across, 0, 1, 0, rand(0.7, 1.15), pick(top));
      }
    });
  };

  /* Round or flattened bush standing on y. */
  const bush = (x, y, z, rx, ry, tints, density = 80, heart = 0.78) => {
    cores.ball(rx * heart, ry * heart, rx * heart, x, y + ry, z, '#26321a', { seg: 10, rings: 7 });
    const n = Math.round(12.5 * rx * ry * density * 0.8 * thin) + 5;
    for (let i = 0; i < n; i += 1) {
      const u = 1 - ((i + 0.5) / n) * 1.8;
      const a = i * 2.39996;
      const r = Math.sqrt(1 - u * u);
      const k = rand(0.86, 1.04);
      tuft(x + r * Math.cos(a) * rx * k, y + ry + u * ry * k, z + r * Math.sin(a) * rx * k, r * Math.cos(a), u, r * Math.sin(a), rand(0.45, 0.68), pick(tints));
    }
  };

  /* Loose low planting: a low mound of tufts with bare stems under it. */
  const scrub = (x, y, z, r, h, tints) => {
    const n = Math.round(rand(17, 24) * (mobile ? 0.5 : 1));
    for (let i = 0; i < n; i += 1) {
      const a = rand(0, 6.28);
      const d = Math.sqrt(Math.random()) * r;
      tuft(x + Math.cos(a) * d, y + h * rand(0.35, 1) * (1 - (d / r) * 0.35), z + Math.sin(a) * d, Math.cos(a) * 0.5, 0.8, Math.sin(a) * 0.5, rand(0.75, 1.2), pick(tints));
    }
  };

  const neem = (x, z, size, turn = rand(0, 6.28), kind = Math.floor(rand(0, 3))) => neems[kind].push([x, z, size, turn]);

  /* A street tree on a thin stem, its long leaves hanging in an umbrella. */
  const sapling = (x, z, size = 1) => {
    cores.bar([x, 0, z], [x + rand(-0.06, 0.06), 1.7 * size, z], 0.035 * size, '#7d6a58', { r2: 0.025, seg: 6 });
    const n = mobile ? 18 : 62;
    cores.ball(0.46 * size, 0.42 * size, 0.46 * size, x, 2.3 * size, z, '#35491f', { seg: 10, rings: 7 });
    for (let i = 0; i < n; i += 1) {
      const a = i * 2.4;
      const u = Math.sqrt((i + 0.3) / n); // 0 at the top, 1 at the drip line
      const d = Math.min(1, u * 1.12) * rand(0.8, 0.98) * size;
      crowns.push([x + Math.cos(a) * d, (1.78 + 1.2 * (1 - u ** 1.7) + rand(-0.08, 0.14)) * size, z + Math.sin(a) * d, rand(0.85, 1.15) * size, pick(u < 0.3 ? ['#8fa044', '#a98b48', '#6b9038'] : ['#3b5f2a', '#335526', '#456d2f', '#587f36'])]);
      if (i % 3 === 1) cores.bar([x, 1.55 * size, z], [x + Math.cos(a) * d * 0.8, 2.3 * size, z + Math.sin(a) * d * 0.8], 0.018, '#7d6a58');
    }
  };
  const cordyline = (x, y, z, size, tint) => cordylines.push([x, y, z, size, tint]);
  const blade = (x, y, z, size, tint) => blades.push([x, y, z, size, tint]);
  const taro = (x, y, z, size) => taros.push([x, y, z, size, pick(['#5d8f35', '#74a344'])]);

  /* Spider lily: a fountain of broad green straps. */
  const lily = (x, y, z, size, tint) => lilies.push([x, y, z, size, tint]);

  /* Mast tree (Ashoka): a thin bare stem and a cone of hanging leaves, `h` metres to the tip. */
  const mast = (x, z, h = 3.4, wide = 0.95) => {
    const foot = Math.min(1.35, h * 0.36);
    const lean = [rand(-0.07, 0.07), rand(-0.07, 0.07)];
    const at = (t) => [x + lean[0] * t, z + lean[1] * t];
    cores.bar([x, 0, z], [x + lean[0], h * 0.93, z + lean[1]], 0.038, '#8a7862', { r2: 0.014, seg: 7 });
    const [cx, cz] = at(0.6);
    cores.lathe([[0.05, 0], [wide * 0.62, 0.1], [wide * 0.5, (h - foot) * 0.36], [wide * 0.14, (h - foot) * 0.66], [0, (h - foot) * 0.74]], cx, foot + 0.12, cz, '#2c4522', { seg: 9 });
    const n = Math.round((mobile ? 46 : 118) * (h / 3.4) * (0.6 + wide * 0.42));
    for (let i = 0; i < n; i += 1) {
      const u = (i + 0.5) / n; // 0 at the tip, 1 at the skirt
      const t = Math.sqrt(u);
      const a = i * 2.39996 + rand(-0.25, 0.25);
      const r = Math.max(0, wide * (t ** 0.85) * rand(0.8, 1.04) - 0.3);
      const y = h - 0.02 - (h - foot - 0.22) * t + rand(-0.07, 0.07);
      const [ax, az] = at(y / h);
      const young = u < 0.05 || (Math.random() < 0.09 && u < 0.6);
      drapes.push([ax + Math.cos(a) * r, y, az + Math.sin(a) * r, a, rand(0.86, 1.14) * (mobile ? 1.35 : 1) * (0.72 + 0.32 * t), young ? pick(['#a9bb3c', '#c0c94a', '#8fae3a']) : pick(u < 0.3 ? ['#5c8a33', '#4b7a2d', '#6b9638'] : ['#2f5a26', '#386829', '#2a4f22', '#457830'])]);
    }
  };

  /* A clipped ball of dark leaves on a few twisted stems. */
  const standard = (x, z, h = 1.6, r = 0.5) => {
    for (let i = 0; i < 4; i += 1) {
      const a = i * 1.7 + rand(-0.3, 0.3);
      cores.bar([x + Math.cos(a) * 0.05, 0, z + Math.sin(a) * 0.05], [x + Math.cos(a + 0.8) * 0.12, h - r * 1.3, z + Math.sin(a + 0.8) * 0.12], 0.036, '#a39379', { r2: 0.03, seg: 6 });
    }
    bush(x, h - r * 1.9, z, r, r * 0.95, ['#3d6b2c', '#4a7a33', '#335a26', '#6b9640'], 95);
  };
  /* A shrub of many upright stems, leafy only at the top. */
  const fan = (x, z, h) => {
    cores.bar([x, 0, z], [x, 0.5, z], 0.085, '#9b8a72', { r2: 0.1, seg: 8 });
    const n = mobile ? 7 : 12;
    for (let i = 0; i < n; i += 1) {
      const a = i * 2.4;
      const d = 0.16 + 0.3 * Math.sqrt(i / n);
      const [mx, mz] = [x + Math.cos(a) * d, z + Math.sin(a) * d];
      const top = h * rand(0.62, 0.8);
      cores.bar([x + Math.cos(a) * 0.05, 0.42, z + Math.sin(a) * 0.05], [mx, 0.85, mz], 0.028, '#9b8a72', { seg: 5 });
      cores.bar([mx, 0.84, mz], [x + Math.cos(a) * d * 1.25, top, z + Math.sin(a) * d * 1.25], 0.024, '#9b8a72', { r2: 0.015, seg: 5 });
      [0, 0.32].forEach((up) => crowns.push([x + Math.cos(a) * d * (1.3 + up), top - 0.25 + up, z + Math.sin(a) * d * (1.3 + up), rand(1.1, 1.4), pick(['#4f7a35', '#5f8d3e', '#456c30'])]));
    }
  };

  const finish = (group) => {
    const m = new THREE.Matrix4();
    const base = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const spin = new THREE.Quaternion();
    const at = new THREE.Vector3();
    const s = new THREE.Vector3();
    const c = new THREE.Color();
    const drawn = (geo, mat, count, fill, cast = true) => {
      if (!count) return;
      const inst = new THREE.InstancedMesh(track(geo), mat, count);
      fill(inst);
      inst.castShadow = cast;
      inst.receiveShadow = true;
      inst.frustumCulled = false;
      group.add(inst);
      return inst;
    };
    const leaf = translucent(std({ vertexColors: true, side: THREE.DoubleSide }), 0.16);
    for (let i = tufts.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [tufts[i], tufts[j]] = [tufts[j], tufts[i]];
    }
    const cover = drawn(makeTuft(mobile ? 9 : 13), leaf, tufts.length, (inst) =>
      tufts.forEach(([x, y, z, n, size, tint], i) => {
        q.setFromUnitVectors(UP, n).multiply(spin.setFromAxisAngle(UP, rand(0, 6.28)));
        inst.setMatrixAt(i, m.compose(at.set(x, y, z), q, s.setScalar(size)));
        inst.setColorAt(i, c.set(tint).multiplyScalar(rand(1.05, 1.6)));
      }), false);
    thinned(cover, 8, 0.15);
    const clumps = (list, shape) =>
      drawn(makeClump(shape), leaf, list.length, (inst) =>
        list.forEach(([x, y, z, size, tint], i) => {
          inst.setMatrixAt(i, m.compose(at.set(x, y, z), spin.setFromAxisAngle(UP, rand(0, 6.28)), s.setScalar(size)));
          inst.setColorAt(i, c.set(tint).multiplyScalar(rand(1.0, 1.45)));
        }));
    for (let i = crowns.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [crowns[i], crowns[j]] = [crowns[j], crowns[i]];
    }
    const heads = clumps(crowns, { blades: mobile ? 15 : 20, long: 0.31, wide: 0.066, up: [-0.4, 0.9], droop: 0.8, stem: 0.24, spread: 0.05 });
    if (heads) thinned(heads, 20, 0.35);
    for (let i = drapes.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [drapes[i], drapes[j]] = [drapes[j], drapes[i]];
    }
    const hung = drawn(makeDrape(mobile ? 8 : 12), leaf, drapes.length, (inst) => {
      inst.name = 'mast leaves';
      drapes.forEach(([x, y, z, a, size, tint], i) => {
        inst.setMatrixAt(i, m.compose(at.set(x, y, z), spin.setFromAxisAngle(UP, -a), s.setScalar(size)));
        inst.setColorAt(i, c.set(tint).multiplyScalar(rand(0.95, 1.4)));
      });
    });
    if (hung) thinned(hung, 24, 0.3);
    clumps(cordylines, { blades: mobile ? 18 : 30, long: 0.42, wide: 0.075, up: [0.4, 1.35], droop: 0.3, stem: 0.5, spread: 0.04 });
    clumps(blades, { blades: mobile ? 14 : 24, long: 0.5, wide: 0.022, up: [0.5, 1.35], droop: 0.85, spread: 0.03 });
    clumps(lilies, { blades: mobile ? 12 : 20, long: 0.86, wide: 0.055, up: [0.75, 1.42], droop: 0.8, spread: 0.07, segs: 5 });
    clumps(taros, { blades: 9, long: 0.62, wide: 0.42, up: [0.35, 1.1], droop: 0.55, stem: 0.4, spread: 0.12, segs: 5 });

    const core = new THREE.Mesh(track(cores.merge()), std({ vertexColors: true }));
    core.castShadow = true;
    core.receiveShadow = true;
    group.add(core);

    const bark = std({ map: barkMap, vertexColors: true });
    bark.color.setRGB(...barkTone);
    [{ lean: 0.34, forks: 2 }, { lean: -0.16, forks: 3 }, { lean: 0.55, forks: 2 }, { lean: 0.3, forks: 2, slim: true }, { lean: 0.07, forks: 3, slim: true, full: 1.9 }].forEach((habit, k) => {
      const trees = neems[k];
      if (!trees.length) return;
      const { wood, sprays } = growNeem({ ...habit, mobile });
      const frame = ([x, z, size, turn]) => base.compose(at.set(x, 0, z), q.setFromAxisAngle(UP, turn), s.setScalar(size));
      drawn(wood, bark, trees.length, (inst) => trees.forEach((t, i) => inst.setMatrixAt(i, frame(t))));
      const mesh = new THREE.InstancedMesh(track(new THREE.PlaneGeometry(1, 1)), sprigMat, trees.length * sprays.length);
      trees.forEach((t, i) => {
        frame(t);
        const tone = rand(0.88, 1.14);
        const dry = rand(0.95, 1.16);
        sprays.forEach(([local, colour], j) => {
          mesh.setMatrixAt(j * trees.length + i, m.multiplyMatrices(base, local));
          mesh.setColorAt(j * trees.length + i, c.copy(colour).multiplyScalar(tone).multiply(new THREE.Color(dry, 1, 1)));
        });
      });
      mesh.name = 'neem leaves';
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      thinned(mesh, 26, 0.5);
      group.add(mesh);
    });
  };

  const neemSpots = () => neems.flat();
  return { lily, hedge, bush, scrub, neem, sapling, cordyline, blade, taro, standard, fan, mast, finish, neemSpots, thin: thinned };
}
