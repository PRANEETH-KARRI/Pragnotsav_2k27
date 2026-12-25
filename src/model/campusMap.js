import { Vector3 } from 'three';

/*
 * A printable campus map (A4 landscape, 300 dpi) drawn over the model seen from
 * straight above. North is up, as on a street map: +z is north, -x is east.
 * Run from the dev page only: drawMap(window.__model.stage, logoImage).
 */
const W = 3508;
const H = 2480;
const M = 2340; // the square map picture
const NAVY = '#14233f';
const FONT = '"Segoe UI", Arial, sans-serif';

const rect = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
// [name, colour, roof height, outline, label spot]
const BLOCKS = [
  ['CSE', '#e8641b', 18, rect(-60.5, -8.5, -89.5, -43.5), [-34.5, -66.5]],
  ['ECE', '#7b35c9', 18, rect(8.5, 60.5, -89.5, -43.5), [34.5, -66.5]],
  ['CHEM', '#e02868', 18, rect(-60.5, -8.5, -148.5, -102.5), [-34.5, -125.5]],
  ['EEE', '#2a35d1', 18, rect(8.5, 60.5, -148.5, -102.5), [34.5, -125.5]],
  ['MECH', '#a8641c', 18, [[-58.5, -160], [-36.5, -160], [-36.5, -180], [36.5, -180], [36.5, -160], [58.5, -160], [58.5, -208.5], [-58.5, -208.5]], [0, -194]],
  ['Admin block', '#1f4fa6', 20, [[-58.5, 15.5], [58.5, 15.5], [58.5, -35.5], [36.5, -35.5], [36.5, -15], [-36.5, -15], [-36.5, -35.5], [-58.5, -35.5]], [0, 1]],
  ['IT (G)', '#0c8577', 30.4, [[81.9, -165], [106.4, -165], [106.4, -236.2], [75.9, -236.2], [75.9, -223.6], [81.9, -223.6]], [95, -216]],
  ['CSD (I)', '#0c8577', 34.6, [[106.4, -165], [123.2, -165], [123.2, -155.4], [133.8, -155.4], [133.8, -165], [145.6, -165], [145.6, -236.2], [122.6, -236.2], [122.6, -180.2], [106.4, -180.2]], [128, -172.5]],
  ['Hospital', '#178a43', 27, rect(-214.5, -101.5, -114.5, 70.5), [-158, -20]],
  ['Civil (H)', '#5b6b84', 29.8, rect(84, 145.6, -286.6, -255.1), [115, -271]],
];
const OPEN = [
  ['Ground', [16, 64]],
  ['Open air auditorium', [58, 80]],
  ['Main gate', [-53, 108]],
  ['Shops', [-74, 58]],
  ['Amphitheatre', [-21, -166]],
  ['Playground', [186, -62]],
  ['Basketball court', [97, -121]],
  ['Canteen', [121, -247]],
  ['Back gate', [67, -306]],
  ['Incubation Centre', [24, -343]],
  ['Dining room', [24, -361]],
  ['Bus parking', [66, -392]],
  ['To the hospital', [-50, -331]],
];
// [name, spot, turned to run north-south]
const ROADS = [
  ['NRI Medical College Road', [110, 130], false],
  ['NRI College Road', [-91, -160], true],
  ['Double road', [-53, 62], true],
];

export function drawMap(stage, logo) {
  const { camera, world, draw, sharpness } = stage.explore;
  // A far, narrow lens is as good as flat; keep haze and depth out of its way
  const pin = (obj, key, value) => Object.defineProperty(obj, key, { get: () => value, set: () => {}, configurable: true });
  pin(world.parent.fog, 'density', 0);
  pin(camera, 'near', 1500);
  // Roof boards face the other way; the map has its own names
  world.children.forEach((o) => {
    if (o.isMesh && o.geometry.type === 'PlaneGeometry' && o.position.y > 14 && o.position.y < 40) o.visible = false;
  });
  // Shadows right to the edges of the picture
  const sun = world.parent.children.find((o) => o.isDirectionalLight);
  Object.assign(sun.shadow.camera, { left: -390, right: 390, top: 340, bottom: -470 });
  sun.shadow.camera.updateProjectionMatrix();
  stage.setTheme('light');
  sharpness(1);
  stage.resize(M, M);
  camera.fov = (2 * Math.atan(300 / 2000) * 180) / Math.PI;
  camera.position.set(-5, 2000, -137);
  camera.up.set(0, 0, 1);
  camera.lookAt(-5, 0, -137);
  camera.updateProjectionMatrix();
  draw('day');

  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, W, H);
  const X0 = 70;
  const Y0 = 70;
  g.save();
  g.filter = 'brightness(1.42) saturate(0.92)';
  g.drawImage(document.getElementById('stage'), X0, Y0, M, M);
  g.restore();

  const v = new Vector3();
  const at = (x, z, y = 0) => {
    v.set(x, y, z).project(camera);
    return [X0 + ((v.x + 1) / 2) * M, Y0 + ((1 - v.y) / 2) * M];
  };
  g.save();
  g.beginPath();
  g.rect(X0, Y0, M, M);
  g.clip();
  BLOCKS.forEach(([, colour, y, shape]) => {
    g.beginPath();
    shape.forEach(([x, z], i) => g[i ? 'lineTo' : 'moveTo'](...at(x, z, y)));
    g.closePath();
    g.globalAlpha = 0.42;
    g.fillStyle = colour;
    g.fill();
    g.globalAlpha = 1;
    g.lineWidth = 9;
    g.lineJoin = 'round';
    g.strokeStyle = colour;
    g.stroke();
  });
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const tag = (text, [px, py], size, back, ink) => {
    g.font = `700 ${size}px ${FONT}`;
    const w = g.measureText(text).width + size * 0.9;
    const h = size * 1.55;
    g.fillStyle = back;
    g.beginPath();
    g.roundRect(px - w / 2, py - h / 2, w, h, size * 0.28);
    g.fill();
    g.fillStyle = ink;
    g.fillText(text, px, py + size * 0.04);
  };
  BLOCKS.forEach(([name, colour, y, , spot]) => tag(name, at(...spot, y), name.length > 8 ? 46 : 58, colour, '#ffffff'));
  OPEN.forEach(([name, spot]) => tag(name, at(...spot), 40, '#ffffff', NAVY));
  ROADS.forEach(([name, spot, turned]) => {
    g.save();
    g.translate(...at(...spot));
    if (turned) g.rotate(-Math.PI / 2);
    g.font = `700 38px ${FONT}`;
    g.lineWidth = 9;
    g.lineJoin = 'round';
    g.strokeStyle = 'rgba(20, 24, 32, 0.85)';
    g.strokeText(name, 0, 0);
    g.fillStyle = '#ffffff';
    g.fillText(name, 0, 0);
    g.restore();
  });
  g.restore();
  g.lineWidth = 6;
  g.strokeStyle = NAVY;
  g.strokeRect(X0, Y0, M, M);

  // --- Side panel ---------------------------------------------------------------
  const L = X0 + M + 90;
  const R = W - 80;
  g.textAlign = 'left';
  const lh = 250;
  g.drawImage(logo, L, 84, (lh * logo.width) / logo.height, lh);
  g.fillStyle = NAVY;
  g.font = `800 112px ${FONT}`;
  g.fillText('Campus map', L, 462);
  g.font = `500 44px ${FONT}`;
  g.fillText('Anil Neerukonda Institute of', L, 566);
  g.fillText('Technology & Sciences', L, 624);
  g.fillText('Sangivalasa, Visakhapatnam', L, 690);
  g.fillStyle = '#c9d2df';
  g.fillRect(L, 760, R - L, 4);

  let y = 838;
  const head = (text) => {
    g.fillStyle = NAVY;
    g.font = `800 52px ${FONT}`;
    g.fillText(text, L, y);
    y += 82;
  };
  const row = (colour, text) => {
    g.fillStyle = colour;
    g.beginPath();
    g.roundRect(L, y - 24, 48, 48, 9);
    g.fill();
    g.fillStyle = NAVY;
    g.font = `500 43px ${FONT}`;
    g.fillText(text, L + 76, y + 7);
    y += 71;
  };
  head('Departments');
  [['CSE', 'Computer Science (CSE)'], ['ECE', 'Electronics (ECE)'], ['EEE', 'Electrical (EEE)'], ['CHEM', 'Chemical (CHEM)'], ['MECH', 'Mechanical (MECH)'], ['IT (G)', 'IT (G) and CSD (I)'], ['Civil (H)', 'Civil (H)']].forEach(([k, text]) =>
    row(BLOCKS.find((b) => b[0] === k)[1], text)
  );
  y += 24;
  head('Other buildings');
  row(BLOCKS[5][1], 'Admin block');
  row(BLOCKS[8][1], 'Hospital');
  y += 24;
  head('Way in');
  g.font = `500 43px ${FONT}`;
  ['Enter at the main gate from', 'NRI Medical College Road.', 'The double road leads to the', 'admin block. MECH faces it,', 'at the end of the straight road.'].forEach((line) => {
    g.fillText(line, L, y);
    y += 60;
  });

  // North arrow
  const nx = L + 90;
  const ny = 2250;
  g.beginPath();
  g.moveTo(nx, ny - 118);
  g.lineTo(nx + 58, ny + 62);
  g.lineTo(nx, ny + 24);
  g.lineTo(nx - 58, ny + 62);
  g.closePath();
  g.fillStyle = NAVY;
  g.fill();
  g.textAlign = 'center';
  g.font = `800 60px ${FONT}`;
  g.fillText('N', nx, ny + 112);
  g.textAlign = 'left';
  g.font = `500 40px ${FONT}`;
  g.fillText('Drawn from a 3D model.', nx + 130, ny - 10);
  g.fillText('Not to exact scale.', nx + 130, ny + 46);
  return c;
}
