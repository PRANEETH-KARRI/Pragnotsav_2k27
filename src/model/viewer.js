import { Vector3 } from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createCampusScene } from '../components/intro/campusScene.js';

/*
 * The campus as a model to look round: the same scene as the intro, with a
 * free camera and name tags. Opened through /model.html, not part of the site.
 */
const PLACES = [
  ['Admin block', 0, 36, 10],
  ['MECH', 0, 24, -178],
  ['CSE', -34.5, 24, -66.5],
  ['ECE', 34.5, 24, -66.5],
  ['CHEM', -34.5, 24, -125.5],
  ['EEE', 34.5, 24, -125.5],
  ['Block G, IT', 95.5, 35, -200],
  ['Block I, CSE Data Science', 134, 38, -200],
  ['Block H, Civil', 115, 36, -270],
  ['Canteen', 126, 10, -253, true],
  ['Hospital', -158, 36, -10],
  ['Ground', 16, 3, 64, true],
  ['Open air auditorium', 64, 12, 60, true],
  ['Main gate', -53, 13, 100, true],
  ['Double road', -53, 5, 50, true],
  ['Shops', -72, 8, 58, true],
  ['Vinayaka shrine', -56, 8, 18, true],
  ['Garden', 14, 7, -26, true],
  ['Playground', 186, 4, -62, true],
  ['Basketball court', 94.6, 6, -121, true],
  ['Main panel room', 77, 12, -41, true],
  ['Walkway', 0, 5, -52, true],
  ['Amphitheatre', -21, 7, -162, true],
  ['Mechanical Garage', 32.5, 7.5, -168, true],
  ['Back gate', 66.9, 12, -304, true],
  ['Dining room', 51, 14.5, -366, true],
  ['Incubation Centre', 46, 8, -348, true],
  ['Bus parking', 62, 8, -362, true],
  ['To the hospital', 22, 6, -335, true],
];
const VIEWS = {
  whole: [[-190, 215, 300], [0, 0, -25]],
  top: [[0, 520, -29.5], [0, 0, -30]],
  drone: [[0, 50, -22], [0, 4, -172]],
  mech: [[0, 27, -112], [0, 8, -182]],
  front: [[-84, 24, 172], [-14, 8, 6]],
  gate: [[-51, 2.6, 129], [-51, 4.6, 100]],
  entry: [[-52.4, 2.4, 91], [-55, 2.9, 42]],
  shops: [[-57.5, 2.4, 57], [-70.5, 3.2, 47]],
  shrine: [[-56, 2.6, 23.4], [-56, 2.6, 17]],
  entrance: [[0, 14, 66], [0, 12, 13]],
  lobby: [[2.2, 3.4, 13.5], [0.2, 3, 2]],
  ground: [[-1, 3.4, 27.5], [5, 3.3, 45]],
  openstage: [[40, 5.2, 44], [62.5, 4, 60]],
  adminside: [[13.5, 3.2, 24.5], [40, 3.1, 16.5]],
  lawn: [[-49, 2.6, 66], [-31, 4.2, 47]],
  adminback: [[0, 2.5, -43.5], [0, 2.4, -20]],
  garden: [[-2.2, 2.6, -26.5], [14, 2.5, -25]],
  cseside: [[-0.9, 2.6, -31.5], [-20, 2.55, -26]],
  shiva: [[7.6, 2.0, -25.2], [13.4, 1.6, -24.3]],
  eceroad: [[2.4, 2.5, -38.4], [22, 2.45, -37.4]],
  panel: [[45, 2.6, -37.6], [60, 3.1, -38]],
  sideroad: [[67.2, 2.7, -42], [66.4, 3, -70]],
  adminwall: [[67.4, 2.6, -30], [66.2, 3.1, -5]],
  walkway: [[0.6, 2.4, -34], [-0.2, 3.6, -62]],
  cse: [[2.7, 2.3, -67.6], [-8, 5.6, -66.6]],
  ece: [[-2.3, 2.3, -67.6], [8, 5.6, -66.4]],
  chem: [[2.3, 2.3, -119.5], [-8, 5.4, -126.5]],
  eee: [[-2.2, 2.3, -119.5], [8, 5.4, -126.5]],
  lane: [[1, 2.4, -96], [20, 3.6, -96.4]],
  track: [[-1, 2.4, -96], [-20, 3.8, -96.5]],
  mechfront: [[0.2, 2.5, -157.5], [-0.3, 7.2, -178.5]],
  amphi: [[-4.2, 2.5, -169.6], [-24, 4.6, -167.6]],
  seats: [[-21.8, 3.2, -173.4], [-21.8, 5, -155]],
  groad: [[4.6, 2.5, -154.2], [30, 5.2, -157.2]],
  hub: [[18, 2.8, -166], [34, 2.9, -172.6]],
  court: [[84, 3.2, -145.8], [95.4, 2.6, -121]],
  jubilee: [[-21.6, 3.7, -168.4], [-21.6, 3.6, -174.8]],
  garage: [[33.2, 2.5, -157.5], [32.2, 3.6, -168.2]],
  iway: [[71.4, 2.5, -147.6], [96, 4.4, -152.6]],
  iblock: [[84, 2.6, -147.2], [121, 14, -162]],
  gside: [[66.8, 2.6, -159.2], [75.6, 6.6, -190]],
  itfront: [[63.8, 2.5, -204], [82.6, 8.4, -201.8]],
  itend: [[73.6, 2.5, -161.3], [81.8, 7, -190]],
  mechside: [[70.6, 2.5, -198.4], [57.4, 6.2, -197.6]],
  mechback: [[65, 2.5, -217.9], [46.2, 7, -210.2]],
  canteenway: [[74.2, 2.6, -242.6], [112, 8.4, -243.4]],
  itcourt: [[108.4, 2.6, -248.6], [116.6, 10, -205]],
  canteen: [[117.6, 2.5, -242.2], [126.6, 5.4, -255.4]],
  gap: [[75, 2.7, -241.5], [105, 7, -255.1]],
  civil: [[69.2, 2.5, -281.4], [84.4, 7.4, -266]],
  bikelane: [[79, 2.6, -292.6], [110, 5.6, -291]],
  rear: [[72, 2.6, -236.4], [55, 9, -257]],
  exitroad: [[67.2, 2.5, -225], [68.6, 7, -281]],
  exitgate: [[67.2, 2.5, -281.6], [66.9, 5.2, -303.4]],
  outgate: [[68.6, 2.4, -328], [67.6, 6.0, -303.4]],
  busyard: [[64.7, 2.4, -327], [60.6, 6.2, -352.4]],
  dining: [[71.5, 2.4, -321], [52, 6.8, -343]],
  incubation: [[60.4, 2.5, -349.2], [44, 3.4, -351.6]],
  medical: [[50.6, 2.5, -331.8], [10, 4.4, -334.4]],
  creamside: [[66.6, 2.4, -327], [73.4, 6.6, -345.4]],
  guide: [[65.2, 2.4, -325.6], [74.8, 5.4, -317.2]],
  around: [[66.5, 2.6, -331.4], [66.53, 2.66, -330.8]], // standing still, looking all the way round
  toadmin: [[66.4, 2.4, -157.8], [66.7, 4.5, -127]],
};

const $ = (id) => document.getElementById(id);
const canvas = $('stage');
const HELP = $('help').textContent;

async function start() {
  const logo = new Image();
  // Not decode(): browsers put that off while the tab is not on screen
  await new Promise((resolve, reject) => {
    logo.onload = resolve;
    logo.onerror = reject;
    logo.src = '/assets/anits-logo.webp';
  });
  await new Promise((r) => setTimeout(r, 30)); // let the waiting message paint

  const size = () => [window.innerWidth, window.innerHeight];
  const [width, height] = size();
  const stage = await createCampusScene({ canvas, width, height, dpr: window.devicePixelRatio || 1, mobile: Math.min(width, height) < 600, logo, surroundings: true });
  const { camera, draw, sharpness } = stage.explore;
  stage.setTheme('light');

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.09;
  controls.minDistance = 6;
  controls.maxDistance = 620;
  controls.maxPolarAngle = Math.PI / 2 - 0.035;
  controls.autoRotateSpeed = 0.7;
  controls.zoomToCursor = true;

  const tags = PLACES.map(([name, x, y, z, open]) => {
    const el = document.createElement('span');
    el.textContent = name;
    if (open) el.className = 'open';
    $('names').append(el);
    return { el, at: new Vector3(x, y, z) };
  });
  const p = new Vector3();
  const placeTags = () => {
    const [w, h] = size();
    const taken = [];
    // Down at road level, only name what is near: the rest is behind a building
    const reach = camera.position.y < 30 ? 90 : Infinity;
    tags.forEach((tag) => {
      const { el, at } = tag;
      p.copy(at).project(camera);
      const seen = p.z < 1 && Math.abs(p.x) < 1.05 && Math.abs(p.y) < 1.05 && camera.position.distanceTo(at) < reach;
      el.style.visibility = seen ? 'visible' : 'hidden';
      if (!seen) return;
      tag.w ||= el.offsetWidth;
      tag.h ||= el.offsetHeight;
      const x = ((p.x + 1) / 2) * w - tag.w / 2;
      let y = ((1 - p.y) / 2) * h - tag.h;
      const home = y;
      // Slide up past any tag already in this spot
      for (let i = 0; i < 6; i += 1) {
        const hit = taken.find((b) => x < b.x + b.w + 4 && x + tag.w + 4 > b.x && y < b.y + b.h + 3 && y + tag.h + 3 > b.y);
        if (!hit) break;
        y = hit.y - tag.h - 4;
      }
      if (home - y > tag.h * 1.6) {
        el.style.visibility = 'hidden'; // no room near its own place
        return;
      }
      taken.push({ x, y, w: tag.w, h: tag.h });
      el.style.transform = `translate(${x}px, ${y}px)`;
    });
  };

  // Lighter while it moves, full sharpness as soon as it rests
  const best = Math.min(window.devicePixelRatio || 1, 1.5);
  let quick = Math.min(best, 0.9);
  let ratio = 0;
  const useRatio = (r) => {
    if (r === ratio) return;
    ratio = r;
    sharpness(r);
  };

  const tall = () => window.innerHeight > window.innerWidth;
  let flight = null;
  let inside = false; // true while standing in the 360 view
  const FREE = { minDistance: 6, minPolarAngle: 0, maxPolarAngle: controls.maxPolarAngle, rotateSpeed: 1, autoRotateSpeed: 0.7, enableZoom: true, enablePan: true };
  const STAND = { minDistance: 0.1, minPolarAngle: 0.6, maxPolarAngle: Math.PI - 0.7, rotateSpeed: -0.45, autoRotateSpeed: 2, enableZoom: false, enablePan: false };
  const lens = () => (tall() ? (inside ? 74 : 60) : inside ? 58 : 45);
  const turning = (on) => {
    $('spin').setAttribute('aria-pressed', on);
    controls.autoRotate = on;
  };
  const stand = (on) => {
    if (on === inside) return;
    inside = on;
    $('help').textContent = on ? 'Drag to look all the way round.' : HELP;
    turning(on);
    if (on) Object.assign(controls, STAND);
    // Leaving: look at a point farther off in the same direction, so the view does not jump
    else controls.target.sub(camera.position).setLength(6).add(camera.position);
  };
  const fly = (name, instant) => {
    stand(name === 'around');
    const [at, to] = VIEWS[name];
    const end = new Vector3(...at);
    const target = new Vector3(...to);
    // On a tall screen step back, but only in the air: on the ground that ends inside a tree or a wall
    if (tall() && end.y > 20) end.sub(target).multiplyScalar(1.12).add(target);
    if (end.distanceTo(target) > 610) end.sub(target).setLength(610).add(target);
    if (instant) {
      camera.position.copy(end);
      controls.target.copy(target);
      return;
    }
    controls.maxPolarAngle = Math.PI - 0.7;
    flight = { from: camera.position.clone(), fromTarget: controls.target.clone(), end, target, fov: camera.fov, t0: performance.now() };
  };
  camera.fov = tall() ? 60 : 45;
  camera.up.set(0, 1, 0);
  fly('whole', true);

  let dirty = 2;
  const touch = () => {
    dirty = 2;
  };
  controls.addEventListener('change', touch);
  controls.addEventListener('start', () => {
    if (flight && !inside) Object.assign(controls, FREE);
    flight = null;
  });
  const places = document.getElementById('places');
  places.addEventListener('wheel', (e) => (places.scrollLeft += e.deltaY), { passive: true });
  document.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => fly(b.dataset.view)));
  const press = (id, fn) =>
    $(id).addEventListener('click', () => {
      const on = $(id).getAttribute('aria-pressed') !== 'true';
      $(id).setAttribute('aria-pressed', on);
      fn(on);
      touch();
    });
  press('spin', (on) => {
    controls.autoRotate = on;
  });
  press('toggle', (on) => {
    $('names').hidden = !on;
  });
  press('light', (on) => stage.setTheme(on ? 'dark' : 'light'));
  window.addEventListener('resize', () => {
    camera.fov = lens();
    stage.resize(...size());
    touch();
  });

  let last = 0;
  let restedAt = 0;
  const loop = (now) => {
    requestAnimationFrame(loop);
    if (flight) {
      const k = Math.min(1, (now - flight.t0) / 1500);
      const e = k * k * (3 - 2 * k);
      camera.position.lerpVectors(flight.from, flight.end, e);
      controls.target.lerpVectors(flight.fromTarget, flight.target, e);
      camera.fov = flight.fov + (lens() - flight.fov) * e;
      camera.updateProjectionMatrix();
      if (k === 1) {
        flight = null;
        if (!inside) {
          Object.assign(controls, FREE);
          // A low view may look up at its building; it can tilt no lower than it starts
          controls.maxPolarAngle = Math.max(FREE.maxPolarAngle, p.copy(camera.position).sub(controls.target).angleTo(camera.up));
        }
      }
      touch();
    }
    controls.update();
    if (camera.position.y < 1.4) camera.position.y = 1.4;
    if (dirty) {
      // Slow computers get a smaller picture while turning
      if (last && now - last > 45 && quick > 0.5) quick *= 0.93;
      useRatio(quick);
      draw('facade');
      placeTags();
      dirty -= 1;
      last = now;
      restedAt = now;
    } else {
      last = 0;
      if (ratio !== best && now - restedAt > 160) {
        useRatio(best);
        draw('facade');
      }
    }
  };
  controls.update();
  draw('facade');
  placeTags();
  $('wait').hidden = true;
  requestAnimationFrame(loop);
  if (import.meta.env.DEV) window.__model = { stage, fly, controls, touch };
}

start().catch(() => {
  $('wait').textContent = 'This browser could not open the 3D model. Try Chrome or Edge.';
});
