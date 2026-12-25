/*
 * The sound of the campus, all of it made here with Web Audio: no recordings, so
 * nothing to download and nothing borrowed.
 *
 *  - a veena, plucked strings (Karplus-Strong) wandering through raga Hamsadhwani
 *    (Sa Ri Ga Pa Ni) over a soft tanpura; it never plays the same line twice
 *  - the wing strokes of the sparrow, in time with the picture
 *  - a temple bell when the lamp is lit
 *  - the chirp of the sparrow when somebody taps it
 *
 * Off until the visitor asks for it. start() has to come from a tap or a click.
 */
const SA = 138.59; // C sharp, a usual pitch for a veena
const SCALE = [0, 2, 4, 7, 11]; // Hamsadhwani, in semitones above Sa
const LOUD = 1.1;
const DAMP = 0.22; // 0.5 is a dull string, 0 one that never softens
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const hertz = (step) => SA * 2 ** ((Math.floor(step / 5) * 12 + SCALE[((step % 5) + 5) % 5]) / 12);
const nap = () => new Promise((resolve) => setTimeout(resolve, 0));

// Short lines as steps of the scale (0 = Sa) with their length in beats; one follows another
const LINES = [
  [[0, 1], [1, 1], [2, 2], [1, 0.5], [2, 0.5], [3, 3]],
  [[3, 1.5], [2, 0.5], [3, 1], [4, 1], [5, 4]],
  [[5, 1], [4, 0.5], [3, 0.5], [4, 1], [3, 1], [2, 3]],
  [[2, 0.5], [3, 0.5], [4, 1], [5, 2], [6, 0.5], [5, 0.5], [4, 3]],
  [[6, 1], [7, 1.5], [6, 0.5], [5, 1], [4, 0.5], [5, 3.5]],
  [[4, 1], [3, 1], [2, 0.5], [1, 0.5], [2, 1], [1, 1], [0, 4]],
  [[0, 0.5], [2, 0.5], [3, 1], [5, 1.5], [4, 0.5], [3, 1], [2, 0.5], [1, 0.5], [0, 4]],
];
const BEAT = 0.5;

/* One plucked string, drawn into memory. bright: 0 dull .. 1 sharp; ring: how long it sounds. */
function pluck(ctx, freq, seconds, { bright, ring, buzz }) {
  const rate = ctx.sampleRate;
  const buffer = ctx.createBuffer(1, Math.floor(rate * seconds), rate);
  const out = buffer.getChannelData(0);
  const add = (hz, gain) => {
    // The low-pass in the loop holds the sound back a little too
    const length = rate / hz - DAMP;
    const n = Math.floor(length);
    const part = length - n;
    const line = new Float32Array(n + 1);
    let last = 0;
    for (let i = 0; i <= n; i += 1) {
      last += (Math.random() * 2 - 1 - last) * (0.18 + 0.72 * bright);
      // Plucked near the bridge: a comb takes some of the overtones out
      line[i] = last - (i > n / 7 ? line[Math.floor(i - n / 7)] * 0.55 : 0);
    }
    const loss = 0.001 ** (1 / (hz * ring));
    let at = 0;
    let before = 0;
    for (let i = 0; i < out.length; i += 1) {
      const next = at === n ? 0 : at + 1;
      const now = line[next] * (1 - part) + line[at] * part;
      const soft = now * (1 - DAMP) + before * DAMP;
      before = now;
      line[at] = soft * loss;
      out[i] += (buzz ? Math.tanh(now * (1 + buzz)) : now) * gain;
      at = next;
    }
  };
  add(freq, 0.62);
  add(freq * 1.0016, 0.38);
  let top = 0;
  for (let i = 0; i < out.length; i += 1) top = Math.max(top, Math.abs(out[i]));
  const tail = Math.floor(rate * 0.25);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = (out[i] / (top || 1)) * Math.min(1, i / 40) * Math.min(1, (out.length - i) / tail);
  }
  return buffer;
}

export function createCampusSound() {
  let ctx = null;
  let master = null;
  let hall = null; // the echo
  let noise = null;
  let strings = null;
  let on = false;
  let timer = 0;
  let next = 0;
  let line = [];
  let place = 0;
  let droneAt = 0;
  let droneStep = 0;
  let lastLine = null;

  const build = () => {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const press = ctx.createDynamicsCompressor();
    press.threshold.value = -16;
    press.ratio.value = 3;
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(press).connect(ctx.destination);

    const rate = ctx.sampleRate;
    const room = ctx.createBuffer(2, rate * 2.2, rate);
    for (let side = 0; side < 2; side += 1) {
      const data = room.getChannelData(side);
      let last = 0;
      for (let i = 0; i < data.length; i += 1) {
        const t = i / data.length;
        last += (Math.random() * 2 - 1 - last) * (0.55 - 0.4 * t); // duller as it dies away
        data[i] = last * (1 - t) ** 3.2;
      }
    }
    hall = ctx.createConvolver();
    hall.buffer = room;
    const wet = ctx.createGain();
    wet.gain.value = 0.5;
    hall.connect(wet).connect(master);

    noise = ctx.createBuffer(1, rate, rate);
    const hiss = noise.getChannelData(0);
    for (let i = 0; i < hiss.length; i += 1) hiss[i] = Math.random() * 2 - 1;
  };
  // A string for every second or third note, bent to the ones between; made in small pieces
  const makeStrings = async () => {
    const veena = [];
    for (const step of [0, 2, 4, 5, 7]) {
      veena.push({ hz: hertz(step), buffer: pluck(ctx, hertz(step), 3.2, { bright: 0.5, ring: 6, buzz: 0.8 }) });
      await nap();
    }
    const drone = [];
    for (const hz of [SA * 0.75, SA, SA, SA / 2]) {
      drone.push(drone[1] && hz === SA ? drone[1] : pluck(ctx, hz, 5, { bright: 0.3, ring: 7, buzz: 1.6 }));
      await nap();
    }
    strings = { veena, drone };
  };

  const play = (buffer, at, { gain = 1, rate = 1, pan = 0, echo = 0.5, to = null } = {}) => {
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.setValueAtTime(rate, at);
    const level = ctx.createGain();
    level.gain.value = gain;
    const side = ctx.createStereoPanner?.();
    if (side) side.pan.value = pan;
    const end = side ? source.connect(level).connect(side) : source.connect(level);
    end.connect(to || master);
    if (echo) {
      const send = ctx.createGain();
      send.gain.value = echo;
      end.connect(send).connect(hall);
    }
    source.start(at);
    return source;
  };

  const note = (step, at, beats) => {
    const hz = hertz(step);
    const string = strings.veena.reduce((best, s) => (Math.abs(Math.log(s.hz / hz)) < Math.abs(Math.log(best.hz / hz)) ? s : best));
    const rate = hz / string.hz;
    const source = play(string.buffer, at, { gain: rand(0.2, 0.27), rate, pan: -0.12, echo: 0.55 });
    // The left hand: it slides in from the note below, or swings on a long one
    const bend = source.playbackRate;
    if (beats >= 2) {
      const swing = hertz(step + 1) / hertz(step);
      const deep = Math.min(swing, 1.06) - 1;
      for (let i = 1; i <= 3; i += 1) {
        bend.linearRampToValueAtTime(rate * (1 + deep * 0.5 ** (i - 1) * 0.55), at + 0.32 * i + 0.1);
        bend.linearRampToValueAtTime(rate, at + 0.32 * i + 0.26);
      }
    } else if (beats >= 1 && Math.random() < 0.55) {
      bend.setValueAtTime(rate * (hertz(step - 1) / hz), at);
      bend.linearRampToValueAtTime(rate * (hertz(step - 1) / hz), at + 0.05);
      bend.exponentialRampToValueAtTime(rate, at + 0.16);
    }
  };

  // Looks a moment ahead and lays out what comes
  const conduct = () => {
    if (!on || !strings) return;
    const until = ctx.currentTime + 1.4;
    while (droneAt < until) {
      play(strings.drone[droneStep % 4], droneAt, { gain: 0.13, pan: 0.2, echo: 0.35 });
      droneAt += droneStep % 4 === 3 ? 1.5 : 1.0;
      droneStep += 1;
    }
    while (next < until) {
      if (place >= line.length) {
        const fresh = pick(LINES.filter((l) => l !== lastLine));
        next += lastLine ? pick([0.5, 1, 2]) * BEAT : 0;
        line = fresh;
        lastLine = fresh;
        place = 0;
      }
      const [step, beats] = line[place];
      note(step, next + rand(0, 0.015), beats);
      next += beats * BEAT * rand(0.98, 1.03);
      place += 1;
    }
  };

  const fade = (to, seconds) => {
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(to, now + seconds);
  };

  // A sound of our own to follow the picture; quiet when the sound is off
  const ready = () => on && ctx?.state === 'running';

  const onHide = () => {
    if (!ctx || !on) return;
    if (document.hidden) ctx.suspend();
    else ctx.resume().then(rest).catch(() => {});
  };
  // After a stop the old plan lies in the past: go on from now
  const rest = () => {
    next = Math.max(next, ctx.currentTime + 0.15);
    droneAt = Math.max(droneAt, ctx.currentTime + 0.05);
  };

  return {
    async start() {
      if (on) return;
      on = true;
      try {
        if (!ctx) {
          build();
          document.addEventListener('visibilitychange', onHide);
        }
        await ctx.resume();
        if (!on) return;
        fade(LOUD, 0.6);
        if (!strings) await makeStrings();
        if (!on) return;
        rest();
        clearInterval(timer);
        timer = setInterval(conduct, 300);
        conduct();
      } catch (error) {
        on = false;
        throw error;
      }
    },
    stop() {
      if (!on) return;
      on = false;
      clearInterval(timer);
      fade(0, 0.35);
      setTimeout(() => {
        if (!on) ctx?.suspend();
      }, 450);
    },
    // One stroke of the wings. force: 0 .. 1, far: how far away the bird is
    flap(force, far) {
      if (!ready() || force < 0.08) return;
      const near = 1 / (1 + (far / 7) ** 1.5);
      const now = ctx.currentTime;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 0.8;
      filter.frequency.setValueAtTime(rand(620, 780), now);
      filter.frequency.exponentialRampToValueAtTime(260, now + 0.12);
      const level = ctx.createGain();
      level.gain.setValueAtTime(0, now);
      level.gain.linearRampToValueAtTime(0.75 * force * near, now + 0.022);
      level.gain.exponentialRampToValueAtTime(0.0008, now + 0.14);
      const source = ctx.createBufferSource();
      source.buffer = noise;
      source.connect(filter).connect(level).connect(master);
      source.start(now, Math.random() * 0.8, 0.16);
    },
    // A small bronze bell: tones that do not quite agree, the high ones gone first
    bell() {
      if (!ready()) return;
      const now = ctx.currentTime;
      [[1, 0.3, 4.2], [2.01, 0.2, 3.1], [2.42, 0.12, 2.4], [3.02, 0.13, 1.9], [4.18, 0.08, 1.2], [5.43, 0.06, 0.7]].forEach(([ratio, loud, long]) => {
        [0.9985, 1.0015].forEach((off) => {
          const tone = ctx.createOscillator();
          tone.frequency.value = SA * 6 * ratio * off;
          const level = ctx.createGain();
          level.gain.setValueAtTime(0, now);
          level.gain.linearRampToValueAtTime(loud * 0.32, now + 0.004);
          level.gain.exponentialRampToValueAtTime(0.0002, now + long);
          tone.connect(level);
          level.connect(master);
          level.connect(hall);
          tone.start(now);
          tone.stop(now + long);
        });
      });
    },
    // song: [start, length] of each call, the same the beak follows
    chirp(song) {
      if (!ready()) return;
      const now = ctx.currentTime;
      song.forEach(([from, long], i) => {
        const at = now + from;
        const tone = ctx.createOscillator();
        const top = rand(4300, 4900) + (i === song.length - 1 ? 300 : 0);
        tone.frequency.setValueAtTime(top * 0.78, at);
        tone.frequency.exponentialRampToValueAtTime(top, at + long * 0.3);
        tone.frequency.exponentialRampToValueAtTime(top * 0.68, at + long);
        const level = ctx.createGain();
        level.gain.setValueAtTime(0, at);
        level.gain.linearRampToValueAtTime(0.11, at + long * 0.25);
        level.gain.linearRampToValueAtTime(0, at + long);
        tone.connect(level);
        level.connect(master);
        const send = ctx.createGain();
        send.gain.value = 0.25;
        level.connect(send).connect(hall);
        tone.start(at);
        tone.stop(at + long + 0.02);
      });
    },
    dispose() {
      on = false;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onHide);
      ctx?.close();
      ctx = null;
    },
    state: () => ({ on, state: ctx?.state, strings: Boolean(strings), master, ctx }),
  };
}
