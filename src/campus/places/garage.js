import { canvasTexture } from '../kit/campusKit.js';

/* The Mechanical Garage, painted parts: its roller shutter and the cut-out sign. */

const cog = (g, x, y, r, teeth, ink, hole = 0.42) => {
  g.fillStyle = ink;
  g.beginPath();
  for (let i = 0; i < teeth * 4; i += 1) {
    const a = (i / (teeth * 4)) * Math.PI * 2;
    const d = i % 4 < 2 ? r : r * 0.8;
    g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  g.closePath();
  g.moveTo(x + r * hole, y);
  g.arc(x, y, r * hole, 0, Math.PI * 2, true);
  g.fill('evenodd');
};

/* Green slats, with the front of a jeep painted over the right half. */
export const makeShutter = () =>
  canvasTexture(1024, 896, (g, w, h) => {
    g.fillStyle = '#2e8a55';
    g.fillRect(0, 0, w, h);
    const [x0, x1] = [w * 0.44, w * 0.975];
    const u = (t) => x0 + (x1 - x0) * t;
    const v = (t) => h * t;
    const block = (a, b, c, d, ink) => {
      g.fillStyle = ink;
      g.fillRect(u(a), v(b), u(c) - u(a), v(d) - v(b));
    };
    const shape = (points, ink) => {
      g.fillStyle = ink;
      g.beginPath();
      points.forEach(([a, b]) => g.lineTo(u(a), v(b)));
      g.fill();
    };
    block(0.0, 0.14, 1, 0.8, '#c9c2b6'); // body and windscreen frame
    block(0.1, 0.17, 1, 0.38, '#8a8782'); // glass
    shape([[0.08, 0.17], [0.12, 0.17], [0.14, 0.36], [0.36, 0.3], [1, 0.3], [1, 0.315], [0.38, 0.315], [0.18, 0.4], [0.08, 0.38]], '#26282a');
    shape([[0.0, 0.42], [1, 0.36], [1, 0.43], [0.0, 0.47]], '#e3ddd1');
    block(0.0, 0.47, 1, 0.71, '#d9cfc0'); // grille
    block(0.3, 0.46, 0.5, 0.535, '#d29a1f'); // the yellow lamp
    g.strokeStyle = '#3a3835';
    g.lineWidth = 4;
    g.strokeRect(u(0.3), v(0.46), u(0.5) - u(0.3), v(0.535) - v(0.46));
    g.fillStyle = '#b8b2a8';
    g.beginPath();
    g.ellipse(u(0.75), v(0.615), (u(1) - u(0)) * 0.115, v(0.08), 0, 0, 6.3);
    g.fill();
    g.stroke();
    [0.58, 0.68, 0.78, 0.88, 0.97].forEach((a) => {
      g.fillStyle = '#2b2b2c';
      g.beginPath();
      g.roundRect(u(a), v(0.465), (u(1) - u(0)) * 0.05, v(0.13), 8);
      g.fill();
    });
    shape([[0.0, 0.55], [0.26, 0.5], [0.42, 0.62], [0.42, 0.71], [0.0, 0.71]], '#cfc5b6');
    block(0.02, 0.71, 1, 0.8, '#4a4643'); // bumper
    block(-0.06, 0.64, 0.26, 0.9, '#2f2d2e'); // tyre, past the edge of the body
    for (let i = 0; i < 9; i += 1) shape([[-0.06, 0.65 + i * 0.028], [0.26, 0.64 + i * 0.028], [0.26, 0.648 + i * 0.028], [-0.06, 0.658 + i * 0.028]], '#5a5654');
    block(-0.14, 0.29, 0.02, 0.37, '#2b2826'); // mirror
    // The slats run over everything
    for (let y = 0; y < h; y += 19) {
      g.fillStyle = 'rgba(8, 26, 18, 0.34)';
      g.fillRect(0, y, w, 4);
      g.fillStyle = 'rgba(255, 255, 255, 0.13)';
      g.fillRect(0, y + 6, w, 4);
    }
    g.fillStyle = '#1f6f43';
    g.fillRect(0, 0, 16, h);
    g.fillRect(w - 16, 0, 16, h);
  });

/* Letters, gears and tools cut out of sheet; everything else is see-through. */
export const makeGarageSign = () =>
  canvasTexture(1024, 512, (g, w) => {
    const c = w / 2;
    // Tools and wheels standing on the arch
    const bar = (x, y, long, thick, turn, ink, head) => {
      g.save();
      g.translate(x, y);
      g.rotate(turn);
      g.fillStyle = ink;
      g.fillRect(-thick / 2, -long / 2, thick, long);
      head?.();
      g.restore();
    };
    bar(70, 128, 150, 22, -0.42, '#e2a51e', () => {
      g.fillRect(-34, -92, 68, 46); // piston
      g.fillStyle = '#7c5a10';
      g.fillRect(-34, -80, 68, 6);
      g.fillRect(-34, -66, 68, 6);
      g.fillStyle = '#e2a51e';
      g.beginPath();
      g.arc(0, 74, 25, 0, 6.3);
      g.fill();
    });
    bar(122, 108, 160, 24, -0.36, '#97322d', () => {
      g.fillRect(-26, -96, 52, 24);
      g.fillRect(-26, -96, 18, 50);
    });
    cog(g, 240, 128, 62, 10, '#dca123');
    cog(g, 372, 94, 70, 11, '#8f2f2d');
    cog(g, 668, 100, 52, 9, '#dca123');
    cog(g, 812, 116, 86, 13, '#3f4f9c');
    bar(918, 130, 170, 18, 0.42, '#8f3a2c', () => {
      g.fillStyle = '#b9bcc2';
      g.fillRect(-44, -98, 88, 34);
    });
    bar(972, 160, 150, 20, 0.62, '#8f3a2c', () => {
      g.beginPath();
      g.arc(0, -78, 30, -0.9, 4.04);
      g.fill();
    });
    // Plate with the name of the college
    g.fillStyle = '#f2f4f7';
    g.fillRect(c - 62, 12, 124, 132);
    g.strokeStyle = '#6f7f9c';
    g.lineWidth = 5;
    g.strokeRect(c - 62, 12, 124, 132);
    g.strokeStyle = '#2f5ba8';
    for (let i = 0; i < 5; i += 1) {
      g.beginPath();
      g.ellipse(c + (i - 2) * 15, 66 + Math.abs(i - 2) * 6, 12, 24, (i - 2) * 0.35, 0, 6.3);
      g.stroke();
    }
    g.fillStyle = '#2f5ba8';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '800 30px Arial, sans-serif';
    g.fillText('ANITS', c, 122);
    const letter = (t, x, y, size, turn) => {
      g.save();
      g.translate(x, y);
      g.rotate(turn);
      g.font = `900 ${size}px Arial, sans-serif`;
      g.fillStyle = '#5d625f';
      g.fillText(t, 4, 5);
      g.fillStyle = '#f4f4ef';
      g.fillText(t, 0, 0);
      g.restore();
    };
    const word = 'MECHANICAL';
    const R = 640;
    const wide = [1.2, 0.98, 1.02, 1.02, 1.04, 1.04, 0.5, 1.02, 1.04, 0.9];
    const all = wide.reduce((a, b) => a + b, 0);
    let at = 0;
    [...word].forEach((t, i) => {
      const a = ((at + wide[i] / 2) / all - 0.5) * 1.42;
      at += wide[i];
      letter(t, c + Math.sin(a) * R, 852 - Math.cos(a) * R, 116, a);
    });
    [...'GARAGE'].forEach((t, i) => letter(t, c - 218 + i * 88, 400, 100, 0));
    cog(g, c, 312, 26, 8, '#c56a2a');
    bar(c + 34, 300, 60, 9, 0.8, '#8f2f2d');
  });
