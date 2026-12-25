import * as THREE from 'three';
import { canvasTexture, speckle, bounce, painted } from './campusKit.js';
import { collector } from './mainGate.js';

/*
 * The entrance hall of the admin block, rebuilt from the photographs: marble
 * panels with brass strips, big grey floor tiles, the gallery open to the floor
 * above, the Saraswati statue, and the corridor with its way out to the garden.
 * Scene units (1.4 to the metre); the entrance is at z = 13, the garden at -15.
 */
const CREAM = '#f3e2c2';
const TAUPE = '#9a7650';
const CEILING = '#f4ecdb';
export const FLOOR_Y = 0.5;
const TOP = 6; // ceiling
const LEFT = -10; // ends of the corridor
const RIGHT = 10;
const MOUTH = -9; // the hall opens into the corridor here
const GARDEN = -15;
export const DOOR = { half: 2.2, top: 4.3 };
export const VOID = { x: 3.1, z0: 1.4, z1: 9.2 }; // the opening in the ceiling
export const UPPER = { z0: 0.3, z1: 11.4, top: 10.5 }; // the room above it

function makeMarble() {
  return canvasTexture(256, 512, (g, w, h) => {
    g.fillStyle = '#f7f4ec';
    g.fillRect(0, 0, w, h);
    speckle(g, w, h, 6500, ['rgba(222, 217, 206, 0.45)', 'rgba(255, 255, 255, 0.6)', 'rgba(205, 198, 184, 0.3)'], [1, 3.5]);
    g.fillStyle = 'rgba(120, 112, 98, 0.45)';
    [0.36, 0.66].forEach((y) => g.fillRect(0, h * y, w, 2));
  });
}

function makeTiles() {
  return canvasTexture(512, 512, (g, w, h) => {
    [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([i, j]) => {
      g.save();
      g.beginPath();
      g.rect((i * w) / 2, (j * h) / 2, w / 2, h / 2);
      g.clip();
      g.fillStyle = ['#e3dfd6', '#dcd9d1', '#e6e2d9', '#dfdbd2'][i + j * 2];
      g.fillRect(0, 0, w, h);
      // Soft veins running across every tile
      for (let k = 0; k < 16; k += 1) {
        g.strokeStyle = k % 2 ? 'rgba(255, 255, 255, 0.2)' : 'rgba(168, 168, 164, 0.13)';
        g.lineWidth = 3 + Math.random() * 12;
        const y = (j * h) / 2 + Math.random() * h * 0.6 - 20;
        g.beginPath();
        g.moveTo((i * w) / 2 - 10, y + 40);
        g.bezierCurveTo((i * w) / 2 + 80, y - 20, (i * w) / 2 + 150, y + 60, (i * w) / 2 + 270, y - 30);
        g.stroke();
      }
      g.restore();
      g.strokeStyle = '#8d8a84';
      g.lineWidth = 2.5;
      g.strokeRect((i * w) / 2, (j * h) / 2, w / 2, h / 2);
    });
  }, { repeat: [1, 1] });
}

function makePipeWords() {
  return canvasTexture(512, 40, (g, w, h) => {
    g.fillStyle = '#cf2a2c';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffffff';
    g.font = '700 27px Georgia, serif';
    g.textBaseline = 'middle';
    g.fillText('Fire hydrant line', 170, h / 2 + 1);
    g.fillRect(40, h / 2 - 3, 62, 6);
    g.beginPath();
    g.moveTo(22, h / 2);
    g.lineTo(46, h / 2 - 12);
    g.lineTo(46, h / 2 + 12);
    g.fill();
  });
}

/* Granite of the idol's base: cut faces have upright flecks, the slab is polished. */
function makeGranite(colour, cut) {
  return canvasTexture(1024, cut ? 512 : 1024, (g, w, h) => {
    g.fillStyle = colour;
    g.fillRect(0, 0, w, h);
    speckle(g, w, h, 9000, ['rgba(20,12,10,0.5)', 'rgba(120,96,84,0.34)', 'rgba(170,146,128,0.26)'], [1, 3.2]);
    if (cut) {
      for (let i = 0; i < 5200; i += 1) {
        g.fillStyle = ['rgba(14,8,7,0.5)', 'rgba(140,112,94,0.3)', 'rgba(196,172,148,0.24)'][i % 3];
        g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 5 + Math.random() * 20);
      }
    }
  });
}

export function buildLobby({ std, track, addMesh, addBoxes, half, polish, statues }) {
  const solid = [];
  const stone = [];
  const thin = []; // things that need no shadow
  const p = collector();
  const idol = collector(); // the block of the statue, in finer light
  const idolMat = painted(std({ vertexColors: true, side: THREE.DoubleSide }), 1.15, { gold: 95 });
  const RED = '#c8262a';
  const floor = [];

  // --- Floor -----------------------------------------------------------------------------------
  {
    const tiles = bounce(std({ map: track(makeTiles()) }), 1.05);
    polish?.(tiles);
    const lay = (w, d, x, z) => {
      const geo = new THREE.BoxGeometry(w, FLOOR_Y, d);
      const [at, uv] = [geo.attributes.position, geo.attributes.uv];
      for (let i = 0; i < uv.count; i += 1) uv.setXY(i, (at.getX(i) + x) / 3.36, (at.getZ(i) + z) / 3.36);
      floor.push(addMesh(geo, tiles, [x, FLOOR_Y / 2, z]));
    };
    lay(half * 2, 13 - MOUTH, 0, (13 + MOUTH) / 2);
    lay(RIGHT - LEFT, MOUTH - GARDEN, 0, (MOUTH + GARDEN) / 2);
    // Two steps running on past the opening: green marble on cream risers
    [[13.35, 0.44, 1.0, 1.2], [14.3, 0.2, 1.0, 1.6]].forEach(([z, y, d, more]) => {
      solid.push([0.9, y / 2, z, half * 2 + more * 2, y, d, '#cbbfa6']);
      solid.push([0.9, y + 0.04, z + 0.03, half * 2 + more * 2 + 0.08, 0.08, d + 0.08, '#5f716b']);
    });
    // Brown border along the corridor
    [MOUTH - 0.3, GARDEN + 0.75].forEach((z) => [-1, 1].forEach((k) => thin.push([k * 6.4, FLOOR_Y + 0.012, z, 7, 0.02, 0.28, '#8b6a4a'])));
  }

  // --- Marble sides, in wide and narrow panels between brass strips ---------------------------------
  const cuts = [13, 12.2, 9.0, 8.2, 5.0, 4.2, 1.0, 0.2, -3.0, -3.8, -7.0, -7.8, MOUTH];
  [-1, 1].forEach((k) => {
    for (let i = 0; i < cuts.length - 1; i += 1) {
      const [a, b] = [cuts[i], cuts[i + 1]];
      stone.push([k * (half - 0.06), (FLOOR_Y + TOP) / 2, (a + b) / 2, 0.12, TOP - FLOOR_Y, a - b]);
      if (i) thin.push([k * (half - 0.125), (FLOOR_Y + TOP) / 2, a, 0.02, TOP - FLOOR_Y, 0.055, '#c7a457']);
    }
    // Wires hanging where the lamps will go
    [7, 3.2, -1.6].forEach((z) => p.ring(0.13, 0.012, k * (half - 0.16), 4.9, z, '#b9b7b0', { rot: [0, Math.PI / 2, 0], scale: [1, 1.6, 1], seg: 14, tube: 4 }));
  });

  // --- Corridor across the back -----------------------------------------------------------------------
  const wall = (x0, x1, z, y0 = FLOOR_Y, y1 = TOP) => {
    const w = x1 - x0;
    const cx = (x0 + x1) / 2;
    if (y0 < 2) solid.push([cx, (y0 + 2) / 2, z, w, 2 - y0, 0.24, TAUPE]);
    if (y1 > 2) solid.push([cx, (Math.max(2, y0) + y1) / 2, z, w, y1 - Math.max(2, y0), 0.22, CREAM]);
  };
  const inside = GARDEN + 0.42;
  wall(LEFT, -half, MOUTH - 0.1);
  wall(half, RIGHT, MOUTH - 0.1);
  // Round the doorway and the two openings that look out on the lawns
  [[-half - 1.4, -DOOR.half], [DOOR.half, half + 1.4], [LEFT, -9.4], [9.4, RIGHT]].forEach(([a, b]) => wall(a, b, inside));
  [-1, 1].forEach((k) => {
    const [a, b] = k < 0 ? [-9.4, -6.2] : [6.2, 9.4];
    wall(a, b, inside, FLOOR_Y, 2);
    wall(a, b, inside, 4.3, TOP);
  });
  wall(-DOOR.half, DOOR.half, inside, DOOR.top, TOP);
  [LEFT, RIGHT].forEach((x) => solid.push([x, 1.25, (MOUTH + GARDEN) / 2, 0.24, 1.5, MOUTH - GARDEN, TAUPE], [x, 4, (MOUTH + GARDEN) / 2, 0.22, 4, MOUTH - GARDEN, CREAM]));
  // Stairs going up on one side, a door with its sign on the other
  for (let i = 0; i < 9; i += 1) solid.push([LEFT + 2.9 - i * 0.36, FLOOR_Y + 0.12 + i * 0.24, MOUTH - 1.25, 0.38, 0.24 + i * 0.02, 2, i % 2 ? '#c9beaa' : '#d3c8b4']);
  p.bar([LEFT + 3, 1.9, MOUTH - 2.3], [LEFT + 0.2, 3.9, MOUTH - 2.3], 0.05, '#9aa0a4', { seg: 8 });
  solid.push([-6.0, 1.75, MOUTH - 0.45, 1.0, 1.5, 0.5, '#a9adb0'], [-6.0, 0.75, MOUTH - 0.45, 0.9, 0.5, 0.45, '#6d7174']); // switch cabinet
  thin.push([RIGHT - 0.14, 2.1, -11.6, 0.06, 3.2, 1.5, '#7a5538'], [RIGHT - 0.18, 2.1, -11.6, 0.04, 2.9, 1.24, '#8d6444'], [RIGHT - 0.16, 4.05, -11.6, 0.05, 0.36, 1.3, '#f4f4f0']);
  // Notice board leaning beside the doorway
  p.box(1.9, 1.75, 0.08, -3.55, 1.42, inside + 0.36, '#c3c7c9', { rot: [-0.14, 0, 0] });
  p.box(1.76, 1.6, 0.02, -3.55, 1.43, inside + 0.41, '#8f8f89', { rot: [-0.14, 0, 0] });
  [[-3.9, 1.8, 0.34, 0.46], [-3.45, 1.84, 0.34, 0.46], [-3.05, 1.76, 0.3, 0.42]].forEach(([x, y, w, h]) => p.box(w, h, 0.01, x, y, inside + 0.37, '#f7f5ee', { rot: [-0.14, 0, 0] }));

  // --- Ceiling: round lamps, and the opening with its stepped border ------------------------------------
  {
    const { x, z0, z1 } = VOID;
    const slab = (a, b, c, d) => solid.push([(a + b) / 2, TOP - 0.1, (c + d) / 2, b - a, 0.2, d - c, CEILING]);
    slab(-half, half, z1, 13);
    slab(-half, half, MOUTH, z0);
    slab(LEFT, RIGHT, GARDEN + 0.5, MOUTH);
    slab(-half, -x, z0, z1);
    slab(x, half, z0, z1);
    // Three frames, each standing a little further in and higher
    [[0, 5.98, 0.34, '#efe0c4'], [0.24, 6.26, 0.34, '#f5ead3'], [0.44, 6.56, 0.36, '#e9d7b6']].forEach(([into, y, high, colour]) => {
      const [hx, a, b] = [x - into, z0 + into, z1 - into];
      [-1, 1].forEach((k) => solid.push([k * (hx - 0.12), y, (a + b) / 2, 0.26, high, b - a, colour]));
      [a + 0.12, b - 0.12].forEach((z) => solid.push([0, y, z, hx * 2, high, 0.26, colour]));
    });
    const lamp = (lx, lz) => {
      p.put(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 18), '#ffffff', lx, TOP - 0.21, lz);
      p.ring(0.18, 0.018, lx, TOP - 0.21, lz, '#c9c4b8', { rot: [Math.PI / 2, 0, 0], tube: 5 });
    };
    [[11.2, 4], [-0.6, 4], [-4.4, 3], [-7.6, 3]].forEach(([z, n]) => {
      for (let i = 0; i < n; i += 1) lamp(-3.5 + (i * 7) / (n - 1), z);
    });
    [7.2, 3.4].forEach((z) => [-1, 1].forEach((k) => lamp(k * 3.95, z)));
    [-8, 8].forEach((lx) => lamp(lx, -11.8));

    // The room above: cream walls, slatted windows on the front, daylight at the back
    const { z0: u0, z1: u1, top } = UPPER;
    const floor = 6.74;
    const high = top - floor;
    const mid = (u0 + u1) / 2;
    [-1, 1].forEach((k) => solid.push([k * (half - 0.05), floor + high / 2, mid, 0.1, high, u1 - u0, CREAM]));
    solid.push([0, floor + high / 2, u1 - 0.05, half * 2, high, 0.1, CREAM], [0, floor + high / 2, u0 + 0.05, half * 2, high, 0.1, CREAM], [0, top - 0.05, mid, half * 2, 0.1, u1 - u0, CEILING]);
    [-1, 1].forEach((k) => {
      solid.push([k * 1.75, floor + 1.95, u1 - 0.13, 2.3, 2.2, 0.06, '#ffffff']);
      for (let i = 0; i < 13; i += 1) thin.push([k * 1.75 - 1.02 + i * 0.17, floor + 1.95, u1 - 0.19, 0.045, 2.1, 0.05, '#c9ccca']);
    });
    solid.push([0, floor + 1.9, u0 + 0.13, 4.6, 2.5, 0.06, '#ffffff']);
    [-2.3, -0.75, 0.75, 2.3].forEach((px) => thin.push([px, floor + 1.9, u0 + 0.18, 0.09, 2.5, 0.06, '#8a8f92']));
    // Glass rail round the opening, with a pierced metal panel in the middle of either end
    const [rx, ra, rb] = [x - 0.4, z0 + 0.4, z1 - 0.4];
    const glass = std({ color: '#cfe0e2', transparent: true, opacity: 0.26, depthWrite: false });
    const panes = [];
    [-1, 1].forEach((k) => {
      panes.push([k * rx, floor + 0.72, (ra + rb) / 2, 0.04, 1.2, rb - ra - 0.2]);
      p.bar([k * rx, floor + 1.4, ra], [k * rx, floor + 1.4, rb], 0.055, '#4b4038', { seg: 9 });
      for (let i = 0; i <= 4; i += 1) p.bar([k * rx, floor, ra + ((rb - ra) * i) / 4], [k * rx, floor + 1.4, ra + ((rb - ra) * i) / 4], 0.03, '#8f9498', { seg: 7 });
    });
    [ra, rb].forEach((z) => {
      [-1, 1].forEach((k) => {
        panes.push([k * (rx / 2 + 0.26), floor + 0.72, z, rx - 0.55, 1.2, 0.04]);
        p.bar([k * 0.5, floor, z], [k * 0.5, floor + 1.44, z], 0.04, '#7b4a36', { seg: 4 });
      });
      p.bar([-rx, floor + 1.4, z], [rx, floor + 1.4, z], 0.055, '#4b4038', { seg: 9 });
      [0.36, 1.04].forEach((up) => {
        p.ring(0.17, 0.022, 0, floor + up, z, '#7b4a36', { seg: 18, tube: 5 });
        [-1, 1].forEach((k) => p.bar([-0.46, floor + up - k * 0.32, z], [0.46, floor + up + k * 0.32, z], 0.018, '#7b4a36'));
        p.bar([-0.5, floor + up + 0.33, z], [0.5, floor + up + 0.33, z], 0.026, '#7b4a36');
      });
      p.bar([-0.5, floor + 0.03, z], [0.5, floor + 0.03, z], 0.026, '#7b4a36');
    });
    addBoxes(panes, glass, { cast: false });
  }

  // --- The statue on her granite block ---------------------------------------------------------------------
  {
    const z = -0.9;
    const granite = (paint, grey) => painted(std({ map: track(paint) }), 1.15, { shine: grey });
    addMesh(new THREE.BoxGeometry(2.0, 0.76, 1.45), granite(makeGranite('#46342d', true), 0.4), [0, 0.88, z]);
    addMesh(new THREE.BoxGeometry(2.14, 0.07, 1.6), granite(makeGranite('#67524a', false), 0.75), [0, 1.34, z]);
    idol.box(2.08, 0.1, 1.53, 0, 1.26, z, '#6d2420');
    for (let i = 0; i < 26; i += 1) [-1, 1].forEach((k) => idol.box(0.045, 0.05, 0.015, -0.98 + i * 0.0784, 1.26, z + k * 0.77, '#d7a63f'));
    for (let i = 0; i < 19; i += 1) [-1, 1].forEach((k) => idol.box(0.015, 0.05, 0.045, k * 1.045, 1.26, z - 0.7 + i * 0.0778, '#d7a63f'));
    [[0, 0.73, 0], [0, -0.73, 0], [1.005, 0, 1], [-1.005, 0, 1]].forEach(([x, dz, side]) => {
      const rot = [0, side ? Math.PI / 2 : 0, 0];
      idol.ring(0.13, 0.014, x, 0.88, z + dz, '#b48a3a', { rot, tube: 5 });
      for (let i = 0; i < 8; i += 1) {
        const a = (i * Math.PI) / 4;
        const [c, s] = [Math.cos(a) * 0.075, Math.sin(a) * 0.075];
        idol.ball(side ? 0.008 : 0.034, 0.034, side ? 0.034 : 0.008, x + (side ? 0 : c), 0.88 + s, z + dz + (side ? c : 0), '#b48a3a', { seg: 8, rings: 5 });
      }
    });
    statues.stand('saraswati', new THREE.Matrix4().makeScale(1.32, 1.32, 1.32).setPosition(0.06, 1.37, z - 0.1), addMesh, idolMat);
    // A small steel lantern; the flowers at her feet come with the deepam
    idol.box(0.14, 0.2, 0.14, -0.72, 1.47, z + 0.6, '#8b9094');
    idol.lathe([[0.1, 0], [0.02, 0.09]], -0.72, 1.57, z + 0.6, '#6f7478', { seg: 8 });
  }

  // --- Fire main: up the wall outside, along the hall and round into the corridor ----------------------------
  {
    const r = 0.13;
    const wx = -half + 0.3;
    const y = 5.45;
    const curve = new THREE.CatmullRomCurve3([[-6.6, 1.2, 13.35], [-6.6, 3, 13.35], [-6.6, 4.9, 13.35], [-6.5, 5.3, 13.35], [-6.15, y, 13.35], [-5.2, y, 13.35], [-4.7, y, 13.3], [wx, y, 13.0], [wx, y, 11], [wx, y, 2], [wx, y, -7.6], [wx, y, -8.9], [wx - 0.12, y, -9.3], [wx - 0.6, y, -9.42], [-8, y, -9.42]].map((v) => new THREE.Vector3(...v)), false, 'centripetal');
    p.put(new THREE.TubeGeometry(curve, 130, r, 12), RED, 0, 0, 0);
    for (let z = 11.4; z > -8.5; z -= 3.3) {
      p.ring(r + 0.02, 0.02, wx, y, z, '#8c9094', { seg: 14, tube: 5 });
      p.bar([wx, y + r, z], [wx, TOP - 0.18, z], 0.018, '#8c9094', { seg: 6 });
    }
    [[-6.6, 1.5], [-6.6, 4.7]].forEach(([x, py]) => p.put(new THREE.CylinderGeometry(r + 0.07, r + 0.07, 0.09, 16), '#a81e22', x, py, 13.35));
    // Valve heads and their black wheel
    p.bar([-7.15, 1.2, 13.4], [-6.0, 1.2, 13.4], 0.12, RED, { seg: 12 });
    [-7.15, -6.02].forEach((x) => {
      p.ball(0.19, 0.19, 0.19, x, 1.2, 13.45, '#b32226', { seg: 12, rings: 9 });
      p.bar([x, 1.2, 13.5], [x, 1.1, 13.85], 0.1, RED, { seg: 12 });
      p.put(new THREE.CylinderGeometry(0.13, 0.13, 0.07, 14), '#7c1619', x, 1.09, 13.88, { rot: [Math.PI / 2 - 0.28, 0, 0] });
    });
    p.ring(0.2, 0.03, -5.7, 1.25, 13.45, '#1b1b1d', { rot: [0, Math.PI / 2 - 0.4, 0], tube: 6 });
    p.bar([-6.0, 1.2, 13.45], [-5.7, 1.25, 13.45], 0.035, '#2a2a2c', { seg: 8 });
    const words = std({ map: track(makePipeWords()) });
    addMesh(new THREE.PlaneGeometry(3.3, 0.2).rotateY(Math.PI / 2), words, [wx + r + 0.012, y, 3.2]);
  }

  // --- On the footpath and beside the steps ---------------------------------------------------------------------
  {
    [-9.7, -11.5].forEach((x) => p.lathe([[0.34, 0], [0.5, 0.75], [0.58, 0.78], [0.56, 0.9], [0.46, 0.9], [0.4, 0.7]], x, 0.3, 13.0 - (x < -10 ? 0.2 : 0), '#b0583a', { seg: 20 }));
    // Green bin with a hooded lid
    const [bx, bz] = [-8.05, 14.3];
    p.put(new THREE.CylinderGeometry(0.6, 0.5, 1.1, 4).rotateY(Math.PI / 4), '#1d4a3c', bx, 0.87, bz);
    p.box(0.94, 0.09, 0.94, bx, 1.44, bz, '#173b31');
    p.put(new THREE.CylinderGeometry(0.44, 0.44, 0.86, 18, 1, false, 0, Math.PI), '#20352f', bx, 1.48, bz, { rot: [0, 0, Math.PI / 2] });
    p.box(0.7, 0.2, 0.03, bx, 1.62, bz + 0.43, '#0f1a17');
    // Red bucket, and the little fire box
    p.lathe([[0.01, 0.02], [0.24, 0.02], [0.31, 0.56], [0.34, 0.57], [0.33, 0.6], [0.29, 0.58], [0.22, 0.08]], -7.25, 0.3, 14.7, '#d3262c', { seg: 20 });
    p.box(0.75, 0.62, 0.28, -8.9, 1.55, 12.55, '#c0242a');
    // Offcuts of marble, a water can and sacks left by the masons on the other side
    [[6.0, 0.5, '#e8e4da'], [6.35, 0.62, '#d9d5ca'], [6.7, 0.42, '#efece4']].forEach(([x, h, c], i) => p.box(0.07, h * 2.1, 0.95, x + i * 0.05, h + 0.1, 13.7, c, { rot: [0, 0, 0.26] }));
    p.put(new THREE.CylinderGeometry(0.23, 0.23, 0.62, 16), '#e9edf0', 7.35, 0.42, 14.2);
    p.put(new THREE.CylinderGeometry(0.09, 0.2, 0.12, 14), '#dfe5ea', 7.35, 0.79, 14.2);
    [[7.9, 0.24, 13.8, 0.2], [8.55, 0.22, 14.15, -0.5], [8.2, 0.5, 13.95, 0.9]].forEach(([x, y, z, turn]) => p.ball(0.46, 0.17, 0.3, x, y, z, '#ece9e1', { rot: [0, turn, 0], seg: 12, rings: 8 }));
    // Cameras under the corners of the canopy
    [-1, 1].forEach((k) => {
      p.box(0.14, 0.2, 0.14, k * 5.7, 5.95, 13.5, '#d9d9d6');
      p.bar([k * 5.7, 5.82, 13.45], [k * 5.5, 5.7, 13.95], 0.1, '#eceae6', { seg: 10 });
      p.put(new THREE.CylinderGeometry(0.085, 0.085, 0.02, 12), '#17181a', k * 5.495, 5.695, 13.97, { rot: [Math.PI / 2 - 0.25, 0, 0] });
    });
  }

  addBoxes(solid, bounce(std({}), 1.75));
  addBoxes(stone, bounce(std({ map: track(makeMarble()) }), 1.65));
  addBoxes(thin, bounce(std({}), 1.2), { cast: false });
  addMesh(p.merge(), bounce(std({ vertexColors: true, side: THREE.DoubleSide }), 0.95));
  addMesh(idol.merge(), idolMat);
  return { floor };
}
