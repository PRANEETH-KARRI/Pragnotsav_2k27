import { makeMp4 } from './mp4.js';

/*
 * The camera of the recorder: takes every picture of a film from a canvas, makes the video
 * and hands it to scripts/film.mjs.
 */
export const FPS = 60; // at 30 the fast flying looks jerky
const SHUTTER = 0.5 / FPS;

// Lets the browser breathe, also in a tab that is not on screen
export const pause = () =>
  new Promise((resolve) => {
    const { port1, port2 } = new MessageChannel();
    port1.onmessage = () => resolve(port1.close());
    port2.postMessage(0);
  });
export const save = async (name, body) => {
  const answer = await fetch(`/__film?name=${name}`, { method: 'POST', body });
  if (!answer.ok) throw new Error(`${name} was not saved`);
};

/* Takes the moments of one picture from the campus canvas and shows their mean, all on the graphics chip. */
export function createShutter(from, moments = 3) {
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
    uniform sampler2D uShot[${moments}];
    uniform float uDice;
    out vec4 oColor;
    float dice(vec2 p) {
      vec3 q = fract(vec3(p.xyx) * 0.1031);
      q += dot(q, q.yzx + 33.33);
      return fract((q.x + q.y) * q.z);
    }
    void main() {
      ivec2 at = ivec2(gl_FragCoord.xy);
      vec3 col = ${Array.from({ length: moments }, (_, i) => `texelFetch(uShot[${i}], at, 0).rgb`).join(' + ')};
      // Rounds up or down by chance: no bands in the sky
      oColor = vec4(col / ${moments}.0 + (dice(gl_FragCoord.xy + uDice * 61.0) - 0.5) / 255.0, 1.0);
    }`));
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  for (let i = 0; i < moments; i += 1) {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.uniform1i(gl.getUniformLocation(program, `uShot[${i}]`), i);
  }
  const dice = gl.getUniformLocation(program, 'uDice');
  return {
    canvas,
    moments,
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

/* One film: draw(t) puts any moment on the canvas. `cuts` are the times at which the shot changes. */
async function shoot({ stage, shutter, draw, from = 0, to, cuts = [], rate, fps = FPS, tell }) {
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
  encoder.configure({ codec: 'avc1.64002a', width, height, bitrate: rate, framerate: fps, bitrateMode: 'variable', latencyMode: 'quality', hardwareAcceleration: 'prefer-hardware', avc: { format: 'avc' } });
  const flaps = [];
  let stroke = null;
  const [first, last] = [Math.round(from * fps), Math.round(to * fps)];
  for (let i = first; i <= last; i += 1) {
    const t = i / fps;
    const next = cuts.find((c) => c > t && c < t + SHUTTER);
    for (let k = 0; k < shutter.moments; k += 1) {
      const at = t + (SHUTTER * k) / shutter.moments;
      draw(next && at >= next ? t : at); // never across a cut
      shutter.take(k);
    }
    shutter.show();
    const { count, force, far } = stage?.strokes || {};
    if (stroke !== null && count !== stroke && force >= 0.08) flaps.push([+t.toFixed(2), +force.toFixed(2), +far.toFixed(1)]);
    stroke = count;
    const frame = new VideoFrame(shutter.canvas, { timestamp: Math.round(((i - first) * 1e6) / fps), duration: Math.round(1e6 / fps) });
    encoder.encode(frame, { keyFrame: i === first || cuts.some((c) => c > t - 1 / fps && c <= t) });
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
  return { flaps, file: makeMp4({ chunks, avcc, width, height, fps: fps }) };
}

// The encoder of the laptop sometimes gives up when it is busy: then once more from the start
export async function film(plan) {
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
