import * as THREE from 'three';

/*
 * What a real cinema camera adds to the picture, in one pass over the finished
 * frame: the edges streak with the speed while the bird and the way ahead stay
 * sharp, bright light blooms, the low sun glows through the haze, the corners
 * fall off, and there is a fine grain. `look` fades all of it in and out. It also melts
 * the last picture of one shot into the next.
 */
export function createFilmLens({ renderer, track }) {
  const u = {
    uShot: { value: null },
    uLast: { value: null },
    uMelt: { value: 0 },
    uSize: { value: new THREE.Vector2(1, 1) },
    uAim: { value: new THREE.Vector2(0.5, 0.5) }, // where the camera is heading, on the picture
    uBird: { value: new THREE.Vector3(0.5, 0.4, 0.1) }, // x, y and how far round it stays sharp
    uSun: { value: new THREE.Vector3(0.5, 0.6, 0) }, // x, y and strength
    uSunTint: { value: new THREE.Color('#ff9a4a') },
    uRush: { value: 0 },
    uLook: { value: 0 },
    uDark: { value: 0.4 }, // how much the corners fall off
    uKnee: { value: 0.62 }, // from how bright on light spills over
    uGrain: { value: 0.034 },
    uTime: { value: 0 },
  };
  const mat = track(
    new THREE.ShaderMaterial({
      uniforms: u,
      depthTest: false,
      depthWrite: false,
      fog: false,
      vertexShader: /* glsl */ `
        varying vec2 vAt;
        void main() {
          vAt = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uShot, uLast;
        uniform vec2 uSize, uAim;
        uniform vec3 uBird, uSun, uSunTint;
        uniform float uRush, uLook, uDark, uKnee, uGrain, uTime, uMelt;
        varying vec2 vAt;
        float dice(vec2 p) {
          vec3 q = fract(vec3(p.xyx) * 0.1031);
          q += dot(q, q.yzx + 33.33);
          return fract((q.x + q.y) * q.z);
        }
        void main() {
          vec2 shape = vec2(uSize.x / uSize.y, 1.0);
          float noise = dice(gl_FragCoord.xy + fract(uTime * 7.13) * 61.0);

          // Streaks away from the point ahead; none on it, and none on the bird
          vec2 away = vAt - uAim;
          float edge = smoothstep(0.22, 0.95, length(away * shape));
          edge *= smoothstep(uBird.z, uBird.z * 2.6, length((vAt - uBird.xy) * shape));
          vec2 pace = away * uRush * edge * uLook;
          pace *= min(1.0, 0.008 / max(length(pace), 1e-5)); // never so much that the college smears
          vec3 col = vec3(0.0);
          for (int i = 0; i < 7; i += 1) {
            col += textureLod(uShot, vAt - pace * ((float(i) + noise) / 7.0), 0.0).rgb;
          }
          col /= 7.0;
          if (uMelt > 0.002) col = mix(col, textureLod(uLast, vAt, 0.0).rgb, uMelt);
          vec3 plain = col;

          // Bright light spills over what stands before it
          vec2 px = 26.0 / uSize;
          vec3 wide = textureLod(uShot, vAt + px * vec2(1.0, 0.4), 4.0).rgb + textureLod(uShot, vAt + px * vec2(-0.4, 1.0), 4.0).rgb
            + textureLod(uShot, vAt + px * vec2(-1.0, -0.4), 4.0).rgb + textureLod(uShot, vAt + px * vec2(0.4, -1.0), 4.0).rgb;
          wide *= 0.25;
          vec3 glow = max(wide - uKnee, 0.0);
          col += glow * 0.55;

          vec2 toSun = (vAt - uSun.xy) * shape;
          float far = length(toSun);
          float flare = exp(-far * 9.0) * 0.55 + exp(-far * 2.8) * 0.14 + exp(-abs(toSun.y) * 42.0) * exp(-abs(toSun.x) * 3.2) * 0.12;
          col += uSunTint * flare * uSun.z * (1.0 - col * 0.55);

          // A soft film curve with warm lights and cool shadows
          col = clamp(col, 0.0, 1.0);
          col = mix(col, col * col * (3.0 - 2.0 * col), 0.38);
          float grey = dot(col, vec3(0.3, 0.59, 0.11));
          col = mix(vec3(grey), col, 1.07);
          col += mix(vec3(-0.006, 0.0, 0.014), vec3(0.016, 0.004, -0.014), smoothstep(0.1, 0.8, grey));

          float corner = length((vAt - 0.5) * mix(vec2(1.0), shape, 0.35));
          col *= 1.0 - uDark * smoothstep(0.32, 0.86, corner);
          col += (noise - 0.5) * uGrain;
          gl_FragColor = vec4(mix(plain, col, uLook), 1.0);
        }
      `,
    })
  );
  const quad = new THREE.Mesh(track(new THREE.PlaneGeometry(2, 2)), mat);
  quad.frustumCulled = false;
  const stage = new THREE.Scene();
  stage.add(quad);
  const eye = new THREE.Camera();
  const size = new THREE.Vector2();
  // Two pictures by turns, so the last one of the shot before is still there
  let pair = [];
  let shot = null;
  let melting = false;

  const apply = (time) => {
    renderer.getDrawingBufferSize(size);
    if (!shot || shot.image.width !== size.x || shot.image.height !== size.y) {
      pair.forEach((one) => one.dispose());
      pair = [0, 1].map(() => {
        const one = new THREE.FramebufferTexture(size.x, size.y);
        one.magFilter = THREE.LinearFilter;
        one.minFilter = THREE.LinearMipmapLinearFilter;
        one.generateMipmaps = true;
        return one;
      });
      [shot] = pair;
      u.uMelt.value = 0;
    }
    if (u.uMelt.value > 0.002 && !melting) {
      u.uLast.value = shot;
      shot = pair[shot === pair[0] ? 1 : 0];
    }
    melting = u.uMelt.value > 0.002;
    u.uShot.value = shot;
    if (!melting) u.uLast.value = shot;
    u.uSize.value.copy(size);
    u.uTime.value = time;
    renderer.copyFramebufferToTexture(shot);
    // The smaller copies are for the glow
    const gl = renderer.getContext();
    renderer.state.bindTexture(gl.TEXTURE_2D, renderer.properties.get(shot).__webglTexture);
    gl.generateMipmap(gl.TEXTURE_2D);
    renderer.state.unbindTexture();
    renderer.autoClear = false;
    renderer.render(stage, eye);
    renderer.autoClear = true;
    u.uMelt.value = 0;
  };
  // Over the living home page: only the glow and the colours, and the pale walls stay as they are
  const applyHome = (time, look, dark) => {
    u.uLook.value = look;
    u.uDark.value = dark;
    u.uRush.value = 0;
    u.uSun.value.z = 0;
    u.uKnee.value = 0.8;
    u.uGrain.value = 0.012;
    apply(time);
    u.uLook.value = 0;
    u.uKnee.value = 0.62;
    u.uGrain.value = 0.034;
  };
  return { u, apply, applyHome, dispose: () => pair.forEach((one) => one.dispose()) };
}
