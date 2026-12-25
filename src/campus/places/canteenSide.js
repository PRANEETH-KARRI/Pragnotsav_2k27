import * as THREE from 'three';
import { rand, worldMapped, bounce } from '../kit/campusKit.js';
import { bend, castle } from '../kit/paths.js';
import { W } from '../kit/wallKit.js';
import { G, I } from './blockSide.js';
import { makeNameBoard, makeGardenPavers, makeLattice } from './exitArt.js';
import { MURAL, makeMural, makeFarMural, makeHall, makeDrinkBoard, makeNameplate, makeCourtSign, makeMenuBoard, makeCareNotice, makeHostelSign } from './canteenArt.js';

/*
 * The canteen way, rebuilt from the photographs: the white end wall of Block G
 * with its menu board, the court behind it with the open corridors of the I
 * block on two sides, the canteen front on the ground floor of Civil (H), and the
 * bike lane between Civil and the wall by the exit gate.
 *
 * Called by exitSide.js with its own kit, so it all lands in the same few draws.
 * Real metres, on the same origin as sideRoad.js.
 */
const DOOR = { a: 88.2, b: 91.6, floor: 0.8 }; // the canteen door
const FAR_TOWER = 98.4; // second stair tower of Civil
const SHELL = '#eceeee'; // white paint gone a little grey
const GREY = '#8f979f';
const SHADE = '#7d858d';
const CREAM = '#efe6cb';
const PALE = ['#a5c79c', '#9dc095', '#aecda5'];
const LIME = ['#d3d94c', '#c3d23f', '#e0dc5a', '#a9c43a'];
const PLUM = ['#5a3a48', '#6d4450', '#4a3440', '#7a5a4e'];
const PINK = ['#c23a6a', '#a92f5a', '#d2507c', '#6d2440'];
const GREEN = ['#5f8230', '#6f9438', '#4f7029', '#84a040'];
const any = (list) => list[Math.floor(Math.random() * list.length)];

export function buildCanteenSide({ kit, p, add, sign, lay, strip, std, track, mobile, green, land, earth, sand, CIVIL, upper, wallZ }) {
  const { wall, plain, on, win, cooler } = kit;
  const { lily, scrub, neem, cordyline, blade, standard } = green;
  const { concrete, turf, soil } = land;
  const few = mobile ? 2 : 1;
  const weeds = turf.clone(); // drier than the lawns
  weeds.onBeforeCompile = turf.onBeforeCompile;
  weeds.customProgramCacheKey = turf.customProgramCacheKey;
  weeds.color.multiply(new THREE.Color(1.15, 0.86, 0.95));
  track(weeds);
  const lattice = track(makeLattice());
  const mesh = (w, h, map, at, turn, glow = 0.6) => {
    const m = add(new THREE.PlaneGeometry(w, h), bounce(std({ map: track(map) }), glow), false);
    m.position.set(...at);
    m.rotation.y = turn;
    return m;
  };
  // White lattice cut to size on an upright face
  const screen = (x, y, z, w, h, turn) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const uv = geo.attributes.uv;
    for (let i = 0; i < 4; i += 1) uv.setXY(i, uv.getX(i) * w * 1.05, uv.getY(i) * h * 1.05);
    const m = add(geo, bounce(std({ map: lattice }), 0.4), false);
    m.position.set(x, y, z);
    m.rotation.y = turn;
  };
  // Row of window panes in one white frame, sunk into the wall
  const panes = (face, u, y, w, h, n, out = 0.1) => {
    face(plain, u, y, out, w + 0.14, h + 0.14, 0.06, '#c9cdca');
    for (let i = 0; i < n; i += 1) face(plain, u - w / 2 + (w * (i + 0.5)) / n, y, out + 0.035, w / n - 0.07, h - 0.04, 0.03, any(['#4d565b', '#5b666b', '#414a4f', '#6f7c80']));
    face(plain, u, y - h / 2 - 0.09, out + 0.05, w + 0.24, 0.06, 0.14, '#dcdedb');
  };
  // Small window: a pane between two wooden louvres
  const louvres = (face, u, y, out = 0.09) => {
    face(plain, u, y, out, 2.0, 0.74, 0.06, W);
    [-0.63, 0, 0.63].forEach((d, i) => {
      face(plain, u + d, y, out + 0.035, 0.56, 0.62, 0.03, i === 1 ? '#7f9a92' : '#55483a');
      if (i !== 1) for (let v = 0; v < 5; v += 1) face(plain, u + d, y - 0.24 + v * 0.12, out + 0.055, 0.54, 0.04, 0.02, '#a58c6c');
    });
  };
  // Thin grass: ragged patches instead of one clean edge
  const grass = (x, z, rx, rz, y = 0.11) => {
    const edge = [];
    for (let i = 0; i < 30; i += 1) {
      const a = (i / 30) * Math.PI * 2;
      const r = 0.82 + 0.13 * Math.sin(a * 3 + x) + 0.09 * Math.sin(a * 7 + z) + rand(-0.07, 0.07);
      edge.push([x + Math.cos(a) * rx * r, z + Math.sin(a) * rz * r]);
    }
    lay(edge, weeds, y);
    for (let i = 0; i < (rx * rz * 5) / few; i += 1) {
      const a = rand(0, Math.PI * 2);
      const r = Math.sqrt(Math.random()) * 1.02;
      scrub(x + Math.cos(a) * rx * r, 0.06, z + Math.sin(a) * rz * r, 0.22, rand(0.1, 0.24), ['#7f9a4a', '#93a856', '#6c8a3c', '#a8ab62']);
    }
  };
  const flakes = (face, u0, u1, y0, y1, n, out, inks) => {
    for (let i = 0; i < n; i += 1) face(plain, rand(u0, u1), rand(y0, y1), out, rand(0.1, 0.7), rand(0.05, 0.3), 0.006, any(inks));
  };

  /*
   * Deep white frames in front of a wall: a column at every bay, a slab at each
   * floor and a thinner one over the windows.
   */
  const fins = (face, a, b, n, { hollow, high, base = 0.5, rise = 3.45, deep = 0.95, storeys = 6 }) => {
    const [mid, long, pitch] = [(a + b) / 2, Math.abs(b - a), (b - a) / n];
    face(wall, mid, high / 2, 0.03, long, high, 0.1, hollow);
    for (let i = 0; i <= n; i += 1) {
      const u = a + pitch * i + (i === 0 ? Math.sign(pitch) * 0.21 : i === n ? -Math.sign(pitch) * 0.21 : 0);
      face(wall, u, high / 2, deep / 2, 0.42, high, deep, SHELL);
      if (i % 2 && i < n) face(plain, u, 0.9, deep + 0.004, 0.42, 1.8, 0.01, '#cdb79a'); // red dust splashed up
    }
    for (let s = 0; s <= storeys; s += 1) {
      const y = base + s * rise;
      if (s) face(wall, mid, y - 0.08, deep / 2 + 0.12, long + 0.1, 0.16, deep + 0.24, SHELL);
      if (s === storeys) break;
      face(wall, mid, y + 2.38, deep / 2 + 0.04, long, 0.13, deep + 0.08, SHELL);
      for (let i = 0; i < n; i += 1) {
        const u = a + pitch * (i + 0.5);
        const w = Math.abs(pitch);
        if ((i + s) % 3 !== 2) {
          win((list, q, v, out, ...rest) => face(list, q, v, out + 0.06, ...rest), u + (i % 2 ? 0.5 : -0.4), y + 1.45, 1.5, 1.25);
        }
        if ((i * 2 + s) % 3 === 0) louvres(face, u, y + 2.86);
        if (i % 2) face(plain, u + w / 2 - 0.34, y + 1.7, deep - 0.12, 0.11, rise - 0.3, 0.11, '#dfe2e3');
      }
    }
    face(wall, mid, high - 0.3, deep / 2 + 0.1, long + 0.1, 0.7, deep + 0.2, SHELL);
  };

  // =============================================================================================
  // End wall of Block G over the gap: white plaster, high windows, two ledges, the menu board
  // =============================================================================================
  {
    const g = on('z', G.z1, -1);
    const mid = G.x0 + G.body; // the stair tower ends here
    const left = 54.2;
    g(wall, (mid + G.x1) / 2, G.h / 2 + 0.3, 0.04, G.x1 - mid, G.h + 0.6, 0.16, '#edefef');
    g(wall, (left + mid) / 2, G.h / 2 + 1.3, 0.04, mid - left, G.h + 2.6, 0.16, '#e6e8e7');
    [14.4, 17.9].forEach((y) => {
      g(wall, (left + G.x1) / 2, y, 0.5, G.x1 - left, 0.17, 0.92, '#eff0ee');
      g(plain, (left + G.x1) / 2, y - 0.092, 0.5, G.x1 - left, 0.02, 0.92, '#aeb2b0');
    });
    [59.4, 64.2, 68.8, 73.2].forEach((x, i) => {
      panes(g, x, 9.7, i ? 2.0 : 2.3, 0.78, 3, 0.12);
      if (i) panes(g, x, 13.7, 2.0, 0.74, 3, 0.12);
      panes(g, x + 0.3, 16.2, 1.8, 1.3, 2, 0.12);
    });
    screen(58.6, 13.7, G.z1 - 0.15, 2.0, 0.95, Math.PI);
    // Pipes down the wall, some with a bundle of cables
    p.bar([75.6, 0.2, G.z1 - 0.2], [75.6, 13.9, G.z1 - 0.2], 0.075, '#f2f4f4', { seg: 8 });
    [56.4, 56.64, 56.84].forEach((x, i) => p.bar([x, 0.2, G.z1 - 0.18], [x, i ? 23 : 20.5, G.z1 - 0.18], i ? 0.035 : 0.085, i ? '#b9bdbc' : '#dfe2e2', { seg: 7 }));
    p.bar([56.4, 11.4, G.z1 - 0.2], [58.2, 11.75, G.z1 - 0.2], 0.075, '#dfe2e2', { seg: 7 });
    // Damp by the pipes, rain down from the ledges
    for (let i = 0; i < 46; i += 1) {
      const x = i % 2 ? rand(54.6, 59.5) : rand(60, 75.4);
      const y = i % 2 ? rand(0.6, 9) : any([14.2, 17.7, 21.6]);
      const l = rand(0.3, 1.7);
      g(plain, x, i % 2 ? y : y - l / 2, 0.124, rand(0.08, i % 2 ? 1.1 : 0.25), l, 0.006, any(['#d5d8d6', '#dcdedb', '#cdd0cc', '#e3e4e0']));
    }
    flakes(g, 54.6, 60, 0.4, 5, 16, 0.127, ['#b9bab3', '#c6c4ba', '#aeb0ac']);
    g(plain, 71.9, 1.05, 0.127, 6.2, 0.3, 0.01, '#d9a83a'); // old yellow showing under the board
    mesh(6.1, 2.86, makeMenuBoard(), [71.9, 2.62, G.z1 - 0.21], Math.PI);
    p.box(6.24, 3.0, 0.07, 71.9, 2.62, G.z1 - 0.16, '#2a2036');
  }

  // =============================================================================================
  // The court between Blocks G and I
  // =============================================================================================
  const { x: X, z: BACK } = I.yard;
  const DEEP = 2.2; // of the corridors
  const RISE = 3.45;
  const floorAt = (s) => 0.5 + s * RISE;
  const TOP = floorAt(6);
  const ENTRY = [-153, -150]; // open bay where one walks in

  // Back of Block G: frames all the way along, a blue pipe hanging loose at the corner
  {
    const e = on('x', G.x1, 1);
    fins(e, G.z1 + 0.05, BACK, 10, { hollow: '#a9afb3', high: G.h, base: 0.4, rise: 3.5, deep: 1.05 });
    p.bar([G.x1 + 1.24, 10.9, G.z1 + 1.1], [G.x1 + 1.3, 20.4, G.z1 + 0.55], 0.055, '#5f9fd0', { seg: 7 });
    for (let i = 0; i < 4; i += 1) {
      const z = G.z1 + 2.2 + i * 0.5;
      const line = [];
      for (let k = 0; k <= 8; k += 1) line.push(new THREE.Vector3(G.x1 + 1.3 + Math.sin(k * 1.3 + i) * 0.12, 21 - k * 1.7, z + Math.sin(k * 0.9 + i * 2) * 0.4));
      p.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line), 24, 0.014, 4), i % 2 ? '#d5d8d8' : '#3a3d40', 0, 0, 0);
    }
  }

  // I block, along the court: a closed grey bay, the way in, then corridors to the far end
  {
    const f = on('x', X, -1);
    const back = on('x', X + DEEP, -1);
    const [c0, c1] = [ENTRY[1], BACK];
    wall.push([X + DEEP / 2, (TOP + 0.8) / 2, (I.z1 + ENTRY[0]) / 2, DEEP, TOP + 0.8, ENTRY[0] - I.z1, GREY]);
    const bay = (I.z1 + ENTRY[0]) / 2;
    for (let s = 0; s < 6; s += 1) {
      const y = floorAt(s);
      f(wall, bay, y + RISE - 0.14, 0.08, ENTRY[0] - I.z1, 0.42, 0.2, SHELL);
      if (s < 4) louvres(f, bay - 0.2, y + 2.55, 0.03);
      else {
        f(plain, bay - 0.3, y + 1.6, 0.03, 1.95, 1.9, 0.08, W);
        [-1, 1].forEach((k) => [-1, 1].forEach((v) => f(plain, bay - 0.3 + k * 0.46, y + 1.6 + v * 0.45, 0.075, 0.84, 0.82, 0.03, any(['#4f82b0', '#5f92bd', '#41709c']))));
      }
      // Paint blown off above the beams
      if (s) for (let i = 0; i < 6; i += 1) f(plain, bay + rand(-2, 2), y + 0.1 + rand(0, 0.12), 0.012, rand(0.15, 0.8), rand(0.05, 0.16), 0.008, '#dfe3e6');
      p.bar([X - 0.1, y + RISE + 0.12, bay + 1.6], [X - 0.75, y + RISE + 0.06, bay + 1.6], 0.035, '#c9cccd', { seg: 6 });
    }
    flakes(f, I.z1 + 0.4, ENTRY[0] - 0.4, 0.4, 1.2, 14, 0.012, ['#888f97', '#858c93', '#959ca4']);
    [I.z1 + 0.28, ENTRY[0], ENTRY[1]].forEach((z) => f(wall, z, (TOP + 0.8) / 2, 0.06, 0.6, TOP + 0.8, 0.44, SHELL));
    [I.z1 + 0.7, ENTRY[0] - 0.5].forEach((z) => {
      p.bar([X - 0.2, 0.3, z], [X - 0.2, TOP, z], 0.065, '#f2f4f4', { seg: 8 });
      for (let s = 1; s < 6; s += 1) p.bar([X - 0.2, floorAt(s) - 0.1, z], [X - 0.2, floorAt(s) + 0.25, z + 0.35], 0.055, '#f2f4f4', { seg: 7 });
    });

    // Corridors
    const n = 9;
    const pitch = (c1 - c0) / n;
    const [mid, long] = [(ENTRY[0] + c1) / 2, c1 - ENTRY[0]];
    wall.push([X + DEEP / 2, 0.24, mid, DEEP, 0.48, long, '#b5ada0']);
    for (let s = 1; s <= 6; s += 1) {
      const y = floorAt(s);
      const roof = s === 6;
      wall.push([X + DEEP / 2, y - 0.1, mid, DEEP, 0.2, long, '#e6e3da']);
      f(wall, mid, y - 0.2, 0.04, long, 0.4, 0.28, SHELL);
      f(wall, mid, y + (roof ? 0.4 : 0.6), 0, long, roof ? 0.8 : 1.1, 0.2, GREY);
      f(plain, mid, y + (roof ? 0.82 : 1.17), 0, long, 0.05, 0.26, '#b9bfc4');
      for (let i = 0; i < 12; i += 1) f(plain, rand(c0, c1), y + rand(0.2, 1), 0.104, rand(0.1, 0.5), rand(0.1, 0.6), 0.006, any(['#99a1a9', '#868d95', '#a8aeb4']));
      for (let i = 0; i < n; i += 2) p.bar([X - 0.1, y + 0.1, c0 + pitch * (i + 0.6)], [X - 0.7, y + 0.04, c0 + pitch * (i + 0.6)], 0.032, '#c9cccd', { seg: 6 });
    }
    f(wall, (c0 + c1) / 2, 0.85, 0, long - 3, 0.95, 0.2, GREY);
    for (let i = 1; i <= n; i += 1) {
      const z = Math.min(c0 + pitch * i, c1 - 0.2);
      f(wall, z, TOP / 2, 0.02, 0.44, TOP, 0.4, SHELL);
      for (let s = 1; s <= 6; s += 1) wall.push([X + DEEP / 2 + 0.1, floorAt(s) - 0.42, z, DEEP - 0.2, 0.46, 0.26, '#efece2']);
      if (i % 4 === 2) p.bar([X - 0.26, 0.4, z], [X - 0.26, TOP + 0.4, z], 0.055, '#8d959c', { seg: 7 });
    }
    // The wall behind them: cream, doors and high windows, coolers downstairs
    back(wall, mid, TOP / 2, 0.02, long, TOP, 0.12, CREAM);
    back(plain, mid, 1.0, 0.085, long, 1.0, 0.012, SHADE);
    for (let s = 0; s < 6; s += 1) {
      const y = floorAt(s);
      for (let i = 0; i < n; i += 1) {
        const z = c0 + pitch * (i + 0.5);
        if ((i + s) % 3 === 1) {
          back(plain, z, y + 1.1, 0.09, 1.25, 2.2, 0.06, '#8b8478');
          back(plain, z, y + 1.08, 0.12, 1.06, 2.1, 0.04, any(['#8d6f52', '#a39a8a', '#7d8790']));
        } else {
          back(plain, z, y + 1.5, 0.09, 1.7, 1.2, 0.05, '#dcd6c4');
          back(plain, z, y + 1.5, 0.12, 1.56, 1.06, 0.04, any(['#59666b', '#6d7a7e', '#49545a']));
        }
        back(plain, z, y + 2.75, 0.09, 1.7, 0.42, 0.05, '#6b6f6c');
        if (s === 0 && i < 4) cooler((list, u, v, out, ...rest) => back(list, u, v, out + 0.06, ...rest), z + 1.35, y + 2.55);
      }
    }
    // Stairs seen through the way in, floor over floor
    for (let s = 0; s < 6; s += 1) {
      back(plain, (ENTRY[0] + ENTRY[1]) / 2, floorAt(s) + 1.55, 0.09, 2.5, 2.7, 0.02, s ? '#a39a82' : '#6f685c');
      back(plain, (ENTRY[0] + ENTRY[1]) / 2 + 0.3, floorAt(s) + 1.3, 0.11, 1.5, 2.2, 0.02, s ? '#6d6758' : '#2e2b28');
    }
    // Steel left standing on the roof
    for (let i = 0; i < n; i += 1) for (let k = 0; k < (mobile ? 3 : 6); k += 1) {
      const [a, z] = [X + 0.3 + rand(-0.2, 0.2), c0 + pitch * i + rand(-0.2, 0.2)];
      p.bar([a, TOP + 0.7, z], [a + rand(-0.12, 0.12), TOP + rand(1.7, 2.3), z + rand(-0.12, 0.12)], 0.013, '#7a5a48', { seg: 3 });
    }
  }

  // I block, across the end of the court: the two department boards
  {
    const c = on('z', BACK, -1);
    const back = on('z', BACK + DEEP, -1);
    const [a, b] = [G.x1, X + DEEP];
    const [mid, long] = [(a + b) / 2, b - a];
    wall.push([mid, 0.24, BACK + DEEP / 2, long, 0.48, DEEP, '#b5ada0']);
    back(wall, mid, I.h / 2, 0.02, long, I.h, 0.12, CREAM);
    for (let s = 0; s <= 6; s += 1) {
      const y = floorAt(s);
      const roof = s === 6;
      if (s) {
        wall.push([mid, y - 0.1, BACK + DEEP / 2, long, 0.2, DEEP, '#e6e3da']);
        c(wall, mid, y - 0.2, 0.03, long, 0.4, 0.28, SHELL);
      }
      c(wall, mid, y + (roof ? 0.4 : 0.6), 0, long, roof ? 0.8 : 1.1, 0.2, roof ? CREAM : GREY);
      if (roof) break;
      [78.8, 83.2].forEach((x, i) => {
        back(plain, x, y + 1.35, 0.09, 1.5, 1.2, 0.05, '#dcd6c4');
        back(plain, x, y + 1.35, 0.12, 1.36, 1.06, 0.04, s === 0 && i ? '#a86a74' : any(['#59666b', '#6d7a7e', '#c6cac4']));
        back(plain, x, y + 2.6, 0.09, 1.5, 0.42, 0.05, '#6b6f6c');
      });
    }
    [77.0, 81.0, 85.4].forEach((x) => c(wall, x, TOP / 2, 0.03, 0.42, TOP, 0.42, SHELL));
    [2, 4].forEach((s) => cooler((list, u, v, out, ...rest) => c(list, u, v, out + 0.08, ...rest), 79.4, floorAt(s) + 0.65));
    [['(AI & ML)', 2], ['(DATA SCIENCE)', 4]].forEach(([t, s]) => {
      const y = floorAt(s) + 0.66;
      sign(makeNameBoard([['DEPARTMENT OF', 66, 0.22], ['COMPUTER SCIENCE & ENGINEERING', 82, 0.5], [t, 72, 0.79]], '#2c3f9e', 1024, 300), 3.5, 1.03, 83.3, y, BACK - 0.18, '-z');
      p.box(3.58, 1.1, 0.05, 83.3, y, BACK - 0.14, '#dfe5f2');
    });
  }

  // I block over the gap: the same frames, grey between them, and its parapet
  {
    const s = on('z', I.z1, -1);
    fins(s, X, I.x1, 4, { hollow: GREY, high: TOP + 0.8 });
    [X + 4.5, X + 12.4].forEach((x) => p.bar([x, 0.3, I.z1 - 0.8], [x, TOP, I.z1 - 0.8], 0.06, '#f2f4f4', { seg: 7 }));
  }

  // Ground of the court: turned red soil, thin grass, beds along both sides
  {
    strip(G.x1, I.z1 - 1, X, BACK, 0.09, earth);
    [[80.2, -154.6, 1.5, 3.4], [81.4, -147.2, 2.3, 3.0], [83.6, -141.5, 3.0, 4.4], [81, -135.5, 2.3, 4.2], [84, -130.4, 2.7, 4.0], [81.2, -124.4, 2.5, 4.0], [84.4, -121.6, 2.2, 2.8]].forEach(([x, z, rx, rz], i) => grass(x, z, rx, rz, 0.108 + i * 0.002));
    for (let z = I.z1 - 0.6; z < BACK - 2; z += 1.5) p.box(0.14, 0.2, 1.46, 78.75, 0.1, z + 0.75, any(['#b9ae98', '#a89e8a', '#c4b9a3']));
    for (let z = I.z1 - 0.2; z < BACK - 3; z += 0.62 * few) {
      if (Math.random() < 0.62) scrub(78.1 + rand(-0.2, 0.2), 0.08, z, 0.36, rand(0.4, 0.75), LIME);
      else cordyline(78.1 + rand(-0.2, 0.2), 0.08, z, rand(0.7, 1.1), any(PLUM));
    }
    for (let z = ENTRY[1] + 1.8; z < BACK - 1; z += 0.55 * few) cordyline(X - 0.75 + rand(-0.25, 0.2), 0.08, z, rand(0.9, 1.6), z < -136 ? any(PINK) : any(PLUM));
    for (let i = 0; i < 9; i += 1) scrub(rand(85.6, 87), 0.08, rand(-157, -153.8), 0.4, rand(0.3, 0.6), i % 3 ? LIME : PLUM);
    // A drain pipe on its blocks, slabs over the pits
    p.bar([X - 0.9, 0.45, -157.6], [X - 0.9, 0.55, -153.4], 0.1, '#8f979f', { seg: 9 });
    [-157, -154].forEach((z) => p.box(0.35, 0.36, 0.3, X - 0.9, 0.18, z, '#a59c8c'));
    p.box(1.5, 0.3, 1.3, X - 1.0, 0.15, I.z1 - 0.2, '#b0a797');
    const n = mobile ? 60 : 240;
    for (let i = 0; i < n; i += 1) {
      const s = rand(0.02, 0.09);
      p.ball(s, s * 0.6, s * 0.9, rand(79, 86.8), 0.11, rand(-161, BACK - 4), any(['#a4643a', '#8f5734', '#c08a5a', '#b9a68c']), { seg: 5, rings: 3 });
    }
  }

  // =============================================================================================
  // Paving of the gap: one long path, side pieces, the branch to the I block
  // =============================================================================================
  {
    const pavers = worldMapped(std({ map: track(makeGardenPavers()) }));
    pavers.map.repeat.set(1 / 3.36, 1 / 3.36);
    pavers.color.setRGB(2.1, 1.55, 1.1); // sunlit clay, not the blue of the shade
    const [N, S] = [-161.9, -165.5]; // its two edges
    const inner = bend([[52.7, -154.5], [52.7, N, 5], [96.5, N]]);
    const outer = bend([[50.95, -154.5], [50.95, S, 7], [96.5, S]]);
    lay([...outer, ...[...inner].reverse()], pavers, 0.116);
    const EDGE = ['#d9cba6', '#cfc09a', '#e0d3b0', '#e2c65a'];
    const rim = (path) => {
      for (let i = 1; i < path.length; i += 1) {
        const [q, r] = [path[i - 1], path[i]];
        const l = Math.hypot(r[0] - q[0], r[1] - q[1]);
        const bits = Math.max(1, Math.round(l / 1.1));
        for (let k = 0; k < bits; k += 1) {
          const t = (k + 0.5) / bits;
          p.box(l / bits + 0.02, 0.17, 0.14, q[0] + (r[0] - q[0]) * t, 0.08, q[1] + (r[1] - q[1]) * t, any(EDGE), { rot: [0, -Math.atan2(r[1] - q[1], r[0] - q[0]), 0] });
        }
      }
    };
    rim(outer);
    rim(inner.filter(([x]) => x < 60));
    rim([[59, N], [77.4, N]]);
    rim([[82.8, N], [96.5, N]]);
    rim([[96.5, N], [96.5, S]]);
    // Side pieces, the earth worn bare between them
    [[60.8, 65.2], [67.6, 72.2], [74.6, 79.2], [81.6, 85.6]].forEach(([a, b]) => {
      lay([[a, S - 0.55], [b, S - 0.45], [b - 0.1, -169.2], [a + 0.1, -169.2]], pavers, 0.12);
    });
    [[61, 65.4], [67.8, 72.4]].forEach(([a, b]) => {
      lay([[a, N + 0.5], [b, N + 0.6], [b, G.z1 - 2.05], [a, G.z1 - 2.05]], pavers, 0.12);
    });
    lay([[DOOR.a - 1.6, S + 0.1], [DOOR.b + 1.2, S + 0.1], [DOOR.b + 0.2, -169.5], [DOOR.a - 0.2, -169.5]], pavers, 0.118); // to the canteen steps
    const branch = [[77.4, N - 0.1], [82.8, N - 0.1], [X, ENTRY[0] - 0.4], [X, ENTRY[1] + 0.2], [84.8, ENTRY[1] + 0.1]];
    lay(branch, pavers, 0.119);
    rim([branch[1], branch[2]]);
    rim([branch[4], branch[0]]);
    // Red dust, then grass towards the far end
    lay(bend([[53.6, -154.4], [53.6, N + 0.3, 4.6], [60.4, N + 0.3], [60.4, G.z1 - 1], [54.2, G.z1 - 1], [54.2, -154.4]]), earth, 0.094);
    strip(59, -162, 76, G.z1 - 2, 0.095, earth);
    strip(60.4, -169.3, 87, S, 0.095, earth);
    strip(75.2, N, X + 2.4, I.z1 - 0.9, 0.094, earth);
    strip(X + 1.6, I.z1 - 3.4, 107.4, I.z1 - 1.4, 0.092, earth);
    [[91.4, -160.1, 2.6, 1.0], [97, -160.0, 3.0, 1.2], [102.6, -160.3, 3.6, 1.8], [100.6, -164.6, 3.8, 2.6], [104.8, -165.6, 2.6, 3.0], [97.8, -167.4, 3.6, 1.2]].forEach(([x, z, rx, rz], i) => grass(x, z, rx, rz, 0.1 + i * 0.002));
    // Dark stones left in a heap by the end wall
    for (let i = 0; i < 46 / few; i += 1) {
      const a = rand(0, Math.PI * 2);
      const r = Math.sqrt(Math.random()) * 1.7;
      const s = rand(0.16, 0.4);
      p.ball(s, s * 0.7, s * 0.85, 98.6 + Math.cos(a) * r, 0.12 + (1.7 - r) * 0.34 * Math.random(), -161.4 + Math.sin(a) * r * 0.7, any(['#5a5c5e', '#6c6e6f', '#4b4d50', '#7c7b78']), { seg: 6, rings: 4, rot: [rand(0, 3), rand(0, 3), 0] });
    }
    for (let i = 0; i < 60 / few; i += 1) blade(rand(97.4, 107), 0.08, rand(-168, -159.5), rand(0.5, 0.9), any(GREEN));
    // Black hose lying across
    const hose = [[60, 0.13, -168.6], [66, 0.13, -168.9], [71.5, 0.13, -167.4], [74.5, 0.2, -164.6], [78, 0.16, -163.1], [80.2, 0.13, -160.4], [79.2, 0.13, -156]].map((v) => new THREE.Vector3(...v));
    p.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hose), 140, 0.024, 7), '#26282b', 0, 0, 0);
  }

  // --- Planters: bare concrete round the corner of Block G, pale green along both walls ---------------
  {
    const path = bend([[53.3, -154.6], [53.3, G.z1 - 2.2, 4.4], [59.6, G.z1 - 2.2]]);
    lay([...path, [59.6, G.z1], [54.2, G.z1], [54.2, -154.6]], soil, 0.62);
    for (let i = 1; i < path.length; i += 1) {
      const [q, r] = [path[i - 1], path[i]];
      const l = Math.hypot(r[0] - q[0], r[1] - q[1]);
      const bits = Math.max(1, Math.round(l / 1.1));
      for (let k = 0; k < bits; k += 1) {
        const t = (k + 0.5) / bits;
        p.box(l / bits - 0.015, 0.78, 0.16, q[0] + (r[0] - q[0]) * t, 0.39, q[1] + (r[1] - q[1]) * t, any(['#a8a297', '#9f998e', '#b1aba0']), { rot: [0, -Math.atan2(r[1] - q[1], r[0] - q[0]), 0] });
      }
    }
    for (let i = 0; i < 20 / few; i += 1) {
      const t = rand(0.04, 0.96);
      const [q] = [path[Math.floor(t * path.length)]];
      scrub(q[0] + (q[0] < 55 ? 0.5 : 0.1), 0.6, q[1] + (q[1] < -159 ? 0.55 : 0.4), 0.32, rand(0.3, 0.55), LIME);
    }
    [[56.2, G.z1 - 0.9], [58.4, G.z1 - 1.0]].forEach(([x, z]) => {
      for (let i = 0; i < 3; i += 1) scrub(x, 0.6 + i * 0.35, z, 0.65, 0.6, ['#3d6b2c', '#4a7a33', '#335a26', '#6b9640']);
    });

    const pale = (x0, x1, z, way) => {
      for (let x = x0; x < x1 - 0.1; x += 1.5) {
        const w = Math.min(1.5, x1 - x);
        p.box(w - 0.03, 0.62, 0.14, x + w / 2, 0.31, z, any(PALE));
        p.box(w, 0.05, 0.2, x + w / 2, 0.64, z, '#bcd6b2');
      }
      [x0, x1].forEach((x) => p.box(0.14, 0.62, 1.9, x, 0.31, z + way * 1, '#a5c79c'));
    };
    pale(60, 75.2, G.z1 - 1.95, 1);
    strip(60, G.z1 - 1.95, 75.2, G.z1, 0.5, soil);
    for (let x = 60.5; x < 75; x += 0.6 * few) scrub(x, 0.48, G.z1 - 1.3 + rand(-0.25, 0.25), 0.42, rand(0.35, 0.7), x > 68 ? ['#8a7a3c', '#6f8a3a', '#a5a04a', '#8c5a44'] : LIME);
    const edge = CIVIL.z0 + 2.15;
    [[60.4, DOOR.a - 0.1], [DOOR.b + 0.1, 103.8]].forEach(([a, b]) => {
      pale(a, b, edge, -1);
      strip(a, edge, b, CIVIL.z0, 0.5, soil);
    });
    for (let x = 60.9; x < DOOR.a - 0.5; x += 0.62 * few) scrub(x, 0.48, edge - 0.6 + rand(-0.2, 0.2), 0.42, rand(0.35, 0.65), x < 80 ? LIME : ['#8c5a44', '#a5643e', '#6f7a3a', '#7d4a3a']);
    for (let x = DOOR.b + 2.6; x < 103.5; x += 0.42 * few) {
      if (x < 97.6) lily(x, 0.48, edge - 0.7 + rand(-0.3, 0.3), rand(1.2, 1.7), any(['#8fa95c', '#a4b86c', '#7d9a4c']));
      else cordyline(x, 0.48, edge - 0.7 + rand(-0.3, 0.3), rand(1.1, 1.7), any(PINK));
    }
    // Before the I block: snake plants behind their own low kerb
    pale(X + 0.6, 103, I.z1 - 1.7, 1);
    strip(X + 0.6, I.z1 - 1.7, 103, I.z1, 0.45, soil);
    for (let x = X + 1; x < 102.6; x += 0.7 * few) lily(x, 0.42, I.z1 - 1.25 + rand(-0.15, 0.15), rand(0.9, 1.4), any(['#6f8a4c', '#a9b45c', '#5d7a44']));
  }

  // =============================================================================================
  // The canteen: painted wall, steps, the blue door and its boards
  // =============================================================================================
  {
    const n = on('z', CIVIL.z0, 1);
    const from = DOOR.a - MURAL;
    const z = CIVIL.z0;
    mesh(MURAL, 2.6, makeMural(), [from + MURAL / 2, 1.75, z + 0.125], 0);
    mesh(FAR_TOWER - DOOR.b, 2.6, makeFarMural(), [(DOOR.b + FAR_TOWER) / 2, 1.75, z + 0.125], 0);
    // Rainbow ledge above it
    const inks = ['#e2b64a', '#e2b64a', '#4fa3a0', '#7fbfd8', '#d98a86', '#5f86c4', '#e2a24a', '#c9d06a'];
    for (let x = from + 0.4, i = 0; x < FAR_TOWER; x += 1.1, i += 1) if (x < DOOR.a - 0.8 || x > DOOR.b + 0.4) n(plain, x, 3.12, 0.43, 1.12, 0.16, 0.86, inks[Math.floor(i / 3) % inks.length]);
    // Windows behind steel mesh
    [[79.4, 2.3]].forEach(([x, w]) => {
      n(plain, x, 2.0, 0.15, w, 1.6, 0.06, '#e4e6e2');
      n(plain, x, 2.0, 0.185, w - 0.14, 1.46, 0.02, '#66717a');
      for (let v = 1; v < 11; v += 1) n(plain, x, 1.27 + v * 0.133, 0.2, w - 0.14, 0.012, 0.01, '#c9cfd0');
      for (let v = 1; v < 16; v += 1) n(plain, x - w / 2 + 0.07 + ((w - 0.14) * v) / 16, 2.0, 0.2, 0.012, 1.46, 0.01, '#c9cfd0');
    });
    mesh(1.98, 1.32, makeCareNotice(), [86.25, 2.3, z + 0.2], 0);
    // Steps and doorway
    const mid = (DOOR.a + DOOR.b) / 2;
    const w = DOOR.b - DOOR.a;
    for (let i = 0; i < 5; i += 1) {
      const y = DOOR.floor - i * 0.16;
      p.box(w, y, 0.34, mid, y / 2, z + 0.84 + i * 0.32, '#34363a');
      p.box(w, 0.02, 0.05, mid, y, z + 0.99 + i * 0.32, '#5a5d62');
    }
    p.box(w, DOOR.floor, 0.7, mid, DOOR.floor / 2, z + 0.35, '#5f5a54');
    mesh(3.0, 2.95, makeHall(), [mid, DOOR.floor + 1.47, z + 0.13], 0, 0.9);
    const BLUE = '#3f8fd4';
    [-1, 1].forEach((k) => n(plain, mid + k * 1.6, DOOR.floor + 1.5, 0.16, 0.2, 3.05, 0.2, BLUE));
    for (let i = 0; i < 4; i += 1) n(plain, mid, 3.72 - i * 0.1, 0.2, 3.0, 0.09, 0.06, i % 2 ? '#3a80bf' : '#4a95d6');
    p.bar([mid - 1.75, 3.9, z + 0.34], [mid + 1.75, 3.9, z + 0.34], 0.27, BLUE, { seg: 14 });
    // The boards on the ledge
    const board = (map, bw, bh, x, y, out) => {
      p.box(bw + 0.08, bh + 0.08, 0.14, x, y, z + out - 0.08, '#c4c8cc');
      mesh(bw, bh, map, [x, y, z + out], 0, 0.75);
    };
    board(makeDrinkBoard(), 4.0, 1.66, 82.95, 4.08, 0.72);
    board(makeNameplate(), 2.44, 1.66, 86.22, 4.08, 0.72);
    board(makeCourtSign(), 3.0, 1.24, 89.05, 4.84, 0.6);
    // Lamps on arms, coolers in a cluster with their wires
    [70.8, 79.6, 86.6, 94.2].forEach((x) => {
      const y = x === 86.6 ? 5.4 : 4.7;
      p.bar([x, y - 0.8, z + 0.2], [x, y, z + 0.35], 0.03, '#26282b', { seg: 6 });
      p.bar([x, y, z + 0.35], [x + 0.5, y + 0.85, z + 1.1], 0.03, '#26282b', { seg: 6 });
      p.box(0.4, 0.07, 0.28, x + 0.6, y + 0.92, z + 1.22, '#4a4d52', { rot: [0, -0.8, 0.2] });
    });
    [[88.4, 7.6], [90.2, 7.5], [91.7, 7.55], [94.4, 7.4], [79.4, 11.3], [84, 11.2], [87.9, 11.15]].forEach(([x, y]) => {
      cooler((list, u, v, out, ...rest) => n(list, u, v, out + 0.1, ...rest), x, y);
      n(plain, x, y - 0.36, 0.3, 0.9, 0.06, 0.4, '#8a6a4a');
    });
    [[88.6, 90], [90.4, 91.6], [91.9, 94.2]].forEach(([a, b]) => {
      const line = [[a, 7.3], [(a + b) / 2, 6.95], [b, 7.3]].map(([x, y]) => new THREE.Vector3(x, y, z + 0.3));
      p.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line), 12, 0.018, 4), '#26282b', 0, 0, 0);
    });
    // Open window and kitchen flues past the door
    panes(n, 93.7, 3.95, 1.7, 0.75, 2, 0.12);
    [96.4, 97.7].forEach((x) => {
      n(plain, x, 3.95, 0.12, 0.95, 0.95, 0.02, '#8f8b80');
      n(plain, x, 3.95, 0.16, 0.55, 0.55, 0.06, '#1f1f20');
    });
    // Plain teal bin
    p.lathe([[0.3, 0], [0.36, 0.86], [0.39, 0.88], [0.39, 0.95], [0.33, 0.95], [0.3, 0.2], [0, 0.18]], 92.6, 0.08, -168.6, '#2f9a84', { seg: 16 });
  }

  // --- Second stair tower of Civil, never painted ---------------------------------------------------------
  {
    const [a, b, high] = [FAR_TOWER, CIVIL.x1 + 0.5, 25.2];
    const z = CIVIL.z0;
    wall.push([(a + b) / 2, high / 2, z - 2.6, b - a, high, 5.9, '#aaa79f'], [(a + b) / 2, high + 0.08, z - 2.6, b - a + 0.3, 0.22, 6.2, '#bdb9b0']);
    const n = on('z', z + 0.35, 1);
    [5.9, 9.5, 13.1, 16.7, 20.3].forEach((y, i) => {
      screen((a + b) / 2, y, z + 0.372, 3.6, i < 4 ? 2.1 : 1.0, 0);
      n(wall, (a + b) / 2, y - 1.7, 0.02, b - a, 0.5, 0.06, '#c6c3bb');
    });
    for (let i = 0; i < 22; i += 1) n(plain, rand(a + 0.2, b - 0.2), rand(3, 24.6), 0.006, rand(0.1, 0.5), rand(0.4, 2.4), 0.008, any(['#9a978f', '#b8b5ad', '#8f8c85']));
    win(n, a + 2.2, 23, 1.2, 1.1);
  }

  // =============================================================================================
  // Behind Civil: the bike lane, the trees and the wall by the gate
  // =============================================================================================
  {
    const b = on('z', CIVIL.z1, -1);
    const mid = (CIVIL.x0 + CIVIL.x1) / 2;
    b(wall, mid, CIVIL.h / 2, 0.03, CIVIL.x1 - CIVIL.x0, CIVIL.h, 0.1, '#9a8f80');
    const xs = [];
    for (let x = 63.6; x < CIVIL.x1 - 1; x += 4.2) xs.push(x);
    upper(b, CIVIL.x1, CIVIL.x0 - 0.8, xs, true);
    xs.forEach((x, i) => {
      if (i > 0) {
        b(plain, x, 1.7, 0.12, 1.6, 1.7, 0.05, '#d9dad4');
        b(plain, x, 1.7, 0.15, 1.46, 1.56, 0.03, '#5d666a');
        for (let v = 1; v < 10; v += 1) b(plain, x, 0.92 + v * 0.156, 0.17, 1.46, 0.012, 0.01, '#b9bfbd');
      }
      if (i % 2) p.bar([x + 2.1, 0.2, CIVIL.z1 - 0.22], [x + 2.1, CIVIL.h, CIVIL.z1 - 0.22], 0.085, i % 4 === 1 ? '#8d8372' : '#b9b09e', { seg: 8 });
    });
    p.bar([CIVIL.x0 + 0.25, 0.2, CIVIL.z1 - 0.22], [CIVIL.x0 + 0.25, CIVIL.h, CIVIL.z1 - 0.22], 0.08, '#8d8372', { seg: 8 });
    // Kitchen blowers far down the wall
    for (let i = 0; i < 4; i += 1) p.box(1.0, 1.0, 0.8, 90 + i * 1.5, 4.7, CIVIL.z1 - 0.7, i % 2 ? '#26282b' : '#d5d6d0');
    sign(makeHostelSign(), 2.1, 1.26, 61.7, 2.25, CIVIL.z1 - 0.14, '-z');
    // Low concrete ledge to sit on
    for (let x = 65; x < 98; x += 3.2) p.box(3.1, 0.42, 0.6, x + 1.55, 0.21, CIVIL.z1 - 0.62, any(['#a9a294', '#b3ac9d', '#9f988a']));

    const [near, far] = [CIVIL.z1 - 0.2, CIVIL.z1 - 6.3];
    strip(56.4, far, 108, near, 0.12, concrete);
    castle(p, bend([[56.6, wallZ + 3.4], [56.6, far - 0.3, 1.2], [107.6, far - 0.3]]), true);
    strip(56.6, wallZ, 108, far - 0.3, 0.095, earth);
    for (let x = 58; x < 106; x += 0.5 * few) if (Math.random() < 0.85) lily(x, 0.08, far - 0.75 + rand(-0.2, 0.2), rand(1.0, 1.5), any(['#4f8a34', '#5f9a3c', '#437a2e', '#7fb044']));
    // Weathered blockwork from the guard room to the end, and back round the grass
    for (let x = 57; x < 108; x += 3.2) {
      for (let r = 0; r < 5; r += 1) p.box(3.18, 0.42, 0.18, x + 1.6, 0.21 + r * 0.43, wallZ, any(['#a79f91', '#9b9384', '#b1a99b', '#918a7c']));
      p.box(0.3, 2.3, 0.3, x, 1.15, wallZ, '#8a8275');
    }
    for (let z = wallZ; z < -158; z += 3.4) p.box(0.18, 2.1, 3.36, 108.1, 1.05, z + 1.7, any(['#c4b48c', '#b9a980', '#cbbb94']));
    [[60.4, -203.2, 1.9, 1.4, 2], [66.4, -203.6, 1.8, 3.7, 0], [73.5, -203.3, 1.95, 5.0, 1], [81, -203.6, 1.75, 0.6, 2], [89.5, -203.4, 1.85, 2.6, 0], [98, -203.6, 1.8, 4.2, 1]].forEach((t) => neem(...t));
    // Benches under them
    [63.4, 70, 77.3].forEach((x) => {
      p.box(1.9, 0.1, 0.5, x, 0.5, -203.9, '#a59d90');
      [-0.7, 0.7].forEach((d) => p.box(0.18, 0.45, 0.42, x + d, 0.23, -203.9, '#8f877a'));
    });
    standard(57.6, -205, 1.7, 0.6);
  }
  strip(104, wallZ, 108, G.z1 - 2, 0.085, sand);
}
