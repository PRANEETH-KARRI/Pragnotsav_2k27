import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { useContent } from '../content/ContentContext';

/*
 * First-visit cinematic intro for Pragnotsav 2K27.
 *
 * Act 1 opens high in deep space ("top space"), plunging inward through a 3D
 * starfield and concentric orbital telemetry rings toward ANITS Sangivalasa
 * (17.92 N, 83.42 E). Act 2 resolves seamlessly into the Silver Jubilee title
 * card (2K27 watermark, crest, title, tagline, meta) before lifting away to
 * reveal the home page.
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

  // Act 1: Top-space orbital zoom elements
  const spaceLayerRef = useRef(null);
  const canvasRef = useRef(null);
  const outerOrbitRef = useRef(null);
  const midOrbitRef = useRef(null);
  const innerOrbitRef = useRef(null);
  const spaceCoordRef = useRef(null);
  const spaceTargetRef = useRef(null);
  const altLabelRef = useRef(null);
  const flareRef = useRef(null);

  // Act 2: Silver Jubilee brand card elements
  const innerRef = useRef(null);
  const topBarRef = useRef(null);
  const bottomBarRef = useRef(null);
  const crestRef = useRef(null);
  const kickerRef = useRef(null);
  const titleRef = useRef(null);
  const ruleRef = useRef(null);
  const taglineRef = useRef(null);
  const metaRef = useRef(null);
  const watermarkRef = useRef(null);
  const skipRef = useRef(null);

  const timelineRef = useRef(null);
  const rafRef = useRef(0);
  const doneRef = useRef(false);

  useEffect(() => {
    const root = rootRef.current;
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const finish = () => {
      if (doneRef.current) return;
      doneRef.current = true;
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
      root?.classList.remove('is-active');
      onDone?.();
    };

    if (reduced || !root) {
      finish();
      return () => {};
    }

    // Canvas 3D deep-space dive state synchronized with the GSAP timeline
    const sim = {
      speed: 0.35,
      streak: 0.15,
      horizonScale: 0.16,
      horizonAlpha: 0.85,
      altitude: 420,
      starAlpha: 1,
    };

    const canvas = canvasRef.current;
    const ctx = canvas ? canvas.getContext('2d') : null;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resizeCanvas = () => {
      if (!canvas) return;
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Seed 240 stars in camera-frustum coordinates (spread slightly away from exact center so reticle stays legible)
    const STAR_COLORS = ['#eef2f9', '#bfefff', '#22d3ee', '#c4b5fd', '#ffffff'];
    const stars = Array.from({ length: 240 }, (_, idx) => {
      const angle = Math.random() * Math.PI * 2;
      const dist = 0.08 + Math.pow(Math.random(), 0.72) * 1.45;
      return {
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist,
        z: 0.08 + Math.random() * 1.15,
        prevZ: 1.2,
        size: 0.7 + (idx % 4) * 0.42,
        color: STAR_COLORS[idx % STAR_COLORS.length],
      };
    });

    let lastTime = performance.now();
    const renderCosmos = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);

        const cx = width * 0.5;
        const cy = height * 0.5;
        const fov = Math.max(width, height) * 0.72;

        // Subtle atmospheric target disc seen from high orbit looking straight down
        if (sim.horizonAlpha > 0.01) {
          const planetR = Math.min(width, height) * 0.42 * sim.horizonScale;
          const halo = ctx.createRadialGradient(
            cx,
            cy,
            planetR * 0.15,
            cx,
            cy,
            Math.max(planetR * 1.85, 48)
          );
          halo.addColorStop(0, `rgba(34, 211, 238, ${(0.28 * sim.horizonAlpha).toFixed(3)})`);
          halo.addColorStop(0.45, `rgba(56, 189, 248, ${(0.12 * sim.horizonAlpha).toFixed(3)})`);
          halo.addColorStop(0.75, `rgba(167, 139, 250, ${(0.07 * sim.horizonAlpha).toFixed(3)})`);
          halo.addColorStop(1, 'rgba(6, 10, 21, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(cx, cy, Math.max(planetR * 1.85, 48), 0, Math.PI * 2);
          ctx.fill();

          // Concentric planetary/campus meridian circles zooming toward camera
          ctx.lineWidth = 1;
          for (let ring = 1; ring <= 3; ring += 1) {
            const rr = planetR * (0.45 + ring * 0.36);
            ctx.strokeStyle = `rgba(34, 211, 238, ${((0.32 - ring * 0.07) * sim.horizonAlpha).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(cx, cy, rr, 0, Math.PI * 2);
            ctx.stroke();
          }
        }

        // 3D starfield dive toward the camera
        if (sim.starAlpha > 0.01) {
          for (let i = 0; i < stars.length; i += 1) {
            const s = stars[i];
            s.prevZ = s.z;
            s.z -= sim.speed * dt;
            if (s.z <= 0.04) {
              s.z = 1.18 + Math.random() * 0.2;
              s.prevZ = s.z;
            }

            const sx = cx + (s.x / s.z) * fov;
            const sy = cy + (s.y / s.z) * fov;
            const trailZ = s.z + sim.speed * (0.025 + sim.streak * 0.09);
            const px = cx + (s.x / trailZ) * fov;
            const py = cy + (s.y / trailZ) * fov;

            if (sx < -60 || sx > width + 60 || sy < -60 || sy > height + 60) {
              continue;
            }

            const depthAlpha = Math.min(1, (1.25 - s.z) * 1.05) * sim.starAlpha;
            ctx.strokeStyle = s.color;
            ctx.globalAlpha = Math.max(0.06, depthAlpha);
            ctx.lineWidth = s.size * Math.min(2.1, 0.7 + (1.2 - s.z));
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(sx, sy);
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
        }
      }

      if (altLabelRef.current) {
        const alt = Math.max(0, Math.round(sim.altitude));
        altLabelRef.current.textContent =
          alt > 5
            ? `ALT ${String(alt).padStart(3, '0')} KM`
            : 'CAMPUS LOCK · ANITS';
      }

      rafRef.current = requestAnimationFrame(renderCosmos);
    };

    rafRef.current = requestAnimationFrame(renderCosmos);

    const brandContent = [
      crestRef.current,
      kickerRef.current,
      titleRef.current,
      ruleRef.current,
      taglineRef.current,
      metaRef.current,
    ];

    // Initial state: Act 1 deep-space view on top, Act 2 brand card hidden until zoom lands
    gsap.set([trailRef.current, slabRef.current], { yPercent: 0 });
    gsap.set(spaceLayerRef.current, { opacity: 1 });
    gsap.set(outerOrbitRef.current, { scale: 0.24, opacity: 0, rotation: -30 });
    gsap.set(midOrbitRef.current, { scale: 0.16, opacity: 0, rotation: 24 });
    gsap.set(innerOrbitRef.current, { scale: 0.1, opacity: 0 });
    gsap.set([spaceCoordRef.current, spaceTargetRef.current], { opacity: 0, y: 12 });
    gsap.set(flareRef.current, { scale: 0.2, opacity: 0 });

    gsap.set([topBarRef.current, bottomBarRef.current], { opacity: 0, y: 10 });
    gsap.set(watermarkRef.current, { scale: 1.48, opacity: 0 });
    gsap.set(crestRef.current, { scale: 0.52, opacity: 0 });
    gsap.set([kickerRef.current, titleRef.current, taglineRef.current, metaRef.current], {
      y: 36,
      opacity: 0,
    });
    gsap.set(ruleRef.current, { scaleX: 0, transformOrigin: 'center center' });
    gsap.set(skipRef.current, { opacity: 0 });

    const tl = gsap.timeline({
      defaults: { ease: 'power3.out' },
      onComplete: finish,
    });
    timelineRef.current = tl;

    // ------------------------------------------------------------------
    // ACT 1 (0.00s -> 2.15s): Deep-space top-down orbital zoom in
    // ------------------------------------------------------------------
    tl.to(skipRef.current, { opacity: 1, duration: 0.35 }, 0.25)
      .to(
        [spaceCoordRef.current, spaceTargetRef.current],
        { opacity: 1, y: 0, duration: 0.45, stagger: 0.08 },
        0.08
      )
      // Bring distant orbital rings into sight at center of deep space
      .to(outerOrbitRef.current, { opacity: 0.88, scale: 0.55, rotation: -6, duration: 0.65, ease: 'power2.out' }, 0.05)
      .to(midOrbitRef.current, { opacity: 0.92, scale: 0.44, rotation: 6, duration: 0.65, ease: 'power2.out' }, 0.1)
      .to(innerOrbitRef.current, { opacity: 1, scale: 0.52, duration: 0.6, ease: 'power2.out' }, 0.14)

      // Hyper-dive acceleration from top space down toward campus
      .to(
        sim,
        {
          speed: 2.35,
          streak: 1.25,
          horizonScale: 2.9,
          altitude: 0,
          duration: 1.45,
          ease: 'power3.in',
        },
        0.48
      )
      .to(outerOrbitRef.current, { scale: 3.4, rotation: 22, opacity: 0, duration: 1.2, ease: 'power3.in' }, 0.68)
      .to(midOrbitRef.current, { scale: 3.9, rotation: -18, opacity: 0, duration: 1.22, ease: 'power3.in' }, 0.78)
      .to(innerOrbitRef.current, { scale: 4.5, opacity: 0, duration: 1.05, ease: 'power3.in' }, 0.92)
      .to(
        [spaceCoordRef.current, spaceTargetRef.current],
        { opacity: 0, scale: 1.08, duration: 0.34, ease: 'power2.in' },
        1.38
      )
      // Touchdown horizon flare expanding right into the Silver Jubilee title card
      .to(flareRef.current, { scale: 2.6, opacity: 0.9, duration: 0.42, ease: 'power2.out' }, 1.65)
      .to(sim, { horizonAlpha: 0, starAlpha: 0.18, speed: 0.45, streak: 0.1, duration: 0.55 }, 1.72)
      .to(flareRef.current, { scale: 3.5, opacity: 0, duration: 0.48, ease: 'power2.out' }, 1.92)
      .to(spaceLayerRef.current, { opacity: 0, duration: 0.36, ease: 'power2.out' }, 1.88)

      // ------------------------------------------------------------------
      // ACT 2 (1.88s -> 4.60s): Existing Silver Jubilee reveal & lift
      // ------------------------------------------------------------------
      .to(watermarkRef.current, { scale: 1, opacity: 1, duration: 1.0, ease: 'power3.out' }, 1.88)
      .to([topBarRef.current, bottomBarRef.current], { opacity: 1, y: 0, duration: 0.48, stagger: 0.06 }, 1.96)
      .to(crestRef.current, { scale: 1, opacity: 1, duration: 0.62, ease: 'back.out(1.6)' }, 1.98)
      .to(kickerRef.current, { y: 0, opacity: 1, duration: 0.44 }, 2.14)
      .to(titleRef.current, { y: 0, opacity: 1, duration: 0.68 }, 2.24)
      .to(ruleRef.current, { scaleX: 1, duration: 0.52, ease: 'power3.inOut' }, 2.48)
      .to(taglineRef.current, { y: 0, opacity: 1, duration: 0.48 }, 2.58)
      .to(metaRef.current, { y: 0, opacity: 1, duration: 0.44 }, 2.7)

      // Hold crisply on the Pragnotsav 2K27 Silver Jubilee curtain, then lift away
      .to(
        brandContent,
        { y: -34, opacity: 0, duration: 0.42, stagger: 0.04, ease: 'power2.in' },
        4.15
      )
      .to([topBarRef.current, bottomBarRef.current], { opacity: 0, duration: 0.35 }, 4.15)
      .to(watermarkRef.current, { opacity: 0, scale: 1.05, duration: 0.44, ease: 'power2.in' }, 4.15)
      .to(skipRef.current, { opacity: 0, duration: 0.28 }, 4.15)
      .to(slabRef.current, { yPercent: -104, duration: 0.86, ease: 'power4.inOut' }, 4.35)
      .to(trailRef.current, { yPercent: -104, duration: 0.86, ease: 'power4.inOut' }, 4.24);

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        handleSkip();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('keydown', onKeyDown);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
      tl.kill();
    };
  }, [onDone]);

  const handleSkip = () => {
    if (doneRef.current) return;
    timelineRef.current?.kill();
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    const root = rootRef.current;
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (!reduced && root) {
      gsap.to([spaceLayerRef.current, innerRef.current, skipRef.current], {
        opacity: 0,
        duration: 0.24,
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
      aria-label="Pragnotsav 2K27 cinematic intro"
    >
      <div className="intro-curtain__trail" ref={trailRef} />
      <div className="intro-curtain__slab" ref={slabRef}>
        {/* Act 1: Top-space deep-orbit zoom-in stage */}
        <div className="intro-curtain__space" ref={spaceLayerRef} aria-hidden="true">
          <canvas className="intro-curtain__cosmos" ref={canvasRef} />

          <div className="intro-curtain__space-hud">
            <div className="intro-curtain__space-coord" ref={spaceCoordRef}>
              <span>ORBITAL DESCENT · 17.9211° N, 83.4256° E</span>
              <span ref={altLabelRef}>ALT 420 KM</span>
            </div>

            <div className="intro-curtain__orbit-rig">
              <svg
                className="intro-curtain__orbit intro-curtain__orbit--outer"
                ref={outerOrbitRef}
                viewBox="0 0 400 400"
                fill="none"
              >
                <circle cx="200" cy="200" r="184" stroke="rgba(34,211,238,0.45)" strokeWidth="1" strokeDasharray="6 10" />
                <circle cx="200" cy="200" r="154" stroke="rgba(167,139,250,0.34)" strokeWidth="1" />
                <path d="M200 6V26M200 374V394M6 200H26M374 200H394" stroke="rgba(34,211,238,0.8)" strokeWidth="1.5" />
              </svg>

              <svg
                className="intro-curtain__orbit intro-curtain__orbit--mid"
                ref={midOrbitRef}
                viewBox="0 0 320 320"
                fill="none"
              >
                <circle cx="160" cy="160" r="142" stroke="rgba(238,242,249,0.5)" strokeWidth="1.2" strokeDasharray="24 14" />
                <circle cx="160" cy="160" r="108" stroke="rgba(34,211,238,0.65)" strokeWidth="1.2" />
                <path d="M160 12V36M160 284V308M12 160H36M284 160H308" stroke="#22d3ee" strokeWidth="1.6" />
              </svg>

              <div className="intro-curtain__orbit-core" ref={innerOrbitRef}>
                <span className="intro-curtain__orbit-pulse" />
                <span className="intro-curtain__orbit-dot" />
              </div>
            </div>

            <div className="intro-curtain__space-target" ref={spaceTargetRef}>
              <span className="intro-curtain__space-kicker">APPROACHING EARTH · VISAKHAPATNAM</span>
              <strong>ANITS SANGIVALASA · SILVER JUBILEE</strong>
            </div>
          </div>

          <div className="intro-curtain__flare" ref={flareRef} />
        </div>

        {/* Act 2: Signature Pragnotsav 2K27 Silver Jubilee curtain */}
        <div className="intro-curtain__inner" ref={innerRef}>
          <div className="intro-curtain__watermark" ref={watermarkRef} aria-hidden="true">
            2K27
          </div>

          <div className="intro-curtain__bar intro-curtain__bar--top" ref={topBarRef}>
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

          <div className="intro-curtain__bar intro-curtain__bar--bottom" ref={bottomBarRef}>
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
