import * as THREE from 'three';
import { rand, canvasTexture, worldMapped, bounce } from './campusKit.js';
import { collector } from './mainGate.js';
import { bend, patch, lamp, castle } from './paths.js';
import { wallKit } from './wallKit.js';
import { fanCrown } from './mechSide.js';

/*
 * Across the side road, rebuilt from the photographs: the basketball court beside
 * EEE, the concrete path that carries on from the EEE - Mechanical road, the plain
 * end wall of Block G (its front is in exitSide.js), and the blue I block
 * (CSE, Data Science) with its stair tower. The earth between is still being laid
 * out, with low retaining walls.
 *
 * Real metres, on the same origin as sideRoad.js: +x away from the departments,
 * -z away from the admin block.
 */
export const COURT = { x: 67.6, z: -75.6, w: 15, d: 28 };
export const TRACK = { z0: -97.0, z1: -93.8, x1: 110.7 }; // the path
// [x0, x1, z0, z1, height]; z0 is the wall towards the path
// deep: its corridors; body: where the solid block starts behind them
export const G = { x0: 58.5, x1: 76, z0: -107.2, z1: -158, h: 21.7, deep: 2.2, body: 6.2 };
// yard: the court between Blocks G and I runs from the gap up to z and across to x, with open
// corridors along both; low: roof of the wing beyond it. The court itself is in canteenSide.js
export const I = { x0: 76, x1: 104, z0: -107.2, z1: -158, h: 24.7, low: 21.2, yard: { x: 87.6, z: -118 } };
const ROAD_EDGE = 50.5;
const FLOOR = 3.5;

const OLIVE = '#a39a88';
const SHADE = '#8f8878';
const BLUE = '#9fb0cb';
const WHITE = '#f4f6fa';
const GREY = '#a09c94';
const EARTH = ['#a4643a', '#b5713f', '#8f5734', '#c07f4c', '#9a5c36'];
const GREEN = ['#5f8230', '#6f9438', '#4f7029', '#84a040'];
const CORDY = ['#c23a6a', '#a92f5a', '#6d2440', '#d2507c', '#5a3040'];
const any = (list) => list[Math.floor(Math.random() * list.length)];

/* Chain link: one square metre of it. */
const makeMesh = (ink) =>
  canvasTexture(256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    g.strokeStyle = ink;
    g.lineWidth = 3.4;
    for (let i = -4; i <= 8; i += 1) {
      g.beginPath();
      g.moveTo(i * 64, 0);
      g.lineTo(i * 64 + 256, 256);
      g.moveTo(i * 64, 0);
      g.lineTo(i * 64 - 256, 256);
      g.stroke();
    }
  }, { repeat: [1, 1] });

const makeBoard = () =>
  canvasTexture(1024, 360, (g, w, h) => {
    g.fillStyle = '#2b51b4';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#dfe6f7';
    g.lineWidth = 8;
    g.strokeRect(12, 12, w - 24, h - 24);
    g.fillStyle = '#ffffff';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    [['DEPARTMENT OF', 74, 74], ['COMPUTER SCIENCE & ENGINEERING', 84, 180], ['(DATA SCIENCE)', 76, 284]].forEach(([t, size, y]) => {
      g.font = `800 ${size}px Arial, sans-serif`;
      g.fillText(t, w / 2, y, w - 70);
    });
  });

/* The weathered end wall: plaster patches, rain marks, and one long crack. */
const makeWeather = () =>
  canvasTexture(1024, 1024, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < 260; i += 1) {
      const [x, y, l] = [rand(0, w), rand(0, h * 0.8), rand(30, 260)];
      const s = g.createLinearGradient(0, y, 0, y + l);
      const ink = i % 3 ? '70, 62, 48' : '226, 218, 200';
      s.addColorStop(0, `rgba(${ink}, 0)`);
      s.addColorStop(0.3, `rgba(${ink}, ${rand(0.05, 0.16)})`);
      s.addColorStop(1, `rgba(${ink}, 0)`);
      g.fillStyle = s;
      g.fillRect(x, y, rand(2, 16), l);
    }
    for (let i = 0; i < 40; i += 1) {
      const [x, y, r] = [rand(0, w), rand(0, h), rand(20, 110)];
      const s = g.createRadialGradient(x, y, 0, x, y, r);
      s.addColorStop(0, i % 2 ? 'rgba(96, 86, 66, 0.13)' : 'rgba(214, 204, 182, 0.16)');
      s.addColorStop(1, 'rgba(0, 0, 0, 0)');
      g.fillStyle = s;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // Paint lost along the foot
    for (let i = 0; i < 90; i += 1) {
      g.fillStyle = `rgba(${any(['232, 226, 212', '214, 206, 190', '86, 76, 60'])}, ${rand(0.4, 0.85)})`;
      g.beginPath();
      g.ellipse(rand(0, w), h - rand(2, 34), rand(3, 26), rand(3, 13), rand(-0.4, 0.4), 0, 6.3);
      g.fill();
    }
    const crack = (y0, y1, ink, wide) => {
      g.strokeStyle = ink;
      g.lineWidth = wide;
      g.beginPath();
      let y = y0;
      for (let x = 0; x <= w; x += 14) {
        y += (y0 + ((y1 - y0) * x) / w - y) * 0.35 + rand(-2, 2);
        g.lineTo(x, y);
      }
      g.stroke();
    };
    crack(h * 0.67, h * 0.755, 'rgba(78, 68, 52, 0.5)', 2.2);
        crack(h * 0.36, h * 0.39, 'rgba(66, 56, 42, 0.3)', 2);
    [[0.62, 0.02], [0.78, 0.3]].forEach(([x, y]) => {
      g.fillStyle = 'rgba(236, 232, 222, 0.6)';
      g.fillRect(w * x, h * y, 5, h * (0.96 - y));
    });
  });

export function buildBlockSide({ std, track, mobile, plaster, roadMat, land, green }) {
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
  const { bush, neem, cordyline, blade } = green;
  const { concrete } = land;
  const sand = worldMapped(std({ map: roadMat.map }));
  sand.color.setRGB(3.3, 2.1, 1.22);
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
  const earth = worldMapped(std({ map: roadMat.map }));
  earth.color.setRGB(3.2, 1.62, 0.88); // red soil
  const MOUTH = [-99.6, -91.2]; // where the path opens onto the side road

  // --- Ground -----------------------------------------------------------------------------------------------
  strip(ROAD_EDGE, -93.7, 57.2, -56, 0.088, sand);
  strip(57.2, -93.4, 79, -54, 0.09, sand);
  strip(ROAD_EDGE, TRACK.z0, 78.5, -107.2, 0.09, earth);
  strip(78.5, TRACK.z0, 110, -107.2, 0.088, sand);
  const flare = [[ROAD_EDGE - 0.2, MOUTH[1]], [53.2, TRACK.z1], [TRACK.x1, TRACK.z1], [TRACK.x1, TRACK.z0], [53, TRACK.z0], [ROAD_EDGE - 0.2, MOUTH[0]]];
  lay(flare, concrete, 0.124);
  for (let x = 55; x < TRACK.x1; x += 3.1) p.box(0.02, 0.004, TRACK.z1 - TRACK.z0, x, 0.127, (TRACK.z0 + TRACK.z1) / 2, '#a08c74');
  // Kerbs: bare blocks round the corners, painted ones further along
  castle(p, bend([[ROAD_EDGE + 0.1, -110], [ROAD_EDGE + 0.1, -98.6, 1.6], [53.3, TRACK.z0 - 0.1, 1], [61.5, TRACK.z0 - 0.1]]));
  castle(p, [[61.5, TRACK.z0 - 0.1], [87, TRACK.z0 - 0.1]], true);
  castle(p, bend([[56.9, TRACK.z1 + 0.15], [52.7, TRACK.z1 + 0.15, 0.8], [ROAD_EDGE + 0.1, -91.6, 1.4], [ROAD_EDGE + 0.1, -72]]));
  castle(p, [[ROAD_EDGE + 0.1, -72], [ROAD_EDGE + 0.1, -56]], true);

  // --- Basketball court: maroon inside, blue round it and under the hoops --------------------------------------
  {
    const { x, z, w, d } = COURT;
    const [l, r, near, far] = [58.4, 76.8, -92.9, -58.4]; // the whole slab
    const paint = (ink, x0, z0, x1, z1, y) => strip(x0, z0, x1, z1, y, std({ color: ink }));
    paint('#9bd2f4', l, near, r, far, 0.17);
    paint('#d79a90', x - w / 2, z - d / 2, x + w / 2, z + d / 2, 0.178);
    const chalk = (cx, cz, lw, ld) => p.box(lw, 0.006, ld, cx, 0.19, cz, '#f4f2ee');
    const arc = (cx, cz, rad, a0, a1) => {
      const n = Math.max(8, Math.round((a1 - a0) * rad * 3));
      for (let i = 0; i < n; i += 1) {
        const a = a0 + ((a1 - a0) * (i + 0.5)) / n;
        p.box(((a1 - a0) / n) * rad + 0.02, 0.006, 0.055, cx + Math.cos(a) * rad, 0.19, cz + Math.sin(a) * rad, '#f4f2ee', { rot: [0, -a + Math.PI / 2, 0] });
      }
    };
    [-1, 1].forEach((k) => {
      chalk(x + (k * w) / 2, z, 0.06, d);
      chalk(x, z + (k * d) / 2, w, 0.06);
      const e = z + (k * d) / 2;
      // Key, free throw circle, three point line
      paint('#86c6f2', x - 2.45, e - k * 5.8, x + 2.45, e, 0.183);
      [-2.45, 2.45].forEach((t) => chalk(x + t, e - k * 2.9, 0.06, 5.8));
      chalk(x, e - k * 5.8, 4.9, 0.06);
      arc(x, e - k * 5.8, 1.8, 0, 6.283);
      const reach = Math.acos(6.6 / 6.75);
      arc(x, e - k * 1.575, 6.75, k > 0 ? Math.PI + reach : reach, k > 0 ? Math.PI * 2 - reach : Math.PI - reach);
      [-6.6, 6.6].forEach((t) => chalk(x + t, e - k * 1.5, 0.06, 3));
      // Hoop: a leaning blue-grey frame outside the line, its clear board over the court
      const F = '#8c9fc2';
      const back = e + k * 1.15;
      [-0.28, 0.28].forEach((t) => {
        p.bar([x + t, 0.15, back], [x + t, 3.2, back - k * 0.25], 0.075, F, { seg: 8 });
        p.bar([x + t, 3.2, back - k * 0.28], [x + t * 1.6, 3.35, e - k * 1.12], 0.05, F, { seg: 7 });
        p.bar([x + t, 2.2, back - k * 0.18], [x + t, 3.28, e - k * 0.1], 0.035, F, { seg: 6 });
      });
      [0.9, 1.8, 2.7].forEach((y) => p.bar([x - 0.28, y, back - k * 0.08 * y], [x + 0.28, y, back - k * 0.08 * y], 0.03, F, { seg: 6 }));
      p.box(1.1, 0.12, 1.3, x, 0.22, back + k * 0.1, '#7486a8');
      const b = e - k * 1.2;
      const glass = add(new THREE.PlaneGeometry(1.8, 1.05), std({ color: '#dfeaf2', transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide }), false);
      glass.position.set(x, 3.43, b);
      [-0.9, 0.9].forEach((t) => p.box(0.05, 1.1, 0.05, x + t, 3.43, b, '#eef1f4'));
      [-0.525, 0.525].forEach((t) => p.box(1.85, 0.05, 0.05, x, 3.43 + t, b, '#eef1f4'));
      [-0.3, 0.3].forEach((t) => p.box(0.04, 0.45, 0.02, x + t, 3.28, b - k * 0.02, '#f4f5f6'));
      p.box(0.62, 0.04, 0.02, x, 3.5, b - k * 0.02, '#f4f5f6');
      p.ring(0.23, 0.016, x, 3.05, b - k * 0.38, '#d8572c', { rot: [Math.PI / 2, 0, 0], tube: 5, seg: 18 });
      for (let i = 0; i < 12; i += 1) {
        const a = (i / 12) * 6.283;
        p.bar([x + Math.cos(a) * 0.23, 3.04, b - k * 0.38 + Math.sin(a) * 0.23], [x + Math.cos(a + 0.6) * 0.13, 2.64, b - k * 0.38 + Math.sin(a + 0.6) * 0.13], 0.005, '#eceae4', { seg: 3 });
      }
    });
    chalk(x, z, w, 0.06);
    paint('#86c6f2', x - 1.2, z - 1.2, x + 1.2, z + 1.2, 0.181);
    arc(x, z, 1.8, 0, 6.283);

    // Low concrete wall along the path, striped where it was painted; people sit on it
    const top = TRACK.z1 + 0.28;
    p.box(0.3, 0.56, 1.4, 57.25, 0.28, top + 0.62, '#b0a18c');
    for (let u = 57.1, i = 0; u < 77.4; u += 0.5, i += 1) p.box(0.505, 0.5, 0.28, u + 0.25, 0.25, top, u < 60 ? '#b3a48e' : ['#d9a227', '#a7a49c', '#2f2e30', '#a7a49c'][i % 4]);
    p.box(20.3, 0.012, 0.29, 67.25, 0.505, top, '#c0b49f');
    // The long bare wall between the court and the trees
    for (let u = -91.6; u < -60; u += 4) {
      p.box(0.24, 0.5, 3.98, 56.6, 0.25, u + 2, any(['#bdb6a9', '#b3ac9f', '#c4bdb0']));
      p.box(0.26, 0.03, 3.99, 56.6, 0.51, u + 2, '#cbc5b9');
    }

    // Chain link on grey posts
    const wire = std({ map: track(makeMesh('rgba(126, 148, 142, 0.95)')), transparent: true, opacity: 0.62, depthWrite: false, side: THREE.DoubleSide });
    const lime = std({ map: track(makeMesh('rgba(38, 106, 84, 0.95)')), transparent: true, opacity: 0.75, depthWrite: false, side: THREE.DoubleSide });
    const fence = (x0, z0, x1, z1, high, mat, post, dense = 3.4) => {
      const long = Math.hypot(x1 - x0, z1 - z0);
      const geo = new THREE.PlaneGeometry(long, high - 0.12);
      const uv = geo.attributes.uv;
      for (let i = 0; i < 4; i += 1) uv.setXY(i, uv.getX(i) * long * dense, uv.getY(i) * high * dense);
      const sheet = add(geo, mat, false);
      sheet.position.set((x0 + x1) / 2, high / 2 + 0.1, (z0 + z1) / 2);
      sheet.rotation.y = -Math.atan2(z1 - z0, x1 - x0);
      const n = Math.round(long / 3);
      for (let i = 0; i <= n; i += 1) {
        const [px, pz] = [x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n];
        p.bar([px, 0, pz], [px, high + 0.12, pz], 0.045, post, { seg: 6 });
      }
      p.bar([x0, high + 0.04, z0], [x1, high + 0.04, z1], 0.014, post, { seg: 4 });
    };
    fence(58.0, -92.9, 58.0, -57.6, 2.1, wire, '#9aa2a4');
    fence(77.4, -92.9, 77.4, -57.6, 4.2, lime, '#b9bfbd', 2.4);
    // The end towards the panel room is screened with green net
    fence(58.0, -57.4, 77.4, -57.4, 4.2, lime, '#b9bfbd', 2.4);
    for (let x0 = 58; x0 < 77.2; x0 += 1.62) p.box(1.64, 1.7, 0.02, x0 + 0.81, 0.98 + rand(-0.05, 0.05), -57.3 + rand(-0.03, 0.03), any(['#1f8f79', '#249a83', '#1b8571', '#2aa58d']));
    // A stout old post at the corner, and the rest of the green mesh rolled up against it
    p.box(0.17, 2.7, 0.17, 58.0, 1.35, -93.1, '#8d8271', { rot: [0, 0.2, 0.02] });
    for (let i = 0; i < 5; i += 1) p.put(new THREE.CylinderGeometry(0.2 + i * 0.035, 0.21 + i * 0.035, 1.75, 11, 5, true), any(['#1f5b49', '#28705a', '#184a3c']), 58.5, 0.98, -93.05);
    // Shade roof beyond the net
    p.box(17, 0.08, 4.4, 67, 3.3, -53.6, '#3b3d40', { rot: [0.07, 0, 0] });
    for (let u = 59; u < 76; u += 4) [-55.6, -51.8].forEach((v) => p.bar([u, 0, v], [u, 3.3, v], 0.05, '#7c8084', { seg: 6 }));
    // Tall lights at the ground side
    [[79.2, -93], [79.2, -57], [98, -90], [98, -62]].forEach(([px, pz]) => {
      p.bar([px, 0, pz], [px, 11.5, pz], 0.1, '#7f868a', { r2: 0.055, seg: 8 });
      p.box(0.9, 0.34, 0.2, px, 11.5, pz, '#5b6064', { rot: [0.5, 0, 0] });
    });
  }

  // --- Block G: its long front along the road is in exitSide.js
  const storeys = Math.round((G.h - 0.7) / FLOOR);
  // --- Block G: the plain end wall over the path -----------------------------------------------------------------------
  {
    const f = on('z', G.z0, 1);
    const w = G.x1 - G.x0;
    const mid = (G.x0 + G.x1) / 2;
    f(plain, mid, G.h / 2, 0.05, w, G.h, 0.1, OLIVE);
    f(plain, G.x1 - 1.45, G.h / 2, 0.055, 2.9, G.h, 0.1, '#d2a27c'); // the peach strip
    f(wall, mid, G.h + 0.06, 0, w + 0.1, 0.14, 0.4, '#c3bba9');
    const weather = add(new THREE.PlaneGeometry(w, G.h), std({ map: track(makeWeather()), transparent: true, depthWrite: false }), false);
    weather.position.set(mid, G.h / 2, G.z0 + 0.112);
    // Column of wide windows beside the corner, its waste pipes branching between them
    const cx = G.x0 + 1.95;
    f(wall, G.x0 + 0.16, G.h / 2, 0.1, 0.32, G.h, 0.14, SHADE);
    for (let s = 0; s < storeys; s += 1) {
      const y = 2.35 + s * FLOOR;
      f(plain, cx, y, 0.11, 2.5, 0.92, 0.05, '#dfe5e4');
      [-0.61, 0.61].forEach((d) => {
        f(plain, cx + d, y, 0.14, 1.14, 0.8, 0.03, s < 2 ? '#93a9b3' : '#4d5a62');
        f(plain, cx + d, y + rand(-0.1, 0.1), 0.158, 1.12, 0.03, 0.02, '#cdd6d6');
        if (s >= 2 && Math.random() < 0.7) f(plain, cx + d + rand(-0.2, 0.2), y + 0.16, 0.16, 0.55, 0.36, 0.02, '#22272a');
      });
      if (s && s < storeys - 1) {
        const z = G.z0 + 0.24;
        const y1 = y - 1.25;
        p.bar([cx - 1.45, y1 + 0.12, z], [cx + 1.5, y1 - 0.08, z], 0.055, '#a59c88', { seg: 7 });
        [-0.9, 0.35, 1.0].forEach((d) => p.bar([cx + d, y1, z], [cx + d + 0.45, y1 + 0.42, z - 0.1], 0.05, '#a59c88', { seg: 6 }));
        f(plain, cx + 0.4, y1 - 0.9, 0.104, 0.12, 1.5, 0.006, '#d9d3c4');
      }
    }
    p.bar([cx - 1.5, 0.3, G.z0 + 0.24], [cx - 1.5, G.h - 0.4, G.z0 + 0.24], 0.075, '#a59c88', { seg: 8 });
    p.bar([cx + 1.55, 0.3, G.z0 + 0.2], [cx + 1.55, G.h - 0.4, G.z0 + 0.2], 0.045, '#e6e4dc', { seg: 7 });
    [0, 0.13, 0.26, 0.39].forEach((d) => p.bar([G.x0 + 5.0 + d, 0.3, G.z0 + 0.15], [G.x0 + 5.0 + d, G.h - 0.2, G.z0 + 0.15], 0.032, '#b9bcba', { seg: 6 }));
    for (let y = 1.2; y < G.h; y += 1.5) f(plain, G.x0 + 5.2, y, 0.15, 0.6, 0.04, 0.1, '#8a8c88');
    // Two windows high up, curtains caught in the frame
    [[G.x0 + 8.6, 4], [G.x0 + 13.4, 4]].forEach(([x, s], i) => {
      const y = 2.35 + s * FLOOR;
      win((list, u, v, out, ...rest) => f(list, u, v, out + 0.08, ...rest), x, y, 1.6, 1.15);
      f(plain, x + 0.35, y - 0.05, 0.16, 0.55, 0.9, 0.02, i ? '#c23a7a' : '#d9b12c');
      f(plain, x - 0.1, y - 0.05, 0.162, 0.3, 0.9, 0.02, '#3b3f9c');
    });
  }

  // --- The I block: bays between white columns, then the stair tower ------------------------------------------------------
  const RISE = 3.3;
  const slab = (s) => (s ? 4.05 + (s - 1) * RISE : 0.7); // floor of storey s
  const T = { x0: 88, x1: 95.6, z1: -100.3 }; // the tower
  const TOP = I.h;
  {
    const f = on('z', I.z0, 1);
    f(wall, (I.x0 + I.x1) / 2, TOP / 2, 0.03, I.x1 - I.x0, TOP, 0.08, BLUE);
    const bays = [[76.35, 80.1], [80.1, 84.0], [84.0, 87.9], [95.9, 99.9], [99.9, 103.8]];
    bays.forEach(([a, b], n) => {
      const mid = (a + b) / 2;
      const w = b - a - 0.4;
      for (let s = 0; s < 7; s += 1) {
        const y1 = s < 6 ? slab(s + 1) : TOP - 0.7;
        // White ledge over the window: a beam, a slab on it, rain marks below
        f(wall, mid, y1 - 0.18, 0.28, w, 0.46, 0.5, WHITE);
        f(wall, mid, y1 + 0.08, 0.36, w + 0.1, 0.09, 0.72, '#e3e5ea');
        if (s < 3) for (let i = 0; i < 5; i += 1) f(plain, mid + rand(-w / 2, w / 2), y1 + rand(0.02, 0.1), 0.724, rand(0.1, 0.5), rand(0.03, 0.1), 0.01, '#7d7a72');
        const tall = n === 2 && s > 3;
        const y = y1 - (tall ? 1.35 : 0.78);
        const h = tall ? 1.35 : 0.66;
        if (n === 2 && s === 0) {
          // Roller shutter beside the way in
          f(plain, mid + 0.35, 2.25, 0.08, 2.5, 2.9, 0.05, '#4a4d50');
          for (let v = 1.7; v < 3.66; v += 0.12) f(plain, mid + 0.35, v, 0.12, 2.5, 0.1, 0.05, '#a9adb2');
          f(plain, mid - 1.25, 2.9, 0.09, 0.5, 0.6, 0.05, '#4a4d50');
          continue;
        }
        f(plain, mid, y, 0.075, tall ? 1.5 : 1.95, h + 0.1, 0.05, WHITE);
        if (tall) [-0.36, 0.36].forEach((d) => f(plain, mid + d, y, 0.105, 0.66, h, 0.03, any(['#5b6670', '#77838c', '#48535c'])));
        else {
          [-0.63, 0, 0.63].forEach((d, i) => f(plain, mid + d, y, 0.105, 0.58, h, 0.03, i === 1 ? '#a9bccb' : '#4c4238'));
          [-0.63, 0.63].forEach((d) => {
            for (let i = 0; i < 5; i += 1) f(plain, mid + d, y - 0.24 + i * 0.12, 0.125, 0.56, 0.035, 0.02, '#9a8468');
          });
        }
        if ((n * 3 + s * 2) % 5 === 1 && s) cooler((list, u, v, out, ...rest) => f(list, u, v, out + 0.06, ...rest), mid - 1.0, y1 - 2.0);
      }
      // Bare plaster where the paint has blown off
      for (let i = 0; i < 4; i += 1) f(plain, mid + rand(-1.4, 1.4), slab(Math.floor(rand(0, 4))) + rand(0.2, 0.5), 0.072, rand(0.2, 0.7), rand(0.06, 0.2), 0.006, '#e6e9ef');
    });
    // Columns, full height, with their pipes
    [76.25, 80.1, 84.0, 95.85, 99.9, 103.85].forEach((x, i) => {
      f(wall, x, TOP / 2, 0.36, 0.38, TOP, 0.72, WHITE);
      if (i) [-0.3, 0.32].forEach((d) => p.bar([x + d, 0.6, I.z0 + 0.5], [x + d, TOP - 0.5, I.z0 + 0.5], 0.055, '#eef0f4', { seg: 7 }));
      else p.bar([x - 0.3, 0.4, I.z0 + 0.3], [x - 0.3, 15, I.z0 + 0.3], 0.05, '#8e979f', { seg: 7 });
    });
    f(wall, (I.x0 + I.x1) / 2, TOP - 0.2, 0.2, I.x1 - I.x0, 0.42, 0.5, WHITE);
    // The loose black cable in the corner by the tower
    const loose = [];
    for (let i = 0; i <= 16; i += 1) loose.push(new THREE.Vector3(T.x0 - 0.16 - (i % 3) * 0.05, 3.6 + i * 1.12, I.z0 + 0.35 + (i % 2) * 0.12));
    p.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(loose), 60, 0.035, 5), '#26282c', 0, 0, 0);
  }

  // Stair tower: windows on the side towards the road, blank framed panels over the path
  {
    const deep = T.z1 - I.z0;
    const cz = (T.z1 + I.z0) / 2;
    const cx = (T.x0 + T.x1) / 2;
    const base = slab(1);
    const [w, high] = [T.x1 - T.x0, TOP + 0.6];
    wall.push([cx, (base + high) / 2, cz, w, high - base, deep, BLUE]);
    const f = on('x', T.x0, -1);
    const g = on('z', T.z1, 1);
    const e = on('x', T.x1, 1);
    // Each storey: the same white slab runs round all three sides
    for (let s = 1; s <= 7; s += 1) {
      const y = s < 7 ? slab(s) : high - 0.3;
      f(wall, cz + 0.1, y, 0.24, deep + 0.3, 0.26, 0.5, WHITE);
      g(wall, cx, y, 0.05, w, s === 1 ? 0.9 : 0.42, 0.16, WHITE);
      e(wall, cz, y, 0.05, deep, 0.42, 0.16, WHITE);
      if (s === 7) break;
      const at = cz + 0.35;
      const v = y + 1.7;
      win(f, at, v, 1.7, 1.2);
      f(plain, at + (s % 2 ? 0.43 : -0.43), v, 0.1, 0.78, 1.12, 0.03, s > 4 ? '#e6cf96' : '#2f3438');
      f(plain, at, v - 0.68, 0.1, 1.9, 0.07, 0.12, WHITE);
      if (s < 4) for (let i = 0; i < 4; i += 1) f(plain, at + rand(-1.2, 1.2), v - rand(0.85, 1.05), 0.006, rand(0.15, 0.6), rand(0.05, 0.16), 0.008, '#dfe4ee');
    }
    // White corners and edges
    [[T.x0, T.z1], [T.x1, T.z1]].forEach(([x, z]) => wall.push([x, high / 2, z, 0.46, high, 0.46, WHITE]));
    g(wall, cx, (base + high) / 2, 0.03, 0.2, high - base, 0.12, WHITE);
    e(wall, I.z0 + 0.15, high / 2, 0.05, 0.4, high, 0.16, WHITE);
    // The blue board under the fourth window
    const board = add(new THREE.PlaneGeometry(2.9, 1.02), bounce(std({ map: track(makeBoard()) }), 0.7), false);
    board.position.set(T.x0 - 0.52, slab(4) + 0.62, cz + 0.35);
    board.rotation.y = -Math.PI / 2;
    p.box(0.05, 1.08, 2.96, T.x0 - 0.485, slab(4) + 0.62, cz + 0.35, '#1f3a86');
    // Open ground floor: black stairs going up, a pink door, cream walls
    const fl = 0.7;
    wall.push([cx, fl / 2, cz, w, fl, deep, '#b9b4aa']);
    inner.push([T.x0 + 5.2, (fl + base) / 2, cz, 0.1, base - fl, deep - 0.2, '#efe3c6']);
    inner.push([T.x0 + 2.7, (fl + base) / 2, I.z0 + 0.2, 5.2, base - fl, 0.12, '#e9dcc0'], [T.x0 + 2.7, base - 0.2, cz, 5.2, 0.12, deep - 0.3, '#d9cdb4']);
    wall.push([cx, (fl + base) / 2, T.z1 - 0.1, w, base - fl, 0.2, '#e9eef0']);
    for (let i = 0; i < 30; i += 1) g(plain, T.x0 + 0.5 + (i * (w - 1)) / 29, 2.2, 0.03, 0.02, 2.6, 0.03, '#b5cfc6'); // green mesh screen
    for (let v = 1; v < 3.5; v += 0.14) g(plain, cx, v, 0.03, w - 0.9, 0.015, 0.03, '#b5cfc6');
    f(wall, cz, base - 0.1, 0.02, deep, 0.62, 0.3, WHITE);
    f(wall, I.z0 + 0.35, 2.3, 0.02, 0.7, 3.4, 0.3, WHITE);
    for (let i = 0; i < 12; i += 1) {
      const [x, y] = [T.x0 + 1.5 + i * 0.3, fl + (i + 1) * 0.165];
      p.box(0.31, 0.165 * (i + 1), 1.9, x, fl + (0.165 * (i + 1)) / 2, cz - 1.7, '#3a3b40');
      p.box(0.03, 0.03, 1.9, x - 0.155, y - 0.01, cz - 1.7, '#8d8f95');
    }
    wall.push([T.x0 + 3.4, 1.6, cz - 0.62, 3.6, 1.8, 0.14, '#efe3c6']);
    const door = [T.x0 + 5.12, fl + 1.05, cz + 1.5];
    p.box(0.06, 2.16, 1.16, ...door, '#cfc8bd');
    p.box(0.05, 2.02, 1.0, door[0] - 0.03, door[1], door[2], '#d8a99b');
    p.box(0.05, 0.05, 0.22, door[0] - 0.07, door[1], door[2] - 0.3, '#5a4a44');
    p.box(0.05, 0.42, 1.1, door[0] - 0.02, fl + 2.6, door[2], '#6b5a50');
    // Room and tank on the roof, warm in the light
    wall.push([cx, high + 0.45, cz, w - 0.3, 0.9, deep - 0.3, '#f0e2b4']);
  }

  // --- The landing before the tower, its steps, ramp and rails --------------------------------------------------------------
  {
    const [x0, x1] = [79.2, T.x0];
    const z1 = -102.6;
    wall.push([(x0 + x1) / 2, 0.35, (I.z0 + z1) / 2, x1 - x0, 0.7, z1 - I.z0, '#b7b0a4']);
    p.box(x1 - x0 + 0.06, 0.03, z1 - I.z0 + 0.06, (x0 + x1) / 2, 0.705, (I.z0 + z1) / 2, '#c9c2b5');
    // Broad steps by the tower, a ramp along the front
    for (let i = 0; i < 4; i += 1) p.box(3.2, 0.7 - (i + 1) * 0.14, 0.34, 86.2, (0.7 - (i + 1) * 0.14) / 2, z1 + 0.17 + i * 0.34, '#a9a295');
    {
      const geo = new THREE.BoxGeometry(6.2, 0.7, 1.4);
      const at = geo.attributes.position;
      for (let i = 0; i < at.count; i += 1) if (at.getY(i) > 0 && at.getX(i) < 0) at.setY(i, -0.32);
      p.put(geo, '#b0a99c', 81.4, 0.35, z1 + 0.72);
    }
    const S = '#c3c8cd';
    const rail = (points) => {
      for (let i = 1; i < points.length; i += 1) {
        const [a, b] = [points[i - 1], points[i]];
        [0.92, 0.5].forEach((u) => p.bar([a[0], a[1] + u, a[2]], [b[0], b[1] + u, b[2]], u > 0.6 ? 0.028 : 0.017, S, { seg: 7 }));
        const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 1.3));
        for (let k = 0; k <= n; k += 1) {
          const at = a.map((v, j) => v + ((b[j] - v) * k) / n);
          p.bar(at, [at[0], at[1] + 0.92, at[2]], 0.02, S, { seg: 6 });
        }
      }
    };
    rail([[x0 + 0.1, 0.7, -104.6], [x0 + 0.1, 0.7, z1 - 0.1], [84.5, 0.7, z1 - 0.1]]);
    rail([[78.4, 0.1, z1 + 1.4], [84.5, 0.7, z1 + 1.4]]);
    [84.6, 87.8].forEach((x) => rail([[x, 0.7, z1], [x, 0.1, z1 + 1.4]]));
    // Paving from the steps down to the path
    strip(78.4, z1 + 1.4, 92, TRACK.z0, 0.118, concrete);
    // Pots of cordyline and a yellow-green shrub along the edge
    for (let x = 76.6; x < 84; x += 0.62) if (Math.abs(x - 78.6) > 0.7) cordyline(x, 0.42, -105.4 + rand(-0.5, 0.3), rand(1.0, 1.5), any(CORDY));
    bush(78.6, 0.4, -104.9, 0.6, 0.5, ['#c9d63e', '#dde04a', '#a9c43a', '#8fb536'], 95, 0.6);
    p.lathe([[0.2, 0], [0.24, 0.3], [0.16, 0.5], [0, 0.55]], 79.9, 0.7, z1 - 0.7, '#e2d83c', { seg: 9 });
  }

  // --- Raw ground before Block G: retaining walls, soil, what the masons left ------------------------------------------------------
  {
    const [x0, x1, z] = [58.1, 78.4, -102.1];
    const C = '#96948e';
    wall.push([(x0 + x1) / 2, 0.42, z, x1 - x0, 0.84, 0.3, C], [x0 + 0.15, 0.36, (z + G.z0) / 2, 0.3, 0.72, z - G.z0, '#a39f97'], [x1, 0.42, (z + G.z0) / 2, 0.3, 0.84, z - G.z0, C]);
    wall.push([(x0 + x1) / 2, 0.86, z, x1 - x0 + 0.06, 0.05, 0.36, '#aeaba4'], [(G.x0 + 78.4) / 2, 0.45, G.z0 + 0.75, 78.4 - G.x0 + 1, 0.9, 1.4, '#8f8d87'], [(G.x0 + 78.4) / 2, 0.92, G.z0 + 0.8, 78.4 - G.x0 + 1.1, 0.06, 1.55, '#a7a49d']);
    strip(x0 + 0.3, z - 0.15, x1 - 0.1, G.z0 + 1.4, 0.55, earth);
    // A hose left lying in the bed
    const hose = [];
    for (let i = 0; i <= 14; i += 1) hose.push(new THREE.Vector3(60 + i * 1.1, 0.6, -103.6 + Math.sin(i * 0.8) * 0.5));
    p.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hose), 70, 0.022, 5), '#b98a4a', 0, 0, 0);
    // Clods and mounds of red earth
    const mound = (x, zz, r, h) => p.lathe([[r, 0], [r * 0.72, h * 0.42], [r * 0.4, h * 0.8], [0, h]], x, 0.05, zz, any(EARTH), { seg: 11 });
    [[63, -100.2, 1.7, 0.34], [66.4, -99.6, 1.9, 0.42], [69.8, -100.3, 1.5, 0.3], [73, -99.7, 1.6, 0.34], [59.4, -99.9, 1.1, 0.2], [76, -100, 1.2, 0.26]].forEach((m) => mound(...m));
    const n = mobile ? 160 : 620;
    for (let i = 0; i < n; i += 1) {
      const bed = i % 5 === 0;
      const x = bed ? rand(59, 78) : rand(55, 78);
      const zz = bed ? rand(-105.4, -102.5) : rand(-101.7, -97.6);
      const s = rand(0.03, 0.13) * (i % 17 ? 1 : 1.7);
      p.ball(s, s * 0.62, s * 0.85, x, (bed ? 0.56 : 0.12) + (bed ? 0 : Math.max(0, 0.28 - Math.abs(zz + 99.9) * 0.2)), zz, any(EARTH), { seg: 5, rings: 3, rot: [0, rand(0, 3), 0] });
    }
    // Pavers in a heap, loose slabs and boards
    for (let i = 0; i < 34; i += 1) {
      const level = i < 15 ? 0 : i < 26 ? 1 : 2;
      p.box(0.42, 0.19, 0.24, 57.4 + rand(-0.75, 0.75) * (1 - level * 0.28), 0.19 + level * 0.19, -101.4 + rand(-0.5, 0.5) * (1 - level * 0.28), any(['#a9a69e', '#97948c', '#b8b4ab', '#8b8880']), { rot: [rand(-0.16, 0.16), rand(0, 3), rand(-0.16, 0.16)] });
    }
    [[58.6, -100.2, 1.1, 0.8], [56.3, -98.2, 0.6, 0.45], [62.2, -98.4, 0.7, 0.4], [65, -98.2, 0.9, 0.35], [70.6, -98.3, 0.7, 0.5]].forEach(([x, zz, a, b]) => p.box(a, 0.05, b, x, 0.14, zz, any(['#c7a271', '#b9ad98', '#a3927b']), { rot: [rand(-0.05, 0.05), rand(0, 3), rand(-0.05, 0.05)] }));
    p.box(0.9, 0.03, 0.6, 58.5, 0.2, -100.4, '#eef0f1', { rot: [0.05, 0.5, 0.04] });
    // Tap block at the corner, its hose running off
    p.box(1.25, 0.34, 0.95, 53.4, 0.24, -99.4, '#8f8a80', { rot: [0, 0.2, 0] });
    p.bar([53.4, 0.4, -99.4], [53.4, 0.62, -99.4], 0.018, '#d9dad6', { seg: 6 });
    const line2 = [[53.4, 0.6, -99.3], [53.7, 0.3, -98.7], [54.6, 0.12, -98.9], [56, 0.12, -100.8], [57.4, 0.12, -103], [57.8, 0.12, -106]].map((v) => new THREE.Vector3(...v));
    p.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line2), 50, 0.026, 6), '#c99a63', 0, 0, 0);
    // Plain green bin by the tree
    p.within(new THREE.Matrix4().makeRotationY(1.5).setPosition(51.6, 0.08, -101.7), () => {
      p.lathe([[0.27, 0], [0.34, 0.78], [0.36, 0.8], [0.36, 0.86]], 0, 0.08, 0, '#24483c', { seg: 4 });
      p.box(0.62, 0.05, 0.6, 0, 0.96, 0, '#1b3a30', { rot: [0.1, 0, 0] });
    });
  }

  lamp(p, 51.4, -88, -1, 0);

  // --- Planting ---------------------------------------------------------------------------------------------------------------------------
  const few = mobile ? 2 : 1;
  // Pink cordylines at the corner of EEE and the hedge corner across
  for (let i = 0; i < 26 / few; i += 1) cordyline(rand(43.2, 44.3), 0.1, rand(-96.6, -92.5), rand(1.0, 1.6), any(CORDY));
  for (let i = 0; i < 18 / few; i += 1) cordyline(rand(42.4, 44.2), 0.1, rand(-104.2, -102.6), rand(0.9, 1.4), any(CORDY));
  for (let i = 0; i < 26 / few; i += 1) blade(rand(80, 109), 0.08, rand(-99.5, -97.5), rand(0.9, 1.4), any(GREEN));
  [
    // Big forked shade trees: at the two corners of the path, along the court, along Block G
    [52.4, -101.3, 1.95, 2.6, 2], [52.6, -91.0, 1.95, 0.9, 2], [52.9, -85.2, 1.8, 4.4, 0], [52.3, -79.4, 1.9, 2.0, 1], [53.0, -73.8, 1.75, 5.3, 2], [52.4, -68.0, 1.9, 3.5, 0], [52.8, -62.2, 1.8, 0.2, 1], [52.4, -56.8, 1.8, 2.9, 2],
    // Behind the court
    [62, -50.5, 1.5, 1.1, 1], [70.5, -49.5, 1.6, 4.2, 0], [80.5, -54, 1.5, 2.4, 1], [81, -66, 1.45, 5.2, 0], [80.6, -80, 1.5, 0.8, 2],
  ].forEach((t) => neem(...t));

  // Palmyras standing beyond the court
  {
    const list = [[74.5, -51.5, 11.5], [78.8, -50.2, 12.8], [83.5, -52.5, 11], [87, -49.8, 13], [91.5, -53, 12], [66, -47.6, 12.4]].map(([x, z, h], i) => {
      p.bar([x, 0, z], [x + 0.2, h, z], 0.24, '#8b8377', { r2: 0.16, seg: 9 });
      return [x + 0.2, h - 0.1, z, rand(0.95, 1.15), i];
    });
    const geo = fanCrown({ count: mobile ? 20 : 30, stalk: [0.95, 1.3], r: 0.95, up: [1.45, -0.95], dead: 0.15, seg: mobile ? 10 : 14, tint: ['#5a7a48', '#8fa66a'] });
    const inst = new THREE.InstancedMesh(track(geo), std({ vertexColors: true, side: THREE.DoubleSide }), list.length);
    const [m, q] = [new THREE.Matrix4(), new THREE.Quaternion()];
    list.forEach(([x, y, z, s, turn], i) => inst.setMatrixAt(i, m.compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), turn), new THREE.Vector3(s, s, s))));
    inst.castShadow = true;
    inst.frustumCulled = false;
    inst.name = 'palmyra';
    group.add(inst);
  }

  // Fallen leaves on the sand and the road
  {
    const n = mobile ? 200 : 900;
    const inst = new THREE.InstancedMesh(track(new THREE.PlaneGeometry(0.085, 0.035).rotateX(-Math.PI / 2)), std({ side: THREE.DoubleSide }), n);
    const [m, c] = [new THREE.Matrix4(), new THREE.Color()];
    for (let i = 0; i < n; i += 1) {
      const [x, z] = i % 3 ? [rand(45.2, 56.4), rand(-106, -56)] : [rand(51, 76), rand(-96.8, -94)];
      inst.setMatrixAt(i, m.makeRotationY(rand(0, 6.28)).setPosition(x, 0.133, z));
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
