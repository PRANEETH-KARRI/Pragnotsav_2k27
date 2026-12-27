import { clamp, rand } from './kit';

export function moveToward(s, dt, speed) {
  const dx = s.tx - s.x;
  const dy = s.ty - s.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 1.5) return false;
  const v = Math.min(dist, speed * dt * (dist < 40 ? Math.max(0.3, dist / 40) : 1));
  s.x += (dx / dist) * v;
  s.y += (dy / dist) * v;
  if (Math.abs(dx) > 1) s.dirX = Math.sign(dx);
  return true;
}

/* Strolls to random spots, pausing between them. Returns true while moving. */
export function idleWander(s, dt, c, speed, floorOnly = false) {
  const moving = moveToward(s, dt, speed);
  if (!moving) {
    s.wait -= dt;
    if (s.wait <= 0) {
      s.tx = rand(c.b.minX, c.b.maxX);
      s.ty = floorOnly ? c.b.maxY : rand(c.b.minY, c.b.maxY);
      s.wait = rand(0.8, 2.6);
    }
  }
  return moving;
}

export function applyFloatScroll(s, c, factor = 0.26) {
  if (c.hot || Math.abs(c.scroll.dy) < 0.2) return false;
  const shift = c.scroll.dy * factor;
  s.y = clamp(s.y - shift, c.b.minY, c.b.maxY);
  s.ty = clamp(s.ty - shift * 0.45, c.b.minY, c.b.maxY);
  return true;
}

export function startBottomRight(s, c) {
  s.x = clamp(c.b.maxX - 56, c.b.minX, c.b.maxX);
  s.y = c.b.maxY;
  s.tx = s.x;
  s.ty = s.y;
}
