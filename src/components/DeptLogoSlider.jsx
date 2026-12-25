import { useEffect, useState } from 'react';
import { useSwipe } from '../lib/useSwipe';
import DeptEmblem from './DeptEmblem';

const SLIDE_MS = 3600;

/* Department logo, then ANITS, then the Student Council, sliding in turn or by a swipe. */
export default function DeptLogoSlider({ dept }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const slides = [
    { id: 'dept', label: dept.festName },
    { id: 'anits', label: 'ANITS Silver Jubilee', src: '/assets/anits-jubilee-white.webp' },
    { id: 'council', label: 'ANITS Student Council', src: '/assets/student-council-holo.webp' },
  ];

  const { trackRef, swiping, area } = useSwipe(index, slides.length, setIndex);
  const waits = paused || swiping;

  // Every department opens on its own logo
  useEffect(() => setIndex(0), [dept.id]);

  useEffect(() => {
    if (waits || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % slides.length), SLIDE_MS);
    return () => clearTimeout(timer);
  }, [index, waits, slides.length, dept.id]);

  return (
    <div
      className="logo-slider swipe-area"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      {...area}
    >
      <div className="logo-slider__view">
        <div ref={trackRef} className="logo-slider__track" style={{ transform: `translateX(-${index * 100}%)` }}>
          {slides.map((slide, i) => (
            <div key={slide.id} className="logo-slider__slide" aria-hidden={i !== index}>
              {slide.src ? (
                <img className="logo-slider__mark" src={slide.src} alt={slide.label} decoding="async" />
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
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
    </div>
  );
}
