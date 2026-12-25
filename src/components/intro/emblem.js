import { canvasTexture } from './campusKit.js';

/*
 * The Silver Jubilee emblem on the stage wall, drawn after the photograph: a navy
 * disc with a broken gold ring, laurels and stars, silver lotus petals, the red
 * shield with its ribbon, and the names below. One unit is the disc's radius.
 */
export const makeEmblem = () =>
  canvasTexture(1024, 1024, (g, w) => {
    const R = w / 2 - 4;
    g.translate(w / 2, w / 2);
    g.scale(R, R);
    const path = (points, close = true) => {
      g.beginPath();
      points.forEach(([x, y]) => g.lineTo(x, y));
      if (close) g.closePath();
    };
    const shade = (x0, y0, x1, y1, stops) => {
      const s = g.createLinearGradient(x0, y0, x1, y1);
      stops.forEach((c, i) => s.addColorStop(i / (stops.length - 1), c));
      return s;
    };
    g.fillStyle = shade(-0.7, -0.7, 0.7, 0.7, ['#4a6096', '#41568a']);
    g.beginPath();
    g.arc(0, 0, 1, 0, 6.3);
    g.fill();

    // Broken ring: gold above, steel below, open for the stars and the script
    g.lineWidth = 0.058;
    [-1, 1].forEach((k) => {
      g.strokeStyle = shade(0, -0.7, 0, 0.8, ['#d9b562', '#f2e2ae', '#a98a4a', '#e8d6b0', k < 0 ? '#e0676a' : '#8d7a5a']);
      g.beginPath();
      const [a, b] = [-0.94, 1.08];
      if (k > 0) g.arc(0, 0, 0.845, a, b);
      else g.arc(0, 0, 0.845, Math.PI - b, Math.PI - a);
      g.stroke();
    });

    // Stars
    const star = (x, y, r) => {
      path(Array.from({ length: 10 }, (_, i) => {
        const [a, d] = [(i / 10) * Math.PI * 2 - Math.PI / 2, i % 2 ? r * 0.42 : r];
        return [x + Math.cos(a) * d, y + Math.sin(a) * d];
      }));
      g.fillStyle = '#f3b62c';
      g.fill();
    };
    star(0.01, -0.81, 0.165);
    star(-0.335, -0.745, 0.108);
    star(0.345, -0.745, 0.108);

    // Laurels: leaves in pairs along a bent stem
    g.fillStyle = '#f0b030';
    g.strokeStyle = '#f0b030';
    [-1, 1].forEach((k) => {
      g.lineWidth = 0.016;
      g.beginPath();
      for (let t = 0; t <= 1.001; t += 0.05) {
        const a = 0.48 - t * 1.32;
        g.lineTo(k * Math.cos(a) * 0.7, Math.sin(a) * 0.7);
      }
      g.stroke();
      for (let i = 0; i < 9; i += 1) {
        const a = 0.36 - i * 0.148;
        [-1, 1].forEach((side) => {
          const r = 0.7 + side * 0.052;
          g.save();
          g.translate(k * Math.cos(a) * r, Math.sin(a) * r);
          g.rotate(Math.atan2(-Math.cos(a), k * Math.sin(a)) + k * side * 0.55);
          g.beginPath();
          g.ellipse(0, 0, 0.076 - i * 0.002, 0.03, 0, 0, 6.3);
          g.fill();
          g.restore();
        });
      }
    });

    // Lotus: clear silver petals laid over one another
    [[-1.33, 0.24], [1.33, 0.24], [-0.98, 0.27], [0.98, 0.27], [-0.5, 0.3], [0.5, 0.3], [0, 0.33]].forEach(([turn, long]) => {
      g.save();
      g.translate(0, -0.12);
      g.rotate(turn);
      g.beginPath();
      g.ellipse(0, -long * 0.86, 0.135, long * 0.62, 0, 0, 6.3);
      g.fillStyle = 'rgba(176, 190, 214, 0.36)';
      g.fill();
      g.strokeStyle = '#dfe6f2';
      g.lineWidth = 0.022;
      g.stroke();
      g.restore();
    });
    g.strokeStyle = 'rgba(240, 245, 252, 0.8)';
    g.lineWidth = 0.007;
    [-0.6, 0, 0.6].forEach((turn) => {
      g.beginPath();
      g.ellipse(0, -0.36, 0.2, 0.07, turn, 0, 6.3);
      g.stroke();
    });

    // Shield
    const shield = (s) => {
      g.beginPath();
      g.moveTo(-0.255 * s, -0.29 - 0.05 * (s - 1));
      g.quadraticCurveTo(-0.12 * s, -0.275, 0, -0.33 * s);
      g.quadraticCurveTo(0.12 * s, -0.275, 0.255 * s, -0.29 - 0.05 * (s - 1));
      g.quadraticCurveTo(0.2 * s, -0.12, 0.235 * s, 0.06);
      g.quadraticCurveTo(0.2 * s, 0.24, 0, 0.32 * s);
      g.quadraticCurveTo(-0.2 * s, 0.24, -0.235 * s, 0.06);
      g.quadraticCurveTo(-0.2 * s, -0.12, -0.255 * s, -0.29 - 0.05 * (s - 1));
    };
    shield(1);
    g.fillStyle = shade(-0.2, -0.3, 0.2, 0.3, ['#fbe29a', '#b98a35', '#f6d98c', '#a67a2c']);
    g.fill();
    shield(0.86);
    g.fillStyle = shade(-0.16, -0.28, 0.18, 0.24, ['#e2463c', '#b51c22', '#d8342f', '#8f1219']);
    g.fill();
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const write = (t, x, y, size, font, ink) => {
      // Text is set at a hundred units, or the browser rounds its size away
      g.save();
      g.translate(x, y);
      g.scale(size / 100, size / 100);
      g.font = font.replace('$', '100px');
      g.fillStyle = ink;
      g.fillText(t, 0, 0);
      g.restore();
    };
    write('25', 0, -0.11, 0.25, '400 $ "Times New Roman", serif', '#f8e6b8');
    write('YEARS OF', 0, 0.035, 0.042, '700 $ Georgia, serif', '#f3d9a0');

    // Ribbon with folded ends
    const gold = shade(-0.5, 0, 0.5, 0, ['#c08a34', '#f7dd97', '#c9973f', '#f9e6ab', '#c08a34']);
    [-1, 1].forEach((k) => {
      path([[k * 0.2, 0.16], [k * 0.36, 0.2], [k * 0.46, 0.17], [k * 0.445, 0.235], [k * 0.51, 0.29], [k * 0.36, 0.3], [k * 0.2, 0.25]]);
      g.fillStyle = gold;
      g.fill();
      path([[k * 0.2, 0.25], [k * 0.29, 0.17], [k * 0.3, 0.27]]);
      g.fillStyle = '#8a5f22';
      g.fill();
    });
    g.beginPath();
    g.moveTo(-0.31, 0.075);
    g.quadraticCurveTo(0, 0.155, 0.31, 0.075);
    g.lineTo(0.29, 0.19);
    g.quadraticCurveTo(0, 0.265, -0.29, 0.19);
    g.closePath();
    g.fillStyle = gold;
    g.fill();
    /* Letters one by one along a circle of radius r whose centre is at (0, cy). */
    const curved = (t, cy, r, size, font, ink, gap, down = false) => {
      g.save();
      g.font = font.replace('$', '100px');
      const wide = [...t].map((c) => (g.measureText(c).width * size) / 100 + gap);
      let at = -wide.reduce((a, b) => a + b, 0) / 2;
      g.restore();
      [...t].forEach((c, i) => {
        const a = (at + wide[i] / 2) / r;
        at += wide[i];
        g.save();
        g.translate(Math.sin(a) * r, cy + (down ? 1 : -1) * Math.cos(a) * r);
        g.rotate(down ? -a : a);
        write(c, 0, 0, size, font, ink);
        g.restore();
      });
    };
    curved('ACADEMIC EXCELLENCE', -0.85, 1.018, 0.043, '700 $ Georgia, serif', '#6b4517', 0, true);
    curved('PRAGNANAM BRAHMA', 1.62, 1.2, 0.07, '700 $ Georgia, serif', '#e9dccb', 0.002);

    // Polished steel letters, catching red from the seats opposite
    write('ANITS', 0.008, 0.622, 0.226, '900 $ "Arial Black", Arial, sans-serif', '#1c2947');
    write('ANITS', 0, 0.614, 0.226, '900 $ "Arial Black", Arial, sans-serif', shade(0, -50, 0, 50, ['#f6f7f9', '#e0484a', '#f4eeee', '#c92f38', '#e9ecf0']));
    curved('Silver Jubilee', -0.2, 1.03, 0.115, 'italic 400 $ "Segoe Script", "Brush Script MT", Georgia, serif', '#e8d9cf', 0, true);
    g.fillStyle = '#dfe5ee';
    [[-0.945, 0], [0.945, 0], [0, 0.955]].forEach(([x, y]) => {
      g.beginPath();
      g.arc(x, y, 0.014, 0, 6.3);
      g.fill();
    });
  });
