import * as THREE from 'three';

/*
 * The colours of a department, spreading out from behind the sparrow when it opens its wings:
 * coloured powder in three tones that billows to all sides until it fills the picture.
 * It is drawn over the college and the trees, and the bird over it. Only the flight films show it.
 */
const REACH = 2.6; // how far it goes, in half heights of the picture
const LASTS = 1.6; // seconds until it is everywhere

export function createColourBurst({ scene, track, bird }) {
  const u = {
    uGo: { value: 0 },
    uWide: { value: 1 },
    uSpread: { value: 0 },
    uSeed: { value: 0 }, // every department has its own clouds
    uMain: { value: new THREE.Color() },
    uDeep: { value: new THREE.Color() },
    uPale: { value: new THREE.Color() },
  };
  const mat = track(
    new THREE.ShaderMaterial({
      uniforms: u,
      // Not `transparent`: those come after everything else, and the bird has to come after this
      blending: THREE.CustomBlending,
      blendSrcAlpha: THREE.ZeroFactor,
      blendDstAlpha: THREE.OneFactor,
      depthFunc: THREE.AlwaysDepth, // over everything, and still leaving its depth
      fog: false,
      vertexShader: /* glsl */ `
        uniform float uWide;
        varying vec2 vAt;
        void main() {
          vAt = position.xy * vec2(uWide, 1.0) * 4.0; // 1 is half the height of the picture
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uGo, uSpread, uSeed;
        uniform vec3 uMain, uDeep, uPale;
        varying vec2 vAt;
        float dice(vec2 p) {
          vec3 q = fract(vec3(p.xyx) * 0.1031);
          q += dot(q, q.yzx + 33.33);
          return fract((q.x + q.y) * q.z);
        }
        float noise(vec2 p) {
          vec2 i = floor(p), f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(mix(dice(i), dice(i + vec2(1.0, 0.0)), f.x), mix(dice(i + vec2(0.0, 1.0)), dice(i + 1.0), f.x), f.y);
        }
        float cloud(vec2 p) {
          float sum = 0.0, part = 0.5;
          for (int i = 0; i < 5; i += 1) {
            sum += noise(p) * part;
            p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3;
            part *= 0.5;
          }
          return sum;
        }
        void main() {
          float r = length(vAt * vec2(0.74, 1.0)); // wider than high, as the wings are
          // The billows grow with it, so the powder is seen to fly outwards
          vec2 q = vAt * 2.1 / (0.42 + uSpread * 0.62);
          vec2 bend = vec2(cloud(q + 3.1 + uSeed), cloud(q + 11.7 + uSeed)) - 0.5;
          vec2 at = q + uSeed + bend * 1.9 - normalize(vAt + 1e-4) * uGo * 0.35;
          float a = cloud(at);
          float b = cloud(at * 1.35 + 21.0);
          float light = a - cloud(at + vec2(0.16, -0.22)); // lit from above
          float edge = r * (1.0 + (a - 0.5) * 1.5);
          float front = uSpread * ${REACH.toFixed(1)};
          float seen = smoothstep(0.0, 0.32 + 0.2 * uSpread, front - edge);
          seen = max(seen, smoothstep(0.72, 0.97, uSpread)); // and no corner is left out
          // The pale tone goes first, then the colour itself, then the deep one
          vec3 col = mix(uPale, uMain, smoothstep(0.05, 0.6, front * 0.92 - edge));
          col = mix(col, uDeep, smoothstep(0.36, 0.62, b) * smoothstep(0.2, 1.1, front * 0.86 - r) * 0.92);
          col = mix(col, uPale, smoothstep(0.58, 0.78, a) * 0.34);
          col *= 0.86 + light * 1.3;
          // Deeper right behind the bird, so its wings stand out
          col = mix(col, uDeep, 0.6 * exp(-r * r * 4.5));
          // Grains of powder that fly ahead
          vec2 grid = vAt * 26.0 / (0.3 + uSpread);
          vec2 cell = floor(grid);
          float luck = dice(cell + 5.0);
          float grain = smoothstep(0.34, 0.12, length(fract(grid) - 0.5 - (vec2(dice(cell), dice(cell + 9.0)) - 0.5) * 0.5));
          grain *= step(0.86, luck) * smoothstep(0.0, 0.1, front * 1.35 - r) * (1.0 - smoothstep(0.35, 0.75, r - front * 0.75));
          col = mix(col, mix(uPale, uMain, dice(cell + 2.0)), grain * (1.0 - seen));
          float full = max(seen, grain * 0.9);
          if (full < 0.01) discard;
          gl_FragColor = vec4(clamp(col, 0.0, 1.0), full);
          #include <colorspace_fragment>
        }
      `,
    })
  );
  const sheet = new THREE.Mesh(track(new THREE.PlaneGeometry(1, 1)), mat);
  sheet.frustumCulled = false;
  sheet.renderOrder = 900;
  // Everything counts as farther than the colours, however near it stands, and only the bird as nearer
  const within = (part, near, far) => {
    part.onBeforeRender = (renderer) => sheet.visible && renderer.getContext().depthRange(near, far);
    part.onAfterRender = (renderer) => renderer.getContext().depthRange(0, 1);
  };
  within(sheet, 0.1, 0.1);
  bird.traverse((part) => {
    if (!part.isMesh) return;
    if (!part.material.transparent) part.renderOrder = 901;
    within(part, 0, 0.1);
  });
  sheet.visible = false;
  scene.add(sheet);
  const hsl = {};

  return {
    // The tones of one colour: its neighbour on the wheel, deeper, and a pale one
    setColour(hex) {
      u.uMain.value.set(hex).getHSL(hsl);
      u.uSeed.value = Math.round((hsl.h + hsl.l) * 97) * 1.7;
      const strong = Math.min(1, Math.max(0.42, hsl.s * 1.1)); // a grey one gets some colour too
      u.uMain.value.setHSL(hsl.h, Math.max(0.36, hsl.s), Math.min(0.62, hsl.l));
      u.uDeep.value.setHSL((hsl.h + 0.965) % 1, strong, hsl.l * 0.42);
      u.uPale.value.setHSL((hsl.h + 0.04) % 1, hsl.s, 0.5 + hsl.l * 0.42);
    },
    // go: seconds since the wings opened; at: the bird; behind: metres behind it
    show(go, at, camera, behind) {
      sheet.visible = go > 0;
      if (!sheet.visible) return;
      const k = Math.min(1, go / LASTS);
      u.uGo.value = go;
      u.uSpread.value = 1 - (1 - k) ** 1.7;
      const far = at.distanceTo(camera.position);
      const deep = 1 + behind / far; // farther along the line of sight, so it stays behind the bird
      sheet.position.copy(at).sub(camera.position).multiplyScalar(deep).add(camera.position);
      sheet.quaternion.copy(camera.quaternion);
      const high = 2 * Math.tan((camera.fov * Math.PI) / 360) * far * deep;
      u.uWide.value = camera.aspect;
      sheet.scale.set(high * camera.aspect * 2, high * 2, 1); // twice the picture: the bird is not in its middle
    },
    hide() {
      sheet.visible = false;
    },
  };
}
