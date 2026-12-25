import { useEffect, useState } from 'react';

const pad2 = (n) => String(n).padStart(2, '0');

function getCountdownParts(targetIso) {
  const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

/* Ticks on its own, so the rest of the page does not redraw every second. */
export default function CountdownBar({ targetIso }) {
  const [parts, setParts] = useState(() => getCountdownParts(targetIso));
  useEffect(() => {
    const tick = () => setParts(getCountdownParts(targetIso));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [targetIso]);

  return (
    <div className="countdown-bar">
      {[
        ['Days', parts.days],
        ['Hours', pad2(parts.hours)],
        ['Minutes', pad2(parts.minutes)],
        ['Seconds', pad2(parts.seconds)],
      ].map(([label, value]) => (
        <div key={label} className="countdown-cell">
          <span className="countdown-cell__val">{value}</span>
          <span className="countdown-cell__label">{label}</span>
        </div>
      ))}
    </div>
  );
}
