import * as THREE from 'three';
import { rand, canvasTexture, worldMapped, bounce } from '../kit/campusKit.js';
import { collector, makeBike, makeScooter } from './mainGate.js';
import { bend, walk, patch, line, lamp, steps, castle } from '../kit/paths.js';
import { wallKit, BRICK, GROOVE } from '../kit/wallKit.js';
import { makeName } from './walkway.js';
import { makeEmblem } from '../kit/emblem.js';
import { makeShutter, makeGarageSign } from './garage.js';

/*
 * The far end of the walk, rebuilt from the photographs: the front of Mechanical
 * with its entrance tower and ramp; the amphitheatre on the CHEM side, black
 * seats with red stairs before a tiled stage; and on the EEE side the road to
 * Block G, with the automotive hub in the court behind its hedge.
 *
 * Real metres, on the same origin as walkway.js: x = 0 is the middle of the walk,
 * -z leads to Mechanical, +x is the EEE side.
 */
const FRONT = -117.86; // front wall of Mechanical
const SIDE = 26.43; // its two wings stand this far out...
const FAR = 41.43;
export const REACH = 13.93; // ...and run this far towards the departments
const TIP = FRONT + REACH;
const PATH = 1.95;
export const ROAD = { z: -99.45, w: 4.1 };

const W = '#fbf9f2';
const RED = '#c25348';
const BLUE = '#4f82bd';
const NIGHT = '#2c2b2d'; // black granite, black paint
const CARPET = '#f03c46';
const LILAC = '#aab0be';
const DEEP = ['#2f5a26', '#3b6a2c', '#46752f', '#58863a'];
const GREEN = ['#5f8230', '#6f9438', '#4f7029', '#84a040'];
const LILY = ['#4f8a34', '#5f9a3c', '#437a2e', '#7fb044'];
const BLUSH = ['#b9583a', '#cf7a4c', '#8f8a3c', '#a8683f', '#7d9a3c'];
const any = (list) => list[Math.floor(Math.random() * list.length)];

/* Blue-grey slate laid in courses of uneven stones. */
const makeSlate = () =>
  canvasTexture(1024, 1024, (g, w, h) => {
    const rows = [92, 128, 84, 112, 96, 140, 88, 124, 160];
    let y = 0;
    rows.forEach((tall) => {
      let x = 0;
      const shift = rand(0, 100);
      while (x < w) {
        let long = rand(80, 210);
        if (w - x - long < 70) long = w - x;
        const [r, gr, b] = any([[128, 138, 146], [116, 127, 136], [138, 146, 150], [122, 134, 138], [104, 115, 124], [132, 140, 142], [84, 93, 102]]);
        const k = rand(0.94, 1.06);
        [0, -w].forEach((o) => {
          g.fillStyle = `rgb(${r * k}, ${gr * k}, ${b * k})`;
          g.fillRect(x + shift + o, y, long, tall);
          g.strokeStyle = 'rgba(196, 202, 204, 0.42)';
          g.lineWidth = 1.6;
          g.strokeRect(x + shift + o, y, long, tall);
        });
        x += long;
      }
      y += tall;
    });
    for (let i = 0; i < 9000; i += 1) {
      g.fillStyle = i % 2 ? 'rgba(60, 68, 76, 0.12)' : 'rgba(210, 216, 216, 0.1)';
      g.fillRect(rand(0, w), rand(0, h), rand(1, 7), rand(1, 3));
    }
  }, { repeat: [1 / 9, 1 / 9] });

/* Four rangoli in white chalk, two by two on one sheet. */
const makeChalk = () =>
  canvasTexture(1024, 1024, (g, w) => {
    const c = w / 4;
    g.strokeStyle = 'rgba(248, 250, 250, 0.92)';
    g.lineWidth = 5.4;
    g.lineCap = 'round';
    const at = (i, j, draw) => {
      g.save();
      g.translate(c + i * 2 * c, c + j * 2 * c);
      draw();
      g.restore();
    };
    const petals = (n, r0, r1, wide, spin = 0) => {
      for (let i = 0; i < n; i += 1) {
        g.save();
        g.rotate((i / n) * Math.PI * 2 + spin);
        g.beginPath();
        g.moveTo(r0, 0);
        g.quadraticCurveTo((r0 + r1) / 2, -wide, r1, 0);
        g.quadraticCurveTo((r0 + r1) / 2, wide, r0, 0);
        g.stroke();
        g.restore();
      }
    };
    const curl = (x, y, r, turn = 0) => {
      g.beginPath();
      for (let t = 0; t < 12; t += 0.3) g.lineTo(x + Math.cos(t + turn) * r * (1 - t / 13), y + Math.sin(t + turn) * r * (1 - t / 13));
      g.stroke();
    };
    // A rose in its leaves
    at(0, 0, () => {
      curl(0, 0, 44);
      petals(5, 34, 104, 44);
      petals(5, 60, 140, 42, 0.63);
      petals(4, 128, 236, 40, 0.785);
      [0, 1, 2, 3].forEach((i) => curl(Math.cos(i * 1.571) * 176, Math.sin(i * 1.571) * 176, 24, i));
    });
    // A star of bent blades, with a border on every side
    at(1, 0, () => {
      petals(8, 14, 52, 12);
      for (let i = 0; i < 8; i += 1) {
        g.save();
        g.rotate((i / 8) * Math.PI * 2);
        g.beginPath();
        g.moveTo(40, -34);
        g.quadraticCurveTo(120, -58, 172, 14);
        g.quadraticCurveTo(110, -10, 46, 30);
        g.moveTo(56, -22);
        g.lineTo(96, 34);
        g.stroke();
        g.restore();
      }
      [0, 1, 2, 3].forEach((i) => {
        g.save();
        g.rotate(i * 1.571);
        for (let x = -104; x <= 104; x += 26) curl(x, 218, 12, x);
        g.restore();
      });
    });
    // A lotus between two swans, drawn quickly
    at(0, 1, () => {
      curl(0, 0, 26);
      petals(6, 26, 118, 38, 0.52);
      petals(6, 26, 84, 22);
      [-1, 1].forEach((k) => {
        g.beginPath();
        g.moveTo(k * 130, 40);
        g.bezierCurveTo(k * 210, 70, k * 232, -20, k * 180, -30);
        g.bezierCurveTo(k * 150, -38, k * 150, -86, k * 184, -78);
        g.stroke();
        curl(k * 178, 8, 26, k);
        g.beginPath();
        g.moveTo(k * 40, 190);
        g.quadraticCurveTo(k * 120, 150, k * 196, 196);
        g.moveTo(k * 40, -190);
        g.quadraticCurveTo(k * 120, -150, k * 196, -196);
        g.stroke();
      });
    });
    // A small pinwheel
    at(1, 1, () => {
      curl(0, 0, 14);
      g.strokeRect(-34, -34, 68, 68);
      for (let i = 0; i < 5; i += 1) {
        g.save();
        g.rotate((i / 5) * Math.PI * 2);
        g.beginPath();
        g.moveTo(34, -26);
        g.quadraticCurveTo(150, -96, 214, 20);
        g.quadraticCurveTo(120, -20, 36, 30);
        g.moveTo(50, 0);
        g.quadraticCurveTo(120, -46, 176, 0);
        g.stroke();
        g.restore();
      }
    });
  });

/* Results board over the entrance; company names are left out. */
const makeResults = () =>
  canvasTexture(1024, 640, (g, w, h) => {
    g.fillStyle = '#2b2a66';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#23224f';
    g.fillRect(0, 118, w, h);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const write = (t, x, y, size, ink, wide) => {
      g.font = `800 ${size}px Arial, sans-serif`;
      g.fillStyle = ink;
      g.fillText(t, x, y, wide);
    };
    write('ANIL NEERUKONDA INSTITUTE OF TECHNOLOGY & SCIENCES(A)', w / 2 + 20, 28, 26, '#ffffff', w - 440);
    write('DEPARTMENT OF', w / 2, 58, 20, '#e6e4ff', 400);
    write('MECHANICAL ENGINEERING', w / 2 + 20, 90, 38, '#ffffff', w - 500);
    [[62, 48], [126, 34], [186, 34], [w - 126, 34], [w - 60, 34]].forEach(([x, r]) => {
      g.fillStyle = '#e9e4d4';
      g.beginPath();
      g.arc(x, r > 40 ? 58 : 82, r * 0.72, 0, 6.3);
      g.fill();
      g.strokeStyle = '#8a6a3a';
      g.lineWidth = 5;
      g.stroke();
    });
    write('PLACEMENTS', 188, 168, 50, '#ffe14a', 340);
    write('100%', 188, 262, 112, '#ffe14a', 340);
    write('2026 BATCH', 188, 346, 34, '#ffffff', 300);
    [430, 534].forEach((y) => {
      g.fillStyle = '#f2efb0';
      g.fillRect(78, y - 34, 222, 66);
      g.fillStyle = '#6b7a4a';
      g.fillRect(106, y - 14, 166, 8);
      g.fillRect(136, y + 8, 106, 8);
    });
    for (let r = 0; r < 6; r += 1) {
      const from = r < 3 ? 2 : 0;
      for (let c = from; c < 6; c += 1) {
        const [x, y] = [376 + c * 106, 134 + r * 82];
        g.fillStyle = '#a3222d';
        g.fillRect(x, y, 100, 26);
        g.fillStyle = '#eef1f4';
        g.fillRect(x, y + 28, 66, 44);
        g.fillStyle = '#f0d44a';
        g.fillRect(x + 68, y + 28, 32, 44);
        g.fillStyle = any(['#3f6fb0', '#b0483f', '#4a8a5a', '#6a6f7a']);
        g.fillRect(x + 12, y + 42, 42, 14);
      }
    }
  });

/* Racing driver with both arms up behind the wheel, painted in black and white. */
const makeRacer = () =>
  canvasTexture(384, 512, (g, w) => {
    const c = w / 2;
    const limb = (points, wide, ink) => {
      g.strokeStyle = ink;
      g.lineWidth = wide;
      g.lineJoin = 'round';
      g.lineCap = 'round';
      g.beginPath();
      points.forEach(([x, y]) => g.lineTo(x, y));
      g.stroke();
    };
    [-1, 1].forEach((k) => {
      limb([[c + k * 34, 250], [c + k * 92, 170], [c + k * 142, 66]], 40, '#17181b');
      limb([[c + k * 60, 206], [c + k * 92, 166], [c + k * 134, 78]], 9, '#eef0f1');
      g.fillStyle = '#17181b';
      g.beginPath();
      g.arc(c + k * 148, 46, 26, 0, 6.3);
      g.fill();
    });
    g.fillStyle = '#17181b';
    g.beginPath();
    g.ellipse(c, 314, 72, 98, 0, 0, 6.3);
    g.fill();
    limb([[c - 30, 262], [c, 330], [c + 30, 262]], 9, '#eef0f1');
    limb([[c - 44, 366], [c + 44, 366]], 9, '#eef0f1');
    g.fillStyle = '#eef0f1';
    g.beginPath();
    g.ellipse(c, 166, 46, 54, 0, 0, 6.3);
    g.fill();
    g.strokeStyle = '#17181b';
    g.lineWidth = 9;
    g.stroke();
    g.fillStyle = '#17181b';
    g.fillRect(c - 40, 154, 80, 32);
    // The car round him
    g.beginPath();
    g.moveTo(28, 462);
    g.quadraticCurveTo(66, 386, c - 60, 398);
    g.lineTo(c + 60, 398);
    g.quadraticCurveTo(w - 66, 386, w - 28, 462);
    g.lineTo(w - 44, 496);
    g.lineTo(44, 496);
    g.fill();
    limb([[66, 452], [c - 40, 428], [c, 470], [c + 40, 428], [w - 66, 452]], 10, '#eef0f1');
    [58, w - 58].forEach((x) => {
      g.strokeStyle = '#eef0f1';
      g.lineWidth = 7;
      g.beginPath();
      g.arc(x, 462, 24, 0, 6.3);
      g.stroke();
    });
  });

const makeHub = () =>
  canvasTexture(640, 128, (g, w, h) => {
    g.fillStyle = '#2f72b8';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffffff';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '800 62px Arial, sans-serif';
    g.fillText('ANITS AUTOMOTIVE HUB', w / 2, 50, w - 34);
    g.font = '700 25px Arial, sans-serif';
    g.fillText('DEPARTMENT OF MECHANICAL ENGINEERING', w / 2, 102, w - 60);
  });

/* A crown of folded fan leaves on stalks: potted palms, and the tall palmyras. */
export function fanCrown({ count, stalk, r, up, dead = 0, seg = 18, tint = ['#4f8a34', '#8fbf4a'] }) {
  const pos = [];
  const nor = [];
  const col = [];
  const c = new THREE.Color();
  const v = () => new THREE.Vector3();
  const tri = (list, ink, shine) =>
    list.forEach((q, i) => {
      pos.push(q.x, q.y, q.z);
      nor.push(shine.x, shine.y, shine.z);
      c.set(ink[i]).toArray(col, col.length);
    });
  for (let n = 0; n < count; n += 1) {
    const t = n / (count - 1);
    const turn = n * 2.39996 + rand(-0.2, 0.2);
    const lift = up[0] + (up[1] - up[0]) * t + rand(-0.1, 0.1);
    const old = t > 1 - dead;
    const ink = old ? ['#7d6443', '#a88b5c'] : tint;
    const dir = v().set(Math.cos(turn) * Math.cos(lift), Math.sin(lift), Math.sin(turn) * Math.cos(lift));
    const across = v().set(-Math.sin(turn), 0, Math.cos(turn));
    const long = rand(...stalk);
    const hub = dir.clone().multiplyScalar(long);
    hub.y -= long * long * 0.08;
    // The stalk
    const s = across.clone().multiplyScalar(0.014 + r * 0.012);
    tri([s.clone(), s.clone().negate(), hub.clone().add(s)], [ink[0], ink[0], ink[0]], dir);
    tri([hub.clone().add(s), s.clone().negate(), hub.clone().sub(s)], [ink[0], ink[0], ink[0]], dir);
    // The blade leans out a little more than its stalk
    const out = dir.clone().add(v().set(0, old ? -0.9 : -0.35, 0)).normalize();
    const face = v().crossVectors(across, out).normalize();
    if (face.y < 0) face.negate();
    const size = r * rand(0.86, 1.1);
    const at = (a, d, fold) => {
      const q = hub.clone().addScaledVector(out, Math.cos(a) * d).addScaledVector(across, Math.sin(a) * d).addScaledVector(face, fold);
      q.y -= (d / size) ** 3 * size * (old ? 0.3 : 0.14);
      return q;
    };
    const open = old ? 1.7 : 2.35;
    for (let i = 0; i < seg; i += 1) {
      const [a, b] = [-open + (2 * open * i) / seg, -open + (2 * open * (i + 1)) / seg];
      const reach = size * (1 - 0.2 * Math.abs((a + b) / 2 / open) ** 2) * rand(0.94, 1.04);
      const [p, q] = [at(a, reach * 0.62, 0.02 * size), at(b, reach * 0.62, -0.02 * size)];
      const shine = face.clone().addScaledVector(across, i % 2 ? 0.35 : -0.35).normalize();
      tri([hub, p, q], [ink[0], ink[i % 2], ink[0]], shine);
      tri([p, at((a + b) / 2, reach, 0), q], [ink[i % 2], ink[1], ink[0]], shine);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return geo;
}

export function buildMechSide({ std, track, mobile, plaster, land, green }) {
  const group = new THREE.Group();
  const p = collector();
  const add = (geo, mat, cast = true) => {
    const mesh = new THREE.Mesh(track(geo), mat);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  const kit = wallKit({ std, track, plaster, group });
  const { wall, plain, inner, on, win, finish } = kit;
  const { lily, bush, scrub, hedge, neem, cordyline, blade, taro, mast } = green;
  const picture = (map, light = 0.75) => bounce(std({ map: track(map) }), light);
  const { turf, soil, concrete, sand } = land;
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
  /* Beam running downhill along x, its ends upright. */
  const slant = (x0, x1, y0, y1, h, z, d, colour) => {
    const geo = new THREE.BoxGeometry(x1 - x0, h, d);
    const at = geo.attributes.position;
    for (let i = 0; i < at.count; i += 1) at.setY(i, at.getY(i) + ((y1 - y0) * at.getX(i)) / (x1 - x0));
    p.put(geo, colour, (x0 + x1) / 2, (y0 + y1) / 2, z);
  };
  const flat = (map, w, h, x, y, z, turn = 0, light) => {
    const mesh = add(new THREE.PlaneGeometry(w, h), picture(map, light), false);
    mesh.position.set(x, y, z);
    mesh.rotation.y = turn;
    return mesh;
  };

  // --- Front of Mechanical: open corridors behind a white wall ------------------------------------------------
  const TOP = 15.65;
  {
    const f = on('z', FRONT, 1);
    const spots = [];
    for (let i = 0; i < 7; i += 1) spots.push(4 + i * 3.2);
    let last = 0;
    for (let s = 0; s <= 4; s += 1) {
      const y0 = 0.7 + s * 3.55;
      const [sill, head] = s < 4 ? [y0 + 1.35, y0 + 2.6] : [TOP, TOP];
      f(wall, 0, (last + sill) / 2, 0.15, SIDE * 2, sill - last, 0.3, W);
      last = head;
      if (s === 4) break;
      const mid = (sill + head) / 2;
      f(wall, 0, mid, 0.15, (spots[0] - 0.78) * 2, head - sill, 0.3, W);
      [-1, 1].forEach((k) => {
        spots.forEach((x, i) => {
          const next = i < 6 ? spots[i + 1] - 0.78 : SIDE;
          f(wall, (k * (x + 0.78 + next)) / 2, mid, 0.15, next - x - 0.78, head - sill, 0.3, W);
          f(inner, k * x, mid, 0.02, 1.56, head - sill, 0.02, s ? any(['#8f8674', '#857c6b', '#988f7c']) : '#45423d');
          f(inner, k * x, head - 0.09, 0.05, 1.56, 0.18, 0.08, s ? '#6d6557' : '#2c2a27');
          if (s && Math.random() < 0.5) f(inner, k * x + rand(-0.4, 0.4), mid - 0.15, 0.04, 0.6, head - sill - 0.3, 0.03, any(['#6b5138', '#5d6468', '#776c5a']));
          f(plain, k * x, sill + 0.01, 0.17, 1.56, 0.03, 0.32, '#d8d4c8');
        });
      });
      // Slab edge over the openings, painted red and blue by turns
      f(wall, 0, y0 + 2.86, 0.4, SIDE * 2, 0.13, 0.22, W);
      f(plain, 0, y0 + 2.87, 0.5, SIDE * 2, 0.12, 0.05, s % 2 ? RED : BLUE);
    }
    f(plain, 0, 14.98, 0.32, SIDE * 2, 0.09, 0.06, BLUE);
    f(plain, 0, TOP - 0.03, 0.17, SIDE * 2, 0.07, 0.4, '#dcd8cd');
    // Rain stains, pipes and conduits
    for (let i = 0; i < 80; i += 1) {
      const h = rand(0.06, 0.4);
      f(plain, rand(-26, 26), TOP - 0.06 - h / 2, 0.303, rand(0.05, 0.6), h, 0.006, any(['#d3cfc4', '#c2beb2', '#dedacf']));
    }
    [-13.3, -23.9, 22.3].forEach((x) => p.bar([x, 0.2, FRONT + 0.4], [x, 14.8, FRONT + 0.4], 0.055, '#e4e0d6', { seg: 7 }));
    f(wall, 0, 0.3, 0.2, SIDE * 2, 0.6, 0.42, '#d9d2c2');
  }

  // --- Entrance tower ---------------------------------------------------------------------------------------------
  const OUT = 3.2;
  const H = 2.05;
  const FACE = FRONT + OUT;
  {
    const f = on('z', FRONT, 1);
    const band = (y0, y1) => f(wall, 0, (y0 + y1) / 2, OUT - 0.13, H * 2, y1 - y0, 0.26, W);
    band(4.44, 6.9);
    band(8.56, 10.3);
    band(12.27, 13.8);
    [-1, 1].forEach((k) => f(wall, k * (H - 0.17), 6.9, OUT - 0.19, 0.34, 13.8, 0.4, W));
    // Landings, their ceilings and the walls behind
    [[4.2, 0.4], [5.9, 0.2], [8.45, 0.2], [9.47, 0.2], [12.4, 0.24]].forEach(([y, h]) => f(wall, 0, y, OUT / 2, H * 2 - 0.1, h, OUT - 0.1, '#e9e2d3'));
    f(wall, 0, 13.05, OUT / 2, H * 2 - 0.1, 0.1, OUT - 0.1, '#a29a8e');
    [[7.2, 2.5], [10.9, 2.8]].forEach(([y, h]) => f(inner, 0, y, 0.34, H * 2, h, 0.06, '#cdbfa9'));
    // CHEM side: open at the ground floor, with a rail
    const s = on('x', -H, -1);
    s(wall, FRONT + OUT / 2, 9, -0.12, OUT, 9.6, 0.24, W);
    s(wall, FRONT + 0.3, 2.2, -0.12, 0.6, 4.4, 0.24, W);
    s(wall, FRONT + OUT / 2, 0.38, -0.12, OUT, 0.76, 0.24, W);
    [1.2, 1.62].forEach((y) => p.bar([-H + 0.12, y, FRONT + 0.6], [-H + 0.12, y, FACE - 0.3], 0.022, '#4a5d86', { seg: 7 }));
    // EEE side at the ground floor, and the maroon dado round the porch
    on('x', H, 1)(wall, FRONT + OUT / 2, 2.2, -0.12, OUT, 4.4, 0.24, '#efe6d3');
    const M = '#6a3040';
    [-1, 1].forEach((k) => {
      p.box(0.36, 0.9, 0.42, k * (H - 0.17), 1.2, FACE - 0.19, M);
      p.box(0.02, 0.9, OUT - 0.7, k * (H - 0.25), 1.2, FRONT + OUT / 2, k > 0 ? M : W);
    });
    f(wall, 0, 0.38, OUT / 2, H * 2 - 0.3, 0.76, OUT, '#b9ad99');
    f(inner, 0, 2.6, 0.36, H * 2, 3.7, 0.06, '#e3d5b8');
    f(inner, 0, 1.2, 0.4, H * 2, 0.9, 0.02, M);
    f(plain, 0, 3.35, 0.44, H * 2, 0.12, 0.12, BLUE);
    f(inner, 0.12, 2.0, 0.42, 1.9, 2.5, 0.02, '#352f28');
    f(inner, 0.12, 2.0, 0.44, 1.1, 2.2, 0.02, '#7c6a4e');
    f(plain, 1.45, 2.2, 0.44, 0.52, 0.5, 0.04, '#2a2b2e');
    f(plain, -1.42, 2.1, 0.44, 0.6, 0.9, 0.04, '#d9d3c4');
    plain.push([0, 4.0, FRONT + 1.7, 1.2, 0.05, 0.09, '#ffffff']);
    // Steps of black granite
    for (let i = 0; i < 5; i += 1) {
      const y = 0.76 - i * 0.145;
      wall.push([0, y / 2, FACE + 0.15 + i * 0.3, H * 2 + 0.7, y, 0.32, '#33343a']);
      plain.push([0, y - 0.012, FACE + 0.3 + i * 0.3, H * 2 + 0.72, 0.03, 0.03, '#8a8c92']);
    }
    // Boards, light, rails
    flat(makeResults(), 3.94, 2.02, 0, 6.86, FACE + 0.05);
    p.box(3.98, 2.06, 0.04, 0, 6.86, FACE + 0.02, '#26253f');
    flat(makeName(['DEPT. OF', 'MECHANICAL ENGG'], 1.03), 4.9, 1.36, 0.06, 5.16, FACE + 0.065);
    p.box(4.94, 1.4, 0.06, 0.06, 5.16, FACE + 0.03, '#3f57a6');
    p.box(0.24, 0.24, 0.16, -0.05, 9.62, FACE + 0.08, '#f1f0ea');
    p.bar([-H, 9.66, FACE + 0.02], [-0.1, 9.66, FACE + 0.02], 0.016, '#c9c5ba', { seg: 5 });
    const rail = (y0, y1, x0, x1, z) => {
      p.bar([x0, y0, z], [x1, y1, z], 0.028, '#5674a8', { seg: 7 });
      const n = Math.max(1, Math.round(Math.abs(x1 - x0) / 2));
      for (let i = 0; i <= n; i += 1) {
        const [x, y] = [x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n];
        p.bar([x, y - 0.3, z], [x, y, z], 0.02, '#5674a8', { seg: 6 });
      }
    };
    rail(14.1, 14.1, -H + 0.1, H - 0.1, FACE - 0.13);
    rail(10.56, 10.56, -H + 0.3, H - 0.3, FACE - 0.13);

    // --- The ramp climbing beside it, in long flights ------------------------------------------------------------------
    const [A, B, FALL] = [H - 0.02, 17.4, 1.5];
    const drop = (x) => (FALL * (x - A)) / (B - A);
    [[13.03, 1.5], [9.43, 1.74], [6.0, 1.74]].forEach(([y, h], i) => {
      slant(A, B, y, y - FALL, h, FACE - 0.13, 0.24, W);
      slant(A, B, y - 0.6, y - FALL - 0.6, 0.18, FACE - 0.9, 1.6, '#d9d0bf');
      if (i) rail(y + h / 2 + 0.24, y + h / 2 + 0.24 - FALL, A, B, FACE - 0.13);
      // The flight behind climbs the other way
      if (i) slant(A, B, y + 0.2, y + 1.98, 0.95, FRONT + 1.5, 0.16, '#fbf6ea');
      if (i === 2) slant(A, B, y - 0.9, y - 0.9 - FALL, 0.1, FACE - 0.1, 0.32, RED);
    });
    rail(14.08, 14.08 - FALL, A, B, FACE - 0.13);
    inner.push([(A + B) / 2, 7.6, FRONT + 0.36, B - A, 8.4, 0.05, '#d3c7b2']);
    [5.9, 9.75, 13.6, B - 0.2].forEach((x) => {
      const y = 13 - drop(x);
      wall.push([x, y / 2, FACE - 0.2, 0.42, y, 0.4, W], [x, y / 2, FRONT + 1.5, 0.3, y, 0.3, '#f1ebde']);
    });
    wall.push([(A + B) / 2, 1.75, FACE - 0.16, B - A, 3.5, 0.26, W], [(A + B) / 2, 0.25, FACE - 0.1, B - A, 0.5, 0.36, '#cfc8b8']);
    inner.push([15.5, 1.9, FACE - 0.01, 1.5, 1.2, 0.05, '#3c3a36'], [11.6, 1.9, FACE - 0.01, 1.5, 1.2, 0.05, '#3c3a36']);
    // Old boards leaning on the wall below
    [[3.6, 1.1, 1.3], [5.2, 0.8, 1.0], [6.3, 1.2, 0.8]].forEach(([x, w, h], i) => p.box(w, h, 0.04, x, h / 2 + 0.1, FACE + 0.3, ['#c9ced2', '#3f4348', '#8d9296'][i], { rot: [-0.24, 0, 0] }));
  }

  // --- The wings: white bays between ribs, red and blue ledges, brick red corners ----------------------------------------
  /* from..to along the face, `edge` the end with the red corner. */
  const flank = (f, from, to, edge, busy, bare = false) => {
    const way = Math.sign(from + to - 2 * edge);
    const long = Math.abs(to - from);
    const mid = (from + to) / 2;
    const proud = (list, a, b, out, ...rest) => f(list, a, b, out + 0.12, ...rest); // windows sit on the skin
    const u = (t) => edge + way * t;
    f(wall, mid, TOP / 2, 0.06, long, TOP, 0.12, '#f8f4ea');
    const n = Math.max(2, Math.round((long - 2.3) / 3.1));
    const bay = (long - 2.3) / n;
    const m = u((long + 2.3) / 2);
    f(wall, m, TOP - 0.1, 0.22, long - 2.3, 0.2, 0.44, W);
    f(plain, m, TOP - 0.05, 0.45, long - 2.3, 0.09, 0.03, BLUE);
    for (let s = 0; s < 4; s += 1) {
      const y0 = 0.7 + s * 3.55;
      const [sill, head] = [y0 + 0.9, y0 + 2.35];
      f(wall, m, head + 0.14, 0.3, long - 2.3, 0.13, 0.5, W);
      f(plain, m, head + 0.14, 0.56, long - 2.3, 0.14, 0.03, RED);
      if (s) {
        f(wall, m, sill - 0.15, 0.24, long - 2.3, 0.12, 0.4, W);
        f(plain, m, sill - 0.15, 0.45, long - 2.3, 0.13, 0.03, BLUE);
      }
      for (let i = 0; i < n; i += 1) {
        const c = 2.3 + bay * (i + 0.5);
        if (s && busy[i % busy.length]) win(proud, u(c - 0.2), (sill + head) / 2 + 0.06, 1.45, head - sill - 0.14);
        else if (s) f(plain, u(c), (sill + head) / 2, 0.126, bay - 0.7, head - sill - 0.2, 0.012, '#f3edde');
        // Shallow sunk panel over every window
        const top = s < 3 ? sill + 3.55 - 0.3 : TOP - 0.3;
        const h = top - head - 0.6;
        f(plain, u(c), (top + head + 0.3) / 2, 0.126, bay - 1.1, h, 0.012, '#e9e2d2');
        f(plain, u(c), (top + head + 0.3) / 2 - 0.03, 0.134, bay - 1.2, h - 0.1, 0.012, '#f6f2e6');
        if (!s && !bare && i) win(proud, u(c), 2.05, 1.5, 1.15);
      }
    }
    for (let i = 0; i <= n; i += 1) f(wall, u(2.3 + bay * i), TOP / 2, 0.22, 0.34, TOP, 0.42, W);
    f(wall, u(1.1), 7.95, 0.24, 2.3, 15.9, 0.6, BRICK);
    for (let y = 1.7; y < 15.9; y += 1.78) f(plain, u(1.1), y, 0.546, 2.32, 0.045, 0.014, GROOVE);
  };
  const shutter = (k, z) => {
    const f = on('x', k * SIDE, -k);
    f(plain, z, 1.65, 0.16, 2.2, 2.5, 0.08, '#2f6fb4');
    for (let y = 0.5; y < 2.85; y += 0.13) f(plain, z, y, 0.205, 2.2, 0.03, 0.02, '#255a96');
    f(wall, z, 0.2, 0.3, 2.5, 0.4, 0.5, '#d8b98c');
  };
  [-1, 1].forEach((k) => {
    flank(on('x', k * SIDE, -k), FRONT + 0.3, TIP, TIP, k < 0 ? [1, 0, 1, 1] : [1, 1, 0, 1], k > 0);
    flank(on('z', TIP, 1), k * SIDE, k * FAR, k * SIDE, [1, 1]);
    p.box(0.5, 15.9, 2.4, k * (SIDE - 0.1), 7.95, TIP - 1, BRICK);
    shutter(k, TIP - 3.75);
    p.bar([k * (SIDE - 0.62), 0.2, TIP - 2.35], [k * (SIDE - 0.62), 15.4, TIP - 2.35], 0.055, '#a5382f', { seg: 7 });
  });

  // --- Ground --------------------------------------------------------------------------------------------------------------
  const DEPT = -95.25; // ends of CHEM and EEE
  const NORTH = ROAD.z + ROAD.w / 2 + 0.12;
  const SOUTH = ROAD.z - ROAD.w / 2 - 0.12;
  const PAD = [-107.45, -112.9]; // slate way in, from the walk to the amphitheatre
  strip(-FAR, DEPT, -PATH - 0.1, -98.95, 0.068, turf);
  strip(-6, -96.2, -26, -98.95, 0.085, soil);
  strip(-FAR, -98.95, -26, TIP, 0.066, soil);
  strip(-5.4, -96.4, -PATH - 0.1, PAD[0], 0.073, turf);
  strip(-5.4, -97.4, -2.75, PAD[0], 0.089, soil);
  strip(-6.2, PAD[1], -PATH - 0.1, FRONT, 0.073, turf);
  strip(PATH, DEPT, 44.75, NORTH, 0.066, turf);
  strip(8, DEPT, 42.6, NORTH - 0.9, 0.084, soil);
  lay([[PATH - 0.05, -96.6], [PATH + 2.4, NORTH + 0.1], [4.9, NORTH], [4.9, SOUTH], [PATH - 0.05, SOUTH - 0.6]], concrete, 0.1005);
  strip(PATH + 0.1, SOUTH, 22.8, -105, 0.073, turf);
  strip(PATH + 0.1, -105, 6.6, FACE, 0.074, soil);
  lay([[6.6, -104.6], [13, -104.2], [21, -103.9], [26.3, TIP], [26.3, FRONT], [6.6, FRONT]], sand, 0.09);
  strip(26.6, SOUTH, 44.8, TIP, 0.08, soil);
  lay([[21.4, SOUTH + 0.35], [27.4, SOUTH + 0.1], [26.4, TIP], [25.6, -109.4], [19.6, -109.4], [17.6, -104.6], [20.6, SOUTH - 1.2]], sand, 0.112); // the garage yard, open to the road
  steps(p, bend([[PATH + 2.2, -96.6], [5.2, NORTH, 0.8], [41.6, NORTH]]));
  // The kerb swings out into the road round the palms, and stops at the garage yard
  const swing = (off) => bend([[16.6, SOUTH + off], [17.6, SOUTH + 1.05 + off, 0.9], [21.6, SOUTH + 1.05 + off, 0.9], [22.3, SOUTH + off]]);
  lay([[16.6, SOUTH], ...swing(0), [22.3, SOUTH - 1.4], [16.6, SOUTH - 1.4]], soil, 0.118);
  steps(p, [...bend([[PATH, FACE + 1.7], [PATH, SOUTH, 0.35], [16.6, SOUTH]]), ...swing(0).slice(1)]);
  steps(p, [[27.2, SOUTH - 0.5], [27.8, SOUTH], [41.6, SOUTH]]);
  line(p, [[43, NORTH - 0.3], [5.4, NORTH - 0.3]], 0);
  line(p, [[43, SOUTH + 0.3], [22.4, SOUTH + 0.3], ...swing(0.3).reverse(), [5.4, SOUTH + 0.3]], 0);
  // Bare concrete blocks round both corners where it meets the side road
  castle(p, bend([[41.6, NORTH], [44.8, NORTH, 1.7], [44.8, NORTH + 2.4]]));
  castle(p, bend([[41.6, SOUTH], [44.8, SOUTH, 1.7], [44.8, SOUTH - 2.6]]));
  for (let i = 0; i < 16; i += 1) {
    const [x, z, a] = [rand(-1.6, 4), rand(-101.5, -97), rand(0, 3.1)];
    p.box(rand(0.4, 1.3), 0.005, 0.018, x, 0.104, z, '#8b7c69', { rot: [0, a, 0] });
  }

  // --- The amphitheatre -------------------------------------------------------------------------------------------------------
  const FL = 0.36; // its slate floor
  const slate = worldMapped(std({ map: track(makeSlate()) }));
  slate.color.setRGB(2.5, 2.02, 1.62);
  const [EAST, WEST] = [-5.75, -25.95]; // ends of the floor
  const LIP = -107.35; // edge of the ledge under the seats
  const SEAT = { z: -106.45, d: 0.69, y: FL + 0.6, rise: 0.25, n: 11 };
  const BACK = SEAT.z + SEAT.d * SEAT.n;
  wall.push([(EAST + WEST) / 2, FL / 2 - 0.01, (LIP - 113.95) / 2, EAST - WEST, FL - 0.02, 113.95 + LIP, '#8a9097']);
  strip(EAST, LIP, WEST, -113.95, FL, slate);
  strip(-PATH - 0.12, PAD[0], EAST, PAD[1], 0.112, slate);
  p.box(0.16, 0.13, PAD[0] - PAD[1], -PATH - 0.12, 0.065, (PAD[0] + PAD[1]) / 2, NIGHT);
  // Two black granite steps up from the way in
  [[0.28, 0.24], [0, FL + 0.012]].forEach(([d, y]) => {
    p.box(0.34, y, PAD[0] - PAD[1], EAST + d, y / 2, (PAD[0] + PAD[1]) / 2, NIGHT);
    p.box(0.02, 0.018, PAD[0] - PAD[1], EAST + d + 0.175, y - 0.02, (PAD[0] + PAD[1]) / 2, '#74777d');
  });

  // Red stairs and blocks of seats by turns, from the walk to the wing
  const COLS = [['stair', -5.65, -7.2], ['seats', -7.2, -14.75], ['stair', -14.75, -16.45], ['seats', -16.45, -23.75], ['stair', -23.75, -25.3]];
  COLS.forEach(([kind, x1, x0]) => {
    const [mid, wide] = [(x0 + x1) / 2, x1 - x0];
    const lipTop = FL + 0.17;
    const depth = SEAT.z - LIP;
    p.box(wide, 0.17, depth, mid, FL + 0.085, LIP + depth / 2, kind === 'stair' ? CARPET : LILAC);
    if (kind === 'stair') p.box(wide, 0.172, 0.02, mid, FL + 0.086, LIP - 0.004, '#c9222e');
    for (let i = 0; i < SEAT.n; i += 1) {
      const z = SEAT.z + SEAT.d * (i + 0.5);
      if (kind === 'stair') {
        const y = lipTop + 0.2 + SEAT.rise * i;
        p.box(wide, SEAT.rise, SEAT.d, mid, y - SEAT.rise / 2, z, CARPET);
        p.box(wide, SEAT.rise - 0.02, 0.012, mid, y - SEAT.rise / 2 - 0.01, z - SEAT.d / 2 - 0.004, '#c9222e');
      } else {
        const y = SEAT.y + SEAT.rise * i;
        const h = i ? SEAT.rise + 0.24 : 0.46;
        // Black paint below, worn to the plaster in the upper rows
        const ink = i < 6 ? ['#343235', '#3a383a', '#312f32'][i % 3] : ['#6a5f57', '#74685d', '#655a52'][i % 3];
        p.box(wide, h, SEAT.d + 0.02, mid, y - h / 2, z, ink);
        p.box(wide - 0.04, 0.008, SEAT.d - 0.16, mid, y + 0.002, z + 0.03, i < 6 ? '#474548' : '#87796c');
        p.box(wide, 0.02, 0.03, mid, y - 0.008, z - SEAT.d / 2 + 0.002, i < 6 ? '#6b696d' : '#978879');
        [x0, x1].forEach((x, e) => p.box(0.02, h, SEAT.d, x + (e ? 0.004 : -0.004), y - h / 2, z, i < 6 ? '#6b1f29' : '#7a3a3a'));
      }
    }
  });
  // Pale pink wall along the back, and the stepped white walls at the ends
  const topSeat = SEAT.y + SEAT.rise * (SEAT.n - 1);
  wall.push([-14.7, (topSeat + 0.8) / 2, BACK + 0.12, 18.2, topSeat + 0.8, 0.24, '#ead6ca']);
  for (let x = -8; x > -23; x -= 4.1) plain.push([x, topSeat + 0.42, BACK - 0.005, 0.2, 0.07, 0.02, '#8d7468']);
  for (let i = 0; i < 5; i += 1) {
    const z = SEAT.z + (SEAT.d * SEAT.n * (i + 0.5)) / 5;
    const long = (SEAT.d * SEAT.n) / 5 + 0.01;
    const y = SEAT.y + SEAT.rise * (i * 2.2 + 1.7);
    wall.push([-5.5, y / 2, z, 0.3, y, long, W], [-5.5, y + 0.02, z, 0.34, 0.05, long, '#c3c4cd']);
    wall.push([-25.42, (y - 0.5) / 2, z, 0.26, y - 0.5, long, '#d9cfca'], [-25.42, y - 0.48, z, 0.3, 0.05, long, LILAC]);
  }
  wall.push([-5.5, 2.5, BACK + 0.45, 0.42, 5.0, 1.1, W]);
  p.box(0.3, 0.7, 0.02, -5.5, 4.55, BACK - 0.11, '#5b5d62');
  // Low walls either side of the way in
  wall.push([-5.62, 0.62, LIP + 0.5, 0.62, 1.24, 0.95, '#e8e9ee'], [-5.62, 1.26, LIP + 0.5, 0.66, 0.05, 0.99, LILAC]);
  wall.push([-5.9, 0.42, PAD[1] - 0.45, 0.95, 0.84, 0.85, '#e4e6ec'], [-5.9, 0.86, PAD[1] - 0.45, 0.99, 0.05, 0.89, LILAC]);
  wall.push([(EAST + WEST) / 2, 0.36, -114.05, EAST - WEST, 0.72, 0.24, LILAC], [WEST - 0.1, 0.4, -110.6, 0.24, 0.8, 6.6, LILAC]);
  strip(-6.2, -114.15, -26.3, FRONT, 0.09, soil);

  // Stage: cream tiles edged with granite, two steps round it, the emblem wall behind
  const ST = { x0: -20.3, x1: -10.5, z0: -109.65, z1: -113.55 };
  {
    const mx = (ST.x0 + ST.x1) / 2;
    const w = ST.x1 - ST.x0;
    const d = ST.z0 - ST.z1;
    // One lower step at the ends only
    [-1, 1].forEach((k) => {
      p.box(0.36, 0.17, d, mx + k * (w / 2 + 0.18), FL + 0.085, (ST.z0 + ST.z1) / 2, NIGHT);
      p.box(0.012, 0.012, d, mx + k * (w / 2 + 0.36), FL + 0.172, (ST.z0 + ST.z1) / 2, '#8b8e94');
    });
    p.box(w, 0.35, d, mx, FL + 0.175, (ST.z0 + ST.z1) / 2, '#232327');
    // Small vents along the front, joints in the granite
    [-3.4, 0.1, 3.5].forEach((t) => {
      p.box(0.4, 0.13, 0.02, mx + t, FL + 0.19, ST.z0 + 0.004, '#cfc8b8');
      p.box(0.32, 0.07, 0.02, mx + t, FL + 0.19, ST.z0 + 0.012, '#6f6a60');
    });
    for (let t = -w / 2 + 1.3; t < w / 2; t += 1.45) p.box(0.012, 0.34, 0.01, mx + t, FL + 0.175, ST.z0 + 0.003, '#55575d');
    p.box(w, 0.012, 0.02, mx, FL + 0.35, ST.z0, '#8b8e94');
    p.box(w - 0.9, 0.012, d - 0.45, mx, FL + 0.354, (ST.z0 + ST.z1) / 2 - 0.225, '#e9e4d6');
    for (let x = ST.x0 + 0.45; x < ST.x1; x += 1.11) p.box(0.008, 0.004, d - 0.45, x, FL + 0.361, (ST.z0 + ST.z1) / 2 - 0.225, '#cfc9ba');
    for (let z = ST.z1 + 0.6; z < ST.z0 - 0.4; z += 0.8) p.box(w - 0.9, 0.004, 0.008, mx, FL + 0.361, z, '#cfc9ba');
    // Granite posts with cream panels between them
    const base = FL;
    const high = 3.35;
    const z = ST.z1 - 0.3;
    p.box(8.8, high, 0.36, mx, base + high / 2, z, '#26272b');
    let x = mx + 4.4;
    [['post', 0.74], ['panel', 1.58], ['post', 0.83], ['panel', 2.5], ['post', 0.84], ['panel', 1.57], ['post', 0.74]].forEach(([kind, wide]) => {
      const at = x - wide / 2;
      x -= wide;
      if (kind === 'panel') {
        const [low, tall] = [0.36, high - 0.36 - 0.12];
        p.box(wide, tall, 0.05, at, base + low + tall / 2, z + 0.2, '#f2ecdc');
        [low, low + tall].forEach((y) => p.box(wide, 0.018, 0.06, at, base + y, z + 0.2, '#9a9da2'));
        // Joints of the cream tiles
        for (let i = 1; i < 5; i += 1) p.box(wide, 0.005, 0.052, at, base + low + (tall * i) / 5, z + 0.2, '#dcd4c0');
        const across = wide > 2 ? 4 : 3;
        for (let i = 1; i < across; i += 1) p.box(0.005, tall, 0.052, at - wide / 2 + (wide * i) / across, base + low + tall / 2, z + 0.2, '#dcd4c0');
      } else {
        p.box(wide, high + 0.08, 0.56, at, base + high / 2 + 0.04, z, NIGHT);
        p.box(wide + 0.01, 0.012, 0.57, at, base + high * 0.52, z, '#5c5f66');
        // Polished stone: the sky lies in the upper slab, the seats in the lower
        p.box(wide * 0.98, high * 0.44, 0.012, at, base + high * 0.27, z + 0.281, '#2d2e33');
        p.box(wide * 0.98, high * 0.12, 0.012, at, base + high * 0.86, z + 0.281, '#34363c');
      }
    });
    const disc = add(new THREE.CircleGeometry(0.88, 64), picture(makeEmblem(), 0.85), false);
    disc.position.set(mx, base + 1.86, z + 0.292);
    p.put(new THREE.CylinderGeometry(0.89, 0.89, 0.06, 64), '#3a4d78', mx, base + 1.86, z + 0.258, { rot: [Math.PI / 2, 0, 0] });
  }

  // Chalk rangoli on the slate
  {
    const sheet = std({ map: track(makeChalk()), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    [
      [-3.95, 0.114, -110.1, 2.5, 0, 0.1], [-2.9, 0.114, -112.1, 1.1, 3, 1], [-3, 0.114, -108.3, 1, 3, 2.4],
      [-8.4, FL + 0.003, -108.9, 2.2, 1, 0.35], [-9.1, FL + 0.003, -111.6, 1.0, 3, 0], [-12.3, FL + 0.003, -108.35, 1.6, 0, 0.6],
      [-15.6, FL + 0.003, -108.4, 1.75, 2, 0], [-19.3, FL + 0.003, -108.35, 1.6, 1, 0.3], [-22.4, FL + 0.003, -109.2, 1.3, 3, 1.4], [-22.2, FL + 0.003, -111.4, 1.2, 3, 0.2],
    ].forEach(([x, y, z, size, k, turn]) => {
      const geo = new THREE.PlaneGeometry(size, size);
      const uv = geo.attributes.uv;
      for (let i = 0; i < 4; i += 1) uv.setXY(i, uv.getX(i) / 2 + (k % 2) / 2, uv.getY(i) / 2 + (k < 2 ? 0.5 : 0));
      geo.rotateX(-Math.PI / 2).rotateY(turn);
      const mesh = add(geo, sheet, false);
      mesh.position.set(x, y, z);
    });
  }

  // Poles in green foil with a ribbon between them, across the way in
  {
    const [z0, z1, x] = [-107.95, -112.35, -5.05];
    [z0, z1].forEach((z, i) => {
      const lean = i ? -0.04 : 0.1;
      p.bar([x, 0.1, z], [x, 3.25 - i * 0.3, z + lean], 0.052, '#5fae2c', { r2: 0.045, seg: 9 });
      for (let y = 0.7; y < 2.9; y += 0.17) p.box(0.1, rand(0.03, 0.08), 0.1, x, y, z + (lean * y) / 3, any(['#8fd646', '#4c9a24', '#a9e063']), { rot: [rand(-0.5, 0.5), rand(0, 1.5), 0] });
      if (!i) p.bar([x, 3.2, z + lean], [x, 3.55, z + lean * 1.1], 0.05, '#8a6a45', { seg: 8 });
      p.lathe([[0.24, 0], [0.27, 0.2], [0.25, 0.42], [0.29, 0.5], [0.1, 0.52]], x, 0.11, z, '#1f8f8f', { seg: 9 });
      for (let k = 0; k < 14; k += 1) p.box(0.12, 0.1, 0.03, x + Math.cos(k * 1.3) * 0.25, 0.2 + (k % 4) * 0.1, z + Math.sin(k * 1.3) * 0.25, any(['#37b9b6', '#157a7c', '#6ad6d0']), { rot: [rand(-0.6, 0.6), -k * 1.3 + 1.57, 0] });
    });
    const n = 12;
    const at = (i) => [x, 1.36 - Math.sin((i / n) * Math.PI) * 0.13, z0 + ((z1 - z0) * i) / n];
    for (let i = 0; i < n; i += 1) {
      const [a, b] = [at(i), at(i + 1)];
      p.box(0.008, 0.06, Math.hypot(b[1] - a[1], b[2] - a[2]) + 0.01, x, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, '#d3202e', { rot: [Math.atan2(b[1] - a[1], a[2] - b[2]), 0, 0] });
    }
  }

  // Table, bench and dark board by the wing
  p.box(1.9, 0.04, 0.95, -22.6, FL + 0.78, -112.55, '#a9796a', { rot: [0, 0.12, 0] });
  p.box(1.75, 0.05, 0.5, -22.62, FL + 0.82, -112.38, '#b8823f', { rot: [0, 0.12, 0] });
  [[-0.8, -0.36], [0.8, -0.36], [-0.8, 0.36], [0.8, 0.36]].forEach(([a, b]) => p.box(0.07, 0.76, 0.07, -22.6 + a, FL + 0.38, -112.55 + b, '#c9b692'));
  p.box(1.6, 0.05, 0.06, -22.6, FL + 0.2, -112.55, '#c9b692');
  p.box(0.42, 0.05, 1.7, -25.2, FL + 0.45, -110.4, '#c2a06a');
  [-0.7, 0.7].forEach((d) => p.box(0.36, 0.44, 0.06, -25.2, FL + 0.22, -110.4 + d, '#b08f5c'));
  on('x', -SIDE, 1)(plain, -111.2, 1.95, 0.5, 2.2, 1.5, 0.05, '#25282b');
  on('x', -SIDE, 1)(plain, -111.2, 1.95, 0.47, 2.34, 1.64, 0.05, '#5d5148');

  // Pots: [x, y, z, colour, plant]
  const palmAt = [];
  [
    [-6.2, FL + 0.17, -107.0, '#d6b45c', 'cord'], [-6.75, 0.36 + 0.62, -105.2, '#3f6f92', 'broad'], [-6.0, 2.0, -102.4, '#b5533c', 'cord'], [-6.3, 3.15, -99.6, '#d6b45c', 'lime'],
    [-7.65, FL + 0.17, -106.9, '#e0bd62', 'cord'],
    [-15.6, FL + 0.17, -106.95, '#cf9c78', 'spot'], [-15.6, 1.23, -104.72, '#cf9c78', 'spot'], [-15.6, 2.0, -102.65, '#b5533c', 'cord'], [-15.6, 2.98, -99.85, '#e0bd62', 'lime'],
    [-23.35, FL + 0.17, -106.95, '#c9a86a', 'cord'], [-24.6, 0.98, -105.4, '#3f6f92', 'broad'], [-24.6, 2.98, -99.9, '#eae6da', 'lime'], [-25.0, FL, -107.8, '#e0a83c', 'money'], [-25.45, FL, -109.0, '#2f4f94', 'broad'],
    [-9.7, FL, -113.2, '#e0bd62', 'cord'], [-21.1, FL, -113.3, '#2f4f94', 'cord'], [-5.75, 0.88, -113.35, '#d9d6cc', 'lime'], [-5.65, 1.28, -106.9, '#e0bd62', 'money'],
    [-14.2, 3.45, -99.1, '#4f7fb4', 'cord'],
  ].forEach(([x, y, z, ink, plant]) => {
    p.lathe([[0, 0], [0.13, 0], [0.2, 0.1], [0.21, 0.2], [0.17, 0.29], [0.2, 0.32], [0.17, 0.32], [0.16, 0.27], [0, 0.27]], x, y, z, ink, { seg: 16 });
    p.ring(0.19, 0.012, x, y + 0.24, z, '#7d5a3a', { rot: [Math.PI / 2, 0, 0], tube: 4, seg: 16 });
    const top = y + 0.26;
    if (plant === 'cord') {
      const tone = any(['#8fb552', '#a9c765', '#7ba34a']);
      p.bar([x, top - 0.02, z], [x + 0.03, top + 0.3, z], 0.014, '#8a7a5c', { seg: 5 });
      blade(x + 0.03, top + 0.2, z, 1.15, tone);
      lily(x + 0.03, top + 0.14, z, 0.6, tone);
    } else if (plant === 'broad') for (let i = 0; i < 2; i += 1) taro(x, top, z, 1.15);
    else if (plant === 'lime') {
      p.bar([x, top, z], [x, top + 0.95, z], 0.04, '#6d5c3c', { seg: 6 });
      bush(x, top + 0.02, z, 0.24, 0.52, ['#e2df36', '#cfd83a', '#f0e84a', '#b9cc36'], 100);
    } else {
      const tone = plant === 'spot' ? ['#8fbf5a', '#b5d07a', '#6fa344'] : ['#6fae3c', '#93c44e', '#559332'];
      bush(x, top - 0.04, z, 0.3, 0.42, tone, 75);
      taro(x, top + 0.1, z, 0.75);
    }
  });
  // Fan palms in square grey tubs on the corners of the stage
  [[ST.x1 - 0.35, FL + 0.35, ST.z0 - 0.35], [ST.x0 + 0.35, FL + 0.35, ST.z0 - 0.35], [ST.x1 - 0.4, FL + 0.35, ST.z1 + 0.5], [-24.7, FL, -109.9]].forEach(([x, y, z], i) => {
    p.put(new THREE.CylinderGeometry(0.4, 0.28, 0.5, 4, 1).rotateY(Math.PI / 4), '#6f6e67', x, y + 0.25, z);
    p.box(0.62, 0.07, 0.62, x, y + 0.5, z, '#7d7c74');
    p.box(0.5, 0.02, 0.5, x, y + 0.545, z, '#4a3626');
    p.bar([x, y + 0.5, z], [x, y + 0.82, z], 0.055, '#5f4a34', { r2: 0.04, seg: 8 });
    palmAt.push([x, y + 0.76, z, rand(0.92, 1.12), i * 1.3]);
  });

  // --- The automotive hub against the wing on the EEE side -------------------------------------------------------------------------
  {
    const [x0, z0, z1] = [20.0, -109.4, FRONT + 0.4];
    const [low, high] = [3.72, 4.25]; // the shed leans on the wing
    const f = on('x', x0, -1);
    const [mid, long] = [(z0 + z1) / 2, z0 - z1];
    wall.push([(x0 + SIDE) / 2, low / 2, mid, SIDE - x0, low, long, '#b3aa9d']);
    const slope = Math.atan2(high - low, SIDE - x0);
    p.box(SIDE - x0, 0.56, 0.16, (x0 + SIDE) / 2, low - 0.02, z0 - 0.08, '#b3aa9d', { rot: [0, 0, slope] });
    // Blue sheet roof
    {
      const [wide, cx] = [SIDE - x0 + 1.1, (x0 + SIDE) / 2 - 0.5];
      const y = (low + high) / 2 + 0.3 - 0.5 * Math.tan(slope);
      const tilt = { rot: [0, 0, slope] };
      p.box(wide, 0.05, long + 0.9, cx, y, mid + 0.2, '#3f86c6', tilt);
      p.box(wide, 0.02, long + 0.9, cx, y - 0.04, mid + 0.2, '#8f8d86', tilt); // bare metal from below
      for (let z = z1 - 0.2; z < z0 + 0.6; z += 0.24) p.box(wide, 0.035, 0.07, cx, y + 0.035, z, '#5a9bd4', tilt);
      // Purlins showing under the edge, brackets along the open side
      [-2.6, -1.3, 0, 1.3, 2.6].forEach((t) => p.box(0.06, 0.09, 0.5, cx + 0.5 + t, y - 0.1 + (0.5 + t) * Math.tan(slope), z0 + 0.25, '#4a4a48'));
      for (let z = z0 - 0.3; z > z1; z -= 1.3) p.bar([x0, low - 0.35, z], [x0 - 0.95, low - 0.12, z], 0.03, '#4a4a48', { seg: 5 });
    }
    [-116.1, -114.5, -112.9].forEach((z) => win(f, z, 1.65, 0.95, 1.05));
    f(plain, -109.95, 1.2, 0.05, 0.95, 2.1, 0.08, '#c9c2b2');
    f(plain, -109.95, 1.2, 0.1, 0.8, 1.96, 0.03, '#ddd6c6');
    const racer = std({ map: track(makeRacer()), transparent: true });
    const mural = add(new THREE.PlaneGeometry(1.25, 1.66), racer, false);
    mural.position.set(x0 - 0.02, 1.4, -111.35);
    mural.rotation.y = -Math.PI / 2;
    flat(makeHub(), 1.7, 0.36, x0 - 0.05, 2.62, -111.3, -Math.PI / 2);
    p.bar([x0 - 0.06, 0.2, -113.75], [x0 - 0.06, 3.5, -113.75], 0.035, '#d9d5ca', { seg: 6 });

    // --- Mechanical Garage: the end of the shed that looks at the road
    {
      const g = on('z', z0, 1);
      const [door, wide, tall] = [23.2, 3.74, 3.16];
      flat(makeShutter(), wide, tall, door, 0.12 + tall / 2, z0 + 0.03, 0, 0.7);
      [-1, 1].forEach((k) => g(plain, door + (k * wide) / 2, tall / 2 + 0.12, 0.05, 0.1, tall, 0.1, '#1f6f43'));
      g(plain, door, tall + 0.16, 0.06, wide + 0.2, 0.1, 0.12, '#3a3f3c');
      g(plain, door, 0.16, 0.06, wide, 0.08, 0.08, '#1f6f43');
      g(plain, (x0 + SIDE) / 2, 0.5, 0.004, SIDE - x0, 0.9, 0.006, '#a89f92'); // damp along the foot
      g(plain, 25.75, 1.66, 0.01, 0.2, 0.26, 0.02, '#a0a89a');
      const sign = add(new THREE.PlaneGeometry(3.3, 1.65), bounce(std({ map: track(makeGarageSign()), alphaTest: 0.45, side: THREE.DoubleSide }), 0.7));
      sign.position.set(door + 0.02, 3.22, z0 + 0.32);
      [-1.3, 0, 1.35].forEach((t) => p.bar([door + t, 3.9, z0 + 0.3], [door + t, 4.18, z0 + 0.36], 0.012, '#2f2f2e', { seg: 4 }));
      // Concrete ramp up to the shutter
      {
        const geo = new THREE.BoxGeometry(wide + 0.7, 0.24, 1.7);
        const at = geo.attributes.position;
        for (let i = 0; i < at.count; i += 1) if (at.getZ(i) > 0 && at.getY(i) > 0) at.setY(i, -0.1);
        p.put(geo, '#b9ab98', door + 0.05, 0.12, z0 + 0.86);
      }
      // Things left leaning on the wall: a frame, a plank and a spoked wheel
      p.box(0.44, 0.72, 0.05, x0 + 1.0, 0.4, z0 + 0.16, '#a8763f', { rot: [-0.14, 0, 0] });
      p.box(0.32, 0.58, 0.055, x0 + 1.0, 0.4, z0 + 0.165, '#d9c49c', { rot: [-0.14, 0, 0] });
      p.bar([25.75, 0.1, z0 + 0.55], [26.25, 2.3, z0 + 0.1], 0.055, '#b9a88c', { seg: 4 });
      p.ring(0.29, 0.03, 25.55, 0.34, z0 + 0.42, '#2f2d2c', { rot: [-0.16, 0, 0], tube: 6, seg: 22 });
      p.ball(0.05, 0.05, 0.06, 25.55, 0.34, z0 + 0.42, '#6f6a62', { seg: 7, rings: 5 });
      for (let i = 0; i < 12; i += 1) {
        const a = (i / 12) * 6.283;
        p.bar([25.55, 0.34, z0 + 0.42], [25.55 + Math.cos(a) * 0.28, 0.34 + Math.sin(a) * 0.28, z0 + 0.42 - Math.sin(a) * 0.045], 0.005, '#a9a59c', { seg: 3 });
      }
      // The blue store door on the wing has a thin red slab over it, and paint coming off below
      const s = on('x', SIDE, -1);
      s(wall, TIP - 3.75, 3.18, 0.62, 3.1, 0.16, 1.1, '#c25348');
      for (let i = 0; i < 26; i += 1) s(plain, rand(TIP - 5.3, TIP - 2.2), rand(0.4, 1.5), 0.17 + rand(0, 0.004), rand(0.1, 0.5), rand(0.08, 0.4), 0.012, any(['#e9e6df', '#d5cfc4', '#7f7a74', '#c9c2b6']));
      for (let i = 0; i < 12; i += 1) s(plain, rand(TIP - 2.05, TIP - 0.2), rand(0.4, 1.7), 0.352, rand(0.1, 0.4), rand(0.08, 0.35), 0.012, any(['#e4cfc6', '#c98a7e', '#8a7a74']));
      // Rough concrete edge along the wing
      walk([[25.3, z0 + 1.0], [25.55, TIP - 1], [26.0, TIP + 0.9], [27.2, TIP + 1.1]], 0.42).forEach(({ x, z, dx, dz, l }) => p.box(l + 0.06, rand(0.2, 0.32), rand(0.3, 0.42), x, 0.12, z, any(['#9b9287', '#8b8378', '#a89f92']), { rot: [rand(-0.08, 0.08), -Math.atan2(dz, dx) + rand(-0.12, 0.12), rand(-0.08, 0.08)] }));
      for (let i = 0; i < 30; i += 1) p.box(rand(0.06, 0.3), rand(0.03, 0.08), rand(0.05, 0.2), 25 + rand(-0.8, 0.5), 0.13, z0 + rand(1.2, 2.6), any(['#4a443e', '#8a8178', '#a39a8e', '#3a3633']), { rot: [0, rand(0, 3), 0] });
    }

    // --- Stair tower in the corner behind the shed: plain white, a few openings
    {
      const [tx, tz] = [20.5, -113.5];
      const top = 16.5;
      wall.push([(tx + SIDE) / 2, top / 2, (tz + FRONT) / 2, SIDE - tx, top, tz - FRONT, '#fbfaf5']);
      const g = on('z', tz, 1);
      g(plain, (tx + SIDE) / 2, top - 0.75, 0.01, SIDE - tx, 0.06, 0.02, BLUE);
      [8.3, 12.1].forEach((y) => {
        g(plain, tx + 0.85, y, 0.01, 1.12, 1.9, 0.02, '#8f887a');
        g(plain, tx + 0.85, y + 0.75, 0.02, 1.12, 0.36, 0.02, '#5f594f');
        g(plain, tx + 0.62, y - 0.1, 0.022, 0.62, 1.6, 0.02, '#b9b1a0');
      });
      g(plain, SIDE - 1.15, 10.9, 0.01, 0.95, 0.42, 0.02, '#6f695e');
      g(plain, SIDE - 1.15, 6.4, 0.01, 0.95, 0.42, 0.02, '#6f695e');
      // Red fire main beside it
      p.bar([tx - 0.35, 0.2, FRONT + 0.42], [tx - 0.35, 15.2, FRONT + 0.42], 0.06, '#d2322c', { seg: 8 });
    }

    // A home-made buggy, down to its rusty frame
    p.within(new THREE.Matrix4().makeRotationY(0.35).setPosition(17.5, 0.1, -114.8), () => {
      const R = '#7a4a33';
      const tube = (a, b) => p.bar(a, b, 0.026, any([R, '#6b4030', '#8a583c']), { seg: 6 });
      [-0.42, 0.42].forEach((x) => {
        tube([x, 0.28, -1.3], [x, 0.26, 1.2]);
        tube([x, 0.62, -0.9], [x, 0.58, 0.9]);
        tube([x, 0.28, -1.3], [x, 0.62, -0.9]);
        tube([x, 0.26, 1.2], [x, 0.58, 0.9]);
        tube([x, 0.6, -0.4], [x * 0.7, 1.22, 0.0]);
        tube([x * 0.7, 1.22, 0.0], [x, 0.58, 0.85]);
        [-0.5, 0.1, 0.6].forEach((z) => tube([x, 0.27, z], [x, 0.6, z + 0.12]));
        tube([x, 0.3, -1.05], [x * 1.9, 0.27, -1.05]);
        tube([x, 0.3, 0.95], [x * 1.9, 0.27, 0.95]);
      });
      [[-1.3, 0.28], [-0.4, 0.6], [0.9, 0.58], [1.2, 0.26]].forEach(([z, y]) => tube([-0.42, y, z], [0.42, y, z]));
      tube([-0.29, 1.22, 0], [0.29, 1.22, 0]);
      p.box(0.55, 0.3, 0.45, 0, 0.45, 0.75, '#4d433c');
      p.box(0.42, 0.08, 0.42, 0, 0.38, 0.1, '#2b2827');
      p.box(0.42, 0.5, 0.07, 0, 0.62, 0.36, '#2f2b2a');
      [[-0.84, -1.05], [0.84, -1.05], [-0.84, 0.95], [0.84, 0.95]].forEach(([x, z]) => {
        p.ring(0.19, 0.075, x, 0.25, z, '#4a3f37', { rot: [0, Math.PI / 2, 0], tube: 8, seg: 16 });
        p.ball(0.05, 0.12, 0.12, x, 0.25, z, '#8a7a6a', { seg: 8, rings: 6 });
      });
    });
    // Gravel left from building work
    p.lathe([[1.7, 0], [1.25, 0.24], [0.7, 0.55], [0.25, 0.76], [0, 0.82]], 17.2, 0.06, -111.4, '#9d958c', { seg: 13 });
    p.lathe([[1.1, 0], [0.7, 0.24], [0.2, 0.46], [0, 0.5]], 15.6, 0.06, -110.4, '#a59c92', { seg: 11 });
    for (let i = 0; i < 420; i += 1) {
      const [a, d] = [rand(0, 6.28), Math.sqrt(Math.random()) * 2.1];
      p.ball(rand(0.02, 0.07), 0.035, rand(0.02, 0.06), 17.0 + Math.cos(a) * d, 0.09 + Math.max(0, 0.8 - d * 0.5), -111.2 + Math.sin(a) * d, any(['#8d857d', '#b0a79d', '#77706a']), { seg: 5, rings: 3 });
    }
  }

  // --- Palmyra palms at the corner of the wing ----------------------------------------------------------------------------------------
  const tall = [[17.7, -101.85, 12.4], [18.9, -101.5, 13.8], [20.0, -101.75, 12.2], [21.1, -101.4, 13.2], [31.5, -96.3, 11.4]];
  tall.forEach(([x, z, h], i) => {
    const lean = [rand(-0.35, 0.35), rand(-0.25, 0.25)];
    p.bar([x, -0.1, z], [x + lean[0] * 0.1, 0.9, z], 0.34, '#5f564b', { r2: 0.22, seg: 11 });
    p.bar([x + lean[0] * 0.1, 0.85, z], [x + lean[0], h, z + lean[1]], 0.22, '#8b8377', { r2: 0.16, seg: 11 });
    for (let y = 1.2; y < h - 0.4; y += 0.45) {
      const t = (y - 0.85) / (h - 0.85);
      p.ring(0.215 - 0.05 * t, 0.013, x + lean[0] * (0.1 + 0.9 * t), y, z + lean[1] * t, '#6d655a', { rot: [Math.PI / 2, 0, 0], tube: 4, seg: 11 });
    }
    tall[i] = [x + lean[0], h - 0.1, z + lean[1], rand(0.94, 1.12), i * 1.1];
  });
  const crowns = (geo, list, name) => {
    const inst = new THREE.InstancedMesh(track(geo), std({ vertexColors: true, side: THREE.DoubleSide }), list.length);
    const [m, q, e] = [new THREE.Matrix4(), new THREE.Quaternion(), new THREE.Euler()];
    list.forEach(([x, y, z, s, turn], i) => inst.setMatrixAt(i, m.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(0, turn, 0)), new THREE.Vector3(s, s, s))));
    inst.castShadow = true;
    inst.receiveShadow = true;
    inst.frustumCulled = false;
    inst.name = name;
    group.add(inst);
  };
  crowns(fanCrown({ count: mobile ? 22 : 38, stalk: [0.95, 1.3], r: 0.95, up: [1.45, -0.95], dead: 0.2, seg: mobile ? 12 : 20, tint: ['#5a7a48', '#8fa66a'] }), tall, 'palmyra');
  crowns(fanCrown({ count: 13, stalk: [0.5, 0.78], r: 0.52, up: [1.4, 0.15], seg: mobile ? 14 : 24, tint: ['#3f8a2c', '#7cc046'] }), palmAt, 'fan palms');

  // --- Two-wheelers along the road ----------------------------------------------------------------------------------------------------------
  {
    const parked = [[], []];
    for (let x = 8.2, i = 0; x < 33; x += rand(0.78, 1.0), i += 1) {
      if (i % 9 === 8) x += 1.8;
      parked[i % 3 === 1 ? 1 : 0].push([x, NORTH - 1.15 + rand(-0.12, 0.12), rand(0.25, 0.5)]);
    }
    parked[0].push([7.3, SOUTH + 0.62, 1.9], [14.8, SOUTH + 0.62, 1.8], [37.6, NORTH - 0.75, 1.2], [39.8, NORTH - 0.75, 1.15]);
    parked[1].push([38.4, SOUTH + 0.75, 1.75]);
    [makeScooter(), makeBike()].forEach((geo, k) => {
      const inst = new THREE.InstancedMesh(track(geo), std({ vertexColors: true }), parked[k].length);
      const [m, e, c] = [new THREE.Matrix4(), new THREE.Euler(), new THREE.Color()];
      parked[k].forEach(([x, z, turn], i) => {
        inst.setMatrixAt(i, m.makeRotationFromEuler(e.set(0, turn, 0.1, 'YXZ')).setPosition(x, 0.1, z));
        inst.setColorAt(i, c.set(k ? any(['#4a4f58', '#b8303a', '#34509c', '#d9702c']) : any(['#b8aea2', '#8d857c', '#6a6f76', '#b03038', '#dfe3e5', '#5a6f98'])));
      });
      inst.castShadow = true;
      group.add(inst);
    });
  }

  // --- Lamps, bin and wires --------------------------------------------------------------------------------------------------------------------
  lamp(p, 2.75, SOUTH - 0.65, -1, 0);
  lamp(p, 13.8, SOUTH - 0.6, 0, 1);
  lamp(p, 38, SOUTH - 0.6, 0, 1);
  p.bar([3.15, 0, SOUTH - 0.7], [3.1, 1.5, SOUTH - 0.7], 0.035, '#7b4a35', { seg: 6 });
  p.within(new THREE.Matrix4().makeRotationY(-0.2).setPosition(2.75, 0.1, FACE + 1.1), () => {
    p.box(0.5, 0.74, 0.42, 0, 0.4, 0, '#1d4a40');
    p.box(0.56, 0.05, 0.48, 0, 0.78, 0, '#17392f');
    p.put(new THREE.CylinderGeometry(0.235, 0.235, 0.55, 14, 1, false, 0, Math.PI), '#1f5145', 0, 0.8, 0, { rot: [0, 0, Math.PI / 2] });
  });
  [[[7, 15.7, DEPT], [16.5, 12.3, FACE]], [[2.4, 15.6, DEPT], [-2, 13.8, FACE]]].forEach(([a, b]) => {
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(...a), new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.7, (a[2] + b[2]) / 2), new THREE.Vector3(...b)]);
    p.put(new THREE.TubeGeometry(curve, 16, 0.012, 5), '#26282b', 0, 0, 0);
  });

  // --- Planting -------------------------------------------------------------------------------------------------------------------------------------
  const few = mobile ? 2 : 1;
  // Mast trees down both sides of the walk
  for (let z = -98.2; z > PAD[0] + 0.7; z -= 2.15) mast(-2.75 + rand(-0.08, 0.08), z, rand(3.2, 3.9), rand(0.78, 1.0));
  for (let z = SOUTH - 2.1; z > FACE + 1.7; z -= 2.05) mast(2.8 + rand(-0.08, 0.08), z, rand(3.0, 3.9), rand(0.8, 1.05));
  mast(-2.7, PAD[1] - 0.65, 3.3, 0.85);
  // Loose shrubs, then a dark hedge, against the white end wall
  for (let z = -97.4; z > -102.6; z -= 0.42 * few) {
    scrub(-4.5 + rand(-0.4, 0.3), 0.1, z, 0.55, rand(1.0, 1.75), GREEN);
    if (Math.random() < 0.7) scrub(-3.5 + rand(-0.25, 0.25), 0.08, z, 0.35, rand(0.55, 0.9), ['#9fae4a', '#b9bd6a', '#7d9440', '#c2c884']);
  }
  hedge(walk([[-4.35, -102.6], [-4.35, -106.9]], 0.5), { w: 1.15, h: 1.45, top: ['#5f8f34', '#78a83e', '#8fbf4a'], side: DEEP });
  for (let z = -102.4; z > -107; z -= 0.6 * few) scrub(-3.25 + rand(-0.2, 0.2), 0.08, z, 0.34, rand(0.35, 0.7), ['#8a9a4a', '#a5a865', '#6f8a3a', '#9a8a5a']);
  // Corner bed on the EEE side: broad straps, then the red-tipped hedge along the road
  for (let i = 0; i < 64 / few; i += 1) lily(rand(3.3, 7.4), 0.08, SOUTH - rand(0.5, 2.5), rand(0.85, 1.25), any(LILY));
  hedge(walk([[7.6, SOUTH - 1.0], [13.2, SOUTH - 1.0]], 0.5), { w: 0.95, h: 1.05, top: BLUSH, side: ['#7d8a3c', '#8f6a3a', '#5f7a30', '#a2583c'] });
  hedge(walk([[14.3, SOUTH - 1.0], [17.0, SOUTH - 1.05]], 0.5), { w: 0.95, h: 1.1, top: BLUSH, side: ['#7d8a3c', '#8f6a3a', '#5f7a30', '#a2583c'] });
  hedge(walk([[28.4, SOUTH - 1.0], [41.4, SOUTH - 1.0]], 0.5), { w: 0.95, h: 1.0, top: ['#8fae4a', '#a5b85a', '#7f9f3f', '#b98a4c'], side: GREEN });
  for (let z = SOUTH - 3; z > FACE + 0.6; z -= 0.42 * few) {
    if (Math.random() < 0.75) lily(rand(3.6, 5.8), 0.08, z, rand(0.7, 1.05), any(LILY));
    scrub(rand(3.2, 6.2), 0.08, z, 0.35, rand(0.25, 0.8), Math.random() < 0.6 ? GREEN : ['#a5a865', '#8a7a4a', '#9a8a5a']);
  }
  // Hibiscus and crotons below the wall of EEE
  for (let x = 6.4; x < 42.4; x += 0.85 * few) {
    bush(x, 0.1, DEPT - 0.95 + rand(-0.1, 0.1), rand(0.5, 0.66), rand(0.55, 0.78), [...['#7fae3a', '#94c044', '#6a9c34', '#a5cf52'], ...['#7fae3a', '#94c044', '#6a9c34', '#a5cf52', '#5f9030', '#7fae3a', '#94c044', '#6a9c34'], '#d0342c'], 105, 0.6);
    if (Math.random() < 0.5) scrub(x, 0.08, NORTH + 0.4, 0.3, rand(0.2, 0.45), Math.random() < 0.5 ? BLUSH : GREEN);
  }
  // Under the wall of Mechanical, and behind the stage
  for (let x = -6.8; x > -26; x -= 0.75 * few) {
    if (x < -10.6 && x > -20.2 && Math.random() < 0.6) continue;
    const z = rand(-114.8, -116.6);
    if (Math.random() < 0.5) taro(x, 0.1, z, rand(0.7, 1.0));
    else if (Math.random() < 0.6) cordyline(x, 0.1, z, rand(1, 1.4), any(['#5f9a3c', '#3f6a30', '#8a3a52', '#7fa648']));
    else scrub(x, 0.1, z, 0.4, rand(0.4, 0.8), DEEP);
  }
  for (let i = 0; i < 9; i += 1) scrub(rand(-5.6, -2.8), 0.08, rand(-113.7, -116), 0.4, rand(0.3, 0.6), DEEP);
  for (let i = 0; i < 26 / few; i += 1) blade(rand(-24, -8), 0.09, rand(-96.4, -98.4), rand(1, 1.5), any(GREEN));
  for (let i = 0; i < 12; i += 1) bush(rand(16.8, 21.4), 0.08, rand(-102.7, -103.4), rand(0.3, 0.5), rand(0.3, 0.55), DEEP, 55);

  [
    // Behind the seats, before CHEM
    [-6.1, -97.3, 1.65, 3.5, 3], [-10.4, -97.3, 2.4, 0.4, 4], [-13.9, -97.5, 2.1, 2.1, 4], [-16.6, -97.2, 1.35, 1, 1], [-20.0, -97.4, 2.25, 4.2, 4], [-24.6, -97.6, 1.9, 5.2, 4], [-31, -99.5, 1.35, 1.4, 1], [-38, -99.8, 1.4, 3.3, 2],
    // Through the top rows, by the last stair
    [-23.0, -100.3, 1.5, 0.6, 1],
    // Behind the stage and by the tower
    [-12.2, -115.9, 1.42, 0.8, 1], [-22.3, -115.6, 1.08, 2.6, 2], [-5.0, -115.6, 1.75, 1.2, 4],
    [4.7, -112.9, 1.9, 2.4, 4], [8.2, -112.6, 1.8, 0.2, 4], [12.4, -112.2, 1.65, 4.4, 4],
    // In the court, and along EEE
    [10.6, -105.4, 1.1, 1.9, 1], [14.6, -103.9, 1.0, 5.0, 1], [17.0, -104.2, 0.95, 3.2, 2], [18.6, -103.6, 0.85, 1.2, 0], [27.9, -103.3, 1.55, 2.2, 3], [30.6, -103.1, 1.3, 0.7, 0], [35.4, -103.3, 1.45, 3.9, 2], [40.6, -103.3, 1.5, 5.1, 1],
    [8.6, -96.5, 1.1, 4.0, 0], [16.2, -96.5, 1.5, 1.7, 3], [27.6, -96.5, 1.5, 0.6, 4], [36.4, -96.75, 1.5, 2.8, 3],
  ].forEach((t) => neem(...t));

  // Leaves on the slate and the concrete
  {
    const count = mobile ? 90 : 380;
    const inst = new THREE.InstancedMesh(track(new THREE.PlaneGeometry(0.11, 0.045).rotateX(-Math.PI / 2)), std({ side: THREE.DoubleSide }), count);
    const [m, tint] = [new THREE.Matrix4(), new THREE.Color()];
    for (let i = 0; i < count; i += 1) {
      const where = i % 3;
      const [x, y, z] = where === 0 ? [rand(-25.6, -20.6), FL + 0.008, rand(LIP - 0.1, -113.6)] : where === 1 ? [rand(-20, -6.4), FL + 0.008, rand(LIP - 0.1, -109.2)] : [rand(-1.8, 1.8), 0.112, rand(-112.8, -97)];
      inst.setMatrixAt(i, m.makeRotationY(rand(0, 6.28)).setPosition(x, y, z));
      inst.setColorAt(i, tint.set(any(['#d6bd72', '#9aa552', '#c2cc74', '#a98352', '#7f9a4a'])));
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
