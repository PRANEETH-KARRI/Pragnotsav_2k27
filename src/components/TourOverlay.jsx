import { useEffect, useRef } from 'react';

/*
 * Over the film while the sparrow flies to a department or home: a way to skip it, and the
 * logo of the department, which comes up under the bird on the colours it spreads.
 * At the end the title screen falls over it (PageTransition), see App.jsx.
 */
const DARK_LOGOS = ['chemical']; // these need light behind them, the others shade

export default function TourOverlay({ tour, dept, onSkip }) {
  const skipRef = useRef(null);
  useEffect(() => {
    skipRef.current?.focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key === 'Escape') onSkip();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onSkip]);

  return (
    <div className="tour">
      <p className="tour__status" role="status">
        {tour.back ? 'Flying back to the home page' : `Flying to the ${dept.deptName} block`}
      </p>
      {tour.logo && dept.logo && (
        <div className={`tour__logo${DARK_LOGOS.includes(dept.id) ? ' is-dark' : ''}`} style={{ '--dept-accent': dept.accent }} aria-hidden="true">
          <img src={dept.logo} alt="" />
        </div>
      )}
      {tour.phase === 'fly' && (
        <button ref={skipRef} type="button" className="intro__skip tour__skip" onClick={onSkip}>
          Skip
        </button>
      )}
    </div>
  );
}
