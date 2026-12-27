/* A short "pop" word that floats up and fades. Counter-flipped when the doodle faces left. */
export default function PopWord({ clicks, x, y, words, flip = false }) {
  if (clicks === 0) return null;
  return (
    <g transform={flip ? `translate(${2 * x} 0) scale(-1 1)` : undefined}>
      <text key={clicks} x={x} y={y} textAnchor="middle" className="d-scribble doodle-pop">
        {words[clicks % words.length]}
      </text>
    </g>
  );
}
