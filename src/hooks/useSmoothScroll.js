import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

/*
 * Lenis drives the scrolling of the page, and is in lenisRef for whoever has to stop or move it.
 * The page does not scroll during the intro.
 */
export default function useSmoothScroll(lenisRef, showIntro) {
  useEffect(() => {
    if (!showIntro) return undefined;
    const html = document.documentElement;
    const prevOverflow = document.body.style.overflow;
    html.classList.add('intro-open');
    document.body.style.overflow = 'hidden';
    lenisRef.current?.stop();
    return () => {
      html.classList.remove('intro-open');
      document.body.style.overflow = prevOverflow;
      lenisRef.current?.start();
    };
  }, [lenisRef, showIntro]);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced) return undefined;

    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [lenisRef]);
}
