import * as THREE from 'three';
import { rand, canvasTexture, worldMapped, bounce } from './campusKit.js';
import { collector, makeBike } from './mainGate.js';
import { bend, walk, patch, line, lamp, steps, castle } from './paths.js';
import { wallKit, BRICK, GROOVE } from './wallKit.js';
import { ROAD, sagoPalm } from './adminBack.js';

/*
 * The road down the outer side of the blocks, rebuilt from the photographs: the
 * main panel room across the end of the ECE road, the deep-set side wall of the
 * admin block, the backs of ECE and EEE, the tree row with its bikes
 * and bench. What stands across the road from EEE is in blockSide.js.
 *
 * Real metres, on the same origin as adminBack.js: z = 0 is the back wall of the
 * admin block, -z towards the department blocks, +x away from them.
 */
export const SIDE = { x: 47.7, w: 5.6 }; // middle and width of the road
const NEAR = SIDE.x - SIDE.w / 2; // edge below the blocks
const FAR = SIDE.x + SIDE.w / 2;
const ADMIN = 41.43; // outer walls
const DEPT = 42.86;
const TOP = 20.4; // where it leaves the road in front of the admin block

const W = '#f6eddc'; // sunlit cream-white
const BLUE = '#4a8bcb';
const DEEP = '#2b5a94';
const RED = BRICK;
const GREEN = ['#5f8230', '#6f9438', '#4f7029', '#84a040'];
const LIME = ['#8fbf2c', '#a5cf38', '#7aa92a', '#b7d94a'];
const LILY = ['#4f8a34', '#5f9a3c', '#437a2e', '#7fb044'];
const CORDY = ['#a92f5a', '#6d2440', '#4a2238', '#c23a6a', '#39402c'];

const makePanelSign = () =>
  canvasTexture(768, 264, (g, w, h) => {
    g.fillStyle = '#3f8fd0';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#eef0f4';
    g.fillRect(16, 16, w - 32, h - 32);
    g.fillStyle = '#2b3f8c';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    [['ANITS - MAIN PANEL ROOM', 50, 62], ['11KV/440V (ANITS)', 38, 118], ['S.R. NO: H.T - 369', 36, 164]].forEach(([t, size, y]) => {
      g.font = `700 ${size}px Arial, sans-serif`;
      g.fillText(t, w / 2, y, w - 60);
    });
    g.font = '700 30px Arial, sans-serif';
    g.fillText('EXTENSION NO:', w * 0.72, 212);
  });

/* The results board of EEE by the road; names and companies are left out. */
const makeResults = () =>
  canvasTexture(1024, 576, (g, w, h) => {
    g.fillStyle = '#1f2f6b';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#a5232b';
    g.fillRect(0, 0, w, 112);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const write = (t, x, y, size, ink, wide) => {
      g.font = `800 ${size}px Arial, sans-serif`;
      g.fillStyle = ink;
      g.fillText(t, x, y, wide);
    };
    write('ANIL NEERUKONDA INSTITUTE OF', 400, 36, 40, '#ffffff', 600);
    write('TECHNOLOGY & SCIENCES', 400, 80, 40, '#ffffff', 600);
    [66, 800, 880, 960].forEach((x) => {
      g.fillStyle = '#f4efe0';
      g.beginPath();
      g.arc(x, 56, 34, 0, 6.3);
      g.fill();
      g.strokeStyle = '#8a6a3a';
      g.lineWidth = 5;
      g.stroke();
    });
    write('DEPARTMENT OF', 240, 146, 28, '#dfe6ff', 420);
    write('ELECTRICAL & ELECTRONICS ENGINEERING', 240, 184, 34, '#ffffff', 440);
    write('100%', 240, 300, 150, '#ffd92e', 430);
    write('PLACEMENTS', 240, 408, 62, '#ffffff', 430);
    g.fillStyle = '#e9dc3a';
    g.fillRect(90, 470, 300, 58);
    for (let r = 0; r < 6; r += 1) {
      for (let c = 0; c < 2; c += 1) {
        g.fillStyle = r % 2 ? '#dfe5f2' : '#ffffff';
        g.fillRect(500 + c * 254, 136 + r * 70, 242, 58);
        g.fillStyle = '#7d8bb0';
        g.fillRect(520 + c * 254, 152 + r * 70, 130, 9);
        g.fillRect(520 + c * 254, 170 + r * 70, 90, 9);
        g.fillStyle = '#c23a3a';
        g.fillRect(684 + c * 254, 150 + r * 70, 44, 28);
      }
    }
  });

export function buildSideRoad({ std, track, mobile, plaster, roadMat, green }) {
  const group = new THREE.Group();
  const p = collector();
  const add = (geo, mat, cast = true) => {
    const mesh = new THREE.Mesh(track(geo), mat);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  const { wall, plain, on, win, cooler, finish } = wallKit({ std, track, plaster, group });
  const { lily, hedge, bush, scrub, neem, sapling, cordyline, blade, taro } = green;
  const any = (list) => list[Math.floor(Math.random() * list.length)];
  const cable = (points, r, colour) => p.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((v) => new THREE.Vector3(...v))), points.length * 8, r, 5), colour, 0, 0, 0);
  const roadTop = ROAD.z + ROAD.w / 2;
  const roadFar = ROAD.z - ROAD.w / 2;

  // --- Side of the admin block: windows sunk deep between broad white piers -------------------------------
  {
    const f = on('x', ADMIN, 1);
    const [z0, z1] = [-12.8, 17.1];
    const [mid, long] = [(z0 + z1) / 2, z1 - z0];
    f(wall, mid, 7.5, 0.02, long, 15, 0.06, '#97866c');
    f(wall, mid, 13.45, 0.36, long + 0.1, 4.7, 0.72, W); // tall parapet
    [3.35, 6.9, 10.45].forEach((y) => f(wall, mid, y, 0.33, long, 0.62, 0.66, W));
    f(plain, mid, 13.4, 0.722, long, 0.03, 0.01, '#bdb7aa');
    // Openings: middle and width, all the way up
    const gaps = [];
    for (let z = z0 + 2.55, i = 0; z < z1 - 2; i += 1) {
      const w = i % 3 === 1 ? 1.5 : 1.15;
      gaps.push([z + w / 2, w]);
      z += w + (i % 2 ? 1.75 : 1.2);
    }
    let from = z0 + 0.75;
    [...gaps, [z1 - 0.7, 0]].forEach(([at, w]) => {
      const to = at - w / 2;
      f(wall, (from + to) / 2, 5.6, 0.31, to - from, 11.2, 0.62, W);
      [1.9, 5.3, 8.8].forEach((y) => f(plain, (from + to) / 2, y, 0.622, to - from, 0.03, 0.01, '#c6c0b3'));
      from = at + w / 2;
    });
    gaps.forEach(([at, w], i) =>
      [0, 3.55, 7.1].forEach((y, s) => {
        win(f, at, y + 1.5, w - 0.3, 1.35);
        f(wall, at, y + 2.42, 0.36, w, 0.24, 0.5, W); // a beam across every opening
        f(wall, at, y + 0.4, 0.2, w, 0.8, 0.36, '#d8caae');
        f(plain, at, y + 2.82, 0.08, w, 0.56, 0.04, '#a08d6f');
        if ((i * 3 + s * 5) % 7 < 2) {
          cooler(f, at, y + 1.12 + (s ? 0 : -0.5));
          p.bar([ADMIN + 0.12, y + 1.4, at + 0.3], [ADMIN + 0.12, y + 3, at + 0.34], 0.022, '#2a2c2e', { seg: 5 });
        }
      })
    );
    // The blue corner turns onto the end wall
    const e = on('z', z0, -1);
    e(wall, 41, 6.9, 0.27, 1.5, 13.8, 0.54, BLUE);
    e(wall, 39.8, 6.9, 0.05, 0.9, 13.8, 0.1, DEEP);
    for (let y = 1.4; y < 13.8; y += 1.9) e(plain, 41, y, 0.545, 1.51, 0.035, 0.01, '#235a96');
    [2.6, 6.1, 9.6].forEach((y) => e(wall, 39.8, y, 0.3, 0.9, 0.24, 0.5, W));
    // Blue fins at both corners, a dark slot behind each
    [[z0 - 0.02, 1], [z1 + 0.02, -1]].forEach(([z, way]) => {
      f(wall, z + way * 0.32, 6.9, 0.5, 0.66, 13.8, 1.0, BLUE);
      f(wall, z + way * 1.1, 5.6, 0.12, 0.9, 11.2, 0.2, DEEP);
      [2.6, 6.1, 9.6].forEach((y) => f(wall, z + way * 1.15, y, 0.42, 1.0, 0.24, 0.5, W));
      for (let y = 1.4; y < 13.8; y += 1.9) f(plain, z + way * 0.32, y, 1.005, 0.67, 0.035, 0.01, '#235a96');
    });
    // The cable strung along the first ledge
    const run = [];
    for (let z = z0 + 0.4; z <= z1; z += 2.4) run.push([ADMIN + 0.74, 3.5 + (run.length % 2 ? -0.16 : 0.1), z]);
    cable(run, 0.022, '#d9d6cd');
    cable([[ADMIN + 0.72, 10.4, z1 - 5], [ADMIN + 5, 8.8, z1 - 5.6], [FAR + 1.2, 8.4, z1 - 6]], 0.014, '#26282b');
  }

  // --- The backs of ECE and EEE -------------------------------------------------------------------------------
  const back = (a, b, gate, face = DEPT) => {
    // a: the end nearer the admin block, b: the far end
    const f = on('x', face, 1);
    const mid = (a + b) / 2;
    const long = a - b;
    f(wall, mid, 7.75, 0.05, long, 15.5, 0.14, '#f1e9d8');
    const u = (t) => a - t;
    // Cream end bays with ledges; the plain service bay lies between them
    const [s0, s1] = [9.4, 17.6];
    [[0, s0, 3], [s1, long, 4]].forEach(([t0, t1, n]) => {
      const w = t1 - t0;
      for (let s = 0; s < 4; s += 1) {
        const y0 = 0.7 + s * 3.55;
        const [sill, head] = [y0 + 0.9, y0 + 2.25];
        f(plain, u((t0 + t1) / 2), (sill + head) / 2, 0.126, w, head - sill + 0.2, 0.012, '#f1e6c8');
        f(wall, u((t0 + t1) / 2), sill - 0.3, 0.3, w, s ? 0.75 : 0.2, 0.44, '#efece2');
        f(wall, u((t0 + t1) / 2), head + 0.24, 0.38, w, 0.2, 0.62, '#f7f5ee');
        for (let i = 0; i < n; i += 1) {
          const at = u(t0 + (w * (i + 0.5)) / n);
          [[at, 0]].forEach(([z]) => {
            f(plain, z, (sill + head) / 2, 0.15, 1.96, head - sill + 0.12, 0.08, '#f6f6f2');
            [-1, 1].forEach((k) => {
              f(plain, z + k * 0.47, (sill + head) / 2, 0.18, 0.86, head - sill, 0.06, any(['#3d474c', '#59656a', '#2f383c', '#4a4238']));
              if (Math.random() < 0.4) f(plain, z + k * 0.47 + 0.12, (sill + head) / 2, 0.2, 0.4, head - sill - 0.08, 0.04, '#cbbf9f');
            });
          });
          if (s && Math.random() < 0.3) cooler(f, at + 0.3, sill + 0.3);
          f(wall, u(t0 + (w * (i + 1)) / n) + (i === n - 1 ? 0.2 : 0), y0 + 1.6, 0.16, 0.36, 2.2, 0.2, W);
        }
      }
    });
    // Service bay: louvred windows, drain pipes, a cooler ledge
    const bay = (s0 + s1) / 2;
    f(wall, u(bay), 7.9, 0.16, s1 - s0, 15.8, 0.24, '#f4ecdc');
    f(wall, u(bay), 3.55, 0.5, s1 - s0 - 1.6, 0.16, 0.6, '#e9e4d8');
    [0, 1, 2, 3].forEach((s) =>
      [2.7, 4.3, 5.9].forEach((t) => {
        const y = s * 3.55 + 2.5;
        f(plain, u(s0 + t), y, 0.29, 0.98, s ? 1.1 : 0.66, 0.06, '#f4f4f0');
        f(plain, u(s0 + t), y, 0.32, 0.86, s ? 0.98 : 0.54, 0.04, '#3c4442');
        for (let i = 0; i < (s ? 7 : 4); i += 1) f(plain, u(s0 + t), y - (s ? 0.42 : 0.2) + i * 0.14, 0.345, 0.84, 0.02, 0.03, '#8d9690');
      })
    );
    [1.9, 3.5, 5.1, 6.9].forEach((t, i) => {
      p.bar([face + 0.38, 0.1, u(s0 + t)], [face + 0.38, 15.2, u(s0 + t)], 0.055, '#d6d1c4', { seg: 7 });
      p.bar([face + 0.38, 5 + i * 0.8, u(s0 + t)], [face + 0.38, 5.35 + i * 0.8, u(s0 + t) - 0.8], 0.04, '#d6d1c4', { seg: 6 });
    });
    cooler((list, x, y, out, ...rest) => f(list, x, y, out + 0.24, ...rest), u(s0 + 3.4), 3.95);
    f(wall, u(s1 + 0.35), 8.05, 0.4, 0.8, 16.1, 0.7, W);
    f(wall, u(s0 - 0.1), 8.05, 0.3, 0.42, 16.1, 0.5, W);
    // Blue folding gate into the block
    f(plain, u(s0 + 1.05), 1.5, 0.29, 1.5, 2.9, 0.05, '#1b2233');
    for (let i = 0; i <= 11; i += 1) {
      const z = u(s0 + 0.36 + i * 0.125);
      p.bar([face + 0.36, 0.05, z], [face + 0.36, 2.9, z], 0.014, gate, { seg: 5 });
      for (let y = 0.1; i < 11 && y < 2.8; y += 0.46) {
        p.bar([face + 0.37, y, z], [face + 0.37, y + 0.46, z - 0.125], 0.009, gate, { seg: 4 });
        p.bar([face + 0.37, y + 0.46, z], [face + 0.37, y, z - 0.125], 0.009, gate, { seg: 4 });
      }
    }
    // Red hose box between the windows, and the fire main with its valves
    f(plain, u(6.3), 1.12, 0.32, 1.15, 0.78, 0.3, '#cf2f2b');
    [-1, 1].forEach((k) => [-0.17, 0.17].forEach((y) => f(plain, u(6.3) + k * 0.29, 1.12 + y, 0.475, 0.3, 0.2, 0.02, '#e9b9ae')));
    p.bar([face + 0.55, 1.05, u(s0 + 2.4)], [face + 0.55, 1.05, u(s0 + 4.9)], 0.06, '#b72a2c', { seg: 8 });
    [2.4, 3.1, 4.2, 4.9].forEach((t) => p.put(new THREE.CylinderGeometry(0.12, 0.12, 0.09, 12), '#c8302f', face + 0.55, 1.05, u(s0 + t), { rot: [Math.PI / 2, 0, 0] }));
    [2.6, 4.7].forEach((t) => p.bar([face + 0.55, 0, u(s0 + t)], [face + 0.55, 1.05, u(s0 + t)], 0.035, '#8f8a80', { seg: 6 }));
    // Brick red corners
    [[a, -1], [b, 1]].forEach(([z, way]) => {
      f(wall, z + way * 0.72, 8, 0.24, 1.5, 16, 0.44, RED);
      for (let y = 1.7; y < 16; y += 1.78) f(plain, z + way * 0.72, y, 0.465, 1.52, 0.045, 0.02, GROOVE);
    });
    f(wall, mid, 15.45, 0.24, long - 3, 0.6, 0.5, '#f7f5ee');
  };
  const ECE = [-20.7, -52.9];
  const EEE = [-62.85, -95.05];
  back(...ECE, '#2f62ad');
  back(...EEE, '#2f62ad');

  // --- Road markings, kerbs, beds -----------------------------------------------------------------------------------
  const lay = (points, mat, y) => {
    const mesh = add(patch(points), mat, false);
    mesh.position.y = y;
  };
  const strip = (x0, z0, x1, z1, y, mat) => lay([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], mat, y);
  const soil = bounce(std({ color: '#7a5a3f', map: plaster }), 0.6);
  const sand = worldMapped(std({ map: roadMat.map }));
  sand.color.setRGB(2.5, 1.72, 1.05);
  const paving = worldMapped(std({ map: roadMat.map }));
  paving.color.setRGB(3.6, 2.95, 2.45);
  // Rounded mouth of the ECE road
  const nearTop = bend([[42.4, roadTop + 0.1], [NEAR - 0.1, roadTop + 0.1, 1.9], [NEAR - 0.1, TOP - 1.6]]);
  const nearFar = bend([[43.2, roadFar - 0.1], [NEAR - 0.1, roadFar - 0.1, 1.4], [NEAR - 0.1, -30.8]]);
  strip(NEAR - 2.3, roadTop + 2.4, NEAR + 0.2, roadFar - 1.9, 0.125, roadMat);
  lay([[ADMIN, roadTop + 0.1], ...nearTop, [ADMIN, TOP - 1.6]].reverse(), soil, 0.13);
  lay([[DEPT, -20.4], ...nearFar.slice(1), [NEAR - 0.1, -56], [DEPT, -56]].reverse(), soil, 0.13);
  strip(DEPT, -60.2, NEAR - 0.1, -95, 0.104, soil);
  strip(FAR, TOP - 0.4, FAR + 8.6, -26, 0.085, sand);
  strip(FAR, -26, 60, -56, 0.085, sand);
  steps(p, nearTop);
  steps(p, nearFar);
  steps(p, [[NEAR - 0.1, -34.2], [NEAR - 0.1, -55]]);
  steps(p, [[NEAR - 0.1, -60.8], [NEAR - 0.1, -94.8]]);
  steps(p, [[FAR + 0.1, TOP - 1.2], [FAR + 0.1, -1.4]]);
  castle(p, [[FAR + 0.1, -24.6], [FAR + 0.1, -56]], true);
  // Paved way in to the blue gate
  strip(DEPT + 0.2, -30.9, NEAR, -34.1, 0.137, paving);
  [-30.9, -34.1].forEach((z) => steps(p, [[DEPT + 1, z], [NEAR - 0.2, z]]));
  const edge = (points) => line(p, points, 0);
  edge([[NEAR + 0.25, TOP], [NEAR + 0.25, roadTop + 2.4]]);
  edge([[NEAR + 0.25, roadFar - 1.8], [NEAR + 0.25, -55]]);
  edge([[NEAR + 0.25, -60.6], [NEAR + 0.25, -96]]);
  edge(bend([[FAR - 0.25, TOP], [FAR - 0.25, -5, 3], [FAR + 0.55, -14, 3], [FAR + 0.55, -20, 3], [FAR - 0.25, -26, 3], [FAR - 0.25, -91.4]]));
  const mark = (x, z, w, d, turn = 0) => p.box(w, 0.014, d, x, 0.128, z, '#e4decf', { rot: [0, turn, 0] });
  for (let z = TOP - 2.5; z > -96; z -= 4.4) mark(SIDE.x, z, 0.13, 1.9);
  for (let i = 0; i < 6; i += 1) mark(NEAR + 0.15, roadTop + 1.2 - i * 1.02, 0.3, 0.52); // across the mouth
  p.box(SIDE.w - 0.4, 0.012, 0.5, SIDE.x, 0.105, -8.6, '#a98f6c', { rot: [0, 0.05, 0] }); // patched trench

  // --- Main panel room ----------------------------------------------------------------------------------------------
  {
    const [x0, x1, z0, z1] = [52.35, 58.2, -22.8, -14];
    const [cx, cz] = [(x0 + x1) / 2, (z0 + z1) / 2];
    const f = on('x', x0, -1);
    const V = '#f1efe9';
    wall.push([cx, 3.2, cz, x1 - x0, 6.4, z1 - z0, V]);
    f(plain, cz, 0.16, 0.03, z1 - z0, 0.32, 0.06, '#b9a78f');
    f(plain, cz, 0.42, 0.012, z1 - z0, 0.3, 0.02, '#e2d2b6');
    [5.95, 3.25].forEach((y) => f(plain, cz, y, 0.004, z1 - z0, 0.018, 0.012, '#bfbab0'));
    // Rain marks running down from the roof
    for (let i = 0; i < 26; i += 1) {
      const h = rand(0.2, 1.1);
      f(plain, rand(z0 + 0.2, z1 - 0.2), 6.38 - h / 2, 0.005, rand(0.04, 0.2), h, 0.008, any(['#d3d2cd', '#c4c4c0', '#dcdad4']));
    }
    wall.push([cx, 6.42, cz, x1 - x0 + 0.04, 0.1, z1 - z0 + 0.04, '#cfccc4']);
    // Overhang and balcony at the end, with the stair behind
    const out = z1 + 0.8;
    wall.push([cx, 6.2, out, x1 - x0, 0.42, 1.6, V], [cx, 3.42, out, x1 - x0, 0.16, 1.6, V], [x0 + 0.07, 3.9, out, 0.14, 1.1, 1.6, V], [cx, 3.9, z1 + 1.53, x1 - x0, 1.1, 0.14, V]);
    wall.push([x0 + 0.08, 6.0, out, 0.16, 0.9, 1.6, V]);
    const g = on('z', z1, 1);
    win(g, cx + 0.8, 5.0, 1.1, 1.2);
    f(plain, z1 - 0.01, 3, 0.002, 0.03, 6, 0.01, '#d5d1c7');
    for (let i = 0; i < 9; i += 1) g(plain, x0 + 0.7 + (i % 3) * 0.2, 2.35 + Math.floor(i / 3) * 0.2, 0.02, 0.13, 0.13, 0.05, '#4a443c');
    g(plain, x0 + 1.5, 1.35, 0.04, 0.8, 1.3, 0.04, '#1f2022');
    g(plain, x0 + 1.5, 1.35, 0.065, 0.7, 1.2, 0.02, '#d9dcd9');
    wall.push([cx, 0.1, out + 0.35, x1 - x0, 0.2, 2.3, '#cfc6b6']);
    for (let i = 0; i < 13; i += 1) wall.push([x0 + 2.5 + i * 0.27, 0.13 + (i + 0.5) * 0.25 - 0.06, z1 + 2.15, 0.28, (i + 1) * 0.25, 1.05, '#c9c1b2']);
    p.box(4.6, 0.9, 0.12, x0 + 4.1, 2.35, z1 + 2.74, '#ddd8cc', { rot: [0, 0, 0.745] });
    // The grey door under its slab
    const dz = -15.9;
    f(plain, dz, 1.35, 0.03, 1.16, 2.24, 0.07, '#77807d');
    f(plain, dz, 1.35, 0.065, 0.98, 2.1, 0.03, '#a3aba4');
    [[1.85, 0.94], [0.72, 0.82]].forEach(([y, h]) => f(plain, dz, y, 0.083, 0.78, h, 0.02, '#adb5ae'));
    f(plain, dz - 0.36, 1.3, 0.12, 0.26, 0.04, 0.05, '#5d625f');
    wall.push([x0 - 0.32, 2.72, dz, 0.66, 0.12, 1.9, '#d6d3cb'], [x0 - 0.3, 0.1, dz, 0.6, 0.2, 1.6, '#b9a78f']);
    p.put(new THREE.CylinderGeometry(0.1, 0.1, 0.012, 20), '#f3f1ec', x0 - 0.1, 1.86, dz + 0.02, { rot: [0, 0, Math.PI / 2] });
    p.box(0.01, 0.045, 0.16, x0 - 0.11, 1.86, dz + 0.02, '#c8302f');
    // Name of the room
    const sign = add(new THREE.PlaneGeometry(2.5, 0.86).rotateY(-Math.PI / 2), bounce(std({ map: track(makePanelSign()) }), 0.7), false);
    sign.position.set(x0 - 0.012, 1.72, -20.9);
    // Old black board on two legs by the corner
    const b = -13.6;
    [-0.62, 0.62].forEach((d) => p.box(0.05, 1.25, 0.05, x0 - 0.75, 0.62, b + d, '#2a2624'));
    p.box(0.04, 0.4, 1.3, x0 - 0.77, 1.05, b, '#2b2a27');
    for (let i = 0; i < 16; i += 1) p.box(0.004, rand(0.03, 0.12), rand(0.06, 0.3), x0 - 0.793, 1.05 + rand(-0.13, 0.13), b + rand(-0.48, 0.48), any(['#a5913f', '#8d8a78', '#5f5a48']));
  }

  // --- High tension yard behind it ------------------------------------------------------------------------------------
  {
    const RUST = '#b0894f';
    [[60.4, -11.4], [60.4, -8.6]].forEach(([x, z]) => {
      [-0.14, 0.14].forEach((d) => p.bar([x, 0, z + d], [x, 6.6, z + d], 0.045, RUST, { seg: 5 }));
      for (let y = 0.4; y < 6.4; y += 0.5) p.bar([x, y, z - 0.14], [x, y + 0.5, z + 0.14], 0.016, RUST, { seg: 4 });
    });
    [3.1, 4.4, 6.2].forEach((y) => {
      p.box(0.12, 0.12, 4.2, 60.4, y, -10, RUST);
      [-1.7, -0.55, 0.55, 1.7].forEach((d) => p.lathe([[0.035, 0], [0.1, 0.05], [0.04, 0.09], [0.09, 0.14], [0.035, 0.19], [0.05, 0.28], [0, 0.3]], 60.4, y + 0.06, -10 + d, '#6d3a28', { seg: 8 }));
    });
    [-1.7, -0.55, 0.55].forEach((d) => {
      cable([[60.4, 6.5, -10 + d], [58.8, 6.5, -13 + d * 0.4], [57.6, 6.3, -14.4]], 0.012, '#26282b');
      cable([[60.4, 6.5, -10 + d], [68, 6.0, -4 + d], [76, 7.4, 3 + d]], 0.012, '#26282b');
    });
    for (let z = -12.4; z <= 0.2; z += 0.16) p.bar([58.6, 0.1, z], [58.6, 1.5, z], 0.01, '#4c4a44', { seg: 4 });
    [0.2, 1.45].forEach((y) => p.box(0.04, 0.04, 12.6, 58.6, y, -6.1, '#4c4a44'));
    wall.push([61.4, 0.75, 7, 0.2, 1.5, 27, '#c9c2b4']);
  }

  // --- The small white store, green netting, a bench and a fallen trunk --------------------------------------------------
  {
    const V = '#eeeeea';
    wall.push([58.6, 1.55, 5.4, 4.6, 3.1, 4.4, V], [58.6, 3.14, 5.4, 4.8, 0.12, 4.6, '#c8c6bf']);
    const g = on('z', 3.2, -1);
    const f = on('x', 56.3, -1);
    [[g, 57.6], [f, 5.2]].forEach(([face, at]) => {
      face(plain, at, 1.55, 0.02, 1.05, 1.2, 0.05, '#1f2224');
      [-0.26, 0, 0.26].forEach((d) => face(plain, at + d, 1.55, 0.05, 0.03, 1.16, 0.03, '#4c5458'));
      face(wall, at, 2.24, 0.1, 1.3, 0.08, 0.26, V);
    });
    const net = collector();
    const run = walk([[56.2, 4.4], [52.6, 5.8], [52.5, 15.6]], 0.9);
    run.forEach(({ x, z, dx, dz, l }, i) => {
      net.box(l + 0.02, 1.35 + (i % 3) * 0.06, 0.03, x, 0.78, z + (i % 2) * 0.04, i % 2 ? '#2f8f84' : '#3aa195', { rot: [0, -Math.atan2(dz, dx) + rand(-0.05, 0.05), 0] });
      if (i % 2) p.bar([x, 0, z], [x, 2.1, z], 0.028, '#6d5a44', { seg: 5 });
    });
    add(net.merge(), translucentNet(std));
    [[52.3, 8.4], [52.3, 9.9]].forEach(([x, z]) => p.bar([x, 0, z], [x, 1.9, z], 0.035, '#c8302f', { seg: 6 }));
    [0.5, 1.88].forEach((y) => p.bar([52.3, y, 8.4], [52.3, y, 9.9], 0.03, '#c8302f', { seg: 6 }));
    // Concrete bench
    const [bx, bz] = [53.6, -1.7];
    p.within(new THREE.Matrix4().makeRotationY(-0.5).setPosition(bx, 0, bz), () => {
      [-0.55, 0.55].forEach((d) => p.box(0.34, 0.4, 0.14, 0, 0.2, d, '#8f8272'));
      p.box(0.5, 0.09, 1.75, 0, 0.44, 0, '#aaa294');
      p.box(0.09, 0.5, 1.75, 0.27, 0.7, 0, '#a19a8c', { rot: [0, 0, -0.16] });
    });
    p.bar([54.4, 0.2, -0.6], [57.7, 0.24, -4.4], 0.19, '#5b4636', { r2: 0.14, seg: 9 });
    cable([[51.2, 0.12, 0.2], [52.4, 0.12, -1], [53.4, 0.12, -3.4], [55.6, 0.12, -6], [57.6, 0.12, -8.6]], 0.045, '#33414e');
  }

  // --- Tan store and the things standing round it ------------------------------------------------------------------------------------
  {
    const T = '#d8b98e';
    wall.push([56.4, 1.4, -27.4, 3.6, 2.8, 4.2, T], [56.4, 2.86, -27.4, 3.9, 0.14, 4.5, '#c9b08a'], [54.58, 0.55, -27.4, 0.03, 1.1, 4.2, '#a88f74']);
    const f = on('x', 54.6, -1);
    f(plain, -26.6, 2.2, 0.02, 1.0, 0.42, 0.05, '#7a3f34');
    for (let i = 0; i < 5; i += 1) f(plain, -26.6, 2.05 + i * 0.08, 0.05, 0.96, 0.02, 0.03, '#a8685a');
    f(plain, -26.6, 2.2, 0.055, 0.06, 0.42, 0.04, '#d8b98e');
    // A plain dark bin by the panel room, and a covered pit
    p.lathe([[0.27, 0], [0.33, 0.85], [0.36, 0.86], [0.36, 0.92], [0.3, 1.02], [0, 1.08]], 52.1, 0, -24.2, '#2b3a3d', { seg: 14 });
    p.box(1.5, 0.24, 1.1, 53.2, 0.14, -32, '#a89a86');
    p.box(1.1, 0.07, 0.8, 53.2, 0.29, -32, '#8f8272');
    p.put(new THREE.CylinderGeometry(0.24, 0.24, 1.9, 12), '#4f7f62', 55.4, 0.26, -34.4, { rot: [Math.PI / 2, 0, 0] });
    for (let i = 0; i < 9; i += 1) p.ball(rand(0.28, 0.42), rand(0.12, 0.2), rand(0.2, 0.32), 53.1 + rand(-0.4, 0.5), 0.14 + (i % 3) * 0.13, -35.4 + rand(-0.7, 0.7), any(['#8a8a86', '#a5a49c', '#b0a03e', '#75746e']), { seg: 6, rings: 4, rot: [rand(-0.5, 0.5), rand(0, 3), rand(-0.4, 0.4)] });
  }

  // --- Posts: concrete poles, one of them a leaning strut, lamps ---------------------------------------------------------------
  {
    const C = '#a9a08e';
    p.bar([44.2, 0, -21.9], [44.2, 8.6, -21.9], 0.15, C, { r2: 0.1, seg: 4 });
    p.bar([44.5, 0, -25.2], [44.24, 8.1, -22.1], 0.13, '#97907a', { r2: 0.1, seg: 4 });
    [7.4, 8.2].forEach((y) => p.box(1.5, 0.08, 0.08, 44.2, y, -21.9, '#7c756a'));
    [-49, -72, -90].forEach((z) => {
      p.bar([44.3, 0, z], [44.3, 8.4, z], 0.13, C, { r2: 0.09, seg: 4 });
      [6.9, 7.6].forEach((y) => p.box(1.3, 0.07, 0.07, 44.3, y, z, '#7a5a44'));
    });
    [[-21.9, -49], [-49, -72], [-72, -90]].forEach(([a, b]) => [-0.5, 0.5].forEach((d) => cable([[44.25 + d, 8.2, a], [44.25 + d, 7.3, (a + b) / 2], [44.3 + d, 7.7, b]], 0.012, '#26282b')));
    cable([[44.1, 7.6, -21.8], [43.9, 4, -21.7], [44.25, 1.4, -21.8], [44.05, 0.9, -21.6]], 0.014, '#1f2123');
    [[-30.4, 1], [-44, 1], [-66, 1], [-80, 1]].forEach(([z]) => lamp(p, NEAR - 0.55, z, 1, 0));
    lamp(p, NEAR - 0.6, 16.4, 1, 0);
  }

  // --- Planting along the walls ---------------------------------------------------------------------------------------------------
  const few = mobile ? 2 : 1;
  for (let z = TOP - 2.2; z > roadTop + 0.8; z -= 0.42 * few) {
    [0.45, 0.95, 1.5, 2.1].forEach((d) => lily(NEAR - d + rand(-0.14, 0.14), 0.1, z + rand(-0.15, 0.15), rand(1.05, 1.45), any(LILY)));
  }
  for (let z = roadFar - 1.4; z > -95; z -= 0.45 * few) {
    if ((z < -30.4 && z > -34.6) || (z < -55 && z > -60.8)) continue;
    [0.5, 1.05].forEach((d) => (z > -48 || Math.random() < 0.6 ? lily(NEAR - d + rand(-0.12, 0.12), 0.1, z + rand(-0.15, 0.15), rand(1.05, 1.4), any(LILY)) : scrub(NEAR - d, 0.1, z, 0.3, rand(0.3, 0.5), LIME)));
    if (z > -53 && Math.random() < 0.75) {
      const x = DEPT + rand(0.6, 1.2);
      const roll = Math.random();
      if (roll < 0.45) cordyline(x, 0.1, z, rand(0.9, 1.4), any(CORDY));
      else if (roll < 0.6) taro(x, 0.1, z, rand(0.7, 1));
      else if (roll < 0.8) blade(x, 0.1, z, rand(1.1, 1.5), '#c9d650');
      else scrub(x, 0.1, z, 0.35, rand(0.4, 0.7), ['#d8c93a', '#b9bd3c', '#8ea438', '#5e3a56']);
    }
  }
  // The rounded corner across from the panel room: cordylines over dark ground cover
  for (let i = 0; i < 26 / few; i += 1) cordyline(rand(43, 44.5), 0.1, rand(-21.8, -19), rand(1.1, 1.7), any(CORDY));
  for (let i = 0; i < 9; i += 1) bush(rand(43.4, 44.5), 0.08, rand(-20.6, -18.9), 0.3, 0.2, ['#4a3048', '#2f3a34', '#3b2a3c'], 70);
  [[43.7, -14.1], [43.9, 1.5], [44, 18]].forEach(([x, z], i) => sapling(x, z, i ? 0.9 : 0.8));
  // Clipped shrubs in the open sand by the bench, yellow green along the fence
  [[56, -3.6], [57.4, -6], [57.8, -9.4], [56.8, -11], [55.4, 1.6], [54.4, 2.8]].forEach(([x, z]) => bush(x, 0.05, z, rand(0.55, 0.85), rand(0.45, 0.65), LIME, 55));

  // Feathery shade trees leaning over the road, both sides
  [
    [FAR + 0.75, -3.2, 1.85, 0.3, 0], [FAR + 1.3, 1.9, 1.5, 2.8, 2], [FAR + 0.8, 5.2, 1.75, 4.4, 1], [FAR + 1.1, 9.4, 1.6, 1.3, 0], [FAR + 0.9, 13.2, 1.6, 3.3, 1],
    [FAR + 1, -33.4, 1.75, 1.1, 1], [FAR + 0.9, -38.6, 1.65, 3.9, 0], [FAR + 1.2, -44.8, 1.6, 2.1, 1], [FAR + 1, -51.2, 1.75, 5, 2], [57.2, -24.2, 1.35, 0.8, 1],
    [44.0, -72.6, 1.7, 2.7, 0], [44.1, -80.4, 1.65, 5.4, 1], [43.9, -89.6, 1.7, 1.0, 2],
    [44.0, -19.9, 1.3, 1.4, 2], [44.1, -41.6, 1.6, 0.2, 1], [44.1, -51.4, 1.6, 3.6, 0],
  ].forEach((t) => neem(...t));
  [[43.9, -26.9, 1.7], [43.8, -35.8, 1.75], [44.1, -46.6, 1.9], [44, -62.9, 1.9], [44.1, -69.4, 1.75], [44, -76, 1.95], [44, -84, 1.8]].forEach(([x, z, s], i) => neem(x, z, s, i * 2, 4));

  // The board of EEE on its two posts, facing whoever comes from the path
  {
    const [x, z] = [43.95, -65.6];
    const board = add(new THREE.PlaneGeometry(2.5, 1.4), bounce(std({ map: track(makeResults()) }), 0.75), false);
    board.position.set(x, 2.35, z - 0.05);
    board.rotation.y = Math.PI;
    p.box(2.56, 1.46, 0.07, x, 2.35, z, '#3b3f48');
    [-1.05, 1.05].forEach((d) => p.bar([x + d, 0, z + 0.06], [x + d, 3.05, z + 0.06], 0.04, '#8f949a', { seg: 7 }));
  }

  // Coconut palm by the service bay
  {
    const geo = sagoPalm(mobile, { fronds: 15, long: [2.7, 3.3], leaf: 0.62, base: 0, sag: 0.62, tint: ['#4b7a2c', '#94b850'] });
    const crown = add(geo, std({ vertexColors: true, side: THREE.DoubleSide }));
    crown.position.set(43.9, 3.0, -38.9);
    p.bar([44, 0, -38.8], [43.9, 3.05, -38.9], 0.15, '#7d6c55', { r2: 0.1, seg: 9 });
    for (let y = 0.3; y < 2.9; y += 0.24) p.ring(0.145 - y * 0.014, 0.012, 44 - y * 0.033, y, -38.8 - y * 0.033, '#5e5040', { rot: [Math.PI / 2, 0, 0], tube: 4, seg: 10 });
  }

  // --- Bikes standing at the kerb -----------------------------------------------------------------------------------------------------
  {
    const spots = [[FAR - 0.5, 1.5, -1.1], [FAR - 0.45, 2.5, -1.15], [FAR - 0.5, 3.5, -1], [FAR - 0.45, 7.3, -1.15], [FAR - 0.5, 8.4, -1.1], [FAR - 0.45, 9.5, -1.2], [54.2, -12.9, 0.35], [53.6, -25.6, 0.7], [53.8, -26.8, 0.8], [53.7, -28.1, 0.75]];
    const inst = new THREE.InstancedMesh(track(makeBike()), std({ vertexColors: true }), spots.length);
    const [m, e, c] = [new THREE.Matrix4(), new THREE.Euler(), new THREE.Color()];
    spots.forEach(([x, z, turn], i) => {
      inst.setMatrixAt(i, m.makeRotationFromEuler(e.set(0, turn, 0.12, 'YXZ')).setPosition(x, x > 54 ? 0.2 : 0.09, z));
      inst.setColorAt(i, c.set(['#22252b', '#7e1f22', '#1f2f63', '#2b2523'][i % 4]));
    });
    inst.castShadow = true;
    group.add(inst);
  }

  // Fallen leaflets on the asphalt
  {
    const geo = new THREE.PlaneGeometry(0.085, 0.03).rotateX(-Math.PI / 2);
    const n = mobile ? 300 : 1500;
    const inst = new THREE.InstancedMesh(track(geo), std({ side: THREE.DoubleSide }), n);
    const [m, c] = [new THREE.Matrix4(), new THREE.Color()];
    for (let i = 0; i < n; i += 1) {
      const onEce = i % 4 === 0;
      inst.setMatrixAt(i, m.makeRotationY(rand(0, 6.28)).setPosition(onEce ? rand(14, 45) : rand(NEAR, FAR + 0.8), 0.122, onEce ? rand(roadFar, roadTop) : rand(-50, 18)));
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

const translucentNet = (std) => bounce(std({ vertexColors: true, side: THREE.DoubleSide }), 0.7);
