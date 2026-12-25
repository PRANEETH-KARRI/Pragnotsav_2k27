import { rand, canvasTexture } from '../kit/campusKit.js';

/* Boards, murals and tiles for exitSide.js, all drawn by code. */
const FONT = 'Arial, sans-serif';
const any = (list) => list[Math.floor(Math.random() * list.length)];
const text = (g, t, x, y, size, ink, wide, weight = 800) => {
  g.font = `${weight} ${size}px ${FONT}`;
  g.fillStyle = ink;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(t, x, y, wide);
};

/* Name board with a white line inside its edge. */
export const makeNameBoard = (lines, ground, w = 1024, h = 320) =>
  canvasTexture(w, h, (g) => {
    g.fillStyle = ground;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#e6eafa';
    g.lineWidth = 7;
    g.beginPath();
    g.roundRect(16, 16, w - 32, h - 32, 26);
    g.stroke();
    lines.forEach(([t, size, y]) => text(g, t, w / 2, y * h, size, '#ffffff', w - 70));
  });

export const makeCyberBoard = () =>
  canvasTexture(1024, 500, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#27a3c4');
    sky.addColorStop(0.55, '#2b78c8');
    sky.addColorStop(1, '#2a3fa4');
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    // Small lotus over the name
    g.strokeStyle = '#e8f6ff';
    g.lineWidth = 5;
    for (let i = -2; i <= 2; i += 1) {
      g.beginPath();
      g.ellipse(w / 2 + i * 20, 52 + Math.abs(i) * 6, 15, 29, i * 0.42, 0, 6.3);
      g.stroke();
    }
    text(g, 'ANITS', w / 2, 112, 36, '#ffffff', 200);
    text(g, 'Dept. of Computer Science &', w / 2, 182, 78, '#f4ee3c', w - 60);
    text(g, 'Engineering (Cyber Security)', w / 2, 272, 78, '#f4ee3c', w - 60);
    text(g, 'Anil Neerukonda Institute of Technology & Sciences (Autonomous)', w / 2, 352, 36, '#ffffff', w - 60);
    text(g, 'Sangivalasa, Visakhapatnam', w / 2, 402, 28, '#dfeaff', w - 200, 600);
  });

export const makeRagging = () =>
  canvasTexture(768, 256, (g, w, h) => {
    g.fillStyle = '#5f5a4c';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#d6cfae';
    g.fillRect(12, 12, w - 24, h - 24);
    text(g, 'RAGGING IS AN OFFENCE', w / 2, 88, 58, '#3c4a4c', w - 60);
    text(g, 'WHY RISK A BEAUTIFUL CAREER', w / 2, 172, 58, '#3c4a4c', w - 60);
  });

/* The floor guide on its easel: only its lines, too small to read in the photographs. */
export const makeGuide = () =>
  canvasTexture(384, 512, (g, w, h) => {
    g.fillStyle = '#5b4a3a';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#e4ddc6';
    g.fillRect(12, 12, w - 24, h - 24);
    for (let y = 40, i = 0; y < h - 30; y += 22, i += 1) {
      g.fillStyle = i % 6 === 0 ? '#a23a34' : '#4a5a86';
      const l = i % 6 === 0 ? 170 : rand(110, 240);
      g.fillRect(i % 6 === 0 ? 100 : 60, y, l, 8);
    }
  });

/* Results board of Civil; the names and companies are left out. */
export const makeCivilResults = () =>
  canvasTexture(1024, 820, (g, w, h) => {
    g.fillStyle = '#2c2a30';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#e3d34c';
    g.fillRect(0, 0, w, 120);
    g.fillRect(0, h - 74, w, 74);
    text(g, 'ANIL NEERUKONDA', 390, 40, 46, '#2a2a2c', 640);
    text(g, 'INSTITUTE OF TECHNOLOGY & SCIENCES', 390, 88, 38, '#2a2a2c', 700);
    [800, 880, 960].forEach((x) => {
      g.fillStyle = '#f7f3e4';
      g.beginPath();
      g.arc(x, 60, 33, 0, 6.3);
      g.fill();
    });
    text(g, 'DEPARTMENT OF', 180, 160, 32, '#ffffff', 300);
    text(g, 'CIVIL ENGINEERING', 180, 200, 32, '#ffffff', 310);
    text(g, '100%', 180, 330, 132, '#f2e04a', 310);
    text(g, 'PLACEMENTS', 180, 420, 48, '#f2e04a', 310);
    text(g, '2025', 180, 590, 140, '#cbbf62', 310, 400);
    for (let r = 0; r < 8; r += 1) {
      for (let c = 0; c < 4; c += 1) {
        const [x, y] = [360 + c * 163, 142 + r * 73];
        g.fillStyle = '#f1f2f5';
        g.fillRect(x, y, 150, 60);
        g.fillStyle = any(['#7a8fc4', '#8a93a8', '#5f7fb8', '#b0b6c4', '#c06a62']);
        g.fillRect(x + 26, y + 20, rand(60, 100), 16);
      }
    }
  });

/* Yellow paving with squares of red set cornerwise; one tile is 2.4 m. */
export const makeGardenPavers = () =>
  canvasTexture(512, 512, (g, w) => {
    const n = 16;
    const s = w / n;
    for (let r = 0; r < n; r += 1) {
      for (let c = 0; c < n; c += 1) {
        const [a, b] = [(c % 8) - 3.5, (r % 8) - 3.5];
        const red = Math.abs(a) + Math.abs(b) < 3.2;
        const k = rand(0.88, 1.08);
        const [R, G, B] = red ? [196, 112, 88] : [224, 192, 132];
        g.fillStyle = `rgb(${R * k}, ${G * k}, ${B * k})`;
        g.fillRect(c * s, r * s, s, s);
        g.strokeStyle = 'rgba(120, 92, 62, 0.55)';
        g.lineWidth = 2;
        g.strokeRect(c * s, r * s, s, s);
      }
    }
  }, { repeat: [1, 1] });

export const makeChecker = () =>
  canvasTexture(256, 256, (g, w) => {
    for (let r = 0; r < 6; r += 1) {
      for (let c = 0; c < 6; c += 1) {
        g.fillStyle = (r + c) % 2 ? '#8a4a40' : '#e2cd9c';
        g.fillRect((c * w) / 6, (r * w) / 6, w / 6, w / 6);
      }
    }
  });

/* White lattice of the stair tower, dark behind it. */
export const makeLattice = () =>
  canvasTexture(256, 256, (g, w) => {
    g.fillStyle = '#5d5a55';
    g.fillRect(0, 0, w, w);
    const n = 4;
    const s = w / n;
    g.lineCap = 'butt';
    [['#c9c5bb', 0], ['#f6f3ea', -3]].forEach(([ink, up]) => {
      g.strokeStyle = ink;
      g.lineWidth = 17;
      for (let i = -n; i <= n * 2; i += 1) {
        g.beginPath();
        g.moveTo(i * s, up);
        g.lineTo(i * s + w, w + up);
        g.moveTo(i * s, up);
        g.lineTo(i * s - w, w + up);
        g.stroke();
      }
    });
  }, { repeat: [1, 1] });

/* Pale blue foot of the tower with cut fruit painted on it. */
export const makeFruit = () =>
  canvasTexture(1024, 640, (g, w, h) => {
    g.fillStyle = '#d3e2ea';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i += 1) {
      g.fillStyle = any(['rgba(255,255,255,0.18)', 'rgba(150,190,205,0.16)']);
      g.beginPath();
      g.ellipse(rand(0, w), rand(0, h), rand(30, 140), rand(20, 70), 0, 0, 6.3);
      g.fill();
    }
    const inks = [['#f0a63c', '#fbe3a8'], ['#8cc152', '#e6f3c4'], ['#e98aa6', '#fbdfe6'], ['#5c86cf', '#dbe6f8'], ['#f2c53d', '#fdf0bd']];
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 6; c += 1) {
        if ((r * 5 + c * 3) % 7 === 0) continue;
        const [x, y, s] = [90 + c * 168 + (r % 2) * 60 + rand(-18, 18), 110 + r * 205 + rand(-22, 22), rand(40, 56)];
        const [rind, flesh] = inks[(r * 2 + c) % inks.length];
        g.fillStyle = rind;
        g.beginPath();
        g.arc(x, y, s, 0, 6.3);
        g.fill();
        g.fillStyle = flesh;
        g.beginPath();
        g.arc(x, y, s * 0.82, 0, 6.3);
        g.fill();
        g.fillStyle = rind;
        for (let k = 0; k < 8; k += 1) {
          const a = (k / 8) * 6.283;
          g.beginPath();
          g.moveTo(x + Math.cos(a) * s * 0.12, y + Math.sin(a) * s * 0.12);
          g.arc(x, y, s * 0.7, a - 0.29, a + 0.29);
          g.closePath();
          g.fill();
        }
      }
    }
    for (let y = 80; y < h; y += 92) {
      g.fillStyle = 'rgba(110, 120, 120, 0.42)';
      g.fillRect(0, y, w, 3);
    }
  });
