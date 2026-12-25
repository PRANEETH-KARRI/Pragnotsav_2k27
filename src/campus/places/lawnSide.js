import * as THREE from 'three';
import { rand } from '../kit/campusKit.js';
import { collector, makeBike, makeScooter } from './mainGate.js';
import { makePavers, carBody } from './entryRoad.js';
import { MID, EDGE, BACK, L } from './groundSide.js';
import { bend, walk, patch, kerb, line } from '../kit/paths.js';

/*
 * The right side of the double road, rebuilt from the photographs: striped kerb,
 * red and cream footpath, copper-red hedge and neem trees, as far as the paved
 * bay at the admin entrance and the planted island under the canopy. The bay and
 * everything west of it are in groundSide.js.
 *
 * Same frame as mainGate.js: real metres, x = 0 the middle of the divider,
 * z = 0 the gate and -z the way in. The admin entrance is at x = MID.
 */
const KERB = 7.67;
const WALL = -(100 - 13.9) / 1.4; // kerb of the footpath below the admin block

const RED_TOP = ['#c9583c', '#d8743f', '#b84a3a', '#cf6a4a', '#9a8a3c'];
const RED_SIDE = ['#5c7a34', '#6f8a3c', '#a8643a', '#8a8a40', '#4d6b2c', '#b06a3e'];
const GREEN = ['#5f8230', '#6f9438', '#4f7029', '#84a040'];
const GOLD = ['#d6cf3a', '#c2c63c', '#e0d850', '#9fb43a'];
const BRONZE = ['#8c4048', '#a5525a', '#6f7a3a', '#7d3a44', '#8a8f45'];

/* A dark family car without any badge, front towards +z. */
export function buildCar(p, glass, paint) {
  const K = '#141517';
  p.put(carBody([[-2.2, 0.42], [-2.26, 0.86], [-2.14, 1.08], [0.9, 1.08], [1.85, 0.98], [2.18, 0.82], [2.24, 0.6], [2.18, 0.4]], 1.66), paint, 0, 0, 0);
  p.put(carBody([[-2.1, 1.06], [-1.82, 1.56], [-1.5, 1.66], [0.0, 1.66], [0.36, 1.56], [1.05, 1.06]], 1.42), paint, 0, 0, 0);
  p.box(1.76, 0.2, 4.2, 0, 0.42, 0, K);
  [-1, 1].forEach((k) => {
    glass.put(carBody([[-1.86, 1.14], [-1.66, 1.5], [-0.7, 1.56], [-0.7, 1.12]], 0.01), '#3c4852', k * 0.775, 0, 0);
    glass.put(carBody([[-0.6, 1.12], [-0.6, 1.56], [0.0, 1.56], [0.28, 1.48], [0.8, 1.12]], 0.01), '#3c4852', k * 0.775, 0, 0);
    p.box(0.16, 0.12, 0.12, k * 1.0, 1.16, 0.62, paint);
    p.box(0.42, 0.09, 0.08, k * 0.6, 0.88, 2.2, '#eef2f3');
    p.bar([k * 0.66, 1.75, -1.5], [k * 0.66, 1.75, 0.1], 0.02, '#8d9296');
    [-1.35, 1.36].forEach((z) => {
      p.ring(0.27, 0.095, k * 0.86, 0.36, z, K, { rot: [0, Math.PI / 2, 0], tube: 8, seg: 22 });
      p.ball(0.035, 0.22, 0.22, k * 0.88, 0.36, z, '#8b8f94', { seg: 12, rings: 8 });
    });
  });
  glass.box(1.36, 0.8, 0.02, 0, 1.36, 0.76, '#3c4852', { rot: [-0.92, 0, 0] });
  glass.box(1.36, 0.54, 0.02, 0, 1.36, -2.06, '#3c4852', { rot: [0.52, 0, 0] });
  p.box(1.56, 0.07, 0.04, 0, 1.0, -2.25, '#a81f1f');
  p.box(1.5, 0.16, 0.05, 0, 0.56, -2.27, '#2a2c30');
  p.box(1.1, 0.2, 0.04, 0, 0.6, 2.27, '#202226');
}

export function buildLawnSide({ std, track, roadMat, green, plaster }) {
  const group = new THREE.Group();
  const add = (geo, mat, cast = true) => {
    const mesh = new THREE.Mesh(track(geo), mat);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  const p = collector();
  const glass = collector();
  const paving = collector();
  const place = (x, y, z, turn = 0) => new THREE.Matrix4().makeRotationY(turn).setPosition(x, y, z);

  // --- Kerb, white line and asphalt of the bay ------------------------------------------
  const corner = bend([[KERB, -40], [KERB, EDGE, 3.6], [20, EDGE]]);
  const lawn = [[KERB, -4.2], ...corner, [L - 3, EDGE]];
  kerb(p, lawn);
  line(p, lawn.slice(1), 0.34);
  line(p, [[6.3, -2.6], [KERB - 0.34, -6], [KERB - 0.34, -40]], 0);
  const asphalt = (points, y) => {
    const mesh = add(patch(points), roadMat, false);
    mesh.position.y = y;
  };
  asphalt([[KERB - 0.1, EDGE - 0.1], ...corner.slice(1, -1)], 0.082);

  // --- Footpath: four tiles wide, ending in trodden earth at the corner ---------------------
  {
    const [w, d] = [1.75, 45.4];
    const geo = new THREE.BoxGeometry(w, 0.16, d);
    const uv = geo.attributes.uv;
    for (let i = 8; i < 12; i += 1) uv.setXY(i, (uv.getX(i) * w) / 1.6, (uv.getY(i) * d) / 1.6);
    paving.put(geo, '#ffffff', KERB + 0.95, 0.14, -4.2 - d / 2);
    add(paving.merge(), std({ map: track(makePavers()), vertexColors: true }), false);
    const earth = add(patch([[KERB, -49.6], [KERB + 1.9, -49.6], [KERB + 3.6, -51.6], [KERB + 5.6, -52.6], [KERB + 5, EDGE], ...corner.slice(1, -1).reverse()]), std({ color: '#b59670', map: plaster }), false);
    earth.position.y = 0.17;
  }

  // --- Hedges -------------------------------------------------------------------------------
  const red = { top: RED_TOP, side: RED_SIDE, core: '#5a4326' };
  const HX = KERB + 3.35;
  green.hedge(walk([[HX, -5.4], [HX, -37.2]], 0.5), red);
  green.hedge(walk(bend([[HX, -38.4], [HX, EDGE + 2.6, 3.4], [HX + 6.6, EDGE + 2.2]]), 0.5), red);
  // Lower green one with golden tips, on along the road to the bay
  const low = { w: 0.9, h: 0.78, top: GOLD, side: GREEN, density: 30 };
  green.hedge(walk(bend([[HX + 7.2, EDGE + 2.2], [L - 1.8, EDGE + 2.2]]), 0.5), low);
  for (let x = HX + 5; x < L - 2.4; x += 2.3) green.bush(x, 0, EDGE + 1.0, 0.44, 0.4, GREEN);

  // --- Neem trees -------------------------------------------------------------------------------
  [
    [KERB + 1.15, -49.4, 1.12, 2.8, 0], [15.2, -48.4, 1.16, 0.4, 2], [19.4, -39.8, 1.12, 0.3, 0], [18.2, -34.4, 1.1, 3.6, 1],
    [17, -29.4, 1.14, 2.9, 2], [18.6, -25.2, 1.18], [17, -20, 1.12], [18.4, -14.6, 1.16], [17, -9.6, 1.06],
  ].forEach((t) => green.neem(t[0], t[1], t[2] * 1.28, ...t.slice(3)));
  // Whitewashed rings to sit on round two of the trunks
  [[19.4, -39.8], [18.2, -34.4]].forEach(([x, z]) => {
    p.lathe([[1.0, 0], [1.02, 0.44], [0.98, 0.47], [0.8, 0.47], [0.78, 0.36], [0, 0.36]], x, 0, z, '#d9d2c4', { seg: 26 });
    p.lathe([[0.78, 0.4], [0, 0.42]], x, 0, z, '#6a5239', { seg: 18 });
  });
  // A young one tied to a stake
  p.bar([15.4, 0, -33.2], [15.45, 3.4, -33.2], 0.028, '#a98d66', { seg: 6 });
  green.sapling(15.6, -33.2, 1.25);

  // --- Planted island under the front of the canopy --------------------------------------------
  {
    const [z0, z1, half] = [-54.8, -51.3, 5.9];
    const edge = bend([[MID - half, z0, 0.6], [MID - half, z1, 1.9], [MID + half, z1, 1.9], [MID + half, z0, 0.6]], true);
    kerb(p, edge, 0.26);
    line(p, [...edge].reverse(), 0.36, 0.5);
    line(p, edge, 0.36, 0.5);
    p.put(patch(edge.slice(0, -1)), '#5b4733', 0, 0.2, 0);
    for (let x = -half + 0.6; x < half - 0.5; x += 0.42) {
      const mid = Math.abs(x) < 1.9;
      [0.5, 1.05].forEach((d, row) => green.scrub(MID + x + rand(-0.1, 0.1), 0.2, z1 - d - (Math.abs(x) > half - 1.4 ? 0.7 : 0), 0.32, mid ? rand(0.5, 0.75) : rand(0.6, 0.9) + row * 0.12, mid ? ['#c9d23a', '#a9c43a', '#d9dc52', '#7fa138'] : BRONZE));
    }
    [[-5.35, 0.52, 0.62], [-3.6, 0.5, 0.58], [3.6, 0.5, 0.58], [5.35, 0.55, 0.62]].forEach(([x, r, h]) => green.bush(MID + x, 0.35, z1 - 1.75, r, h, GREEN));
    // Tiered topiary in the middle
    p.bar([MID, 0.2, z1 - 1.9], [MID, 2.3, z1 - 1.9], 0.05, '#6d5a48', { seg: 7 });
    [[0.45, 0.52, 0.24], [1.0, 0.56, 0.22], [1.55, 0.72, 0.34]].forEach(([y, r, h]) => green.bush(MID, y, z1 - 1.9, r, h, GREEN));
  }

  // --- A white plastic chair left by the hedge -----------------------------------------------------------
  p.within(place(HX - 0.75, 0, -33.6, -Math.PI / 2 + 0.25), () => {
    const C = '#c3cbdc';
    p.box(0.46, 0.04, 0.44, 0, 0.43, 0, C);
    p.box(0.44, 0.46, 0.03, 0, 0.7, -0.22, C, { rot: [-0.16, 0, 0] });
    [-1, 1].forEach((k) => {
      p.box(0.05, 0.03, 0.44, k * 0.25, 0.64, 0, C);
      [-1, 1].forEach((d) => p.bar([k * 0.25, 0, d * 0.23], [k * 0.23, d > 0 ? 0.64 : 0.44, d * 0.19], 0.028, C));
    });
  });

  // --- Cars at the kerbs ---------------------------------------------------
  [[21.4, WALL + 1.55, Math.PI / 2, '#3b4048'], [16.4, EDGE - 1.35, Math.PI / 2, '#4a545e']].forEach(([x, z, turn, paint]) => {
    const at = place(x, 0.09, z, turn);
    p.within(at, () => glass.within(at, () => buildCar(p, glass, paint)));
  });

  add(p.merge(), std({ vertexColors: true, side: THREE.DoubleSide }));
  add(glass.merge(), std({ vertexColors: true }), false);

  // --- Two-wheelers along the bay and below the wall ------------------------------------------------------------
  {
    const m = new THREE.Matrix4();
    const e = new THREE.Euler();
    const c = new THREE.Color();
    const q = Math.PI / 2;
    const bayX = (z) => L + ((z - EDGE) / (BACK - EDGE)) * 4 + 1.25; // along the near side of the bay
    const bikes = [[bayX(-45.6), -45.6, q + 0.35, '#1f2126'], [bayX(-47.4), -47.4, q + 0.2, '#2b2523'], [MID + 12.6, WALL + 0.85, 0.75, '#1f2f63'], [MID + 15.4, WALL + 0.85, 0.6, '#1f4f86']];
    const scooters = [[bayX(-44.2), -44.2, q + 0.5, '#22407c'], [bayX(-49), -49, q + 0.25, '#33363c'], [bayX(-50.6), -50.6, q + 0.3, '#d2c22f']];
    const mat = std({ vertexColors: true });
    [[bikes, makeBike()], [scooters, makeScooter()]].forEach(([list, geo]) => {
      const inst = new THREE.InstancedMesh(track(geo), mat, list.length);
      list.forEach(([x, z, turn, colour], i) => {
        inst.setMatrixAt(i, m.makeRotationFromEuler(e.set(0, turn, 0.12, 'YXZ')).setPosition(x, 0.09, z));
        inst.setColorAt(i, c.set(colour));
      });
      inst.castShadow = true;
      inst.receiveShadow = true;
      group.add(inst);
    });
  }
  return { group };
}
