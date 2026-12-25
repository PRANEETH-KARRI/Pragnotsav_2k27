import { useRef, useState } from 'react';

const START_PX = 8; // less than this is still a tap

/*
 * Swipe through a row of slides, by finger or by mouse. The row (trackRef) follows the
 * finger, then goes on to the next slide or falls back. Put `area` on the element that
 * takes the swipe: up and down still scrolls the page (.swipe-area in effects.css).
 */
export function useSwipe(index, count, onChange) {
  const trackRef = useRef(null);
  const drag = useRef(null);
  const [swiping, setSwiping] = useState(false);

  const place = (slide, dx = 0) => {
    trackRef.current.style.transform = `translateX(calc(-${slide * 100}% + ${dx}px))`;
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
    const atEnd = dx > 0 ? index === 0 : index === count - 1;
    place(index, Math.round(atEnd ? dx * 0.35 : dx));
  };

  const finish = (e) => {
    const now = drag.current;
    drag.current = null;
    if (!now?.on) return;
    const far = Math.abs(now.dx);
    const quick = far > 24 && far / (e.timeStamp - now.at) > 0.22;
    const goes = e.type === 'pointerup' && (quick || far > trackRef.current.clientWidth * 0.2);
    const next = goes ? (index + (now.dx < 0 ? 1 : -1) + count) % count : index;
    trackRef.current.style.transition = '';
    place(next);
    setSwiping(false);
    if (next !== index) onChange(next);
  };

  return {
    trackRef,
    swiping,
    area: { onPointerDown, onPointerMove, onPointerUp: finish, onPointerCancel: finish, onDragStart: (e) => e.preventDefault() },
  };
}
