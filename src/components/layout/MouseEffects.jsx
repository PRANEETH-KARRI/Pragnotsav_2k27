import { useEffect, useRef } from 'react';

export default function MouseEffects({ resolvedTheme }) {
  const glowRef = useRef(null);
  const ringRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (!finePointer || reducedMotion) return undefined;

    const glowEl = glowRef.current;
    const ringEl = ringRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas ? canvas.getContext('2d') : null;

    let mouseX = -400;
    let mouseY = -400;
    let ringX = -400;
    let ringY = -400;
    let isHoveringInteractive = false;
    let isVisible = false;
    let rafId = null;
    const sparks = [];

    function resizeCanvas() {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    function onPointerMove(e) {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!isVisible) {
        isVisible = true;
        ringX = mouseX;
        ringY = mouseY;
        if (glowEl) glowEl.style.opacity = '1';
        if (ringEl) ringEl.style.opacity = '1';
      }

      const target = e.target;
      const interactive =
        target &&
        typeof target.closest === 'function' &&
        Boolean(
          target.closest('a, button, input, [role="button"], .dept-cell, .pill-btn')
        );
      if (interactive !== isHoveringInteractive) {
        isHoveringInteractive = interactive;
        if (ringEl) {
          ringEl.classList.toggle('is-hovering', interactive);
        }
      }
    }

    function onPointerLeave() {
      isVisible = false;
      if (glowEl) glowEl.style.opacity = '0';
      if (ringEl) ringEl.style.opacity = '0';
    }

    function onPointerDown(e) {
      const accent =
        resolvedTheme === 'light'
          ? ['#0284c7', '#7c3aed', '#e11d48']
          : ['#22d3ee', '#c084fc', '#fbbf24'];
      const count = 8;
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
        sparks.push({
          x: e.clientX,
          y: e.clientY,
          angle,
          radius: 4,
          speed: 2.4 + Math.random() * 1.4,
          life: 1,
          color: accent[i % accent.length],
        });
      }
    }

    function animate() {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;

      if (glowEl && isVisible) {
        glowEl.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      }
      if (ringEl && isVisible) {
        ringEl.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      }

      if (ctx && canvas) {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        for (let i = sparks.length - 1; i >= 0; i -= 1) {
          const s = sparks[i];
          s.radius += s.speed;
          s.life -= 0.045;
          if (s.life <= 0) {
            sparks.splice(i, 1);
            continue;
          }
          const x1 = s.x + Math.cos(s.angle) * s.radius;
          const y1 = s.y + Math.sin(s.angle) * s.radius;
          const x2 = s.x + Math.cos(s.angle) * (s.radius + 9 * s.life);
          const y2 = s.y + Math.sin(s.angle) * (s.radius + 9 * s.life);

          ctx.save();
          ctx.globalAlpha = Math.max(0, s.life);
          ctx.strokeStyle = s.color;
          ctx.lineWidth = 2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(animate);
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    rafId = requestAnimationFrame(animate);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [resolvedTheme]);

  return (
    <div className="mouse-effects-layer" aria-hidden="true">
      <div ref={glowRef} className="mouse-glow" />
      <div ref={ringRef} className="mouse-ring" />
      <canvas ref={canvasRef} className="mouse-sparks-canvas" />
    </div>
  );
}
