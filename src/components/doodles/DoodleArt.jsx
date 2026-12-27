import { useId } from 'react';
import { VB_H, VB_W } from './kit';
import usePrefersReducedMotion from './usePrefersReducedMotion';

/* The drawing, wrapped in a "rough pencil" filter that jitters while hovered */
export default function DoodleArt({ Drawing, look, hot, clicks, mood }) {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const ids = { rough: `doodle-rough-${rawId}`, clip: `doodle-clip-${rawId}`, brew: `doodle-brew-${rawId}` };
  const reduceMotion = usePrefersReducedMotion();

  return (
    <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="dept-doodle__svg" aria-hidden="true">
      <defs>
        <filter id={ids.rough} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="2">
            {hot && !reduceMotion && (
              <animate attributeName="seed" values="2;6;9;4" dur="0.6s" calcMode="discrete" repeatCount="indefinite" />
            )}
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" scale="2.4" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
      <g filter={`url(#${ids.rough})`}>
        <Drawing look={look} hot={hot} clicks={clicks} mood={mood} ids={ids} />
      </g>
    </svg>
  );
}
