import * as THREE from 'three';
import { rand, worldMapped, bounce, translucent } from './campusKit.js';
import { collector, makeBike, makeScooter } from './mainGate.js';
import { bend, patch, line, lamp, castle } from './paths.js';
import { wallKit, W } from './wallKit.js';
import { makeClump, buildHatchback } from './entryRoad.js';
import { buildCar } from './lawnSide.js';
import { G } from './blockSide.js';
import { buildCanteenSide } from './canteenSide.js';
import { makeBonding } from './canteenArt.js';
import { makeNameBoard, makeCyberBoard, makeRagging, makeGuide, makeCivilResults, makeChecker, makeLattice, makeFruit } from './exitArt.js';

/*
 * The far half of the side road, rebuilt from the photographs: the long front of
 * Block G (Information Technology) with its open corridors and stair tower, the
 * deep-set side and back of Mechanical, the Civil block (H), and the road out to
 * the exit gate. The gap before Civil with the canteen is in canteenSide.js.
 *
 * Real metres, on the same origin as sideRoad.js: +x away from the departments,
 * -z away from the admin block.
 */
// [x0, x1, z0, z1, height]; z0 is the wall towards Block G
export const CIVIL = { x0: 60, x1: 104, z0: -171.5, z1: -194, h: 21.3 };
export const EXIT_Z = -206.5; // the gate at the end of the road
const MECH = { x: 41.43, z0: -104.1, z1: -137.86 };
const [NEAR, FAR] = [44.8, 50.6]; // kerbs of the side road
const LANE_WALL = -146.2; // compound wall behind Mechanical
// The one block behind Mechanical, facing Civil over the road and the wall
export const REAR = { x0: -9.3, x1: 40.72, z0: -160, z1: -196.5, h: 17.4 };

const OLIVE = '#a8a593';
const TOWER = '#a5a29b';
const CREAM = '#f0e4c6';
const MAROON = '#7a3a38';
const RAIL = '#6f3440';
const RED = '#c65f48';
const GROOVE = '#9c4636';
const FIRE = '#c92a26';
const TAUPE = '#9a8f80';
const BAND = '#efe7d3';
const DARK = '#2b2f33';
const GREEN = ['#5f8230', '#6f9438', '#4f7029', '#84a040'];
const LILY = ['#4f8a34', '#5f9a3c', '#437a2e', '#7fb044'];
const LIME = ['#a9c43a', '#c3d23f', '#8fb536', '#d3d94c'];
const PLUM = ['#5a3a48', '#6d4450', '#4a3440', '#7a5a4e', '#574a3a'];
const LEAF = ['#2f5424', '#3a642b', '#29481f', '#477434'];
const any = (list) => list[Math.floor(Math.random() * list.length)];

/* A crown of arching fronds, their leaflets hanging to both sides of a pale rib. */
export function palmCrown({ count, long, leaf, pairs, up = 1.35, spread = 1.2, sag = 0.62, fine = 0.055 }) {
  const [pos, col, nor] = [[], [], []];
  const c = new THREE.Color();
  const tri = (list, n, ink) => list.forEach((v, i) => {
    pos.push(v.x, v.y, v.z);
    nor.push(n.x, n.y, n.z);
    c.set(ink[i]).toArray(col, col.length);
  });
  for (let f = 0; f < count; f += 1) {
    const turn = f * 2.39996;
    const lift = up - spread * (f / count);
    const l = long * rand(0.88, 1.1);
    const dir = new THREE.Vector3(Math.cos(turn), 0, Math.sin(turn));
    const across = new THREE.Vector3(-dir.z, 0, dir.x);
    const at = (t) => dir.clone().multiplyScalar(l * t * Math.cos(lift * (1 - t * 0.6))).setY(l * (Math.sin(lift) * t - sag * t * t));
    const n = new THREE.Vector3(dir.x * 0.35, 0.9, dir.z * 0.35);
    for (let i = 0; i < 9; i += 1) {
      const [a, b] = [at(i / 9), at((i + 1) / 9)];
      const w = 0.016 * (1 - i / 11) * long;
      const [a1, a2, b1] = [a.clone().addScaledVector(across, w), a.clone().addScaledVector(across, -w), b.clone().addScaledVector(across, w * 0.8)];
      tri([a1, a2, b1], n, ['#a3ab4e', '#a3ab4e', '#a3ab4e']);
      tri([a2, b.clone().addScaledVector(across, -w * 0.8), b1], n, ['#a3ab4e', '#a3ab4e', '#a3ab4e']);
    }
    for (let i = 3; i <= pairs; i += 1) {
      const t = i / pairs;
      const a = at(t);
      const s = leaf * Math.sin(Math.PI * Math.min(0.97, t * 0.8 + 0.16)) * rand(0.88, 1.1) + 0.04;
      const ink = any(['#4f8230', '#5f9238', '#477a2c', '#6fa040']);
      [-1, 1].forEach((k) => {
        const mid = a.clone().addScaledVector(across, k * s * 0.5).addScaledVector(dir, s * 0.32);
        mid.y += s * 0.06;
        const tip = a.clone().addScaledVector(across, k * s * 0.86).addScaledVector(dir, s * 0.62);
        tip.y -= s * rand(0.28, 0.5);
        const w = fine * leaf;
        const m1 = mid.clone().addScaledVector(dir, w);
        const m2 = mid.clone().addScaledVector(dir, -w);
        const side = new THREE.Vector3(across.x * k * 0.4, 0.85, across.z * k * 0.4);
        tri([a, m2, m1], side, ['#8fae48', ink, ink]);
        tri([m2, tip, m1], side, [ink, '#a5c050', ink]);
      });
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return geo;
}

/* Broad-leaved crowns: balls of leaves, all drawn together by finish(). */
export function leafCrowns({ std, track, mobile, group, thin }) {
  const sprays = [];
  const crown = (x, y, z, r, flat = 0.8, { tints = LEAF, light = [1.7, 3], size = 1, thick = 1 } = {}) => {
    const n = Math.round(r * r * (mobile ? 26 : 62) * thick);
    for (let i = 0; i < n; i += 1) {
      const u = 1 - ((i + 0.5) / n) * 1.85;
      const a = i * 2.39996 + rand(-0.3, 0.3);
      const d = r * rand(0.62, 1.04);
      const w = Math.sqrt(Math.max(0, 1 - u * u));
      sprays.push([x + Math.cos(a) * w * d, y + u * d * flat, z + Math.sin(a) * w * d, a, u, any(tints), rand(...light) * (thick > 1 ? 0.72 + 0.34 * u : 1), size]);
    }
  };
  const finish = () => {
    const geo = makeClump({ blades: mobile ? 8 : 11, long: 0.4, wide: 0.13, up: [-0.5, 1.1], droop: 0.5, stem: 0.12, spread: 0.12, segs: 2 });
    const inst = new THREE.InstancedMesh(track(geo), translucent(std({ vertexColors: true, side: THREE.DoubleSide }), 0.13), sprays.length);
    const [m, q, e, v, k, c] = [new THREE.Matrix4(), new THREE.Quaternion(), new THREE.Euler(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Color()];
    for (let i = sprays.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [sprays[i], sprays[j]] = [sprays[j], sprays[i]];
    }
    sprays.forEach(([x, y, z, a, u, tint, light, size], i) => {
      q.setFromEuler(e.set(0, -a, -1.1 * Math.sqrt(1 - Math.min(1, u * u)) * (u > 0 ? 0.7 : 1.2), 'YXZ'));
      inst.setMatrixAt(i, m.compose(v.set(x, y, z), q, k.setScalar(rand(0.95, 1.45) * size * (mobile ? 1.35 : 1))));
      inst.setColorAt(i, c.set(tint).multiplyScalar(light));
    });
    inst.castShadow = true;
    inst.receiveShadow = true;
    inst.frustumCulled = false;
    inst.name = 'dark leaves';
    thin(inst, 26, 0.4);
    group.add(inst);
  };
  return { crown, finish };
}

export function buildExitSide({ std, track, mobile, plaster, roadMat, land, green }) {
  const group = new THREE.Group();
  const p = collector();
  const add = (geo, mat, cast = true) => {
    const mesh = new THREE.Mesh(track(geo), mat);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  const { wall, plain, inner, on, win, cooler, finish } = wallKit({ std, track, plaster, group });
  const { lily, scrub, neem, cordyline, blade, standard } = green;
  const { concrete, turf } = land;
  const cable = (points, r, colour) => p.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((v) => new THREE.Vector3(...v))), points.length * 8, r, 5), colour, 0, 0, 0);
  // Flat sign on a wall; face: which way it looks
  const sign = (map, w, h, x, y, z, face, glow = 0.7) => {
    const mesh = add(new THREE.PlaneGeometry(w, h), bounce(std({ map: track(map) }), glow), false);
    mesh.position.set(x, y, z);
    mesh.rotation.y = { '-x': -Math.PI / 2, '+x': Math.PI / 2, '+z': 0, '-z': Math.PI }[face];
    return mesh;
  };
  const lay = (points, mat, y) => {
    let area = 0;
    points.forEach(([x, z], i) => {
      const [x2, z2] = points[(i + 1) % points.length];
      area += x * z2 - x2 * z;
    });
    const mesh = add(patch(area > 0 ? [...points].reverse() : points), mat, false);
    mesh.position.y = y;
  };
  const strip = (x0, z0, x1, z1, y, mat) => lay([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], mat, y);
  const ground = (r, g, b) => {
    const mat = worldMapped(std({ map: roadMat.map }));
    mat.color.setRGB(r, g, b);
    return mat;
  };
  const tiles = std({ map: track(makeChecker()) });
  tiles.color.setRGB(1.7, 1.35, 1.05);
  const earth = ground(4.7, 2.2, 1.12);
  const sand = ground(4.9, 3.0, 1.62);

  // =============================================================================================
  // Block G: Information Technology
  // =============================================================================================
  const RISE = 3.5;
  const START = G.z0 - 5.2; // where the corridors begin
  const BACK = G.x0 + G.deep; // wall behind the corridor
  const storeys = 6;
  const floorAt = (s) => 0.4 + s * RISE;
  // Along the ground floor, from the path to the tower
  const ROOMS = [['window', 3.2], ['door', 3.0], ['window', 3.2], ['window', 3.2], ['shutter', 3.6], ['notice', 4.0], ['stairs', 4.4], ['lab', 3.8], ['window', 3.0], ['shutter', 3.2], ['window', 2.0]];
  let from = START;
  const rooms = ROOMS.map(([kind, w]) => {
    const z = from - w / 2;
    from -= w;
    return { kind, w, z, a: z + w / 2, b: z - w / 2 };
  });
  const END = from; // the tower stands here
  const ENTRY = rooms.find((r) => r.kind === 'stairs').z;
  {
    const f = on('x', G.x0, -1);
    const back = on('x', BACK, -1);
    const [mid, long] = [(START + END) / 2, START - END];
    const deepX = G.x0 + G.body; // where the solid block starts

    // The plain bay beside the path, with louvred windows
    wall.push([(G.x0 + deepX) / 2, G.h / 2, G.z0 - 2.6, G.body, G.h, 5.2, OLIVE]);
    for (let s = 0; s < storeys; s += 1) {
      const y = 2.45 + s * RISE;
      const u = G.z0 - 2.5;
      f(plain, u, y, 0.02, 2.5, 0.86, 0.06, '#3a3d3c');
      [-0.82, 0, 0.82].forEach((d, i) => {
        f(plain, u + d, y, 0.045, 0.78, 0.74, 0.05, i === 1 && s ? '#8fb0c8' : '#44494a');
        if (i !== 1) for (let k = 0; k < 5; k += 1) f(plain, u + d, y - 0.26 + k * 0.13, 0.075, 0.76, 0.03, 0.02, '#8d8f88');
      });
      if (s) [-0.41, 0.41].forEach((d) => f(plain, u + d, y, 0.08, 0.05, 0.86, 0.04, '#eceeea'));
      f(plain, G.z0 - 2.6, floorAt(s + 1) - 0.32, 0.004, 5.2, 0.025, 0.01, '#77725f');
    }
    p.bar([G.x0 - 0.07, 0.2, START + 0.22], [G.x0 - 0.07, G.h - 0.3, START + 0.22], 0.05, '#dde0de', { seg: 7 });

    // Corridors: floor slab, parapet with its white edges, a dark red rail
    wall.push([(G.x0 - 0.6 + BACK) / 2, 0.2, mid, BACK - G.x0 + 0.6, 0.4, long, '#c9b89c']);
    p.box(0.03, 0.36, long, G.x0 - 0.62, 0.18, mid, '#a87850');
    wall.push([(G.x0 + deepX) / 2, G.h - 0.12, mid, G.body, 0.24, long, '#c8c2b2']); // roof over it all
    for (let s = 1; s <= storeys; s += 1) {
      const y = floorAt(s);
      const roof = s === storeys;
      wall.push([(G.x0 + BACK) / 2, y - 0.1, mid, G.deep, 0.2, long, '#ddd6c6']);
      const [h, up] = roof ? [1.0, 0.15] : [1.36, 0.3];
      f(wall, mid, y + up, -0.09, long, h, 0.18, s > 4 ? '#bfc0bb' : OLIVE);
      f(plain, mid, y + up + h / 2 + 0.02, -0.09, long, 0.06, 0.27, '#eae7dc');
      f(plain, mid, y + up - h / 2 + 0.02, -0.06, long, 0.07, 0.22, '#f0ede2');
      f(plain, mid, y - 0.12, 0.004, long, 0.02, 0.01, '#7d7968');
      if (roof) continue;
      p.bar([G.x0 + 0.09, y + 1.27, START], [G.x0 + 0.09, y + 1.27, END], 0.028, RAIL, { seg: 6 });
      for (let z = START - 0.4; z > END; z -= 1.9) p.bar([G.x0 + 0.09, y + 0.98, z], [G.x0 + 0.09, y + 1.27, z], 0.018, RAIL, { seg: 5 });
      // Rain has run down from the coping
      for (let i = 0; i < 16; i += 1) {
        const l = rand(0.15, 0.7);
        f(plain, rand(END + 0.3, START - 0.3), y + 0.96 - l / 2, 0.003, rand(0.05, 0.5), l, 0.008, any(['#b3b1a2', '#9d9a89', '#bdbbb0']));
      }
    }
    // Beams reaching out under every floor, thinner at the tip
    const joints = [START - 0.16, ...rooms.map((r) => r.b)];
    for (let s = 1; s <= storeys; s += 1) {
      joints.forEach((z) => {
        const geo = new THREE.BoxGeometry(G.deep - 0.15, 0.62, 0.3);
        const at = geo.attributes.position;
        for (let i = 0; i < at.count; i += 1) if (at.getX(i) < 0 && at.getY(i) < 0) at.setY(i, 0.06);
        p.put(geo, '#efe5cc', G.x0 + 0.15 + (G.deep - 0.15) / 2, floorAt(s) - 0.5, z);
      });
    }

    // Wall behind the corridors; two ways through it on the ground floor
    const stairs = rooms.find((r) => r.kind === 'stairs');
    const lab = rooms.find((r) => r.kind === 'lab');
    const holes = [[stairs.z, 3.9, 3.05], [lab.z, 2.7, 2.75]];
    const top0 = floorAt(1);
    let cut = START;
    holes.forEach(([z, w, h]) => {
      const a = z + w / 2;
      back(wall, (cut + a) / 2, top0 / 2, -0.1, cut - a, top0, 0.2, CREAM);
      back(plain, (cut + a) / 2, 0.98, 0.006, cut - a, 1.16, 0.02, MAROON);
      back(wall, z, (0.4 + h + top0) / 2, -0.1, w, top0 - h - 0.4, 0.2, CREAM);
      cut = z - w / 2;
    });
    back(wall, (cut + END) / 2, top0 / 2, -0.1, cut - END, top0, 0.2, CREAM);
    back(plain, (cut + END) / 2, 0.98, 0.006, cut - END, 1.16, 0.02, MAROON);
    back(wall, mid, (top0 + G.h) / 2, -0.1, long, G.h - top0, 0.2, '#f1e8cf');
    // Paint flaking off the dado
    for (let i = 0; i < 46; i += 1) {
      const z = rand(END + 0.4, START - 0.4);
      if (holes.some(([hz, w]) => Math.abs(z - hz) < w / 2 + 0.3)) continue;
      back(plain, z, rand(0.5, 1.6), 0.02, rand(0.05, 0.32), rand(0.04, 0.16), 0.006, any(['#d9cfb8', '#c9bda2', '#b99a88']));
    }

    const louvre = (z, y, w, h) => {
      back(plain, z, y, 0.02, w + 0.12, h + 0.12, 0.06, '#d9d2bc');
      back(plain, z, y, 0.05, w, h, 0.03, '#2f3230');
      for (let v = y - h / 2 + 0.07; v < y + h / 2; v += 0.11) back(plain, z, v, 0.075, w, 0.035, 0.03, '#6f6a5c');
    };
    const panes = (z, y, w, h) => {
      back(plain, z, y, 0.02, w + 0.14, h + 0.14, 0.06, '#d2c9b0');
      back(plain, z, y, 0.05, w, h, 0.03, any(['#4c5a5c', '#566568', '#3f4a4c']));
      for (let i = 1; i < 6; i += 1) back(plain, z - w / 2 + (w * i) / 6, y, 0.075, i % 2 ? 0.025 : 0.05, h, 0.03, '#272b2b');
      for (let v = 1; v < 6; v += 1) back(plain, z, y - h / 2 + (h * v) / 6, 0.07, w, 0.018, 0.03, '#8d9692');
    };
    const greyDoor = (z, y0, ink = '#8d9094') => {
      back(plain, z, y0 + 1.1, 0.02, 1.3, 2.2, 0.08, '#55585b');
      back(plain, z, y0 + 1.07, 0.06, 1.12, 2.1, 0.04, ink);
      [0.55, 1.55].forEach((v) => back(plain, z, y0 + v, 0.085, 0.9, 0.75, 0.02, '#9da0a4'));
      back(plain, z - 0.42, y0 + 1.1, 0.1, 0.1, 0.06, 0.05, '#c9b36a');
    };
    const roller = (z, w, h, open) => {
      back(plain, z, 0.4 + h + 0.12, 0.12, w + 0.2, 0.36, 0.26, '#23518f');
      [-1, 1].forEach((k) => back(plain, z + (k * w) / 2, 0.4 + h / 2, 0.05, 0.1, h, 0.12, '#1f4a86'));
      if (open) return;
      for (let v = 0.48; v < 0.4 + h; v += 0.1) back(plain, z, v, 0.05, w, 0.085, 0.06, Math.round(v * 10) % 2 ? '#2f66ad' : '#295a9c');
    };
    const plate = (z, y, w, ink = '#28407f') => {
      back(plain, z, y, 0.03, w, 0.26, 0.04, ink);
      [0.045, -0.05].forEach((d, i) => back(plain, z, y + d, 0.055, w * (i ? 0.5 : 0.78), i ? 0.035 : 0.055, 0.006, '#dfe5f4'));
    };
    const extinguisher = (z) => {
      const x = BACK - 0.14;
      p.lathe([[0.075, 0], [0.08, 0.42], [0.03, 0.5], [0, 0.52]], x, 1.35, z, '#d1281f', { seg: 10 });
      p.box(0.05, 0.05, 0.16, x, 1.9, z, '#1d1e20');
      back(plain, z, 2.3, 0.02, 0.16, 0.22, 0.02, '#d8362c');
    };

    rooms.forEach(({ kind, w, z }, i) => {
      if (kind === 'window') {
        panes(z, 2.0, w > 2.5 ? 1.7 : 1.4, 1.45);
        louvre(z, 3.12, w > 2.5 ? 1.7 : 1.4, 0.48);
        if (i % 3 === 2) extinguisher(z + w / 2 - 0.35);
      } else if (kind === 'door') {
        greyDoor(z, 0.4);
        back(plain, z + 0.98, 2.1, 0.03, 0.26, 0.2, 0.08, '#c9302a');
      } else if (kind === 'shutter') {
        roller(z, 2.7, 2.75);
        plate(z, 3.55, 1.2);
        extinguisher(z + w / 2 - 0.22);
      } else if (kind === 'notice') {
        greyDoor(z + 0.75, 0.4);
        louvre(z - 0.4, 3.45, 1.5, 0.42);
        sign(makeRagging(), 1.75, 0.56, BACK - 0.05, 2.78, z - 1.05, '-x');
        // The floor guide leaning on its easel
        const g = sign(makeGuide(), 0.92, 1.22, BACK - 0.42, 1.55, z - 1.15, '-x');
        g.rotation.order = 'YXZ';
        g.rotation.x = -0.12;
        [-0.44, 0.44].forEach((d) => p.bar([BACK - 0.55, 0.4, z - 1.15 + d], [BACK - 0.3, 2.2, z - 1.15 + d], 0.022, '#4a3a2c', { seg: 5 }));
      } else if (kind === 'lab') {
        roller(z, 2.7, 2.75, true);
        plate(z, 3.55, 1.3);
        // Dark room behind the raised shutter: a table, blue stools, two bright windows
        inner.push([BACK + 3.6, 1.95, z, 0.1, 3.3, 3.6, '#8c948f'], [BACK + 1.8, 1.95, z + 1.75, 3.6, 3.3, 0.1, '#7f8783'], [BACK + 1.8, 1.95, z - 1.75, 3.6, 3.3, 0.1, '#7f8783'], [BACK + 1.8, 0.38, z, 3.7, 0.06, 3.5, '#77736a'], [BACK + 1.8, 3.6, z, 3.7, 0.08, 3.5, '#8a8d87']);
        [-0.55, 0.55].forEach((d) => p.box(0.03, 0.5, 0.34, BACK + 3.53, 2.6, z + d, '#e9efe9'));
        p.box(0.03, 1.1, 1.3, BACK + 3.53, 1.5, z - 0.1, '#33506a');
        p.box(0.7, 0.05, 1.7, BACK + 1.7, 1.14, z - 0.2, '#3b352e');
        [-0.95, 0.5].forEach((d) => p.box(0.04, 0.72, 0.04, BACK + 1.45, 0.77, z + d, '#2a2825'));
        [-0.9, -0.2, 0.55].forEach((d) => p.lathe([[0.17, 0], [0.13, 0.4], [0.15, 0.43], [0, 0.44]], BACK + 1.0, 0.41, z + d, '#2f6fc0', { seg: 9 }));
        back(plain, z + 1.62, 2.0, 0.02, 0.3, 0.36, 0.02, '#ecd9d6');
      }
    });
    p.box(BACK - G.x0, 0.01, 5.6, (G.x0 + BACK) / 2, 0.405, ENTRY, '#c7b591');

    // The staircase, seen through its big blue frame
    {
      const z = stairs.z;
      const [w, h] = [3.9, 3.05];
      const BLUE = '#1f5fae';
      back(plain, z, 0.4 + h + 0.17, 0.16, w + 0.3, 0.5, 0.34, '#1d4f94');
      for (let i = 0; i < 4; i += 1) back(plain, z, 0.4 + h + i * 0.12, 0.34, w + 0.2, 0.02, 0.01, '#4a80c4');
      [-1, 1].forEach((k) => back(plain, z + (k * (w - 0.1)) / 2, 0.4 + h / 2, 0.06, 0.14, h, 0.2, BLUE));
      const deep = 3.95;
      inner.push([BACK + deep, 2.1, z, 0.1, 3.6, w + 0.3, '#d9cfb4'], [BACK + deep / 2, 2.1, z + w / 2 + 0.05, deep, 3.6, 0.1, '#e6dcc2'], [BACK + deep / 2, 2.1, z - w / 2 - 0.05, deep, 3.6, 0.1, '#e6dcc2'], [BACK + deep / 2, 0.38, z, deep, 0.06, w, '#a89a7e'], [BACK + deep / 2, 3.74, z, deep, 0.08, w, '#d8ceb6']);
      // Steps up on the left, a cupboard and a desk on the right
      const n = 13;
      for (let i = 0; i < n; i += 1) {
        const [x, y] = [BACK + 0.35 + i * 0.27, 0.4 + (i + 1) * 0.168];
        inner.push([x, (0.4 + y) / 2, z - 0.92, 0.27, y - 0.4, 1.8, '#c3b48f']);
        p.box(0.03, 0.03, 1.8, x - 0.12, y, z - 0.92, '#8f7f60');
      }
      inner.push([BACK + 1.9, 1.35, z + 0.08, 3.5, 1.9, 0.16, '#dfd2b4']);
      p.box(3.6, 0.1, 0.24, BACK + 2.0, 2.15, z + 0.08, '#9c4b34', { rot: [0, 0, 0.5] });
      p.box(0.2, 0.95, 0.2, BACK + 0.2, 0.87, z + 0.08, '#a8553c');
      p.box(0.05, 1.6, 0.85, BACK + 2.6, 1.2, z + 0.7, '#3a3631');
      p.box(0.5, 0.8, 0.85, BACK + 1.0, 0.8, z + 1.35, '#c4763a');
      p.box(0.54, 0.05, 0.9, BACK + 1.0, 1.22, z + 1.35, '#a35c2a');
      extinguisher(z + w / 2 + 0.22);
    }

    // Upper floors: doors, louvres, small name plates, coolers
    for (let s = 1; s < storeys; s += 1) {
      const y0 = floorAt(s);
      rooms.forEach(({ kind, z, w }, i) => {
        if (kind === 'stairs') {
          // Landing of the stair, open and shaded
          back(plain, z, y0 + 1.35, 0.01, 2.9, 2.7, 0.02, '#8d8470');
          back(plain, z, y0 + 1.35, 0.024, 2.3, 2.6, 0.01, '#6a6354');
          return;
        }
        if ((i + s) % 3 === 0) {
          greyDoor(z, y0, any(['#8a7a66', '#8d9094', '#7d6c58']));
          if (w > 3) louvre(z + 1.25, y0 + 2.45, 0.9, 0.4);
        } else {
          louvre(z, y0 + 2.45, 1.8, 0.5);
          panes(z, y0 + 1.42, 1.7, 0.9);
        }
        if (s < 4 && i % 2) plate(z - w / 2 + 0.55, y0 + 2.75, 0.85, i % 4 === 1 ? '#28407f' : '#c9bd96');
      });
      back(plain, mid, y0 + 2.95, 0.02, long, 0.03, 0.03, '#b9ad92');
    }
    // Names seen on the first floor
    [['DEPARTMENT OF CHEMISTRY', 1.5, stairs.z - 2.9, '#26346e'], ['ENGINEERING CHEMISTRY LAB', 1.8, stairs.z - 7.2, '#b9ab82'], ['ORGANIC CHEMISTRY LAB', 1.8, stairs.z + 4.2, '#b9ab82']].forEach(([t, w, z, ground]) =>
      sign(makeNameBoard([[t, 62, 0.5]], ground, 1024, 180), w, 0.32, BACK - 0.1, floorAt(1) + 2.55, z, '-x'));
    [[stairs.z + 6.4, 2], [stairs.z + 8.6, 2], [stairs.z + 13, 4], [stairs.z - 9, 3]].forEach(([z, s]) => cooler((list, a, b, out, ...rest) => back(list, a, b, out + 0.05, ...rest), z, floorAt(s) + 1.75));

    // The two boards hung on the parapets
    sign(makeNameBoard([['DEPARTMENT OF', 74, 0.24], ['INFORMATION TECHNOLOGY', 82, 0.52], ['“ G ” BLOCK', 66, 0.8]], '#33318f', 1024, 270), 4.3, 1.14, G.x0 - 0.09, floorAt(2) + 0.42, ENTRY + 0.95, '-x');
    p.box(0.06, 1.2, 4.36, G.x0 - 0.045, floorAt(2) + 0.42, ENTRY + 0.95, '#26245f');
    sign(makeCyberBoard(), 2.7, 1.32, G.x0 - 0.09, floorAt(1) + 0.32, ENTRY - 1.7, '-x');
    p.box(0.06, 1.36, 2.74, G.x0 - 0.045, floorAt(1) + 0.32, ENTRY - 1.7, '#23418c');
    p.box(0.12, 0.26, 0.3, G.x0 - 0.06, floorAt(2) + 0.95, ENTRY - 1.45, '#eceeec');

    // Fire main: down the corridors, out along the first parapet, round the corner to its valves
    {
      const x = G.x0 - 0.16;
      const y = floorAt(1) - 0.34;
      const turn = START - 5.6;
      p.bar([x, y, turn], [x, G.h - 1, turn], 0.07, FIRE, { seg: 9 });
      p.bar([x, y, turn], [x, y, START + 0.45], 0.075, FIRE, { seg: 9 });
      p.bar([x, y, START + 0.45], [x, 1.3, START + 0.45], 0.075, FIRE, { seg: 9 });
      p.bar([x, 1.3, START + 0.45], [x, 1.3, G.z0 + 0.2], 0.075, FIRE, { seg: 9 });
      p.bar([x, 1.3, G.z0 + 0.2], [x, 0, G.z0 + 0.2], 0.075, FIRE, { seg: 9 });
      [[y, turn], [y, START + 0.45], [1.3, START + 0.45], [1.3, G.z0 + 0.2]].forEach(([v, z]) => p.ball(0.095, 0.095, 0.095, x, v, z, FIRE, { seg: 9, rings: 7 }));
      [START + 1.0, START + 2.7].forEach((z) => {
        p.put(new THREE.CylinderGeometry(0.15, 0.15, 0.1, 12), '#b8221f', x, 1.3, z, { rot: [Math.PI / 2, 0, 0] });
        p.ring(0.13, 0.022, x - 0.2, 1.42, z, '#1c1d1f', { rot: [0, Math.PI / 2, 0], tube: 5, seg: 14 });
        p.bar([x, 1.36, z], [x - 0.2, 1.42, z], 0.02, '#8f8f8c', { seg: 5 });
      });
      for (let z = turn + 1.2; z < START; z += 1.9) p.box(0.3, 0.09, 0.12, G.x0 - 0.05, y - 0.11, z, '#7d2622');
      for (let v = 6; v < G.h - 1; v += RISE) p.bar([x, v, turn], [G.x0 + 0.1, v, turn], 0.035, FIRE, { seg: 6 });
      p.box(0.012, 0.07, 1.0, x - 0.075, y + 0.01, turn + 2.6, '#f1e6e2');
      // Hose reel by the first window
      p.put(new THREE.CylinderGeometry(0.4, 0.4, 0.2, 20), '#c4231f', BACK - 0.3, 2.45, START - 0.55, { rot: [0, 0, Math.PI / 2] });
      p.ring(0.33, 0.06, BACK - 0.42, 2.45, START - 0.55, '#8f1b18', { rot: [0, Math.PI / 2, 0], tube: 6, seg: 20 });
    }
  }

  // --- The stair tower at the far end, standing out towards the road -----------------------------
  {
    const T = { x0: 54.2, x1: G.x0 + G.body, z0: END, z1: G.z1, h: G.h + 2.6 };
    const [cx, cz] = [(T.x0 + T.x1) / 2, (T.z0 + T.z1) / 2];
    wall.push([cx, T.h / 2, cz, T.x1 - T.x0, T.h, T.z0 - T.z1, TOWER], [cx, T.h + 0.06, cz, T.x1 - T.x0 + 0.16, 0.14, T.z0 - T.z1 + 0.16, '#c4c1b8']);
    const f = on('x', T.x0, -1);
    const n = on('z', T.z0, 1);
    for (let s = 1; s < 7; s += 1) {
      const y = 2.6 + s * RISE;
      win(n, T.x0 + 2.0, y, 1.25, 1.5);
      n(plain, T.x0 + 2.0, y - 0.85, 0.08, 1.5, 0.07, 0.12, '#eceae2');
    }
    // Blue shutter at its foot, and the main pipe in the corner
    n(plain, T.x0 + 2.05, 3.7, 0.12, 3.1, 0.4, 0.28, '#23518f');
    for (let v = 0.12; v < 3.5; v += 0.1) n(plain, T.x0 + 2.05, v, 0.04, 2.9, 0.085, 0.06, Math.round(v * 10) % 2 ? '#2f66ad' : '#295a9c');
    p.bar([G.x0 - 0.12, 0.2, T.z0 + 0.12], [G.x0 - 0.12, T.h - 2.5, T.z0 + 0.12], 0.07, FIRE, { seg: 9 });
    // Pale glazed strip up the road side over a cream panel with the list of rooms
    const mid = cz + 0.2;
    f(plain, mid, (4.5 + T.h - 1.4) / 2, 0.02, 3.6, T.h - 5.9, 0.08, '#c3d2d4');
    for (let y = 4.5; y < T.h - 1; y += 1.75) f(plain, mid, y, 0.07, 3.7, 0.09, 0.06, '#eff1ee');
    [-1.8, -0.6, 0.6, 1.8].forEach((d) => f(plain, mid + d, (4.5 + T.h - 1.4) / 2, 0.07, 0.07, T.h - 5.9, 0.06, '#eff1ee'));
    f(wall, mid, 1.95, 0.05, 3.9, 3.5, 0.12, '#eadfc4');
    f(wall, mid, 3.85, 0.18, 4.3, 0.24, 0.42, '#b9b6ae');
    f(plain, mid + 0.2, 2.2, 0.13, 1.6, 0.95, 0.05, '#dfe6f0');
    for (let i = 0; i < 6; i += 1) f(plain, mid + 0.2 + (i % 2) * 0.05, 2.52 - i * 0.13, 0.16, 1.2 - (i % 3) * 0.2, 0.05, 0.006, i ? '#7384ac' : '#a4322e');
    // Rain marks
    for (let i = 0; i < 30; i += 1) {
      const l = rand(0.6, 3.4);
      const y = T.h - 0.1 - l / 2;
      if (i % 2) n(plain, rand(T.x0 + 0.1, G.x0 - 0.3), y, 0.004, rand(0.05, 0.3), l, 0.008, any(['#969389', '#8d8a80', '#b2afa7']));
      else f(plain, any([rand(T.z1 + 0.2, mid - 2), rand(mid + 2, T.z0 - 0.2)]), y, 0.004, rand(0.05, 0.3), l, 0.008, any(['#969389', '#8d8a80', '#b2afa7']));
    }
  }

  // =============================================================================================
  // Mechanical: windows sunk between broad piers, along the road and round the back
  // =============================================================================================
  // f: face, [a, b]: from end to end along it, n: bays, kinds: what stands in bay i of storey s
  const grid = (f, a, b, n, kinds, { corners = [true, true], ink = W, hollow = '#e6dcc6', strip: blue = true, high = 14.9 } = {}) => {
    const dir = Math.sign(b - a);
    const [ca, cb] = corners.map((c) => (c ? 1.5 : 0.35));
    const [long, mid] = [Math.abs(b - a), (a + b) / 2];
    const pitch = (long - ca - cb) / n;
    const at = (i) => a + dir * (ca + pitch * i);
    const pier = pitch * 0.5;
    const DEEP = 0.72;
    f(wall, mid, high / 2, 0.03, long, high, 0.1, hollow);
    f(wall, mid, 0.25, DEEP / 2 + 0.05, long, 0.5, DEEP + 0.1, '#e0d9ca');
    for (let i = 0; i <= n; i += 1) {
      const edge = i === 0 ? 0.25 : i === n ? -0.25 : 0;
      f(wall, at(i) + dir * pier * edge, high / 2, DEEP / 2, pier * (edge ? 0.5 : 1), high, DEEP, ink);
      for (let s = 0; s < 4; s += 1) [0.55, 2.05, 3.55].forEach((y) => f(plain, at(i) + dir * pier * edge, 0.5 + s * 3.55 + y - 0.55, DEEP + 0.002, pier * (edge ? 0.5 : 1), 0.028, 0.01, '#bdb8ab'));
    }
    const w = pitch - pier;
    for (let s = 0; s < 4; s += 1) {
      const y0 = 0.5 + s * 3.55;
      if (s) f(wall, mid, y0 - 0.26, DEEP / 2 + 0.01, long, 0.56, DEEP + 0.02, ink);
      for (let i = 0; i < n; i += 1) {
        const u = at(i + 0.5);
        const kind = kinds(i, s);
        f(wall, u, y0 + 2.16, 0.4, w, 0.24, 0.62, ink); // the beam across every opening
        f(plain, u, y0 + 2.68, 0.085, w, 0.82, 0.03, '#b6a78c'); // shade behind it
        if (kind === 'blank') {
          f(plain, u, y0 + 1.0, 0.085, w, 1.95, 0.03, '#efe8d8');
          f(plain, u, y0 + 1.9, 0.104, w, 0.12, 0.01, '#cfc4ac');
        } else if (kind === 'open') {
          f(plain, u, y0 + 1.45, 0.09, w - 0.1, 1.2, 0.04, '#2c2a28');
          f(wall, u, y0 + 0.42, 0.28, w, 0.84, 0.44, '#f1ebdd');
        } else if (kind !== 'door') {
          const [y, h] = [y0 + 1.4, 1.25];
          f(plain, u, y, 0.1, w - 0.06, h + 0.12, 0.06, '#f7f7f3');
          [-1, 1].forEach((k) => {
            const cw = (w - 0.2) / 2;
            f(plain, u + (k * cw) / 2, y, 0.135, cw - 0.04, h, 0.03, kind === 'curtain' ? '#7d4a5c' : any(['#46525a', '#59666c', '#39434a', '#a9b9c0']));
            if (kind === 'curtain') for (let v = 1; v < 6; v += 1) f(plain, u + (k * cw) / 2 - cw / 2 + (cw * v) / 6, y, 0.155, 0.03, h, 0.02, '#4d2c3a');
          });
          if (kind === 'cool') {
            cooler((list, q, v, out, ...rest) => f(list, q, v, out + 0.12, ...rest), u - 0.1, y0 + 0.75);
            f(plain, u + 0.3, y0 + 1.5, 0.17, 0.03, 1.0, 0.03, '#2a2c2e');
          }
        }
        // A trace of damp below the ledges
        if (Math.random() < 0.5) f(plain, u + rand(-0.4, 0.4), y0 + rand(0.2, 0.7), 0.105, rand(0.2, 0.7), rand(0.1, 0.5), 0.006, '#d8ccb2');
      }
    }
    if (blue) f(wall, mid, high - 0.1, DEEP / 2 + 0.03, long, 0.56, DEEP + 0.06, '#3f82c4');
    f(wall, mid, high + 0.52, DEEP / 2, long, 0.72, DEEP, '#f3e7c9');
    // Brick red corners standing proud, grooved
    [[a, 1], [b, -1]].forEach(([z, way], i) => {
      if (!corners[i]) return;
      const u = z + dir * way * 0.72;
      f(wall, u, high / 2 + 0.5, 0.5, 1.5, high + 1, 1.0, RED);
      for (let y = 1.7; y < high + 0.9; y += 1.75) f(plain, u, y, 1.003, 1.51, 0.045, 0.012, GROOVE);
    });
    return { at: (i) => at(i + 0.5), pitch, pier };
  };

  {
    const f = on('x', MECH.x, 1);
    // Counted from the back corner, as in the photographs
    const side = (i, s) => {
      if (i === 2) return s ? 'open' : 'door';
      if (s === 0) return i === 1 || i === 5 ? 'curtain' : i === 7 || i === 9 ? 'window' : 'blank';
      if (s === 1) return i === 0 || i === 4 || i === 6 ? 'blank' : 'window';
      if (i % 2 === 0 || i === 1) return 'blank';
      return s === 3 && i !== 9 ? 'cool' : 'window';
    };
    const bays = grid(f, MECH.z1, MECH.z0, 10, side);
    const door = bays.at(2);
    const X = MECH.x + 0.12;
    // Way in: a dark red frame, the dry riser, the hose box, checkered ramp
    f(plain, door, 1.65, 0.1, 1.42, 2.3, 0.08, '#5a2430');
    f(plain, door, 1.6, 0.13, 1.2, 2.18, 0.06, '#1f2022');
    f(plain, door - 0.42, 1.6, 0.17, 0.34, 2.14, 0.03, '#6e3a44');
    f(wall, door, 0.4, 0.5, bays.pitch - bays.pier, 0.24, 0.9, '#c9c2b2');
    const rz = door - (bays.pitch - bays.pier) / 2 + 0.16;
    p.bar([X + 0.5, 1.3, rz], [X + 0.5, 3.3, rz], 0.075, FIRE, { seg: 9 });
    p.bar([X + 0.5, 3.3, rz], [X + 0.1, 3.42, rz + 0.3], 0.075, FIRE, { seg: 9 });
    p.box(0.16, 0.2, 0.34, X + 0.58, 1.25, rz, '#b8221f');
    for (let y = 1.7; y < 3.1; y += 0.13) p.box(0.012, 0.075, 0.05, X + 0.578, y, rz, '#f3e6e2');
    const box = door - bays.pitch / 2;
    f(plain, box, 1.12, 0.9, 1.1, 0.8, 0.34, '#d32a26');
    [-0.27, 0.27].forEach((d) => {
      f(plain, box + d, 1.14, 1.075, 0.32, 0.46, 0.02, '#f0c9c2');
      f(plain, box + d, 1.14, 1.09, 0.2, 0.32, 0.02, '#5b2c2c');
    });
    f(plain, box, 1.85, 0.725, 0.26, 0.3, 0.02, '#eee2ea');
    f(plain, box + 0.3, 2.35, 0.725, 0.3, 0.16, 0.02, '#f4f4f2');
    {
      const geo = new THREE.BoxGeometry(1.7, 0.5, 1.75);
      const at = geo.attributes.position;
      for (let i = 0; i < at.count; i += 1) if (at.getY(i) > 0 && at.getX(i) > 0) at.setY(i, -0.2);
      const ramp = add(geo, tiles);
      ramp.position.set(MECH.x + 1.55, 0.25, door);
    }
    // Path from the road, its kerbs opening towards it
    lay([[MECH.x + 0.9, door - 1.2], [NEAR + 0.15, door - 2.5], [NEAR + 0.15, door + 2.3], [MECH.x + 0.9, door + 1.15]], concrete, 0.122);
    // Meter cabinets gone rusty by the red corner
    const mz = bays.at(0);
    p.box(0.75, 1.5, 0.78, MECH.x + 0.95, 1.1, mz + 0.42, '#c3bfae');
    p.box(0.75, 1.5, 0.78, MECH.x + 0.95, 1.1, mz - 0.38, '#b4742f');
    p.box(0.95, 0.06, 1.8, MECH.x + 0.97, 1.88, mz, '#a8743e', { rot: [0, 0, -0.05] });
    [0.42, -0.38].forEach((d) => p.box(0.02, 0.16, 0.05, MECH.x + 1.34, 1.15, mz + d + 0.25, '#4a443a'));
    // A stout coil of black cable leaning on the last tree
    for (let i = 0; i < 9; i += 1) p.ring(0.9 + rand(-0.05, 0.05), 0.035, 43.5 + i * 0.045, 1.0, MECH.z1 + 0.5 + rand(-0.03, 0.03), i % 3 ? '#1d1f22' : '#2c3036', { rot: [0, Math.PI / 2 - 0.35, 0.1], tube: 6, seg: 34 });
    p.bar([43.3, 0.1, MECH.z1 + 0.1], [44.1, 2.2, MECH.z1 + 0.35], 0.03, '#a08a68', { seg: 6 });

    // Lawn between the wall and the kerb
    const kerbs = bend([[NEAR, MECH.z0 - 0.4], [NEAR, door + 2.4, 0.7], [MECH.x + 1.5, door + 1.2]]);
    const beyond = bend([[MECH.x + 1.5, door - 1.25], [NEAR, door - 2.6, 0.7], [NEAR, MECH.z1 - 1.6]]);
    strip(MECH.x + 0.7, MECH.z0, NEAR, door + 1.2, 0.1, turf);
    strip(MECH.x + 0.7, door - 1.2, NEAR, MECH.z1 - 1.6, 0.1, turf);
    [kerbs, beyond].forEach((path) => castle(p, path, true));
    const few = mobile ? 2 : 1;
    for (let z = MECH.z0 - 0.7; z > MECH.z1 - 1; z -= 0.42 * few) {
      if (z < door + 2.7 && z > door - 2.9) continue;
      [0.42, 0.9].forEach((d) => lily(NEAR - d + rand(-0.12, 0.12), 0.1, z + rand(-0.14, 0.14), rand(1.0, 1.45), any(LILY)));
    }
    for (let z = MECH.z0 - 2; z > MECH.z1 + 1; z -= rand(0.5, 1.0) * few) {
      if (z < door + 1.6 && z > door - 2.2) continue;
      cordyline(MECH.x + 1.15 + rand(-0.15, 0.2), 0.1, z, rand(0.9, 1.75), any(PLUM));
    }
    [[-112, 1], [-125, 1], [door - 3.3, 1]].forEach(([z]) => lamp(p, NEAR - 0.35, z, 1, 0));

    // Round the back: the same wall, a dirt lane with bikes, a bed along the compound wall
    const b = on('z', MECH.z1, -1);
    const rear = (i, s) => ((i * 5 + s * 3) % 7 < 3 ? 'blank' : (i + s) % 5 === 1 && s > 1 ? 'cool' : 'window');
    grid(b, MECH.x + 1, 14.2, 8, rear);
    grid(b, 14.2, -14.2, 8, rear, { corners: [false, false] });
    grid(b, -14.2, -MECH.x - 1, 8, rear);
    strip(-42.5, MECH.z1 - 0.6, NEAR + 0.1, -143.2, 0.092, sand);
    strip(-42.5, -143.2, 43.2, LANE_WALL, 0.12, ground(3.0, 1.75, 1.0));
    p.box(84, 0.34, 0.2, 0.2, 0.17, -143.2, '#b3a68f');
    // Water tank by the corner, its green hose run up to a tap
    p.box(1.9, 0.3, 1.9, 40.4, 0.15, -139.75, '#a99d8a');
    p.lathe([[0.68, 0], [0.7, 0.1], [0.68, 0.2], [0.71, 0.35], [0.68, 0.5], [0.71, 0.65], [0.68, 0.8], [0.71, 0.95], [0.66, 1.12], [0.3, 1.3], [0.26, 1.42], [0, 1.44]], 40.4, 0.3, -139.75, '#22252a', { seg: 22 });
    p.box(0.3, 0.5, 0.2, 41.6, 1.5, MECH.z1 - 1.1, '#c9cdc9');
    cable([[41.6, 1.3, -139.0], [41.8, 0.9, -139.4], [42.4, 1.2, -139.8], [43.0, 0.5, -140.2], [43.4, 0.14, -140.9], [42.4, 0.12, -141.6]], 0.03, '#4fae6a');
    p.box(0.5, 0.75, 0.24, 13.4, 1.3, MECH.z1 - 1.05, '#d32a26');
    for (let x = 42; x > -40; x -= 0.75 * few) {
      if (Math.random() < 0.75) blade(x, 0.12, -143.8 + rand(-0.15, 0.15), rand(0.8, 1.2), any(LIME));
      if (Math.random() < 0.4) cordyline(x, 0.12, -145.2 + rand(-0.3, 0.3), rand(0.9, 1.5), any(PLUM));
    }
  }

  // --- Compound wall, the blue gate, and the wall on down the road ----------------------------------
  {
    const C = ['#b3ab9d', '#a9a193', '#bcb4a6', '#a39b8c'];
    for (let x = 42.6; x > -42; x -= 3) {
      p.box(2.96, 2.2, 0.16, x - 1.5, 1.1, LANE_WALL, any(C));
      p.box(0.26, 2.4, 0.26, x, 1.2, LANE_WALL + 0.06, '#9d9586');
    }
    const [pa, pb] = [LANE_WALL, LANE_WALL - 5.4];
    [pa, pb].forEach((z) => {
      wall.push([43.2, 1.5, z, 0.8, 3.0, 0.8, '#b8403a']);
      p.box(0.9, 0.1, 0.9, 43.2, 3.04, z, '#a5362f');
    });
    // Two leaves of sky blue bars, sheeted up to the waist
    const SKY = '#3f9fdc';
    [[pa - 0.45, pa - 2.66], [pb + 0.45, pb + 2.66]].forEach(([a, b]) => {
      const n = 13;
      for (let i = 0; i <= n; i += 1) p.box(0.04, 2.45, i % n ? 0.04 : 0.08, 43.2, 1.4, a + ((b - a) * i) / n, SKY);
      [0.2, 1.35, 2.6].forEach((y) => p.box(0.05, 0.08, Math.abs(b - a), 43.2, y, (a + b) / 2, '#348fcb'));
      p.box(0.025, 1.1, Math.abs(b - a) - 0.08, 43.21, 0.76, (a + b) / 2, '#55aee6');
    });
    strip(41.5, pa - 0.4, NEAR + 0.1, pb + 0.4, 0.1, sand);
    const few = mobile ? 2 : 1;
    // Down the road: old yellow paint as far as the gate, a stretch of it bare blockwork
    for (let z = pb - 0.4; z > EXIT_Z + 2; z -= 3.6) {
      const yellow = z < -186 || (z < -158 && z > -178);
      const l = Math.min(3.6, z - EXIT_Z - 2);
      if (yellow) {
        p.box(0.2, 2.2, l, 43.1, 1.1, z - l / 2, any(['#dba93e', '#d5a139', '#e0b04a']));
        // Damp climbing from the foot, paint gone at the top
        for (let i = 0; i < 26 / few; i += 1) p.ball(0.006, rand(0.12, 0.55), rand(0.08, 0.35), 43.2, rand(0, 0.35), z - rand(0.2, l), any(['#b8933f', '#ab8a44', '#c49c40']), { seg: 9, rings: 5 });
        for (let i = 0; i < 8 / few; i += 1) p.ball(0.006, rand(0.05, 0.16), rand(0.1, 0.45), 43.2, rand(1.95, 2.2), z - rand(0.3, l), any(['#b39a5a', '#bd9a4a']), { seg: 9, rings: 5 });
      }
      else for (let r = 0; r < 6; r += 1) for (let k = 0; k < 6; k += 1) p.box(0.2, 0.36, l / 6 - 0.012, 43.1, 0.19 + r * 0.37, z - (l * (k + 0.5)) / 6, any(['#a79f91', '#9b9384', '#b1a99b', '#918a7c', '#a29a8b']));
      p.box(0.32, 2.36, 0.32, 43.1, 1.18, z, yellow ? '#c08a2c' : '#8a8275');
      p.box(0.24, 0.06, l, 43.1, 2.24, z - l / 2, yellow ? '#c9963a' : '#86806f');
    }
    strip(43.2, pb - 0.4, NEAR, EXIT_Z + 1, 0.11, land.soil);
    castle(p, [[NEAR, pb - 0.8], [NEAR, EXIT_Z + 6.4]], true);
    for (let z = pb - 1.2; z > EXIT_Z + 6.6; z -= 0.5 * few) {
      if (Math.random() < 0.8) lily(NEAR - 0.45 + rand(-0.1, 0.1), 0.1, z, rand(1.0, 1.4), any(LILY));
      if (Math.random() < 0.5) scrub(43.75 + rand(-0.15, 0.2), 0.1, z, 0.4, rand(0.7, 1.3), LIME);
    }
    // Concrete poles with their bundle of wires
    [-159.5, EXIT_Z + 8.6].forEach((z) => {
      p.bar([43.9, 0, z], [43.9, 8.8, z], 0.17, '#a49c8c', { r2: 0.11, seg: 4 });
      [7.6, 8.3].forEach((y) => p.box(0.08, 0.08, 1.7, 43.9, y, z, '#6a6258'));
    });
    [-0.5, 0.5].forEach((d) => {
      cable([[43.9, 8.4, -159.5 + d], [43.9, 7.4, -150 + d], [44.3, 8, -140]], 0.014, '#26282b');
      cable([[43.9, 8.4, -159.5 + d], [43.9, 7.4, -179 + d], [43.9, 8.4, EXIT_Z + 8.6 + d]], 0.014, '#26282b');
      cable([[43.9, 8.4, EXIT_Z + 8.6 + d], [43.8, 7.5, EXIT_Z + 3], [43.6, 7.2, EXIT_Z - 1.4]], 0.014, '#26282b');
    });
    cable([[43.9, 8.2, -159.5], [52, 7.0, -164], [CIVIL.x0, 8.6, -174]], 0.014, '#26282b');

    // The white block behind it: framed windows with grilles, thin shades, pipes in the recesses
    const { x0, x1, z0, z1, h: high } = REAR;
    const h = on('x', x1, 1);
    const e = on('z', z0, 1);
    const PINK = '#f1ebee';
    const stain = (face, u0, u1, n) => {
      for (let i = 0; i < n; i += 1) {
        const l = rand(0.4, 2.4);
        face(plain, rand(u0, u1), rand(1.5, high - 1), 0.134, rand(0.06, 0.4), l, 0.008, any(['#dfdadd', '#d5d2d3', '#e6e0e0', '#cdc9c8']));
      }
    };
    h(wall, (z0 + z1) / 2, high / 2, 0.03, z0 - z1, high, 0.2, PINK);
    e(wall, (x0 + x1) / 2, high / 2, 0.03, x1 - x0, high, 0.2, '#f3ece9');
    stain(h, z1 + 0.5, z0 - 0.5, mobile ? 30 : 90);
    stain(e, 8, x1 - 0.5, mobile ? 20 : 60);
    const barred = (face, u, y, shade) => {
      win((list, q, v, out, ...rest) => face(list, q, v, out + 0.12, ...rest), u, y, 1.45, 1.6);
      for (let i = 1; i < 8; i += 1) face(plain, u - 0.72 + i * 0.18, y, 0.235, 0.018, 1.58, 0.014, '#e9ecec');
      [-0.4, 0.1, 0.5].forEach((v) => face(plain, u, y + v, 0.24, 1.44, 0.02, 0.014, '#e9ecec'));
      if (shade) face(wall, u, y + 1.12, 0.4, 2.0, 0.09, 0.6, '#f4f0f0');
    };
    for (let s = 0; s < 5; s += 1) {
      const y = 0.5 + s * 3.35;
      [z0 - 2.2, z0 - 9.4, z0 - 14.6, z0 - 21.8, z0 - 27.2, z0 - 33.6].forEach((z) => barred(h, z, y + 1.6, true));
      // Bathroom vents either side of the shafts
      [z0 - 4.9, z0 - 7.0, z0 - 17.0, z0 - 19.2].forEach((z) => {
        h(plain, z, y + 2.1, 0.135, 0.62, 0.62, 0.03, '#f7f5f3');
        h(plain, z, y + 2.1, 0.16, 0.48, 0.48, 0.02, any(['#4a5357', '#39423f', '#6a7478']));
      });
      if (s) h(wall, (z0 + z1) / 2, y - 0.1, 0.16, z0 - z1, 0.1, 0.1, '#e6dfe2');
      [36.6, 29.4, 22].forEach((x, i) => (i + s) % 3 && barred(e, x, y + 1.6, true));
    }
    [z0 - 5.7, z0 - 6.2, z0 - 17.8, z0 - 18.4].forEach((z, i) => {
      p.bar([x1 + 0.22, 0.2, z], [x1 + 0.22, high, z], 0.06, i % 2 ? '#8f969b' : '#b4babd', { seg: 7 });
      for (let s = 1; s < 5; s += 1) p.bar([x1 + 0.22, 0.6 + s * 3.35, z], [x1 + 0.22, 0.9 + s * 3.35, z + (i % 2 ? -0.7 : 0.7)], 0.045, '#a5acb0', { seg: 6 });
    });
    [z0 - 0.3, z0 - 12, z1 + 0.3].forEach((z) => h(wall, z, high / 2, 0.16, 0.55, high, 0.14, '#e9e2e5'));
    h(wall, (z0 + z1) / 2, high + 0.35, 0, z0 - z1 + 0.3, 0.8, 0.3, '#eee7e9');
    e(wall, (x0 + x1) / 2, high + 0.35, 0, x1 - x0 + 0.3, 0.8, 0.3, '#eee7e9');
    // A few bamboo poles still tied to the wall
    [z0 - 10.8, z0 - 12.6].forEach((z) => p.bar([x1 + 0.9, 0, z], [x1 + 0.75, 7.6, z + 0.3], 0.045, '#8a6b48', { seg: 6 }));
    [2.4, 4.4, 6.4].forEach((y) => p.bar([x1 + 0.85, y, z0 - 10.2], [x1 + 0.85, y + 0.15, z0 - 13.3], 0.035, '#7a5c3c', { seg: 5 }));
    // Low cream wall from its corner on to the gate
    p.box(0.22, 3.1, z1 - EXIT_Z - 1, 41.4, 1.55, (z1 + EXIT_Z + 1) / 2, '#efdcc6');
    p.box(0.34, 0.1, z1 - EXIT_Z - 1, 41.4, 3.14, (z1 + EXIT_Z + 1) / 2, '#d9c4ac');
  }

  // =============================================================================================
  // Ground on the right: red earth before Block G, the way in, the paved gap
  // =============================================================================================
  {
    strip(FAR - 0.1, -107.2, G.x0 - 0.6, ENTRY + 2.4, 0.09, earth);
    strip(FAR - 0.1, ENTRY - 2.4, G.x0 - 0.6, END + 0.2, 0.09, earth);
    strip(FAR - 0.1, END + 0.2, 54.4, G.z1, 0.09, sand);
    strip(FAR - 0.1, G.z1, 104, CIVIL.z0, 0.088, sand);
    strip(FAR - 0.1, CIVIL.z0, CIVIL.x0, EXIT_Z - 3, 0.088, sand);
    // Concrete way in, narrow at the stairs, wide at the road
    const [a, b] = [ENTRY + 1.8, ENTRY - 1.8];
    lay([[FAR - 0.2, a + 1.5], [G.x0 - 0.6, a], [G.x0 - 0.6, b], [FAR - 0.2, b - 1.5]], concrete, 0.13);
    castle(p, bend([[FAR, -110], [FAR, a + 1.7, 0.9], [G.x0 - 1.1, a + 0.12]]), true);
    castle(p, bend([[G.x0 - 1.1, b - 0.12], [FAR, b - 1.7, 0.9], [FAR, END + 0.6]]), true);
    const ramp = add(new THREE.BoxGeometry(1.7, 0.05, 1.3), tiles, false);
    ramp.position.set(G.x0 - 1.4, 0.25, a - 0.75);
    ramp.rotation.z = 0.2;
    const S = '#c9cdd0';
    p.bar([G.x0 - 2.1, 0.1, a - 0.05], [G.x0 - 2.1, 1.05, a - 0.05], 0.024, S, { seg: 7 });
    p.bar([G.x0 - 0.7, 0.4, a - 0.05], [G.x0 - 0.7, 1.35, a - 0.05], 0.024, S, { seg: 7 });
    [1.05, 0.65].forEach((y) => p.bar([G.x0 - 2.1, y, a - 0.05], [G.x0 - 0.7, y + 0.3, a - 0.05], 0.022, S, { seg: 7 }));
    // Plain bin on a concrete foot, covered pits, bare dry shrubs
    p.box(1.0, 0.42, 0.9, FAR + 0.5, 0.21, a + 2.2, '#a59d90');
    p.lathe([[0.33, 0], [0.42, 0.75], [0.45, 0.78], [0.45, 0.86], [0.38, 1.05], [0, 1.14]], FAR + 0.5, 0.42, a + 2.2, '#20413a', { seg: 4 });
    [[55.4, -113.6, 1.6], [54.4, -127.4, 1.3], [55.6, -142.2, 1.2]].forEach(([x, z, w], i) => {
      p.box(w, 0.42, 1.0, x, 0.2, z, '#a39787');
      p.box(w - 0.32, 0.02, 0.68, x, 0.42, z, i ? '#b5ab9b' : '#4a4640');
    });
    [[55.8, -125.2], [54.8, -143.6]].forEach(([x, z]) => standard(x, z, 1.7, 0.62));
    for (let i = 0; i < 34; i += 1) {
      const z = rand(END, -108.5);
      if (Math.abs(z - ENTRY) < 4) continue;
      scrub(rand(51.4, 57.4), 0.08, z, 0.45, rand(0.12, 0.3), ['#a5a865', '#8a9a4a', '#6f8a3a', '#b3a56a']);
    }
    // Stones and dry crumbs on the red soil
    for (let i = 0; i < (mobile ? 60 : 220); i += 1) {
      const z = rand(END, -108.5);
      if (Math.abs(z - ENTRY) < 3.6) continue;
      const s = rand(0.02, 0.07);
      p.ball(s, s * 0.6, s * 0.9, rand(51.2, 57.6), 0.1, z, any(['#a4643a', '#8f5734', '#c08a5a', '#b9a68c']), { seg: 5, rings: 3 });
    }

  }

  // =============================================================================================
  // Block H: Civil Engineering
  // =============================================================================================
  let upper; // floors of one of its long walls, for canteenSide.js too
  {
    const C = CIVIL;
    const LEDGES = [3.1, 6.74, 10.38, 14.02, 17.66]; // and the roof
    const TX = 66.2; // the tower: this far along the gap...
    const TZ = C.z0 - 5.4; // ...and along the road
    const CROWN = 26.4;
    const f = on('x', C.x0, -1);
    const n = on('z', C.z0, 1);
    const long = C.x1 - C.x0;
    const deep = C.z0 - C.z1;
    f(wall, (C.z0 + C.z1) / 2, C.h / 2, 0.03, deep, C.h, 0.1, TAUPE);
    n(wall, (C.x0 + C.x1) / 2, C.h / 2, 0.03, long, C.h, 0.1, TAUPE);

    // Floors of the long wall: a ledge, small lights over it in a cream band, windows under the next
    upper = (face, u0, u1, cols, first, lights = cols, stop = u0) => {
      const [mid, l] = [(u0 + u1) / 2, Math.abs(u1 - u0)];
      const pipes = face === n;
      face(plain, mid, 0.5, 0.09, l, 0.9, 0.02, '#8f8576');
      [...LEDGES, C.h].forEach((y, k) => {
        const roof = k === LEDGES.length;
        if (k || first) {
          const [lm, ll] = [(stop + u1) / 2, Math.abs(u1 - stop)];
          face(wall, lm, y, 0.42, ll, 0.13, 0.8, '#ddd6c4');
          face(plain, lm, y - 0.075, 0.42, ll, 0.02, 0.8, '#a59c8b');
        }
        if (!roof) face(wall, mid, y + 0.85, 0.05, l, 1.62, 0.1, BAND);
        else face(wall, mid, y + 0.35, 0.05, l, 0.6, 0.1, '#e4dcc8');
        if (!roof) {
          lights.forEach((u) => {
            face(plain, u, y + 0.5, 0.11, 1.4, 0.56, 0.05, '#f5f3ea');
            face(plain, u, y + 0.5, 0.14, 1.28, 0.44, 0.04, k ? '#a9bcc0' : '#3b3f40');
            for (let v = -0.14; v < 0.2; v += 0.14) face(plain, u, y + 0.5 + v, 0.165, 1.28, 0.025, 0.02, k ? '#dfe6e4' : '#a39a86');
          });
        }
        cols.forEach((u, i) => {
          if (k === 0 || (k === 1 && pipes && i < 2)) return; // bare lower down, where the pipes run
          win((list, q, v, out, ...rest) => face(list, q, v, out + 0.07, ...rest), u, y - 0.95, 1.3, 1.5);
          for (let v = 0; v < 7; v += 1) face(plain, u, y - 1.6 + v * 0.21, 0.165, 1.24, 0.014, 0.01, '#7f8785');
        });
      });
    };
    const xs = [];
    for (let x = 70.2; x < 98; x += 4.2) xs.push(x);
    upper(n, TX, 98.4, xs, true);
    const zs = [TZ - 4.6, TZ - 7.4, TZ - 10.2];
    upper(f, TZ, C.z1, zs, false, [...zs, TZ - 13.2, TZ - 15.9], TZ - 2.6);

    // The tower: cream corner, taupe slats, a white lattice on every floor
    const shaft = (face, u0, u1, corner, first) => {
      const dir = Math.sign(u1 - u0);
      const [mid, l] = [(u0 + u1) / 2, Math.abs(u1 - u0)];
      face(wall, mid, 10.9, 0.1, l, 21.8, 0.16, '#e9e1cc');
      const s0 = u0 + dir * corner;
      const [sm, sl] = [(s0 + u1) / 2, Math.abs(u1 - s0)];
      for (let y = first; y < 21.6; y += 0.64) face(wall, sm, y, 0.21, sl, 0.34, 0.08, '#978c7c');
      face(wall, u0 + (dir * corner) / 2, 10.9, 0.16, corner, 21.8, 0.24, '#efe8d6');
      for (let i = 0; i < 18; i += 1) face(plain, u0 + dir * rand(0.1, corner - 0.1), rand(2, 21), 0.283, rand(0.06, 0.4), rand(0.2, 1.4), 0.006, any(['#d5cdb9', '#c3bba8', '#ded7c6']));
    };
    shaft(n, C.x0 - 0.2, TX, 1.15, 3.95);
    shaft(f, C.z0 + 0.2, TZ, 1.0, 0.75);
    const lattice = track(makeLattice());
    [[5.95, 2.5], [9.6, 2.5], [13.2, 2.4], [16.8, 2.3], [20.1, 1.0]].forEach(([y, h]) => {
      const geo = new THREE.PlaneGeometry(3.3, h);
      const uv = geo.attributes.uv;
      for (let i = 0; i < 4; i += 1) uv.setXY(i, uv.getX(i) * 3.3 * 1.05, uv.getY(i) * h * 1.05);
      const mesh = add(geo, bounce(std({ map: lattice }), 0.4), false);
      mesh.position.set(63.9, y, C.z0 + 0.275);
      n(plain, 63.9, y + h / 2, 0.26, 3.4, 0.07, 0.06, '#f3efe4');
      n(plain, 63.9, y - h / 2, 0.26, 3.4, 0.07, 0.06, '#d9d3c4');
    });
    // Bare blockwork above, never finished
    {
      const [cx, cz] = [(C.x0 + TX) / 2, (C.z0 + TZ) / 2];
      wall.push([cx, (21.8 + CROWN) / 2, cz, TX - C.x0, CROWN - 21.8, C.z0 - TZ, '#8f8f8b']);
      [[C.x0, C.z0], [TX, C.z0], [C.x0, TZ]].forEach(([x, z]) => wall.push([x, (21.8 + CROWN) / 2, z, 0.5, CROWN - 21.6, 0.5, '#a19d94']));
      wall.push([cx, CROWN + 0.08, cz, TX - C.x0 + 0.5, 0.24, C.z0 - TZ + 0.5, '#a8a59c']);
      for (let y = 22; y < CROWN; y += 0.42) {
        n(plain, cx, y, 0.004, TX - C.x0 - 0.5, 0.03, 0.01, '#6f6f6b');
        f(plain, cz, y, 0.004, C.z0 - TZ - 0.5, 0.03, 0.01, '#6f6f6b');
        for (let u = 0.6 + (Math.round(y / 0.42) % 2) * 0.4; u < 5.4; u += 0.85) {
          n(plain, C.x0 + u, y + 0.21, 0.004, 0.025, 0.4, 0.01, '#74746f');
          f(plain, C.z0 - u, y + 0.21, 0.004, 0.025, 0.4, 0.01, '#74746f');
        }
      }
      // Column stubs along the roof with their steel standing up
      const stubs = [[TX, C.z0 - 0.4, CROWN - 0.2]];
      for (let x = 71; x < 97; x += 5.4) stubs.push([x, C.z0 - 0.5, C.h + 0.4], [x, C.z1 + 0.6, C.h + 0.4]);
      stubs.forEach(([x, z, y], i) => {
        if (i) wall.push([x, y + 0.95, z, 0.75, 2.1, 0.75, '#a29a8e']);
        const top = i ? y + 2 : y;
        for (let k = 0; k < (mobile ? 5 : 10); k += 1) {
          const [a, b] = [x + rand(-0.3, 0.3), z + rand(-0.3, 0.3)];
          p.bar([a, top, b], [a + rand(-0.16, 0.16), top + rand(1.6, 2.4), b + rand(-0.16, 0.16)], 0.014, '#7a5a48', { seg: 3 });
        }
      });
    }

    // Along the road: entrance, windows under their ledge, the blue door, the name
    {
      const door = TZ - 1.6;
      f(plain, door, 1.95, 0.1, 2.5, 3.9, 0.12, '#5b584f');
      f(plain, door, 1.8, 0.17, 1.9, 3.5, 0.02, '#17181a');
      for (let v = 3.0; v < 3.7; v += 0.1) f(plain, door, v, 0.2, 1.9, 0.085, 0.05, '#4a86bd');
      f(wall, TZ - 9.6, 3.6, 0.06, 12.6, 1.05, 0.12, BAND);
      f(wall, TZ - 9.6, 3.05, 0.45, 12.8, 0.13, 0.85, '#ddd6c4');
      f(plain, TZ - 9.6, 1.5, 0.09, 12.8, 3.0, 0.02, '#c9b48e');
      [TZ - 4.4, TZ - 6.7].forEach((z) => {
        f(plain, z, 1.75, 0.12, 1.5, 1.8, 0.06, '#8a7c62');
        f(plain, z, 1.75, 0.16, 1.32, 1.64, 0.04, '#5d5a50');
        for (let i = 0; i < 9; i += 1) f(plain, z - 0.58 + i * 0.145, 1.75, 0.185, 0.022, 1.64, 0.02, '#b9ad90');
      });
      f(plain, TZ - 9.7, 1.7, 0.13, 1.6, 3.3, 0.08, '#4b5a66');
      for (let v = 0.1; v < 3.3; v += 0.1) f(plain, TZ - 9.7, v, 0.18, 1.35, 0.085, 0.04, '#2f79b4');
      [TZ - 11.9, TZ - 13.4].forEach((z) => {
        f(plain, z, 3.65, 0.14, 0.8, 0.6, 0.05, '#3f3f3c');
        for (let i = 0; i < 4; i += 1) f(plain, z, 3.44 + i * 0.14, 0.17, 0.8, 0.03, 0.02, '#c5b998');
      });
      sign(makeBonding(), 2.1, 0.7, C.x0 - 0.16, 2.45, TZ - 12.9, '-x');
      p.box(0.05, 0.76, 2.16, C.x0 - 0.13, 2.45, TZ - 12.9, '#4c6c88');
      sign(makeNameBoard([['DEPARTMENT OF', 66, 0.24], ['CIVIL ENGINEERING', 98, 0.52], ['H - BLOCK', 58, 0.79]], '#2f58a8', 1024, 440), 2.55, 1.08, C.x0 - 0.24, 4.48, TZ - 6.0, '-x');
      p.box(0.06, 1.14, 2.62, C.x0 - 0.2, 4.48, TZ - 6.0, '#dfe6f2');
      sign(makeCivilResults(), 3.6, 2.9, C.x0 - 0.36, 4.25, C.z0 - 3.0, '-x');
      p.box(0.08, 2.98, 3.68, C.x0 - 0.31, 4.25, C.z0 - 3.0, '#3a3a3e');
      p.box(0.06, 0.95, 0.75, C.x0 - 0.2, 2.3, door + 1.7, '#e9e4d2');
      // Lamps on bent arms
      [TZ - 2.6, TZ - 9].forEach((z) => {
        p.bar([C.x0 - 0.1, 5.5, z], [C.x0 - 1.1, 6.3, z], 0.03, '#26282b', { seg: 6 });
        p.box(0.5, 0.07, 0.2, C.x0 - 1.3, 6.36, z, '#4a4d52', { rot: [0, 0, -0.3] });
      });
      // The low concrete ledge everybody sits on
      wall.push([C.x0 - 0.75, 0.32, C.z0 - 2.7, 1.1, 0.64, 5.2, '#a59d90']);
      p.box(1.16, 0.05, 5.26, C.x0 - 0.75, 0.66, C.z0 - 2.7, '#bdb5a7');
    }

    // Along the gap: fruit painted on the tower, the pipes
    {
      const fruit = add(new THREE.PlaneGeometry(TX - C.x0 + 0.2, 3.7), bounce(std({ map: track(makeFruit()) }), 0.6), false);
      fruit.position.set((C.x0 + TX) / 2 - 0.1, 1.85, C.z0 + 0.29);
      // Fire main from its cabinet along the wall and up the edge of the tower
      const z = C.z0 + 0.5;
      p.box(0.5, 0.75, 0.75, C.x0 - 0.3, 1.6, C.z0 + 0.35, '#d32a26');
      p.box(0.02, 0.45, 0.42, C.x0 - 0.56, 1.6, C.z0 + 0.35, '#f0d2cc');
      p.bar([C.x0, 1.6, z], [TX - 0.25, 1.35, z], 0.09, FIRE, { seg: 10 });
      p.bar([TX - 0.25, 1.35, z], [TX - 0.25, 4.05, z], 0.09, FIRE, { seg: 10 });
      p.bar([TX - 0.25, 4.05, z], [TX - 0.6, 4.05, C.z0 + 0.25], 0.09, FIRE, { seg: 9 });
      p.ball(0.12, 0.12, 0.12, TX - 0.25, 1.35, z, FIRE, { seg: 10, rings: 8 });
      [61.6, 63.4].forEach((x) => p.put(new THREE.CylinderGeometry(0.15, 0.15, 0.09, 12), '#b8221f', x, 1.53, z, { rot: [0, 0, Math.PI / 2] }));
      // Waste pipes over the lower floors
      const G1 = '#8d8a82';
      [[66.7, 0.3, 21, 0.11, '#c5c1b6'], [67.1, 0.3, 17.4, 0.06, G1], [68.5, 3.3, 13.8, 0.08, G1], [71.6, 3.3, 10.2, 0.09, G1], [72.2, 3.3, 10.2, 0.05, G1], [76, 3.3, 10.2, 0.07, G1], [80.6, 3.3, 6.6, 0.08, G1], [85, 3.3, 10.2, 0.07, G1]].forEach(([x, y0, y1, r, ink]) => {
        p.bar([x, y0, C.z0 + 0.24], [x, y1, C.z0 + 0.24], r, ink, { seg: 8 });
      });
      [[68.5, 8.4, 70.2, 8.15], [68.5, 5.0, 67.4, 5.5], [68.5, 4.9, 69.7, 4.75], [71.6, 5.6, 73.2, 5.45], [76, 8.9, 74.6, 9.3], [76, 9.2, 77.3, 9.0]].forEach(([x0, y0, x1, y1]) => p.bar([x0, y0, C.z0 + 0.24], [x1, y1, C.z0 + 0.24], 0.06, G1, { seg: 7 }));
      [[C.x0 + 1.5, 6.2]].forEach(([x, y]) => {
        p.bar([x, y - 0.8, C.z0 + 0.2], [x, y, C.z0 + 0.35], 0.03, '#26282b', { seg: 6 });
        p.bar([x, y, C.z0 + 0.35], [x + 0.6, y + 0.8, C.z0 + 1.1], 0.03, '#26282b', { seg: 6 });
        p.box(0.4, 0.07, 0.28, x + 0.72, y + 0.88, C.z0 + 1.25, '#4a4d52', { rot: [0, -0.8, 0.2] });
      });
    }
  }

  buildCanteenSide({ kit: { wall, plain, on, win, cooler }, p, add, sign, lay, strip, std, track, mobile, green, land, earth, sand, CIVIL, upper, wallZ: EXIT_Z });

  // --- Areca palms before the painted fruit and the canteen, coconut palm by the gate -------------------
  [[62.6, 0.5, -170.2, 0.75, { count: 15, long: 1.75, leaf: 0.5 }], [86.9, 0.5, -170.3, 1.35, { count: 13, long: 1.6, leaf: 0.46 }], [94.0, 0.5, -170.3, 0.5, { count: 19, long: 1.9, leaf: 0.55 }], [41.6, 0, -201.5, 5.4, { count: 18, long: 3.1, leaf: 0.85 }]].forEach(([x, y, z, h, shape]) => {
    const crown = add(palmCrown({ ...shape, pairs: mobile ? 13 : 26 }), translucent(std({ vertexColors: true, side: THREE.DoubleSide }), 0.16));
    crown.position.set(x, y + h, z);
    if (h > 2) p.bar([x + 0.25, y, z], [x, y + h + 0.05, z], 0.17, '#a08e74', { r2: 0.11, seg: 9 });
    else for (let i = 0; i < 4; i += 1) p.bar([x + Math.cos(i * 1.6) * 0.12, y, z + Math.sin(i * 1.6) * 0.12], [x, y + h + 0.05, z], 0.035, '#a9a05a', { r2: 0.03, seg: 6 });
  });

  // =============================================================================================
  // The road out: gantry, gate, guard room
  // =============================================================================================
  {
    const Z = EXIT_Z;
    const K = '#2b2d30';
    // The frame stands on the red posts; the painted side of its board is in gateYard.js
    [44.3, 51.2].forEach((x) => {
      [[-0.3, -0.28], [0.3, -0.28], [-0.3, 0.28], [0.3, 0.28]].forEach(([a, b]) => p.bar([x + a, 2.5, Z + b], [x + a, 6.0, Z + b], 0.045, K, { seg: 5 }));
      for (let y = 2.6, i = 0; y < 4.6; y += 0.7, i += 1) {
        const k = i % 2 ? 1 : -1;
        [-0.28, 0.28].forEach((b) => p.bar([x - 0.3 * k, y, Z + b], [x + 0.3 * k, y + 0.7, Z + b], 0.022, K, { seg: 4 }));
        p.box(0.62, 0.035, 0.035, x, y, Z + 0.28, K);
        p.box(0.62, 0.035, 0.035, x, y, Z - 0.28, K);
      }
    });
    p.box(8.5, 1.4, 0.7, 47.75, 5.4, Z, '#2a2729');
    for (let x = 43.7; x < 51.9; x += 0.42) p.box(0.03, 1.41, 0.02, x, 5.4, Z + 0.36, '#3d393b');
    [6.12, 4.68].forEach((y) => p.box(8.6, 0.08, 0.76, 47.75, y, Z, '#1d1b1d'));
    p.box(0.35, 0.35, 0.03, 47.75, 5.45, Z + 0.38, '#c9bfa2');
    [[44.3, '#c4403c'], [51.2, '#c4403c']].forEach(([x, ink]) => {
      wall.push([x, 1.25, Z, 0.75, 2.5, 0.7, ink]);
      p.box(0.86, 0.08, 0.8, x, 2.53, Z, '#a5322d');
    });
    // Two leaves of blue bars; the left one stands a little open
    [[44.75, 1, 0.42], [50.75, -1, 0.02]].forEach(([x, k, open]) => {
      const L = 3.0;
      const at = new THREE.Matrix4().makeRotationY(k * open).setPosition(x, 0, Z - 0.1);
      p.within(at, () => {
        for (let i = 0; i <= 22; i += 1) p.box(i % 22 ? 0.03 : 0.07, 2.2, 0.035, (k * i * L) / 22, 1.28, 0, i % 2 ? '#3f86bf' : '#4a92c9');
        [0.2, 0.75, 1.75, 2.38].forEach((y) => p.box(L, 0.07, 0.05, (k * L) / 2, y, 0, '#3577ae'));
        p.bar([k * 0.1, 0.2, 0.03], [k * (L - 0.1), 2.38, 0.03], 0.025, '#3577ae', { seg: 5 });
      });
    });
    wall.push([42.6, 1.15, Z, 2.8, 2.3, 0.22, '#dba93e']);
    // Guard room: cream, brown frame, wavy blue sheets, on its own kerbed island
    {
      const [hx, hz] = [53.5, Z + 1.0];
      strip(51.5, Z - 0.6, 56.7, Z + 3.7, 0.2, sand);
      castle(p, bend([[51.4, Z + 0.5], [51.5, Z + 3.7, 0.9], [56.6, Z + 3.7]]), true);
      const INK = '#efdfae';
      const [a, b, front, back] = [hx - 1.7, hx + 1.7, hz + 1.4, hz - 1.4];
      wall.push([a + 0.08, 1.45, hz, 0.16, 2.9, 2.8, INK], [b - 0.08, 1.45, hz, 0.16, 2.9, 2.8, INK], [hx, 1.45, back + 0.08, 3.4, 2.9, 0.16, '#d9c998']);
      wall.push([a + 0.55, 1.45, front - 0.08, 1.1, 2.9, 0.16, INK], [b - 0.6, 1.45, front - 0.08, 1.2, 2.9, 0.16, INK], [hx - 0.05, 2.62, front - 0.08, 1.1, 0.56, 0.16, INK]);
      p.box(3.2, 0.06, 2.6, hx, 0.24, hz, '#8d8272');
      [-0.6, 0.5].forEach((d) => p.box(0.1, 2.12, 0.2, hx + d, 1.28, front - 0.06, '#7a4a30'));
      p.box(1.2, 0.1, 0.2, hx - 0.05, 2.32, front - 0.06, '#7a4a30');
      const w = on('x', a, -1);
      const g = on('z', front, 1);
      [[w, hz + 0.35, 0.8], [g, b - 0.6, 0.62]].forEach(([face, u, l]) => {
        face(plain, u, 1.65, 0.03, l + 0.16, 1.02, 0.07, '#4a3a30');
        face(plain, u, 1.65, 0.06, l, 0.86, 0.06, '#e8e9e4');
        [-0.25, 0.25].forEach((k) => face(plain, u + k * l, 1.65, 0.09, l / 2 - 0.08, 0.74, 0.04, any(['#59666b', '#3f4a4f'])));
      });
      for (let x = -2.25; x < 2.3; x += 0.15) p.bar([hx + x, 3.05, hz + 2.1], [hx + x, 2.93, hz - 1.8], 0.085, Math.round(x / 0.15) % 2 ? '#4f94d0' : '#3f82bd', { seg: 6 });
      p.box(4.3, 0.06, 0.06, hx, 2.95, hz + 1.9, '#5a4a3c');
      p.box(4.3, 0.06, 0.06, hx, 2.86, hz - 1.5, '#5a4a3c');
    }
    // Canvas shade at the kerb, the watchmen's table and two white chairs
    {
      const [cx, cz] = [44.7, Z + 4.4];
      const CLOTH = ['#a89678', '#9c8a6c', '#b3a184', '#978567'];
      [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]].forEach(([a, b]) => p.bar([cx + a, 0, cz + b], [cx + a, 2.3, cz + b], 0.03, '#d9dcdc', { seg: 6 }));
      const top = new THREE.ConeGeometry(2.12, 0.95, 4, 5).rotateY(Math.PI / 4);
      const at = top.attributes.position;
      for (let i = 0; i < at.count; i += 1) at.setY(i, at.getY(i) - 0.16 * Math.sin((at.getY(i) + 0.475) * 3.3));
      top.computeVertexNormals();
      p.put(top, CLOTH[0], cx, 2.75, cz);
      [[0, 1.5, 3.0, 0.05], [0, -1.5, 3.0, 0.05], [1.5, 0, 0.05, 3.0], [-1.5, 0, 0.05, 3.0]].forEach(([a, b, l, d], i) => p.box(l, 0.3, d, cx + a, 2.17, cz + b, CLOTH[i]));
      p.box(1.5, 0.05, 0.75, cx + 0.5, 0.78, cz - 0.4, '#e8dfcc');
      p.box(1.52, 0.2, 0.77, cx + 0.5, 0.68, cz - 0.4, '#8f3a3a');
      [[-0.68, -0.3], [0.68, -0.3], [-0.68, 0.3], [0.68, 0.3]].forEach(([a, b]) => p.bar([cx + 0.5 + a, 0.1, cz - 0.4 + b], [cx + 0.5 + a, 0.76, cz - 0.4 + b], 0.025, '#6d5a44', { seg: 5 }));
      [[cx + 0.1, cz + 1.0, 0.3], [cx + 0.9, cz + 1.4, -0.2]].forEach(([x, z, turn]) => {
        p.within(new THREE.Matrix4().makeRotationY(turn).setPosition(x, 0.1, z), () => {
          const S = '#f4f4f0';
          p.box(0.46, 0.04, 0.44, 0, 0.43, 0, S);
          for (let i = -2; i <= 2; i += 1) p.box(0.05, 0.42, 0.03, i * 0.09, 0.68, 0.22, S, { rot: [0.16, 0, 0] });
          p.box(0.48, 0.07, 0.04, 0, 0.9, 0.26, S);
          [-0.24, 0.24].forEach((d) => {
            p.box(0.05, 0.035, 0.44, d, 0.64, 0.02, S);
            p.bar([d, 0, -0.22], [d, 0.64, -0.18], 0.022, S, { seg: 5 });
            p.bar([d, 0, 0.24], [d, 0.66, 0.2], 0.022, S, { seg: 5 });
          });
        });
      });
    }
    // The road's edge lines and dashes, all the way down
    line(p, [[NEAR + 0.35, -103.6], [NEAR + 0.35, Z + 1]], 0);
    line(p, [[FAR - 0.4, -99.8], [FAR - 0.4, Z + 1]], 0);
    for (let z = -98; z > Z - 14; z -= 4.4) p.box(0.13, 0.014, 1.9, 47.7, 0.128, z, '#e4decf');
    lamp(p, NEAR - 0.35, -168, 1, 0);
    lamp(p, NEAR - 0.35, -188, 1, 0);
  }

  // --- What is parked there: bikes by the tower and behind Mechanical, cars under the big trees ---------------
  {
    const spots = [[], []];
    for (let z = END - 0.8; z > G.z1 + 4; z -= rand(0.75, 0.95)) spots[Math.random() < 0.75 ? 0 : 1].push([52.6 + rand(-0.15, 0.15), z, 1.35 + rand(-0.12, 0.12)]);
    for (let x = 34; x > 4; x -= rand(0.8, 2.4)) spots[Math.random() < 0.55 ? 0 : 1].push([x, -140.2 + rand(-0.2, 0.2), rand(-0.2, 0.25)]);
    [[53.6, -170.2, 1.2], [54.0, -171.4, 1.35], [53.3, -172.5, 1.1], [56.4, -184.9, 1.5]].forEach((s) => spots[1].push(s));
    // Two rows in the lane behind Civil
    for (let x = 59.4; x < 88; x += rand(0.72, 0.95)) spots[Math.random() < 0.8 ? 0 : 1].push([x, -199.2 + rand(-0.15, 0.15), Math.PI + rand(-0.15, 0.2)]);
    for (let x = 58.2; x < 65; x += rand(1.2, 1.7)) spots[Math.random() < 0.8 ? 0 : 1].push([x, -195.7 + rand(-0.15, 0.15), rand(-0.3, 0.2)]);
    [makeBike(), makeScooter()].forEach((geo, k) => {
      if (!spots[k].length) return;
      const inst = new THREE.InstancedMesh(track(geo), std({ vertexColors: true }), spots[k].length);
      const [m, e, c] = [new THREE.Matrix4(), new THREE.Euler(), new THREE.Color()];
      spots[k].forEach(([x, z, turn], i) => {
        inst.setMatrixAt(i, m.makeRotationFromEuler(e.set(0, turn, 0.1, 'YXZ')).setPosition(x, 0.1, z));
        inst.setColorAt(i, c.set(any(k ? ['#b8aea2', '#3f8fc4', '#b03038', '#5a6f98'] : ['#3a3e46', '#8a2a30', '#2f4170', '#4a4f58'])));
      });
      inst.castShadow = true;
      group.add(inst);
    });
    const glass = collector();
    // Nose in before Civil, their backs to the road
    [['#b3221f', -176.6], ['#e6e7e6', -180.2], [null, -183.3], ['#17191d', -186.7], ['#b3221f', -189.9], ['#23344a', -192.9]].forEach(([paint, z]) => {
      const at = new THREE.Matrix4().makeRotationY(Math.PI / 2 + rand(-0.05, 0.05)).setPosition(55.5 + rand(-0.2, 0.25), 0.09, z);
      p.within(at, () => glass.within(at, () => (paint ? buildCar(p, glass, paint) : buildHatchback(p, glass))));
    });
    add(glass.merge(), std({ vertexColors: true }), false);
  }

  // --- Trees ---------------------------------------------------------------------------------------------------------
  [
    // Before Block G
    [52.9, -109.2, 1.75, 5.6, 0], [52.6, -116.4, 1.9, 1.2, 1], [53.1, -121.8, 1.8, 3.9, 2], [52.4, -128.0, 1.7, 4.4, 0], [52.6, -142.4, 1.8, 5.3, 1],
    // Along Mechanical, one leaning out over the lane behind it
    [43.7, -108.4, 1.7, 1.6, 1], [43.6, -114.8, 1.8, 4.9, 0], [43.7, -121.6, 1.75, 3.1, 1], [43.6, -127.2, 1.7, 0.5, 0], [43.9, -135.9, 1.75, 5.4, 1], [43.0, -141.9, 2.1, 0.2, 2],
    // Down to the gate
    [43.8, -155.6, 1.9, 2.4, 1], [43.7, -164.8, 1.85, 4.4, 0], [43.8, -173.6, 1.8, 1.3, 1], [43.7, -182, 1.9, 3.6, 0], [43.8, -191.6, 1.75, 5.1, 1],
    [51.9, -178.4, 1.95, 0.9, 0], [51.8, -191.4, 2.0, 2.8, 1], [52.4, -195.4, 1.85, 4.7, 0],
    [27, -144.8, 1.6, 1.1, 0], [12, -144.7, 1.7, 3.7, 1], [-6, -144.8, 1.6, 5.2, 0], [-24, -144.7, 1.7, 2.0, 1],
  ].forEach((t) => neem(...t));
  // Dark broad-leaved trees: one filling the corner of the tower, the three-stemmed one before Civil
  {
    const { crown, finish: finishLeaves } = leafCrowns({ std, track, mobile, group, thin: green.thin });
    const BARK = '#8b7b68';
    const limb = (from, to, r, r2) => p.bar(from, to, r, BARK, { r2, seg: 9 });
    {
      const [x, z] = [56.3, END + 2.1];
      limb([x, 0, z], [x - 0.2, 3, z + 0.1], 0.15, 0.1);
      [[0, 2.7, 0.2, 1.3], [-0.7, 4.1, 0.7, 1.6], [0.5, 5.2, 0.5, 1.4], [-0.5, 6.7, 0.2, 1.7], [0.3, 8.3, 0, 1.3]].forEach(([a, y, b, r]) => {
        limb([x - 0.2, Math.min(3, y - 0.4), z + 0.1], [x + a, y + 0.3, z + b], 0.07, 0.03);
        crown(x + a, y, z + b, r);
      });
    }
    {
      const [x, z] = [53.6, -174.6];
      [[-1.5, 5.2, 1.3], [0.4, 5.8, -1.9], [1.3, 5.4, 0.9]].forEach(([a, y, b]) => {
        const fork = [x + a * 0.55, y * 0.55, z + b * 0.55];
        limb([x + a * 0.12, 0, z + b * 0.12], fork, 0.24, 0.17);
        limb(fork, [x + a, y, z + b], 0.17, 0.12);
        [[1.5, 2.1, 0.3], [0.5, 2.9, 1.4], [1.1, 1.5, -1.3]].forEach(([k, up, turn]) => {
          const tip = [x + a * (1 + k * 0.62) + b * turn * 0.4, y + up, z + b * (1 + k * 0.62) - a * turn * 0.4];
          limb([x + a, y, z + b], tip, 0.1, 0.04);
          crown(tip[0], tip[1] + 0.4, tip[2], rand(1.6, 2.1), 0.7);
        });
      });
      crown(x, 9.6, z, 2.2, 0.7);
    }
    {
      // The big round one that closes the gap
      const [x, z] = [103.6, -163.2];
      limb([x, 0, z], [x - 0.3, 3.2, z], 0.3, 0.2);
      [[0, 5.2, 0, 2.7], [-1.9, 4.8, 1.5, 2.1], [-1.6, 5.4, -1.8, 2.2], [1.6, 5.2, 1.7, 2.1], [0.2, 7.6, 0.3, 2.3], [-0.9, 3.7, 0.2, 1.7]].forEach(([a, y, b, r]) => {
        limb([x - 0.3, 3, z], [x + a, y, z + b], 0.11, 0.04);
        crown(x + a, y, z + b, r, 0.85);
      });
    }
    finishLeaves();
  }

  // Fallen leaves along the kerbs
  {
    const n = mobile ? 260 : 1300;
    const inst = new THREE.InstancedMesh(track(new THREE.PlaneGeometry(0.085, 0.035).rotateX(-Math.PI / 2)), std({ side: THREE.DoubleSide }), n);
    const [m, c] = [new THREE.Matrix4(), new THREE.Color()];
    for (let i = 0; i < n; i += 1) {
      inst.setMatrixAt(i, m.makeRotationY(rand(0, 6.28)).setPosition(i % 3 ? rand(45, 50.4) : rand(50.8, 57.6), 0.135, rand(EXIT_Z, -106)));
      inst.setColorAt(i, c.set(any(['#b9bd62', '#9aa552', '#cbb873', '#a88d4e'])));
    }
    inst.receiveShadow = true;
    inst.name = 'leaflets';
    green.thin(inst, 14, 0);
    group.add(inst);
  }

  finish();
  add(p.merge(), bounce(std({ vertexColors: true, side: THREE.DoubleSide }), 0.6));
  return { group };
}
