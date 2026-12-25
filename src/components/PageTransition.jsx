import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { useContent } from '../content/ContentContext';

/*
 * Cinematic drop-down page transition.
 *
 * The curtain drops from the top over the current page, shows a title card
 * (kicker, big title, accent rule, meta line, outlined watermark) and lifts
 * back up to reveal the new page underneath. `play()` runs the whole sequence
 * and calls `onCovered` while the screen is fully covered so the caller can
 * swap the page state. It returns false when it is still busy with the last one.
 *
 * Respects `prefers-reduced-motion`: the page swaps immediately with no overlay.
 */
const PageTransition = forwardRef(function PageTransition(_props, ref) {
  const { content } = useContent();
  const { meta } = content;
  const rootRef = useRef(null);
  const trailRef = useRef(null);
  const slabRef = useRef(null);
  const watermarkRef = useRef(null);
  const kickerRef = useRef(null);
  const titleRef = useRef(null);
  const ruleRef = useRef(null);
  const metaRef = useRef(null);
  const timelineRef = useRef(null);
  const busyRef = useRef(false);

  useEffect(
    () => () => {
      timelineRef.current?.kill();
    },
    []
  );

  const play = useCallback(
    ({
      kicker = '',
      title = '',
      meta = '',
      watermark = '',
      accent = '#22d3ee',
      onCovered,
      onComplete,
    } = {}) => {
      if (typeof window === 'undefined') {
        onCovered?.();
        onComplete?.();
        return true;
      }

      const reduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;
      if (reduced) {
        onCovered?.();
        onComplete?.();
        return true;
      }

      if (busyRef.current || !rootRef.current) return false;
      busyRef.current = true;

      const root = rootRef.current;
      const trail = trailRef.current;
      const slab = slabRef.current;
      const watermarkEl = watermarkRef.current;
      const kickerEl = kickerRef.current;
      const titleEl = titleRef.current;
      const ruleEl = ruleRef.current;
      const metaEl = metaRef.current;

      root.style.setProperty('--pt-accent', accent);
      kickerEl.textContent = kicker;
      titleEl.textContent = title;
      metaEl.textContent = meta;
      watermarkEl.textContent = watermark;

      const content = [kickerEl, titleEl, ruleEl, metaEl];

      timelineRef.current?.kill();
      root.classList.add('is-active');

      gsap.set([trail, slab], { yPercent: -104 });
      gsap.set([kickerEl, titleEl, metaEl], { y: 46, opacity: 0 });
      gsap.set(watermarkEl, { scale: 1.16, opacity: 0 });
      gsap.set(ruleEl, { scaleX: 0, transformOrigin: 'center center' });

      const tl = gsap.timeline({
        onComplete: () => {
          busyRef.current = false;
          root.classList.remove('is-active');
          onComplete?.();
        },
      });
      timelineRef.current = tl;

      // Drop: accent trail first, then the main dark slab behind it.
      tl.to(trail, { yPercent: 0, duration: 0.64, ease: 'power4.inOut' }, 0)
        .to(slab, { yPercent: 0, duration: 0.64, ease: 'power4.inOut' }, 0.08)
        // Title card content rises in while the curtain holds.
        .to(watermarkEl, { scale: 1, opacity: 1, duration: 0.9, ease: 'power3.out' }, 0.18)
        .to(
          [kickerEl, titleEl],
          { y: 0, opacity: 1, duration: 0.58, stagger: 0.09, ease: 'power3.out' },
          0.38
        )
        .to(ruleEl, { scaleX: 1, duration: 0.6, ease: 'power3.inOut' }, 0.52)
        .to(metaEl, { y: 0, opacity: 1, duration: 0.48, ease: 'power3.out' }, 0.62)
        // Swap the page behind the curtain at full cover.
        .add(() => {
          onCovered?.();
        }, 0.78)
        // Hold briefly so the visitor can read the destination card, then lift.
        .to(
          [watermarkEl, ...content],
          { y: -34, opacity: 0, duration: 0.38, stagger: 0.035, ease: 'power2.in' },
          1.42
        )
        .to(slab, { yPercent: -104, duration: 0.74, ease: 'power4.inOut' }, 1.56)
        .to(trail, { yPercent: -104, duration: 0.74, ease: 'power4.inOut' }, 1.48);
      return true;
    },
    []
  );

  useImperativeHandle(ref, () => ({ play }), [play]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div className="page-transition" ref={rootRef} aria-hidden="true">
      <div className="page-transition__trail" ref={trailRef} />
      <div className="page-transition__slab" ref={slabRef}>
        <div className="page-transition__watermark" ref={watermarkRef} />

        <div className="page-transition__bar page-transition__bar--top">
          <span className="page-transition__brand">{meta.name}</span>
          <span className="page-transition__tag">{meta.edition}</span>
        </div>

        <div className="page-transition__center">
          <span className="page-transition__kicker" ref={kickerRef} />
          <h2 className="page-transition__title" ref={titleRef} />
          <span className="page-transition__rule" ref={ruleRef} />
          <span className="page-transition__meta" ref={metaRef} />
        </div>

        <div className="page-transition__bar page-transition__bar--bottom">
          <span>{meta.location}</span>
          <span>{meta.dates}</span>
        </div>
      </div>
    </div>,
    document.body
  );
});

export default PageTransition;
