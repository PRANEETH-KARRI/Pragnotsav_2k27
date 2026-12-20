import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { useContent } from '../content/ContentContext';

/*
 * First-visit intro curtain for the home page.
 *
 * Covers the page with the neon fest slab (crest, kicker, title, rule,
 * tagline, meta, dates) and lifts up to reveal the home page. Calls `onDone`
 * when the lift finishes or when the visitor skips. The caller starts the
 * home entrance animations after `onDone`.
 */
export default function IntroCurtain({ onDone }) {
  const { content } = useContent();
  const { meta, departments } = content;
  const eventCount = departments.reduce(
    (sum, dept) => sum + dept.events.length,
    0
  );
  const rootRef = useRef(null);
  const trailRef = useRef(null);
  const slabRef = useRef(null);
  const crestRef = useRef(null);
  const kickerRef = useRef(null);
  const titleRef = useRef(null);
  const ruleRef = useRef(null);
  const taglineRef = useRef(null);
  const metaRef = useRef(null);
  const watermarkRef = useRef(null);
  const skipRef = useRef(null);
  const timelineRef = useRef(null);
  const doneRef = useRef(false);

  useEffect(() => {
    const root = rootRef.current;
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const finish = () => {
      if (doneRef.current) return;
      doneRef.current = true;
      root?.classList.remove('is-active');
      onDone?.();
    };

    if (reduced || !root) {
      finish();
      return () => {};
    }

    const content = [
      crestRef.current,
      kickerRef.current,
      titleRef.current,
      ruleRef.current,
      taglineRef.current,
      metaRef.current,
    ];

    gsap.set([trailRef.current, slabRef.current], { yPercent: 0 });
    gsap.set(watermarkRef.current, { scale: 1.14, opacity: 0 });
    gsap.set(crestRef.current, { scale: 0.7, opacity: 0 });
    gsap.set([kickerRef.current, titleRef.current, taglineRef.current, metaRef.current], {
      y: 40,
      opacity: 0,
    });
    gsap.set(ruleRef.current, { scaleX: 0, transformOrigin: 'center center' });

    const tl = gsap.timeline({
      defaults: { ease: 'power3.out' },
      onComplete: finish,
    });
    timelineRef.current = tl;

    tl.to(watermarkRef.current, { scale: 1, opacity: 1, duration: 1.1 }, 0)
      .to(crestRef.current, { scale: 1, opacity: 1, duration: 0.65, ease: 'back.out(1.6)' }, 0.1)
      .to(kickerRef.current, { y: 0, opacity: 1, duration: 0.45 }, 0.3)
      .to(titleRef.current, { y: 0, opacity: 1, duration: 0.7 }, 0.42)
      .to(ruleRef.current, { scaleX: 1, duration: 0.55, ease: 'power3.inOut' }, 0.68)
      .to(taglineRef.current, { y: 0, opacity: 1, duration: 0.5 }, 0.78)
      .to(metaRef.current, { y: 0, opacity: 1, duration: 0.45 }, 0.92)
      .to(skipRef.current, { opacity: 1, duration: 0.35 }, 0.6)
      // Hold on the brand card, then lift away.
      .to(
        content,
        { y: -34, opacity: 0, duration: 0.32, stagger: 0.03, ease: 'power2.in' },
        2.25
      )
      .to(watermarkRef.current, { opacity: 0, scale: 1.05, duration: 0.4, ease: 'power2.in' }, 2.25)
      .to(skipRef.current, { opacity: 0, duration: 0.25 }, 2.25)
      .to(slabRef.current, { yPercent: -104, duration: 0.72, ease: 'power4.inOut' }, 2.42)
      .to(trailRef.current, { yPercent: -104, duration: 0.72, ease: 'power4.inOut' }, 2.32);

    return () => {
      tl.kill();
    };
  }, [onDone]);

  const handleSkip = () => {
    if (doneRef.current) return;
    timelineRef.current?.kill();
    const root = rootRef.current;
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (!reduced && root) {
      gsap.to(root.querySelector('.intro-curtain__inner'), {
        opacity: 0,
        duration: 0.25,
        onComplete: () => {
          doneRef.current = true;
          root.classList.remove('is-active');
          onDone?.();
        },
      });
      return;
    }
    doneRef.current = true;
    root?.classList.remove('is-active');
    onDone?.();
  };

  if (typeof document === 'undefined') return null;

  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  return createPortal(
    <div
      className={`intro-curtain${reducedMotion ? '' : ' is-active'}`}
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Pragnotsav 2K27 intro"
    >
      <div className="intro-curtain__trail" ref={trailRef} />
      <div className="intro-curtain__slab" ref={slabRef}>
        <div className="intro-curtain__inner">
          <div className="intro-curtain__watermark" ref={watermarkRef} aria-hidden="true">
            2K27
          </div>

          <div className="intro-curtain__bar intro-curtain__bar--top">
            <span className="intro-curtain__brand">{meta.organizer}</span>
            <span>{meta.edition}</span>
          </div>

          <div className="intro-curtain__center">
            <img
              className="intro-curtain__crest"
              src="/assets/pragnotsav-deepa.png"
              alt=""
              ref={crestRef}
            />
            <span className="intro-curtain__kicker" ref={kickerRef}>
              Presents
            </span>
            <h2 className="intro-curtain__title" ref={titleRef}>
              {meta.name}
            </h2>
            <span className="intro-curtain__rule" ref={ruleRef} />
            <p className="intro-curtain__tagline" ref={taglineRef}>
              {meta.tagline} ({meta.motto})
            </p>
            <p className="intro-curtain__meta" ref={metaRef}>
              {departments.length} department fests · {eventCount} events ·{' '}
              {meta.dates}
            </p>
          </div>

          <div className="intro-curtain__bar intro-curtain__bar--bottom">
            <span>{meta.location}</span>
            <span>National symposium</span>
          </div>
        </div>

        <button
          type="button"
          className="intro-curtain__skip"
          ref={skipRef}
          onClick={handleSkip}
        >
          Skip intro
        </button>
      </div>
    </div>,
    document.body
  );
}
