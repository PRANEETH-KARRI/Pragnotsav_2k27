import { useEffect, useRef, useState } from 'react';
import { useContent } from '../content/ContentContext';

const format = (n) => Math.round(n).toLocaleString('en-IN');

/* Counts up from 0 the first time the band scrolls into view */
function useCountUp(target, start, duration = 1400) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!start) return undefined;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setValue(target);
      return undefined;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      setValue(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, start, duration]);

  return value;
}

function Stat({ stat, start }) {
  const value = useCountUp(stat.value, start);
  return (
    <div className="stat-tile">
      <strong className="stat-tile__value">
        {format(value)}
        {stat.suffix}
      </strong>
      <span className="stat-tile__label">{stat.label}</span>
    </div>
  );
}

export default function StatsBand() {
  const ref = useRef(null);
  const { content } = useContent();
  const { departments, homeStats } = content;
  const [inView, setInView] = useState(false);

  // Competitions and department count always follow the live data.
  const eventCount = departments.reduce(
    (sum, dept) => sum + dept.events.length,
    0
  );
  const stats = homeStats.map((stat) => {
    if (stat.id === 'events') return { ...stat, value: eventCount };
    if (stat.id === 'departments') return { ...stat, value: departments.length };
    return stat;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section className="stats-band" aria-label="Pragnotsav in numbers">
      <div ref={ref} className="container stats-band__grid">
        {stats.map((stat) => (
          <Stat key={stat.id} stat={stat} start={inView} />
        ))}
      </div>
    </section>
  );
}
