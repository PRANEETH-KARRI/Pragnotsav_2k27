import { useEffect, useState } from 'react';
import { siteNow } from '../../lib/siteClock';

const pad2 = (n) => String(n).padStart(2, '0');

function getCountdownParts(targetIso) {
  const diff = Math.max(0, new Date(targetIso).getTime() - siteNow());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

/* Ticks on its own, so the rest of the page does not redraw every second. short: no days, and hours only when there are some. */
export default function CountdownBar({ targetIso, short = false }) {
  const [parts, setParts] = useState(() => getCountdownParts(targetIso));
  useEffect(() => {
    const tick = () => setParts(getCountdownParts(targetIso));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [targetIso]);

  const hours = parts.days * 24 + parts.hours;
  const cells = [
    ...(short ? [] : [['Days', parts.days]]),
    ...(short && !hours ? [] : [['Hours', pad2(short ? hours : parts.hours)]]),
    ['Minutes', pad2(parts.minutes)],
    ['Seconds', pad2(parts.seconds)],
  ];

  return (
    <div className="countdown-bar">
      {cells.map(([label, value]) => (
        <div key={label} className="countdown-cell">
          <span className="countdown-cell__val">{value}</span>
          <span className="countdown-cell__label">{label}</span>
        </div>
      ))}
    </div>
  );
}
