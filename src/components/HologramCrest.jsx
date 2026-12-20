import { useEffect, useRef, useState } from 'react';

const SLIDE_DURATION_MS = 10000;

export default function HologramCrest({ resolvedTheme }) {
  const cardRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const slides = [
    {
      id: 'anits',
      src: '/assets/anits-jubilee-holo.webp',
      width: 512,
      height: 512,
      alt: 'ANITS Silver Jubilee 25 years emblem',
      title: 'ANITS Silver Jubilee',
      subtitle: '25 years of academic excellence',
      accentColor: resolvedTheme === 'light' ? '#0284C7' : '#22D3EE',
      isCouncilLight: false,
    },
    {
      id: 'council',
      src:
        resolvedTheme === 'light'
          ? '/assets/student-council-logo.webp'
          : '/assets/student-council-holo.webp',
      width: resolvedTheme === 'light' ? 280 : 232,
      height: resolvedTheme === 'light' ? 420 : 360,
      alt: 'ANITS Student Council emblem',
      title: 'ANITS Student Council',
      subtitle: 'Organizer of Pragnotsav 2K27',
      accentColor: resolvedTheme === 'light' ? '#7C3AED' : '#C084FC',
      isCouncilLight: resolvedTheme === 'light',
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, SLIDE_DURATION_MS);
    return () => clearInterval(timer);
  }, [slides.length]);

  function onPointerMove(e) {
    const el = cardRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    setTilt({
      rx: (0.5 - py) * 14,
      ry: (px - 0.5) * 14,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  }

  function onPointerLeave() {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  }

  const currentSlide = slides[activeIndex];

  return (
    <aside className="holo-stage" aria-label="ANITS and Student Council emblems">
      <div
        ref={cardRef}
        className="holo-card holo-card--large is-orbiting"
        style={{
          '--holo-accent': currentSlide.accentColor,
          transform: `perspective(1000px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) ${
            tilt.active ? 'translateZ(10px)' : 'translateZ(0px)'
          }`,
        }}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
      >
        <div
          className="holo-card__foil"
          style={{
            opacity: tilt.active ? 0.92 : 0.48,
            backgroundPosition: `${tilt.gx}% ${tilt.gy}%`,
          }}
          aria-hidden="true"
        />
        <div className="holo-card__scanlines" aria-hidden="true" />

        <div className="holo-slider-viewport">
          <div
            className="holo-slider-track"
            style={{ transform: `translateX(-${activeIndex * 100}%)` }}
          >
            {slides.map((slide, idx) => (
              <div
                key={slide.id}
                className="holo-slide"
                style={{ '--holo-accent': slide.accentColor }}
              >
                <div className="holo-card__orbit" aria-hidden="true">
                  <span className="holo-ring holo-ring--outer" />
                  <span className="holo-ring holo-ring--inner" />
                </div>

                <div className="holo-card__stage">
                  <div className="holo-card__frame">
                    <img
                      src={slide.src}
                      alt={slide.alt}
                      width={slide.width}
                      height={slide.height}
                      loading={idx === 0 ? 'eager' : 'lazy'}
                      decoding="async"
                      fetchPriority={idx === 0 ? 'high' : 'auto'}
                      className={slide.isCouncilLight ? 'multiply-on-light' : ''}
                    />
                  </div>
                  <div className="holo-card__pedestal" aria-hidden="true" />
                </div>

                <div className="holo-card__caption">
                  <strong>{slide.title}</strong>
                  <span>{slide.subtitle}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="holo-dots" aria-label="Slide indicators">
          {slides.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              className={`holo-dot ${idx === activeIndex ? 'is-active' : ''}`}
              aria-label={`Show ${slide.title}`}
              aria-pressed={idx === activeIndex}
              onClick={() => setActiveIndex(idx)}
            />
          ))}
        </div>

        <div key={activeIndex} className="holo-progress" aria-hidden="true" />
      </div>
    </aside>
  );
}
