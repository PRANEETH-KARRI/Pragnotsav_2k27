/*
 * The sound of the campus:
 *
 *  - the music, a recording that plays round and round; it is loaded when the sound is
 *    turned on for the first time, and pauses and goes on with it
 *  - the wing strokes of the sparrow, in time with the picture
 *  - a temple bell when the lamp is lit
 *  - the chirps of the sparrow: on its way in the films, and when somebody taps it
 *  - its hops over a stone floor, for the peeks behind the launch countdown
 *
 * All but the music is made here with Web Audio. start() only works when the browser
 * allows sound, see whenSoundIsAllowed.
 */
import { mediaUrl, ownCopy } from '../../lib/media';

const MUSIC = '/assets/audio/lonesome-journey.m4a'; // "Lonesome Journey" by Keys of Moon (CC BY-SA 4.0), named in README.md
const MUSIC_LOUD = 0.6; // under the wings and the bell
const BELL = 831.54; // hertz
const LOUD = 1.1;
// The calls of the sparrow in the films, [start, length] of every note
const CALLS = [
  [[0, 0.09], [0.14, 0.08], [0.27, 0.17]],
  [[0, 0.12], [0.2, 0.2]],
  [[0, 0.06], [0.1, 0.06], [0.2, 0.07], [0.32, 0.2]],
  [[0, 0.16]],
];
const rand = (a, b) => a + Math.random() * (b - a);

/*
 * Browsers keep a page silent until the visitor touches it, some let a page they know play
 * at once. Calls start then, or at the first tap, click or key. Returns how to stop waiting.
 */
export function whenSoundIsAllowed(start) {
  const SIGNS = ['pointerdown', 'pointerup', 'click', 'keydown'];
  let waiting = true;
  const stop = () => {
    waiting = false;
    SIGNS.forEach((sign) => window.removeEventListener(sign, onSign, true));
  };
  const go = () => {
    if (!waiting) return;
    stop();
    start();
  };
  function onSign(event) {
    if (event.target.closest?.('.sound-btn')) return; // that one turns it on itself
    if (navigator.userActivation ? navigator.userActivation.isActive : event.type === 'click') go();
  }
  SIGNS.forEach((sign) => window.addEventListener(sign, onSign, true));
  const Context = window.AudioContext || window.webkitAudioContext;
  if (Context) {
    const trial = new Context();
    trial.resume().then(() => trial.state === 'running' && go()).catch(() => {});
    setTimeout(() => trial.close(), 1500);
  }
  return stop;
}

export function createCampusSound({ withMusic = true } = {}) {
  let ctx = null;
  let master = null;
  let hall = null; // the echo
  let noise = null;
  let music = null;
  let on = false;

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

    if (!withMusic) return;
    music = new Audio();
    music.crossOrigin = 'anonymous'; // or Web Audio plays silence when it comes from the second host
    music.src = mediaUrl(MUSIC);
    music.loop = true;
    music.addEventListener('error', () => {
      const own = ownCopy(music.src);
      if (!own) return;
      music.src = own;
      if (on) roll();
    });
    const level = ctx.createGain();
    level.gain.value = MUSIC_LOUD;
    ctx.createMediaElementSource(music).connect(level).connect(master);
  };
  // Without it (no network) the bird is still to be heard
  const roll = () => music?.play().catch(() => {});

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
    if (document.hidden) {
      music?.pause();
      ctx.suspend();
    } else {
      ctx.resume().catch(() => {});
      roll();
    }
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
        roll(); // before any waiting: phones allow it only right in the tap
        await ctx.resume();
        if (on) fade(LOUD, 0.6);
      } catch (error) {
        on = false;
        music?.pause();
        throw error;
      }
    },
    stop() {
      if (!on) return;
      on = false;
      fade(0, 0.35);
      setTimeout(() => {
        if (on) return;
        music?.pause();
        ctx?.suspend();
      }, 450);
    },
    // For the peeks: what it does, how loud, and where: -1 left .. 1 right
    peek(what, loud, where) {
      if (!ready()) return;
      const side = ctx.createStereoPanner?.() || ctx.createGain(); // old phones: from the middle
      if (side.pan) side.pan.value = where * 0.85;
      side.connect(master);
      const echo = ctx.createGain();
      echo.gain.value = 0.35;
      side.connect(echo).connect(hall);
      if (what === 'step') this.step(loud, side);
      else if (what === 'flap') this.flap(loud * 1.6, 0, side);
      else this.chirp(CALLS[Math.floor(Math.random() * CALLS.length)], loud * 2, side);
      setTimeout(() => {
        side.disconnect();
        echo.disconnect();
      }, 1500);
    },
    // Two small feet come down, not quite together: the claws tick, the floor answers
    step(loud, out = master) {
      if (!ready()) return;
      const now = ctx.currentTime;
      [0, rand(0.018, 0.034)].forEach((late) => {
        const at = now + late;
        const claw = ctx.createBiquadFilter();
        claw.type = 'bandpass';
        claw.Q.value = 2.2;
        claw.frequency.value = rand(2300, 3300);
        const tick = ctx.createGain();
        tick.gain.setValueAtTime(0.4 * loud, at);
        tick.gain.exponentialRampToValueAtTime(0.001, at + 0.035);
        const source = ctx.createBufferSource();
        source.buffer = noise;
        source.connect(claw).connect(tick).connect(out);
        source.start(at, Math.random() * 0.8, 0.05);

        const floor = ctx.createOscillator();
        floor.frequency.setValueAtTime(rand(230, 270), at);
        floor.frequency.exponentialRampToValueAtTime(120, at + 0.05);
        const thud = ctx.createGain();
        thud.gain.setValueAtTime(0.2 * loud, at);
        thud.gain.exponentialRampToValueAtTime(0.001, at + 0.07);
        floor.connect(thud).connect(out);
        floor.start(at);
        floor.stop(at + 0.08);
      });
    },
    // One stroke of the wings. force: 0 .. 1, far: how far away the bird is
    flap(force, far, out = master) {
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
      source.connect(filter).connect(level).connect(out);
      source.start(now, Math.random() * 0.8, 0.16);
    },
    // A small bronze bell: tones that do not quite agree, the high ones gone first
    bell() {
      if (!ready()) return;
      const now = ctx.currentTime;
      [[1, 0.3, 4.2], [2.01, 0.2, 3.1], [2.42, 0.12, 2.4], [3.02, 0.13, 1.9], [4.18, 0.08, 1.2], [5.43, 0.06, 0.7]].forEach(([ratio, loud, long]) => {
        [0.9985, 1.0015].forEach((off) => {
          const tone = ctx.createOscillator();
          tone.frequency.value = BELL * ratio * off;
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
    // One of its calls on the way, by number, softer from afar
    call(which, far) {
      this.chirp(CALLS[which % CALLS.length], 1.5 * Math.max(0.35, 1 / (1 + (far / 12) ** 1.5)));
    },
    // song: [start, length] of each note, the same the beak follows
    chirp(song, loud = 1, out = master) {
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
        level.gain.linearRampToValueAtTime(0.11 * loud, at + long * 0.25);
        level.gain.linearRampToValueAtTime(0, at + long);
        tone.connect(level);
        level.connect(out);
        const send = ctx.createGain();
        send.gain.value = 0.25;
        level.connect(send).connect(hall);
        tone.start(at);
        tone.stop(at + long + 0.02);
      });
    },
    dispose() {
      on = false;
      music?.pause();
      document.removeEventListener('visibilitychange', onHide);
      ctx?.close();
      ctx = null;
    },
    state: () => ({ on, state: ctx?.state, music, master, ctx }),
  };
}
