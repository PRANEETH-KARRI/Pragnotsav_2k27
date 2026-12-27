import { useEffect, useMemo, useRef, useState } from 'react';
import { useContent } from '../../content/ContentContext';
import { useSwipe } from '../../hooks/useSwipe';

const SLIDE_DURATION_MS = 4000;

/*
 * Every emblem of the fest, one at a time and in order: ANITS, MEIL, the Student
 * Council, then the departments. It stands under the numbers on the home page.
 * They change by themselves, by a swipe or by the markers below.
 */
export default function HologramCrest({ resolvedTheme }) {
  const { content } = useContent();
  const { departments } = content;
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const [paused, setPaused] = useState(false);

  const slides = useMemo(() => [
    {
      id: 'anits',
      src: '/assets/anits-emblem.webp',
      width: 640,
      height: 640,
      alt: 'ANITS emblem',
      title: 'ANITS',
      subtitle: 'Host of Pragnotsav 2K27',
      accentColor: resolvedTheme === 'light' ? '#0284C7' : '#22D3EE',
    },
    {
      id: 'meil',
      src: '/assets/meil-emblem.webp',
      width: 960,
      height: 210,
      alt: 'MEIL logo',
      title: 'MEIL',
      subtitle: 'Megha Engineering & Infrastructures Ltd',
      accentColor: resolvedTheme === 'light' ? '#0284C7' : '#22D3EE',
    },
    {
      id: 'council',
      src: '/assets/student-council-holo.webp',
      width: 232,
      height: 360,
      alt: 'ANITS Student Council emblem',
      title: 'ANITS Student Council',
      subtitle: 'Organizer of Pragnotsav 2K27',
      accentColor: resolvedTheme === 'light' ? '#0284C7' : '#C084FC',
    },
    ...departments
      .filter((dept) => dept.logo)
      .map((dept) => ({
        id: dept.id,
        src: dept.logo,
        width: 520,
        height: 480,
        alt: `${dept.festName} logo`,
        title: dept.festName,
        subtitle: dept.deptName,
        accentColor: dept.accent,
      })),
  ], [departments, resolvedTheme]);

  const { index: currentIndex, turn, setTurn, goTo, trackRef, trackStyle, slideStyle, swiping, area } = useSwipe(slides.length);
  const currentSlide = slides[currentIndex];
  const isNear = (idx) => [0, 1, slides.length - 1].includes(Math.abs(idx - currentIndex));
  const waits = paused || swiping;

  useEffect(() => {
    if (waits || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = setTimeout(() => setTurn(turn + 1), SLIDE_DURATION_MS);
    return () => clearTimeout(timer);
    // Restart the count whenever a logo is picked by hand
  }, [turn, setTurn, waits]);

  function onPointerMove(e) {
    const el = cardRef.current;
    if (!el || e.pointerType === 'touch') return; // a finger is scrolling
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

  return (
    <aside
      className="holo-stage holo-stage--wide swipe-area"
      aria-label="ANITS, MEIL, Student Council and department logos"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      {...area}
    >
      <div
        ref={cardRef}
        className="holo-card holo-card--large"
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
            ref={trackRef}
            className="holo-slider-track"
            style={trackStyle}
          >
            {slides.map((slide, idx) => (
              <div
                key={slide.id}
                className="holo-slide"
                style={{ '--holo-accent': slide.accentColor, ...slideStyle(idx) }}
                aria-hidden={idx !== currentIndex}
              >
                <div className="holo-card__stage">
                  <div className="holo-card__frame">
                    <img
                      src={slide.src}
                      alt={slide.alt}
                      width={slide.width}
                      height={slide.height}
                      loading={isNear(idx) ? 'eager' : 'lazy'}
                      decoding="async"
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

        <div className="holo-dots" role="group" aria-label="Choose a logo">
          {slides.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              className={`holo-dot${idx === currentIndex ? ' is-active' : ''}`}
              style={{ '--holo-accent': slide.accentColor }}
              aria-label={`Show ${slide.title}`}
              aria-pressed={idx === currentIndex}
              onClick={() => goTo(idx)}
            />
          ))}
        </div>

        {!waits && <div key={turn} className="holo-progress" aria-hidden="true" />}
      </div>
    </aside>
  );
}
