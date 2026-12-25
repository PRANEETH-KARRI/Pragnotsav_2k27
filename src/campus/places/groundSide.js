import * as THREE from 'three';
import { rand, canvasTexture, bounce } from '../kit/campusKit.js';
import { collector } from './mainGate.js';
import { bend, walk, patch, kerb, line, lamp } from '../kit/paths.js';

/*
 * What you see walking out of the admin block, rebuilt from the photographs:
 * the wide curved bay with its hedge and clipped little trees, the ground with
 * the open air stage, the volleyball net and the compound wall, and the road
 * along the right wing with its row of drooping trees, up to the green netting.
 *
 * Same frame as mainGate.js: real metres, x = 0 the middle of the divider,
 * z = 0 the gate, -z the way in and +x west.
 */
export const MID = 53 / 1.4; // middle of the admin block
export const EDGE = -54.1; // lawn edge along the road in front of it
export const BACK = -42.4; // far edge of the bay
const HALF = 13;
export const L = MID - HALF; // where the bay starts...
const R = MID + HALF; // ...and ends
const WALL = -(100 - 13.9) / 1.4; // kerb below the admin block
const END = 89.4; // the netting across the end of the road
const WEST = 97; // compound wall behind the stage
export const STAGE = { x: 82.5, z: -28.5, w: 7, d: 11 };

const GREEN = ['#5f8230', '#6f9438', '#4f7029', '#84a040'];
const TIPS = ['#c9c23e', '#b3b43a', '#c78f48', '#a9b03c', '#d6cf4e'];

/* Green safety board. */
function makeAssembly() {
  return canvasTexture(192, 256, (g, w, h) => {
    g.fillStyle = '#2f7d52';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#f2f6f0';
    g.strokeStyle = '#f2f6f0';
    [-22, 0, 22].forEach((d, i) => {
      g.beginPath();
      g.arc(w / 2 + d, i === 1 ? 44 : 52, 8, 0, 7);
      g.fill();
      g.fillRect(w / 2 + d - 8, i === 1 ? 55 : 63, 16, 40);
    });
    g.lineWidth = 9;
    [[24, 34, 52, 62], [w - 24, 34, w - 52, 62], [24, 128, 52, 100], [w - 24, 128, w - 52, 100]].forEach(([x0, y0, x1, y1]) => {
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.stroke();
      g.beginPath();
      g.arc(x1, y1, 8, 0, 7);
      g.fill();
    });
    g.font = '700 31px Arial, sans-serif';
    g.textAlign = 'center';
    ['Fire', 'Assembly', 'point'].forEach((t, i) => g.fillText(t, w / 2, 172 + i * 33));
  });
}

/* Weathered grey roofing: ribs, with rust where the sheets overlap. */
function makeOldSheet() {
  return canvasTexture(256, 256, (g, w, h) => {
    for (let x = 0; x < w; x += 1) {
      const l = 118 + 42 * Math.sin((x / w) * Math.PI * 2 * 12);
      g.fillStyle = `rgb(${l}, ${l * 0.97}, ${l * 0.93})`;
      g.fillRect(x, 0, 1, h);
    }
    for (let i = 0; i < 40; i += 1) {
      g.fillStyle = `rgba(96, 58, 34, ${rand(0.05, 0.2)})`;
      g.fillRect(rand(0, w), rand(0, h), rand(4, 26), rand(10, 90));
    }
    g.fillStyle = 'rgba(40, 32, 28, 0.55)';
    g.fillRect(0, 0, w, 3);
  });
}

export function buildGroundSide({ std, track, mobile, roadMat, sandMat, green, plaster, group }) {
  const add = (geo, mat, cast = true) => {
    const mesh = new THREE.Mesh(track(geo), mat);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  const p = collector();
  const steel = collector();
  const rough = collector();
  const flat = (points, mat, y) => {
    add(patch(points), mat, false).position.y = y;
  };

  // --- The bay: one long curve, with grass, hedge and clipped trees behind the kerb ---------
  const bay = bend([[L - 3, EDGE], [L, EDGE, 2], [L + 4, BACK, 7], [R - 4, BACK, 7], [R - 0.2, EDGE + 1.4, 1.6], [R + 1.6, EDGE + 1.1]]);
  const mouth = bend([[L - 3, EDGE], [L, EDGE, 2], [L + 4, BACK, 7], [R - 4, BACK, 7], [R, EDGE, 2.4], [R + 9.5, EDGE], [END, EDGE]]);
  kerb(p, bay);
  line(p, mouth, 0.34);
  flat([...mouth.slice(0, -2), [R + 3, EDGE]], roadMat, 0.082);
  const verge = (path, w) => walk(path, 0.6).forEach(({ x, z, dx, dz, l }) => rough.box(l + 0.12, 0.1, w, x, 0.06, z, '#7f9f42', { rot: [0, -Math.atan2(dz, dx), 0] }));
  const inside = (d, k = 1) => bend([[L - 0.4 - d, EDGE + 1 + d * 0.9], [L + 4 - d, BACK + d, 7 + d], [R - 4 + d, BACK + d, 7 + d], [R + d * 0.7, EDGE + 1.6 + d * k]]);
  verge(inside(0.75, 0.6), 1.35);
  green.hedge(walk(inside(1.75, 0.9), 0.5), { w: 0.95, h: 0.95, top: TIPS, side: [...GREEN, '#a8743c'], density: 58, core: '#5a6a30' });
  walk(inside(0.72, 0.6), 2.75).forEach(({ x, z }, i, all) => {
    if (i < 1) return;
    // Two many-stemmed shrubs stand among them at the far end
    if (i === all.length - 2 || i === all.length - 4) green.fan(x, z, rand(2.5, 2.9));
    else green.standard(x + rand(-0.1, 0.1), z, rand(1.45, 1.75), rand(0.48, 0.6));
  });
  walk(inside(0.4, 0.5), mobile ? 1.2 : 0.5).forEach(({ x, z }) => green.blade(x + rand(-0.2, 0.2), 0.08, z + rand(-0.15, 0.4), rand(0.22, 0.4), ['#86b03e', '#9cc04a', '#6f9a34'][Math.floor(rand(0, 3))]));
  green.bush(R + 1.7, 0.1, EDGE + 3.4, 0.85, 0.72, ['#b9c13c', '#d2cf4a', '#86a03a']);
  lamp(p, MID - 4.2, BACK + 0.55, 0, -1);

  // --- Trees on this side of the ground -------------------------------------------------------
  green.neem(L - 2.4, -44.6, 1.72, 0.4, 0);
  green.neem(R - 2.4, BACK + 4.2, 1.72, 2.2, 1);
  green.neem(MID + 5, BACK + 3.2, 1.2, 0.6, 3);
  green.neem(R + 3.4, EDGE + 4.6, 1.1, 3.4, 3);
  green.neem(R + 9.4, EDGE + 3.4, 1.15, 1.5, 3);
  green.neem(79.5, EDGE + 7, 1.6, 1, 2);
  green.neem(86.6, EDGE + 4.2, 1.7, 4, 1);
  green.neem(92.6, -57.5, 1.95, 2.6, 0);
  green.neem(92.8, -65, 1.7, 5, 2);
  green.neem(88, -20, 1.45, 1, 1);
  green.neem(77.2, -39.4, 1.3, 2, 2);
  p.bar([MID + 1.4, 0, BACK + 5], [MID + 1.5, 1.9, BACK + 5], 0.02, '#8d7c68', { r2: 0.012, seg: 6 });
  green.scrub(MID + 1.5, 1.2, BACK + 5, 0.75, 0.9, ['#8fae48', '#a9bf58']);

  // --- Sandy way in between the bay and the next hedge -------------------------------------------
  {
    flat(bend([[R + 0.4, EDGE], [R + 10, EDGE], [R + 11.5, EDGE + 2.4, 1.5], [R + 8.2, EDGE + 5.6, 2.4], [R + 4.6, EDGE + 7.4, 2.4], [R + 2.6, EDGE + 4, 1.6], [R - 0.2, EDGE + 1.8]]), sandMat, 0.075);
    flat(bend([[R - 1, -45.6, 1], [R + 4, -47.2, 2], [R + 7, -45.4, 1.5], [R + 2, -43.6, 2]], true).slice(0, -1), std({ color: '#b98a58' }), 0.07);
    rough.box(1.7, 0.14, 1.0, R + 11, 0.08, EDGE + 9.4, '#b3aca0', { rot: [0, 0.3, 0] });
    p.box(1.3, 0.05, 0.7, R + 11, 0.17, EDGE + 9.4, '#8f897f', { rot: [0, 0.3, 0] });
  }

  // --- Along the road to the west: kerb, clipped trees, hedge, lamps ---------------------------------
  {
    const side = [[R + 9.5, EDGE], [END - 1.4, EDGE]];
    kerb(p, side);
    verge([[R + 9.5, EDGE + 0.8], [END - 2, EDGE + 0.8]], 1.3);
    green.hedge(walk([[R + 8.2, EDGE + 2.4], [END - 3, EDGE + 2.4]], 0.5), { w: 1.05, h: 0.95, top: TIPS, side: [...GREEN, '#a8743c'], density: 44, core: '#5a6a30' });
    for (let x = R + 10.6; x < END - 3; x += 3.1) green.standard(x + rand(-0.3, 0.3), EDGE + 1.1, rand(1.25, 1.6), rand(0.45, 0.58));
    [R + 14.5, R + 28].forEach((x) => lamp(p, x, EDGE + 0.55, 0, -1));
  }

  // --- Along the right wing: drooping trees over cordylines, grass and big leaves --------------------
  {
    const from = MID + 10;
    const to = MID + 42.8; // the side road leaves here
    for (let x = from; x < to; x += 2.45) green.sapling(x + rand(-0.15, 0.15), WALL - 0.75, rand(1.14, 1.28));
    const PINK = ['#a83058', '#7a2440', '#61213a', '#6d2440', '#b8446a', '#521f33'];
    for (let x = from - 1.4; x < to; x += mobile ? 0.8 : 0.3) green.cordyline(x + rand(-0.15, 0.15), 0.1, WALL - rand(1.5, 2.3), rand(0.95, 1.45), PINK[Math.floor(rand(0, 6))]);
    for (let x = from + 13; x < to; x += mobile ? 0.9 : 0.4) green.blade(x + rand(-0.12, 0.12), 0.12, WALL - rand(0.6, 1.25), rand(0.85, 1.25), ['#b9cc5c', '#d6dd8a', '#8fb044'][Math.floor(rand(0, 3))]);
    [[from - 2.2, WALL - 0.9], [from - 1.5, WALL - 1.2], [from + 9.4, WALL - 1.5], [from + 10.4, WALL - 1.3]].forEach(([x, z]) => green.taro(x, 0.1, z, rand(0.85, 1.15)));
    rough.box(1.7, 0.14, 1.1, from + 11.8, 0.2, WALL - 1.0, '#b9b1a2');
    // The safety board by the red wall
    const x = from + 8.2;
    const sign = add(new THREE.PlaneGeometry(0.8, 1.06), std({ map: track(makeAssembly()), side: THREE.DoubleSide }));
    sign.position.set(x, 1.85, WALL - 0.42);
    p.bar([x, 0, WALL - 0.46], [x, 2.4, WALL - 0.46], 0.035, '#3a3d3a', { seg: 6 });
  }

  // --- End of the road: green netting, its kerb, a round sign and a blue barrier ------------------------
  {
    const net = collector();
    for (let i = 0; i < 9; i += 1) {
      const [z0, z1] = [-66 + i * 1.9, -66 + (i + 1) * 1.9];
      net.box(0.03, 1.75, 1.94, END + (i % 2) * 0.05, 0.95, (z0 + z1) / 2, i % 2 ? '#2f8f6c' : '#37a07a');
      p.bar([END + 0.05, 0, z0], [END + 0.05, 2.0, z0], 0.03, '#6d5a44', { seg: 6 });
    }
    add(net.merge(), std({ vertexColors: true, side: THREE.DoubleSide }));
    kerb(p, [[END - 0.7, -65], [END - 0.7, -50.5]]);
    p.bar([END - 1.6, 0, EDGE - 0.6], [END - 1.6, 2.5, EDGE - 0.6], 0.035, '#5a4a3c', { seg: 6 });
    p.put(new THREE.CylinderGeometry(0.36, 0.36, 0.03, 20), '#b2433a', END - 1.63, 2.35, EDGE - 0.6, { rot: [0, 0, Math.PI / 2] });
    [0.55, 0.95, 1.3].forEach((y) => p.bar([END - 0.3, y, EDGE - 3.4], [END - 0.3, y, EDGE - 1.2], 0.03, '#3d79c4', { seg: 6 }));
    [-3.4, -1.2].forEach((d) => p.bar([END - 0.3, 0, EDGE + d], [END - 0.3, 1.35, EDGE + d], 0.04, '#3d79c4', { seg: 6 }));
  }

  // --- The open air stage: a low white platform under a rolling sheet roof on steel trusses --------------
  {
    const { x, z, w, d } = STAGE;
    rough.box(w, 0.85, d, x, 0.42, z, '#ebe5da');
    rough.box(w + 0.16, 0.08, d + 0.16, x, 0.88, z, '#cfc8bb');
    [0.28, 0.56].forEach((y, i) => rough.box(0.35, y, 1.9, x - w / 2 - 0.5 + i * 0.35, y / 2, z + d / 2 - 1.4, '#d9d2c5'));
    const D = '#2f2d2c';
    const long = d + 1.6;
    const deep = w + 2.2;
    const roof = (t) => 5.0 + 0.62 * Math.abs(Math.sin(t * Math.PI * 2)) ** 0.8; // two shallow vaults
    const sheet = new THREE.PlaneGeometry(1, 1, 48, 1);
    const pos = sheet.attributes.position;
    const uv = sheet.attributes.uv;
    for (let i = 0; i < pos.count; i += 1) {
      const t = pos.getX(i) + 0.5;
      const across = pos.getY(i);
      pos.setXYZ(i, x + across * deep - 0.3, roof(t) + 0.1 - across * 0.5, z + (t - 0.5) * long);
      uv.setXY(i, t * 5, (across + 0.5) * 3);
    }
    sheet.computeVertexNormals();
    const sheetMap = track(makeOldSheet());
    sheetMap.wrapS = THREE.RepeatWrapping;
    sheetMap.wrapT = THREE.RepeatWrapping;
    add(sheet, bounce(std({ map: sheetMap, color: '#a8a4a0', side: THREE.DoubleSide }), 0.8));
    [-1, -0.33, 0.33, 1].forEach((k) => {
      const px = x - 0.3 + k * (deep / 2 - 0.5);
      const lean = -k * 0.25;
      const n = 20;
      for (let i = 0; i < n; i += 1) {
        const [a, b] = [i / n, (i + 1) / n];
        const at = (t, drop) => [px, roof(t) + lean - drop, z + (t - 0.5) * long];
        steel.bar(at(a, 0), at(b, 0), 0.035, D);
        steel.bar(at(a, 0.42), at(b, 0.42), 0.03, D);
        steel.bar(at(a, i % 2 ? 0 : 0.42), at(b, i % 2 ? 0.42 : 0), 0.018, D);
      }
      [0.07, 0.5, 0.93].forEach((t) => {
        // Open in front: only the ends carry the roof there
        if (k === -1 && t === 0.5) return;
        const pz = z + (t - 0.5) * long;
        [-0.16, 0.16].forEach((s) => steel.bar([px + s, 0, pz], [px + s, roof(t) + lean - 0.4, pz], 0.035, D));
        for (let y = 0.4; y < 4.4; y += 0.55) steel.bar([px - 0.16, y, pz], [px + 0.16, y + 0.55, pz], 0.014, D);
        if (t !== 0.5) steel.bar([px, 3.0, pz], [px, 4.75 + lean, pz + (t < 0.5 ? -0.75 : 0.75)], 0.028, D);
      });
    });
    for (let i = 0; i <= 10; i += 1) {
      const t = i / 10;
      steel.bar([x - deep / 2 - 0.2, roof(t) + 0.3, z + (t - 0.5) * long], [x + deep / 2 - 0.4, roof(t) - 0.18, z + (t - 0.5) * long], 0.022, D);
    }
    // A flag pole in front
    p.bar([x - w / 2 - 2.6, 0, z - 1.4], [x - w / 2 - 2.6, 5.6, z - 1.4], 0.03, '#5f9c86', { seg: 6 });
  }

  // --- Volleyball net on its striped posts, and two red pegs in the grass ----------------------------------
  {
    const [a, b] = [[62.5, -24.4], [70.4, -20]];
    const at = (t, y) => [a[0] + (b[0] - a[0]) * t, y - 0.16 * Math.sin(t * Math.PI), a[1] + (b[1] - a[1]) * t];
    [a, b].forEach(([x, z]) => {
      for (let i = 0; i < 6; i += 1) p.bar([x, i * 0.42, z], [x, (i + 1) * 0.42, z], 0.045, i % 2 ? '#e9e6dc' : '#3a3a3c', { seg: 7 });
    });
    const n = mobile ? 14 : 30;
    for (let i = 0; i < n; i += 1) {
      [1.55, 2.4].forEach((y) => p.bar(at(i / n, y), at((i + 1) / n, y), 0.026, '#f1eee6'));
      p.bar(at(i / n, 1.55), at(i / n, 2.4), 0.008, '#c9c6bd');
    }
    [1.77, 1.98, 2.19].forEach((y) => p.bar(at(0, y), at(1, y), 0.008, '#c9c6bd'));
    [[46.5, -22.5], [58, -14]].forEach(([x, z]) => p.bar([x, 0, z], [x, 0.95, z], 0.05, '#b3363a', { seg: 7 }));
  }

  // --- Compound wall on the west side, like the one at the gate, and clipped hedges inside it ------------------
  {
    rough.box(0.22, 2.15, 50, WEST, 1.07, -23.8, '#e9e4d9');
    let i = 0;
    for (let z = -0.6; z > -48.5; z -= i % 2 ? 0.75 : 4.1) {
      const colour = i % 2 ? '#a33a30' : '#234a86';
      rough.box(0.52, 2.5, 0.52, WEST, 1.25, z, colour);
      p.box(0.66, 0.12, 0.66, WEST, 2.56, z, colour);
      i += 1;
    }
    const low = { w: 1.0, h: 0.95, top: ['#8fae42', '#a3b84a'], side: GREEN, density: mobile ? 10 : 15 };
    [[26, 40], [41.5, 57], [58.4, 74], [75.4, 94]].forEach(([a, b]) => green.hedge(walk([[a, -2.3], [b, -2.3]], 1), low));
  }

  add(p.merge(), std({ vertexColors: true, side: THREE.DoubleSide }));
  add(steel.merge(), std({ vertexColors: true }));
  add(rough.merge(), bounce(std({ vertexColors: true, map: plaster }), 0.35));
}
