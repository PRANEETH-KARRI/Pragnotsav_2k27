import { useEffect, useState } from 'react';
import { useSwipe } from '../lib/useSwipe';
import DeptEmblem from './DeptEmblem';

const SLIDE_MS = 3600;

/* Department logo, then ANITS, MEIL and the Student Council, sliding in turn or by a swipe. */
export default function DeptLogoSlider({ dept }) {
  const [paused, setPaused] = useState(false);

  const slides = [
    { id: 'dept', label: dept.festName },
    { id: 'anits', label: 'ANITS', src: '/assets/anits-emblem.webp' },
    { id: 'meil', label: 'MEIL', src: '/assets/meil-logo.webp', plate: true },
    { id: 'council', label: 'ANITS Student Council', src: '/assets/student-council-holo.webp' },
  ];

  const { index, turn, setTurn, goTo, trackRef, trackStyle, slideStyle, swiping, area } = useSwipe(slides.length);
  const waits = paused || swiping;

  // Every department opens on its own logo
  useEffect(() => setTurn(0), [dept.id, setTurn]);

  useEffect(() => {
    if (waits || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = setTimeout(() => setTurn(turn + 1), SLIDE_MS);
    return () => clearTimeout(timer);
  }, [turn, setTurn, waits]);

  return (
    <div
      className="logo-slider swipe-area"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      {...area}
    >
      <div className="logo-slider__view">
        <div ref={trackRef} className="logo-slider__track" style={trackStyle}>
          {slides.map((slide, i) => (
            <div key={slide.id} className="logo-slider__slide" style={slideStyle(i)} aria-hidden={i !== index}>
              {slide.src ? (
                <img className={`logo-slider__mark${slide.plate ? ' logo-slider__mark--plate' : ''}`} src={slide.src} alt={slide.label} decoding="async" />
              ) : (
                <div className={`branch-holo-panel__emblem ${dept.logo ? 'has-logo' : ''}`}>
                  <DeptEmblem dept={dept} />
                </div>
              )}
              <span className="logo-slider__label">{slide.label}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="logo-slider__dots" role="group" aria-label="Choose a logo">
        {slides.map((slide, i) => (
          <button
            key={slide.id}
            type="button"
            className={i === index ? 'is-active' : ''}
            aria-label={`Show ${slide.label}`}
            aria-pressed={i === index}
            onClick={() => goTo(i)}
          />
        ))}
      </div>
    </div>
  );
}
