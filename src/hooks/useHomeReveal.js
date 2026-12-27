import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

// What rises and fades in as it scrolls into view
const REVEALED = [
  '.stats-band__grid',
  '.section-header',
  '.directory-controls',
  '.dept-grid',
  '.day-switcher',
  '.timeline-filter-header',
  '.timeline-rail',
  '.steps-row',
  '.rules-grid',
  '.ragging-card',
  '.rules-note',
  '.about-grid',
  '.council-grid',
];

/* The home page comes in once it can be seen (ready), and its blocks while scrolling */
export default function useHomeReveal(rootRef, ready) {
  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // One short fade and rise for the main content on load.
        gsap.from('.hero-stagger', {
          y: 12,
          opacity: 0,
          duration: 0.45,
          stagger: 0.05,
          ease: 'power3.out',
          clearProps: 'transform',
        });

        gsap.from('.holo-stage', {
          y: 12,
          opacity: 0,
          duration: 0.5,
          delay: 0.1,
          ease: 'power3.out',
          clearProps: 'transform',
        });

        // Gentle rise and fade as each block scrolls into view.
        REVEALED.forEach((selector) => {
          gsap.utils.toArray(selector).forEach((el) => {
            gsap.from(el, {
              y: 24,
              opacity: 0,
              duration: 0.65,
              ease: 'power3.out',
              scrollTrigger: { trigger: el, start: 'top 88%', once: true },
              clearProps: 'transform,opacity',
            });
          });
        });
      });
    },
    { scope: rootRef, dependencies: [ready], revertOnUpdate: true }
  );
}
