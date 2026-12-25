import * as THREE from 'three';

/*
 * The crest of the Silver Jubilee in golden dots. They stand exactly where the opening
 * screen shows the crest (.intro__crest in main.css has the same size and place), then they
 * scatter and rush past us.
 */
const DEEP = 3.3; // how far before the lens
export const CREST = { min: 230, share: 0.46, max: 430, rise: 0.06 }; // px, of the shorter side, px, of the height

export function createGoldDots({ scene, track, mobile, crest }) {
  if (!crest) return { show() {}, hide() {}, fit() {}, setTheme() {} };
  const N = 200;
  const canvas = document.createElement('canvas');
  canvas.width = N;
  canvas.height = N;
  const g = canvas.getContext('2d', { willReadFrequently: true });
  g.drawImage(crest, 0, 0, N, N);
  const { data } = g.getImageData(0, 0, N, N);
  const spots = [];
  for (let y = 0; y < N; y += 1) for (let x = 0; x < N; x += 1) if (data[(y * N + x) * 4 + 3] > 110) spots.push([x, y]);
  const count = Math.min(spots.length, mobile ? 4500 : 8000);
  for (let i = 0; i < count; i += 1) {
    const j = i + Math.floor(Math.random() * (spots.length - i));
    [spots[i], spots[j]] = [spots[j], spots[i]];
  }
  const from = new Float32Array(count * 3);
  const push = new Float32Array(count * 3);
  const dice = new Float32Array(count * 2);
  for (let i = 0; i < count; i += 1) {
    const [x, y] = spots[i];
    from.set([(x + Math.random()) / N - 0.5, 0.5 - (y + Math.random()) / N, 0], i * 3);
    // Every dot is thrown its own way
    const a = Math.random() * Math.PI * 2;
    const r = Math.sqrt(Math.random());
    push.set([Math.cos(a) * r, Math.sin(a) * r, Math.random() * 2 - 1], i * 3);
    dice.set([Math.random(), Math.random()], i * 2);
  }
  const geo = track(new THREE.BufferGeometry());
  geo.setAttribute('position', new THREE.BufferAttribute(from, 3));
  geo.setAttribute('aPush', new THREE.BufferAttribute(push, 3));
  geo.setAttribute('aDice', new THREE.BufferAttribute(dice, 2));
  const u = {
    uTime: { value: 0 },
    uWide: { value: 1 }, // the crest, in units at that depth
    uRise: { value: 0 },
    uDot: { value: 2 },
    uHit: { value: 1.15 }, // when they let go
    uInk: { value: new THREE.Color('#eef4ff') },
    uGold: { value: new THREE.Color('#ffc14a') },
  };
  const mat = track(
    new THREE.ShaderMaterial({
      uniforms: u,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      fog: false,
      vertexShader: /* glsl */ `
        attribute vec3 aPush;
        attribute vec2 aDice;
        uniform float uTime, uWide, uRise, uDot, uHit;
        varying float vGold, vSeen;
        void main() {
          vec3 at = vec3(position.xy * uWide + vec2(0.0, uRise), -${DEEP.toFixed(1)});
          // From the middle outwards; every dot rushes off to the side and at us, faster and faster
          float r = length(position.xy);
          float since = max(0.0, uTime - uHit - r * 0.22 - aDice.x * 0.1);
          vec2 out1 = (position.xy + aPush.xy * 0.12) / max(0.08, r);
          float go = since * (0.7 + aDice.y) + since * since * (1.6 + 2.6 * aDice.x);
          at.xy += out1 * go * (0.55 + 0.6 * aDice.y) + aPush.xy * since * 0.7;
          at.z += go * (0.9 + 1.5 * aDice.x);
          vGold = max(smoothstep(0.0, 0.16, since), 0.55 * smoothstep(uHit - 0.45, uHit - 0.05, uTime + aDice.y * 0.2));
          float shine = 0.7 + 0.3 * sin(uTime * 13.0 + aDice.x * 40.0);
          vSeen = mix(0.95, shine, step(0.001, since)) * (1.0 - smoothstep(0.75 + aDice.x * 0.5, 1.35 + aDice.x * 0.75, since));
          gl_Position = projectionMatrix * vec4(at, 1.0);
          gl_PointSize = uDot * (1.0 + smoothstep(0.0, 0.3, since) * aDice.y * 2.4) * (${DEEP.toFixed(1)} / max(0.35, -at.z));
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uInk, uGold;
        varying float vGold, vSeen;
        void main() {
          float far = length(gl_PointCoord - 0.5) * 2.0;
          float dot1 = 1.0 - smoothstep(0.45, 1.0, far);
          vec3 gold = mix(uGold, vec3(1.0, 0.95, 0.74), (1.0 - smoothstep(0.0, 0.5, far)) * 0.7);
          gl_FragColor = vec4(mix(uInk, gold, vGold), dot1 * vSeen);
          #include <colorspace_fragment>
        }
      `,
    })
  );
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  points.renderOrder = 500;
  points.visible = false;
  scene.add(points);

  return {
    show(t, hit) {
      points.visible = t < hit + 2.2;
      u.uTime.value = t;
      u.uHit.value = hit;
    },
    hide() {
      points.visible = false;
    },
    fit(width, height, fov, ratio) {
      const unit = (2 * DEEP * Math.tan((fov * Math.PI) / 360)) / height;
      const side = Math.min(CREST.max, Math.max(CREST.min, CREST.share * Math.min(width, height)));
      u.uWide.value = side * unit;
      u.uRise.value = CREST.rise * height * unit;
      u.uDot.value = Math.max(2.2, side / 118) * ratio;
    },
    setTheme(theme) {
      u.uInk.value.set(theme === 'light' ? '#12356b' : '#eef4ff');
      u.uGold.value.set(theme === 'light' ? '#c07a08' : '#ffb938');
    },
  };
}
