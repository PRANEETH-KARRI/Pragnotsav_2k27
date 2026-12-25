import { rand, canvasTexture } from '../kit/campusKit.js';

/*
 * Boards and painted walls for canteenSide.js, all drawn by code. The painting is
 * our own, in the spirit of the students' panels; the caterer's and the drink
 * maker's names on the real boards are left out.
 */
const FONT = 'Arial, sans-serif';
const TAU = Math.PI * 2;
const any = (list) => list[Math.floor(Math.random() * list.length)];
const text = (g, t, x, y, size, ink, wide, weight = 800, font = FONT) => {
  g.font = `${weight} ${size}px ${font}`;
  g.fillStyle = ink;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(t, x, y, wide);
};
const disc = (g, x, y, r, ink) => {
  g.fillStyle = ink;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
};
const oval = (g, x, y, a, b, turn, ink) => {
  g.fillStyle = ink;
  g.beginPath();
  g.ellipse(x, y, a, b, turn, 0, TAU);
  g.fill();
};
const shape = (g, points, ink) => {
  g.fillStyle = ink;
  g.beginPath();
  points.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y));
  g.closePath();
  g.fill();
};
const pill = (g, x, y, w, h, r, ink) => {
  g.fillStyle = ink;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
};

/* Small things to eat, each about 2s across. */
const FOOD = {
  burger(g, x, y, s) {
    oval(g, x, y - s * 0.2, s, s * 0.62, 0, '#d99a45');
    pill(g, x - s, y - s * 0.12, s * 2, s * 0.24, s * 0.1, '#6fa53c');
    pill(g, x - s * 0.95, y + s * 0.08, s * 1.9, s * 0.26, s * 0.1, '#7a4326');
    pill(g, x - s * 0.95, y + s * 0.32, s * 1.9, s * 0.3, s * 0.14, '#cf8c39');
  },
  fries(g, x, y, s) {
    for (let i = -3; i <= 3; i += 1) pill(g, x + i * s * 0.2 - s * 0.08, y - s * (1 - Math.abs(i) * 0.08), s * 0.16, s * 1.1, 2, '#f0c04a');
    shape(g, [[x - s * 0.75, y - s * 0.1], [x + s * 0.75, y - s * 0.1], [x + s * 0.55, y + s], [x - s * 0.55, y + s]], '#5a6fc0');
  },
  apple(g, x, y, s) {
    disc(g, x - s * 0.28, y + s * 0.1, s * 0.62, '#cf3a34');
    disc(g, x + s * 0.28, y + s * 0.1, s * 0.62, '#c0302c');
    pill(g, x - 2, y - s * 0.85, 4, s * 0.5, 2, '#6a4a2a');
    oval(g, x + s * 0.3, y - s * 0.62, s * 0.3, s * 0.14, -0.5, '#5d9a3c');
  },
  donut(g, x, y, s) {
    disc(g, x, y, s * 0.8, '#d99a45');
    disc(g, x, y, s * 0.66, '#e88aa8');
    disc(g, x, y, s * 0.24, '#f0e4c8');
  },
  cup(g, x, y, s) {
    shape(g, [[x - s * 0.8, y - s * 0.3], [x + s * 0.8, y - s * 0.3], [x + s * 0.5, y + s * 0.6], [x - s * 0.5, y + s * 0.6]], '#f7f2e6');
    oval(g, x, y - s * 0.3, s * 0.8, s * 0.18, 0, '#8a5530');
    g.strokeStyle = '#f7f2e6';
    g.lineWidth = s * 0.16;
    g.beginPath();
    g.arc(x + s * 0.8, y + s * 0.08, s * 0.28, -1.5, 1.6);
    g.stroke();
    oval(g, x, y + s * 0.7, s * 1.1, s * 0.12, 0, '#d8c9a8');
  },
  sandwich(g, x, y, s) {
    shape(g, [[x - s, y + s * 0.6], [x + s, y + s * 0.6], [x, y - s * 0.8]], '#e0a94e');
    shape(g, [[x - s * 0.74, y + s * 0.46], [x + s * 0.74, y + s * 0.46], [x, y - s * 0.52]], '#f6dfa6');
    pill(g, x - s, y + s * 0.6, s * 2, s * 0.14, 3, '#79ad45');
    pill(g, x - s, y + s * 0.74, s * 2, s * 0.14, 3, '#cf4a38');
    pill(g, x - s, y + s * 0.88, s * 2, s * 0.16, 3, '#d99a45');
  },
  banana(g, x, y, s) {
    g.strokeStyle = '#eec03a';
    g.lineWidth = s * 0.36;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(x, y - s * 0.5, s * 0.9, 0.4, 2.5);
    g.stroke();
  },
  melon(g, x, y, s) {
    g.fillStyle = '#4f9a4a';
    g.beginPath();
    g.arc(x, y - s * 0.3, s, 0, Math.PI);
    g.fill();
    g.fillStyle = '#dc4a44';
    g.beginPath();
    g.arc(x, y - s * 0.3, s * 0.8, 0, Math.PI);
    g.fill();
    for (let i = 0; i < 5; i += 1) oval(g, x - s * 0.5 + i * s * 0.25, y - s * 0.08 + (i % 2) * s * 0.2, 2.5, 4, 0, '#2b2320');
  },
  roll(g, x, y, s) {
    oval(g, x, y, s, s * 0.42, -0.3, '#c98a3e');
    for (let i = -2; i <= 2; i += 1) oval(g, x + i * s * 0.32, y - i * s * 0.1 - s * 0.08, s * 0.07, s * 0.24, 0.4, '#e7bd72');
  },
  carrot(g, x, y, s) {
    shape(g, [[x - s * 0.36, y - s * 0.4], [x + s * 0.36, y - s * 0.4], [x, y + s]], '#ea8436');
    [-0.4, 0, 0.4].forEach((a) => oval(g, x + a * s * 0.5, y - s * 0.72, s * 0.1, s * 0.36, a, '#5d9a3c'));
  },
};
const plates = (g, names, x0, y0, step, s) => names.forEach((n, i) => FOOD[n](g, x0 + i * step, y0 + (i % 2) * s * 0.35, s));
const bare = (g, x0, w, h, ink = '#ecdfc0') => {
  g.fillStyle = ink;
  g.fillRect(x0, 0, w, h);
};
const splash = (g, w, h) => {
  for (let i = 0; i < w / 14; i += 1) {
    g.fillStyle = `rgba(140, 96, 64, ${rand(0.06, 0.24)})`;
    g.fillRect(rand(0, w), h - rand(3, 34), rand(5, 34), rand(3, 15));
  }
};

/* From the tower to the canteen door: 22 m of it, 2.6 m high. */
export const MURAL = 22;
export const makeMural = () =>
  canvasTexture(3072, 364, (g, w, h) => {
    const M = w / MURAL;
    const INK = ['#f08a3c', '#f4c542', '#3f7fc4', '#e2574c', '#8f7fd0', '#3aa58c', '#f3efe2', '#a9cbe8'];
    // Rounded blocks of colour on slate
    {
      bare(g, 0, 4 * M, h, '#33455e');
      const s = 91;
      for (let x = 0; x < 4 * M - 1; x += s) {
        for (let y = 0; y < h; y += s) {
          const roll = Math.random();
          if (roll > 0.86) {
            disc(g, x + s / 2, y + s / 2, s * 0.22, any(INK));
            continue;
          }
          const k = Math.floor(rand(0, 4));
          g.save();
          g.beginPath();
          g.rect(x, y, Math.min(s, 4 * M - x), s);
          g.clip();
          [[1, any(INK)], [0.5, any(INK)]].forEach(([t, ink]) => disc(g, x + (k % 2 ? s : 0), y + (k > 1 ? s : 0), s * t, ink));
          g.restore();
        }
      }
    }
    // Night blue: a guitar under a big moon, squares running up the corner
    {
      const x0 = 4.1 * M;
      bare(g, x0, 3.9 * M, h, '#22408f');
      disc(g, x0 + 190, 150, 104, '#f08a3c');
      disc(g, x0 + 190, 150, 78, '#f4c542');
      ['#3f7fc4', '#69a8dc', '#a9d2ee'].forEach((ink, i) => {
        g.fillStyle = ink;
        g.beginPath();
        g.moveTo(x0, h);
        for (let x = x0; x <= x0 + 3.9 * M; x += 8) g.lineTo(x, 262 + i * 34 + Math.sin((x - x0) * 0.024 + i) * 18);
        g.lineTo(x0 + 3.9 * M, h);
        g.fill();
      });
      g.save();
      g.translate(x0 + 215, 200);
      g.rotate(0.3);
      pill(g, -11, -190, 22, 190, 4, '#7a3a2a');
      pill(g, -16, -200, 32, 34, 6, '#c2473a');
      disc(g, 0, 78, 62, '#c8563a');
      disc(g, 0, 8, 45, '#c8563a');
      disc(g, 0, 34, 20, '#3a2320');
      g.strokeStyle = '#f3e6c8';
      g.lineWidth = 2;
      [-5, 0, 5].forEach((d) => {
        g.beginPath();
        g.moveTo(d, -180);
        g.lineTo(d, 96);
        g.stroke();
      });
      g.restore();
      for (let i = 0; i < 24; i += 1) if ((i + Math.floor(i / 4)) % 2) shape(g, [[0, 0], [34, 0], [34, 34], [0, 34]].map(([a, b]) => [x0 + 3.9 * M - 136 + (i % 4) * 34 + a, h - 204 + Math.floor(i / 4) * 34 + b]), i % 3 ? '#f2a53c' : '#f3efe2');
      for (let i = 0; i < 26; i += 1) disc(g, rand(x0 + 10, x0 + 3.8 * M), rand(8, 150), 2.2, '#ffffff');
    }
    // The coffee line, a kettle above and a cup below
    {
      const x0 = 8.05 * M;
      const mid = x0 + 1.15 * M;
      bare(g, x0, 2.3 * M, h);
      disc(g, mid, 46, 27, '#d08a3a');
      pill(g, mid - 17, 14, 34, 10, 5, '#a8432e');
      shape(g, [[mid + 20, 36], [mid + 46, 24], [mid + 44, 34], [mid + 24, 54]], '#d08a3a');
      text(g, 'IT IS', mid, 112, 42, '#3f7a58', 200);
      text(g, 'ALWAYS', mid, 158, 54, '#c2453c', 250);
      text(g, 'a good time', mid, 202, 38, '#4a4a4c', 240, 600);
      text(g, 'FOR COFFEE', mid, 246, 46, '#c2453c', 260);
      FOOD.cup(g, mid, 312, 32);
    }
    // One very tall sandwich
    {
      const x0 = 10.4 * M;
      bare(g, x0, 1.5 * M, h, '#e6e0cc');
      for (let i = 0; i < 13; i += 1) pill(g, x0 + 0.75 * M - rand(42, 58), 30 + i * 24, rand(92, 112), 20, 9, ['#d99a45', '#79ad45', '#cf4a38', '#f0c04a', '#7a4326', '#e8dcb4'][i % 6]);
      pill(g, x0 + 0.75 * M - 3, 8, 6, 30, 3, '#6a4a2a');
    }
    // Under the first grilled window
    bare(g, 11.95 * M, 2.5 * M, h, '#dfe8dc');
    plates(g, ['roll', 'carrot', 'cup', 'melon', 'banana'], 12.25 * M, 318, 66, 23);
    // Circles and long blue curves
    {
      const x0 = 14.45 * M;
      bare(g, x0, 2.3 * M, h, '#3f8fc0');
      [['#f3e2c4', 104, 96, 70], ['#e9b04a', 176, 190, 62], ['#f3e2c4', 90, 250, 52], ['#1f4f94', 226, 300, 74]].forEach(([ink, a, b, r]) => disc(g, x0 + a, b, r, ink));
      [['#2f3f86', 60, 14], ['#f08a3c', 84, 9]].forEach(([ink, r, wide]) => {
        g.strokeStyle = ink;
        g.lineWidth = wide;
        g.beginPath();
        g.arc(x0 + 150, 182, r, 0.4, 4.4);
        g.stroke();
      });
      [[24, 40], [290, 60], [292, 140], [30, 180]].forEach(([a, b]) => disc(g, x0 + a, b, 15, any(['#cf4a38', '#f4c542', '#5d4a9a'])));
      g.strokeStyle = '#eef3f6';
      g.lineWidth = 5;
      for (let i = 0; i < 9; i += 1) {
        g.beginPath();
        g.arc(x0 + 18 + i * 36, h - 18, 12, 0, 5);
        g.stroke();
      }
    }
    // Rainbow arcs, a pan in the air, a laid table
    {
      const x0 = 16.8 * M;
      const w1 = 2.2 * M;
      g.save();
      g.beginPath();
      g.rect(x0, 0, w1, h);
      g.clip();
      bare(g, x0, w1, h, '#ead0a8');
      ['#b8433e', '#e78a9a', '#3f8a62', '#e9dcc0', '#7fb3dc', '#5d4a9a'].forEach((ink, i) => disc(g, x0 + 130, 290, 236 - i * 32, ink));
      ['#5d4a9a', '#c9d6ee', '#7f9bd4'].forEach((ink, i) => {
        g.strokeStyle = ink;
        g.lineWidth = 22;
        g.beginPath();
        g.moveTo(x0 + 190, 190 + i * 20);
        g.bezierCurveTo(x0 + 250, 60 + i * 20, x0 + 320, 180 + i * 20, x0 + 420, 30 + i * 22);
        g.stroke();
      });
      disc(g, x0 + 66, 64, 42, '#2c3348');
      disc(g, x0 + 66, 64, 31, '#dfe6ea');
      pill(g, x0 + 100, 78, 74, 13, 6, '#2c3348');
      oval(g, x0 + 150, 352, 176, 82, 0, '#e2a93c');
      oval(g, x0 + 150, 350, 138, 56, 0, '#4f63a8');
      pill(g, x0 + 176, 282, 92, 44, 10, '#2f4a94');
      oval(g, x0 + 222, 284, 46, 13, 0, '#cf3f34');
      oval(g, x0 + 98, 318, 34, 19, 0, '#8a5530');
      oval(g, x0 + 98, 314, 20, 10, 0, '#e8a0a8');
      pill(g, x0 + 28, 296, 24, 38, 4, '#cfe4ee');
      g.restore();
    }
    // Rows of snacks below the notice, then a tall white hat over a pot
    bare(g, 19 * M, 2.1 * M, h, '#f0e6cb');
    plates(g, ['apple', 'donut', 'burger', 'fries'], 19.25 * M, 304, 74, 26);
    {
      const x0 = 21.1 * M;
      bare(g, x0, w - x0, h, '#2f5fae');
      bare(g, x0, w - x0, 150, '#e0894a');
      const mid = (x0 + w) / 2;
      [[-20, 70], [20, 70], [0, 54]].forEach(([a, b]) => disc(g, mid + a, b, 25, '#f4f1e8'));
      pill(g, mid - 27, 74, 54, 46, 4, '#e6e2d6');
      pill(g, mid - 42, 226, 84, 58, 12, '#e2b23c');
      oval(g, mid, 228, 42, 12, 0, '#cf4a38');
    }
    splash(g, w, h);
  });

/* Past the door: 6.8 m of sandwiches on red and yellow, then chalk on black. */
export const makeFarMural = () =>
  canvasTexture(1024, 384, (g, w, h) => {
    bare(g, 0, 470, h, '#dfa032');
    shape(g, [[0, h], [210, 60], [330, h]], '#b7302f');
    shape(g, [[260, 0], [470, 0], [470, 220]], '#b7302f');
    disc(g, 128, 160, 112, '#e8edf0');
    disc(g, 128, 160, 112, 'rgba(90, 104, 170, 0.35)');
    disc(g, 128, 160, 92, '#f3f1ea');
    FOOD.sandwich(g, 100, 140, 46);
    FOOD.sandwich(g, 164, 186, 46);
    FOOD.burger(g, 336, 130, 30);
    FOOD.roll(g, 402, 104, 32);
    FOOD.roll(g, 396, 160, 32);
    FOOD.fries(g, 366, 290, 34);
    bare(g, 478, 180, h, '#7fa3c4');
    plates(g, ['burger', 'roll', 'cup'], 516, 110, 54, 22);
    plates(g, ['donut', 'apple', 'melon'], 516, 250, 54, 22);
    bare(g, 666, w - 666, h, '#23212a');
    g.lineWidth = 3.4;
    g.lineCap = 'round';
    for (let i = 0; i < 90; i += 1) {
      const [x, y, s] = [684 + ((i * 53) % 326), 18 + ((i * 97) % 350), rand(9, 18)];
      g.strokeStyle = any(['#f0c04a', '#e88aa8', '#7fd0c4', '#f4f1e8', '#ea8436', '#a8d46a']);
      g.beginPath();
      if (i % 4 === 0) g.arc(x, y, s, 0, TAU);
      else if (i % 4 === 1) for (let k = 0; k <= 10; k += 1) g.lineTo(x + Math.cos(k * 2.513) * s, y + Math.sin(k * 2.513) * s);
      else if (i % 4 === 2) g.roundRect(x - s, y - s * 0.6, s * 2, s * 1.2, 5);
      else {
        g.moveTo(x - s, y);
        g.bezierCurveTo(x - s * 0.4, y - s * 1.6, x + s * 0.4, y + s * 1.6, x + s, y);
      }
      g.stroke();
    }
    splash(g, w, h);
  });

/* Dim hall behind the raised shutter: tube lights, tables, a bright window at the far end. */
export const makeHall = () =>
  canvasTexture(512, 512, (g, w, h) => {
    g.fillStyle = '#1d1a18';
    g.fillRect(0, 0, w, h);
    shape(g, [[0, h], [w, h], [330, 300], [180, 300]], '#4a4038');
    shape(g, [[0, 0], [w, 0], [330, 190], [180, 190]], '#2b2826');
    shape(g, [[0, 0], [180, 190], [180, 300], [0, h]], '#38302a');
    shape(g, [[w, 0], [330, 190], [330, 300], [w, h]], '#332b27');
    g.fillStyle = '#6a5a48';
    g.fillRect(180, 190, 150, 110);
    g.fillStyle = '#fbf4d8';
    g.fillRect(262, 206, 44, 28);
    [[150, 66, 74], [214, 128, 46], [330, 66, 74], [282, 128, 40]].forEach(([x, y, l]) => {
      g.fillStyle = '#f7f6ea';
      g.fillRect(x - l / 2, y, l, 7);
    });
    [[150, 392, 92], [360, 392, 92], [196, 334, 54], [318, 334, 54]].forEach(([x, y, l]) => {
      g.fillStyle = '#8a6f52';
      g.fillRect(x - l / 2, y, l, 9);
      g.fillStyle = '#27221f';
      [-0.4, 0.4].forEach((k) => g.fillRect(x + k * l, y + 8, 5, l * 0.42));
    });
  });

/* Long board over the painted wall: a cold drink on orange, then the name in Telugu and English. */
export const makeDrinkBoard = () =>
  canvasTexture(1024, 420, (g, w, h) => {
    g.fillStyle = '#ea7f45';
    g.fillRect(0, 0, w, h);
    shape(g, [[0, 0], [300, 0], [250, 190], [340, 420], [0, 420]], '#3f9a5c');
    shape(g, [[0, 0], [170, 0], [120, 230], [190, 420], [0, 420]], '#e8efe2');
    [[330, 80, 40], [610, 60, 28], [930, 340, 36], [300, 330, 24]].forEach(([x, y, r]) => {
      for (let k = 0; k < 4; k += 1) oval(g, x, y, r, r * 0.13, (k * Math.PI) / 4, '#f8d24a');
    });
    shape(g, [[150, 120], [262, 120], [244, 360], [168, 360]], '#7a3320');
    shape(g, [[146, 96], [266, 96], [262, 130], [150, 130]], '#f6efe0');
    pill(g, 216, 20, 13, 110, 5, '#d83a34');
    [[186, 170], [222, 210], [190, 250]].forEach(([x, y]) => pill(g, x, y, 24, 24, 5, 'rgba(255, 240, 220, 0.5)'));
    text(g, 'Hot meals,', 670, 160, 104, '#fff6e6', 640);
    text(g, 'cool drinks', 670, 280, 104, '#fff6e6', 640);
  });

export const makeNameplate = () =>
  canvasTexture(768, 520, (g, w, h) => {
    g.fillStyle = '#dfe3ea';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#a4acb8';
    g.lineWidth = 8;
    g.strokeRect(6, 6, w - 12, h - 12);
    disc(g, w / 2, 62, 34, '#c8cf3e');
    disc(g, w / 2, 62, 22, '#eef0d8');
    text(g, 'అనిట్స్', w / 2, 136, 58, '#3a4048', w - 60, 700, '"Nirmala UI", "Noto Sans Telugu", sans-serif');
    text(g, 'క్యాంటీన్', w / 2, 250, 128, '#23272d', w - 60, 700, '"Nirmala UI", "Noto Sans Telugu", sans-serif');
    text(g, 'ANITS CANTEEN', w / 2, 384, 92, '#23272d', w - 50);
    text(g, 'REFRESHMENTS', w / 2 + 90, 464, 48, '#3a4048', w - 200);
  });

export const makeCourtSign = () =>
  canvasTexture(1024, 420, (g, w, h) => {
    g.fillStyle = '#f7f5ee';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#a9adb4';
    g.lineWidth = 10;
    g.strokeRect(5, 5, w - 10, h - 10);
    text(g, 'FOOD', w / 2 + 90, 150, 138, '#a83240', 560);
    text(g, 'COURT', w / 2 + 90, 290, 158, '#a83240', 620);
    FOOD.burger(g, 170, 150, 84);
    FOOD.cup(g, 170, 292, 70);
    [[930, 80], [970, 130], [70, 60], [920, 350]].forEach(([x, y], i) => oval(g, x, y, 34, 15, i * 0.8, '#6fa53c'));
  });

/* The big menu board on the end wall of Block G. */
export const makeMenuBoard = () =>
  canvasTexture(1536, 720, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, w, h);
    [[0, '#3a1238'], [0.3, '#7a1c4a'], [0.55, '#c03a74'], [0.75, '#5a3aa0'], [1, '#27327e']].forEach(([t, ink]) => sky.addColorStop(t, ink));
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    const glow = g.createRadialGradient(330, 330, 20, 330, 330, 420);
    glow.addColorStop(0, 'rgba(255, 176, 150, 0.85)');
    glow.addColorStop(1, 'rgba(255, 120, 120, 0)');
    g.fillStyle = glow;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#d9d3e8';
    g.lineWidth = 7;
    g.strokeRect(14, 14, w - 28, h - 28);
    const tag = (t, x, y, l) => {
      pill(g, x, y, l, 104, 14, '#f1eef4');
      g.strokeStyle = '#8b8fae';
      g.lineWidth = 5;
      g.stroke();
      text(g, t, x + l / 2, y + 55, 62, '#c4233a', l - 30, 700, 'Georgia, serif');
    };
    tag('BREAKFAST', 44, 60, 380);
    tag('CONTINENTAL', 44, 304, 420);
    tag('SOUTH INDIAN', 44, 548, 430);
    tag('ORIENTAL', 1130, 60, 340);
    tag('TANDOORI', 1130, 304, 356);
    tag('BEVERAGES', 1100, 548, 390);
    text(g, 'ANITS Canteen', 770, 118, 76, '#f4dc3c', 560, 700, 'Georgia, serif');
    text(g, 'FOOD', 776, 316, 220, '#fbf8ff', 560, 700, 'Georgia, serif');
    text(g, 'COURT', 776, 526, 220, '#fbf8ff', 580, 700, 'Georgia, serif');
  });

export const makeCareNotice = () =>
  canvasTexture(768, 512, (g, w, h) => {
    g.fillStyle = '#e9ebe6';
    g.fillRect(0, 0, w, h);
    text(g, 'ANIL NEERUKONDA INSTITUTE OF TECHNOLOGY & SCIENCES', w / 2, 88, 34, '#25508f', w - 40);
    text(g, 'KEEP YOUR HANDS CLEAN', w / 2, 190, 52, '#2a2c30', w - 60);
    text(g, 'before you enter', w / 2, 246, 42, '#2a2c30', w - 60, 600);
    pill(g, 0, 306, w, 74, 0, '#2a2c30');
    text(g, 'PLEASE KEEP A SAFE DISTANCE', w / 2, 345, 44, '#ffffff', w - 60);
    pill(g, 0, 420, w, 92, 0, '#2f6fb8');
    text(g, 'NATIONAL SERVICE SCHEME', w / 2, 467, 48, '#ffffff', w - 60);
  });

export const makeHostelSign = () =>
  canvasTexture(768, 460, (g, w, h) => {
    g.fillStyle = '#7fb8e2';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#f2f3f0';
    g.fillRect(24, 24, w - 48, h - 48);
    shape(g, [[52, 230], [112, 180], [112, 212], [150, 212], [150, 248], [112, 248], [112, 280]], '#c8322e');
    text(g, 'ANITS', w / 2 + 40, 150, 118, '#26356e', 420);
    text(g, 'GIRLS HOSTEL', w / 2 + 50, 312, 108, '#26356e', w - 210);
  });

export const makeBonding = () =>
  canvasTexture(768, 256, (g, w, h) => {
    g.fillStyle = '#4c6c88';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#e2e5e2';
    g.fillRect(12, 12, w - 24, h - 24);
    text(g, 'RAGGING IS UNHEALTHY,', w / 2, 90, 62, '#4c6c88', w - 60);
    text(g, 'BONDING IS HEALTHY', w / 2, 170, 62, '#4c6c88', w - 60);
  });
