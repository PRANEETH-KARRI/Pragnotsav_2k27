/*
 * The film behind the launch countdown (npm run film, "Peeks"): something small is about in
 * the dark. It shows a beak, some feathers, never the bird. It goes round and round.
 *
 * SHOTS: when something comes in, and from which side of the screen. The film is held at
 * that side, so that on any screen it comes from the very edge.
 * SOUNDS: [second, what, how loud, where: -1 left .. 1 right]
 */
export const PEEK_LONG = 48;

export const SHOTS = [
  { what: 'beak', side: 'left', from: 3.4, to: 8.4 },
  { what: 'wing', side: 'right', from: 12.2, to: 16.4 },
  { what: 'feather', side: 'left', from: 18, to: 26 },
  { what: 'beat', side: 'right', from: 27.6, to: 31 },
  { what: 'tail', side: 'left', from: 33.8, to: 37.6 },
  { what: 'beak', side: 'right', from: 40.4, to: 45.6 },
];

export const WING_RATE = 5.5; // strokes a second in 'beat'
const strokes = (from, n, loud, pan) => Array.from({ length: n }, (_, i) => [+(from + i / WING_RATE).toFixed(2), 'flap', loud * (0.75 + 0.25 * Math.sin(((i + 0.5) / n) * Math.PI)), pan]);
// Hops: two and two, with a short stop to listen
const hops = (from, n, loud, start, end, gap = 0.3) =>
  Array.from({ length: n }, (_, i) => [+(from + i * gap + Math.floor(i / 3) * 0.36).toFixed(2), 'step', loud, +(start + ((end - start) * i) / Math.max(1, n - 1)).toFixed(2)]);

export const SOUNDS = [
  ...hops(0.6, 7, 0.75, -0.2, -0.9),
  [5.5, 'chirp', 0.7, -0.8],
  ...hops(8.5, 8, 0.7, -0.8, 0.8),
  ...strokes(13.5, 4, 0.5, 0.8),
  ...strokes(17, 5, 0.7, 0),
  [22.6, 'chirp', 0.3, 0.6],
  ...strokes(27.7, 16, 1, 0.7),
  ...hops(31.8, 5, 0.7, 0.5, -0.7),
  [35.3, 'chirp', 0.5, -0.7],
  ...hops(37.7, 7, 0.75, -0.5, 0.9),
  [42.3, 'chirp', 0.8, 0.8],
  [43.6, 'chirp', 0.6, 0.8],
  ...strokes(45.9, 7, 0.9, 0.5),
].sort((a, b) => a[0] - b[0]);
