import * as THREE from 'three';
import { rand, canvasTexture, speckle, bounce } from '../kit/campusKit.js';
import { buildLobby, VOID, UPPER } from './lobby.js';

/*
 * The two fronts seen from the entry road, in relief and rebuilt from the
 * photographs: the blue and white face of the admin block, and the tan hospital
 * building behind the shops. Sizes are scene units (1.4 to the metre).
 */

const BLUE = '#6a98d2';
const DEEPBLUE = '#4668ae'; // the canopy is painted a stronger blue
const WHITE = '#fffdf8';
const GROOVE = '#16294a';
const SLAT = '#c9cdcf';
const MAROON = '#5e2325';
const FLOOR = 5.4;

/* Yellow welcome board: the lotus, the greeting and flowers in the corners. */
function makeWelcome(logo) {
  return canvasTexture(512, 512, (g, w, h) => {
    const v = g.createLinearGradient(0, 0, w, h);
    v.addColorStop(0, '#f6ecae');
    v.addColorStop(0.45, '#fbf7dc');
    v.addColorStop(1, '#ecc93f');
    g.fillStyle = v;
    g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(240, 206, 66, 0.55)';
    g.beginPath();
    g.moveTo(0, h);
    g.bezierCurveTo(w * 0.35, h * 0.9, w * 0.8, h * 0.8, w, h * 0.42);
    g.lineTo(w, h);
    g.fill();
    const s = 150 / logo.height;
    g.drawImage(logo, (w - logo.width * s) / 2, 26, logo.width * s, 150);
    g.fillStyle = '#7a2447';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = 'italic 700 82px "Segoe Script", Georgia, serif';
    g.fillText('Hearty', w / 2, 256, w - 60);
    g.fillText('Welcome', w / 2, 352, w - 60);
    [56, w - 56].forEach((x) => {
      for (let i = 0; i < 26; i += 1) {
        g.fillStyle = ['#c3202c', '#e2502e', '#4d8a35', '#f0b02c'][i % 4];
        g.beginPath();
        g.ellipse(x + rand(-34, 34), h - 48 + rand(-34, 36), rand(7, 15), rand(5, 10), rand(0, 3), 0, Math.PI * 2);
        g.fill();
      }
    });
    creases(g, w, h);
  });
}

/* Cloth printed boards sag a little on their frames. */
function creases(g, w, h) {
  for (let i = 0; i < 9; i += 1) {
    const x = rand(0, w);
    const c = g.createLinearGradient(x - 26, 0, x + 26, 0);
    c.addColorStop(0, 'rgba(90, 70, 20, 0)');
    c.addColorStop(0.5, `rgba(90, 70, 20, ${rand(0.03, 0.09)})`);
    c.addColorStop(1, 'rgba(255, 255, 255, 0)');
    g.fillStyle = c;
    g.fillRect(x - 26, 0, 52, h);
  }
}

/* Graduation Day board, with caps in the air where the photographs would be. */
function makeGraduation(logo) {
  return canvasTexture(512, 512, (g, w, h) => {
    const v = g.createLinearGradient(0, 0, 0, h);
    v.addColorStop(0, '#cfe4f8');
    v.addColorStop(0.45, '#ffffff');
    v.addColorStop(0.66, '#bcd8f2');
    v.addColorStop(0.67, '#17397c');
    v.addColorStop(1, '#0f2656');
    g.fillStyle = v;
    g.fillRect(0, 0, w, h);
    const s = 66 / logo.height;
    g.drawImage(logo, 18, 12, logo.width * s, 66);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#17397c';
    g.font = '700 25px Arial, sans-serif';
    g.fillText('Anil Neerukonda Institute of', w / 2 + 34, 32, w - 130);
    g.fillText('Technology & Sciences', w / 2 + 34, 62, w - 130);
    const cap = (x, y, k, turn, colour) => {
      g.save();
      g.translate(x, y);
      g.rotate(turn);
      g.scale(k, k);
      g.fillStyle = colour;
      g.beginPath();
      g.moveTo(-22, 2);
      g.lineTo(-20, 20);
      g.quadraticCurveTo(0, 32, 20, 20);
      g.lineTo(22, 2);
      g.fill();
      g.beginPath();
      g.moveTo(0, -20);
      g.lineTo(46, 0);
      g.lineTo(0, 20);
      g.lineTo(-46, 0);
      g.fill();
      g.strokeStyle = '#e0a92f';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(34, 7);
      g.lineTo(36, 30);
      g.stroke();
      g.restore();
    };
    cap(w / 2, 122, 1.3, 0, '#1b2438');
    g.fillStyle = '#8a1f35';
    g.font = 'italic 700 58px "Segoe Script", Georgia, serif';
    g.fillText('Graduation Day', w / 2, 208, w - 110);
    g.fillStyle = '#dba32b';
    g.fillRect(w / 2 - 120, 250, 240, 38);
    g.fillStyle = '#3b2606';
    g.font = '700 24px Arial, sans-serif';
    g.fillText('CLASS OF 2026', w / 2, 270);
    // Laurel either side
    [-1, 1].forEach((k) => {
      for (let i = 0; i < 9; i += 1) {
        const a = -0.9 + i * 0.24;
        g.save();
        g.translate(w / 2 + k * (182 + Math.cos(a) * 34), 210 - Math.sin(a) * 74);
        g.rotate(k * (a + 0.9));
        g.fillStyle = '#d5a53a';
        g.beginPath();
        g.ellipse(0, 0, 6, 14, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
    });
    for (let i = 0; i < 9; i += 1) cap(44 + i * 53, 396 + ((i * 37) % 70), 0.5 + (i % 3) * 0.12, (i % 5) * 0.3 - 0.6, i % 2 ? '#d9e4f5' : '#8f1d3a');
    for (let i = 0; i < 80; i += 1) {
      g.fillStyle = ['#e0a92f', '#ffffff', '#6fa4e0'][i % 3];
      g.fillRect(rand(0, w), rand(h * 0.69, h), 4, 4);
    }
    creases(g, w, h);
  });
}

/* Directory by the entrance: ruled lines of small print, no names. */
function makeDirectory() {
  return canvasTexture(128, 192, (g, w, h) => {
    g.fillStyle = '#e9f1f8';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#2a63a8';
    g.lineWidth = 5;
    g.strokeRect(3, 3, w - 6, h - 6);
    g.fillStyle = '#a8322c';
    g.font = '700 17px Arial, sans-serif';
    g.textAlign = 'center';
    g.fillText('ADMIN BLOCK', w / 2, 25, w - 18);
    g.fillStyle = '#2a63a8';
    for (let i = 0; i < 13; i += 1) g.fillRect(14, 38 + i * 11, 42 + ((i * 29) % 52), 4.5);
  });
}

/* Plain tan wall with white framed windows, brown shades, stains and pipes. */
function makeHospitalWall(long, high, floors, lights) {
  const ppm = 12;
  return canvasTexture(Math.round(long * ppm), Math.round(high * ppm), (g, w, h) => {
    g.fillStyle = lights ? '#000000' : '#cfa489';
    g.fillRect(0, 0, w, h);
    // A cream stretch between pilasters, third from the gate end
    const cream = [20 * ppm, 50 * ppm];
    if (!lights) {
      g.fillStyle = '#efd9c6';
      g.fillRect(cream[0], 0, cream[1] - cream[0], h);
      speckle(g, w, h, 5200, ['rgba(80,50,36,0.05)', 'rgba(255,236,220,0.07)'], [2, 8]);
      for (let i = 0; i < 90; i += 1) {
        const x = rand(0, w);
        const l = rand(0.1, 0.6) * h;
        const s = g.createLinearGradient(0, 0, 0, l);
        s.addColorStop(0, `rgba(92,58,40,${rand(0.06, 0.2)})`);
        s.addColorStop(1, 'rgba(92,58,40,0)');
        g.fillStyle = s;
        g.fillRect(x, 0, rand(2, 9), l);
      }
    }
    const fh = (high - 1.6) / floors;
    const pitch = 6;
    for (let f = 0; f < floors; f += 1) {
      const y = (1.6 + f * fh + 1.0) * ppm;
      for (let i = 0; i < Math.floor(long / pitch); i += 1) {
        const x = (i * pitch + pitch / 2 - 1.05) * ppm;
        const [ww, wh] = [2.1 * ppm, 1.75 * ppm];
        const dice = Math.abs(Math.sin(i * 12.9 + f * 78.2) * 43758.5) % 1;
        if (lights) {
          if (dice > 0.55) {
            g.fillStyle = `rgba(255,186,112,${0.35 + dice * 0.4})`;
            g.fillRect(x, y, ww, wh);
          }
          continue;
        }
        g.fillStyle = '#f0ece4';
        g.fillRect(x - 3.4, y - 3.4, ww + 6.8, wh + 6.8);
        const v = g.createLinearGradient(x, y, x + ww, y + wh);
        v.addColorStop(0, '#63727e');
        v.addColorStop(1, '#27323b');
        g.fillStyle = v;
        g.fillRect(x, y, ww, wh);
        g.fillStyle = dice > 0.5 ? 'rgba(96,140,168,0.75)' : 'rgba(196,186,166,0.6)';
        g.fillRect(x + (dice > 0.7 ? ww * 0.5 : 0), y, ww * 0.5, wh);
        g.fillStyle = '#e8e4dc';
        g.fillRect(x + ww / 2 - 1, y, 2, wh);
      }
    }
  });
}

/* Grey stone tiles, 45 cm, ribbed corner to corner; four make a diamond. */
function makeRibbedTiles() {
  return canvasTexture(
    512,
    512,
    (g, w, h) => {
      const n = 4;
      const s = w / n;
      for (let i = 0; i < n; i += 1) {
        for (let j = 0; j < n; j += 1) {
          const l = rand(146, 176);
          g.save();
          g.beginPath();
          g.rect(i * s, j * s, s, s);
          g.clip();
          g.fillStyle = `rgb(${l}, ${l * 0.985}, ${l * 0.95})`;
          g.fillRect(i * s, j * s, s, s);
          g.translate((i + 0.5) * s, (j + 0.5) * s);
          g.rotate((i + j) % 2 ? Math.PI / 4 : -Math.PI / 4);
          for (let k = -8; k <= 8; k += 1) {
            g.fillStyle = 'rgba(66, 64, 60, 0.42)';
            g.fillRect(-s, k * 13, s * 2, 3.4);
            g.fillStyle = 'rgba(240, 238, 230, 0.3)';
            g.fillRect(-s, k * 13 + 3.4, s * 2, 2);
          }
          g.restore();
          g.strokeStyle = 'rgba(70, 66, 60, 0.6)';
          g.lineWidth = 2.5;
          g.strokeRect(i * s, j * s, s, s);
        }
      }
      speckle(g, w, h, 1500, ['rgba(60,54,46,0.14)', 'rgba(255,250,240,0.14)'], [1, 5]);
    },
    { repeat: [1, 1] }
  );
}

export const TOWER_TOP = 25.3;

export function buildAdminFront({ std, track, addBox, addBoxes, addMesh, lit, logo, mobile, plaster, roofMat, sideMat, polish, statues }) {
  const EDGE = 58; // half the length of the whole front
  const TOWER = 12.5; // half the width of the tower
  const HIGH = 22;
  const LOW = 19.6; // the white part beside the tower
  const BESIDE = 14.8; // and its length
  const DEEP = 18;
  const WALL = 9;
  const FACE = 10.3; // the blue bays stand this far out
  const white = std({ color: WHITE, map: plaster });
  const list = { blue: [], white: [], red: [], dark: [], slat: [], glass: [], warm: [], clean: [], indoor: [] };

  // From the outer corner towards the tower: [kind, width, height, louvre strips]
  const PARTS = [['b', 6.6, 18, 1], ['w', 2.6], ['b', 10.5, 19.4, 2], ['w', 2.6], ['b', 6.2, 18, 1], ['r', 2.2], ['p', BESIDE, LOW, 3]];

  const louvre = (cx, z, y0, y1, w, back = MAROON) => {
    list.dark.push([cx, (y0 + y1) / 2, z + 0.03, w, y1 - y0, 0.06, back]);
    // Floor bands and window heads show through the slats
    for (let y = FLOOR; y < y1 - 1; y += FLOOR) if (y > y0 + 1) list.dark.push([cx, y - 0.1, z + 0.08, w, 1.1, 0.06, '#b9bab4'], [cx, y + 1.5, z + 0.07, w, 0.9, 0.06, y + 2.4 < y1 ? '#241517' : back]);
    if (back !== MAROON && cx > 13) list.dark.push([cx, y0 + 1.4, z + 0.075, w, 1.7, 0.06, '#74302c'], [cx, y0 + 6.6, z + 0.09, w, 0.9, 0.06, '#74302c']);
    const n = Math.round(w / (mobile ? 0.34 : 0.235));
    for (let i = 0; i <= n; i += 1) list.slat.push([cx - w / 2 + (i / n) * w, (y0 + y1) / 2, z + 0.24, 0.105, y1 - y0, 0.16, SLAT]);
    [y0 + 0.1, y1 - 0.1, y1 - 2.9].forEach((y) => list.slat.push([cx, y, z + 0.17, w + 0.1, 0.1, 0.1, SLAT]));
  };
  // Two sliding panes in a white frame; some have curtains, some a light on
  const win = (cx, y, z, w, h) => {
    list.white.push([cx, y, z + 0.05, w + 0.24, h + 0.24, 0.1, '#ffffff']);
    [-1, 1].forEach((k) => {
      const on = Math.random() < 0.4;
      (on ? list.warm : list.glass).push([cx + k * (w / 4), y, z + 0.09, w / 2 - 0.1, h - 0.06, 0.06, on ? '#a08259' : Math.random() < 0.4 ? '#7d6248' : '#48515a']);
    });
  };
  const rim = (cx, w, y, z0, z1) =>
    list.white.push([cx, y, z1 - 0.2, w, 1.5, 0.4], [cx, y, z0 + 0.2, w, 1.5, 0.4], [cx - w / 2 + 0.2, y, (z0 + z1) / 2, 0.4, 1.5, z1 - z0], [cx + w / 2 - 0.2, y, (z0 + z1) / 2, 0.4, 1.5, z1 - z0]);
  // Joints in the white panels, and the little square openings near the corners
  const joints = (cx, w, z, y0, y1) => {
    for (let y = 2.0; y < y1; y += 1.9) if (y > y0) list.dark.push([cx, y, z + 0.02, w, 0.05, 0.05, '#aaa89f']);
  };
  const hole = (x, y, z, size = 0.5) => list.dark.push([x, y, z + 0.02, size + 0.1, size + 0.1, 0.05, '#8f8c84'], [x, y, z + 0.035, size, size, 0.05, '#e4edf2']);

  [-1, 1].forEach((side) => {
    const at = (x) => (side < 0 ? x : -x);
    // The bodies: a tall outer part and the lower part beside the tower
    const outer = EDGE - TOWER - BESIDE;
    const blind = side < 0 ? [white, sideMat(DEEP), roofMat, white, white, sideMat(outer)] : [sideMat(DEEP), white, roofMat, white, white, sideMat(outer)];
    addBox(outer, HIGH - 1, DEEP, at(-EDGE + outer / 2), (HIGH - 1) / 2, 0, blind);
    addBox(BESIDE, LOW - 1, DEEP + 1, at(-TOWER - BESIDE / 2), (LOW - 1) / 2, 0.5, [white, white, roofMat, white, white, sideMat(BESIDE)]);
    rim(at(-EDGE + outer / 2), outer, HIGH - 0.75, -DEEP / 2, WALL);
    rim(at(-TOWER - BESIDE / 2), BESIDE, LOW - 0.75, -DEEP / 2, WALL + 1);
    [HIGH - 1.5, HIGH - 0.6].forEach((y) => list.dark.push([at(-EDGE + outer / 2), y, WALL + 0.02, outer, 0.05, 0.04, '#8b8a84']));
    hole(at(-EDGE + outer - 1), HIGH - 1.1, WALL);
    hole(at(-TOWER - 1.2), LOW - 0.9, WALL + 1);
    hole(at(-TOWER - BESIDE + 1), LOW - 0.9, WALL + 1);

    let x = -EDGE;
    PARTS.forEach(([kind, w, high, strips]) => {
      const cx = at(x + w / 2);
      if (kind === 'b') {
        list.blue.push([cx, high / 2, (WALL + FACE) / 2 - 0.5, w, high, FACE - WALL + 1, BLUE]);
        // Grooves run round the bay at the slabs and between them
        for (let y = 1.6; y < high - 0.6; y += FLOOR) [0, 1.35, 3.4].forEach((d) => y + d < high - 0.7 && list.dark.push([cx, y + d, (WALL + FACE) / 2 + 0.01, w + 0.03, 0.09, FACE - WALL + 0.03, GROOVE]));
        for (let i = 0; i < strips; i += 1) louvre(cx + (strips > 1 ? (i - 0.5) * w * 0.42 : 0), FACE, 0.5, high - 1.5, 2.45);
      } else if (kind === 'w') {
        for (let f = 0; f < 3; f += 1) {
          const y = f * FLOOR;
          win(cx, y + 3.0, WALL, 2.1, 1.95);
          list.white.push([cx, y + 4.45, WALL + 0.6, w, 0.32, 1.2]);
          if (f) list.white.push([cx, y + 0.1, WALL + 0.45, w, 1.15, 0.9]);
          list.dark.push([cx, y + 4.95, WALL + 0.03, w, 0.6, 0.05, '#a99f82']);
        }
      } else if (kind === 'r') {
        list.red.push([cx, 9.4, WALL + 0.1, w, 18.8, 0.3, '#b5574d']);
        for (let f = 0; f < 3; f += 1) win(cx - side * 0.25, f * FLOOR + 3.0, WALL + 0.26, 1.2, 3.0);
        [0.35, 0.72].forEach((d) => list.white.push([cx - side * (w / 2 - d + 0.05), 9.2, WALL + 0.62, 0.22, 17.6, 0.22, '#d9d6d0']));
        if (side > 0) list.white.push([cx + 0.3, 6.2, WALL + 0.75, 1.15, 0.85, 0.8, '#e6e4de']);
      } else {
        joints(cx, w, WALL + 1, 1, LOW - 0.6);
        [-4.6, -0.2, 4.2].forEach((d) => louvre(cx - side * d, WALL + 1, 1.0, LOW - 2.3, 2.5, '#6d7072'));
      }
      x += w;
    });
  });

  // --- Tower: a frame of white piers with everything set back inside it ------------------
  const TALL = TOWER_TOP;
  const Z = 13;
  const BACK = 12.1; // the set-back face
  const PASS = 4.8; // half the width of the open lobby running right through
  const CEIL = 6.0;
  const INSIDE = 9.8; // top of the canopy
  const HEAD = 21.8; // top of the tall openings
  const depth = BACK + 9;
  const mid = (BACK - 9) / 2;
  [-1, 1].forEach((k) => addBox(TOWER - PASS, TALL - 1, depth, k * (TOWER + PASS) / 2, (TALL - 1) / 2, mid, [white, white, roofMat, white, white, white]));
  // Over the lobby, with a room left out where the hall is open to the floor above
  {
    const over = (y0, y1, z0, z1) => addBox(PASS * 2, y1 - y0, z1 - z0, 0, (y0 + y1) / 2, (z0 + z1) / 2, [white, white, roofMat, white, white, white]);
    over(UPPER.top, TALL - 1, -9, BACK);
    over(CEIL, UPPER.top, -9, UPPER.z0);
    over(CEIL, UPPER.top, UPPER.z1, BACK);
    // Its floor, round the opening
    const slab = (x0, x1, z0, z1) => list.indoor.push([(x0 + x1) / 2, 6.37, (z0 + z1) / 2, x1 - x0, 0.72, z1 - z0, '#e9dcc4']);
    slab(-PASS, -VOID.x, UPPER.z0, UPPER.z1);
    slab(VOID.x, PASS, UPPER.z0, UPPER.z1);
    slab(-VOID.x, VOID.x, UPPER.z0, VOID.z0);
    slab(-VOID.x, VOID.x, VOID.z1, UPPER.z1);
  }
  rim(0, TOWER * 2, TALL - 0.75, -9, Z);
  const zs = (BACK + Z) / 2;
  const skin = (x0, x1, y0, y1) => list.clean.push([(x0 + x1) / 2, (y0 + y1) / 2, zs, x1 - x0, y1 - y0, Z - BACK, '#f6f3ec']);
  skin(-TOWER, TOWER, HEAD, TALL - 1.4);
  joints(0, TOWER * 2, Z, HEAD + 0.3, TALL - 0.6);
  skin(-PASS, PASS, CEIL, INSIDE);
  [-1, 1].forEach((k) => {
    const pier = (a, b, y0, y1) => {
      skin(k < 0 ? -b : a, k < 0 ? -a : b, y0, y1);
      joints((k * (a + b)) / 2, b - a, Z, y0, y1);
    };
    pier(10, TOWER, 0, HEAD);
    pier(PASS, 7.5, 0, HEAD);
    hole(k * (TOWER - 1), TALL - 1.0, Z);
    // Blue mirror glass, two panes by five
    list.dark.push([k * 8.75, HEAD / 2, BACK + 0.05, 2.5, HEAD, 0.1, '#17294a']);
    const n = 5;
    const ph = (HEAD - INSIDE - 0.7) / n;
    for (let i = 0; i < n; i += 1) [-0.6, 0.6].forEach((d) => list.glass.push([k * 8.75 + d, INSIDE + ph * (i + 0.5), BACK + 0.12, 1.14, ph - 0.07, 0.06, ['#6fa9e6', '#5f9be0', '#4f8cd6', '#4380cc', '#3a74be'][n - 1 - i]]));
    // The same glass down to the ground, dark with what it mirrors
    for (let i = 0; i < 4; i += 1) [-0.6, 0.6].forEach((d) => list.glass.push([k * 8.75 + d, 0.6 + ((INSIDE - 0.6) / 4) * (i + 0.5), BACK + 0.12, 1.14, (INSIDE - 0.6) / 4 - 0.07, 0.06, ['#24343a', '#2b3f4c', '#335273', '#3a68a0'][i]]));
    // Blue edge and louvres of the middle panel
    list.blue.push([k * 4.33, (INSIDE + HEAD) / 2, BACK + 0.3, 0.95, HEAD - INSIDE, 0.6, BLUE]);
    for (let y = INSIDE + 1.5; y < HEAD; y += 2.1) list.dark.push([k * 4.33, y, BACK + 0.61, 0.95, 0.06, 0.04, GROOVE]);
    louvre(k * 2.37, BACK + 0.25, INSIDE, HEAD, 2.95, '#8b8f92');
    list.glass.push([k * 2.37, HEAD - 3.1, BACK + 0.36, 2.7, 1.5, 0.06, '#5d6a74']);
  });
  list.red.push([0, (INSIDE + HEAD) / 2, BACK + 0.35, 1.8, HEAD - INSIDE, 0.7, '#b9584e']);
  for (let y = INSIDE + 1.5; y < HEAD; y += 2.1) list.dark.push([0, y, BACK + 0.71, 1.8, 0.06, 0.04, '#7d2622']);

  const hall = buildLobby({ std, track, addMesh, addBoxes, half: PASS, polish, statues });

  // --- Canopy: a deep blue band on four granite-footed columns ---------------------------------
  {
    const [half, y0, y1, front] = [6.9, 6.2, INSIDE, 26.4];
    const long = front - Z;
    const zc = (front + Z) / 2;
    const T = 0.4;
    const f = front - T / 2;
    // The front is built round its two square openings
    list.clean.push([0, (y0 + 8.7) / 2, f, half * 2, 8.7 - y0, T, DEEPBLUE], [0, (9.3 + y1) / 2, f, half * 2, y1 - 9.3, T, DEEPBLUE], [0, 9.0, f, 11.2, 0.6, T, DEEPBLUE]);
    [-1, 1].forEach((k) => {
      list.clean.push([k * (half - 0.35), 9.0, f, 0.7, 0.6, T, DEEPBLUE]);
      // The sides have an opening near each end too
      const sx = k * (half - T / 2);
      list.clean.push([sx, (y0 + 8.7) / 2, zc, T, 8.7 - y0, long, DEEPBLUE], [sx, (9.3 + y1) / 2, zc, T, y1 - 9.3, long, DEEPBLUE], [sx, 9.0, zc, T, 0.6, long - 3.2, DEEPBLUE], [sx, 9.0, front - 0.5, T, 0.6, 1.0, DEEPBLUE], [sx, 9.0, Z + 0.5, T, 0.6, 1.0, DEEPBLUE]);
      // Floodlight on the edge
      list.clean.push([k * (half + 0.35), y1 + 0.1, 20, 0.22, 0.8, 0.9, '#d9d3bd']);
    });
    list.clean.push([0, 7.65, zc, half * 2 + 0.06, 0.12, long + 0.06, '#ffffff'], [0, y1 + 0.06, f, half * 2 + 0.2, 0.14, T + 0.2, '#ffffff']);
    [-1, 1].forEach((k) => list.clean.push([k * (half - T / 2), y1 + 0.06, zc, T + 0.2, 0.14, long, '#ffffff']));
    list.indoor.push([0, 6.75, zc, half * 2 - T, 0.5, long - T, '#efe6d2']);
    [-3.6, 0, 3.6].forEach((x) => [14.8, 18.5, 22.8].forEach((z) => list.indoor.push([x, 6.44, z, 0.85, 0.12, 0.85, '#fdfbf4'])));
    [-1, 1].forEach((k) => list.indoor.push([k * (half - 0.7), 6.25, zc, 0.6, 0.5, long - 0.8, '#ece2cc']));
    [16.5, 20.5].forEach((z) => list.indoor.push([0, 6.15, z, half * 2 - 0.8, 0.5, 0.6, '#ece2cc']));
    [[-6.25, 25.2], [-3.1, 25.2], [3.1, 25.2], [6.25, 25.2], [-6.25, 14.2], [6.25, 14.2]].forEach(([x, z]) => {
      list.indoor.push([x, 4.45, z, 1.05, 3.7, 1.5, '#dfe2e3']);
      list.dark.push([x, 1.3, z, 1.16, 2.6, 1.56, '#4a494c']);
    });
    // Ribbed stone tiles between the columns and the steps, and the dashes across the road
    const ribs = track(makeRibbedTiles());
    const [fw, fd] = [half * 2 + 0.6, 8.6];
    ribs.repeat.set(fw / 2.52, fd / 2.52);
    addMesh(new THREE.BoxGeometry(fw, 0.1, fd), std({ map: ribs }), [0, 0.1, 18.7]);
    [-1, 1].forEach((k) => {
      for (let i = 0; i < 6; i += 1) list.clean.push([k * (half + 0.75), 0.15, 15.2 + i * 1.5, 0.2, 0.02, 0.95, '#ddd8cb']);
    });
  }

  // --- Boards against the wall on the left, with planters along the kerb --------------------------
  const planters = [];
  {
    const S = 3.7;
    const spots = [-15.6, -21.2, -26.8, -33.6, -39.4, -46.4];
    const poster = (tex, w, h) => ({ geo: track(new THREE.PlaneGeometry(w, h)), mat: std({ map: track(tex) }) });
    const [hello, grad, info] = [poster(makeWelcome(logo), S, S), poster(makeGraduation(logo), S + 0.3, S + 0.3), poster(makeDirectory(), 1.3, 1.95)];
    spots.forEach((x, i) => {
      const { geo, mat } = i === 4 ? grad : hello;
      addMesh(geo, mat, [x, 2.15, 11.5], -0.05);
      list.dark.push([x - 1.7, 1.9, 11.35, 0.1, 3.8, 0.1, '#4a4744'], [x + 1.7, 1.9, 11.35, 0.1, 3.8, 0.1, '#4a4744'], [x, 0.3, 11.35, 3.5, 0.1, 0.1, '#4a4744']);
      planters.push([x + 2.9, 12.9]);
    });
    planters.push([-51, 12.9]);
    planters.forEach(([x, z]) => list.red.push([x, 0.62, z, 2.0, 0.64, 0.72, '#a4492c'], [x, 0.96, z, 2.16, 0.14, 0.86, '#b5573a']));
    addMesh(info.geo, info.mat, [10.6, 2.5, 14.0]);
    list.dark.push([10.0, 1.7, 13.95, 0.08, 3.4, 0.08, '#4a4744'], [11.2, 1.7, 13.95, 0.08, 3.4, 0.08, '#4a4744']);
  }

  const walls = std({ map: plaster });
  walls.color.setScalar(1.12);
  addBoxes([...list.blue, ...list.white.map((b) => (b[6] ? b : [...b, WHITE])), ...list.red], walls);
  addBoxes(list.clean, std({}));
  addBoxes(list.indoor, bounce(std({}), 1.1));
  addBoxes(list.dark, std({}), { cast: false });
  addBoxes(list.slat, std({}), { cast: false });
  addBoxes(list.glass, std({}), { cast: false });
  const warm = std({ emissive: '#9a5c26' });
  lit.push(warm);
  addBoxes(list.warm, warm, { cast: false });
  return { planters, hall };
}

/* The long wall facing the entry road: x is the wall, z0 the gate end. */
export function buildHospitalFront({ std, track, addBox, addBoxes, plaster, glow, x, z0, z1, high }) {
  const long = z0 - z1;
  const TAN = '#e2b498';
  const map = track(makeHospitalWall(long, high, 6, false));
  const night = track(makeHospitalWall(long, high, 6, true));
  const plain = std({ color: TAN, map: plaster });
  const front = std({ map, emissiveMap: night, ...glow });
  addBox(0.3, high, long, x + 0.1, high / 2, (z0 + z1) / 2, [front, plain, plain, plain, plain, plain]);
  const fh = (high - 1.6) / 6;
  const solid = [];
  const steel = [];
  // Taller end by the gate, the stair tower, pilasters over the cream stretch
  solid.push([x - 5, high / 2 + 1.1, z0 - 19.5, 11.4, high + 2.2, 1.2, TAN], [x - 5, high / 2 + 1.1, z0 + 0.1, 11.4, high + 2.2, 0.6, TAN], [x + 0.2, high + 1.0, z0 - 9.8, 0.8, 2.2, 20, TAN]);
  for (let z = z0 - 26; z > z0 - 51; z -= 6) solid.push([x + 0.6, high / 2, z, 0.9, high, 1.1, TAN]);
  solid.push([x + 0.9, high / 2 + 0.9, z0 - 54, 2.2, high + 1.8, 6.6, TAN], [x + 0.5, high - 0.4, (z0 + z1) / 2, 0.9, 0.9, long, '#e2d5c6']);
  // Brown shades over the lower windows, air conditioners, drain pipes
  for (let f = 2; f < 6; f += 1) {
    const y = high - 1.6 - f * fh - 0.7;
    for (let i = 0; i < Math.floor(long / 6); i += 1) {
      const z = z0 - i * 6 - 3;
      if (z < z0 - 50 && z > z0 - 58) continue;
      solid.push([x + 0.85, y, z, 1.2, 0.16, 3, '#c09474']);
      if ((i * 7 + f * 3) % 5 === 0) solid.push([x + 0.7, y - 2.9, z + 0.4, 0.6, 0.8, 1.2, '#e6e4de']);
    }
  }
  [62.8, 69.2, 74.8, 81, 104, 122].forEach((d) => steel.push([x + 0.5, high / 2, z0 - d, 0.22, high, 0.22, '#9d6c50']));
  [[66, 0.5], [71.8, 0.66]].forEach(([d, k]) => steel.push([x + 0.5, high * k, z0 - d, 0.2, 0.2, 6, '#9d6c50']));
  // Steel escape stair, flight over flight
  {
    const z = z0 - 92;
    [[1, 0], [4.4, 0], [1, -9], [4.4, -9]].forEach(([dx, dz]) => steel.push([x + dx, high / 2 + 1.5, z + dz, 0.2, high + 3, 0.2, '#8a8d90']));
    for (let f = 0; f < 6; f += 1) {
      const y = f * fh;
      steel.push([x + 2.7, y + fh, z - (f % 2 ? 0 : 9), 3.6, 0.14, 2.4, '#8a8d90']);
      const lean = Math.atan2(fh, 7);
      [1.3, 2.9].forEach((dx) => steel.push([x + dx, y + fh / 2, z - 4.5, 0.12, 0.24, 8.4, '#8a8d90', 0, f % 2 ? -lean : lean]));
      steel.push([x + 2.1, y + fh / 2, z - 4.5, 1.6, 0.06, 8.2, '#6f7376', 0, f % 2 ? -lean : lean], [x + 3, y + fh / 2 + 1.4, z - 4.5, 0.08, 0.08, 8.4, '#8a8d90', 0, f % 2 ? -lean : lean]);
    }
  }
  addBoxes(solid, std({ map: plaster }));
  addBoxes(steel, std({}));
}
