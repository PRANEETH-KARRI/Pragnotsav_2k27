import { rand, canvasTexture } from '../kit/campusKit.js';
import { makeEmblem } from '../kit/emblem.js';

/* Boards and signs for gateYard.js, all drawn by code. */
const FONT = 'Arial, sans-serif';
const text = (g, t, x, y, size, ink, wide, { weight = 800, align = 'center', font = FONT } = {}) => {
  g.font = `${weight} ${size}px ${font}`;
  g.fillStyle = ink;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillText(t, x, y, wide);
};

const lotus = (g, x, y, r, ink, width) => {
  g.strokeStyle = ink;
  g.lineWidth = width;
  for (let i = -4; i <= 4; i += 1) {
    const a = i * 0.36;
    g.beginPath();
    g.ellipse(x + Math.sin(a) * r * 0.55, y - Math.cos(a) * r * 0.5, r * 0.24, r * 0.5, a, 0, 6.3);
    g.stroke();
  }
};

/* The long blue board over the gate, as seen from the road outside. */
export const makeGateBoard = () =>
  canvasTexture(2048, 334, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, w, h);
    sky.addColorStop(0, '#79c3e6');
    sky.addColorStop(0.5, '#a5d8ee');
    sky.addColorStop(1, '#6fb6dd');
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i += 1) {
      g.fillStyle = 'rgba(255,255,255,0.05)';
      g.beginPath();
      g.ellipse(rand(300, w), rand(0, h), rand(60, 260), rand(14, 50), rand(-0.3, 0.3), 0, 6.3);
      g.fill();
    }
    g.fillStyle = '#26356f';
    g.beginPath();
    g.roundRect(92, 26, 282, 282, 30);
    g.fill();
    g.drawImage(makeEmblem().image, 104, 38, 258, 258);
    text(g, 'ANIL NEERUKONDA', 1010, 66, 98, '#cf3a34', 1040);
    text(g, 'INSTITUTE OF TECHNOLOGY & SCIENCES (A)', 1010, 146, 52, '#c23b36', 1080);
    text(g, 'Permanently affiliated to Andhra University, Approved by AICTE & Accredited by NAAC with A+ Grade', 1010, 199, 27, '#2b3f7d', 1180, { weight: 600 });
    text(g, 'Accredited by NBA (B.Tech - ECE, EEE, CSE, IT, MECH, Civil & Chemical)', 1010, 235, 27, '#2b3f7d', 1040, { weight: 600 });
    text(g, 'EAPCET CODE : ANIL', 760, 288, 34, '#22356f', 420, { weight: 700 });
    text(g, 'www.anits.edu.in', 1250, 288, 38, '#22356f', 420, { weight: 700 });
    lotus(g, 1800, 142, 104, '#2f4697', 7);
    text(g, 'PRAGNANAM BRAHMA', 1800, 196, 25, '#2f4697', 300, { weight: 700, font: 'Georgia, serif' });
    text(g, 'ANITS', 1800, 262, 86, '#283f93', 320, { font: 'Georgia, serif' });
  });

/* The tall guide board at the corner of the fence. */
export const makeTotem = () =>
  canvasTexture(560, 1640, (g, w, h) => {
    g.fillStyle = '#1b93a4';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#157f90';
    g.fillRect(0, 0, 16, h);
    g.fillRect(w - 16, 0, 16, h);
    g.fillStyle = '#16305c';
    g.beginPath();
    g.ellipse(w / 2, 62, 120, 46, 0, 0, 6.3);
    g.fill();
    lotus(g, w / 2, 82, 44, '#dfe9f5', 4);
    [
      ['ANITS CIVIL BLOCK', 'ANITS LIBRARY', -1],
      ['CSD / AI & ML BLOCK', '', -1],
      ['IT & CYBER SECURITY BLOCK', '', -1],
      ['ANITS MECHANICAL BLOCK', 'FIRST RIGHT', 1],
      ['ANITS EEE BLOCK', 'SECOND RIGHT', 1],
      ['ANITS CHEMICAL ENGG BLOCK', 'SECOND RIGHT', 1],
      ['ANITS ECE BLOCK', 'THIRD RIGHT', 1],
      ['ANITS CSE BLOCK', 'THIRD RIGHT', 1],
      ['ANITS ADMIN BLOCK', 'FOURTH RIGHT', 1],
      ['', '', 0],
      ['FOOD COURT', '', -1],
    ].forEach(([name, more, way], i) => {
      const y = 134 + i * 134 + (i === 10 ? 12 : 0);
      g.fillStyle = '#0f6d7c';
      g.beginPath();
      g.roundRect(40, y + 7, w - 76, 108, 24);
      g.fill();
      const plate = g.createLinearGradient(0, y, 0, y + 106);
      plate.addColorStop(0, '#ffffff');
      plate.addColorStop(1, '#dfe4ea');
      g.fillStyle = plate;
      g.beginPath();
      g.roundRect(36, y, w - 76, 106, 24);
      g.fill();
      if (!way) return;
      // Arrow: up, then round the corner
      g.strokeStyle = '#1f2c66';
      g.lineWidth = 8;
      const ax = way < 0 ? 100 : 64;
      g.beginPath();
      g.moveTo(ax, y + 80);
      g.lineTo(ax, y + 42);
      g.lineTo(ax + way * 30, y + 42);
      g.moveTo(ax + way * 18, y + 29);
      g.lineTo(ax + way * 32, y + 42);
      g.lineTo(ax + way * 18, y + 55);
      g.stroke();
      const second = way < 0 && more;
      text(g, name, 126, y + (second ? 34 : more ? 40 : 54), i === 10 ? 46 : 35, '#1f2c66', 350, { align: 'left' });
      if (second) text(g, more, 126, y + 74, 33, '#1f2c66', 350, { align: 'left' });
      else if (more) text(g, more, w - 62, y + 84, 21, '#c8322c', 170, { align: 'right' });
    });
  });

/* Painted on the rounded end of the grey wall. */
export const makeFoodWall = () =>
  canvasTexture(768, 420, (g, w, h) => {
    g.fillStyle = '#dfe9ee';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#7db4d6';
    g.fillRect(0, 0, w, 40);
    g.fillRect(0, h - 74, w, 74);
    g.strokeStyle = '#a56a62';
    g.lineWidth = 26;
    g.beginPath();
    g.moveTo(180, 134);
    g.lineTo(70, 134);
    g.moveTo(108, 94);
    g.lineTo(60, 134);
    g.lineTo(108, 174);
    g.stroke();
    text(g, 'FOOD', 470, 138, 138, '#d9ac34', 500, { weight: 900 });
    g.fillStyle = '#3aa79c';
    g.fillRect(230, 226, 480, 10);
    for (let i = 0; i < 260; i += 1) {
      g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '120,120,116'},${rand(0.05, 0.28)})`;
      g.fillRect(rand(0, w), rand(0, h), rand(2, 22), rand(1, 8));
    }
  });

export const makeDiningSign = () =>
  canvasTexture(768, 300, (g, w, h) => {
    g.fillStyle = '#1f2f63';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#dfe5f2';
    g.lineWidth = 8;
    g.strokeRect(14, 14, w - 28, h - 28);
    text(g, 'DINING ROOM', w / 2, 116, 100, '#ffffff', w - 80);
    text(g, 'FIRST / SECOND FLOOR', w / 2, 212, 50, '#ffffff', w - 100, { weight: 700 });
  });

export const makeIncubation = () =>
  canvasTexture(1280, 280, (g, w, h) => {
    g.fillStyle = '#f0f1f4';
    g.fillRect(0, 0, w, h);
    lotus(g, 118, 150, 86, '#33499a', 6);
    text(g, 'ANITS', 118, 226, 46, '#33499a', 190, { font: 'Georgia, serif' });
    text(g, "INSTITUTION'S INNOVATION COUNCIL, IIC", 700, 92, 62, '#2f3f8f', 900);
    text(g, 'INCUBATION CENTER', 700, 166, 66, '#2f3f8f', 900);
    text(g, 'Anil Neerukonda Institute of Technology & Sciences', 700, 228, 30, '#4a558a', 860, { weight: 600 });
  });

export const makeGlassName = () =>
  canvasTexture(640, 200, (g, w, h) => {
    g.fillStyle = '#2b3f86';
    g.fillRect(0, 0, w, h);
    text(g, 'INCUBATION', w / 2, 66, 74, '#ffffff', w - 50);
    text(g, 'CENTER', w / 2, 142, 60, '#ffffff', w - 50);
  });

/* Notice over the guard's window: only its lines. */
export const makeGuardNotice = () =>
  canvasTexture(420, 330, (g, w, h) => {
    g.fillStyle = '#e4e4ec';
    g.fillRect(0, 0, w, h);
    lotus(g, 52, 58, 34, '#4a5a9c', 3);
    g.fillStyle = '#8a3a4a';
    g.fillRect(100, 34, 280, 13);
    for (let i = 0; i < 8; i += 1) {
      g.fillStyle = i === 4 ? '#8a3a4a' : '#7b84a8';
      const l = [270, 300, 150, 230, 190, 160, 220, 200][i];
      g.fillRect(w / 2 - l / 2, 88 + i * 26, l, 8);
    }
  });

/* Back of a college bus: the society's name, no number plate and no maker. */
export const makeBusBack = () =>
  canvasTexture(640, 190, (g, w, h) => {
    g.fillStyle = '#e3a312';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#8a1f1c';
    g.fillRect(0, 12, w, 9);
    text(g, 'ANIL NEERUKONDA', w / 2, 62, 40, '#29408c', w - 60);
    text(g, 'EDUCATIONAL SOCIETY', w / 2, 106, 36, '#29408c', w - 60);
    text(g, 'ANITS, SANGIVALASA', w / 2, 146, 25, '#29408c', w - 60, { weight: 700 });
    text(g, 'STOP', 58, 172, 24, '#b3221d', 80);
    text(g, 'PROCEED', w - 70, 172, 22, '#2f7a52', 110);
  });

/* Chain link: one tile of wire on nothing. */
export const makeChainLink = () => {
  const map = canvasTexture(
    128,
    128,
    (g, w, h) => {
      g.clearRect(0, 0, w, h);
      g.strokeStyle = '#a8a08c';
      g.lineWidth = 6;
      [[0, 64, 64, 0], [64, 0, 128, 64], [128, 64, 64, 128], [64, 128, 0, 64]].forEach(([a, b, c, d]) => {
        g.beginPath();
        g.moveTo(a, b);
        g.lineTo(c, d);
        g.stroke();
      });
    },
    { repeat: [1, 1] }
  );
  return map;
};
