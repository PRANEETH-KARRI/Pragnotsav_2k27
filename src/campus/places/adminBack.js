import * as THREE from 'three';
import { rand, canvasTexture, worldMapped, bounce, enamel } from '../kit/campusKit.js';
import { collector } from './mainGate.js';
import { bend, walk, patch, line, lamp, steps } from '../kit/paths.js';
import { wallKit, endWall } from '../kit/wallKit.js';

/*
 * The back of the admin block and everything up to CSE and ECE, rebuilt from the
 * photographs: open corridors over the garden door, the two wings, the path
 * between its stepped kerbs, a lawn on either side (the Shiva statue on the ECE
 * side), the road along ECE, and the walls of CSE and ECE that look this way.
 *
 * Real metres. x = 0 is the garden door, z = 0 the back wall, -z towards the
 * department blocks, +x the ECE side.
 */
export const WING = 12.8; // how far the wings run out
export const ROAD = { z: -16.55, w: 3.3 }; // along ECE
const HALF = 26.4; // from the door to the wings
const OUT = 41.4; // outer side of a wing
const SLABS = [3.6, 7.15, 10.7];
const TALL = 14.9; // roof of the wings and of the blocks
const FACE = -20.45; // the walls of CSE and ECE
const PATH = 1.95;

const BLUE = '#5f8fc4';
const RED = '#c4584c';
const PIPE = '#c22a2c';
const SOIL = '#7a5a3f';
const LIME = ['#8fbf2c', '#a5cf38', '#7aa92a', '#b7d94a'];
const GREEN = ['#5f8230', '#6f9438', '#4f7029', '#84a040'];
const CROTON = ['#d8c93a', '#b9bd3c', '#8ea438', '#d08c3c'];
const PURPLE = ['#4a3048', '#5e3a56', '#3b2a3c', '#6d4660'];

function makeGrass() {
  return canvasTexture(512, 512, (g, w, h) => {
    g.fillStyle = '#7c9e42';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i += 1) {
      const [x, y, r] = [Math.random() * w, Math.random() * h, 30 + Math.random() * 60];
      [-w, 0, w].forEach((ox) => [-h, 0, h].forEach((oy) => {
        const v = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
        v.addColorStop(0, i % 3 ? 'rgba(86, 128, 40, 0.3)' : 'rgba(150, 160, 70, 0.26)');
        v.addColorStop(1, 'rgba(90, 130, 40, 0)');
        g.fillStyle = v;
        g.fillRect(x + ox - r, y + oy - r, r * 2, r * 2);
      }));
    }
    const blades = ['#83ad40', '#4f7a25', '#96bb4e', '#5c892c', '#a9b45c', '#3f661e'];
    for (let i = 0; i < 15000; i += 1) {
      g.strokeStyle = blades[Math.floor(Math.random() * blades.length)];
      g.globalAlpha = 0.6;
      g.lineWidth = 1 + Math.random();
      const [x, y] = [Math.random() * w, Math.random() * h];
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + rand(-5, 5), y + rand(-9, 9));
      g.stroke();
    }
    g.globalAlpha = 1;
  }, { repeat: [1 / 3.4, 1 / 3.4] });
}

const makeWords = (w, h, lines, { back = '#f4f5f2', ink = '#23569f', size = 40 } = {}) =>
  canvasTexture(w, h, (g) => {
    g.fillStyle = back;
    g.fillRect(0, 0, w, h);
    g.fillStyle = ink;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `700 ${size}px Arial, sans-serif`;
    lines.forEach((t, i) => g.fillText(t, w / 2, (h / lines.length) * (i + 0.5) + 2, w - 24));
  });

function makePlate(logo) {
  return canvasTexture(192, 192, (g, w, h) => {
    g.fillStyle = '#f7f6f1';
    g.fillRect(0, 0, w, h);
    const s = Math.min(168 / logo.width, 168 / logo.height);
    g.drawImage(logo, (w - logo.width * s) / 2, (h - logo.height * s) / 2, logo.width * s, logo.height * s);
  });
}

/* An old signboard with most of its paint gone. */
function makeWorn() {
  return canvasTexture(256, 128, (g, w, h) => {
    g.fillStyle = '#232322';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i += 1) {
      g.fillStyle = ['rgba(180, 180, 172, 0.35)', 'rgba(120, 84, 60, 0.35)', 'rgba(90, 92, 90, 0.4)'][i % 3];
      const [x, y] = [w * (0.2 + Math.random() * 0.75), h * (0.1 + Math.random() * 0.6)];
      g.fillRect(x, y, 2 + Math.random() * 16, 1 + Math.random() * 7);
    }
  });
}

/* One sago palm: stiff fronds of narrow leaflets out of a short trunk. */
export function sagoPalm(mobile, { fronds: count = 36, long: [short, tall] = [1.15, 1.4], leaf = 0.3, base = 0.5, sag = 0.55, tint = ['#3e6429', '#7ea146'] } = {}) {
  const pos = [];
  const col = [];
  const nor = [];
  const c = new THREE.Color();
  const fronds = mobile ? Math.ceil(count * 0.6) : count;
  const pairs = mobile ? 12 : 24;
  for (let f = 0; f < fronds; f += 1) {
    const turn = f * 2.39996;
    const lift = 1.25 - 1.15 * (f / fronds);
    const long = rand(short, tall);
    const dir = new THREE.Vector3(Math.cos(turn), 0, Math.sin(turn));
    const across = new THREE.Vector3(-dir.z, 0, dir.x);
    const at = (t) => dir.clone().multiplyScalar(long * t * Math.cos(lift * (1 - t * 0.5))).setY(base + long * (Math.sin(lift) * t - sag * t * t));
    for (let i = 2; i <= pairs; i += 1) {
      const t = i / pairs;
      const a = at(t);
      const len = leaf * Math.sin(Math.PI * Math.min(0.96, t * 0.86 + 0.12)) + 0.03;
      [-1, 1].forEach((k) => {
        const tip = a.clone().addScaledVector(across, k * len).addScaledVector(dir, len * 0.4);
        tip.y += 0.035;
        const b = at(Math.min(1, t + 0.028));
        [a, b, tip].forEach((v, n) => {
          pos.push(v.x, v.y, v.z);
          nor.push(dir.x * 0.3, 0.95, dir.z * 0.3);
          c.set(tint[n === 2 ? 1 : 0]).multiplyScalar(0.85 + 0.3 * t).toArray(col, col.length);
        });
      });
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return geo;
}

export function buildAdminBack({ std, track, mobile, logo, plaster, roofMat, roadMat, green, statues }) {
  const group = new THREE.Group();
  const p = collector();
  const add = (geo, mat, cast = true) => {
    const mesh = new THREE.Mesh(track(geo), mat);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  const { wall, plain, inner, on, win, cooler, skin, finish, W } = wallKit({ std, track, plaster, group });

  // --- The back wall: open corridors behind a skin of piers and parapets ----------------------------
  {
    const f = on('z', 0, -1);
    const BAY = 3.1;
    const IN = 1.79; // the wall behind the corridors
    inner.push([0, (4.3 + 10.7) / 2, 3.04, HALF * 2, 6.4, 2.5, '#8f7d66']);
    [-1, 1].forEach((k) => inner.push([k * (HALF + 7.2) / 2, 2.15, 3.04, HALF - 7.2, 4.3, 2.5, '#84735e']));
    // Floors of the corridors, doors and dados along them
    SLABS.forEach((y, i) => {
      if (i < 2) [-1, 1].forEach((k) => inner.push([k * (HALF + 7.2) / 2, y, 0.95, HALF - 7.2, 0.14, 1.7, '#cbbfa8']));
      else inner.push([0, y - 0.02, 2.1, HALF * 2, 0.2, 4.4, '#d9d0bf']);
      if (i === 1) inner.push([0, y + 0.6, IN - 0.02, HALF * 2, 1.1, 0.05, '#6e573f']);
      if (i === 0) [-1, 1].forEach((k) => inner.push([k * (HALF + 7.2) / 2, y + 0.6, IN - 0.02, HALF - 7.2, 1.1, 0.05, '#6e573f']));
    });
    inner.push([0, 4.36, 0.95, 14.5, 0.12, 1.7, '#cbbfa8'], [0, 7.15, 0.95, 14.5, 0.14, 1.7, '#cbbfa8']);
    for (let i = -8; i <= 8; i += 1) [0, 1, 2].forEach((s) => (s || Math.abs(i) > 2) && (i + s) % 2 === 0 && inner.push([i * BAY + 0.4, (s ? SLABS[s - 1] : 0) + 1.25 + (s === 1 && Math.abs(i) < 3 ? 0.75 : 0), IN - 0.05, 1.05, 2.2, 0.06, '#6b4a34']));

    for (let s = 0; s < 3; s += 1) {
      const y0 = s ? SLABS[s - 1] : 0;
      const y1 = SLABS[s];
      const [sill, head] = [y0 + (s ? 1.8 : 1.62), y1 - (s ? 0.36 : 0.56)];
      const mid = (sill + head) / 2;
      if (s) {
        f(wall, 0, (y0 + sill) / 2, -0.1, HALF * 2, sill - y0, 0.2, W);
        f(wall, 0, (head + y1) / 2, -0.1, HALF * 2, y1 - head, 0.2, W);
      } else {
        [-1, 1].forEach((k) => {
          f(wall, k * (HALF + 7.75) / 2, sill / 2, -0.1, HALF - 7.75, sill, 0.2, W);
          f(wall, k * (HALF + 7.75) / 2, (head + y1) / 2, -0.1, HALF - 7.75, y1 - head, 0.2, W);
        });
      }
      for (let i = -8; i <= 8; i += 1) {
        if (!s && Math.abs(i) < 3) continue;
        const x = i * BAY;
        f(wall, x - BAY / 2 + 0.4, mid, -0.1, 0.8, head - sill, 0.2, W);
        f(wall, x + BAY / 2 - 0.18, mid, -0.14, 0.36, head - sill, 0.12, '#ece5d6');
        // A pilaster runs on down over the parapet, and a spout lets the rain out
        f(wall, x - BAY / 2 + 0.55, sill - 0.35, 0.03, 0.5, 0.7, 0.06, W);
        if (s) f(plain, x + 0.5, y0 + 0.42, 0.12, 0.07, 0.07, 0.26, '#e4e1d8');
      }
      // Slab with its painted edge
      f(wall, 0, y1, 0.17, HALF * 2, 0.2, 0.36, '#f4f0e6');
      f(wall, 0, y1 + 0.02, 0.37, HALF * 2, 0.15, 0.05, s === 1 ? RED : BLUE);
    }
    // Ground floor about the door
    const [d, top] = [1.57, 3.07];
    f(wall, 0, (top + 3.6) / 2, -0.1, 15.5, 3.6 - top, 0.2, W);
    [-1, 1].forEach((k) => {
      f(wall, k * (d + 4.43) / 2, top / 2, -0.1, 4.43 - d, top, 0.2, W);
      f(wall, k * 5.57, 0.715, -0.1, 2.28, 1.43, 0.2, W);
      f(wall, k * 7.23, top / 2, -0.1, 1.04, top, 0.2, W);
      f(plain, k * 3.45, 1.95, 0.0, 1.5, 1.55, 0.06, '#b7b3a8');
      f(plain, k * 3.45, 1.95, 0.02, 1.36, 1.4, 0.05, '#a8a499');
      const plate = add(new THREE.PlaneGeometry(0.62, 0.62).rotateY(Math.PI), bounce(std({ map: track(makePlate(logo)) }), 0.9), false);
      plate.position.set(k * 2.1, 2.3, -0.02);
      // Fire main in the corner by the wing
      const x = k * (HALF - 0.35);
      p.bar([x, 0.3, -0.3], [x, 10.2, -0.3], 0.06, PIPE, { seg: 9 });
      [1.2, 4.8, 8.4].forEach((y) => {
        p.bar([x, y, -0.3], [x - k * 0.7, y, -0.3], 0.045, PIPE, { seg: 8 });
        p.box(0.5, 0.6, 0.2, x - k * 0.9, y - 0.2, -0.14, PIPE);
      });
    });
    // Ochre dust on the foot of the wall
    [-1, 1].forEach((k) => [[0.11, 0.22, '#d8b070'], [0.36, 0.3, '#e6cb98'], [0.62, 0.24, '#f0e2c2']].forEach(([y, h, c]) => f(plain, k * (HALF + d) / 2, y, 0.008, HALF - d, h, 0.02, c)));
    // Lamp and camera over the door
    p.bar([0.5, 3.95, 0], [0.5, 4.15, -0.5], 0.02, '#4a4d50', { seg: 6 });
    p.lathe([[0.02, 0.22], [0.1, 0.12], [0.12, 0]], 0.5, 3.95, -0.52, '#5a5e62', { seg: 12 });
    p.bar([1.7, 4.9, -0.05], [6.8, 4.75, -0.05], 0.018, '#8d8f90', { seg: 5 });
    p.bar([1.7, 4.9, 0], [1.7, 4.95, -0.32], 0.05, '#dcdcd8', { seg: 8 });

    // Roof edge in steps, then the raised part over the door
    f(wall, 0, 11.25, -0.12, HALF * 2, 1.1, 0.24, W);
    f(wall, 0, 11.82, -0.1, HALF * 2, 0.07, 0.34, '#d98d80');
    for (let i = -8; i <= 8; i += 2) Math.abs(i) > 2 && f(wall, i * BAY, 12.0, -0.12, BAY, 0.32, 0.24, W);
    const X = 7.9;
    wall.push([0, 12.5, 2.3, X * 2, 3.6, 4.1, W]);
    const up = on('z', 0.25, -1);
    [-5.6, 0, 5.6].forEach((x) => win(up, x, 12.95, 1.6, 1.25));
    [-7.2, -4.0, -2.4, 2.4, 4.0, 7.2].forEach((x) => up(wall, x, 12.6, 0.07, 0.42, 3.4, 0.14, W));
    wall.push([0, 14.35, 2.2, X * 2 + 1.1, 0.2, 4.9, '#f4f0e6'], [0, 14.36, -0.27, X * 2 + 1.12, 0.15, 0.05, RED]);
    const cap = add(new THREE.BoxGeometry(X * 2 + 0.8, 1.6, 4.5), [0, 0, 1, 0, 0, 0].map((r) => (r ? roofMat : skin)));
    cap.position.set(0, 15.2, 2.15);
    [-1, 1].forEach((k) => plain.push([k * (X - 0.5), 15.45, -0.11, 0.26, 0.26, 0.05, '#3c3f42']));
    // Lightning mast
    const mast = [HALF - 14, 12];
    [0, 1, 2].forEach((i) => {
      const a = i * 2.09;
      p.bar([mast[0] + Math.cos(a) * 0.22, 10.7, 1.5 + Math.sin(a) * 0.22], [mast[0], 17.2, 1.5], 0.022, '#77797c', { seg: 5 });
    });
    for (let y = 11.2; y < 16.6; y += 0.55) p.ring(0.22 * (1 - (y - 10.7) / 6.5), 0.013, mast[0], y, 1.5, '#77797c', { rot: [Math.PI / 2, 0, 0], tube: 4, seg: 6 });
    // Worn concrete ramp down from the door
    p.box(3.1, 0.1, 2.3, 0, 0.18, -1.08, '#b9aa98', { rot: [-0.13, 0, 0] });
  }

  // --- The wings ------------------------------------------------------------------------------------------
  [-1, 1].forEach((k) => {
    const body = add(new THREE.BoxGeometry(OUT - HALF, TALL, WING + 4.29), [0, 0, 1, 0, 0, 0].map((r) => (r ? roofMat : skin)));
    body.position.set(k * (HALF + OUT) / 2, TALL / 2, (4.29 - WING) / 2);
    const end = on('z', -WING, -1);
    const side = on('x', k * HALF, -k); // looks across the lawn
    const outer = on('x', k * OUT, k);
    const u = (t) => k * (HALF + t);
    const long = OUT - HALF;
    const cx = (HALF + OUT) / 2;
    // Deep parapet, grooves and the blue edged ledge
    end(wall, k * (cx + 0.1), 13.6, 0.18, long + 0.7, 4.2, 0.36, W);
    side(wall, -WING / 2, 13.6, 0.15, WING + 0.3, 4.2, 0.3, W);
    if (k < 0) outer(wall, -WING / 2, 13.6, 0.15, WING + 0.3, 4.2, 0.3, W);
    for (let y = 4.9; y < 11.4; y += 1.25) {
      end(plain, k * cx, y, 0.004, long, 0.025, 0.012, '#c9c4b8');
      side(plain, -WING / 2, y, 0.004, WING, 0.025, 0.012, '#c9c4b8');
    }
    [[end, k * cx, long + 0.8], [side, -WING / 2, WING]].forEach(([face, at, w]) => {
      face(wall, at, 3.6, 0.28, w, 0.12, 0.56, '#f4f0e6');
      face(wall, at, 3.6, 0.575, w, 0.13, 0.04, BLUE);
      [[0.11, 0.22, '#d8b070'], [0.36, 0.3, '#e6cb98'], [0.62, 0.24, '#f0e2c2']].forEach(([y, h, c]) => face(plain, at, y, 0.008, w - 0.8, h, 0.02, c));
    });
    if (k < 0) end(wall, u(long - 0.45), 5.75, 0.1, 0.6, 11.5, 0.22, BLUE);
    [3.4, 7.4, 11.4].forEach((t) => win(end, u(t), 2.05, 2.1, 1.15));
    if (k < 0) {
      win(end, u(3), 9.2, 1.7, 1.2, { shade: BLUE });
      win(end, u(3.2), 5.9, 1.5, 1.1);
      // Coolers on a yellow bracket
      p.box(3.4, 0.06, 0.62, u(4), 4.62, -WING - 0.34, '#caa23a');
      [2.5, 4, 5.5].forEach((t) => p.bar([u(t), 4.6, -WING - 0.6], [u(t), 4.1, -WING], 0.025, '#caa23a', { seg: 5 }));
      [3, 4.9].forEach((t) => cooler(end, u(t), 4.94));
      const note = add(new THREE.PlaneGeometry(2.3, 0.75).rotateY(Math.PI), std({ map: track(makeWords(512, 168, ['RAGGING IS UNHEALTHY', 'BONDING IS HEALTHY'], { size: 38 })) }), false);
      note.position.set(u(5.4), 3.05, -WING - 0.6);
    } else {
      win(end, u(6.2), 9.4, 2, 1.15, { shade: BLUE });
      win(end, u(1.6), 6.1, 1.3, 1.1);
    }
    [[-3.2, 0], [-8.4, 0], [-3.2, 1], [-8.4, 1], [-3.2, 2], [-8.4, 2]].forEach(([z, s]) => win(side, z, s * 3.55 + 2.1, 1.8, 1.25, { shade: s ? BLUE : null }));
    cooler(side, -5.6, 8.3);
    if (k < 0) [0, 1, 2, 3].forEach((s) => [-2, -5.4, -8.8].forEach((z) => win(outer, z, s * 3.55 + 2.1, 1.7, 1.25, { shade: '#f1ede2' })));
    p.bar([k * (HALF - 0.12), 0.2, -WING + 0.5], [k * (HALF - 0.12), 11.4, -WING + 0.5], 0.05, '#e6e2d8', { seg: 7 });
  });
  // Steel landings hung on the end of the wing, over the road
  {
    const K = '#2c2e31';
    [7.1, 10.4].forEach((y) => {
      const [x0, x1, z0, z1] = [36.2, 40, -WING - 0.1, -WING - 1.45];
      for (let i = 0; i <= 26; i += 1) p.bar([x0 + ((x1 - x0) * i) / 26, y, z0], [x0 + ((x1 - x0) * i) / 26, y, z1], 0.013, K);
      for (let i = 0; i <= 5; i += 1) p.bar([x0, y, z0 + ((z1 - z0) * i) / 5], [x1, y, z0 + ((z1 - z0) * i) / 5], 0.02, K);
      [0.45, 0.9].forEach((up) => [[[x0, z1], [x1, z1]], [[x0, z0], [x0, z1]], [[x1, z0], [x1, z1]]].forEach(([a, b]) => p.bar([a[0], y + up, a[1]], [b[0], y + up, b[1]], 0.02, K)));
      for (let i = 0; i <= 10; i += 1) p.bar([x0 + ((x1 - x0) * i) / 10, y, z1], [x0 + ((x1 - x0) * i) / 10, y + 0.9, z1], 0.012, K);
      [x0 + 0.1, (x0 + x1) / 2, x1 - 0.1].forEach((x) => p.bar([x, y - 1.9, z0], [x, y - 0.03, z1], 0.032, '#7a5a44'));
    });
  }

  // --- CSE and ECE: the walls that look at the garden --------------------------------------------------------
  const kit = { wall, plain, on, win, cooler };
  endWall(kit, p, { k: 1, at: FACE, sign: 1, cool: 0.42 });
  endWall(kit, p, { k: -1, at: FACE, sign: 1, cool: 0.2 });

  // --- Path, road and kerbs ---------------------------------------------------------------------------------
  const roadTop = ROAD.z + ROAD.w / 2; // the garden side
  const roadFar = ROAD.z - ROAD.w / 2;
  const east = bend([[PATH, -1.1], [PATH, roadTop + 0.1, 1.1], [42.6, roadTop + 0.1]]);
  steps(p, east);
  steps(p, [[-PATH, -1.1], [-PATH, FACE + 0.2]]);
  steps(p, bend([[43.4, roadFar - 0.1], [PATH, roadFar - 0.1, 0.9], [PATH, FACE - 0.4]]));
  line(p, [[42.8, roadTop - 0.2], [3.4, roadTop - 0.2]], 0);
  line(p, [[43.6, roadFar + 0.2], [3.2, roadFar + 0.2]], 0);
  // Turf, and the beds dug into it
  const turf = worldMapped(std({ map: track(makeGrass()) }));
  turf.color.setRGB(3.5, 2.6, 1.75);
  turf.userData.stuff = 'soil';
  const soil = bounce(std({ color: SOIL, map: plaster }), 0.6);
  const concrete = worldMapped(std({ map: roadMat.map }));
  concrete.color.setRGB(3.7, 2.95, 2.4);
  const lay = (points, mat, y) => {
    const mesh = add(patch(points), mat, false);
    mesh.position.y = y;
  };
  const strip = (x0, z0, x1, z1, y = 0.1, mat = soil) => lay([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], mat, y);
  strip(-PATH, -2.1, PATH, FACE - 0.6, 0.098, concrete);
  strip(PATH + 0.1, -0.05, HALF, roadTop, 0.075, turf);
  strip(HALF, -WING, 42.8, roadTop, 0.075, turf);
  strip(-HALF, -0.05, -PATH - 0.1, FACE, 0.075, turf);
  strip(-44, -WING, -HALF, FACE, 0.075, turf);
  strip(PATH + 0.1, roadFar - 0.1, 43, FACE);
  strip(PATH + 0.1, -1.3, PATH + 0.8, roadTop);
  strip(PATH + 0.4, roadTop + 0.75, 42.8, roadTop + 0.1, 0.102);
  strip(-PATH - 0.8, -1.3, -PATH - 0.1, -12.2);
  strip(2.6, -0.1, HALF, -1.1);
  strip(-HALF, -0.1, -2.6, -1.0);
  lay([[-PATH - 0.1, -12.2], [-PATH - 0.1, -12.9], [-22, -14.1], [-43, -14.9], [-43, -14.3], [-22, -13.4]], soil, 0.104);
  strip(-43, FACE + 1.9, -PATH - 0.4, FACE, 0.103);

  // --- Planting on the ECE side --------------------------------------------------------------------------------
  const { hedge, bush, scrub, neem, sapling, cordyline, blade, taro, standard } = green;
  hedge(walk([[3.3, -1.75], [HALF - 1, -1.75]], 0.5), { w: 1.15, h: 1.02, top: LIME, side: ['#7fae2e', '#6a9628', '#93bf3a'], density: 40, core: '#4c6a22' });
  hedge(walk(bend([[HALF - 1.2, -3], [HALF - 1.2, -WING + 0.4, 0.8], [HALF - 0.2, -WING - 0.6, 0.6], [OUT, -WING - 0.6]]), 0.5), { w: 0.9, h: 0.95, top: ['#5d8a30', '#6f9b38', '#527c2a'], side: GREEN, density: 34 });
  for (let z = -1.7; z > roadTop + 1; z -= 0.55) scrub(PATH + 0.45, 0.1, z, 0.24, rand(0.25, 0.5), z % 2 > -1 ? CROTON : ['#6f8f36', '#8aa53e', '#a86a4a']);
  for (let x = PATH + 1.4; x < 40; x += 0.8) scrub(x, 0.1, roadTop + 0.45, 0.22, rand(0.2, 0.42), Math.random() < 0.5 ? CROTON : GREEN);
  // The Shiva statue on a low granite block, under slim trees
  {
    const [x, z] = [9.6, -6.6];
    p.box(1.05, 0.34, 1.45, x, 0.2, z, '#1d1e22');
    p.box(1.13, 0.05, 1.53, x, 0.39, z, '#6b4640');
    p.box(1.11, 0.006, 1.51, x, 0.4175, z, '#7d544c');
    // A little steel lantern and a brass bell on the corner
    p.box(0.085, 0.012, 0.085, x - 0.4, 0.427, z + 0.58, '#8b9094');
    p.box(0.078, 0.012, 0.078, x - 0.4, 0.545, z + 0.58, '#8b9094');
    [-1, 1].forEach((a) => [-1, 1].forEach((b) => p.bar([x - 0.4 + a * 0.034, 0.43, z + 0.58 + b * 0.034], [x - 0.4 + a * 0.034, 0.545, z + 0.58 + b * 0.034], 0.005, '#8b9094')));
    p.lathe([[0.058, 0.55], [0.012, 0.6], [0.012, 0.612], [0, 0.615]], x - 0.4, 0, z + 0.58, '#6f7478', { seg: 4 });
    p.lathe([[0.05, 0.42], [0.044, 0.44], [0.03, 0.5], [0.02, 0.525], [0.006, 0.535], [0.006, 0.56], [0, 0.565]], x - 0.42, 0, z + 0.68, '#7c4a30', { seg: 18 });
    statues.stand('shiva', new THREE.Matrix4().makeRotationY(-Math.PI / 2).scale(new THREE.Vector3(1.12, 1.12, 1.12)).setPosition(x + 0.06, 0.42, z), add, enamel(std({ vertexColors: true, side: THREE.DoubleSide }), { shine: 0.7, fill: 1.25, grain: 150 }));
    [[-0.38, 0.35, '#e98a24'], [-0.4, -0.3, '#f2c42c'], [-0.42, 0.05, '#d8413a']].forEach(([dx, dz, c]) => p.ball(0.04, 0.025, 0.04, x + dx, 0.44, z + dz, c, { seg: 7, rings: 5 }));
    [[8.9, -4.5, 1.0], [11.3, -4.9, 1.1], [11.6, -7.9, 1.16], [9.1, -9.1, 1.04], [13.4, -6.3, 1.06]].forEach(([tx, tz, s], i) => neem(tx, tz, s * 0.92, i * 1.3, 4));
  }
  p.bar([15.6, 0, -11.9], [15.6, 0.7, -11.9], 0.05, '#6f5c49', { seg: 7 });
  bush(15.6, 0.35, -11.9, 0.95, 0.82, LIME, 95);
  bush(15.6, 1.05, -11.9, 1.12, 0.62, LIME, 95);
  p.bar([17.6, 0, -3.8], [17.6, 0.8, -3.8], 0.045, '#6f5c49', { seg: 7 });
  bush(17.6, 0.6, -3.8, 0.72, 0.62, ['#c6cf3c', '#aebf38', '#d6d94e'], 95);
  sapling(21, -12.6, 0.8);
  // Lengths of white window frame stacked by the hedge
  for (let i = 0; i < 9; i += 1) p.box(rand(3, 5), 0.05, 0.09, 7 + rand(-0.7, 0.7) + (i > 5 ? 5.5 : 0), 0.12 + Math.floor((i % 6) / 3) * 0.06, -2.75 - (i % 3) * 0.16, i % 2 ? '#f2f3f2' : '#d9dcdc', { rot: [0, rand(-0.05, 0.05), 0] });
  // Bed along ECE
  for (let x = 3.2; x < 42; x += 0.62) {
    const zone = x < 6.5 ? 0 : x < 12.5 ? 1 : x < 17.5 ? 2 : Math.floor(rand(1, 5));
    const z = () => FACE + rand(0.9, 1.75);
    if (zone === 0) bush(x + rand(-0.1, 0.1), 0.1, z() - 0.2, 0.42, 0.34, PURPLE, 60);
    else if (zone === 1) [0, 1].forEach(() => (Math.random() < 0.6 ? taro(x + rand(-0.3, 0.3), 0.1, z(), rand(0.7, 0.95)) : blade(x + rand(-0.3, 0.3), 0.1, z(), rand(1.1, 1.5), '#7fae34')));
    else if (zone === 2) cordyline(x, 0.1, FACE + rand(0.9, 1.4), rand(1.1, 1.5), ['#a92f52', '#c23a5e', '#7e2743'][Math.floor(rand(0, 3))]);
    else if (zone === 3) blade(x, 0.1, z(), rand(1.1, 1.5), '#c5cf4a');
    else scrub(x, 0.1, z(), 0.4, rand(0.4, 0.8), Math.random() < 0.5 ? CROTON : GREEN);
  }
  [[14.4, 0.85], [19.6, 0.95], [27, 0.8], [35, 0.9]].forEach(([x, s]) => sapling(x, FACE + 1.3, s));
  neem(42.5, -13.9, 1.55, 2.2, 0); // the old one leaning over the far end

  // --- Planting on the CSE side ------------------------------------------------------------------------------------
  for (let z = -1.7; z > -12; z -= 0.5) scrub(-PATH - 0.45, 0.1, z, 0.26, rand(0.3, 0.55), Math.random() < 0.6 ? CROTON : ['#6f8f36', '#8aa53e', '#a86a4a']);
  [[-6.2, 0.62], [-11.4, 0.66], [-14.2, 0.55], [-17.6, 0.6], [6.3, 0.52]].forEach(([x, s], i) => neem(x, x > 0 ? -0.75 : -1.15, s, i * 2.1, 3));
  neem(-20.6, -7.2, 0.98, 1.2, 1);
  const palm = add(sagoPalm(mobile), std({ vertexColors: true, side: THREE.DoubleSide }));
  palm.position.set(-15.4, 0, -9.4);
  p.lathe([[0.2, 0], [0.24, 0.3], [0.15, 0.55], [0, 0.6]], -15.4, 0, -9.4, '#5c4a38', { seg: 10 });
  standard(-11.6, -5.2, 1.5, 0.5);
  standard(-17.8, -11.6, 1.6, 0.52);
  // Sprinkler on its tripod, and the hose
  {
    const [x, z] = [-9.2, -7.4];
    [0, 1, 2].forEach((i) => p.bar([x + Math.cos(i * 2.09) * 0.3, 0.02, z + Math.sin(i * 2.09) * 0.3], [x, 0.75, z], 0.014, '#26282a', { seg: 5 }));
    p.bar([x, 0.6, z], [x, 1.1, z], 0.016, '#26282a', { seg: 6 });
    p.bar([x - 0.12, 1.1, z], [x + 0.1, 1.15, z], 0.022, '#8d6d3a', { seg: 6 });
    const hose = (points) => p.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(([a, b]) => new THREE.Vector3(a, 0.085, b))), 50, 0.016, 5), '#3fb8a0', 0, 0, 0);
    hose([[x, z], [-8.2, -8.2], [-7.4, -7.6], [-6.6, -9.2], [-8.6, -10.6], [-12, -10.4], [-14, -11.8], [-20, -12.6], [-25.8, -11.8]]);
    hose([[24, -10.4], [20, -9.2], [16.8, -9.6], [13.6, -10.6], [9, -11.2], [6.4, -9.8], [5.4, -11.2]]);
  }
  // White window frames leaning on the wall
  [0, 1, 2].forEach((i) => {
    const x = -HALF + 2.2 + i * 0.16;
    [[0, 0.75], [1.1, 0.75]].forEach(([d, y]) => p.box(0.05, 1.5, 0.06, x + d, y, -0.5, '#f1f2f1', { rot: [0.3, 0, 0] }));
    [0.05, 1.45].forEach((y) => p.box(1.15, 0.06, 0.05, x + 0.55, y, -0.5 - (0.75 - y) * 0.3, '#f1f2f1'));
  });
  for (let x = -3; x > -42; x -= 0.62) {
    const z = -12.6 - ((-x - 2) / 20) * 0.95 - (x < -22 ? 0 : 0);
    if (x > -22 && Math.random() < 0.7) scrub(x, 0.1, z, 0.2, rand(0.15, 0.35), GREEN);
    const by = FACE + rand(0.5, 1.7);
    const kind = Math.floor((-x + rand(-1, 1)) / 4) % 5;
    if (kind === 0) blade(x, 0.1, by, rand(1.1, 1.5), '#c3d24c');
    else if (kind === 1) bush(x, 0.1, by, 0.45, 0.36, PURPLE, 60);
    else if (kind === 2) scrub(x, 0.1, by, 0.42, rand(0.5, 0.8), CROTON);
    else if (kind === 3) bush(x, 0.1, by, 0.46, 0.38, ['#7d4a36', '#94593c', '#6a5a34'], 60);
    else scrub(x, 0.1, by, 0.4, rand(0.45, 0.7), LIME);
  }
  [[-9.4, 1.0], [-16.6, 0.9], [-25, 1.05], [-33, 0.9]].forEach(([x, s]) => sapling(x, FACE + 1.8, s));
  [[-13.2, -16.6, 0.6], [-21, -17, 0.72], [-28, -16.4, 0.66]].forEach(([x, z, r]) => bush(x, 0.05, z, r, r * 0.7, Math.random() < 0.5 ? LIME : CROTON, 80));
  // The blank board among the spider plants, looking at the path
  {
    const [x, z] = [-5.6, -16.6];
    [-0.62, 0.62].forEach((d) => p.box(0.05, 1.2, 0.05, x, 0.6, z + d, '#2a2624'));
    const face = std({ map: track(makeWorn()) });
    const board = add(new THREE.BoxGeometry(0.03, 0.56, 1.3), face);
    board.position.set(x + 0.02, 0.98, z);
    for (let i = 0; i < 34; i += 1) blade(-PATH - 0.9 - rand(0, 1.1), 0.08, -13.4 - (i / 34) * 6.4, rand(1.0, 1.5), i % 3 ? '#c9d650' : '#9dbb3c');
    for (let i = 0; i < 44; i += 1) green.lily(-PATH - 0.7 - rand(0, 1.2), 0.06, -13 - (i / 44) * 7.2, rand(0.55, 0.8), i % 3 ? '#b7cc3e' : '#94b43a');
    [[-5.3, -16.1], [-5.2, -16.9], [-5.7, -17.3]].forEach(([a, b]) => blade(a, 0.05, b, 1.7, '#4f8436'));
  }

  // --- Direction board, lamp posts and wires --------------------------------------------------------------------
  {
    const [x, z] = [3.6, roadFar - 0.55];
    [-0.75, 0.75].forEach((d) => p.box(0.05, 1.5, 0.05, x + 0.03 + d * 0.7, 0.75, z - 0.03 + d * 0.7, '#2b2d30'));
    const board = add(new THREE.BoxGeometry(1.7, 0.72, 0.04), std({ map: track(makeWords(640, 272, ['LIBRARY, EXAMINATION SECTION,', 'CANTEEN, CIVIL, IT, ENGLISH,', 'CHEMISTRY & GIRLS HOSTEL'], { size: 40 })) }));
    board.position.set(x, 1.2, z);
    board.rotation.y = Math.PI / 4 - Math.PI / 2;
    lamp(p, 12.8, roadFar - 0.5, 0, 1);
    lamp(p, 31, roadFar - 0.5, 0, 1);
    [[[-6, 15.8, 0], [-12, 15.4, FACE]], [[4, 15.8, 0], [18, 15.4, FACE]], [[HALF - 14, 13, 1.5], [10, 15.4, FACE]], [[-20, 12, 0], [-30, 15.4, FACE]]].forEach(([a, b]) => {
      const sag = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 1.1, (a[2] + b[2]) / 2];
      p.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, sag, b].map((v) => new THREE.Vector3(...v))), 18, 0.011, 4), '#26282b', 0, 0, 0);
    });
  }

  // Short blades standing up out of the turf
  {
    const geo = new THREE.BufferGeometry();
    const [pos, nor, col] = [[], [], []];
    for (let i = 0; i < 9; i += 1) {
      const a = i * 2.4;
      const [r, lean, h] = [0.05 + 0.02 * i, rand(0.02, 0.06), rand(0.045, 0.085)];
      const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
      pos.push(x - 0.006, 0, z, x + 0.006, 0, z + 0.004, x + Math.cos(a * 1.7) * lean, h, z + Math.sin(a * 1.7) * lean);
      for (let v = 0; v < 3; v += 1) nor.push(0, 1, 0);
      col.push(0.62, 0.68, 0.6, 0.62, 0.68, 0.6, 1.15, 1.12, 0.95);
    }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const n = mobile ? 1500 : 11000;
    const inst = new THREE.InstancedMesh(track(geo), std({ vertexColors: true, side: THREE.DoubleSide }), n);
    const [m, q, c, up] = [new THREE.Matrix4(), new THREE.Quaternion(), new THREE.Color(), new THREE.Vector3(0, 1, 0)];
    for (let i = 0; i < n; i += 1) {
      // Thickest by the path, where people walk past
      const x = (PATH + 0.9 + (HALF - PATH - 2) * Math.random() ** 1.5) * (i % 2 ? 1 : -1);
      const z = i % 2 ? rand(-13.6, -2.5) : rand(-18.4, -1.2);
      const s = rand(0.8, 1.5);
      inst.setMatrixAt(i, m.compose(new THREE.Vector3(x, 0.07, z), q.setFromAxisAngle(up, rand(0, 6.28)), new THREE.Vector3(s, s, s)));
      inst.setColorAt(i, c.set(['#c4d873', '#b2cc66', '#d0e07e', '#dbd98c'][i % 4]));
    }
    inst.receiveShadow = true;
    inst.name = 'turf blades';
    green.thin(inst, 9, 0);
    group.add(inst);
  }

  finish();
  add(p.merge(), bounce(std({ vertexColors: true, side: THREE.DoubleSide }), 0.6));
  return { group, land: { turf, soil, concrete } };
}
