import { useRef, useState } from 'react';

const START_PX = 8; // less than this is still a tap

const trackAt = (turn, dx = 0) => `translateX(calc(${-turn * 100}% + ${dx}px))`;

/*
 * A row of slides that goes round in a circle: after the last one comes the first, without
 * running back. `turn` counts on without end, and every slide stands at its place nearest to it.
 *
 * It is also swiped, by finger or by mouse. The row (trackRef) follows the finger, then goes
 * on to the next slide or falls back. Put `area` on the element that takes the swipe: up and
 * down still scrolls the page (.swipe-area in effects.css).
 */
export function useSwipe(count) {
  const [turn, setTurn] = useState(0);
  const index = ((turn % count) + count) % count;
  const trackRef = useRef(null);
  const drag = useRef(null);
  const [swiping, setSwiping] = useState(false);

  const place = (at, dx) => {
    trackRef.current.style.transform = trackAt(at, dx);
  };

  // The short way round to a slide
  const goTo = (slide) => {
    const ahead = (((slide - index) % count) + count) % count;
    setTurn(turn + (ahead < count / 2 ? ahead : ahead - count));
  };

  const onPointerDown = (e) => {
    if (e.isPrimary && e.button === 0) drag.current = { x: e.clientX, y: e.clientY, at: e.timeStamp, dx: 0, on: false };
  };

  const onPointerMove = (e) => {
    const now = drag.current;
    if (!now || !e.isPrimary) return;
    const dx = e.clientX - now.x;
    if (!now.on) {
      const dy = e.clientY - now.y;
      if (Math.hypot(dx, dy) < START_PX) return;
      if (!e.buttons || Math.abs(dy) > Math.abs(dx)) {
        drag.current = null;
        return;
      }
      now.on = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      trackRef.current.style.transition = 'none';
      setSwiping(true);
    }
    now.dx = dx;
    place(turn, Math.round(dx));
  };

  const finish = (e) => {
    const now = drag.current;
    drag.current = null;
    if (!now?.on) return;
    const far = Math.abs(now.dx);
    const quick = far > 24 && far / (e.timeStamp - now.at) > 0.22;
    const goes = e.type === 'pointerup' && (quick || far > trackRef.current.clientWidth * 0.2);
    const next = goes ? turn + (now.dx < 0 ? 1 : -1) : turn;
    trackRef.current.style.transition = '';
    place(next);
    setSwiping(false);
    setTurn(next);
  };

  return {
    index,
    turn,
    setTurn,
    goTo,
    trackRef,
    trackStyle: { transform: trackAt(turn) },
    slideStyle: (slide) => ({ transform: `translateX(${Math.round((turn - slide) / count) * count * 100}%)` }),
    swiping,
    area: { onPointerDown, onPointerMove, onPointerUp: finish, onPointerCancel: finish, onDragStart: (e) => e.preventDefault() },
  };
}
