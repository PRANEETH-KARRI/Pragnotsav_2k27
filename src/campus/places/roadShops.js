import * as THREE from 'three';
import { rand, canvasTexture, speckle } from '../kit/campusKit.js';
import { collector, makeBike, makeScooter } from './mainGate.js';

/*
 * The small shops along the road before the main gate. Signs say what a shop is,
 * in English and Telugu, without names or brands.
 *
 * Real metres. In a run the fronts face +z, the first shop starts at x = 0 and
 * the others follow towards -x; each run is placed by its own matrix.
 */

const SANS = 'Arial, "Segoe UI", sans-serif';
const TELUGU = '"Nirmala UI", "Noto Sans Telugu", Gautami, sans-serif';
// [English, Telugu, board, letters, kind of shop]
const TRADES = [
  ['TEA STALL', 'టీ స్టాల్', '#a5281c', '#ffe9b0', 'food'],
  ['STATIONERY', 'స్టేషనరీ', '#1d4c9a', '#ffffff', 'shelf'],
  ['TIFFINS', 'టిఫిన్స్', '#e2a21b', '#7a1712', 'food'],
  ['MEDICALS', 'మెడికల్స్', '#f2f4f2', '#12733c', 'shelf'],
  ['PHOTOCOPY', 'జిరాక్స్', '#f1c927', '#1b2a52', 'shelf'],
  ['BAKERY', 'బేకరీ', '#7c2140', '#ffe3c2', 'glass'],
  ['FRESH JUICE', 'జ్యూస్', '#2c7d3c', '#fff3b0', 'fruit'],
  ['KIRANA', 'కిరాణా', '#c9481f', '#ffffff', 'shelf'],
  ['MOBILE REPAIR', 'మొబైల్ రిపేర్', '#15233f', '#7fd4f2', 'glass'],
  ['SALON', 'సెలూన్', '#ece7dc', '#8b1d2c', 'shut'],
  ['FRUITS', 'పండ్లు', '#3f8a35', '#ffffff', 'fruit'],
  ['CYCLE REPAIR', 'సైకిల్ రిపేర్', '#2f5f8f', '#ffffff', 'shut'],
];
const ROWS = TRADES.length / 2;

function makeBoards(mobile) {
  const [W, H] = mobile ? [1024, 512] : [2048, 1024];
  return canvasTexture(W, H, (g) => {
    TRADES.forEach(([name, local, board, ink], i) => {
      const [w, h] = [W / 2, H / ROWS];
      const [x, y] = [(i % 2) * w, Math.floor(i / 2) * h];
      g.fillStyle = board;
      g.fillRect(x, y, w, h);
      g.strokeStyle = ink;
      g.lineWidth = h * 0.03;
      g.strokeRect(x + h * 0.06, y + h * 0.06, w - h * 0.12, h * 0.88);
      g.fillStyle = ink;
      g.textBaseline = 'middle';
      g.textAlign = 'left';
      g.font = `800 ${h * 0.46}px ${SANS}`;
      g.fillText(name, x + h * 0.3, y + h * 0.53, w * 0.56);
      g.textAlign = 'right';
      g.font = `700 ${h * 0.4}px ${TELUGU}`;
      g.fillText(local, x + w - h * 0.3, y + h * 0.53, w * 0.3);
    });
    speckle(g, W, H, 900, ['rgba(0,0,0,0.08)', 'rgba(255,255,255,0.07)'], [1, 3]);
  });
}

/* runs: [{ at: Matrix4, shops }]. Returns the group and how long each run is. */
export function buildRoadShops({ std, track, mobile, lit, runs }) {
  const group = new THREE.Group();
  const [p, signs, lamps] = [collector(), collector(), collector()];
  const [bikes, scooters] = [[], []];
  const GOODS = ['#d8412f', '#e8b12c', '#2f7f49', '#2e62a8', '#e9e4d8', '#b5652b', '#8c3a77'];
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const D = 4.6;

  const sign = (i, w, h, x, y, z) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const uv = geo.attributes.uv;
    for (let n = 0; n < 4; n += 1) uv.setXY(n, (i % 2) / 2 + uv.getX(n) / 2, 1 - (Math.floor(i / 2) + 1 - uv.getY(n)) / ROWS);
    signs.put(geo, '#ffffff', x, y, z);
  };

  const shop = (trade, x0, w) => {
    const kind = TRADES[trade][4];
    const high = rand(3.0, 3.4);
    const [mid, back] = [x0 - w / 2, -D];
    const wall = pick(['#e7dcc2', '#d5dfd8', '#e9e6dd', '#e3c9ae', '#cfd8e2', '#ead9a8']);
    const opts = { foot: 0.72 };
    p.box(w, 0.3, D + 0.9, mid, 0.15, -D / 2 + 0.45, '#8f8778', { foot: 0.7 }); // step
    p.box(w, high, 0.16, mid, high / 2, back + 0.08, wall, opts);
    [x0 - 0.09, x0 - w + 0.09].forEach((x) => p.box(0.18, high, D, x, high / 2, -D / 2, wall, opts));
    p.box(w, 0.62, 0.2, mid, high - 0.31, -0.1, wall);
    // Roof: a slab with a low edge, or sheets that lean to the back
    if (trade % 3) {
      p.box(w + 0.1, 0.16, D + 0.5, mid, high + 0.08, -D / 2 + 0.15, '#a9a598');
      [[w + 0.1, 0.12, mid, 0.36], [w + 0.1, 0.12, mid, back - 0.06]].forEach(([a, b, x, z]) => p.box(a, 0.34, b, x, high + 0.3, z, wall));
      [x0, x0 - w].forEach((x) => p.box(0.12, 0.34, D + 0.4, x, high + 0.3, -D / 2 + 0.15, wall));
      if (trade % 2) p.lathe([[0, 1.15], [0.2, 1.12], [0.52, 0.95], [0.56, 0.8], [0.54, 0.4], [0.57, 0.35], [0.56, 0]], mid + rand(-0.6, 0.6), high + 0.16, back + 1.1, '#1f2023', { seg: mobile ? 10 : 16 });
    } else {
      const tint = pick(['#8d5a44', '#7d8c96', '#5f7f94']);
      const n = Math.round(w / 0.22);
      for (let i = 0; i < n; i += 1) p.box(w / n, 0.03, D + 1.0, x0 - (i + 0.5) * (w / n), high + 0.24 + (i % 2) * 0.025, -D / 2 + 0.2, tint, { rot: [-0.05, 0, 0] });
    }
    // The back, seen from the fields: a barred window, a door, a pipe, stains under the roof
    p.box(0.9, 0.8, 0.06, x0 - w * 0.3, 1.9, back - 0.02, '#3b3f45');
    for (let i = 0; i < 5; i += 1) p.box(0.025, 0.8, 0.03, x0 - w * 0.3 - 0.36 + i * 0.18, 1.9, back - 0.07, '#a9a294');
    p.box(1.1, 0.08, 0.24, x0 - w * 0.3, 2.4, back - 0.1, '#a9a598');
    p.box(0.85, 1.95, 0.05, x0 - w * 0.72, 1.0, back - 0.02, pick(['#4a6f8c', '#7a4a2c', '#5b6b52']));
    p.bar([x0 - w * 0.94, 0, back - 0.08], [x0 - w * 0.94, high, back - 0.08], 0.045, '#d6d2c6', { seg: 6 });
    for (let i = 0; i < 9; i += 1) p.box(rand(0.1, 0.35), rand(0.25, 0.9), 0.012, x0 - rand(0.3, w - 0.3), high - 0.35, back - 0.008 - i * 0.0008, pick(['#b8ad95', '#a69c88', '#c2b8a4']));
    // The board over the front, held off the wall
    p.box(w - 0.24, 0.86, 0.08, mid, high + 0.28, 0.46, '#4b4e52');
    sign(trade, w - 0.3, 0.8, mid, high + 0.28, 0.505);
    // Awning on two poles
    const cloth = pick([['#c23b2c', '#efe8da'], ['#2f6da8', '#efe8da'], ['#3c8a4c', '#efe8da'], ['#d9862e', '#efe0c0']]);
    const out = rand(1.2, 1.7);
    const strips = Math.round(w / 0.4);
    for (let i = 0; i < strips; i += 1) {
      const x = x0 - (i + 0.5) * (w / strips);
      p.box(w / strips, 0.025, Math.hypot(out, 0.42), x, high - 0.42, 0.05 + out / 2, cloth[i % 2], { rot: [Math.atan2(0.42, out), 0, 0] });
      p.box(w / strips, 0.2, 0.02, x, high - 0.72, 0.05 + out, cloth[i % 2]);
    }
    [x0 - 0.12, x0 - w + 0.12].forEach((x) => p.bar([x, 0, out], [x, high - 0.64, out], 0.03, '#8b8f94', { seg: 6 }));

    if (kind === 'shut') {
      for (let y = 0.36; y < high - 0.64; y += 0.12) p.box(w - 0.4, 0.105, 0.05, mid, y, -0.12 + (Math.round(y / 0.12) % 2) * 0.012, '#8696a3');
      p.box(0.3, 0.07, 0.06, mid, 0.5, -0.06, '#d8d8d2');
      return;
    }
    // Open front: the room behind, a counter and what is sold on it
    p.box(w - 0.36, 0.02, D - 0.3, mid, 0.31, -D / 2, '#6f675b');
    lamps.box(Math.min(1.3, w * 0.4), 0.05, 0.07, mid, high - 0.72, -1.3, '#fff6e4');
    const front = w * 0.62;
    const cx = mid + (w - front) / 2 - 0.25;
    p.box(front, 0.95, 0.6, cx, 0.77, -0.45, kind === 'glass' ? '#c9ced2' : pick(['#7b4a2a', '#2f5e8a', '#a23a2a', '#d0c9b8']));
    p.box(front + 0.08, 0.05, 0.68, cx, 1.27, -0.45, '#d8d6cf');
    if (kind === 'glass') p.box(front - 0.1, 0.42, 0.5, cx, 1.5, -0.45, '#a9c4cc');
    for (let i = 0; i < 9; i += 1) {
      const x = cx - front / 2 + (i + 0.5) * (front / 9);
      if (kind === 'fruit' || kind === 'food') p.ball(0.1, 0.09, 0.1, x, 1.38, -0.4, kind === 'fruit' ? pick(['#e8892b', '#d9b43a', '#6f9c3a', '#c23b2c']) : pick(['#c9ced2', '#b98a4a', '#e8e0cc']), { seg: 8, rings: 6 });
      else p.bar([x, 1.29, -0.35], [x, 1.29 + rand(0.14, 0.3), -0.35], 0.055, pick(GOODS), { seg: 7 });
    }
    // Shelves on the back wall
    [1.0, 1.55, 2.1].forEach((y) => {
      p.box(w - 0.6, 0.04, 0.34, mid, y, back + 0.36, '#b39b78');
      for (let x = x0 - 0.5; x > x0 - w + 0.4; x -= 0.26) p.box(0.2, rand(0.2, 0.4), 0.22, x, y + 0.18, back + 0.36, pick(GOODS));
    });
    if (kind === 'fruit') {
      // Crates leaning out towards the road
      [0, 1, 2].forEach((i) => {
        const x = x0 - 0.7 - i * 0.95;
        if (x < x0 - w + 0.4) return;
        p.box(0.85, 0.24, 0.6, x, 0.55, 0.75, '#9a6b3c', { rot: [0.25, 0, 0] });
        const c = pick(['#e8892b', '#d9b43a', '#6f9c3a', '#c23b2c']);
        for (let k = 0; k < 12; k += 1) p.ball(0.08, 0.08, 0.08, x - 0.3 + (k % 4) * 0.2, 0.72 - Math.floor(k / 4) * 0.045, 0.56 + Math.floor(k / 4) * 0.18, c, { seg: 7, rings: 5 });
      });
    }
    if (kind === 'food') {
      const x = x0 - w + 0.75;
      p.box(0.8, 0.8, 0.55, x, 0.7, 0.7, '#a7abad'); // stove, with its pot
      p.lathe([[0, 0.02], [0.2, 0], [0.24, 0.24], [0.21, 0.25]], x, 1.1, 0.7, '#8f9396', { seg: 14 });
      p.box(1.5, 0.05, 0.32, x0 - 1.1, 0.46, out + 0.35, '#7d5230'); // bench
      [-0.6, 0.6].forEach((k) => p.box(0.06, 0.44, 0.3, x0 - 1.1 + k, 0.22, out + 0.35, '#5c3b22'));
    }
  };

  const lengths = runs.map(({ at, shops, from = 0 }) => {
    let x = 0;
    [p, signs, lamps].reduceRight((inner, c) => () => c.within(at, inner), () => {
      for (let i = 0; i < shops; i += 1) {
        const w = rand(3.5, 4.7);
        shop((from + i) % TRADES.length, x, w);
        if (i % 3 !== 1) {
          const spot = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, rand(-0.35, 0.35), 0.12, 'YXZ')).setPosition(x - w * 0.5, 0.06, 3.0);
          (i % 2 ? bikes : scooters).push(at.clone().multiply(spot));
        }
        x -= w + (i % 4 === 3 ? 1.6 : 0.06);
      }
    })();
    return -x;
  });

  const add = (geo, mat, cast = true) => {
    const mesh = new THREE.Mesh(track(geo), mat);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    group.add(mesh);
  };
  add(p.merge(), std({ vertexColors: true, side: THREE.DoubleSide }));
  add(signs.merge(), std({ map: track(makeBoards(mobile)), vertexColors: true }), false);
  const glow = std({ vertexColors: true, emissive: '#ffd9a0' });
  add(lamps.merge(), glow, false);
  lit.push(glow);

  const mat = std({ vertexColors: true });
  const c = new THREE.Color();
  [[bikes, makeBike], [scooters, makeScooter]].forEach(([list, make]) => {
    if (!list.length) return;
    const inst = new THREE.InstancedMesh(track(make()), mat, list.length);
    list.forEach((m, i) => {
      inst.setMatrixAt(i, m);
      inst.setColorAt(i, c.set(['#23262c', '#7d1d1f', '#31406b', '#d9dcde', '#1f2126'][i % 5]));
    });
    inst.castShadow = true;
    inst.receiveShadow = true;
    group.add(inst);
  });
  return { group, lengths };
}
