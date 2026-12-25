/*
 * The sound of the campus:
 *
 *  - the music, a recording that plays round and round; it is loaded when the sound is
 *    turned on for the first time, and pauses and goes on with it
 *  - the wing strokes of the sparrow, in time with the picture
 *  - a temple bell when the lamp is lit
 *  - the chirp of the sparrow when somebody taps it
 *
 * All but the music is made here with Web Audio. Off until the visitor asks for it.
 * start() has to come from a tap or a click.
 */
const MUSIC = '/assets/audio/lonesome-journey.m4a'; // "Lonesome Journey" by Keys of Moon, named in the footer
const MUSIC_LOUD = 0.6; // under the wings and the bell
const BELL = 831.54; // hertz
const LOUD = 1.1;
const rand = (a, b) => a + Math.random() * (b - a);

export function createCampusSound() {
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

    music = new Audio(MUSIC);
    music.loop = true;
    const level = ctx.createGain();
    level.gain.value = MUSIC_LOUD;
    ctx.createMediaElementSource(music).connect(level).connect(master);
  };
  // Without it (no network) the bird is still to be heard
  const roll = () => music.play().catch(() => {});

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
      music.pause();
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
      music?.pause();
      document.removeEventListener('visibilitychange', onHide);
      ctx?.close();
      ctx = null;
    },
    state: () => ({ on, state: ctx?.state, music, master, ctx }),
  };
}
