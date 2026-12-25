import * as THREE from 'three';
import { rand, bounce, translucent, canvasTexture } from '../kit/campusKit.js';
import { collector, makeBike, makeScooter, buildAuto } from './mainGate.js';
import { bend, walk, patch, kerb, line } from '../kit/paths.js';
import { wallKit } from '../kit/wallKit.js';
import { carBody, buildHatchback } from './entryRoad.js';
import { buildCar } from './lawnSide.js';
import { fanCrown } from './mechSide.js';
import { EXIT_Z as Z, REAR, palmCrown, leafCrowns } from './exitSide.js';
import { makeGateBoard, makeTotem, makeFoodWall, makeDiningSign, makeIncubation, makeGlassName, makeGuardNotice, makeBusBack, makeChainLink } from './gateArt.js';

/*
 * Outside the back gate, rebuilt from the photographs: the gate as seen from the
 * road, the grey wall with its hedge, the fenced corner with the guide board,
 * the bus parking between the dining block and the cream block, and the lane
 * that turns off along the dining block towards the hospital.
 *
 * Real metres, on the same origin as exitSide.js. The gate looks along -z.
 */
// The dining block is a range along the lane and another along the yard
export const DINING = { x0: -22, x1: 33.2, z0: -233.5, z1: -286, h: 18.5, deep: 14, wide: 16.2 };
export const CREAM = { x0: 59.5, x1: 75, z0: -220, z1: -261.5, h: 17.6 };
export const WHITE = { x0: 60.1, x1: 75, z0: -264, z1: -293, h: 17.6 };
export const YARD_END = -304;
const LANE = [-224.7, -232.9]; // kerb of the wall, and the edge along the dining block
const KERB = 44.95;
const FENCE = 53.3;
const NOOK = { z0: -235.2, z1: -246.4, deep: 4.2, h: 2.95 }; // open place under the corner
const HALL = [-252.3, -267]; // the green sheets of the hall
const ANNEX = { x: 37.6, z0: -246.4, z1: -256, h: 8.5 }; // stairs up to the dining rooms

const OLIVE = '#c9c6aa';
const SAGE = '#9aa89a';
const FRAME = '#efe9da';
const PIPE = '#8e9189';
const BLUE = '#3f8fc9';
const LIME = ['#6fae2c', '#83c034', '#5c9a26', '#96cc48', '#4a7f22'];
const DARK = ['#4a6e36', '#557c3e', '#3f6130', '#678c4a'];
const HEDGE = { top: ['#7cb83a', '#8fc848', '#68a432', '#a3d45a'], side: ['#4a7f2a', '#5b9232', '#3c6b24', '#74a83c'] };
const any = (list) => list[Math.floor(Math.random() * list.length)];

/* Outline pulled across, kept indexed so that it can be merged. */
const slab = (points, width) => carBody(points, width);

/* A college bus, 9.6 m, its front towards +z. Wheels stand on y = 0. */
function buildBus(p, glass, modern) {
  const Y = modern ? '#f7bb1c' : '#eeac16';
  const K = '#17181b';
  const L = 4.8;
  const body = modern
    ? [[-L, 0.55], [-L - 0.04, 1.7], [-L + 0.12, 3.02], [-L + 0.4, 3.16], [L - 0.5, 3.16], [L - 0.16, 2.95], [L + 0.12, 1.5], [L + 0.12, 0.42], [L - 0.2, 0.36]]
    : [[-L, 0.55], [-L, 2.7], [-L + 0.18, 2.98], [-L + 0.5, 3.06], [L - 0.5, 3.06], [L - 0.16, 2.9], [L, 2.6], [L + 0.05, 1.4], [L + 0.05, 0.5]];
  p.put(slab(body, 2.3), Y, 0, 0, 0);
  p.box(2.1, 0.3, 8.9, 0, 0.45, 0, K);
  const dark = modern ? '#1c2226' : '#39434a';
  [-1, 1].forEach((k) => {
    // Side windows between their pillars, stripe and skirt
    if (modern) glass.box(0.02, 1.05, 8.2, k * 1.215, 2.12, -0.35, dark);
    for (let z = -4.2; z < 3.4; z += 1.28) {
      if (!modern) glass.box(0.02, 0.86, 1.14, k * 1.215, 2.1, z + 0.6, dark);
      else p.box(0.02, 1.05, 0.05, k * 1.222, 2.12, z, '#30383d');
    }
    p.box(0.02, 0.09, 9.2, k * 1.215, modern ? 1.35 : 1.5, -0.1, modern ? '#c9ccd0' : '#8a1f1c');
    if (!modern) p.box(0.02, 0.04, 9.2, k * 1.215, 1.38, -0.1, '#8a1f1c');
    [-2.75, 2.85].forEach((z) => {
      p.box(0.1, 0.62, 1.16, k * 1.19, 0.72, z, '#101113');
      p.ring(0.36, 0.13, k * 1.1, 0.49, z, K, { rot: [0, Math.PI / 2, 0], tube: 8, seg: 20 });
      p.ball(0.05, 0.26, 0.26, k * 1.14, 0.49, z, '#8c8f92', { seg: 12, rings: 8 });
    });
    // Lamps at both ends
    p.box(0.2, 0.42, 0.05, k * 1.0, 1.02, -L - 0.12, '#a81d1c');
    p.box(0.18, 0.12, 0.05, k * 0.72, 2.98, -L + 0.02, '#c9611d');
    p.box(0.36, 0.2, 0.05, k * 0.86, 0.86, L + 0.2, '#e8eef0', { rot: [0, k * 0.12, k * 0.16] });
    p.box(0.44, 0.05, 0.05, k * 0.82, 1.0, L + 0.2, '#22262a', { rot: [0, 0, k * 0.2] });
    p.ball(0.06, 0.06, 0.03, k * 0.92, 0.55, L + 0.2, '#e8eef0', { seg: 8, rings: 6 });
    // Mirrors on their arms
    p.bar([k * 1.16, 2.62, L - 0.1], [k * 1.5, 2.72, L + 0.42], 0.025, K, { seg: 6 });
    p.bar([k * 1.5, 2.72, L + 0.42], [k * 1.52, 2.35, L + 0.42], 0.025, K, { seg: 6 });
    p.box(0.2, 0.42, 0.09, k * 1.52, 2.12, L + 0.42, K);
  });
  // Rear window with its curtain, bumper, a blank plate
  glass.box(1.9, 0.94, 0.03, 0, 2.18, -L - 0.12, '#3a4454');
  for (let x = -0.85; x < 0.9; x += 0.17) p.box(0.09, 0.86, 0.01, x, 2.18, -L - 0.138, any(['#55607c', '#4a546c', '#6b6a78']));
  p.box(2.0, 0.05, 0.05, 0, 1.68, -L - 0.12, K);
  p.box(2.36, 0.2, 0.16, 0, 0.5, -L - 0.08, modern ? Y : '#c98f14');
  p.box(0.42, 0.24, 0.02, 0, 0.72, -L - 0.14, '#ecc93c');
  // Windscreen, wipers, grille
  glass.box(modern ? 2.22 : 2.0, modern ? 1.42 : 1.0, 0.03, 0, modern ? 2.12 : 2.1, L + (modern ? 0.075 : 0.06), modern ? '#6f8794' : '#4a5a62', { rot: [modern ? -0.19 : -0.06, 0, 0] });
  [-0.5, 0.45].forEach((x) => p.bar([x, 1.46, L + 0.2], [x + 0.62, 1.66, L + 0.17], 0.014, K, { seg: 4 }));
  p.box(1.5, 0.06, 0.05, 0, 1.18, L + 0.19, '#c9ccd0');
  p.box(1.1, 0.26, 0.04, 0, 0.82, L + 0.19, '#1b1d20');
  p.box(2.3, 0.26, 0.1, 0, 0.48, L + 0.12, modern ? '#f0b41c' : '#c98f14');
  p.box(0.5, 0.13, 0.02, 0, 0.62, L + 0.19, '#ecc93c');
  if (modern) p.box(1.2, 0.2, 2.2, 0, 3.24, -0.6, '#e2a714');
}

export function buildGateYard({ std, track, mobile, plaster, roadMat, green }) {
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
    return mesh;
  };
  const tone = (r, g, b) => {
    const mat = std({ map: roadMat.map });
    mat.onBeforeCompile = roadMat.onBeforeCompile;
    mat.customProgramCacheKey = roadMat.customProgramCacheKey;
    mat.userData = roadMat.userData;
    mat.color.setRGB(r, g, b);
    return mat;
  };
  // Soft patch edges: a few grey cells, smoothed when they are drawn large
  const mask = (nx, ny, at) => track(canvasTexture(nx, ny, (g) => {
    for (let i = 0; i < nx; i += 1) {
      for (let j = 0; j < ny; j += 1) {
        const k = Math.round(at((i + 0.5) / nx, 1 - (j + 0.5) / ny) * 255);
        g.fillStyle = `rgb(${k},${k},${k})`;
        g.fillRect(i, j, 1, 1);
      }
    }
  }, { srgb: false }));
  const sand = tone(4.9, 3.0, 1.62);
  const tar = tone(2.85, 2.35, 1.98);

  // =============================================================================================
  // Ground: the road out, the yard, the lane towards the hospital
  // =============================================================================================
  {
    // Bare soil round it all, fading into the fields
    const soil = tone(2.75, 2.0, 1.25);
    soil.transparent = true;
    soil.depthWrite = false;
    // Its edge wanders and thins out over some 25 m, so no line shows from the air
    const wander = (a, b) => Math.sin(a * 7 + b * 3) * 0.5 + Math.sin(a * 17 - b * 13 + 2) * 0.3 + Math.sin(a * 41 + b * 37 + 1) * 0.2;
    soil.alphaMap = mask(114, 74, (u, v) => {
      const edge = Math.min(u, 1 - u, (1 - v) * 0.8) + wander(u * 1.6, v) * 0.045 - 0.05;
      const k = THREE.MathUtils.smoothstep(edge, 0, 0.17);
      return k * THREE.MathUtils.clamp(0.9 + rand(-0.12, 0.1) - (1 - k) * rand(0, 0.35), 0, 1);
    });
    const field = add(new THREE.PlaneGeometry(190, 122).rotateX(-Math.PI / 2), soil, false);
    field.position.set(18, 0.03, Z + 0.5 - 61);
    lay([[KERB, Z - 0.1], [FENCE, Z - 0.1], [FENCE, -217.2], [59.6, -219.4], [59.6, YARD_END], [33.1, YARD_END], [33.1, LANE[1]], [-63, LANE[1]], [-63, LANE[0] + 0.5], [41, LANE[0] + 0.5], [KERB, -221]], tar, 0.09);
    // Sand blown in from the heap, along the cream block
    const drift = tone(4.7, 2.95, 1.7);
    drift.transparent = true;
    drift.depthWrite = false;
    drift.alphaMap = mask(22, 90, (u, v) => {
      const z = v * 45; // metres past the fence
      const reach = z < 14 ? 7.6 - z * 0.12 : 4.6 + Math.sin(z * 0.55) * 0.9;
      const d = reach - (1 - u) * 10; // metres inside the edge
      return THREE.MathUtils.clamp(d / 2.6 + rand(-0.12, 0.12), 0, 1) * Math.min(1, z / 1.6, (45 - z) / 4);
    });
    const spill = add(new THREE.PlaneGeometry(10, 45).rotateX(-Math.PI / 2), drift, false);
    spill.position.set(54.6, 0.105, -218.2 - 22.5);
    // White lines, the worn hump before the gate
    line(p, bend([[KERB, Z - 1.6], [KERB, LANE[0], 2.6], [33, LANE[0]]]), -0.42, 0.45);
    for (let z = Z - 2.4; z > YARD_END; z -= 4.6) if (z > -212 || z < -266) p.box(0.13, 0.014, 1.9, 48.9, 0.105, z, '#ddd8ca');
    [[0.04, 1.5], [0.075, 0.9]].forEach(([y, d]) => p.box(8.0, 0.05, d, 49.1, 0.08 + y, Z - 2.9, '#8b867c'));
    for (let x = 45.6; x < 53; x += 0.9) p.box(0.42, 0.012, 0.8, x, 0.182, Z - 2.9, '#c9c4b4', { rot: [0, 0.5, 0] });
    // Cracks filled with tar
    [[[45, -226], [48.5, -224.2], [53, -223]], [[42, -238], [47, -231], [53, -228]], [[51, -240], [49.6, -250], [50.4, -262]]].forEach((path) => walk(bend(path), 0.8).forEach(({ x, z, dx, dz, l }) => p.box(l + 0.03, 0.008, rand(0.03, 0.07), x + rand(-0.05, 0.05), 0.1, z, '#6f6a62', { rot: [0, -Math.atan2(dz, dx), 0] })));
  }

  // =============================================================================================
  // The gate from outside
  // =============================================================================================
  {
    sign(makeGateBoard(), 8.66, 1.4, 47.75, 5.4, Z - 0.4, '-z', 0.9);
    p.box(8.8, 0.07, 0.08, 47.75, 6.13, Z - 0.41, '#e4eef2');
    // Dark red posts, the cream guard room with its window
    [44.3, 51.2].forEach((x) => p.box(0.79, 2.44, 0.05, x, 1.25, Z - 0.36, '#b12f35'));
    const g = on('z', Z - 0.4, -1);
    g(wall, 53.5, 1.45, 0.02, 3.42, 2.9, 0.06, '#f1ebc4');
    g(plain, 53.0, 1.56, 0.06, 1.2, 1.06, 0.06, '#e6e8e6');
    g(plain, 53.0, 1.56, 0.075, 1.04, 0.9, 0.06, '#2f383c');
    g(plain, 53.27, 1.56, 0.1, 0.5, 0.88, 0.03, '#9fb4bc');
    g(plain, 53.0, 1.02, 0.16, 1.3, 0.06, 0.24, '#d9d6c4');
    sign(makeGuardNotice(), 0.98, 0.76, 53.0, 2.52, Z - 0.47, '-z');
    p.box(4.5, 0.07, 0.6, 53.5, 2.96, Z - 0.75, '#4a3f36');
    p.box(1.9, 0.16, 0.4, 53.6, 0.06, Z - 0.6, '#a59d90');
    p.box(0.3, 0.14, 0.16, 52.2, 0.17, Z - 0.75, '#b9a184');
  }

  // --- Grey wall with its white posts, hedge and striped kerb, turning into the lane ---------------------
  {
    const path = bend([[KERB, Z - 0.7], [KERB, LANE[0], 2.6], [37.4, LANE[0]]]);
    kerb(p, path, 0.42);
    walk(path, 1).forEach(({ x, z, dx, dz, l }) => p.box(l + 0.03, 0.035, 0.22, x, 0.43, z, '#4a4640', { rot: [0, -Math.atan2(dz, dx), 0] }));
    green.hedge(walk(bend([[KERB - 0.72, Z - 1.2], [KERB - 0.72, LANE[0] + 0.72, 2.0], [37.8, LANE[0] + 0.72]]), 0.5), { w: 1.2, h: 1.32, density: 58, ...HEDGE });
    for (let i = 0; i < 9; i += 1) p.ball(0.035, 0.035, 0.035, KERB - rand(0.12, 0.3), rand(0.6, 1.25), rand(-222, -209), '#f0933a', { seg: 5, rings: 4 });
    const WX = KERB - 1.75;
    const TURN = LANE[0] + 1.75;
    const GREY = '#7d8384';
    // Straight run: posts proud of the panels
    const posts = [Z - 0.6, Z - 2.7, Z - 5.7, Z - 8.7, Z - 11.9];
    posts.forEach((z, i) => {
      p.box(0.42, 2.34, 0.42, WX, 1.17, z, '#dfe6de', { foot: 0.85 });
      if (i === 4) for (let k = 0; k < 7; k += 1) p.box(0.012, 0.34, 0.02, WX + 0.215, 0.4 + k * 0.29, z + Math.sin(k * 2) * 0.05, '#5d5a54', { rot: [Math.sin(k * 3) * 0.3, 0, 0] });
      const next = posts[i + 1];
      if (next === undefined) return;
      wall.push([WX - 0.02, 1.1, (z + next) / 2, 0.2, 2.2, z - next, GREY]);
      for (let k = 0; k < 9; k += 1) {
        const l = rand(0.2, 1.2);
        p.box(0.01, l, rand(0.03, 0.14), WX + 0.085, 2.18 - l / 2, rand(next + 0.3, z - 0.3), any(['#747a7b', '#868c8c', '#8c9190', '#777d7e']));
      }
    });
    // Rounded end with the painted arrow, then on beside the lane
    const last = posts[posts.length - 1];
    const R = 1.7;
    // One sheet: straight on from the last post, then round the bend
    const ahead = last - (TURN + R);
    const span = ahead + (R * Math.PI) / 2;
    const bent = new THREE.PlaneGeometry(span, 2.2, 30, 1);
    const at = bent.attributes.position;
    for (let i = 0; i < at.count; i += 1) {
      const d = at.getX(i) + span / 2;
      const a = Math.max(0, d - ahead) / R;
      at.setXYZ(i, WX + 0.1 - R + Math.cos(a) * R, at.getY(i) + 1.1, d < ahead ? last - d : TURN + R - Math.sin(a) * R);
    }
    bent.computeVertexNormals();
    add(bent, bounce(std({ map: track(makeFoodWall()), side: THREE.DoubleSide }), 0.6));
    for (let x = WX - R; x > -61; x -= 3) {
      wall.push([x - 1.5, 1.1, TURN, 3, 2.2, 0.2, GREY]);
      p.box(0.42, 2.34, 0.42, x - 3, 1.17, TURN, '#d3d9d0', { foot: 0.85 });
    }
    // Planting over the wall, the second wall behind it with its pale coping
    for (let z = Z - 1.4; z > -222; z -= 0.8) if (z > -211 || z < -217) green.scrub(WX - 0.9, 1.5, z, 0.6, rand(0.8, 1.15), HEDGE.top);
    for (let x = 40; x > 6; x -= 0.9) green.scrub(x, 1.5, TURN + 0.9, 0.6, rand(0.8, 1.15), HEDGE.top);
    const back = bend([[38.2, -207.6], [38.2, -219.6, 3.2], [-40, -219.6]]);
    walk(back, 1.4).forEach(({ x, z, dx, dz, l }) => {
      const rot = [0, -Math.atan2(dz, dx), 0];
      p.box(l + 0.04, 2.75, 0.2, x, 1.38, z, '#77797a', { rot });
      p.box(l + 0.04, 0.16, 0.28, x, 2.82, z, '#c9c1b2', { rot });
    });
    // Young coconut palms between the walls
    [[41.2, -213.4, 2.5, 5.2, 19], [41.0, -218.4, 2.2, 5.0, 17], [40.8, -209.8, 1.5, 2.8, 12]].forEach(([x, z, h, long, count]) => {
      const crown = add(palmCrown({ count, long, leaf: long * 0.25, pairs: mobile ? 22 : 66, fine: mobile ? 0.03 : 0.016, up: 1.5, spread: 1.2, sag: 0.5 }), translucent(std({ vertexColors: true, side: THREE.DoubleSide }), 0.18));
      crown.position.set(x, h, z);
      p.bar([x, 0, z], [x, h + 0.15, z], 0.36, '#7d6448', { r2: 0.24, seg: 10 });
      for (let i = 0; i < 12; i += 1) p.bar([x + Math.cos(i * 2.4) * 0.16, h - 0.75 + (i % 4) * 0.16, z + Math.sin(i * 2.4) * 0.16], [x + Math.cos(i * 2.4) * 0.5, h - 0.15 + (i % 4) * 0.14, z + Math.sin(i * 2.4) * 0.5], 0.07, any(['#8f6f48', '#a5813c', '#6f553a']), { r2: 0.03, seg: 6 });
    });
    // Old pole with a lamp over the lane
    p.bar([35.6, 0, TURN + 0.5], [35.4, 6.6, TURN + 0.5], 0.11, '#5d5248', { r2: 0.09, seg: 8 });
    p.bar([35.4, 6.3, TURN + 0.5], [36.4, 6.75, TURN - 0.6], 0.03, '#3a3936', { seg: 6 });
    p.box(0.75, 0.09, 0.26, 36.8, 6.78, TURN - 0.95, '#8d8f8c', { rot: [0, 0.85, 0] });
  }

  // =============================================================================================
  // Fenced corner: trees, chain link on a low wall, the little blue gate, the guide board
  // =============================================================================================
  {
    const runs = [[[FENCE, Z - 1.2], [FENCE, -217]], [[FENCE, -217], [55.5, -217.5]], [[56.9, -217.8], [59.4, -218.5]]];
    const link = std({ map: track(makeChainLink()), alphaTest: 0.4, side: THREE.DoubleSide });
    runs.forEach(([a, b], i) => {
      const [l, turn] = [Math.hypot(b[0] - a[0], b[1] - a[1]), -Math.atan2(b[1] - a[1], b[0] - a[0])];
      const [mx, mz] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      p.box(l + 0.2, 0.62, 0.24, mx, 0.31, mz, '#a19888', { rot: [0, turn, 0], foot: 0.82 });
      p.box(l + 0.24, 0.05, 0.3, mx, 0.63, mz, '#b8af9f', { rot: [0, turn, 0] });
      const geo = new THREE.PlaneGeometry(l, 1.75);
      const uv = geo.attributes.uv;
      for (let k = 0; k < 4; k += 1) uv.setXY(k, (uv.getX(k) * l) / 0.16, (uv.getY(k) * 1.75) / 0.16);
      const mesh = add(geo, link, false);
      mesh.position.set(mx, 1.5, mz);
      mesh.rotation.y = turn;
      const n = Math.max(1, Math.round(l / 2.4));
      for (let k = i ? 1 : 0; k <= n; k += 1) p.box(0.17, 2.0, 0.17, a[0] + ((b[0] - a[0]) * k) / n, 1.6, a[1] + ((b[1] - a[1]) * k) / n, k % 3 === 1 && !i ? '#4a3f38' : '#a89a80', { rot: [0, turn, 0] });
    });
    // Blue gate standing open
    p.within(new THREE.Matrix4().makeRotationY(1.25).setPosition(55.6, 0.1, -217.55), () => {
      for (let i = 0; i <= 9; i += 1) p.box(0.022, 2.1, 0.022, i * 0.13, 1.12, 0, BLUE);
      [0.1, 0.62, 1.2, 2.14].forEach((y) => p.box(1.2, 0.05, 0.04, 0.59, y, 0, '#347fb8'));
      [0, 1.18].forEach((x) => p.box(0.05, 2.12, 0.05, x, 1.12, 0, '#347fb8'));
    });
    p.box(0.8, 1.75, 0.5, 57.6, 0.95, -218.5, '#a08a68', { rot: [0, 0.25, 0.04] }); // old cupboard left there
    p.box(0.7, 0.03, 0.42, 57.58, 1.85, -218.5, '#c2b190', { rot: [0, 0.25, 0.04] });
    // Guide board, leaning a little
    p.within(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.03, 0.42, 0.045)).setPosition(54.0, 0.1, -218.0), () => {
      p.box(1.02, 3.1, 0.12, 0, 1.98, 0, '#157f90');
      [-0.42, 0.42].forEach((x) => {
        p.bar([x, -0.1, 0.02], [x, 0.7, 0.02], 0.035, '#9ba0a3', { seg: 7 });
        p.box(0.5, 0.1, 0.34, x, 0.02, 0.02, '#aaa294');
      });
    });
    const guide = sign(makeTotem(), 0.98, 3.0, 0, 0, 0, '-z', 0.9);
    guide.matrixAutoUpdate = false;
    guide.matrix.makeRotationFromEuler(new THREE.Euler(0.03, 0.42, 0.045)).setPosition(54.0, 0.1, -218.0).multiply(new THREE.Matrix4().makeRotationY(Math.PI).setPosition(0, 1.98, -0.066));
    // Sheds and grass inside
    p.box(2.6, 0.5, 2.0, 55.6, 2.35, -211.2, '#a39a8a');
    [[54.5, -210.4], [56.7, -210.4], [54.5, -212], [56.7, -212]].forEach(([x, z]) => p.bar([x, 0, z], [x, 2.2, z], 0.05, '#4a3f38', { seg: 6 }));
    for (let i = 0; i < (mobile ? 50 : 190); i += 1) green.scrub(rand(FENCE + 0.6, 62), 0.06, rand(-216.6, -207.6), 0.55, rand(0.1, 0.24), ['#7f9a3e', '#95a84c', '#a89f5a', '#5f8434']);
    [[56.8, -209.4, 2.05, 1.1, 0], [58.6, -214.6, 1.8, 3.9, 1], [62.5, -211.5, 1.9, 5.0, 2], [68, -213.5, 1.8, 2.2, 0], [74, -210.8, 1.85, 0.7, 1], [58.2, -217.3, 1.6, 4.3, 1]].forEach((t) => green.neem(...t));
    for (let i = 0; i < 26; i += 1) p.box(rand(0.04, 0.12), 0.008, rand(0.04, 0.1), rand(53.4, 57), 0.112, rand(-220.4, -217.9), any(['#8f6a3c', '#a5834c', '#6f5a34']), { rot: [0, rand(0, 3), 0] });
  }

  // =============================================================================================
  // The dining block
  // =============================================================================================
  {
    const D = DINING;
    const f = on('x', D.x1, 1); // towards the yard
    const n = on('z', D.z0, 1); // towards the lane
    const RISE = 3.45;
    // Outer skin: the corner is cut away on the ground floor
    const skin = (z0, z1, y0, y1) => wall.push([D.x1 - NOOK.deep / 2, (y0 + y1) / 2, (z0 + z1) / 2, NOOK.deep, y1 - y0, z0 - z1, OLIVE]);
    skin(D.z0, D.z1, NOOK.h, D.h);
    skin(D.z0, NOOK.z0, 0, NOOK.h);
    skin(NOOK.z1, D.z1, 0, NOOK.h);
    n(wall, (D.x0 + D.x1) / 2, D.h / 2, 0.04, D.x1 - D.x0, D.h, 0.1, SAGE);
    f(wall, (D.z0 + D.z1) / 2, D.h - 0.12, 0.05, D.z0 - D.z1 + 0.2, 0.26, 0.24, '#b3b4a3');
    n(wall, (D.x0 + D.x1) / 2, D.h - 0.12, 0.1, D.x1 - D.x0 + 0.2, 0.26, 0.24, '#a0a596');
    wall.push([D.x1 - NOOK.deep / 2, D.h + 0.04, (D.z0 + D.z1) / 2, NOOK.deep, 0.1, D.z0 - D.z1, '#aeaca0']);

    const framed = (face, u, v, w, h, { grille = false, open = false } = {}) => {
      face(plain, u, v, 0.09, w + 0.4, h + 0.4, 0.1, FRAME);
      face(plain, u, v, 0.13, w, h, 0.06, open ? '#22282a' : '#8d9a9c');
      face(plain, u - w / 4, v, 0.155, w / 2 - 0.04, h - 0.04, 0.03, open ? '#2a3134' : any(['#c3ccc9', '#a9b8bd', '#d9dcd4']));
      face(plain, u + w / 4, v, 0.165, w / 2 - 0.06, h - 0.06, 0.03, any(['#6f8996', '#57707f', '#8fa6b0', '#3f4d55']));
      face(plain, u, v, 0.18, 0.04, h, 0.03, '#e4e5df');
      if (grille) for (let y = v - h / 2 + 0.1; y < v + h / 2; y += 0.14) face(plain, u, y, 0.19, w, 0.03, 0.02, '#b7a98c');
    };
    const vent = (face, u, v) => {
      face(plain, u, v, 0.08, 0.62, 0.72, 0.04, '#3b3f3c');
      for (let y = -0.28; y < 0.3; y += 0.13) face(plain, u, v + y, 0.11, 0.6, 0.05, 0.03, '#7a7466');
    };
    const drop = (face, u, y0, y1, r, ink = PIPE) => {
      const at = (y) => (face === f ? [D.x1 + 0.14, y, u] : [u, y, D.z0 + 0.18]);
      p.bar(at(y0), at(y1), r, ink, { seg: 7 });
    };
    // Rain marks and floor lines
    [[f, D.z1, D.z0, ['#d3d0b6', '#bdbb9f', '#cfc9a6']], [n, D.x0, D.x1, ['#a8b4a7', '#8f9d90', '#a3ae9f']]].forEach(([face, a, b, inks]) => {
      for (let i = 0; i < (mobile ? 40 : 120); i += 1) {
        const l = rand(0.5, 4.2);
        const v = Math.random() < 0.6 ? D.h - 0.3 - l / 2 : rand(4.5, D.h - 1);
        face(plain, rand(a + 0.4, b - 0.4), v, 0.095, rand(0.04, 0.3), l, 0.006, any(inks));
      }
      for (let s = 1; s < 5; s += 1) face(plain, (a + b) / 2, 1.35 + s * RISE, 0.092, b - a, 0.02, 0.008, face === f ? '#adab92' : '#8f978a');
    });

    // Towards the yard: two rows of windows, louvres near the corner, thin white pipes
    [[-241.6, [4.9, 8.4, 11.9, 15.4]], [-246.6, [10.6, 14.1]]].forEach(([z, rows], i) => rows.forEach((y, k) => framed(f, z, y, 1.55, 1.7, { grille: k + i > 1, open: k === 0 && !i })));
    [[-236.9, 12.9], [-236.9, 16.4]].forEach(([z, y]) => vent(f, z, y));
    [[-235.5, 14.4, 18.2], [-236.2, 9.9, 18], [-237.7, 12.1, 17.2]].forEach(([z, a, b]) => drop(f, z, a, b, 0.045, '#e4e0d0'));
    p.bar([D.x1 + 0.14, 10, D.z0 - 0.1], [D.x1 + 0.14, 9.6, -236.9], 0.06, '#dcd8c8', { seg: 7 });
    p.bar([D.x1 + 0.14, 9.6, -236.9], [D.x1 + 0.14, 10.6, -236.9], 0.06, '#dcd8c8', { seg: 7 });
    [-271, -275.5, -281].forEach((z, c) => [4.6, 8.1, 11.6, 15.1].forEach((y) => (c === 1 ? vent(f, z, y + 0.3) : framed(f, z, y, 1.25, 1.55))));
    [-269, -273.4, -278.4].forEach((z) => drop(f, z, 0.2, D.h - 0.6, 0.06, '#d5d2c4'));
    [1.9].forEach((y) => [-271, -281].forEach((z) => framed(f, z, y, 1.25, 1.4)));

    // Under the corner: tiled floor, the glass door of the incubation centre, a window
    {
      const x = D.x1 - NOOK.deep;
      const [mid, long] = [(NOOK.z0 + NOOK.z1) / 2, NOOK.z0 - NOOK.z1];
      const b = on('x', x, 1);
      inner.push([x + 0.05, NOOK.h / 2, mid, 0.12, NOOK.h, long, '#9da493']);
      inner.push([x + NOOK.deep / 2, NOOK.h / 2, NOOK.z0 + 0.02, NOOK.deep, NOOK.h, 0.1, '#949b8b'], [x + NOOK.deep / 2, NOOK.h / 2, NOOK.z1 - 0.02, NOOK.deep, NOOK.h, 0.1, '#949b8b']);
      inner.push([x + NOOK.deep / 2, NOOK.h - 0.02, mid, NOOK.deep, 0.06, long, '#aeb1a4']);
      p.box(NOOK.deep + 0.5, 0.18, long, x + NOOK.deep / 2 + 0.2, 0.09, mid, '#b0a898');
      p.box(NOOK.deep + 0.1, 0.02, long - 0.3, x + NOOK.deep / 2, 0.19, mid, '#c4bcaa');
      const door = -239.6;
      b(plain, door, 1.42, 0.14, 2.9, 2.5, 0.08, '#c3c8ca');
      b(plain, door, 1.42, 0.17, 2.7, 2.3, 0.06, '#5f7f8c');
      [-1.02, -0.34, 0.34, 1.02].forEach((d, i) => {
        b(plain, door + d, 1.36, 0.2, 0.6, 2.1, 0.03, i % 3 ? '#a9c6cf' : '#7d9ea9');
        b(plain, door + d + 0.12, 1.5, 0.22, 0.16, 1.7, 0.01, '#c9dde2');
      });
      [-0.68, 0, 0.68].forEach((d) => b(plain, door + d, 1.42, 0.22, 0.05, 2.3, 0.04, '#d6dadb'));
      [-0.1, 0.1].forEach((d) => p.bar([x + 0.3, 1.05, door + d], [x + 0.3, 1.65, door + d], 0.022, '#e6e9ea', { seg: 7 }));
      b(plain, door, 0.2, 0.7, 1.6, 0.02, 0.9, '#5a3c34'); // mat
      sign(makeGlassName(), 1.5, 0.36, x + 0.26, 2.42, door, '+x', 1.2);
      p.box(0.05, 0.1, 1.5, x + 0.5, NOOK.h - 0.08, door, '#fdf7e6');
      framed((list, u, v, out, ...rest) => b(list, u, v, out + 0.06, ...rest), -243.9, 1.55, 1.7, 1.25);
      p.box(1.5, 0.5, 0.75, D.x1 + 0.3, 0.75, -245.3, '#3f7d58'); // green cart
      [[-0.55, -0.42], [0.55, -0.42], [-0.55, 0.42], [0.55, 0.42]].forEach(([a, c]) => p.ring(0.16, 0.05, D.x1 + 0.3 + a, 0.36, -245.3 + c, '#1b1c1e', { tube: 6, seg: 14 }));
      sign(makeIncubation(), 2.6, 0.57, D.x1 + 0.13, 3.85, -238.2, '+x');
      p.box(0.04, 0.62, 2.66, D.x1 + 0.1, 3.85, -238.2, '#c9ccd4');
    }

    // The stairs up to the dining rooms, in a block of their own
    {
      const A = ANNEX;
      const cx = (D.x1 + A.x) / 2;
      const w = A.x - D.x1;
      const low = 2.95;
      const deep = A.z0 - A.z1;
      wall.push([cx, (low + A.h) / 2, (A.z0 + A.z1) / 2, w, A.h - low, deep, OLIVE], [A.x - 0.1, low / 2, (A.z0 + A.z1) / 2 - 0.7, 0.2, low, deep - 1.4, OLIVE], [cx, A.h + 0.07, (A.z0 + A.z1) / 2, w + 0.24, 0.18, deep + 0.24, '#c1c0b0']);
      const side = on('z', A.z0, 1);
      const front = on('x', A.x, 1);
      side(wall, cx, (low + A.h) / 2, 0.03, w, A.h - low, 0.08, SAGE);
      framed(side, cx - 0.25, 5.6, 2.1, 1.55);
      sign(makeDiningSign(), 1.75, 0.68, A.x - 1.02, 3.5, A.z0 + 0.13, '+z');
      p.box(1.81, 0.74, 0.04, A.x - 1.02, 3.5, A.z0 + 0.1, '#16224a');
      const n0 = 17;
      for (let i = 0; i < n0; i += 1) inner.push([cx, (0.1 + (i + 1) * 0.17) / 2, A.z0 - 1.0 - i * 0.29, w - 0.3, 0.1 + (i + 1) * 0.17, 0.29, i % 2 ? '#8f9284' : '#9a9d8f']);
      p.bar([A.x - 0.35, 1.1, A.z0 - 0.9], [A.x - 0.35, 3.9, A.z0 - 5.6], 0.03, '#5d6a62', { seg: 6 });
      inner.push([cx, 2.4, A.z1 + 1, w - 0.3, 4.8, 0.1, '#6d7266'], [D.x1 + 0.08, 1.5, (A.z0 + A.z1) / 2, 0.1, 3, deep, '#8a9080']);
      // Tall framed bay towards the yard, coolers beside it
      front(plain, -251.6, 5.7, 0.05, 3.9, 3.9, 0.1, FRAME);
      front(plain, -251.6, 5.6, 0.09, 3.5, 3.5, 0.06, '#6f776f');
      for (let k = 0; k < 14; k += 1) front(plain, -251.6, 4.0 + k * 0.25, 0.13, 3.4, 0.03, 0.02, '#8b938a');
      [-248.2, -254.9].forEach((z) => cooler(front, z, 5.0));
      p.bar([A.x + 0.1, 7.7, -253.9], [A.x + 0.1, 0.2, -253.9], 0.05, '#3a3d3c', { seg: 6 });
      p.bar([D.x1 + 0.2, 9.9, -251.2], [D.x1 + 0.5, 8.9, -254.6], 0.16, '#d9d6c8', { seg: 9 });
    }

    // Green sheets of the hall, ribbed, under a curved roof
    {
      const [a, b] = HALL;
      const steps = 44;
      const top = (t) => D.h + 1.5 + Math.sin(Math.PI * t) * 1.55;
      for (let i = 0; i < steps; i += 1) {
        const t = (i + 0.5) / steps;
        const z = a + (b - a) * t;
        const h = top(t) - 10.8;
        plain.push([D.x1 + 0.2, 10.8 + h / 2, z, i % 2 ? 0.34 : 0.26, h, (a - b) / steps + 0.004, i % 2 ? '#9dbfa6' : '#84a690']);
      }
      [13.2, 16.1, 18.7].forEach((y) => f(plain, (a + b) / 2, y, 0.385, a - b, 0.03, 0.01, '#5b8a70'));
      for (let i = 0; i < 26; i += 1) f(plain, rand(b + 0.3, a - 0.3), rand(12, 18), 0.38, rand(0.05, 0.16), rand(0.5, 3), 0.008, any(['#a9b76a', '#8fbf9f', '#c2b56c']));
      [[-255.6, 12.1], [-263.6, 11.9]].forEach(([z, y]) => f(plain, z, y, 0.39, 0.7, 1.5, 0.03, '#cfe0e6'));
      const arch = [];
      for (let i = 0; i <= 16; i += 1) arch.push([a + (b - a) * (i / 16), top(i / 16)]);
      p.put(slab([[b, D.h - 0.2], ...arch.reverse(), [a, D.h - 0.2]], DINING.wide - 0.6), '#6f9c84', D.x1 - DINING.wide / 2, 0, 0);
      p.box(0.5, 0.12, a - b + 0.3, D.x1 + 0.25, 10.75, (a + b) / 2, '#c9cbbd');
    }

    // Towards the lane: windows in pairs lower down, louvres and thick pipes between them
    for (let x = D.x1 - 3.7, i = 0; x > D.x0 + 2; x -= i % 2 ? 5.3 : 4.1, i += 1) {
      [1.95, 5.1, 8.55, 12.0, 15.45].forEach((y, s) => {
        if (s < 3 && i % 3 !== 2) [-0.88, 0.88].forEach((d) => framed(n, x + d, y, 1.2, 1.55, { open: Math.random() < 0.25 }));
        else framed(n, x, y, 1.25, 1.55, { open: Math.random() < 0.3 });
        if (s > 2) [-0.45, 0.45].forEach((d) => p.bar([x + d, y - 1.15, D.z0 + 0.1], [x + d + 0.1, y - 1.2, D.z0 + 0.65], 0.025, '#5f4a3a', { seg: 4 }));
        if (i % 2 && s) [2.1, 2.9].forEach((d) => vent(n, x - d, y + 0.35));
      });
      drop(n, x - 2.55, 0.2, D.h - 0.5, i % 2 ? 0.1 : 0.05, i % 3 ? PIPE : '#dcd9cc');
      if (i % 2) {
        drop(n, x - 1.75, 0.2, D.h - 2, 0.05, '#dcd9cc');
        [6.6, 13.4].forEach((y) => p.bar([x - 1.75, y + 0.7, D.z0 + 0.18], [x - 2.55, y, D.z0 + 0.18], 0.06, PIPE, { seg: 6 }));
      } else n(plain, x - 2.2, D.h / 2, 0.1, 0.2, D.h, 0.008, '#a58a4c'); // rust
      if (i === 4) n(plain, x - 2, 13.6, 0.1, 2.6, 5, 0.05, '#c9c7b8');
      if (i % 4 === 3) cooler(n, x + 1.9, 5.0);
    }
    // Steel left standing along the roof
    const rods = [];
    for (let z = D.z0 - 0.7; z > D.z1; z -= 6.5) if (z > HALL[0] + 1 || z < HALL[1] - 1) rods.push([D.x1 - 0.5, z]);
    for (let x = D.x1 - 6; x > D.x0; x -= 5.2) rods.push([x, D.z0 - 0.5]);
    rods.forEach(([x, z]) => {
      for (let k = 0; k < (mobile ? 3 : 7); k += 1) {
        const [a, b] = [x + rand(-0.3, 0.3), z + rand(-0.3, 0.3)];
        p.bar([a, D.h, b], [a + rand(-0.08, 0.08), D.h + rand(1.2, 2.6), b + rand(-0.08, 0.08)], 0.016, '#6f625a', { seg: 3 });
      }
    });
    // Shrubs along its foot, the low flat building past its end
    [[34.6, -258.2, 2.6], [34.9, -262.4, 2.2], [34.5, -266, 2.4]].forEach(([x, z, s]) => green.sapling(x, z, s * 0.75));
    green.sapling(34.0, -233.9, 0.95);
    wall.push([30, 2, -293.5, 9, 4, 9, '#cfcab9'], [30, 4.1, -293.5, 9.8, 0.22, 9.8, '#e4dfd0']);
    on('x', 34.5, 1)(plain, -293.5, 1.4, 0.03, 3, 2.6, 0.06, '#5f6a68');
  }

  // =============================================================================================
  // The cream block, and the white one after it
  // =============================================================================================
  {
    const C = CREAM;
    const f = on('x', C.x0, -1);
    const e = on('z', C.z0, 1);
    const INK = '#f3e9c8';
    f(wall, (C.z0 + C.z1) / 2, C.h / 2, 0.04, C.z0 - C.z1, C.h, 0.1, INK);
    e(wall, (C.x0 + C.x1) / 2, C.h / 2, 0.04, C.x1 - C.x0, C.h, 0.1, '#e4d9b8');
    f(wall, (C.z0 + C.z1) / 2, C.h - 0.1, 0.08, C.z0 - C.z1 + 0.2, 0.22, 0.2, '#f1e8cc');
    // Bare cement at the foot of the corner
    f(plain, C.z0 - 1.9, 2.4, 0.1, 3.8, 4.8, 0.02, '#a7a49b');
    e(plain, C.x0 + 2, 2.4, 0.1, 4.2, 4.8, 0.02, '#9d9a92');
    for (let i = 0; i < 40; i += 1) f(plain, rand(C.z1 + 0.5, C.z0 - 0.5), rand(0.2, 2.1), 0.115, rand(0.15, 1.1), rand(0.1, 0.6), 0.01, any(['#c9c6bd', '#dcd6c2', '#b7b1a2', '#f0e9d2']));
    for (let i = 0; i < (mobile ? 30 : 90); i += 1) {
      const l = rand(0.4, 2.6);
      f(plain, rand(C.z1 + 0.4, C.z0 - 0.4), rand(3, C.h - 1.6), 0.095, rand(0.05, 0.4), l, 0.006, any(['#dccfa6', '#f0e6c6', '#cfc39c']));
    }
    const LIGHTS = '#8a9698';
    const cols = [];
    for (let z = C.z0 - 6.4; z > C.z1 + 2; z -= 5.7) cols.push(z);
    cols.forEach((z, i) => {
      for (let s = 0; s < 5; s += 1) {
        const y = 1.65 + s * 3.45;
        if (s < 3) {
          // Louvred window, a ledge, a strip of small lights over it
          f(plain, z, y, 0.09, 2.5, 1.72, 0.05, '#cfc5a4');
          for (let k = 0; k < 4; k += 1) f(plain, z - 0.92 + k * 0.613, y, 0.115, 0.56, 1.62, 0.04, k === 0 && i % 2 ? '#a5653a' : any(['#5f6462', '#4d5250', '#737a78']));
          for (let v = -0.7; v < 0.75; v += 0.17) f(plain, z, y + v, 0.145, 2.4, 0.02, 0.02, '#a8aba3');
          f(wall, z, y + 1.06, 0.34, 3.1, 0.12, 0.7, '#d8caa2');
          f(plain, z, y + 0.985, 0.34, 3.1, 0.03, 0.7, '#9c9078');
          f(plain, z, y + 1.46, 0.09, 2.3, 0.56, 0.05, '#e4dcc4');
          for (let k = 0; k < 4; k += 1) f(plain, z - 0.84 + k * 0.56, y + 1.46, 0.12, 0.5, 0.46, 0.04, any(['#3f4644', '#565d5b', LIGHTS]));
        } else {
          win(f, z, y + 0.1, 2.0, 1.75);
          f(wall, z, y + 1.22, 0.24, 2.7, 0.1, 0.5, '#e2d5ac');
          [-0.5, 0.5].forEach((d) => f(plain, z + d, y - 0.3, 0.125, 0.9, 0.9, 0.02, any(['#5b6d92', '#4a5b80', '#8a93a8'])));
        }
        if ((i * 3 + s) % 5 === 1) cooler(f, z + 0.9, y - 1.25);
        if (s > 2 && i % 2) {
          f(plain, z - 2.7, y + 0.9, 0.09, 0.7, 0.6, 0.04, '#55544c');
          for (let v = -0.2; v < 0.25; v += 0.13) f(plain, z - 2.7, y + 0.9 + v, 0.12, 0.66, 0.05, 0.03, '#a59c80');
        }
      }
      // Waste pipes
      p.bar([C.x0 - 0.2, 0.2, z - 2.9], [C.x0 - 0.2, C.h - 0.4, z - 2.9], 0.075, '#efe6ca', { seg: 8 });
      if (i % 2 === 0) {
        p.bar([C.x0 - 0.2, 0.2, z - 3.4], [C.x0 - 0.2, 13, z - 3.4], 0.05, '#dcd2b2', { seg: 7 });
        [6.8, 10.2, 13].forEach((y) => p.bar([C.x0 - 0.2, y, z - 3.4], [C.x0 - 0.2, y - 0.5, z - 2.9], 0.05, '#e6dcbc', { seg: 6 }));
      }
    });
    // Near end: pipes by the corner, as seen past the trees
    [[-221.6, 0.09], [-222.3, 0.05], [-223.0, 0.07], [-224.2, 0.05]].forEach(([z, r]) => p.bar([C.x0 - 0.2, 0.2, z], [C.x0 - 0.2, C.h - 0.3, z], r, '#e6dfcc', { seg: 8 }));
    [63, 68, 72.5].forEach((x) => [5.2, 8.6, 12.1, 15.5].forEach((y) => win(e, x, y, 1.6, 1.4, { shade: '#ded2ae' })));

    // White block: blue strips, windows, bamboo standing before it
    const W0 = WHITE;
    const w = on('x', W0.x0, -1);
    w(wall, (W0.z0 + W0.z1) / 2, W0.h / 2, 0.04, W0.z0 - W0.z1, W0.h, 0.1, '#eef0f1');
    on('z', W0.z0, 1)(wall, (W0.x0 + W0.x1) / 2, W0.h / 2, 0.04, W0.x1 - W0.x0, W0.h, 0.1, '#e4e6e8');
    for (let z = W0.z0 - 3; z > W0.z1 + 1.5; z -= 4.4) for (let s = 0; s < 5; s += 1) win(w, z, 1.7 + s * 3.45, 1.7, 1.5, { shade: '#f4f5f4' });
    [4.0, 7.45, 10.9, 14.35].forEach((y) => w(plain, (W0.z0 + W0.z1) / 2, y, 0.1, W0.z0 - W0.z1, 0.3, 0.02, '#6f9acb'));
  }

  // --- Bamboo scaffolding: along the white block, and on the back of the block behind Mechanical -----------
  {
    const BAMBOO = ['#b98a4a', '#a87a40', '#c79a58', '#94693a'];
    const stick = (a, b, r = 0.055) => p.bar(a, b, r, any(BAMBOO), { r2: r * 0.8, seg: 5 });
    // at(u, y, out) gives the place of a point of the frame
    const scaffold = (at, u0, u1, h, step = 2.4) => {
      for (let u = u0; u <= u1; u += step) {
        for (let y = 0; y < h; y += 4.8) stick(at(u + rand(-0.06, 0.06), y, 1.05), at(u + rand(-0.12, 0.12), Math.min(h + 0.7, y + 5.2), 1.05 + rand(-0.06, 0.06)));
        for (let y = 1.7; y < h; y += 1.75) {
          stick(at(u - 0.12, y + 0.05, 1.25), at(u + 0.12, y + 0.12, 0.1), 0.042);
          p.ball(0.085, 0.075, 0.085, ...at(u, y + 0.03, 1.05), '#c9702c', { seg: 6, rings: 4 });
        }
      }
      for (let y = 1.7; y < h; y += 1.75) for (let u = u0; u < u1 - 1; u += step * 2) stick(at(u - 0.3, y + rand(-0.05, 0.05), 1.12), at(Math.min(u1, u + step * 2) + 0.35, y + rand(-0.08, 0.08), 1.12), 0.045);
    };
    scaffold((u, y, out) => [WHITE.x0 - out, y, u], WHITE.z1 + 0.6, WHITE.z0 - 0.6, 12.6, mobile ? 4 : 2.6);

    const R = REAR;
    const f = on('z', R.z1, -1);
    f(wall, (R.x0 + R.x1) / 2, R.h / 2, 0.04, R.x1 - R.x0, R.h, 0.1, '#eef1f5');
    f(wall, (R.x0 + R.x1) / 2, R.h - 0.1, 0.1, R.x1 - R.x0 + 0.1, 0.24, 0.24, '#fbfbf8');
    for (let x = R.x1 - 2.3, i = 0; x > R.x0 + 1.5; x -= 3.35, i += 1) {
      for (let s = 0; s < 5; s += 1) {
        const y = 2.0 + s * 3.25;
        win(f, x, y, 1.6, 1.6, { shade: '#f8f8f4' });
        f(plain, x, y + 0.4, 0.105, 1.6, 0.06, 0.04, '#f1eee2');
        [-0.4, 0.4].forEach((d) => f(plain, x + d, y - 0.2, 0.098, 0.68, 1.0, 0.02, any(['#6f5a6c', '#7d6878', '#8b7a82', '#5d6a72'])));
        for (let v = -0.7; v < 0.75; v += 0.2) f(plain, x, y + v, 0.12, 1.55, 0.018, 0.02, '#8f8c88');
        if (i === 1 && s === 4) cooler(f, x + 0.1, y - 1.15);
      }
    }
    scaffold((u, y, out) => [u, y, R.z1 - out], R.x0 + 12, R.x1 - 0.2, R.h, mobile ? 4.2 : 2.35);
    // Pipes down its side by the gate
    [[R.z1 + 1.6, 0.08], [R.z1 + 2.4, 0.05]].forEach(([z, r]) => p.bar([R.x1 + 0.22, 0.2, z], [R.x1 + 0.22, R.h - 1, z], r, '#5d6266', { seg: 7 }));
  }

  // --- Heap of sand, bamboo poles and planks beside the cream block -----------------------------------------------
  {
    const heap = (x, z, r, h, squash = 1) => {
      const geo = new THREE.SphereGeometry(1, 26, 9, 0, Math.PI * 2, 0, Math.PI / 2);
      const at = geo.attributes.position;
      for (let i = 0; i < at.count; i += 1) {
        const [a, b, y] = [at.getX(i), at.getZ(i), at.getY(i)];
        const d = Math.hypot(a, b);
        const bump = 1 + Math.sin(a * 7 + x) * 0.05 + Math.cos(b * 6 + z) * 0.06;
        at.setXYZ(i, a * r * bump, Math.max(0, (y > 0.02 ? (1 - d) ** 1.15 : 0) * h * bump), b * r * squash * bump);
      }
      const uv = geo.attributes.uv;
      for (let i = 0; i < at.count; i += 1) uv.setXY(i, (at.getX(i) + x) / 5.7, (at.getZ(i) + z) / 5.7);
      geo.computeVertexNormals();
      const mesh = add(geo, sand);
      mesh.position.set(x, 0.08, z);
    };
    heap(57.0, -222.8, 3.1, 1.75, 1.05);
    heap(56.2, -226.2, 2.5, 1.0, 1.1);
    for (let i = 0; i < (mobile ? 40 : 130); i += 1) {
      const s = rand(0.02, 0.06);
      p.ball(s, s * 0.6, s, rand(53.4, 59), 0.12, rand(-231, -219), any(['#b99a72', '#a58a68', '#8f7a60', '#d2b78e']), { seg: 5, rings: 3 });
    }
    for (let i = 0; i < (mobile ? 40 : 95); i += 1) {
      const y = 0.14 + Math.floor(i / 16) * 0.13;
      const z = -231.6 - (i % 16) * 0.13 - Math.floor(i / 16) * 0.06;
      const turn = rand(-0.12, 0.12);
      p.bar([54.9 + rand(-0.4, 0.4), y, z - turn], [59 + rand(-0.4, 0.2), y + rand(0, 0.08), z + turn], 0.055, any(['#6d4a34', '#5d3f2e', '#7d5a3e', '#84694a']), { r2: 0.04, seg: 5 });
    }
    [[0, '#b9a582'], [0.35, '#8f8064'], [0.8, '#c4b290']].forEach(([d, ink]) => p.bar([54.4, 0.2, -230.2 - d], [59, 0.95, -231.2 - d], 0.06, ink, { seg: 5 }));
    p.box(1.4, 0.05, 0.9, 58.2, 0.5, -219.7, '#8fb3bd', { rot: [0.5, 0.3, 0.2] });
    p.box(1.7, 0.08, 0.6, 56.2, 0.45, -219.3, '#c9c3b6', { rot: [0.2, 0.7, 0.35] });
  }

  // =============================================================================================
  // Buses, bikes, cars and the auto
  // =============================================================================================
  {
    const buses = [[], []]; // [x, z, turn], the older kind and the new one
    // Backs to us beside the stairs, one line down the middle, more farther on
    buses[0].push([40.9, -246.2, Math.PI], [47.9, -247.4, Math.PI], [47.7, -271.4, Math.PI], [41.2, -282, Math.PI + 0.03]);
    buses[1].push([44.4, -244.9, Math.PI], [47.8, -259.4, Math.PI], [37.6, -281, Math.PI]);
    // Coming out of the lane
    buses[1].push([34.4, -230.1, Math.PI / 2 - 0.1]);
    buses.forEach((list, k) => {
      const [body, panes] = [collector(), collector()];
      buildBus(body, panes, k === 1);
      const [m, c] = [new THREE.Matrix4(), new THREE.Color()];
      [[body.merge(), std({ vertexColors: true })], [panes.merge(), bounce(std({ vertexColors: true }), 0.4)]].forEach(([geo, mat], part) => {
        const inst = new THREE.InstancedMesh(track(geo), mat, list.length);
        list.forEach(([x, z, turn], i) => {
          inst.setMatrixAt(i, m.makeRotationY(turn).setPosition(x, 0.09, z));
          inst.setColorAt(i, c.setScalar(part ? 1 : rand(0.92, 1.05)));
        });
        inst.castShadow = !part;
        inst.receiveShadow = true;
        group.add(inst);
      });
    });
    const back = new THREE.InstancedMesh(track(new THREE.PlaneGeometry(2.0, 0.6)), bounce(std({ map: track(makeBusBack()) }), 0.5), buses[0].length + buses[1].length);
    const [m, off] = [new THREE.Matrix4(), new THREE.Matrix4().makeRotationY(Math.PI).setPosition(0, 1.32, -4.935)];
    [...buses[0], ...buses[1]].forEach(([x, z, turn], i) => back.setMatrixAt(i, m.makeRotationY(turn).setPosition(x, 0.09, z).multiply(off)));
    group.add(back);

    const spots = [[], [[52.7, -214.4, 2.95], [DINING.x1 - 1.6, -244.0, 2.2]]];
    // The near row side on, then two rows deep under the tree and past it
    [[52.9, -231.4, 1.75], [54.2, -233.1, 1.5], [55.6, -234.4, 1.35], [53.4, -235.6, 1.62]].forEach((s) => spots[0].push(s));
    for (let z = -237.4; z > -258; z -= rand(0.8, 1.05)) spots[Math.random() < 0.75 ? 0 : 1].push([53.0 + rand(-0.2, 0.25), z, 1.5 + rand(-0.18, 0.18)]);
    for (let z = -266; z > -290; z -= rand(0.85, 1.4)) spots[Math.random() < 0.7 ? 0 : 1].push([57.2 + rand(-0.2, 0.2), z, 1.45 + rand(-0.15, 0.15)]);
    [makeBike(), makeScooter()].forEach((geo, k) => {
      const inst = new THREE.InstancedMesh(track(geo), std({ vertexColors: true }), spots[k].length);
      const [e, c] = [new THREE.Euler(), new THREE.Color()];
      const inks = k ? ['#77736e', '#8d9398', '#b03038', '#5a6f98'] : ['#d8d22c', '#6a7078', '#a52a2e', '#7fa8cc', '#7c828a', '#8c9298', '#5c6168', '#9aa0a6'];
      spots[k].forEach(([x, z, turn], i) => {
        inst.setMatrixAt(i, m.makeRotationFromEuler(e.set(0, turn, 0.1, 'YXZ')).setPosition(x, 0.1, z));
        inst.setColorAt(i, c.set(i < inks.length ? inks[i] : any(inks)));
      });
      inst.castShadow = true;
      group.add(inst);
    });

    const glass = collector();
    const park = (x, z, turn, fn) => {
      const at = new THREE.Matrix4().makeRotationY(turn).setPosition(x, 0.1, z);
      p.within(at, () => glass.within(at, fn));
    };
    park(56.6, -238.2, 0.25, () => buildAuto(p));
    [['#d5d8d8', -243.6], ['#e9eae8', -247.4], ['#2f4f86', -251.2], [null, -255.0]].forEach(([paint, z]) => park(56.9, z, Math.PI / 2 + rand(-0.05, 0.05), () => (paint ? buildCar(p, glass, paint) : buildHatchback(p, glass))));
    add(glass.merge(), std({ vertexColors: true }), false);
  }

  // =============================================================================================
  // Trees with broad leaves, and the palmyras at the end of the yard
  // =============================================================================================
  {
    const { crown, finish: finishLeaves } = leafCrowns({ std, track, mobile, group, thin: green.thin });
    const BARK = '#6f6054';
    const limb = (a, b, r, r2) => p.bar(a, b, r, BARK, { r2, seg: 9 });
    // The round bright tree over the guide board
    {
      const [x, z] = [55.0, -214.8];
      limb([x, 0, z], [x, 2.6, z], 0.12, 0.09);
      [[0, 4.5, 0, 2.0], [-1.7, 4.1, -1.2, 1.5], [1.6, 4.2, -1.0, 1.6], [-1.4, 4.4, 1.5, 1.5], [1.5, 4.3, 1.3, 1.5], [-0.3, 5.7, -0.4, 1.6], [-2.1, 4.6, 0.2, 1.2], [0.6, 5.3, 1.2, 1.3], [0.3, 3.8, -2.0, 1.2], [1.1, 5.4, -0.9, 1.2]].forEach(([a, y, b, r]) => {
        limb([x, 2.4, z], [x + a * 0.8, y, z + b * 0.8], 0.06, 0.025);
        crown(x + a, y, z + b, r, 0.86, { tints: LIME, light: [1.7, 2.9], size: 0.6, thick: mobile ? 1.4 : 2.3 });
      });
    }
    // The dark drooping one leaning over the bikes, a slighter one past it
    [[57.4, -235.6, 1.12], [57.4, -260.2, 0.66]].forEach(([x, z, s]) => {
      const fork = [x - 1.0 * s, 3.3 * s, z - 0.3];
      limb([x, 0, z], fork, 0.25 * s, 0.17 * s);
      for (let i = 0; i < 30; i += 1) {
        // Boughs all round, longer low down, the outer ones hanging
        const t = i / 29;
        const y = 3.5 + 5.6 * t;
        const reach = (4.5 - 3.4 * t ** 1.3) * rand(0.4, 1.05);
        const turn = i * 2.4;
        const tip = [x + (-1.5 + Math.cos(turn) * reach) * s, y * s, z + Math.sin(turn) * reach * s];
        limb(fork, tip, 0.06 * s, 0.02 * s);
        crown(tip[0], tip[1], tip[2], rand(0.6, 1.1) * s, 1.05, { tints: DARK, light: [1.6, 2.9], size: 0.6, thick: mobile ? 1.3 : 2.0 });
      }
    });
    finishLeaves();
    [[57.6, -228.4, 1.3], [57.8, -250, 1.5], [57.6, -270, 1.7], [57.9, -282, 1.8]].forEach(([x, z, s]) => green.sapling(x, z, s));

    const tall = [[31.4, -301, 9.6], [33.6, -303.4, 11.2], [35.8, -300.6, 8.6], [37.4, -304, 10.4], [29.2, -304.6, 10.8]];
    tall.forEach(([x, z, h]) => p.bar([x, 0, z], [x + 0.2, h, z], 0.26, '#7d7468', { r2: 0.17, seg: 9 }));
    const inst = new THREE.InstancedMesh(track(fanCrown({ count: mobile ? 20 : 34, stalk: [0.95, 1.3], r: 0.95, up: [1.45, -0.95], dead: 0.15, seg: mobile ? 10 : 16, tint: ['#4f7440', '#86a062'] })), std({ vertexColors: true, side: THREE.DoubleSide }), tall.length);
    const [m, q, u] = [new THREE.Matrix4(), new THREE.Quaternion(), new THREE.Vector3(0, 1, 0)];
    tall.forEach(([x, z, h], i) => inst.setMatrixAt(i, m.compose(new THREE.Vector3(x + 0.2, h - 0.1, z), q.setFromAxisAngle(u, i * 1.3), new THREE.Vector3(1.25, 1.25, 1.25))));
    inst.castShadow = true;
    inst.frustumCulled = false;
    group.add(inst);
  }

  finish();
  add(p.merge(), bounce(std({ vertexColors: true, side: THREE.DoubleSide }), 0.6));
  return { group };
}
