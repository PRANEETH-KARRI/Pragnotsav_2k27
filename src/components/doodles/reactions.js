/* Quick body animations, played with the Web Animations API on the inner "react" layer */
const REACTIONS = {
  pulse: [
    [
      { transform: 'scale(1)' },
      { transform: 'scale(1.16)' },
      { transform: 'scale(0.92)' },
      { transform: 'scale(1.06)' },
      { transform: 'scale(1)' },
    ],
    540,
  ],
  flash: [
    [
      { transform: 'scale(1)', filter: 'brightness(1)' },
      { transform: 'scale(1.18)', filter: 'brightness(1.9) saturate(1.5)', offset: 0.3 },
      { transform: 'scale(1)', filter: 'brightness(1)' },
    ],
    560,
  ],
  zap: [
    [
      { transform: 'translateX(0)', filter: 'brightness(1)' },
      { transform: 'translateX(-4px) rotate(-4deg)', filter: 'brightness(1.8)' },
      { transform: 'translateX(4px) rotate(4deg)', filter: 'brightness(1.2)' },
      { transform: 'translateX(-3px) rotate(-3deg)', filter: 'brightness(1.8)' },
      { transform: 'translateX(0)', filter: 'brightness(1)' },
    ],
    340,
  ],
  loop: [
    [
      { transform: 'translateY(0) rotate(0deg)' },
      { transform: 'translateY(-24px) rotate(-180deg)' },
      { transform: 'translateY(0) rotate(-360deg)' },
    ],
    760,
  ],
  shuffle: [
    [
      { transform: 'scale(1, 1)' },
      { transform: 'scale(1.18, 0.68)' },
      { transform: 'scale(0.84, 1.2)' },
      { transform: 'scale(1.06, 0.94)' },
      { transform: 'scale(1, 1)' },
    ],
    480,
  ],
  stomp: [
    [
      { transform: 'translate(0, 0) scale(1, 1)' },
      { transform: 'translate(0, -6px) scale(0.97, 1.04)', offset: 0.35 },
      { transform: 'translate(0, 2px) scale(1.08, 0.9)', offset: 0.55 },
      { transform: 'translate(-2px, 0) scale(1, 1)', offset: 0.75 },
      { transform: 'translate(0, 0) scale(1, 1)' },
    ],
    520,
  ],
};

export function playReaction(el, name) {
  const r = REACTIONS[name];
  if (!el || !el.animate || !r) return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  el.getAnimations().forEach((a) => a.cancel());
  el.animate(r[0], { duration: r[1], easing: 'ease-out' });
}
