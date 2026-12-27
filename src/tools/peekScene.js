import * as THREE from 'three';
import { createBird } from '../campus/bird/bird.js';
import { PEEK_LONG, SHOTS, SOUNDS, WING_RATE } from '../data/film/peek.js';

/*
 * The stage of the film behind the launch countdown: the bird of the intro just outside
 * the picture, lit from behind. draw(t) puts any moment of it on the canvas.
 *
 * The picture is 1 unit high at the place of the bird, its middle at 0,0.
 */
const FOV = 11; // from afar: up close the eye would come in before the beak
const BACK = 0.5 / Math.tan((FOV * Math.PI) / 360);
const MOODS = {
  dark: { top: '#120a16', low: '#26110f', glow: '#ff9a4a', shine: 0.4, sun: '#ffb06a', power: 5.5, sky: '#6d5a86', ground: '#5a3020', fill: 1, motes: '#ffcf94', tone: 1 },
  light: { top: '#ead5b8', low: '#d6ae80', glow: '#ffe9bd', shine: 0.26, sun: '#ffe2b0', power: 3.4, sky: '#fff4e2', ground: '#b98a62', fill: 1.9, motes: '#fffaf0', tone: 0.9 },
};
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ease = (v) => {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
};
const bump = (t, at, long) => (t > at && t < at + long ? Math.sin(((t - at) / long) * Math.PI) : 0);
// Comes in, stays, and is gone again: 0 .. 1 .. 0
const visit = (t, long, inn, out) => ease(t / inn) * (1 - ease((t - long + out) / out));

export function createPeekScene({ canvas, width, height, dpr }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(dpr);
  renderer.setSize(width, height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const made = [];
  const track = (thing) => (made.push(thing), thing);
  const half = width / height / 2; // from the middle to the side
  const phone = half < 0.5;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, width / height, 0.5, 20);
  camera.position.z = BACK;
  const sun = new THREE.DirectionalLight('#fff', 1); // first: the feathers glow with it
  const hemi = new THREE.HemisphereLight('#fff', '#fff', 1);
  scene.add(sun, sun.target, hemi);

  const bird = createBird({ track, mobile: false });
  scene.add(bird.group);

  // The air behind: the same from left to right, but for the light that comes with the bird
  const air = {
    uTop: { value: new THREE.Color() },
    uLow: { value: new THREE.Color() },
    uGlow: { value: new THREE.Color() },
    uAt: { value: new THREE.Vector3() }, // where, how strong
    uAspect: { value: width / height },
    uTight: { value: phone ? 13 : 7 },
  };
  const wall = new THREE.Mesh(
    track(new THREE.PlaneGeometry(2, 2)),
    track(
      new THREE.ShaderMaterial({
        uniforms: air,
        depthTest: false,
        depthWrite: false,
        vertexShader: 'varying vec2 vAt; void main() { vAt = position.xy * 0.5; gl_Position = vec4(position.xy, 1.0, 1.0); }',
        fragmentShader: `varying vec2 vAt; uniform vec3 uTop, uLow, uGlow, uAt; uniform float uAspect, uTight;
          void main() {
            vec2 p = vec2(vAt.x * uAspect, vAt.y);
            float d = length((p - uAt.xy) * vec2(1.0, 0.85));
            vec3 c = mix(uLow, uTop, smoothstep(-0.5, 0.5, vAt.y)) + uGlow * uAt.z * exp(-d * d * uTight);
            gl_FragColor = vec4(c, 1.0);
            #include <colorspace_fragment>
          }`,
      })
    )
  );
  wall.frustumCulled = false;
  wall.renderOrder = -10;
  scene.add(wall);

  // Dust, seen only where the light is
  const dust = [];
  const many = 90;
  const motes = new THREE.Points(
    track(new THREE.BufferGeometry()),
    track(
      new THREE.ShaderMaterial({
        uniforms: { ...air, uMote: { value: new THREE.Color() }, uSize: { value: height * dpr } },
        transparent: true,
        depthWrite: false,
        vertexShader: `attribute float aSize; varying float vLit; uniform vec3 uAt; uniform float uSize;
          void main() {
            float d = length(position.xy - uAt.xy);
            vLit = uAt.z * exp(-d * d * 5.0);
            gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
            gl_PointSize = aSize * uSize;
          }`,
        fragmentShader: `varying float vLit; uniform vec3 uMote;
          void main() {
            float d = length(gl_PointCoord - 0.5) * 2.0;
            gl_FragColor = vec4(uMote, vLit * (1.0 - smoothstep(0.1, 1.0, d)));
            #include <colorspace_fragment>
          }`,
      })
    )
  );
  for (let i = 0; i < many; i += 1) dust.push({ x: (Math.random() - 0.5) * half * 2.4, y: Math.random(), z: (Math.random() - 0.3) * 0.5, sway: Math.random() * 6.28, up: Math.round(1 + Math.random() * 2) / PEEK_LONG });
  const spots = new Float32Array(many * 3);
  motes.geometry.setAttribute('position', new THREE.BufferAttribute(spots, 3));
  motes.geometry.setAttribute('aSize', new THREE.BufferAttribute(Float32Array.from({ length: many }, () => 0.004 + Math.random() ** 3 * 0.014), 1));
  motes.frustumCulled = false;
  scene.add(motes);

  // One feather of the wing on its own
  let plumes = null;
  bird.group.traverse((part) => {
    if (part.isInstancedMesh && part.geometry.attributes.aFeather) plumes = part;
  });
  const loose = track(plumes.geometry.clone());
  loose.setAttribute('aFeather', new THREE.InstancedBufferAttribute(new Float32Array([0, 0, 0.3]), 3));
  const feather = new THREE.InstancedMesh(loose, plumes.material, 1);
  feather.setMatrixAt(0, new THREE.Matrix4());
  feather.setColorAt(0, new THREE.Color(1.15, 1.1, 1.05));
  feather.frustumCulled = false;
  scene.add(feather);

  let mood = MOODS.dark;
  const setTheme = (theme) => {
    mood = MOODS[theme];
    air.uTop.value.set(mood.top);
    air.uLow.value.set(mood.low);
    air.uGlow.value.set(mood.glow);
    motes.material.uniforms.uMote.value.set(mood.motes);
    sun.color.set(mood.sun);
    sun.intensity = mood.power;
    hemi.color.set(mood.sky);
    hemi.groundColor.set(mood.ground);
    hemi.intensity = mood.fill;
    bird.setTone(mood.tone);
  };
  setTheme('dark');

  const chirps = SOUNDS.filter(([, what]) => what === 'chirp').map(([at]) => at);
  const put = (x, y, z, scale, turn) => {
    bird.group.position.set(x, y, z);
    bird.group.scale.setScalar(scale);
    bird.group.rotation.set(...turn, 'YXZ');
    bird.setPixel((2 * Math.tan((FOV * Math.PI) / 360)) / (height * dpr * scale));
  };

  const level = new THREE.Matrix4();
  const [up, ahead, away] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];

  /*
   * What is seen of it in each shot. t: seconds since it began, long: how long it is,
   * s: -1 at the left side, 1 at the right, edge: where the picture ends there. On a phone
   * it keeps clear of the middle, where the countdown is.
   */
  const PLAY = {
    // Only the beak: a look, a chirp, and gone. The eye begins 0.07 behind its tip
    beak(t, long, s, edge, now) {
      const size = phone ? 1.9 : 2.5;
      const out = visit(t, long, 0.9, 0.35);
      const wary = 0.4 * bump(t, 1.5, 0.5) + 0.3 * bump(t, 3.3, 0.45);
      const sing = Math.max(...chirps.map((at) => Math.max(bump(now, at, 0.1), bump(now, at + 0.14, 0.09), bump(now, at + 0.27, 0.18))));
      const show = (phone ? 0.09 : 0.078) * (out - wary * 0.5) - 0.025; // how much of the beak is in the picture
      const lean = 0.3; // stretches forward, so that its breast stays out of the picture
      const [front, high] = [0.45 * Math.cos(lean) + 0.75 * Math.sin(lean), 0.75 * Math.cos(lean) - 0.45 * Math.sin(lean)];
      const y = phone ? (s < 0 ? 0.24 : -0.26) : 0;
      air.uAt.value.y = y;
      put(edge - s * size * (show - front), y - 0.14 - high * size + 0.02 * Math.sin(t * 1.3), 0, size, [lean, -s * (Math.PI * 0.5 + 0.12), 0]);
      bird.pose({ nod: 0.05 - lean * 0.8 + 0.05 * Math.sin(t * 2.1) + 0.08 * bump(t, 2.2, 0.35), sing: Math.max(sing, 0.02) });
      return out;
    },
    // The tips of the long feathers, that stretch and close
    wing(t, long, s, edge) {
      const size = phone ? 0.8 : 1.15;
      const out = visit(t, long, 1.1, 0.5);
      put(edge + s * size * (1.42 - (phone ? 0.52 : 0.46) * out), (phone ? -0.19 : 0.04) - 0.5 * size, 0, size, [1.05, 0, s * 0.18]);
      bird.pose({ open: 1, pitch: 1, amp: 0.1 + 0.5 * ease((t - 1.2) / 0.4) * (1 - ease((t - 2.1) / 0.5)), phase: (t - 1.3) * WING_RATE * Math.PI * 2 });
      return out;
    },
    // It strikes its wings just below the picture: only their tips come up
    beat(t, long, s, edge) {
      const size = phone ? 0.8 : 1.05;
      const out = visit(t, long, 0.35, 0.6);
      put(edge + s * size * 0.4, -0.5 - size * (1.75 - 0.72 * out), 0, size, [0.1, -s * 0.35, 0]);
      bird.pose({ open: 1, pitch: 0.55, amp: 1.05, phase: (t - 0.1) * WING_RATE * Math.PI * 2 });
      return out;
    },
    // The tail from above, that opens like a fan. The wings are spread, or with
    // their tips beside it the two would look like a beak
    tail(t, long, s, edge) {
      const size = phone ? 0.46 : 0.78;
      const out = visit(t, long, 0.8, 0.35);
      const fan = 0.08 + (phone ? 0.24 : 0.36) * (bump(t, 1.1, 0.5) + bump(t, 1.75, 0.45) + 0.8 * bump(t, 2.6, 0.45));
      const y = phone ? 0.36 : 0.02;
      air.uAt.value.y = y;
      put(edge + s * size * (0.93 - 0.42 * out), y, 0, size, [0, 0, 0]);
      bird.group.quaternion.setFromRotationMatrix(level.makeBasis(up.set(0, s, 0), ahead.set(0, 0, 1), away.set(s, 0, 0)));
      bird.pose({ open: 1, pitch: 1, amp: 0, fan, twist: 0.12 * Math.sin(t * 3) });
      return out;
    },
  };

  const turn = new THREE.Euler();
  const draw = (t) => {
    const now = t % PEEK_LONG;
    const shot = SHOTS.find(({ from, to }) => now >= from && now < to);
    bird.group.visible = Boolean(shot && PLAY[shot.what]);
    feather.visible = shot?.what === 'feather';
    air.uAt.value.z = 0;
    if (shot) {
      const s = shot.side === 'left' ? -1 : 1;
      const edge = s * half;
      const at = now - shot.from;
      const long = shot.to - shot.from;
      let light;
      if (feather.visible) {
        // It rocks down from side to side, as a feather does. On a phone the air takes it out before the title
        const k = at / long;
        const swing = Math.sin(at * 1.9);
        const size = phone ? 0.28 : 0.42;
        light = visit(at, long, 1.4, 1.4);
        feather.position.set(edge - s * (phone ? 0.24 - 0.46 * k * k : 0.15) + swing * (phone ? 0.035 : 0.06), (phone ? 0.57 - 0.32 * k : 0.62 - 1.24 * k) + 0.035 * Math.cos(at * 3.8), 0.1);
        feather.rotation.copy(turn.set(0.35 * Math.cos(at * 1.9), 0.5 + 0.45 * Math.sin(at * 1.1), -1.25 + 0.4 * Math.cos(at * 1.9), 'ZXY'));
        feather.scale.set(size * 0.24, size, size);
        air.uAt.value.set(feather.position.x, feather.position.y * 0.7, 0);
      } else {
        air.uAt.value.set(edge, shot.what === 'beat' ? -0.45 : 0, 0);
        light = PLAY[shot.what](at, long, s, edge, now);
      }
      air.uAt.value.z = light * mood.shine;
      sun.position.set(-s * 0.35, 0.75, -0.9);
    }
    dust.forEach((mote, i) => {
      const y = ((mote.y + now * mote.up) % 1) * 1.3 - 0.65;
      spots.set([mote.x + 0.03 * Math.sin(now * Math.PI * 2 * 4 / PEEK_LONG + mote.sway), y, mote.z], i * 3);
    });
    motes.geometry.attributes.position.needsUpdate = true;
    renderer.render(scene, camera);
  };

  return {
    draw,
    setTheme,
    dispose() {
      made.forEach((thing) => thing.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
