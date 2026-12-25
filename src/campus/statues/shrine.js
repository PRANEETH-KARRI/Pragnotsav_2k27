import * as THREE from 'three';
import { mix, smooth, skin, sculptor } from './sculpt.js';

/*
 * The stone mandapam that shelters Vinayaka, after the photograph: a stepped
 * base with rows of brass studs, square pillars carved with flowers, a cusped
 * arch between them, a curved eave, three set-back tiers, and a ribbed dome with
 * a lattice, a peacock arch in front and a pot on top. Metres; centred on x = z =
 * 0 with its foot at y = 0.4, as it stands on the dark granite step.
 */
const S = '#97948d';
const PALE = '#aeaaa0';
const DARK = '#5f5d59';
const BRASS = '#c0913a';

export function buildMandapam(p, { mobile = false } = {}) {
  const K = sculptor(p, { fine: mobile ? 0.55 : 0.85 });

  // A square moulding: profile is [half width, height], every edge crisp
  const square = (profile, colour, { shade = null } = {}) => {
    const [pos, normal, uv, index] = [[], [], [], []];
    for (let side = 0; side < 4; side += 1) {
      const turn = (side * Math.PI) / 2;
      const [c, s] = [Math.cos(turn), Math.sin(turn)];
      const at = (x, y, z) => [x * c + z * s, y, -x * s + z * c];
      profile.slice(1).forEach(([w1, y1], i) => {
        const [w0, y0] = profile[i];
        if (w0 === w1 && y0 === y1) return;
        const len = Math.hypot(y1 - y0, w1 - w0);
        const k = pos.length / 3;
        [[-w0, y0, w0], [w0, y0, w0], [w1, y1, w1], [-w1, y1, w1]].forEach((v, j) => {
          pos.push(...at(...v));
          normal.push(...at(0, (w0 - w1) / len, (y1 - y0) / len));
          uv.push(j === 1 || j === 2 ? 1 : 0, i / profile.length);
        });
        index.push(k, k + 1, k + 2, k, k + 2, k + 3);
      });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(index);
    p.put(geo, colour, 0, 0, 0, { shade });
  };
  // Rain and incense darken what faces down
  const aged = (c, at, n) => c.multiplyScalar(0.96 + 0.12 * n.y);
  // A row of studs round the front and both sides
  const studs = (w, y, n, r = 0.013, colour = BRASS) => {
    const count = mobile ? Math.round(n * 0.6) : n;
    for (let i = 0; i < count; i += 1) {
      const t = ((i + 0.5) / count - 0.5) * 2 * (w - 0.02);
      [[t, w], [w, t], [-w, t]].forEach(([x, z]) => p.ball(r, r, r, x, y, z, colour, { seg: 5, rings: 4 }));
    }
  };
  // A carved flower on a face: four broad petals, four narrow, a brass heart
  const flower = (x, y, z, r, turn = 0) => K.group([x, y, z], 1, [0, turn, 0], () => {
    for (let i = 0; i < 8; i += 1) {
      const a = (i * Math.PI) / 4;
      const wide = i % 2 ? 1 : 0.6;
      p.ball(r * 0.4, r * 0.24 * wide, 0.009, Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, 0, PALE, { seg: 12, rings: 7, rot: [0, 0, a] });
      if (i % 2) p.ball(r * 0.09, r * 0.09, 0.008, Math.cos(a) * r * 1.12, Math.sin(a) * r * 1.12, 0, BRASS, { seg: 7, rings: 5 });
    }
    p.ball(r * 0.17, r * 0.17, 0.014, 0, 0, 0.003, BRASS, { seg: 10, rings: 7 });
  });
  // A flat shape with some thickness, facing the front
  const plate = (shape, depth, x, y, z, colour, more) => {
    const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2, curveSegments: mobile ? 6 : 12 });
    geo.setIndex(Array.from({ length: geo.attributes.position.count }, (_, i) => i));
    p.put(geo, colour, x, y, z, more);
  };

  // --- The base: plinth, a band of studs, a hollow neck, another band, and the slab
  square([[0.86, 0.4], [0.86, 0.43], [0.84, 0.445], [0.84, 0.5], [0.86, 0.515], [0.86, 0.545], [0.8, 0.56], [0.765, 0.585], [0.72, 0.6], [0.7, 0.62], [0.7, 0.72], [0.72, 0.74], [0.765, 0.752], [0.79, 0.77], [0.79, 0.795], [0.775, 0.805], [0.775, 0.855], [0.8, 0.872], [0.8, 0.905], [0.76, 0.93], [0.76, 0.95], [0, 0.95]], S, { shade: aged });
  studs(0.842, 0.458, 44);
  studs(0.842, 0.487, 44);
  studs(0.777, 0.818, 40);
  studs(0.777, 0.842, 40);
  // Lotus petals on the slope, and small flowers in the neck
  for (let i = 0; i < 17; i += 1) {
    const t = ((i + 0.5) / 17 - 0.5) * 2 * 0.76;
    [[t, 0.788, 0], [0.788, t, Math.PI / 2], [-0.788, t, -Math.PI / 2]].forEach(([x, z, turn]) => p.ball(0.038, 0.03, 0.012, x, 0.572, z, PALE, { seg: 10, rings: 7, rot: [-0.95, turn, 0] }));
  }
  [-0.5, -0.17, 0.17, 0.5].forEach((t) => [[t, 0.704, 0], [0.704, t, Math.PI / 2], [-0.704, t, -Math.PI / 2]].forEach(([x, z, turn]) => flower(x, 0.67, z, 0.045, turn)));

  // --- Four pillars, panel over panel
  [-1, 1].forEach((k) => [-1, 1].forEach((d) => K.group([k * 0.55, 0, d * 0.5], 1, null, () => {
    square([[0.155, 0.95], [0.155, 1.0], [0.14, 1.02], [0.14, 1.055], [0.12, 1.075], [0.12, 1.12], [0.128, 1.13], [0.128, 1.155], [0.116, 1.165], [0.116, 1.44], [0.128, 1.45], [0.128, 1.475], [0.12, 1.485], [0.12, 1.665], [0.13, 1.675], [0.13, 1.7], [0.12, 1.71], [0.12, 1.9], [0.13, 1.91], [0.13, 1.935], [0.12, 1.945], [0.12, 2.155], [0.14, 2.17], [0.14, 2.205]], S, { shade: aged });
    const faces = [[0, 1, 0], [k, 0, (k * Math.PI) / 2], [-k, 0, (-k * Math.PI) / 2]];
    faces.forEach(([x, z, turn]) => {
      [[2.05, 0.072], [1.805, 0.07], [1.575, 0.066]].forEach(([y, r]) => flower(x * 0.121, y, z * 0.121, r, turn));
      // Fluting on the shaft below
      [-0.075, -0.0375, 0, 0.0375, 0.075].forEach((t) => p.ball(0.0135, 0.13, 0.008, x * 0.117 + z * t, 1.302, z * 0.117 + x * t, PALE, { seg: 8, rings: 8, rot: [0, turn, 0] }));
      [[0.129, 1.142], [0.129, 1.462], [0.131, 1.687], [0.131, 1.922]].forEach(([r, y]) => {
        for (let i = -4; i <= 4; i += 1) p.ball(0.0085, 0.0085, 0.0085, x * r + z * i * 0.026, y, z * r + x * i * 0.026, i % 2 ? PALE : BRASS, { seg: 6, rings: 5 });
      });
    });
  })));

  // Everything over the pillars stands on them
  K.group([0, 0.2, 0], 1, null, () => {
    // --- The cusped arch, front, back and sides
    const bracket = new THREE.Shape();
    bracket.moveTo(0, 0);
    bracket.lineTo(0, -0.33);
    bracket.quadraticCurveTo(0.055, -0.335, 0.05, -0.27);
    bracket.quadraticCurveTo(0.13, -0.27, 0.135, -0.185);
    bracket.quadraticCurveTo(0.22, -0.185, 0.225, -0.1);
    bracket.quadraticCurveTo(0.3, -0.105, 0.305, -0.03);
    bracket.lineTo(0.305, 0);
    [0, Math.PI, Math.PI / 2, -Math.PI / 2].forEach((turn, n) => K.group([0, 0, 0], 1, [0, turn, 0], () => {
      const [half, z] = n < 2 ? [0.43, 0.47] : [0.38, 0.52];
      K.group([-half, 1.99, z], 1, null, () => plate(bracket, 0.07, 0, 0, 0, S, { shade: aged }));
      K.group([half, 1.99, z + 0.07], 1, [0, Math.PI, 0], () => plate(bracket, 0.07, 0, 0, 0, S, { shade: aged }));
      if (n !== 1) [-1, 1].forEach((k) => K.scroll([k * (half - 0.1), 1.9, z + 0.082], [0, 0, 1], 0.045, PALE, { flip: -k }));
    }));

    // --- Lintel with two rows of studs, the curved eave, and three tiers set back
    square([[0.7, 2.005], [0.7, 2.04], [0.685, 2.05], [0.685, 2.12], [0.72, 2.135], [0.72, 2.16], [0.74, 2.17]], S, { shade: aged });
    studs(0.688, 2.067, 46);
    studs(0.688, 2.102, 46);
    const eave = Array.from({ length: 11 }, (_, i) => {
      const a = (i / 10) * (Math.PI / 2);
      return [0.735 + 0.165 * Math.cos(a), 2.2 + 0.17 * Math.sin(a)];
    });
    square([[0.74, 2.17], [0.9, 2.165], [0.912, 2.185], ...eave, [0.75, 2.375], [0.75, 2.4]], S, { shade: aged });
    studs(0.905, 2.186, 58, 0.0105);
    // Little arched windows on the eave
    [-0.52, 0, 0.52].forEach((t) => [[t, 0.875, 0], [0.875, t, Math.PI / 2], [-0.875, t, -Math.PI / 2]].forEach(([x, z, turn]) => K.group([x, 2.262, z], 1, [-0.35, turn, 0], () => {
      p.put(new THREE.TorusGeometry(0.055, 0.0125, 7, 18, Math.PI), PALE, 0, 0, 0);
      p.put(new THREE.TorusGeometry(0.032, 0.0085, 6, 14, Math.PI), PALE, 0, 0, 0);
      p.ball(0.012, 0.014, 0.012, 0, 0.062, 0, BRASS, { seg: 8, rings: 6 });
    })));
    square([[0.7, 2.4], [0.7, 2.455], [0.73, 2.47], [0.745, 2.485], [0.745, 2.505], [0.66, 2.525], [0.625, 2.54], [0.625, 2.59], [0.655, 2.605], [0.665, 2.62], [0.665, 2.64], [0.59, 2.655], [0.565, 2.67], [0.565, 2.715], [0.6, 2.73], [0.61, 2.745], [0.61, 2.765], [0.5, 2.785]], S, { shade: aged });
    studs(0.702, 2.428, 40, 0.0085, PALE);
    studs(0.627, 2.565, 36, 0.0085, PALE);
    studs(0.567, 2.693, 32, 0.0085, PALE);

    // --- The dome: square with soft corners, a lattice cut into it
  const surface = (u, a, out) => {
      const r = [0.5, 0.545, 0.565, 0.565, 0.54, 0.485, 0.39, 0.27, 0.18];
      const y = [2.775, 2.83, 2.9, 2.97, 3.045, 3.11, 3.165, 3.2, 3.215];
      const k = u * 8;
      const n = Math.min(7, Math.floor(k));
      const e = k - n;
      const at = (list) => {
        const [p0, p1, p2, p3] = [list[Math.max(0, n - 1)], list[n], list[n + 1], list[Math.min(8, n + 2)]];
        return 0.5 * (2 * p1 + (p2 - p0) * e + (2 * p0 - 5 * p1 + 4 * p2 - p3) * e * e + (3 * p1 - p0 - 3 * p2 + p3) * e ** 3);
      };
      const [c, s] = [Math.cos(a), Math.sin(a)];
      const corner = mix(1 / (Math.abs(c) ** 7 + Math.abs(s) ** 7) ** (1 / 7), 1, smooth(0.6, 1, u) * 0.8);
      return out.set(c * at(r) * corner, at(y), s * at(r) * corner);
    };
  p.put(skin(28, mobile ? 64 : 104, surface), S, 0, 0, 0, { shade: (c, at, n, u, v) => {
    aged(c, at, n);
    if (v > 0.08 && v < 0.76) c.multiplyScalar(0.78);
  } });
  const bars = mobile ? 0 : 26;
  for (let i = 0; i < bars; i += 1) {
    [-1, 1].forEach((way) => K.tube(Array.from({ length: 11 }, (_, j) => surface(0.1 + j * 0.064, ((i + way * j * 0.3) / bars) * Math.PI * 2, new THREE.Vector3()).toArray()), [0.0085, 0.0085], S, { seg: 24, sides: 7, shade: aged }));
  }
    // The peacock arch on the front of the dome, ring in ring, with brass dots
    K.group([0, 2.8, 0.575], 1, [-0.05, 0, 0], () => {
      [[0.2, 0.017], [0.155, 0.013], [0.112, 0.013], [0.07, 0.012]].forEach(([r, thick], i) => {
        const arc = new THREE.TorusGeometry(r, thick, 8, 34, Math.PI * 1.24);
        arc.rotateZ(-Math.PI * 0.12);
        p.put(arc, i % 2 ? DARK : PALE, 0, 0.13, 0, { scale: [1, 1.15, 1] });
      });
      p.ball(0.19, 0.225, 0.03, 0, 0.14, -0.02, S, { seg: 26, rings: 16 });
      [[0.178, 21], [0.134, 15], [0.09, 10]].forEach(([r, n]) => {
        for (let i = 0; i < n; i += 1) {
          const a = -0.12 * Math.PI + (i / (n - 1)) * Math.PI * 1.24;
          p.ball(0.0092, 0.0092, 0.0092, Math.cos(a) * r, 0.13 + Math.sin(a) * r * 1.15, 0.013, BRASS, { seg: 7, rings: 5 });
        }
      });
      p.ball(0.036, 0.056, 0.022, 0, 0.13, 0.008, PALE, { seg: 14, rings: 10 });
      p.ball(0.016, 0.026, 0.02, 0, 0.13, 0.02, BRASS, { seg: 10, rings: 8 });
      p.ball(0.03, 0.045, 0.02, 0, 0.375, 0, PALE, { seg: 12, rings: 9 });
      [-1, 1].forEach((k) => K.scroll([k * 0.215, 0.035, 0.005], [0, 0, 1], 0.05, PALE, { flip: k }));
    });

    // --- Neck, lotus and pot
    p.lathe([[0.2, 3.2], [0.2, 3.225], [0.15, 3.235], [0.135, 3.26], [0.165, 3.275], [0.165, 3.295], [0.105, 3.31], [0.095, 3.33], [0.125, 3.36], [0.138, 3.4], [0.125, 3.44], [0.085, 3.465], [0.075, 3.48], [0.11, 3.495], [0.11, 3.51], [0.055, 3.53], [0.05, 3.555], [0.035, 3.59], [0, 3.64]], 0, 0, 0, S, { seg: K.count(36) });
    for (let i = 0; i < 16; i += 1) {
      const a = (i / 16) * Math.PI * 2;
      p.ball(0.031, 0.034, 0.012, Math.sin(a) * 0.178, 3.25, Math.cos(a) * 0.178, PALE, { seg: 9, rings: 7, rot: [0.7, a, 0] });
      p.ball(0.012, 0.045, 0.01, Math.sin(a) * 0.132, 3.4, Math.cos(a) * 0.132, PALE, { seg: 7, rings: 7, rot: [0, a, 0] });
    }
  });
}
