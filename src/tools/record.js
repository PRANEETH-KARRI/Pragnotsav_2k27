import { createCampusScene } from '../campus/campusScene.js';
import { createPeekScene } from './peekScene.js';
import { FPS, createShutter, film, pause, save } from './shoot.js';
import { DEPARTMENT_FESTS } from '../data/festData.js';
import { PEEK_LONG } from '../data/film/peek.js';

/*
 * Records the films from the 3D campus: npm run film, then open the page. The intro, and
 * the flight of the sparrow to every department and home again. And the peeks of it behind
 * the launch countdown, which go round and round.
 * Every picture is drawn exactly, however long that takes, and is the mean of a
 * few moments while the shutter is open, as in a real camera. The moments of the wing
 * strokes are saved with it, for the sound, and the last picture of the intro (the home
 * page before the 3D is there).
 *
 * Both shapes are a little wider than the screens they are for: the sides are
 * cut off to fit, and what is left is the picture the live 3D would show.
 */
const SHAPES = {
  wide: { width: 1680, height: 800, dpr: 1, intro: 3_300_000, flight: 3_300_000, peek: 900_000 },
  tall: { width: 496, height: 800, dpr: 1.5, intro: 2_100_000, flight: 2_100_000, peek: 700_000 },
};
const FLIGHTS = ['cse', 'ece', 'chemical', 'eee', 'mech', 'it', 'csm', 'csd', 'civil', 'back'];
const AFTER = 1.55; // seconds a flight goes on under the logo

const picture = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
const openStage = async (name) => {
  const { width, height, dpr } = SHAPES[name];
  const canvas = document.createElement('canvas');
  const [logo, crest] = await Promise.all([picture('/assets/anits-logo.webp'), picture('/assets/anits-emblem.webp'), document.fonts?.load('800 104px "Bricolage Grotesque"')]);
  const stage = await createCampusScene({ canvas, width, height, dpr, mobile: false, logo, crest, fine: true });
  stage.resize(width, height);
  return { stage, shutter: createShutter(canvas) };
};

const THEMES = ['dark', 'light'];

async function recordIntro(name, { themes = THEMES, from = 0, to = null, tell = () => {}, keep = save } = {}) {
  tell('building the college');
  const { stage, shutter } = await openStage(name);
  stage.openMeadow();
  const { CUT } = stage;
  const sizes = {};
  for (const theme of themes) {
    stage.setTheme(theme);
    const { flaps, file } = await film({ stage, shutter, draw: stage.seek, from, to: to ?? CUT.home, cuts: [CUT.open, ...CUT.close, CUT.stage, CUT.dive], rate: SHAPES[name].intro, tell: (words) => tell(`intro ${name} ${theme}: ${words}`) });
    const paper = new OffscreenCanvas(shutter.canvas.width, shutter.canvas.height);
    paper.getContext('2d').drawImage(shutter.canvas, 0, 0);
    await keep(`${name}-${theme}.mp4`, file);
    await keep(`${name}-${theme}.webp`, await paper.convertToBlob({ type: 'image/webp', quality: 0.82 }));
    if (theme === 'dark') await keep(`${name}.json`, JSON.stringify({ bell: CUT.lit, flaps }));
    sizes[theme] = +(file.length / 1e6).toFixed(2);
  }
  shutter.dispose();
  stage.dispose();
  return sizes;
}

// Only the times of the wing strokes, without recording: quick
async function listen({ stage, draw, to }) {
  const flaps = [];
  let stroke = null;
  for (let i = 0; i <= Math.round(to * FPS); i += 1) {
    draw(i / FPS);
    const { count, force, far } = stage.strokes;
    if (stroke !== null && count !== stroke && force >= 0.08) flaps.push([+(i / FPS).toFixed(2), +force.toFixed(2), +far.toFixed(1)]);
    stroke = count;
    if (i % 10 === 0) await pause();
  }
  return { flaps };
}

async function recordFlights(name, { themes = THEMES, ids = FLIGHTS, dry = false, tell = () => {}, keep = save } = {}) {
  tell('building the college');
  const { stage, shutter } = await openStage(name);
  await stage.openRear();
  const moments = {};
  const sizes = {};
  for (const theme of themes) {
    stage.setTheme(theme);
    for (const id of ids) {
      const back = id === 'back';
      stage.home(0, 0); // where every flight begins
      stage.startTour(back ? 'cse' : id, back, back ? '' : DEPARTMENT_FESTS.find((dept) => dept.id === id).accent);
      const { arrive, done } = stage.tourPlan(back ? 'cse' : id, back);
      const to = back ? done : arrive + AFTER;
      if (dry) {
        tell(`${id} ${name}: listening`);
        moments[id] = { arrive: +(back ? done : arrive).toFixed(2), ...(await listen({ stage, draw: stage.tour, to })) };
        continue;
      }
      const { flaps, file } = await film({ stage, shutter, draw: stage.tour, to, rate: SHAPES[name].flight, tell: (words) => tell(`${id} ${name} ${theme}: ${words}`) });
      await keep(`${id}-${name}-${theme}.mp4`, file);
      moments[id] ||= { arrive: +(back ? done : arrive).toFixed(2), flaps };
      sizes[`${id}-${theme}`] = +(file.length / 1e6).toFixed(2);
    }
  }
  // The moments of the flights that were not recorded again stay
  const before = await fetch(`/src/data/film/flights-${name}.json?raw&t=${Date.now()}`).then((answer) => answer.json()).catch(() => ({}));
  await keep(`flights-${name}.json`, JSON.stringify({ ...before, ...moments }));
  shutter.dispose();
  stage.dispose();
  return sizes;
}

async function recordPeeks(name, { themes = THEMES, tell = () => {}, keep = save } = {}) {
  const { width, height, dpr } = SHAPES[name];
  const canvas = document.createElement('canvas');
  const stage = createPeekScene({ canvas, width, height, dpr });
  const shutter = createShutter(canvas, 9); // the wings are close and quick
  const sizes = {};
  for (const theme of themes) {
    stage.setTheme(theme);
    const { file } = await film({ shutter, draw: stage.draw, to: PEEK_LONG - 1 / 30, fps: 30, rate: SHAPES[name].peek, tell: (words) => tell(`peeks ${name} ${theme}: ${words}`) });
    await keep(`peek-${name}-${theme}.mp4`, file);
    sizes[theme] = +(file.length / 1e6).toFixed(2);
  }
  shutter.dispose();
  stage.dispose();
  return sizes;
}

const say = document.getElementById('say');
window.__record = { intro: recordIntro, flights: recordFlights, peek: recordPeeks };
document.querySelectorAll('button[data-shape]').forEach((button) =>
  button.addEventListener('click', async () => {
    const tell = (words) => (say.textContent = words);
    try {
      tell(`Saved: ${JSON.stringify(await window.__record[button.dataset.film](button.dataset.shape, { tell }))}`);
    } catch (e) {
      tell(`Stopped: ${e.message}`);
    }
  })
);
