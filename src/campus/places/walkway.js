import * as THREE from 'three';
import { rand, canvasTexture, worldMapped, bounce } from '../kit/campusKit.js';
import { collector } from './mainGate.js';
import { bend, patch, line, lamp, steps } from '../kit/paths.js';
import { wallKit, endWall, BRICK, GROOVE, STRIP } from '../kit/wallKit.js';

/*
 * The walk from the admin block between the departments, rebuilt from the
 * photographs: the fronts of CSE and ECE, then CHEM and EEE, with their name
 * boards, ramps and paved entrances; the stepped kerbs and mast trees; and the
 * lane between the blocks, asphalt on the ECE side and a dirt track on the other.
 *
 * Real metres, on the same origin as adminBack.js: x = 0 is the middle of the
 * walk, -z leads to Mechanical, +x is the ECE side.
 */
const WALL = 6.43; // from the middle of the walk to the fronts
const PATH = 1.95;
const LONG = 32.65; // length of a front
const START = -20.45; // where adminBack.js leaves off
const LANE = { z: -57.86, w: 5 };
export const DOOR = { half: 1.8, deep: 6.5 }; // the entrance corridors, cut into the blocks in campusScene.js
const BLOCKS = [
  { k: -1, a: START, name: ['SRI RAJAH VASIREDDY VENKATADRI NAIDU', 'DEPT. OF CSE'], mesh: 0.36, sign: 1.12 },
  { k: 1, a: START, name: ['DEPT. OF ECE'], mesh: 0.2, sign: 0.92 },
  { k: -1, a: -62.6, name: ['DEPT OF', 'CHEMICAL ENGG'], mesh: 0.3, sign: 1.05 },
  { k: 1, a: -62.6, name: ['DEPT. OF EEE'], mesh: 0.72, sign: 0.88 },
].map((b) => ({ ...b, c: b.a - LONG / 2 }));

const W = '#fbf9f2';
const CREAM = '#f1e6c8';
const LIME = ['#8fbf2c', '#a5cf38', '#7aa92a', '#b7d94a'];
const GREEN = ['#5f8230', '#6f9438', '#4f7029', '#84a040'];
const DEEP = ['#2f5a26', '#3b6a2c', '#46752f', '#58863a'];
const LILY = ['#4f8a34', '#5f9a3c', '#437a2e', '#7fb044'];
const CORDY = ['#a92f5a', '#6d2440', '#4a2238', '#c23a6a', '#39402c'];
const BLOOM = [...DEEP, ...DEEP, '#5f8a3a', '#f0dfe2'];
const PINK = [...DEEP, ...DEEP, '#5f8a3a', '#d9678e'];
const any = (list) => list[Math.floor(Math.random() * list.length)];

/* Raised blue letters on white, inside a blue frame. */
export const makeName = (lines, tall) =>
  canvasTexture(1024, Math.round((1024 * tall) / 3.7), (g, w, h) => {
    g.fillStyle = '#3f57a6';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#f6f5f0';
    g.fillRect(14, 14, w - 28, h - 28);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const write = (text, y, size, face, wide) => {
      g.font = `700 ${size}px ${face}`;
      [['#c9c5ba', 4], ['#22347f', 0]].forEach(([ink, off]) => {
        g.fillStyle = ink;
        g.fillText(text, w / 2 + off, y + off, wide);
      });
    };
    const serif = '"Times New Roman", Georgia, serif';
    if (lines.length === 1) write(lines[0], h * 0.53, h * 0.72, serif, w - 80);
    else if (lines[0].length > 12) {
      write(lines[0], h * 0.21, h * 0.17, 'Arial, sans-serif', w - 70);
      write(lines[1], h * 0.64, h * 0.62, serif, w - 90);
    } else {
      write(lines[0], h * 0.26, h * 0.34, serif, w - 300);
      write(lines[1], h * 0.68, h * 0.48, serif, w - 90);
    }
  });

/* The rooms on every floor, one white board outside each block. */
const ROOMS = {
  CSE: ['C - BLOCK', 'DEPT. of CSE', ['Faculty Rooms', 'Class Rooms', 'Laboratories'], ['HOD Cabin', 'Seminar Hall', 'Office Attendant Cabin', 'Dept. Exam Cell', 'Class Rooms', 'Laboratories'], ['Class Rooms', 'Faculty Rooms', 'Dept. Library', 'Laboratories'], ['Class Rooms', 'Faculty Rooms', 'Laboratories']],
  ECE: ['B - BLOCK', 'DEPT. OF ECE', ['Seminar Hall', "HOD's Chamber", 'Department Library', 'Department Office Room', 'Class Rooms', 'Faculty Rooms'], ['Class Rooms', 'Faculty Rooms'], ['Class Rooms', 'Faculty Rooms'], ['Class Rooms', 'Faculty Rooms']],
  CHEM: ['D - BLOCK', 'DEPT. OF CHEMICAL ENGINEERING', ['CRT Halls', "HOD's Room", 'M.O. Lab', 'H.T. Lab', 'C.T. Lab', 'Faculty Room'], ['Research Lab', 'Internal Quality Assurance Cell', 'Faculty Rooms', 'CRE Lab', 'Computer Lab', 'Dept Library', 'Seminar Hall'], ['Class Rooms', 'Store Room', 'Faculty Room'], ['PDC Lab', 'Faculty Room', 'M.T. Lab', 'Class Rooms']],
  EEE: ['E - BLOCK', 'DEPT. OF EEE', ['Class Rooms', 'Faculty Rooms'], ['Class Rooms', 'Faculty Rooms'], ['Class Rooms', 'Project Lab', 'Faculty Rooms'], ['Class Rooms', 'Faculty Rooms']],
};
const makeRooms = ([block, title, ...floors]) =>
  canvasTexture(512, 736, (g, w, h) => {
    g.fillStyle = '#2f62b5';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#f3f5f6';
    g.fillRect(9, 9, w - 18, h - 18);
    g.strokeStyle = '#4a69a8';
    g.lineWidth = 2;
    g.strokeRect(22, 22, w - 44, h - 44);
    const split = 188;
    g.textBaseline = 'middle';
    g.textAlign = 'center';
    g.fillStyle = '#c9353d';
    g.font = '700 23px Arial, sans-serif';
    g.fillText(block, (22 + split) / 2, 46, split - 34);
    g.fillText(title, (split + w - 22) / 2, 46, w - split - 40);
    const rows = floors.map((f) => Math.max(3, f.length) + 0.7);
    const unit = (h - 22 - 70) / rows.reduce((a, b) => a + b, 0);
    let y = 70;
    g.textAlign = 'left';
    g.fillStyle = '#2b4a96';
    floors.forEach((f, i) => {
      g.strokeRect(22, y, w - 44, 0.5);
      g.font = '700 20px Arial, sans-serif';
      g.fillText(['GROUND FLOOR', 'FIRST FLOOR', 'SECOND FLOOR', 'THIRD FLOOR'][i], 30, y + unit * 0.8, split - 38);
      g.font = `700 ${Math.min(22, unit * 0.82)}px Arial, sans-serif`;
      f.forEach((room, j) => g.fillText(room, split + 10, y + unit * (j + 0.85), w - split - 44));
      y += unit * rows[i];
    });
    g.strokeRect(split, 22, 0.5, h - 44);
  });

const words = (g, list) =>
  list.forEach(([text, x, y, size, ink, wide, face = 'Arial, sans-serif']) => {
    g.font = `700 ${size}px ${face}`;
    g.fillStyle = ink;
    g.fillText(text, x, y, wide);
  });
const COLLEGE = 'Anil Neerukonda Institute of Technology & Sciences';

/* The yellow board beside the CSE entrance; names and sponsors are left out. */
const makeCheer = () =>
  canvasTexture(768, 704, (g, w, h) => {
    const back = g.createLinearGradient(0, 0, w, h);
    back.addColorStop(0, '#f8e7b4');
    back.addColorStop(0.55, '#f1cf63');
    back.addColorStop(1, '#eeb93c');
    g.fillStyle = back;
    g.fillRect(0, 0, w, h);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#b3232d';
    g.fillRect(150, 104, w - 300, 66);
    words(g, [[COLLEGE, w / 2, 56, 34, '#5b2a1c', w - 60], ['DEPARTMENT OF CSE', w / 2, 139, 44, '#fff3cf', w - 330]]);
    g.fillStyle = '#4b2a68';
    g.beginPath();
    g.ellipse(w / 2, 292, 262, 82, 0, 0, 6.3);
    g.fill();
    g.strokeStyle = '#e0a52c';
    g.lineWidth = 9;
    g.stroke();
    words(g, [['Congratulations', w / 2, 294, 78, '#ffe08a', 460, '"Brush Script MT", "Segoe Script", cursive']]);
    for (let i = 0; i < 24; i += 1) {
      g.fillStyle = ['#b3232d', '#4b2a68', '#2f7a6a', '#e07b2c'][i % 4];
      g.fillRect(rand(30, w - 40), rand(190, 400), 9, 15);
    }
    g.fillStyle = 'rgba(255, 250, 232, 0.85)';
    g.fillRect(40, 424, w - 80, 238);
    // Rows of small print
    for (let r = 0; r < 6; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        g.fillStyle = c ? '#8a7a66' : '#b3232d';
        g.fillRect(70 + c * 222, 448 + r * 35, rand(110, 170), 11);
      }
    }
  });

/* Blue and red board beside the EEE entrance. */
const makeRecord = () =>
  canvasTexture(768, 616, (g, w, h) => {
    g.fillStyle = '#f2f3f5';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#b8262f';
    g.fillRect(0, 0, w, 118);
    g.fillStyle = '#1f3a86';
    g.fillRect(0, 118, w * 0.56, h * 0.55);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const x = w * 0.28;
    words(g, [[COLLEGE, w / 2, 58, 36, '#ffffff', w - 50], ['DEPARTMENT OF', x, 152, 25, '#dfe6fb', 380], ['ELECTRICAL & ELECTRONICS', x, 186, 27, '#ffffff', 390], ['ENGINEERING', x, 220, 27, '#ffffff', 380], ['100%', x, 314, 120, '#ffffff', 370], ['PLACEMENTS', x, 408, 50, '#ffd84a', 370]]);
    for (let r = 0; r < 7; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        g.fillStyle = ['#dfe5ee', '#e9e4dc', '#dde8e4'][(r + c) % 3];
        g.fillRect(452 + c * 102, 140 + r * 45, 88, 32);
      }
    }
    g.fillStyle = '#23262d';
    g.fillRect(0, h - 146, w, 146);
  });

const makeNotice = () =>
  canvasTexture(640, 560, (g, w, h) => {
    g.fillStyle = '#e9f0ee';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#cfe0e6';
    g.fillRect(0, 0, w, 176);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#3f8fc4';
    g.fillRect(0, h - 74, w, 74);
    g.fillStyle = '#3c5350';
    g.fillRect(30, 404, w - 60, 54);
    words(g, [[COLLEGE.toUpperCase(), w / 2, 132, 26, '#2c4f86', w - 60], ['Please sanitise before', w / 2, 216, 32, '#7a8f52', 420], ['you Enter or Touch', w / 2, 260, 36, '#6a6452', 420], ['Wear a mask', w / 2, 312, 34, '#4f6d74', 400], ['MAINTAIN SOCIAL DISTANCING', w / 2, 368, 32, '#33454a', w - 150], ['PLEASE KEEP A SAFE DISTANCE', w / 2, 432, 28, '#eef3f0', w - 170]]);
    [[70, 216], [w - 70, 216]].forEach(([x, y]) => {
      g.fillStyle = '#4d7f95';
      g.fillRect(x - 15, y - 8, 30, 74);
      g.fillRect(x - 7, y - 30, 14, 22);
    });
  });

const makePlain = (w, h, lines, { back, ink, size }) =>
  canvasTexture(w, h, (g) => {
    g.fillStyle = ink;
    g.fillRect(0, 0, w, h);
    g.fillStyle = back;
    g.fillRect(7, 7, w - 14, h - 14);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    lines.forEach((t, i) => words(g, [[t, w / 2, (h / lines.length) * (i + 0.5) + 2, size, ink, w - 34]]));
  });

const makeAccess = () =>
  canvasTexture(256, 400, (g, w, h) => {
    g.fillStyle = '#1d62b4';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ffffff';
    g.fillStyle = '#ffffff';
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.lineWidth = 6;
    g.strokeRect(12, 12, w - 24, h - 24);
    g.beginPath();
    g.arc(112, 62, 17, 0, 6.3);
    g.fill();
    g.lineWidth = 17;
    g.beginPath();
    g.moveTo(114, 96);
    g.lineTo(120, 160);
    g.lineTo(168, 160);
    g.lineTo(188, 214);
    g.moveTo(118, 122);
    g.lineTo(162, 122);
    g.stroke();
    g.lineWidth = 12;
    g.beginPath();
    g.arc(116, 184, 50, -2.3, 1.0, true);
    g.stroke();
    g.textAlign = 'center';
    words(g, [['WHEELCHAIR', w / 2, 300, 30, '#ffffff', w - 40], ['ACCESSIBLE', w / 2, 344, 30, '#ffffff', w - 40]]);
  });

const makeChecks = () =>
  canvasTexture(256, 256, (g, w, h) => {
    for (let i = 0; i < 4; i += 1) {
      for (let j = 0; j < 4; j += 1) {
        g.fillStyle = (i + j) % 2 ? ['#6f4330', '#66392a', '#784a36'][(i * 2 + j) % 3] : ['#e6dac0', '#ddcfb2', '#eadfc8'][(i + j * 2) % 3];
        g.fillRect((i * w) / 4, (j * h) / 4, w / 4, h / 4);
        g.strokeStyle = 'rgba(70, 58, 46, 0.6)';
        g.strokeRect((i * w) / 4, (j * h) / 4, w / 4, h / 4);
      }
    }
  }, { repeat: [1, 1] });

/* Worn pale concrete: soft clouds of dust, hardly any grain. */
const makeSlab = () =>
  canvasTexture(1024, 1024, (g, w, h) => {
    g.fillStyle = '#b8ab98';
    g.fillRect(0, 0, w, h);
    const tones = ['212, 200, 180', '150, 136, 118', '196, 178, 150', '168, 158, 146'];
    for (let i = 0; i < 150; i += 1) {
      const [x, y, r] = [rand(0, w), rand(0, h), rand(40, 170)];
      const tone = tones[i % 4];
      [-w, 0, w].forEach((ox) => [-h, 0, h].forEach((oy) => {
        if (x + ox + r < 0 || x + ox - r > w || y + oy + r < 0 || y + oy - r > h) return;
        const v = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
        v.addColorStop(0, `rgba(${tone}, 0.3)`);
        v.addColorStop(1, `rgba(${tone}, 0)`);
        g.fillStyle = v;
        g.fillRect(x + ox - r, y + oy - r, r * 2, r * 2);
      }));
    }
    for (let i = 0; i < 26000; i += 1) {
      g.fillStyle = `rgba(${i % 3 ? '96, 84, 70' : '232, 222, 204'}, ${rand(0.05, 0.24)})`;
      g.fillRect(rand(0, w), rand(0, h), rand(1, 2.6), rand(1, 2.6));
    }
  }, { repeat: [1 / 7, 1 / 7] });

export function buildWalkway({ std, track, mobile, plaster, land, roadMat, green }) {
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
  const { wall, plain, inner, on, cooler, finish } = kit;
  const { lily, bush, scrub, neem, sapling, cordyline, blade, taro, mast } = green;
  const picture = (map, light = 0.75) => bounce(std({ map: track(map) }), light);
  const checks = bounce(std({ map: track(makeChecks()), side: THREE.DoubleSide }), 0.5);
  const cable = (points, r, colour) => p.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((v) => new THREE.Vector3(...v))), points.length * 8, r, 5), colour, 0, 0, 0);

  /* Sliding window: white frame, dark panes, some with curtains, bars behind. */
  const glass = (f, z, y, w, h, n) => {
    f(plain, z, y, 0.04, w + 0.16, h + 0.16, 0.1, '#f6f6f2');
    const curtain = Math.random() < 0.45 ? any(['#c9b896', '#b98f78', '#d8d3c4', '#a8a08c']) : null;
    for (let i = 0; i < n; i += 1) {
      const at = z + ((i + 0.5) / n - 0.5) * w;
      f(plain, at, y, 0.075, w / n - 0.07, h - 0.05, 0.06, any(['#2f383c', '#3d474c', '#262c30', '#566468', '#7d8f97']));
      if (curtain && Math.random() < 0.7) f(plain, at, y, 0.085, w / n - 0.12, h - 0.1, 0.05, curtain);
    }
    for (let z1 = -w / 2 + 0.16; z1 < w / 2; z1 += 0.2) f(plain, z + z1, y, 0.115, 0.018, h - 0.06, 0.012, '#dcdcd6');
  };

  // --- The four fronts -------------------------------------------------------------------------------------------
  // From the middle outwards: entrance, red column, narrow bay, white pier, wide bay, red corner
  const front = ({ k, a, c, name, mesh, sign }, n) => {
    const f = on('x', k * WALL, -k);
    const b = a - LONG;
    const H = DOOR.half;
    const TOP = 2.95; // of the doorway
    // Bare wall, left open where the corridor runs in
    [-1, 1].forEach((e) => f(wall, c + e * (LONG / 2 + H) / 2, 7.75, -0.05, LONG / 2 - H, 15.5, 0.3, '#f6f3ea'));
    f(wall, c, (15.5 + TOP) / 2, -0.05, H * 2, 15.5 - TOP, 0.3, '#f6f3ea');
    f(wall, (a + b) / 2, 15.66, 0.02, LONG - 1, 0.46, 0.5, '#e9e6dc'); // weathered coping
    for (let i = 0; i < 70; i += 1) {
      const h = rand(0.08, 0.34);
      f(plain, rand(b + 2, a - 2), 15.88 - h / 2, 0.276, rand(0.05, 0.5), h, 0.006, any(['#cdc9be', '#b9b5aa', '#d8d4c9']));
    }

    const bay = (from, to, sides, floors) => {
      const [mid, wide] = [(from + to) / 2, to - from];
      f(wall, c + mid, 14.78, 0.2, wide, 0.78, 0.34, STRIP);
      for (let s = 0; s < 4; s += 1) {
        const y0 = 0.7 + s * 3.55;
        const [sill, head] = [y0 + 0.92, y0 + 2.28];
        const y = (sill + head) / 2;
        if (!floors && !s) continue;
        // Ledge over the windows, the cream band above it, the deep white band below
        f(wall, c + mid, head + 0.22, 0.42, wide, 0.17, 0.62, W);
        f(plain, c + mid, head + 0.72, 0.106, wide, 0.82, 0.012, CREAM);
        if (s) f(wall, c + mid, sill - 0.38, 0.38, wide, 0.68, 0.56, W);
        else f(wall, c + mid, sill - 0.09, 0.2, wide, 0.16, 0.24, W);
        if (s < 3) f(plain, c + mid, head + 1.26, 0.3, wide, 0.03, 0.4, '#bab4a6');
        [-0.36, 0.1, 0.38].forEach((t) => {
          if (Math.random() < 0.6) p.bar([k * (WALL - 0.6), head + 0.12, c + mid + t * wide], [k * (WALL - 0.94), head + 0.1, c + mid + t * wide], 0.022, '#d9d5ca', { seg: 5 });
        });
        sides.forEach(([t, w, panes]) => {
          const at = c + mid + t * wide;
          glass(f, at, y, w, head - sill, panes);
          if (s && wide > 5 && Math.random() < 0.2) {
            cooler((list, z, v, out, ...rest) => f(list, z, v, out + 0.42, ...rest), at - Math.sign(t) * 0.25, sill + 0.3);
            p.bar([k * (WALL - 0.12), sill + 0.25, at + 0.62], [k * (WALL - 0.12), sill + 1.6, at + 0.66], 0.022, '#cfcbc0', { seg: 5 });
          }
        });
        // Shallow sunk panel between the two windows
        if (sides.length > 1) {
          f(plain, c + mid, y, 0.108, wide * 0.34, head - sill + 0.1, 0.012, '#f4eddb');
          [-1, 1].forEach((e) => f(wall, c + mid + e * wide * 0.185, y, 0.17, 0.16, head - sill + 0.3, 0.16, W));
        }
      }
    };
    bay(-H, H, [[0, 1.75, 3]], false);
    [-1, 1].forEach((e) => {
      bay(...[2.75, 5.65].map((v) => e * v).sort((x, y) => x - y), [[0, 1.75, 2]], true);
      bay(...[7.35, 14.3].map((v) => e * v).sort((x, y) => x - y), [[-0.33, 2.05, 3], [0.33, 2.05, 3]], true);
      // Broad white pier with its grooves
      f(wall, c + e * 6.5, 8, 0.36, 1.74, 16, 0.76, W);
      for (let y = 1.7; y < 16; y += 1.78) f(plain, c + e * 6.5, y, 0.742, 1.75, 0.03, 0.01, '#cfcabd');
      // Red columns either side of the entrance
      f(wall, c + e * 2.28, 8, 0.42, 0.96, 16.1, 0.94, BRICK);
      for (let y = 1.7; y < 16; y += 1.78) f(plain, c + e * 2.28, y, 0.892, 0.97, 0.04, 0.012, GROOVE);
      // Red corner, wrapping round to the end wall
      f(wall, c + e * 15.6, 8, 0.2, 2.6, 16.1, 0.62, BRICK);
      for (let y = 1.7; y < 16; y += 1.78) f(plain, c + e * 15.6, y, 0.512, 2.61, 0.045, 0.012, GROOVE);
    });

    // Entrance: name board, grille, blue shutter, and the corridor running in
    f(wall, c, 3.12, 0.32, H * 2, 0.3, 0.62, '#4b84bd');
    for (let i = 0; i < 5; i += 1) f(plain, c, 3.02 + i * 0.055, 0.636, H * 2, 0.012, 0.01, '#2f5f92');
    f(plain, c, 3.27 + mesh / 2, 0.36, H * 2, mesh, 0.06, '#1e2124');
    for (let z = -H + 0.09; z < H; z += 0.12) f(plain, c + z, 3.27 + mesh / 2, 0.4, 0.014, mesh, 0.014, '#6a7074');
    const low = 3.27 + mesh;
    f(wall, c, low + sign / 2, 0.42, H * 2 + 0.06, sign, 0.86, '#f3f1ea');
    const board = add(new THREE.PlaneGeometry(3.7, sign).rotateY((-k * Math.PI) / 2), picture(makeName(name, sign)), false);
    board.position.set(k * (WALL - 0.905), low + sign / 2, c);
    const FLOOR = 0.48;
    const deep = DOOR.deep;
    const x = (d) => k * (WALL + d);
    [-1, 1].forEach((e) => {
      inner.push([x(deep / 2), 1.6, c + e * (H - 0.06), deep, 3.2, 0.12, '#a3977f'], [x(deep / 2), 1.0, c + e * (H - 0.13), deep, 1.05, 0.02, '#5f7180']);
      [1.5, 3.6].forEach((d, i) => inner.push([x(d), 1.95, c + e * (H - 0.15), 1.1, 0.85, 0.05, i ? '#b9b3a2' : '#80592c']));
    });
    inner.push([x(deep / 2), 3.1, c, deep, 0.3, H * 2, '#8f8876'], [x(deep / 2), FLOOR - 0.1, c, deep, 0.2, H * 2, '#c9b9a0'], [x(deep - 0.05), 1.7, c, 0.1, 3, H * 2, '#6f6757'], [x(deep - 0.12), 1.55, c, 0.06, 2.1, 1.7, '#3b464b']);
    [1.6, 4.4].forEach((d) => plain.push([x(d), 2.92, c, 0.09, 0.05, 1.2, '#ffffff']));
    // Up to the door: a tiled ramp on one side of the rail, steps on the other
    const slope = (z0, z1, x0, y0, x1, y1) => {
      const geo = new THREE.BufferGeometry();
      const [run, wide] = [Math.hypot(x1 - x0, y1 - y0) / 1.2, (z1 - z0) / 1.2];
      geo.setAttribute('position', new THREE.Float32BufferAttribute([x0, y0, z0, x0, y0, z1, x1, y1, z0, x1, y1, z1], 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 0, wide, run, 0, run, wide], 2));
      geo.setIndex([0, 1, 2, 2, 1, 3]);
      geo.computeVertexNormals();
      if (geo.attributes.normal.getY(0) < 0) geo.attributes.normal.array.forEach((v, i, list) => { list[i] = -v; });
      add(geo, checks, false);
    };
    const e = n % 2 ? -1 : 1; // which half is the ramp
    const half = (q) => (q > 0 ? [c + 0.04, c + H] : [c - H, c - 0.04]);
    slope(...half(e), k * (WALL - 2.1), 0.1, k * (WALL - 0.3), FLOOR + 0.005);
    wall.push([k * (WALL - 0.15), FLOOR / 2, c, 0.62, FLOOR, H * 2, '#b59a80']);
    slope(c - H, c + H, k * (WALL - 0.46), FLOOR + 0.006, k * (WALL + 1.6), FLOOR + 0.006);
    for (let i = 0; i < 3; i += 1) {
      const [near, y] = [WALL - 1.38 + i * 0.32, 0.12 * (i + 1) + 0.05];
      const [z0, z1] = half(-e);
      wall.push([k * (near + 0.17), y / 2, (z0 + z1) / 2, 0.34, y, z1 - z0, '#6f4636']);
      slope(z0, z1, k * near, y + 0.004, k * (near + 0.34), y + 0.004);
    }
    [WALL - 2.05, WALL - 1.15, WALL - 0.3].forEach((d, i) => p.bar([k * d, 0.05, c], [k * d, 0.98 + i * 0.17, c], 0.022, '#c6cbcd', { seg: 7 }));
    [0, -0.42].forEach((y) => p.bar([k * (WALL - 2.05), 0.98 + y, c], [k * (WALL - 0.3), 1.32 + y, c], 0.022, '#c6cbcd', { seg: 7 }));
  };
  BLOCKS.forEach(front);

  // Ends of the blocks along the lane, and the far ends towards Mechanical
  [-1, 1].forEach((k) => {
    endWall(kit, p, { k, at: START - LONG, sign: -1, cool: 0.1 });
    endWall(kit, p, { k, at: -62.6, sign: 1, cool: 0.1 });
    endWall(kit, p, { k, at: -62.6 - LONG, sign: -1, cool: 0.1 });
  });
  const [CSE, ECE, CHEM, EEE] = BLOCKS;

  // --- Ground ------------------------------------------------------------------------------------------------------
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
  const turf = worldMapped(std({ map: land.turf.map }));
  turf.color.setRGB(3.3, 2.25, 1.75);
  turf.userData.stuff = 'soil';
  const slab = track(makeSlab());
  const concrete = worldMapped(std({ map: slab }));
  concrete.color.setRGB(2.0, 1.55, 1.18);
  const soil = worldMapped(std({ map: slab }));
  soil.color.setRGB(0.78, 0.36, 0.2);
  const sand = worldMapped(std({ map: roadMat.map }));
  sand.color.setRGB(5.2, 3.0, 1.5);
  const END = -96.4; // the crossing starts here; mechSide.js goes on from it
  strip(-PATH - 0.05, -2.1, PATH + 0.05, -113.5, 0.101, concrete);
  // Slab joints, cracks and old patches
  for (let z = -5.1; z > -112; z -= 4.6) p.box(PATH * 2, 0.006, 0.028, 0, 0.103, z, '#7d705f');
  for (let i = 0; i < 26; i += 1) {
    let [x, z, turn] = [rand(-1.7, 1.7), rand(-110, -4), rand(0, 6.28)];
    for (let j = 0; j < 7; j += 1) {
      turn += rand(-0.7, 0.7);
      const l = rand(0.12, 0.4);
      const [nx, nz] = [x + Math.cos(turn) * l, z + Math.sin(turn) * l];
      if (Math.abs(nx) > 1.85) break;
      p.box(l, 0.005, 0.014, (x + nx) / 2, 0.103, (z + nz) / 2, '#8b7c69', { rot: [0, -turn, 0] });
      [x, z] = [nx, nz];
    }
  }
  const laneNear = LANE.z + LANE.w / 2 + 0.1;
  const laneFar = LANE.z - LANE.w / 2 - 0.1;
  BLOCKS.forEach(({ k, a, c }) => {
    const [z0, z1] = a === START ? [a, laneNear] : [laneFar, END];
    // Turf up to the wall, a dug bed behind the trees
    strip(k * (PATH + 0.1), z0, k * WALL, z1, 0.072, turf);
    [[z0 - (a === START ? 0 : 3.4), c + 3.6], [c - 3.6, a - LONG + 0.6]].forEach(([from, to]) => {
      const edge = [];
      for (let z = from; z > to; z -= 0.8) edge.push([k * (3.45 + rand(-0.18, 0.18)), z]);
      lay([[k * WALL, from], ...edge, [k * 3.45, to], [k * WALL, to]], soil, 0.088);
    });
    // Paved way in, widening towards the walk
    lay([[k * PATH, c + 4.5], [k * (WALL - 0.4), c + 2.7], [k * (WALL - 0.4), c - 2.7], [k * PATH, c - 4.5]], concrete, 0.1025);
    // Kerbs: along the walk, turning in at the entrance
    const first = a === START ? [k * PATH, START - (k > 0 ? 0.4 : -0.2)] : [k * (PATH + 1.6), laneFar + 0.15];
    const lead = a === START ? [first] : [first, [k * PATH, laneFar - 0.15, 0.7]];
    steps(p, bend([...lead, [k * PATH, c + 4.5, 0.5], [k * (WALL - 0.75), c + 2.75]]));
    const tail = a === START ? (k > 0 ? [[PATH, laneNear, 0.9], [42.6, laneNear]] : [[-PATH, laneNear + 0.4, 0.7], [-PATH - 1.3, laneNear + 0.2]]) : k > 0 ? [[PATH, END, 0.8], [PATH + 2.2, END - 0.2]] : [[-PATH, -107.35]];
    steps(p, bend([[k * (WALL - 0.75), c - 2.75], [k * PATH, c - 4.5, 0.5], ...tail]));
  });

  // --- Boards, bins, pipes and lamps -----------------------------------------------------------------------------------
  const stand = (map, x, z, w, h, low, turn, { post = '#23262a', legs = 0.045 } = {}) => {
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
    [-1, 1].forEach((e) => p.box(legs * 1.5, low + h + 0.04, legs * 1.5, x + e * cos * (w / 2 + legs), (low + h) / 2, z - e * sin * (w / 2 + legs), post, { rot: [0, turn, 0] }));
    p.box(w + 0.02, h + 0.02, 0.03, x - sin * 0.02, low + h / 2, z - cos * 0.02, '#2c3138', { rot: [0, turn, 0] });
    const mesh = add(new THREE.PlaneGeometry(w, h), picture(map));
    mesh.position.set(x + sin * 0.004, low + h / 2, z + cos * 0.004);
    mesh.rotation.y = turn;
  };
  // Floor boards stand on the admin side of every entrance, turned a little to whoever walks up
  [[CSE, 'CSE'], [ECE, 'ECE'], [CHEM, 'CHEM'], [EEE, 'EEE']].forEach(([{ k, c }, key]) => stand(makeRooms(ROOMS[key]), k * 2.95, c + 5.15, 1.2, 1.72, 0.62, k > 0 ? -1.2 : 1.2));
  stand(makeCheer(), -3.7, CSE.c - 4.75, 2.5, 2.25, 0.75, 1.02);
  stand(makeRecord(), 3.3, EEE.c - 5.2, 2.1, 1.7, 0.95, -1.05);
  const posted = (map, k, z, y, w, h, out) => {
    const mesh = add(new THREE.PlaneGeometry(w, h).rotateY((-k * Math.PI) / 2), picture(map), false);
    mesh.position.set(k * (WALL - out), y, z);
  };
  posted(makeNotice(), -1, CSE.c + 10.85, 1.75, 1.75, 1.5, 0.2);
  posted(makePlain(640, 200, ['RAGGING IS A CRIME,', 'FRIENDSHIP IS SUBLIME'], { back: '#f0f1ee', ink: '#3b4a63', size: 50 }), 1, EEE.c + 10.85, 2.0, 2.0, 0.66, 0.2);
  const access = makeAccess();
  posted(access, -1, CSE.c - 2.28, 1.95, 0.44, 0.68, 0.9);
  posted(access, 1, EEE.c + 2.28, 1.95, 0.44, 0.68, 0.9);

  /* Dark green litter bin under a rounded hood. */
  const bin = (x, z, turn) =>
    p.within(new THREE.Matrix4().makeRotationY(turn).setPosition(x, 0.1, z), () => {
      p.box(0.5, 0.74, 0.42, 0, 0.4, 0, '#1d4a40');
      p.box(0.56, 0.05, 0.48, 0, 0.78, 0, '#17392f');
      p.put(new THREE.CylinderGeometry(0.235, 0.235, 0.55, 14, 1, false, 0, Math.PI), '#1f5145', 0, 0.8, 0, { rot: [0, 0, Math.PI / 2] });
      p.box(0.4, 0.14, 0.02, 0, 0.9, 0.2, '#0d1c18', { rot: [-0.5, 0, 0] });
      [-0.2, 0.2].forEach((d) => p.box(0.05, 0.1, 0.36, d, 0, 0, '#17201d'));
    });
  bin(2.6, ECE.c + 3.4, -1.2);
  bin(-5.3, CSE.c + 3.1, 1.4);
  bin(3.5, EEE.c + 3.25, -1.2);
  bin(-4.6, CHEM.c - 3.3, 1.4);

  // Fire mains up beside the red columns
  [[CSE, 2.98], [CHEM, -2.98]].forEach(([{ c }, d]) => {
    p.bar([-WALL + 0.55, 0.1, c + d], [-WALL + 0.55, 3.75, c + d], 0.055, '#c22a2c', { seg: 9 });
    p.bar([-WALL + 0.55, 3.75, c + d], [-WALL + 0.55, 3.75, c + d + Math.sign(d) * 1.9], 0.055, '#c22a2c', { seg: 9 });
    p.bar([-WALL + 0.55, 0.75, c + d], [-WALL + 0.9, 0.75, c + d], 0.07, '#c22a2c', { seg: 9 });
    p.ball(0.07, 0.07, 0.07, -WALL + 0.55, 3.75, c + d, '#c22a2c', { seg: 9, rings: 6 });
  });
  [START - 0.3, ECE.c - 6, -53.6, EEE.c + 11, EEE.c - 7.2, END + 1.2].forEach((z) => lamp(p, 2.45, z, -1, 0));
  // Garden hose left along the kerb
  cable([[2.3, 0.12, -38.8 - 4], [2.6, 0.12, -45], [2.35, 0.12, -47.4], [2.75, 0.12, -50], [2.4, 0.13, -52.5]], 0.018, '#3c9a5c');
  // Wires over the lane
  [[-9, 0.4], [8.6, -0.3], [15, 0.2]].forEach(([x, d]) => cable([[x, 15.9, START - LONG], [x + d, 14.7, LANE.z], [x + d * 2, 15.9, -62.6]], 0.011, '#26282b'));

  // --- The lane: asphalt with white edges on the ECE side -------------------------------------------------------------------
  steps(p, bend([[PATH + 1.6, laneFar + 0.15], [PATH + 2.3, laneFar + 0.02, 0.4], [42.6, laneFar]]));
  line(p, [[43.4, laneNear - 0.3], [PATH + 0.7, laneNear - 0.3]], 0);
  line(p, [[43.4, laneFar + 0.3], [PATH + 0.7, laneFar + 0.3]], 0);
  strip(WALL, laneNear, 43, START - LONG, 0.072, turf);
  strip(WALL, -62.6, 43, laneFar, 0.072, turf);
  strip(8, laneNear + 1.35, 42.6, START - LONG, 0.085, soil);
  strip(8, -62.6, 42.6, laneFar - 1.15, 0.085, soil);

  // --- and a dirt track through grass on the CSE side -----------------------------------------------------------------------------
  strip(-PATH - 0.05, START - LONG, -46.5, -62.6, 0.07, turf);
  {
    const near = [];
    const far = [];
    for (let x = -PATH + 0.1; x > -47; x -= 1.1) {
      const flare = Math.max(0, 1 - (-x - PATH) / 6) ** 2 * 1.5;
      near.push([x, LANE.z + 1.15 + flare + rand(-0.22, 0.22)]);
      far.push([x, LANE.z - 1.2 - flare + rand(-0.22, 0.22)]);
    }
    lay([...near, ...far.reverse()], sand, 0.09);
    // A path worn across the corner to CHEM
    lay([[-PATH, -61.6], [-4.4, -60], [-8, -58.8], [-9, -59.3], [-5, -60.9], [-PATH, -62.5]], sand, 0.089);
    for (let i = 0; i < 40; i += 1) p.ball(rand(0.02, 0.06), 0.02, rand(0.02, 0.05), rand(-40, -3), 0.095, LANE.z + rand(-1.4, 1.4), any(['#a98763', '#8f7355', '#c9a67c']), { seg: 5, rings: 3 });
    // Bore well pipe at the corner of CSE
    p.bar([-4.6, 0, -54.4], [-4.6, 0.62, -54.4], 0.12, '#e9ebe8', { seg: 14 });
    p.bar([-4.6, 0.62, -54.4], [-4.6, 0.66, -54.4], 0.14, '#dfe2df', { seg: 14 });
    p.bar([-4.56, 0.6, -54.4], [-4.5, 0.98, -54.42], 0.035, '#f1f2f0', { seg: 8 });
    cable([[-4.62, 0.66, -54.4], [-4.8, 0.9, -54.3], [-4.95, 0.4, -54.2], [-5.4, 0.1, -54]], 0.012, '#2b2d30');
    // The broken tree at the corner of CHEM: bark, then the pale splintered top
    const T = '#8d745c';
    p.bar([-2.75, 0, -62.2], [-2.62, 1.3, -62.28], 0.21, T, { r2: 0.165, seg: 10 });
    p.bar([-2.62, 1.26, -62.28], [-2.5, 2.7, -62.36], 0.168, T, { r2: 0.155, seg: 10 });
    p.bar([-2.75, -0.02, -62.2], [-2.74, 0.2, -62.2], 0.3, '#7b644f', { r2: 0.21, seg: 10 });
    for (let i = 0; i < 11; i += 1) {
      const t = i * 0.57;
      const [dx, dz] = [Math.cos(t) * 0.095, Math.sin(t) * 0.095];
      p.bar([-2.5 + dx, 2.62, -62.36 + dz], [-2.47 + dx * 0.9, 2.62 + rand(0.16, 0.62), -62.38 + dz * 0.9], 0.055, any(['#dcb98a', '#cfa573', '#e6c99c']), { r2: 0.012, seg: 5 });
    }
    p.bar([-2.5, 2.5, -62.34], [-3.0, 2.95, -62.2], 0.075, T, { r2: 0.05, seg: 7 });
    p.bar([-3.0, 2.95, -62.2], [-3.5, 3.02, -61.9], 0.05, T, { r2: 0.025, seg: 6 });
  }

  // --- Mast trees down both sides ----------------------------------------------------------------------------------------------------
  BLOCKS.forEach(({ k, a, c }) => {
    const [z0, z1] = a === START ? [a - (k > 0 ? 3.2 : 4.2), laneNear + 2.2] : [laneFar - 3.6, END + 0.6];
    [[z0, c + 7.4], [c - (k > 0 ? 6.4 : 6.9), z1]].forEach(([from, to]) => {
      const n = Math.round((from - to) / 2.75);
      for (let i = 0; i <= n; i += 1) {
        const z = from + ((to - from) * i) / n;
        if (k > 0 && [ECE.c - 6, EEE.c - 7.2, EEE.c + 11].some((l) => Math.abs(l - z) < 0.5)) continue;
        mast(k * (2.72 + rand(-0.08, 0.08)), z, rand(3.0, 3.9), rand(0.78, 1.12));
      }
    });
    // One close to each side of the entrance
    mast(k * 3.6, c + 3.95, rand(3.3, 3.7), 0.86);
    if (a !== START || k > 0) mast(k * 3.5, c - 4.1, rand(3.2, 3.6), 0.84);
  });

  // --- Beds between the trees and the walls -----------------------------------------------------------------------------------------------
  const few = mobile ? 2 : 1;
  BLOCKS.forEach(({ k, a, c }, n) => {
    const from = a === START ? a - 0.8 : -64.2;
    for (let z = from; z > a - LONG + 0.8; z -= 0.5 * few) {
      if (Math.abs(z - c) < 3.7) continue;
      const t = (from - z) / LONG;
      const wallSide = k * (WALL - rand(0.4, 0.75));
      // Broad leaves close to the wall
      if (n === 1 || n === 2 || (n === 3 && t < 0.4)) lily(wallSide, 0.1, z, rand(0.8, 1.2), any(LILY));
      else if (n === 0 ? t < 0.3 : t > 0.45 && t < 0.62) cordyline(wallSide, 0.1, z, rand(1, 1.6), any(CORDY));
      else if (Math.random() < 0.6) taro(wallSide, 0.1, z, rand(0.6, 0.95));
      else scrub(wallSide, 0.1, z, 0.35, rand(0.4, 0.7), GREEN);
      if (Math.random() < 0.5) scrub(k * rand(3.7, 5.3), 0.08, z, 0.3, rand(0.18, 0.42), Math.random() < 0.6 ? DEEP : GREEN);
    }
    // Clipped flowering shrubs in the red soil
    for (let z = from - 1.4, i = 0; z > a - LONG + 1.2; z -= rand(1.7, 2.6), i += 1) {
      if (Math.abs(z - c) < 4.4) continue;
      const r = rand(0.32, 0.55);
      bush(k * rand(3.9, 4.9), 0.06, z, r, r * rand(0.75, 1), i % 3 === 2 ? PINK : i % 3 ? BLOOM : LIME, 85);
    }
    // The tall round leafy bushes that stand out in the photographs
    [[n === 0 ? 11.4 : 10, 0.85], [-6.2, 0.7], [-11.5, 0.75]].forEach(([d, r]) => {
      const [x, z] = [k * 4.7, c + d];
      bush(x, 0.35, z, r * 0.78, r * 1.05, n % 2 ? DEEP : ['#4f8a2c', '#6aa336', '#3f7426', '#86b944'], 70);
      for (let i = 0; i < 7; i += 1) blade(x + rand(-0.3, 0.3), rand(0.9, 1.7), z + rand(-0.3, 0.3), rand(1, 1.4), any(['#6aa336', '#86b944', '#4f8a2c']));
    });
  });
  // Dark glossy rubber plant behind the direction board, spider plants at the CSE corner
  for (let i = 0; i < 20; i += 1) cordyline(3.75 + rand(-0.4, 0.4), rand(0.15, 1.25), -21.6 + rand(-0.45, 0.45), rand(1, 1.5), any(['#2c3328', '#3a2a2c', '#26302a', '#46302f', '#33402c']));
  for (let i = 0; i < 26 / few; i += 1) lily(-rand(2.4, 3.6), 0.06, -20.3 - rand(0, 2.6), rand(0.55, 0.85), i % 3 ? '#b7cc3e' : '#94b43a');
  // Straps at the corner of EEE
  for (let i = 0; i < 14; i += 1) blade(rand(3.2, 5.6), 0.08, rand(-64, -61.6), rand(1.6, 2.4), any(['#4f7f42', '#6f9a5c', '#3c6a34']));

  // --- Planting along the lane -----------------------------------------------------------------------------------------------------------------
  for (let x = 7.5; x < 42; x += 1.05 * few) {
    scrub(x, 0.1, laneFar - rand(0.7, 0.95), 0.42, rand(0.45, 0.75), any([['#8c5a3a', '#a8683f', '#7d8a3a'], ['#d8c93a', '#b9bd3c', '#8ea438'], GREEN]));
    if (Math.random() < 0.7) blade(x, 0.1, laneNear + rand(0.5, 0.9), rand(0.9, 1.3), any(['#c9d650', '#9dbb3c', '#7fa83c']));
    if (Math.random() < 0.6) taro(x, 0.1, START - LONG - rand(0.5, 0.9), rand(0.6, 0.9));
  }
  for (let x = -7.4; x > -30; x -= 0.55 * few) cordyline(x, 0.08, -61.9 + rand(-0.25, 0.25), rand(1.1, 1.7), any(CORDY));
  for (let x = -7; x > -9.6; x -= 0.4) lily(-3.4 + (x + 7) * 0.7, 0.08, -63.3 + rand(-0.4, 0.4), rand(0.9, 1.2), any(LILY));
  [
    [4.4, -54.0, 1.35, 0.4, 0], [10.4, -54.1, 1.5, 2.2, 4], [15.6, -54.2, 1.65, 4, 4], [21.4, -54, 1.45, 1, 1], [28, -54.2, 1.6, 3.1, 4], [35, -54.1, 1.6, 5.2, 4],
    [-8.4, -54.6, 1.25, 1.2, 3], [-13.2, -54.4, 1.4, 3.4, 4], [-19.5, -54.8, 1.5, 0.4, 4], [-27, -54.4, 1.5, 2.6, 4], [-36, -54.6, 1.6, 4.4, 4],
    [-9.6, -60.9, 1.35, 2.1, 4], [-16.4, -60.8, 1.5, 5, 4], [-24, -61, 1.4, 1.5, 3], [-32, -60.9, 1.6, 3.9, 4],
    [-3.9, -55.4, 1.4, 3.7, 2],
  ].forEach((t) => neem(...t));
  [[8.2, laneFar - 1.1, 1.15], [18.6, laneFar - 1.2, 1.05], [30.5, laneFar - 1.1, 1.1]].forEach(([x, z, s]) => sapling(x, z, s));

  // Fallen leaves along the kerbs
  {
    const count = mobile ? 140 : 620;
    const inst = new THREE.InstancedMesh(track(new THREE.PlaneGeometry(0.12, 0.03).rotateX(-Math.PI / 2)), std({ side: THREE.DoubleSide }), count);
    const [m, tint] = [new THREE.Matrix4(), new THREE.Color()];
    for (let i = 0; i < count; i += 1) {
      const side = i % 2 ? 1 : -1;
      const x = side * (PATH - 0.25 - Math.random() ** 2 * 1.7 + (i % 5 ? 0 : 1.3));
      inst.setMatrixAt(i, m.makeRotationY(rand(0, 6.28)).setPosition(x, 0.112, rand(-96, -21)));
      inst.setColorAt(i, tint.set(any(['#d6bd72', '#b9a055', '#c2cc74', '#e0cf8c', '#a98352'])));
    }
    inst.receiveShadow = true;
    inst.name = 'leaflets';
    green.thin(inst, 14, 0);
    group.add(inst);
  }

  finish();
  add(p.merge(), bounce(std({ vertexColors: true, side: THREE.DoubleSide }), 0.6));
  return { group, land: { turf, soil, concrete, sand } };
}
