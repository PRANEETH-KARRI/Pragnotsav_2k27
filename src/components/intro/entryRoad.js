import * as THREE from 'three';
import { rand, canvasTexture, speckle, enamel } from './campusKit.js';
import { collector, makeBike, makeScooter, makeRoofSheet } from './mainGate.js';

/*
 * The double road inside the gate and everything on its left side (the right side
 * is in lawnSide.js), rebuilt from
 * the photographs: planted divider, tiled footpath, notice boards, the bank and
 * the row of shops, the food stalls, the shrine in front of the admin block and
 * the cycle shed behind it. Shop signs say what a shop is, without brand names.
 *
 * Same frame as mainGate.js: real metres, x = 0 is the middle of the divider,
 * z = 0 the gate and -z the way in. The shops face +x.
 */

const YELLOW = '#dfa51c';
const BLACK = '#2b2a2b';
const STEEL = '#c3c7ca';
const WHITE = '#efece4';
const SANS = 'Arial, "Segoe UI", sans-serif';
const TELUGU = '"Nirmala UI", "Noto Sans Telugu", Gautami, sans-serif';

// ---------------------------------------------------------------------------
// Pictures: every sign and poster on one sheet [x, y, width, height]
// ---------------------------------------------------------------------------
const SHEET = 2048;
const SPOTS = {
  bank: [0, 0, 1900, 256],
  kitchen: [0, 260, 1350, 280],
  juice: [1360, 260, 560, 280],
  ice: [0, 545, 1200, 260],
  snacks: [1210, 545, 600, 130],
  hospital: [1210, 680, 800, 150],
  poster0: [0, 840, 300, 600],
  poster1: [305, 840, 300, 600],
  poster2: [610, 840, 300, 600],
  poster3: [915, 840, 300, 600],
  drinks: [1220, 840, 300, 600],
  strip: [1525, 840, 100, 600],
  books: [1630, 840, 300, 300],
  plan: [0, 1445, 760, 430],
  notice: [765, 1445, 700, 560],
};

function makeSigns(logo) {
  return canvasTexture(SHEET, SHEET, (g) => {
    const on = (name, draw) => {
      const [x, y, w, h] = SPOTS[name];
      g.save();
      g.beginPath();
      g.rect(x, y, w, h);
      g.clip();
      g.translate(x, y);
      draw(w, h);
      g.restore();
    };
    const fill = (w, h, ...stops) => {
      const v = g.createLinearGradient(0, 0, w, h);
      stops.forEach((c, i) => v.addColorStop(stops.length > 1 ? i / (stops.length - 1) : 0, c));
      g.fillStyle = v;
      g.fillRect(0, 0, SHEET, SHEET); // clipped to its own spot
    };
    const word = (text, x, y, size, colour, { font = SANS, weight = 800, align = 'center', max } = {}) => {
      g.font = `${weight} ${size}px ${font}`;
      g.textAlign = align;
      g.textBaseline = 'middle';
      g.fillStyle = colour;
      g.fillText(text, x, y, max);
    };
    const lines = (x, y, w, n, gap, colour) => {
      g.fillStyle = colour;
      for (let i = 0; i < n; i += 1) g.fillRect(x, y + i * gap, w * (i % 3 === 2 ? 0.6 : 1), gap * 0.42);
    };

    on('bank', (w, h) => {
      fill(w, 0, '#e0522b', '#d9471f', '#b3271d');
      g.fillStyle = '#f7f4ee';
      g.fillRect(0, h * 0.7, w, h * 0.3);
      word('బ్యాంక్', w * 0.25, h * 0.36, 128, '#ffffff', { font: TELUGU, weight: 700 });
      word('BANK', w * 0.72, h * 0.37, 140, '#ffffff');
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(w * 0.48, h * 0.36, 66, 0, 7);
      g.fill();
      g.fillStyle = '#c93c1f';
      [-34, -10, 14].forEach((x) => g.fillRect(w * 0.48 + x, h * 0.3, 16, 40));
      g.fillRect(w * 0.48 - 44, h * 0.47, 88, 11);
      g.beginPath();
      g.moveTo(w * 0.48 - 48, h * 0.28);
      g.lineTo(w * 0.48, h * 0.16);
      g.lineTo(w * 0.48 + 48, h * 0.28);
      g.fill();
      word('Savings  |  Loans  |  Cards', w * 0.27, h * 0.85, 46, '#34506f', { weight: 600 });
      word('College branch', w * 0.86, h * 0.85, 46, '#34506f', { weight: 600 });
    });
    on('kitchen', (w, h) => {
      fill(w, h, '#0e2350', '#1c63b8', '#123a7c', '#0c1d44');
      for (let i = 0; i < 46; i += 1) {
        g.fillStyle = `rgba(110,190,255,${rand(0.04, 0.16)})`;
        g.beginPath();
        g.arc(rand(0, w), rand(0, h), rand(8, 60), 0, 7);
        g.fill();
      }
      word('CHINESE', w * 0.28, h * 0.55, 142, '#ffffff', { font: '"Arial Black", Arial', weight: 900, max: 560 });
      word('KITCHEN', w * 0.76, h * 0.55, 142, '#ffffff', { font: '"Arial Black", Arial', weight: 900, max: 560 });
      g.fillStyle = '#d8432c';
      g.beginPath();
      g.arc(w * 0.52, h * 0.54, 62, 0, 7);
      g.fill();
      g.fillStyle = '#ffffff';
      g.fillRect(w * 0.52 - 26, h * 0.5, 52, 34);
      [-22, 0, 22].forEach((x) => {
        g.beginPath();
        g.arc(w * 0.52 + x, h * 0.46, 20, 0, 7);
        g.fill();
      });
      word('Food court', w * 0.5, h * 0.14, 38, '#ffe9a8', { weight: 700 });
      word('Refreshments', w * 0.86, h * 0.88, 40, '#ffe9a8', { weight: 600 });
    });
    on('juice', (w, h) => {
      fill(w, h, '#f7f3df', '#f3dd9a', '#e88c3c');
      word('Juice Bar', w * 0.55, h * 0.55, 100, '#3f7a3a', { font: '"Segoe Script", "Brush Script MT", cursive', weight: 700, max: 420 });
      ['#e8892b', '#d3402f', '#7fae3a'].forEach((c, i) => {
        g.fillStyle = c;
        g.beginPath();
        g.arc(56 + i * 22, h * (0.3 + i * 0.22), 34, 0, 7);
        g.fill();
      });
    });
    on('ice', (w, h) => {
      fill(w, h, '#3d1f8c', '#5a2fc0', '#3a1c86');
      word('ICE CREAM', w * 0.62, h * 0.52, 124, '#ffffff', { font: '"Arial Black", Arial', weight: 900, max: 720 });
      [[120, '#e7b06a', '#fff2dc'], [235, '#7a3b1f', '#c98a4e']].forEach(([x, low, top]) => {
        g.fillStyle = low;
        g.beginPath();
        g.moveTo(x - 44, h * 0.46);
        g.lineTo(x + 44, h * 0.46);
        g.lineTo(x, h * 0.95);
        g.fill();
        g.fillStyle = top;
        [[0, 0.24, 38], [-24, 0.38, 32], [24, 0.38, 32]].forEach(([dx, y, r]) => {
          g.beginPath();
          g.arc(x + dx, h * y, r, 0, 7);
          g.fill();
        });
      });
    });
    on('snacks', (w, h) => {
      fill(w, h, '#c81f1c', '#d92a20');
      word('SNACKS & TEA', w / 2, h * 0.54, 82, '#ffd92e', { font: '"Arial Black", Arial', weight: 900, max: 560 });
    });
    on('hospital', (w, h) => {
      fill(w, h, '#f4f3ef');
      word('HOSPITAL', w * 0.56, h * 0.55, 118, '#a8352c', { max: 620 });
      g.fillStyle = '#c8322b';
      g.fillRect(50, h * 0.4, 92, 32);
      g.fillRect(80, h * 0.2, 32, 92);
    });
    [
      ['SMART', 'CARDS', '#d9471f', '#2c3444'],
      ['HOME', 'LOANS', '#dd4a2a', '#e8b06a'],
      ['STUDENT', 'ACCOUNTS', '#c22f22', '#6a9a4a'],
      ['BUSINESS', 'LOANS', '#f4f2ec', '#d9471f'],
    ].forEach(([a, b, back, shape], i) =>
      on(`poster${i}`, (w, h) => {
        fill(0, h, back, i === 3 ? '#e9eef4' : '#b52a1c');
        const ink = i === 3 ? '#2f4a70' : '#ffffff';
        word(a, w / 2, 62, 54, ink, { max: 270 });
        word(b, w / 2, 118, 46, ink, { max: 270 });
        g.fillStyle = 'rgba(255,255,255,0.16)';
        g.fillRect(20, 160, w - 40, 210);
        g.fillStyle = shape;
        if (i === 0) {
          g.beginPath();
          g.roundRect(62, 190, 176, 116, 14);
          g.fill();
          g.fillStyle = '#d8b04a';
          g.fillRect(84, 224, 36, 28);
          g.fillStyle = 'rgba(255,255,255,0.5)';
          g.fillRect(84, 274, 110, 10);
        } else if (i === 1) {
          g.fillRect(90, 270, 120, 84);
          g.beginPath();
          g.moveTo(70, 272);
          g.lineTo(150, 200);
          g.lineTo(230, 272);
          g.fill();
        } else {
          [0, 1, 2, 3].forEach((k) => g.fillRect(64 + k * 46, 340 - k * 38, 34, 24 + k * 38));
        }
        g.fillStyle = '#f7f5ef';
        g.fillRect(0, 410, w, 190);
        lines(24, 436, w - 48, 6, 24, 'rgba(70,84,104,0.55)');
        g.fillStyle = '#27508a';
        g.fillRect(0, 582, w, 18);
      })
    );
    on('drinks', (w, h) => {
      fill(0, h, '#131a3c', '#1d2f7c', '#0d1230');
      for (let i = 0; i < 90; i += 1) {
        g.fillStyle = `rgba(150,190,255,${rand(0.1, 0.5)})`;
        g.beginPath();
        g.arc(rand(0, w), rand(0, h), rand(1, 5), 0, 7);
        g.fill();
      }
      g.fillStyle = '#7a3b1c';
      g.beginPath();
      g.moveTo(78, 200);
      g.lineTo(222, 200);
      g.lineTo(200, 500);
      g.lineTo(100, 500);
      g.fill();
      g.fillStyle = '#f2e2cc';
      g.fillRect(76, 188, 148, 34);
      word('COLD', w / 2, 80, 64, '#ffffff');
      word('DRINKS', w / 2, 142, 52, '#ffffff');
    });
    on('strip', (w, h) => {
      fill(0, h, '#c9211c', '#d8392a');
      g.fillStyle = '#f0c24a';
      [60, 90, 120].forEach((y) => g.fillRect(18, y, w - 36, 12));
      g.fillStyle = '#f3efe6';
      g.fillRect(0, h * 0.66, w, h * 0.34);
      g.fillStyle = '#3a8f6a';
      for (let i = 0; i < 9; i += 1) g.fillRect(rand(0, 70), h * 0.68 + i * 20, rand(20, 60), 13);
    });
    on('books', (w, h) => {
      fill(w, h, '#1f74b8', '#35a3c9');
      g.fillStyle = '#f7f5ef';
      g.fillRect(0, h * 0.56, w, h * 0.44);
      word('BOOKS', w / 2, h * 0.3, 82, '#ffffff', { max: 280 });
      word('PRINTS', w / 2, h * 0.79, 74, '#c0287a', { max: 270 });
    });
    on('plan', (w, h) => {
      fill(w, h, '#f2f5f7');
      g.strokeStyle = '#2a6fc0';
      g.lineWidth = 16;
      g.strokeRect(8, 8, w - 16, h - 16);
      g.lineWidth = 3;
      [[250, 60, 150, 56, 'A'], [236, 136, 80, 80, 'C'], [336, 136, 80, 80, 'B'], [236, 232, 80, 80, 'D'], [336, 232, 80, 80, 'E'], [236, 326, 180, 36, 'F'], [470, 236, 60, 110, 'G'], [548, 236, 56, 90, 'I'], [620, 330, 80, 40, 'H'], [60, 70, 130, 200, '']].forEach(([x, y, bw, bh, name]) => {
        g.strokeRect(x, y, bw, bh);
        if (name) word(name, x + bw / 2, y + bh / 2, 32, '#2a6fc0', { weight: 600 });
      });
      word('ANITS Layout Plan (not to scale)', w / 2, h - 38, 30, '#2a4f86', { weight: 700 });
    });
    on('notice', (w, h) => {
      fill(0, h, '#d9ecf2', '#a5d3dc', '#6fb6c6');
      g.fillStyle = '#eef6f8';
      g.fillRect(0, 0, w, 98);
      const s = 76 / logo.height;
      g.drawImage(logo, 18, 10, logo.width * s, 76);
      word('Anil Neerukonda Institute of Technology', w * 0.57, 34, 27, '#1f4f8a', { max: 540 });
      word('& Sciences', w * 0.57, 70, 27, '#1f4f8a');
      word('PLACEMENTS', w * 0.31, 158, 54, '#17496f');
      g.fillStyle = '#f4f8f9';
      g.fillRect(w * 0.6, 116, w * 0.36, 150);
      g.fillStyle = '#c9b79c';
      g.fillRect(w * 0.63, 178, w * 0.3, 72);
      g.fillStyle = '#5b7a98';
      for (let i = 0; i < 14; i += 1) g.fillRect(w * 0.645 + (i % 7) * 28, 190 + Math.floor(i / 7) * 28, 16, 16);
      for (let i = 0; i < 15; i += 1) {
        g.fillStyle = '#f7fafb';
        g.beginPath();
        g.roundRect(20 + (i % 5) * 134, 290 + Math.floor(i / 5) * 74, 122, 54, 26);
        g.fill();
        g.fillStyle = ['#2c6fb4', '#c8502f', '#3f8a55', '#6a4fa0'][i % 4];
        g.fillRect(42 + (i % 5) * 134, 310 + Math.floor(i / 5) * 74, 76, 13);
      }
      g.fillStyle = '#2f8f86';
      g.fillRect(0, h - 42, w, 42);
    });
  });
}

/* Small square pavers, red and cream in turn, 1.6 m to the tile. */
export function makePavers() {
  return canvasTexture(
    512,
    512,
    (g, w, h) => {
      const n = 16;
      const s = w / n;
      const wear = [...Array(16)].map(() => rand(0.9, 1.1)); // whole tiles fade differently
      for (let i = 0; i < n; i += 1) {
        for (let j = 0; j < n; j += 1) {
          const red = (Math.floor(i / 4) + Math.floor(j / 4)) % 2;
          const l = rand(0.92, 1.06) * wear[Math.floor(i / 4) * 4 + Math.floor(j / 4)];
          const [r, q, b] = red ? [178, 106, 96] : [200, 190, 170];
          g.fillStyle = `rgb(${r * l}, ${q * l}, ${b * l})`;
          g.fillRect(i * s, j * s, s, s);
          g.fillStyle = 'rgba(40,28,22,0.32)';
          g.fillRect(i * s, j * s, s, 2.4);
          g.fillRect(i * s, j * s, 2.4, s);
          g.fillStyle = 'rgba(60,44,36,0.2)';
          g.fillRect(i * s + s * 0.36, j * s + 3, 1.6, s - 3);
          g.fillRect(i * s + s * 0.68, j * s + 3, 1.6, s - 3);
        }
      }
      speckle(g, w, h, 2600, ['rgba(60,44,30,0.14)', 'rgba(255,240,220,0.1)'], [1, 4]);
    },
    { repeat: [1, 1] }
  );
}

/* Rolling shutter: slats with light on the upper edge, rust from below. */
function makeShutter() {
  return canvasTexture(
    256,
    512,
    (g, w, h) => {
      for (let y = 0; y < h; y += 1) {
        const k = 0.5 + 0.5 * Math.sin((y / h) * Math.PI * 2 * 26);
        const l = 150 + k * 95;
        g.fillStyle = `rgb(${l}, ${l}, ${l})`;
        g.fillRect(0, y, w, 1);
      }
      for (let i = 0; i < 60; i += 1) {
        g.fillStyle = `rgba(110,58,24,${rand(0.03, 0.14)})`;
        g.fillRect(rand(0, w), h - rand(20, 260), rand(6, 60), rand(20, 240));
      }
    },
    { repeat: [1, 1] }
  );
}

/* The white pattern drawn on the ground before the shrine. */
function makeRangoli() {
  return canvasTexture(256, 128, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.strokeStyle = 'rgba(244,240,232,0.75)';
    g.lineWidth = 2;
    g.translate(w / 2, h / 2);
    for (let i = 0; i < 8; i += 1) {
      g.rotate(Math.PI / 4);
      g.beginPath();
      g.ellipse(0, 24, 9, 24, 0, 0, 7);
      g.stroke();
      g.beginPath();
      g.arc(0, 0, 14 + i * 1.5, 0, 7);
      g.stroke();
    }
    [-1, 1].forEach((k) => {
      g.beginPath();
      g.ellipse(k * 84, 0, 34, 9, 0, 0, 7);
      g.stroke();
      g.beginPath();
      g.arc(k * 112, 0, 6, 0, 7);
      g.stroke();
    });
  });
}

// ---------------------------------------------------------------------------
// Plants with real leaves: a clump of arching blades, one shape for many
// ---------------------------------------------------------------------------
export function makeClump({ blades, long, wide, up = [0.6, 1.4], droop = 0.6, stem = 0, spread = 0.08, segs = 3 }) {
  const pos = [];
  const nor = [];
  const col = [];
  const idx = [];
  for (let b = 0; b < blades; b += 1) {
    const a = b * 2.4 + rand(-0.3, 0.3);
    const lift = rand(up[0], up[1]);
    const l = long * rand(0.75, 1.15);
    const base = stem * Math.random();
    const [ca, sa] = [Math.cos(a), Math.sin(a)];
    const start = pos.length / 3;
    const shade = rand(0.8, 1.1);
    for (let i = 0; i <= segs; i += 1) {
      const t = i / segs;
      const out = spread + Math.cos(lift) * l * t;
      const y = base + Math.sin(lift) * l * t - droop * l * t * t;
      const w = wide * (i === segs ? 0.08 : 0.55 + 0.9 * Math.sin(Math.PI * (0.15 + t * 0.7))) * 0.5;
      [-1, 1].forEach((k) => {
        pos.push(ca * out - sa * w * k, y, sa * out + ca * w * k);
        nor.push(ca * 0.35 - sa * k * 0.3, 0.88, sa * 0.35 + ca * k * 0.3);
        const light = (0.42 + 0.66 * t) * shade * (stem ? 0.75 + (0.35 * base) / stem : 1);
        col.push(light, light, light);
      });
      if (i) {
        const q = start + i * 2;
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

// ---------------------------------------------------------------------------
// Small things
// ---------------------------------------------------------------------------
function buildChair(p, x, y, z, turn, seat, back = seat) {
  p.within(new THREE.Matrix4().makeRotationY(turn).setPosition(x, y, z), () => {
    p.box(0.44, 0.04, 0.42, 0, 0.44, 0, seat);
    p.box(0.42, 0.44, 0.035, 0, 0.72, -0.21, back, { rot: [-0.14, 0, 0] });
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => p.bar([a * 0.22, 0, b * 0.21], [a * 0.19, 0.44, b * 0.18], 0.022, seat));
  });
}

function buildTable(p, x, y, z, top) {
  p.box(0.85, 0.045, 0.85, x, y + 0.74, z, top);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => p.bar([x + a * 0.36, y, z + b * 0.36], [x + a * 0.3, y + 0.73, z + b * 0.3], 0.025, '#3a3d42'));
}

/* Part of a car body: a side outline pulled across to its width. */
export function carBody(points, width) {
  const s = new THREE.Shape(points.map(([a, b]) => new THREE.Vector2(a, b)));
  const geo = new THREE.ExtrudeGeometry(s, { depth: width, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.06, bevelSegments: 2, steps: 1 });
  geo.translate(0, 0, -width / 2);
  geo.rotateY(-Math.PI / 2); // the outline runs along +z
  const flat = geo.index ? geo.toNonIndexed() : geo;
  flat.userData.stuff = 'car';
  flat.setIndex([...Array(flat.attributes.position.count).keys()]);
  return flat;
}

/* A small silver hatchback, front towards +z. */
export function buildHatchback(p, glass) {
  const PAINT = '#b4b7b6';
  const K = '#17181b';
  p.put(carBody([[-1.68, 0.34], [-1.72, 0.74], [-1.6, 0.98], [0.62, 0.95], [1.3, 0.84], [1.62, 0.68], [1.7, 0.5], [1.66, 0.3]], 1.36), PAINT, 0, 0, 0);
  p.put(carBody([[-1.6, 0.96], [-1.36, 1.38], [-0.95, 1.46], [-0.2, 1.46], [0.1, 1.38], [0.74, 0.93]], 1.16), PAINT, 0, 0, 0);
  // Windows a little proud of the cabin
  [-1, 1].forEach((k) => {
    glass.put(carBody([[-1.3, 1.02], [-1.14, 1.32], [-0.5, 1.37], [-0.5, 0.98]], 0.01), '#2a333b', k * 0.645, 0, 0);
    glass.put(carBody([[-0.42, 0.98], [-0.42, 1.37], [-0.16, 1.37], [0.06, 1.29], [0.52, 0.98]], 0.01), '#2a333b', k * 0.645, 0, 0);
    p.box(0.13, 0.1, 0.09, k * 0.82, 1.0, 0.36, K);
    p.ball(0.15, 0.085, 0.1, k * 0.54, 0.7, 1.55, '#eef2f3', { seg: 10, rings: 8 });
    p.box(0.1, 0.24, 0.05, k * 0.66, 0.86, -1.7, '#b02420');
    [-1.05, 1.08].forEach((z) => {
      p.ring(0.22, 0.075, k * 0.7, 0.29, z, K, { rot: [0, Math.PI / 2, 0], tube: 8, seg: 20 });
      p.ball(0.03, 0.19, 0.19, k * 0.72, 0.29, z, '#c6cacc', { seg: 12, rings: 8 });
    });
  });
  glass.box(1.1, 0.64, 0.02, 0, 1.2, 0.47, '#2a333b', { rot: [-0.95, 0, 0] });
  glass.box(1.1, 0.42, 0.02, 0, 1.22, -1.56, '#2a333b', { rot: [0.46, 0, 0] });
  p.box(0.95, 0.24, 0.04, 0, 0.5, 1.765, '#24262a');
  p.box(1.34, 0.1, 0.05, 0, 0.32, 1.75, '#3a3d42');
}

// ---------------------------------------------------------------------------
// The road
// ---------------------------------------------------------------------------
export function buildEntryRoad({ std, track, logo, mobile, lit, statues }) {
  const group = new THREE.Group();
  const add = (geo, mat, { cast = true, receive = true } = {}) => {
    const mesh = new THREE.Mesh(track(geo), mat);
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    group.add(mesh);
    return mesh;
  };
  const p = collector(); // painted things
  const shrineMat = enamel(std({ vertexColors: true, side: THREE.DoubleSide }), { shine: 0.45, fill: 0.7, grain: 130 });
  const glass = collector();
  const signs = collector();
  const paving = collector();
  const slats = collector();
  const tiles = collector();
  const lamps = collector();
  const place = (x, y, z, turn = 0) => new THREE.Matrix4().makeRotationY(turn).setPosition(x, y, z);
  const sign = (name, w, h, x, y, z, turn = Math.PI / 2, lean = 0) => {
    const [sx, sy, sw, sh] = SPOTS[name];
    const geo = new THREE.PlaneGeometry(w, h);
    const uv = geo.attributes.uv;
    for (let i = 0; i < 4; i += 1) uv.setXY(i, (sx + 1.5 + uv.getX(i) * (sw - 3)) / SHEET, 1 - (sy + 1.5 + (1 - uv.getY(i)) * (sh - 3)) / SHEET);
    signs.put(geo, '#ffffff', x, y, z, { rot: [lean, turn, 0] });
  };
  const flat = (to, w, d, x, y, z, size, colour = '#ffffff') => {
    const geo = new THREE.BoxGeometry(w, 0.16, d);
    const uv = geo.attributes.uv;
    for (let i = 8; i < 12; i += 1) uv.setXY(i, (uv.getX(i) * w) / size, (uv.getY(i) * d) / size);
    to.put(geo, colour, x, y - 0.08, z);
  };
  const shutter = (d, h, x, y, z, colour) => {
    const geo = new THREE.PlaneGeometry(d, h);
    const uv = geo.attributes.uv;
    for (let i = 0; i < 4; i += 1) uv.setXY(i, uv.getX(i) * (d / 3), uv.getY(i) * (h / 2.8));
    slats.put(geo, colour, x, y, z, { rot: [0, Math.PI / 2, 0] });
  };

  const NOSE = -12.6; // where the divider starts
  const TAIL = -49.2; // and ends, at the road along the main block
  const HALF = 0.95; // half its width
  const KERB = 7.6;
  const LINE_Y = 0.105;

  // --- Divider: a painted wall round a planted bed --------------------------------
  {
    const N = Math.round((NOSE - HALF - TAIL) / 0.5);
    const step = (NOSE - HALF - TAIL) / N;
    for (let i = 0; i < N; i += 1) {
      const z = NOSE - HALF - (i + 0.5) * step;
      [-1, 1].forEach((k) => p.box(0.15, 0.64, step, k * (HALF - 0.075), 0.32, z, i % 2 ? YELLOW : BLACK, { foot: 0.72 }));
    }
    const arc = 9;
    for (let i = 0; i < arc; i += 1) {
      const geo = new THREE.CylinderGeometry(HALF, HALF, 0.64, 2, 1, true, Math.PI * (1.5 + i / arc), Math.PI / arc);
      p.put(geo, i % 2 ? BLACK : YELLOW, 0, 0.32, NOSE - HALF, { foot: 0.72 });
    }
    p.box(HALF * 2 - 0.1, 0.02, NOSE - HALF - TAIL, 0, 0.55, (NOSE - HALF + TAIL) / 2, '#4c3d2a');
    p.put(new THREE.CylinderGeometry(HALF - 0.04, HALF - 0.04, 0.02, 18), '#4c3d2a', 0, 0.55, NOSE - HALF);
    p.box(HALF * 2, 0.64, 0.15, 0, 0.32, TAIL, YELLOW);
    p.bar([0.1, 0.05, NOSE + 0.02], [0.1, 0.5, NOSE + 0.02], 0.022, YELLOW, { seg: 6 });
    p.bar([0.18, 0.05, NOSE + 0.01], [0.18, 0.5, NOSE + 0.01], 0.022, YELLOW, { seg: 6 });
  }

  // --- White lines, kerbs and footpaths ----------------------------------------------
  {
    const line = (pts, w = 0.13) => {
      for (let i = 1; i < pts.length; i += 1) {
        const [ax, az] = pts[i - 1];
        const [bx, bz] = pts[i];
        p.box(Math.hypot(bx - ax, bz - az) + w * 0.5, 0.012, w, (ax + bx) / 2, LINE_Y, (az + bz) / 2, '#ddd6c6', { rot: [0, -Math.atan2(bz - az, bx - ax), 0] });
      }
    };
    const round = [];
    for (let i = 0; i <= 14; i += 1) {
      const a = (i / 14) * Math.PI;
      round.push([Math.cos(a) * (HALF + 0.42), NOSE - HALF + Math.sin(a) * (HALF + 0.55)]);
    }
    line([[HALF + 0.3, TAIL], ...round, [-HALF - 0.3, TAIL]]);
    line([[-KERB + 0.22, TAIL - 0.8], [-KERB + 0.22, -10], [-8.4, -4.2]]);
    line([[-2.75, 1.2], [-2.75, -2.9], [2.75, -2.9], [2.75, 1.2]]);

    const kerb = (x, from, to) => {
      const n = Math.round((from - to) / 0.5);
      for (let i = 0; i < n; i += 1) p.box(0.15, 0.24, (from - to) / n, x, 0.12, from - ((i + 0.5) * (from - to)) / n, i % 2 ? YELLOW : BLACK);
    };
    kerb(-KERB - 0.07, -4.2, TAIL - 1);
    flat(paving, 1.75, 46, -KERB - 1.02, 0.22, -27.2, 1.6);
  }

  // --- Lamp posts on the divider, the first one wound with a light rope ------------------
  [-14.6, -30.5, -46].forEach((z, i) => {
    p.bar([0, 0.5, z], [0, 8.4, z], 0.09, '#aeb3b6', { r2: 0.055, seg: 12 });
    p.box(3.7, 0.06, 0.07, 0, 8.36, z, '#aeb3b6');
    [-1, 1].forEach((k) => {
      p.box(0.62, 0.09, 0.2, k * 2.05, 8.36, z, '#5f646a');
      lamps.box(0.46, 0.03, 0.15, k * 2.05, 8.3, z, '#fff1d6');
    });
    if (i) return;
    const wound = new THREE.CatmullRomCurve3(
      [...Array(mobile ? 90 : 190).keys()].map((n) => {
        const t = n / (mobile ? 89 : 189);
        const r = 0.105 - 0.035 * t;
        const a = t * Math.PI * 2 * 27;
        return new THREE.Vector3(Math.cos(a) * r, 0.7 + t * 7.5, z + Math.sin(a) * r);
      })
    );
    p.put(new THREE.TubeGeometry(wound, mobile ? 180 : 420, 0.012, 4), '#d2ab5c', 0, 0, 0);
  });

  // --- Inside the gate on the left: wall, layout board, placements board -----------------
  p.box(0.18, 2.0, 10.6, -14.4, 1.0, -8.2, '#7d7466', { foot: 0.7 });
  for (let z = -3.4; z > -13; z -= 2.4) p.box(0.26, 2.12, 0.26, -14.36, 1.06, z, '#8d8474', { foot: 0.7 });
  [-5.4, -7.5].forEach((z) => p.bar([-11.9, 0, z], [-11.9, 1.95, z], 0.04, '#5b666f'));
  p.box(0.06, 1.3, 2.3, -11.85, 1.3, -6.45, '#2a6fc0');
  sign('plan', 2.2, 1.24, -11.81, 1.3, -6.45);
  [-8.6, -11.8].forEach((z) => p.bar([-12.6, 0, z], [-12.6, 3.7, z], 0.05, '#4a4744'));
  p.box(0.06, 2.5, 3.1, -12.55, 2.35, -10.2, '#39464f');
  sign('notice', 3.05, 2.44, -12.51, 2.35, -10.2);
  // The little store room beside the bank
  p.box(4.2, 2.7, 1.7, -14.4, 1.35, -13.7, '#b9b3a4', { foot: 0.8 });
  p.box(4.6, 0.16, 1.9, -14.3, 2.78, -13.7, '#9d978a');
  p.box(0.05, 1.95, 0.95, -12.28, 1.05, -13.75, '#dadad4');
  p.box(0.07, 2.1, 0.08, -12.27, 1.08, -14.27, '#6f6a60');
  p.ring(0.28, 0.05, -12.3, 0.5, -12.6, '#1f1f22', { rot: [0, Math.PI / 2, 0], tube: 5 });

  // --- The row of shops ----------------------------------------------------------------------
  const F = -12.1; // shop fronts
  const B = -17.3; // backs
  const Z0 = -14.6;
  const Z1 = -48.6;
  const FLOOR = 0.46;
  const TOP = 3.35;
  const GREY = '#a8ab98';
  const MID = (Z0 + Z1) / 2;
  p.box(6.7, FLOOR, Z0 - Z1, (-10.6 + B) / 2, FLOOR / 2, MID, '#8b8172', { foot: 0.62 });
  flat(paving, 1.5, Z0 - Z1, -11.35, FLOOR + 0.02, MID, 2.4, '#cbb8a4');
  [[-10.4, 0.3], [-10.15, 0.15]].forEach(([x, h]) => p.box(0.3, h, 1.5, x, h / 2, -15.4, '#8b8172'));
  p.box(0.16, TOP - FLOOR, Z0 - Z1, B, (TOP + FLOOR) / 2, MID, '#b4ae9f');
  // Roof slab with a deep edge and rain marks
  p.box(7.0, 0.16, Z0 - Z1 + 0.4, -14.15, TOP + 0.08, MID, '#8f9183');
  p.box(0.14, 0.42, Z0 - Z1 + 0.4, -10.66, TOP + 0.08, MID, '#b7baa6', { foot: 0.82 });
  // Weathered roof: joints between the slabs and patches of old water
  for (let z = Z0 - 4; z > Z1; z -= 4.2) p.box(6.6, 0.01, 0.05, -14.15, TOP + 0.165, z, '#6e7064');
  for (let i = 0; i < 46; i += 1) p.box(rand(0.5, 2.6), 0.008, rand(0.4, 2.2), -14.15 + rand(-2, 2), TOP + 0.162 + i * 0.0004, rand(Z1 + 1.2, Z0 - 1.2), ['#7f8175', '#9b9d8e', '#868172', '#a5a698'][i % 4]);
  for (let i = 0; i < 40; i += 1) p.box(0.012, rand(0.08, 0.34), rand(0.05, 0.3), -10.585, TOP + rand(-0.06, 0.12), rand(Z1, Z0 - 0.4), '#8d907f');
  p.box(6.7, 0.24, 0.12, -14.15, TOP + 0.2, Z0 + 0.14, '#b7baa6');
  p.box(6.7, 0.24, 0.12, -14.15, TOP + 0.2, Z1 - 0.14, '#b7baa6');

  // Bank: red shutter, white wall with posters, sign over the edge of the roof
  const wall = (from, to, y0, y1, colour, x = F, thick = 0.18) => p.box(thick, y1 - y0, from - to, x - thick / 2, (y0 + y1) / 2, (from + to) / 2, colour, { foot: 0.88 });
  wall(Z0, -15.0, FLOOR, TOP, '#f3f1ea', F + 0.05, 0.4);
  wall(-19.2, -24.9, FLOOR, TOP, '#f3f1ea');
  wall(-15.0, -19.2, 2.95, TOP, '#d9d5ca');
  shutter(4.2, 2.5, F - 0.06, FLOOR + 1.25, -17.1, '#b0142c');
  p.box(0.1, 0.09, 4.2, F, FLOOR + 0.06, -17.1, '#7c0f1f');
  p.box(5.0, TOP - FLOOR, 0.18, -14.7, (TOP + FLOOR) / 2, Z0 - 0.09, '#eceae2');
  [-20.1, -21.9, -23.05, -24.2].forEach((z, i) => {
    p.box(0.03, 2.24, 1.1, F + 0.015, 1.76, z, '#e8e6e0');
    sign(`poster${i}`, 1.06, 2.2, F + 0.034, 1.76, z);
  });
  p.box(0.34, 0.5, 0.82, F + 0.24, 2.72, -21.0, '#e4e4de'); // air conditioner
  p.ring(0.17, 0.02, F + 0.42, 2.72, -20.9, '#8b8f92', { rot: [0, Math.PI / 2, 0], tube: 4 });
  p.box(0.12, 1.18, 8.8, -10.48, TOP + 0.16, -19.2, '#7c1d14', { rot: [0, 0, 0.12] });
  sign('bank', 8.75, 1.15, -10.405, TOP + 0.16, -19.2, Math.PI / 2, 0.12);
  p.bar([F + 0.04, FLOOR, -24.7], [F + 0.04, TOP, -24.7], 0.035, '#e7e2d4', { seg: 8 });
  // Pots and stools on the step
  const pots = [];
  [[-17.3, 0], [-18.7, 0], [-20.0, 1], [-21.5, 2], [-22.9, 1], [-24.4, 3]].forEach(([z, kind]) => {
    const white = kind === 2;
    p.lathe([[0.12, 0], [0.17, 0.26], [0.2, 0.28], [0.2, 0.32], [0.16, 0.32]], -10.95, FLOOR + 0.02, z, white ? '#d8d3c6' : '#a4492c', { seg: 14 });
    pots.push([-10.95, FLOOR + 0.3, z, kind]);
  });
  [[-11.3, -17.9], [-11.45, -18.2]].forEach(([x, z]) => {
    p.box(0.32, 0.04, 0.32, x, FLOOR + 0.46, z, '#5e1f22');
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => p.bar([x + a * 0.15, FLOOR, z + b * 0.15], [x + a * 0.12, FLOOR + 0.46, z + b * 0.12], 0.025, '#5e1f22'));
  });

  // Two old shutters above a low wall, the freezer and the fridge
  wall(-24.9, -30.9, FLOOR, 1.25, GREY);
  wall(-24.9, -30.9, 2.85, TOP, '#8a8c7e', F + 0.24, 0.4);
  [-24.95, -27.95, -30.9].forEach((z) => wall(z + 0.09, z - 0.09, FLOOR, TOP, '#9a9c8c', F + 0.04, 0.3));
  shutter(2.8, 1.62, F - 0.05, 2.05, -26.45, '#d8c08e');
  shutter(2.8, 1.62, F - 0.05, 2.05, -29.4, '#a9a58f');
  p.box(0.7, 0.82, 1.6, F + 0.62, FLOOR + 0.43, -27.6, '#ecebe6');
  p.box(0.74, 0.06, 1.64, F + 0.62, FLOOR + 0.87, -27.6, '#d4d5d2');
  p.box(0.72, 1.98, 0.86, F + 0.56, FLOOR + 1.0, -29.95, '#11173a');
  sign('drinks', 0.84, 1.94, F + 0.925, FLOOR + 1.0, -29.95);

  // Books and prints: a wooden window over the low wall
  wall(-30.9, -35.2, FLOOR, 1.32, GREY);
  wall(-30.9, -35.2, 2.8, TOP, '#8a8c7e', F + 0.24, 0.4);
  wall(-30.9, -31.2, 1.32, 2.8, GREY);
  wall(-33.1, -34.0, 1.32, 2.8, '#c9ccc9');
  p.box(0.1, 0.36, 2.0, F - 0.02, 2.62, -32.15, '#efeee8');
  p.box(0.08, 1.14, 1.9, F - 0.03, 1.9, -32.15, '#9a5a2a');
  [-31.7, -32.6].forEach((z) => {
    glass.box(0.04, 0.42, 0.72, F + 0.02, 2.16, z, '#7d776a');
    glass.box(0.04, 0.42, 0.72, F + 0.02, 1.64, z, '#7d776a');
  });
  sign('books', 0.84, 0.84, F + 0.03, 2.3, -33.55);
  p.box(0.08, 1.45, 1.15, F - 0.02, 2.05, -34.55, '#46505e');
  p.box(0.62, 0.05, 1.7, F + 0.6, FLOOR + 0.86, -31.9, STEEL);
  p.box(0.5, 0.26, 0.62, F + 0.6, FLOOR + 0.74, -31.55, '#a7abad');
  [[-0.26, -0.8], [0.26, -0.8], [-0.26, 0.8], [0.26, 0.8]].forEach(([x, z]) => p.bar([F + 0.6 + x, FLOOR, -31.9 + z], [F + 0.6 + x, FLOOR + 0.86, -31.9 + z], 0.022, STEEL));
  buildChair(p, F + 0.75, FLOOR, -33.4, Math.PI / 2, '#1f2022', '#e2571d');
  buildChair(p, F + 0.8, FLOOR, -34.5, Math.PI / 2 + 0.2, '#1f2022', '#e2571d');

  // Open stalls: red posters on the pillars, counters, light inside
  const inside = (from, to, back) => {
    p.box(0.1, TOP - FLOOR, from - to, F - 3.4, (TOP + FLOOR) / 2, (from + to) / 2, back);
    p.box(3.4, 0.03, from - to, F - 1.7, FLOOR + 0.03, (from + to) / 2, '#6d645a');
    lamps.box(0.06, 0.05, 1.2, F - 1.9, TOP - 0.12, (from + to) / 2, '#fff6e4');
  };
  inside(-35.2, -41.4, '#b7a98e');
  inside(-41.4, -48.6, '#8d8574');
  [-35.2, -38.2, -41.4].forEach((z) => {
    wall(z + 0.16, z - 0.16, FLOOR, TOP, '#b9b6a4', F + 0.02, 0.32);
    sign('strip', 0.3, 1.9, F + 0.05, 2.1, z);
  });
  wall(-35.2, -41.4, 2.95, TOP, '#7d7f73', F + 0.04, 0.3);
  p.box(0.7, 1.5, 1.3, F - 2.6, FLOOR + 1.35, -37.2, '#b4221e');
  p.box(0.6, 1.9, 0.9, F - 2.7, FLOOR + 0.95, -39.2, '#33363b');
  p.box(0.08, 1.8, 1.6, F - 3.3, 1.9, -40.2, '#e4d4ac');
  p.box(0.75, 1.05, 4.7, F - 0.1, FLOOR + 0.52, -38.95, '#3a1c86');
  p.box(0.85, 0.05, 4.8, F - 0.1, FLOOR + 1.07, -38.95, '#c9ccce');
  sign('ice', 4.66, 1.01, F + 0.29, FLOOR + 0.53, -38.95);
  for (let i = 0; i < 9; i += 1) p.bar([F - 0.2, FLOOR + 1.1, -36.9 - i * 0.48], [F - 0.2, FLOOR + rand(1.22, 1.42), -36.9 - i * 0.48], 0.05, ['#e8e4da', '#c23b2c', '#d9a43a', '#7f8a90'][i % 4], { seg: 8 });
  // Awnings: a short striped one, a white one, and the long one of the kitchen
  const awning = (from, to, out, y, drop, colours, wave = 0.16) => {
    const n = Math.round((from - to) / 0.24);
    const d = (from - to) / n;
    const lean = Math.atan2(drop, out);
    const x0 = -10.6;
    for (let i = 0; i < n; i += 1) {
      const z = from - (i + 0.5) * d;
      const c = colours[Math.floor(i / (colours.length > 2 ? 1 : 3)) % colours.length];
      p.box(Math.hypot(out, drop), 0.02, d, x0 + out / 2, y - drop / 2, z, c, { rot: [0, 0, -lean] });
      p.box(0.015, wave * (i % 2 ? 1 : 1.3), d, x0 + out, y - drop - wave / 2, z, c);
    }
    [from - 0.1, to + 0.1].forEach((z) => p.bar([x0, y - 0.35, z], [x0 + out, y - drop - 0.02, z], 0.018, '#8b8f94'));
  };
  awning(-35.0, -38.1, 0.8, TOP - 0.06, 0.24, ['#6f9fc4', '#d98a45']);
  awning(-38.3, -41.2, 0.8, TOP - 0.1, 0.26, ['#efece2', '#e4dfd2']);
  awning(-41.5, -48.7, 2.1, TOP - 0.04, 0.62, ['#e3d6bc', '#cdbb98'], 0.2);

  // Kitchen and juice bar
  p.box(0.7, 1.0, 4.4, F - 0.1, FLOOR + 0.5, -43.9, '#3e7a38');
  p.box(0.8, 0.05, 4.5, F - 0.1, FLOOR + 1.02, -43.9, '#c9ccce');
  [-46.3, -48.5].forEach((z) => wall(z + 0.14, z - 0.14, FLOOR, TOP, '#c9b98e', F + 0.02, 0.3));
  p.box(0.6, 1.9, 1.0, F - 2.7, FLOOR + 0.95, -42.6, '#1f2226');
  p.box(0.5, 0.9, 1.9, F - 2.8, FLOOR + 0.45, -44.9, STEEL);
  p.box(0.75, 1.0, 1.9, F - 0.1, FLOOR + 0.5, -47.4, '#d9862e');
  p.box(0.1, 1.06, 5.0, -10.5, TOP + 0.86, -43.95, '#0c1d44');
  sign('kitchen', 4.95, 1.02, -10.44, TOP + 0.86, -43.95);
  p.box(0.1, 1.0, 2.1, -10.5, TOP + 0.83, -47.6, '#d8cfae');
  sign('juice', 2.05, 0.98, -10.44, TOP + 0.83, -47.6);
  [-41.7, -44, -46.3, -48.4].forEach((z) => p.bar([-10.6, TOP + 0.2, z], [-10.55, TOP + 1.3, z], 0.025, '#5b5f64'));
  // Tank on the roof
  p.lathe([[0, 1.35], [0.2, 1.33], [0.3, 1.22], [0.62, 1.08], [0.68, 0.9], [0.66, 0.66], [0.69, 0.62], [0.66, 0.4], [0.69, 0.36], [0.68, 0]], -13.4, TOP + 0.2, -42.4, '#1f2023', { seg: 18 });
  // Snack kiosk, red and yellow
  p.box(2.2, 2.9, 1.9, -13.0, 1.45, -50.0, '#b3201c');
  p.box(0.06, 1.1, 1.6, -11.87, 1.75, -50.0, '#1c1a1b');
  p.box(0.14, 0.8, 1.8, -11.86, 0.7, -50.0, '#e8bd1e');
  p.box(2.5, 0.12, 2.1, -12.9, 2.96, -50.0, '#e8bd1e');
  sign('snacks', 1.95, 0.42, -11.6, 3.05, -50.0);

  // Tables out on the paving
  [[-9.9, -38.6, '#b5302a'], [-10.9, -43.0, '#b5302a'], [-10.6, -46.2, '#4a7a3a'], [-10.4, -49.8, '#c0642a'], [-9.6, -51.9, '#b5302a']].forEach(([x, z, top], i) => {
    const y = x < -10.5 && z > Z1 ? FLOOR + 0.02 : 0.22;
    const ground = z < -50.4 ? 0.09 : y;
    buildTable(p, x, ground, z, top);
    [[0.75, 0], [-0.75, 0], [0, 0.75], [0, -0.75]].forEach(([dx, dz], k) => {
      if ((i + k) % 5 === 4) return;
      const c = [['#eebc14'], ['#1f2022', '#e2571d'], ['#2e7a3c'], ['#1f2022', '#e2571d']][(i + k) % 4];
      buildChair(p, x + dx, ground, z + dz, Math.atan2(-dx, -dz) + rand(-0.25, 0.25), ...c);
    });
  });

  // Clipped hedge and the sloping board at the end of the row
  p.box(1.0, 0.24, 4.4, -13.2, 0.12, -53.6, BLACK);
  p.box(0.06, 2.3, 3.4, -14.6, 1.55, -53.6, '#39566f', { rot: [0, 0, 0.5] });
  sign('notice', 3.3, 2.2, -14.55, 1.57, -53.6, Math.PI / 2, -0.5);

  // --- Shrine in front of the main block ------------------------------------------------------
  {
    const cx = -2.2;
    const [front, back] = [-56.6, -60.6];
    const half = 2.0;
    const T = '#dfe3df';
    // Granite floor
    p.box(half * 2 - 0.2, 0.3, 3.7, cx, 0.24, (front + back) / 2 - 0.1, '#33373d');
    p.box(half * 2 - 0.3, 0.03, 3.6, cx, 0.4, (front + back) / 2 - 0.1, '#565b63');
    p.box(half * 2 - 0.3, 2.9, 0.06, cx, 1.95, back + 0.1, '#fff4da');
    // Steel frame
    [-1, 1].forEach((k) => {
      [front, back].forEach((z) => p.box(0.1, 3.5, 0.1, cx + k * half, 1.75, z, T));
      [3.42, 3.16].forEach((y) => p.box(0.06, 0.06, front - back, cx + k * half, y, (front + back) / 2, T));
    });
    [front, back, front + 0.55].forEach((z, i) => {
      [3.42, 3.2].forEach((y) => p.box(half * 2 + 0.1, 0.06, 0.06, cx, y + (i === 2 ? 0.12 : 0), z, T));
      for (let n = -2; n <= 2; n += 1) p.box(0.05, 0.2, 0.05, cx + n * 0.8, 3.31 + (i === 2 ? 0.12 : 0), z, T);
    });
    // Tiled roof: gable towards the road, wide eaves, skirts down both sides
    const [eave, ridge, wide] = [3.5, 4.75, 3.05];
    const run = Math.hypot(wide, ridge - eave);
    const lean = Math.atan2(ridge - eave, wide);
    const sheet = (w, d, x, y, z, rot, sx, sy) => {
      const geo = new THREE.BoxGeometry(w, 0.05, d);
      const uv = geo.attributes.uv;
      for (let i = 8; i < 16; i += 1) uv.setXY(i, uv.getY(i) * sx, uv.getX(i) * sy);
      tiles.put(geo, '#ffffff', x, y, z, { rot });
    };
    [-1, 1].forEach((k) => {
      sheet(run + 0.1, front - back + 1.5, cx + (k * wide) / 2, (eave + ridge) / 2 + 0.06, (front + back) / 2 + 0.25, [0, 0, -k * lean], 2.4, 1.5);
      sheet(0.95, front - back - 0.2, cx + k * (half + 0.12), 2.96, (front + back) / 2, [0, 0, k * (Math.PI / 2 - 0.16)], 1.8, 0.5);
      for (let i = 0; i <= 4; i += 1) {
        const t = i / 4;
        p.bar([cx + k * wide * t, ridge - (ridge - eave) * t - 0.02, front + 0.95], [cx + k * wide * t, ridge - (ridge - eave) * t - 0.02, back - 0.4], 0.028, T);
      }
      [front + 0.95, front, (front + back) / 2, back].forEach((z) => {
        p.bar([cx, ridge - 0.02, z], [cx + k * wide, eave - 0.02, z], 0.04, T);
        p.bar([cx + k * 0.95, 3.45, z], [cx + k * 0.95, ridge - 0.39, z], 0.028, T);
      });
      p.bar([cx + k * half, 3.42, front], [cx + k * wide, eave, front + 0.95], 0.035, T);
    });
    p.box(0.26, 0.1, front - back + 1.5, cx, ridge + 0.08, (front + back) / 2 + 0.25, '#a9472c');

    // The stone mandapam with Vinayaka in it, garlanded
    const zc = -59.3;
    statues.stand('mandapam', new THREE.Matrix4().makeTranslation(cx, 0, zc), add, shrineMat);
    statues.stand('vinayaka', new THREE.Matrix4().makeTranslation(cx, 0.95, zc + 0.1), add, shrineMat);

    // Steel railing with a pair of gates
    const M = '#b9bdbf';
    const rail = (a, b, n) => {
      const at = (t, y) => [a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t];
      [0.5, 1.28, 1.46].forEach((y, i) => p.bar(at(0, y), at(1, y), i === 2 ? 0.032 : 0.018, M, { seg: 8 }));
      for (let i = 0; i <= n; i += 1) {
        const [x, , z] = at(i / n, 0);
        p.bar([x, 0.4, z], [x, 1.28, z], 0.013, M, { seg: 5 });
        [0.72, 1.02].forEach((y) => (i + (y > 1 ? 1 : 0)) % 2 && p.ball(0.03, 0.03, 0.03, x, y, z, '#d5d8d9', { seg: 7, rings: 5 }));
      }
    };
    const zf = front + 0.02;
    rail([cx - half + 0.08, zf], [cx - 0.78, zf], 9);
    rail([cx + 0.78, zf], [cx + half - 0.08, zf], 9);
    [-1, 1].forEach((k) => rail([cx + k * (half - 0.03), zf], [cx + k * (half - 0.03), back + 0.3], mobile ? 14 : 26));
    [-1, 1].forEach((k) => {
      p.bar([cx + k * 0.78, 0.36, zf], [cx + k * 0.78, 1.6, zf], 0.035, M, { seg: 10 });
      p.ball(0.06, 0.06, 0.06, cx + k * 0.78, 1.65, zf, '#d5d8d9', { seg: 10, rings: 8 });
      const g0 = cx + k * 0.04;
      const g1 = cx + k * 0.72;
      [0.46, 0.98, 1.34].forEach((y) => p.bar([g0, y, zf], [g1, y, zf], 0.022, M));
      [g0, g1].forEach((x) => p.bar([x, 0.46, zf], [x, 1.34, zf], 0.022, M));
      for (let i = 1; i < 6; i += 1) {
        const x = g0 + ((g1 - g0) * i) / 6;
        p.bar([x, 0.46, zf], [x, i > 1 && i < 5 ? 0.98 : 1.34, zf], 0.012, M, { seg: 5 });
      }
      p.box(0.3, 0.3, 0.02, cx + k * 0.38, 1.16, zf, '#d2ab4c');
      p.ring(0.085, 0.016, cx + k * 0.38, 1.16, zf + 0.012, '#8a6420', { tube: 5, seg: 16 });
    });
    [[-1.55, '#d9d6cf'], [1.5, '#8d6a42']].forEach(([x, c]) => {
      p.lathe([[0.14, 0], [0.21, 0.12], [0.2, 0.28], [0.16, 0.34], [0.2, 0.38]], cx + x, 0.4, front - 0.45, c, { seg: 14 });
      pots.push([cx + x, 0.74, front - 0.45, 4]);
    });
    // Dashes of white round it, and the pattern on the ground
    for (let i = -3; i <= 3; i += 1) p.box(0.5, 0.012, 0.1, cx + i * 0.82, LINE_Y, front + 0.72, '#ddd6c6');
    [-1, 1].forEach((k) => [0, 1.1].forEach((d) => p.box(0.1, 0.012, 0.6, cx + k * 2.9, LINE_Y, front + 0.4 - d, '#ddd6c6')));
    const chalk = add(new THREE.PlaneGeometry(2.8, 1.4), std({ map: track(makeRangoli()), transparent: true, depthWrite: false }), { cast: false });
    chalk.rotation.x = -Math.PI / 2;
    chalk.position.set(cx + 0.1, LINE_Y + 0.006, front + 1.7);
  }

  // --- Cycle shed along the lane beside the main block ------------------------------------------
  const SHED = [-60.5, -100];
  p.box(2.6, 0.05, SHED[0] - SHED[1], -11.9, 2.5, (SHED[0] + SHED[1]) / 2, '#4d4b48', { rot: [0, 0, 0.09] });
  for (let z = SHED[0]; z >= SHED[1]; z -= 2.8) {
    [-10.75, -13].forEach((x) => p.bar([x, 0, z], [x, x < -12 ? 2.4 : 2.6, z], 0.035, '#2c2c2e'));
    p.bar([-10.7, 2.52, z], [-13.1, 2.36, z], 0.028, '#2c2c2e');
  }
  p.box(0.16, 1.9, SHED[0] - SHED[1] + 5, -13.5, 0.95, (SHED[0] + SHED[1]) / 2, '#857b6b', { foot: 0.7 });

  // --- Put it together -----------------------------------------------------------------------------
  const paint = std({ vertexColors: true, side: THREE.DoubleSide });
  p.within(place(-6.45, 0.09, -40.6, 0.06), () => glass.within(place(-6.45, 0.09, -40.6, 0.06), () => buildHatchback(p, glass)));
  add(p.merge(), paint);
  add(glass.merge(), std({ vertexColors: true }), { cast: false });
  add(signs.merge(), std({ map: track(makeSigns(logo)), vertexColors: true }), { cast: false });
  add(paving.merge(), std({ map: track(makePavers()), vertexColors: true }), { cast: false });
  add(slats.merge(), std({ map: track(makeShutter()), vertexColors: true }), { cast: false });
  const roof = std({ map: track(makeRoofSheet()), vertexColors: true });
  roof.color.setScalar(1.7); // light comes through the sheets
  add(tiles.merge(), roof);
  const glow = std({ vertexColors: true, emissive: '#ffd9a0' });
  add(lamps.merge(), glow, { cast: false });
  lit.push(glow);

  // --- Two-wheelers ----------------------------------------------------------------------------------
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const c = new THREE.Color();
  {
    const bikes = [[-0.0 + 0.9, -58.6, 0.35, '#b3201c'], [-5.0, -59.2, 2.9, '#23262c']];
    const scooters = [[1.8, -58.4, 0.3, '#22407c'], [-7.05, -24.2, Math.PI + 0.12, '#e9ebea']];
    const hues = ['#1f2126', '#7d1d1f', '#23262c', '#31406b', '#8f9499', '#1f2126', '#a22a22', '#e1e3e4'];
    for (let z = SHED[0] - 0.6, i = 0; z > SHED[1] + 0.4; z -= mobile ? 1.5 : 0.78, i += 1) (i % 3 ? bikes : scooters).push([-11.6 + rand(-0.2, 0.2), z, Math.PI / 2 + rand(-0.15, 0.15), hues[(i * 5) % 8]]);
    const mat = std({ vertexColors: true });
    [[bikes, makeBike()], [scooters, makeScooter()]].forEach(([list, geo]) => {
      const inst = new THREE.InstancedMesh(track(geo), mat, list.length);
      list.forEach(([x, z, turn, colour], i) => {
        m.makeRotationFromEuler(e.set(0, turn, 0.12, 'YXZ')).setPosition(x, 0.09, z);
        inst.setMatrixAt(i, m);
        inst.setColorAt(i, c.set(colour));
      });
      inst.castShadow = true;
      inst.receiveShadow = true;
      group.add(inst);
    });
  }

  // --- Planting ----------------------------------------------------------------------------------------
  {
    const leaf = std({ vertexColors: true, side: THREE.DoubleSide });
    const lots = [[], [], [], []]; // spider plant, red cordyline, leafy pot plant, snake plant
    const gap = mobile ? 0.62 : 0.4;
    const bed = 0.56;
    for (let z = NOSE - 0.5; z > TAIL + 0.3; z -= gap) {
      const deep = z > NOSE - 1.2 ? 0.45 : 1;
      [-0.68, 0.68].forEach((x) => lots[0].push([x * deep + rand(-0.06, 0.06), bed, z + rand(-0.1, 0.1), rand(1.1, 1.5), ['#b9d63e', '#d3e070', '#9cc23c'][Math.floor(rand(0, 3))]]));
      if (z < NOSE - 0.6 && z > TAIL + 1.5) [-0.3, 0, 0.3].forEach((x) => lots[1].push([x + rand(-0.08, 0.08), bed, z + rand(-0.12, 0.12), rand(1.1, 1.4), ['#9c2f4c', '#7c2440', '#b84458'][Math.floor(rand(0, 3))]]));
    }
    // Yellow crotons on the grass by the boards
    for (let i = 0; i < 15; i += 1) lots[2].push([-10.3 + rand(-0.25, 0.25), 0.05, -5.2 - i * 0.62, rand(1.2, 1.7), i % 3 ? '#ecd935' : '#bfd23e']);
    pots.forEach(([x, y, z, kind]) => lots[kind === 3 ? 3 : 2].push([x, y, z, kind === 4 ? 1.9 : kind === 2 ? 1.0 : 1.1, ['#c8d23a', '#5f9a3c', '#6e7f42', '#7f9b62', '#4f8f38'][kind]]));
    for (let z = -51.6; z > -55.6; z -= 0.45) lots[2].push([-13.2 + rand(-0.15, 0.15), 0.2, z, 1.5, '#5b963a']);
    const shapes = [
      { blades: mobile ? 16 : 26, long: 0.5, wide: 0.044, up: [0.75, 1.45], droop: 0.62 },
      { blades: mobile ? 20 : 34, long: 0.34, wide: 0.075, up: [0.1, 1.25], droop: 0.3, stem: 0.62, spread: 0.05 },
      { blades: mobile ? 24 : 40, long: 0.2, wide: 0.1, up: [-0.1, 1.2], droop: 0.25, stem: 0.4, spread: 0.1, segs: 2 },
      { blades: 13, long: 0.62, wide: 0.07, up: [1.3, 1.55], droop: 0.02 },
    ];
    lots.forEach((list, k) => {
      const inst = new THREE.InstancedMesh(track(makeClump(shapes[k])), leaf, list.length);
      list.forEach(([x, y, z, s, tint], i) => {
        m.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(0, rand(0, 6.3), 0)), new THREE.Vector3(s, s, s));
        inst.setMatrixAt(i, m);
        inst.setColorAt(i, c.set(tint).multiplyScalar(rand(0.85, 1.2)));
      });
      inst.castShadow = k !== 0;
      inst.receiveShadow = true;
      group.add(inst);
    });
  }

  // Trees for the shared tree cards: [x, z, size]
  const trees = [
    [-19.6, -13.4, 6.8], [-20.6, -19, 6.0], [-20.2, -26, 5.4], [-19.8, -33, 5.6], [-20.4, -39.5, 5.2], [-21, -46, 5.6],
    [-17.6, -55.2, 11.5], [-16.4, -62, 9.2], [-16.8, -70, 7.0], [-16.4, -79, 7.2], [-16.6, -88, 6.8], [-16.4, -97, 7.0],
  ];
  return { group, trees };
}
