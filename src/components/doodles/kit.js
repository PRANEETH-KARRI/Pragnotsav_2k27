/* Every drawing lives in a box of this size */
export const VB_W = 160;
export const VB_H = 100;

export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function rand(min, max) {
  return min + Math.random() * (max - min);
}

export function ease(from, to, k) {
  return from + (to - from) * Math.min(1, k);
}

/* Eases an angle (degrees) the short way round */
export function easeAngle(cur, target, k) {
  const diff = ((((target - cur) % 360) + 540) % 360) - 180;
  return cur + diff * Math.min(1, k);
}
