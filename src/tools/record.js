import { createCampusScene } from '../campus/campusScene.js';
import { makeMp4 } from './mp4.js';
import { DEPARTMENT_FESTS } from '../data/festData.js';

/*
 * Records the films from the 3D campus: npm run film, then open the page. The intro, and
 * the flight of the sparrow to every department and home again.
 * Every picture is drawn exactly, however long that takes, and is the mean of a
 * few moments while the shutter is open, as in a real camera. The moments of the wing
 * strokes are saved with it, for the sound, and the last picture of the intro (the home
 * page before the 3D is there).
 *
 * Both shapes are a little wider than the screens they are for: the sides are
 * cut off to fit, and what is left is the picture the live 3D would show.
 */
const FPS = 60; // at 30 the fast flying looks jerky
const SUB = 3; // moments in one picture
const SHUTTER = 0.5 / FPS;
const SHAPES = {
  wide: { width: 1680, height: 800, dpr: 1, intro: 3_300_000, flight: 3_300_000 },
  tall: { width: 496, height: 800, dpr: 1.5, intro: 2_100_000, flight: 2_100_000 },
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
// Lets the browser breathe, also in a tab that is not on screen
const pause = () =>
  new Promise((resolve) => {
    const { port1, port2 } = new MessageChannel();
    port1.onmessage = () => resolve(port1.close());
    port2.postMessage(0);
  });
const save = async (name, body) => {
  const answer = await fetch(`/__film?name=${name}`, { method: 'POST', body });
  if (!answer.ok) throw new Error(`${name} was not saved`);
};

/* Takes the moments of one picture from the campus canvas and shows their mean, all on the graphics chip. */
function createShutter(from) {
  const canvas = document.createElement('canvas');
  canvas.width = from.width;
  canvas.height = from.height;
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true });
  const make = (type, source) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    return shader;
  };
  const program = gl.createProgram();
  gl.attachShader(program, make(gl.VERTEX_SHADER, `#version 300 es
    void main() { gl_Position = vec4(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0, 0.0, 1.0); }`));
  gl.attachShader(program, make(gl.FRAGMENT_SHADER, `#version 300 es
    precision highp float;
    uniform sampler2D uShot[${SUB}];
    uniform float uDice;
    out vec4 oColor;
    float dice(vec2 p) {
      vec3 q = fract(vec3(p.xyx) * 0.1031);
      q += dot(q, q.yzx + 33.33);
      return fract((q.x + q.y) * q.z);
    }
    void main() {
      ivec2 at = ivec2(gl_FragCoord.xy);
      vec3 col = ${Array.from({ length: SUB }, (_, i) => `texelFetch(uShot[${i}], at, 0).rgb`).join(' + ')};
      // Rounds up or down by chance: no bands in the sky
      oColor = vec4(col / ${SUB}.0 + (dice(gl_FragCoord.xy + uDice * 61.0) - 0.5) / 255.0, 1.0);
    }`));
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  for (let i = 0; i < SUB; i += 1) {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.uniform1i(gl.getUniformLocation(program, `uShot[${i}]`), i);
  }
  const dice = gl.getUniformLocation(program, 'uDice');
  return {
    canvas,
    take(i) {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, from);
    },
    show() {
      gl.uniform1f(dice, Math.random());
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  };
}

const openStage = async (name) => {
  const { width, height, dpr } = SHAPES[name];
  const canvas = document.createElement('canvas');
  const [logo, crest] = await Promise.all([picture('/assets/anits-logo.webp'), picture('/assets/anits-jubilee-white.webp'), document.fonts?.load('800 104px "Bricolage Grotesque"')]);
  const stage = await createCampusScene({ canvas, width, height, dpr, mobile: false, logo, crest, fine: true });
  stage.resize(width, height);
  return { stage, shutter: createShutter(canvas) };
};

/* One film: draw(t) puts any moment on the canvas. `cuts` are the times at which the shot changes. */
async function shoot({ stage, shutter, draw, from = 0, to, cuts = [], rate, tell }) {
  const { width, height } = shutter.canvas;
  const chunks = [];
  let avcc = null;
  let failed = null;
  const encoder = new VideoEncoder({
    output: (chunk, meta) => {
      const about = meta?.decoderConfig?.description;
      if (about) avcc = new Uint8Array(about.slice ? about.slice(0) : about);
      const data = new Uint8Array(chunk.byteLength);
      chunk.copyTo(data);
      chunks.push({ data, key: chunk.type === 'key' });
    },
    error: (e) => (failed = e),
  });
  encoder.configure({ codec: 'avc1.64002a', width, height, bitrate: rate, framerate: FPS, bitrateMode: 'variable', latencyMode: 'quality', hardwareAcceleration: 'prefer-hardware', avc: { format: 'avc' } });
  const flaps = [];
  let stroke = null;
  const [first, last] = [Math.round(from * FPS), Math.round(to * FPS)];
  for (let i = first; i <= last; i += 1) {
    const t = i / FPS;
    const next = cuts.find((c) => c > t && c < t + SHUTTER);
    for (let k = 0; k < SUB; k += 1) {
      const at = t + (SHUTTER * k) / SUB;
      draw(next && at >= next ? t : at); // never across a cut
      shutter.take(k);
    }
    shutter.show();
    const { count, force, far } = stage.strokes;
    if (stroke !== null && count !== stroke && force >= 0.08) flaps.push([+t.toFixed(2), +force.toFixed(2), +far.toFixed(1)]);
    stroke = count;
    const frame = new VideoFrame(shutter.canvas, { timestamp: Math.round(((i - first) * 1e6) / FPS), duration: Math.round(1e6 / FPS) });
    encoder.encode(frame, { keyFrame: i === first || cuts.some((c) => c > t - 1 / FPS && c <= t) });
    frame.close();
    while (!failed && encoder.encodeQueueSize > 3) await pause(); // no timer: the browser slows those down
    if (failed) throw failed;
    if (i % 5 === 0) {
      tell(`${i - first} of ${last - first} pictures`);
      await pause();
    }
  }
  await encoder.flush();
  encoder.close();
  return { flaps, file: makeMp4({ chunks, avcc, width, height, fps: FPS }) };
}

// The encoder of the laptop sometimes gives up when it is busy: then once more from the start
async function film(plan) {
  for (let tries = 1; ; tries += 1) {
    try {
      return await shoot(plan);
    } catch (e) {
      if (tries === 4) throw e;
      console.warn('recording this one again', e?.message || e);
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }
  }
}

const THEMES = ['dark', 'light'];

export async function recordIntro(name, { themes = THEMES, from = 0, to = null, tell = () => {}, keep = save } = {}) {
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

export async function recordFlights(name, { themes = THEMES, ids = FLIGHTS, dry = false, tell = () => {}, keep = save } = {}) {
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

const say = document.getElementById('say');
window.__record = { intro: recordIntro, flights: recordFlights };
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
