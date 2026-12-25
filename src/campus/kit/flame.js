/*
 * The lamp flame, painted once onto a 2D canvas. Shared by the opening screen,
 * the reflection in the bird's eye and the lamp at the gate, so it reads as
 * the same flame throughout. Kept free of three.js: the opening screen needs
 * it before the 3D code has loaded.
 */
export function drawFlame(g, w, h) {
  const flame = (scale, colors) => {
    const cx = w / 2;
    const base = h * 0.86;
    const fh = h * 0.74 * scale;
    const fw = w * 0.27 * scale;
    g.beginPath();
    g.moveTo(cx, base - fh);
    g.bezierCurveTo(cx + fw * 0.25, base - fh * 0.68, cx + fw, base - fh * 0.5, cx + fw * 0.92, base - fh * 0.24);
    g.bezierCurveTo(cx + fw * 0.8, base + fh * 0.02, cx - fw * 0.8, base + fh * 0.02, cx - fw * 0.92, base - fh * 0.24);
    g.bezierCurveTo(cx - fw, base - fh * 0.5, cx - fw * 0.25, base - fh * 0.68, cx, base - fh);
    const grad = g.createLinearGradient(0, base, 0, base - fh);
    colors.forEach(([s, col]) => grad.addColorStop(s, col));
    g.fillStyle = grad;
    g.fill();
  };
  g.clearRect(0, 0, w, h);
  const halo = g.createRadialGradient(w / 2, h * 0.6, 0, w / 2, h * 0.6, w * 0.5);
  halo.addColorStop(0, 'rgba(255, 180, 70, 0.55)');
  halo.addColorStop(0.5, 'rgba(255, 130, 30, 0.16)');
  halo.addColorStop(1, 'rgba(255, 120, 20, 0)');
  g.fillStyle = halo;
  g.fillRect(0, 0, w, h);
  // Many thin nested tongues blend into one soft flame
  const N = 16;
  for (let i = 0; i < N; i += 1) {
    const t = i / (N - 1);
    const r = 255;
    const gr = Math.round(118 + 132 * t ** 0.8);
    const b = Math.round(18 + 212 * t ** 1.9);
    flame(1 - t * 0.68, [
      [0, `rgba(${r}, ${gr}, ${b}, ${(0.16 + t * 0.2).toFixed(2)})`],
      [0.6, `rgba(${r}, ${Math.min(255, gr + 16)}, ${b}, ${(0.2 + t * 0.16).toFixed(2)})`],
      [1, `rgba(${r}, ${gr}, ${b}, 0.06)`],
    ]);
  }
}
