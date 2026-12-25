import * as THREE from 'three';

/*
 * The finish of the campus in the films: what each thing is made of. Every piece gets its own
 * grain and relief (plaster, cast concrete, wood, bark, asphalt, car paint...), shows the
 * college around it as far as it shines, and lies in soft shade where it meets another.
 * Heavy, so only the recorder and the map viewer use it; the live home page does without.
 */

// name: [tile in units, relief, grain in the colour, shine 0..1, mirror at a straight look, blotches, streaks of rain]
const STUFFS = {
  none: [1, 0, 0, 0, 0, 0, 0],
  plaster: [2.6, 0.34, 0.16, 0.3, 0.025, 0.1, 0.16],
  concrete: [3.1, 0.5, 0.3, 0.28, 0.025, 0.17, 0.2],
  wood: [1.5, 0.4, 0.42, 0.45, 0.03, 0.1, 0.04],
  steel: [0.9, 0.16, 0.12, 0.72, 0.07, 0.06, 0.06],
  metal: [0.8, 0.14, 0.2, 0.8, 0.3, 0.05, 0.03],
  rubber: [0.5, 0.3, 0.2, 0.4, 0.03, 0.05, 0],
  asphalt: [1.9, 0.75, 0.34, 0.36, 0.03, 0.16, 0],
  soil: [2.4, 0.95, 0.34, 0.05, 0.004, 0.14, 0],
  stone: [1.7, 0.55, 0.34, 0.42, 0.035, 0.12, 0.05],
  bark: [1.15, 1.1, 0.5, 0.12, 0.012, 0.14, 0],
  cloth: [0.42, 0.4, 0.2, 0.05, 0.01, 0.05, 0],
  tile: [2.2, 0.05, 0.08, 0.86, 0.05, 0.05, 0],
  glass: [5.5, 0.035, 0.1, 0.97, 0.2, 0, 0],
  car: [0.35, 0.012, 0.03, 0.95, 0.1, 0.02, 0],
  leaf: [0.7, 0.35, 0.22, 0.5, 0.03, 0.12, 0],
  print: [2.2, 0.04, 0.05, 0.6, 0.03, 0.03, 0.03],
};
const NAMES = Object.keys(STUFFS);
const MACRO = NAMES.length; // two more sheets: blotches, and streaks of rain
const STREAK = MACRO + 1;
export const stuffId = (name) => NAMES.indexOf(name);

let marking = false; // pieces only carry their stuff when there is a use for it
export const markStuff = (on) => (marking = on);

/* What a piece is most likely made of, by its colour, how thin it is and its shape. */
const hsl = { h: 0, s: 0, l: 0 };
function guess(colour, thin, shape, gloss) {
  colour.getHSL(hsl, THREE.SRGBColorSpace);
  const { h, s, l } = hsl;
  const slate = h > 0.48 && h < 0.68 && s < 0.32 && l < 0.44 && l > 0.1;
  if (slate && shape !== 'bar' && shape !== 'ring') return 'glass';
  if (l < 0.17) return 'rubber';
  if (gloss) return s < 0.12 && l < 0.7 ? 'metal' : 'car';
  if (h > 0.17 && h < 0.46 && s > 0.2) return shape === 'box' ? 'steel' : 'leaf';
  if (h > 0.02 && h < 0.13 && s > 0.12 && s < 0.62 && l < 0.5) return shape === 'bar' && thin > 0.1 ? 'bark' : 'wood';
  if (shape === 'bar' || shape === 'ring') return s < 0.12 && l < 0.8 ? 'metal' : 'steel';
  if (s < 0.14 || l > 0.8) {
    if (l > 0.78) return thin < 0.05 ? 'steel' : 'plaster';
    if (thin < 0.05) return 'metal';
    return shape === 'ball' ? 'stone' : 'concrete';
  }
  return thin < 0.12 ? 'steel' : 'plaster';
}

/* The mark on every point of a piece: its stuff, and behind the point a number of its own. */
export function mark(geo, colour, shape, gloss) {
  if (!marking) return;
  if (geo.attributes.aStuff) return; // it knows already
  const { min, max } = geo.boundingBox;
  const thin = shape === 'bar' ? geo.parameters.radiusTop * 2 : Math.min(max.x - min.x, max.y - min.y, max.z - min.z);
  const id = stuffId(geo.userData.stuff || guess(colour, thin, shape, gloss)) + 0.05 + Math.random() * 0.9;
  geo.setAttribute('aStuff', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count).fill(id), 1));
}

// --- The sheets of grain ------------------------------------------------------------------
const SIZE = 512;
/* Every sheet is a height and a tone; the slopes of the height become the relief. */
function drawSheets() {
  const wrap = (v, n) => ((v % n) + n) % n;
  const table = Float32Array.from({ length: 65536 }, Math.random);
  // Noise that repeats after `px` by `py` cells
  const noise = (x, y, px, py, seed) => {
    const [xi, yi] = [Math.floor(x), Math.floor(y)];
    let [u, v] = [x - xi, y - yi];
    u = u * u * (3 - 2 * u);
    v = v * v * (3 - 2 * v);
    const at = (i, j) => table[(wrap(i, px) * 157 + wrap(j, py) * 3571 + seed * 7919) & 65535];
    const [a, b, c, d] = [at(xi, yi), at(xi + 1, yi), at(xi, yi + 1), at(xi + 1, yi + 1)];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const cloud = (x, y, nx, ny, seed, octaves = 4) => {
    let [sum, amp, all] = [0, 1, 0];
    for (let o = 0; o < octaves; o += 1) {
      const k = 2 ** o;
      sum += noise(x * nx * k, y * ny * k, nx * k, ny * k, seed + o * 13) * amp;
      all += amp;
      amp *= 0.55;
    }
    return sum / all;
  };
  // Distance to the nearest of a scatter of points: pebbles, pores, plates. Returns [nearest, edge]
  const cells = (x, y, n, seed) => {
    const [cx, cy] = [Math.floor(x * n), Math.floor(y * n)];
    let [first, second] = [9, 9];
    for (let j = -1; j < 2; j += 1) {
      for (let i = -1; i < 2; i += 1) {
        const k = (wrap(cx + i, n) * 157 + wrap(cy + j, n) * 3571 + seed * 7919) & 65535;
        const d = Math.hypot(cx + i + table[k] - x * n, cy + j + table[(k + 977) & 65535] - y * n);
        if (d < first) [second, first] = [first, d];
        else if (d < second) second = d;
      }
    }
    return [first, second - first];
  };
  const step = (a, b, v) => {
    const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  // x, y in 0..1; gives [height, tone], both about 0..1 with 0.5 in the middle
  const PAINT = {
    plaster: (x, y) => {
      const sweep = cloud(x + 0.05 * cloud(x, y, 3, 3, 5, 2), y, 5, 14, 1);
      const sand = noise(x * 190, y * 190, 190, 190, 3);
      const crack = step(0.012, 0.0, Math.abs(cloud(x, y, 3, 3, 9, 5) - 0.5)) * step(0.56, 0.68, cloud(x, y, 2, 2, 21, 2));
      return [sweep * 0.6 + sand * 0.25 - crack * 0.4, 0.5 + (sweep - 0.5) * 0.8 + (sand - 0.5) * 0.3 - crack * 0.5];
    },
    concrete: (x, y) => {
      const [pore] = cells(x, y, 26, 4);
      const pit = step(0.16, 0.05, pore) * step(0.4, 0.7, noise(x * 26, y * 26, 26, 26, 8));
      const board = step(0.02, 0.0, Math.abs(((y * 4) % 1) - 0.5) - 0.482);
      const grit = cloud(x, y, 60, 60, 2, 3);
      return [grit * 0.45 - pit * 0.8 - board * 0.1 + 0.2, 0.5 + (cloud(x, y, 4, 4, 6) - 0.5) * 1.1 + (grit - 0.5) * 0.7 - pit * 0.5 - board * 0.14];
    },
    wood: (x, y) => {
      const bend = cloud(x, y, 2, 2, 3, 3) * 0.2;
      const ring = Math.abs(Math.sin((x * 9 + Math.round(8) * bend) * Math.PI * 2 + cloud(x, y, 6, 1, 4, 2) * 5));
      const fibre = noise(x * 210, y * 6, 210, 6, 5);
      return [ring * 0.35 + fibre * 0.4, 0.28 + ring * 0.26 + fibre * 0.3];
    },
    steel: (x, y) => {
      const peel = cloud(x, y, 44, 44, 7, 2);
      const chip = step(0.71, 0.75, cloud(x, y, 9, 9, 17));
      return [peel * 0.5 - chip * 0.35, 0.52 + (cloud(x, y, 4, 4, 8) - 0.5) * 0.5 - chip * 0.4];
    },
    metal: (x, y) => {
      const brush = noise(x * 5, y * 240, 5, 240, 3) * 0.6 + noise(x * 13, y * 120, 13, 120, 4) * 0.4;
      return [brush * 0.5, 0.5 + (brush - 0.5) * 0.5 + (cloud(x, y, 5, 5, 6) - 0.5) * 0.4];
    },
    rubber: (x, y) => {
      const [, edge] = cells(x, y, 40, 5);
      return [step(0, 0.3, edge) * 0.5, 0.45 + (cloud(x, y, 6, 6, 8) - 0.5) * 0.6];
    },
    asphalt: (x, y) => {
      const [near, edge] = cells(x, y, 58, 7);
      const [fine] = cells(x, y, 110, 9);
      const chip = step(0.62, 0.15, near) * step(0, 0.16, edge);
      const shade = table[((Math.floor(near * 40) + Math.floor(x * 58) * 71) & 65535)];
      return [chip * 0.6 + (1 - fine) * 0.25, 0.36 + chip * (0.12 + shade * 0.2) + (cloud(x, y, 5, 5, 3) - 0.5) * 0.5];
    },
    soil: (x, y) => {
      const lumps = cloud(x, y, 12, 12, 5, 5);
      const [near] = cells(x, y, 34, 6);
      const pebble = step(0.3, 0.12, near) * step(0.62, 0.7, noise(x * 34, y * 34, 34, 34, 12));
      return [lumps * 0.75 + pebble * 0.45, 0.5 + (lumps - 0.5) * 1.1 + pebble * 0.25];
    },
    stone: (x, y) => {
      const [near, edge] = cells(x, y, 44, 3);
      const grain = noise(x * 88, y * 88, 88, 88, 4);
      return [step(0, 0.2, edge) * 0.35 + cloud(x, y, 9, 9, 5) * 0.5, 0.3 + grain * 0.34 + step(0.4, 0.1, near) * 0.14];
    },
    bark: (x, y) => {
      const twist = cloud(x, y, 4, 3, 5, 3) * 0.09;
      const groove = Math.abs(cloud(x + twist, y, 11, 3, 6, 4) - 0.5) * 2;
      const plate = step(0.02, 0.3, groove);
      return [plate * 0.75 + cloud(x, y, 40, 22, 9, 2) * 0.3, 0.24 + plate * 0.32 + cloud(x, y, 20, 12, 2, 3) * 0.26];
    },
    cloth: (x, y) => {
      const n = 48;
      const over = (Math.floor(x * n) + Math.floor(y * n)) % 2;
      const thread = over ? Math.sin(((x * n) % 1) * Math.PI) : Math.sin(((y * n) % 1) * Math.PI);
      return [thread * 0.6, 0.36 + thread * 0.26];
    },
    tile: (x, y) => [cloud(x, y, 4, 4, 5, 2) * 0.5, 0.5 + (cloud(x, y, 7, 7, 9) - 0.5) * 0.7],
    glass: (x, y) => [cloud(x, y, 3, 3, 4, 2) * 0.9, 0.56 + (cloud(x, y, 4, 9, 6) - 0.5) * 0.6],
    car: (x, y) => [cloud(x, y, 60, 60, 4, 2) * 0.4, 0.5 + (noise(x * 230, y * 230, 230, 230, 5) - 0.5) * 0.5],
    leaf: (x, y) => {
      const [, edge] = cells(x, y, 16, 8);
      return [step(0, 0.14, edge) * 0.5, 0.4 + step(0, 0.1, edge) * 0.12 + (cloud(x, y, 5, 5, 6) - 0.5) * 0.6];
    },
    print: (x, y) => [cloud(x, y, 6, 6, 3, 2) * 0.5, 0.5 + (cloud(x, y, 8, 8, 4) - 0.5) * 0.5],
  };
  const data = new Uint8Array(SIZE * SIZE * 4 * (NAMES.length + 2)).fill(128);
  const high = new Float32Array(SIZE * SIZE);
  const tone = new Float32Array(SIZE * SIZE);
  const sheet = (layer, paint) => {
    let mean = 0;
    for (let j = 0, i = 0; j < SIZE; j += 1) {
      for (let k = 0; k < SIZE; k += 1, i += 1) {
        [high[i], tone[i]] = paint(k / SIZE, j / SIZE);
        mean += tone[i];
      }
    }
    mean /= SIZE * SIZE;
    for (let j = 0, i = 0; j < SIZE; j += 1) {
      for (let k = 0; k < SIZE; k += 1, i += 1) {
        const dx = high[j * SIZE + ((k + 1) & 511)] - high[j * SIZE + ((k + 511) & 511)];
        const dy = high[((j + 1) & 511) * SIZE + k] - high[((j + 511) & 511) * SIZE + k];
        const o = (layer * SIZE * SIZE + i) * 4;
        data[o] = Math.max(0, Math.min(255, (0.5 + tone[i] - mean) * 255)); // the middle is always 0.5: no wall gets darker by it
        data[o + 1] = Math.max(0, Math.min(255, high[i] * 255));
        data[o + 2] = Math.max(0, Math.min(255, 128 - dx * 200));
        data[o + 3] = Math.max(0, Math.min(255, 128 - dy * 200));
      }
    }
  };
  NAMES.forEach((name, layer) => PAINT[name] && sheet(layer, PAINT[name]));
  sheet(MACRO, (x, y) => [0, 0.5 + (cloud(x, y, 4, 4, 31, 6) - 0.5) * 1.7]);
  sheet(STREAK, (x, y) => {
    const run = cloud(x, y, 34, 2, 41, 3);
    return [0, 0.5 - step(0.52, 0.8, run) * 0.9 * step(0.3, 0.62, cloud(x, y, 5, 2, 44, 2))];
  });
  const tex = new THREE.DataArrayTexture(data, SIZE, SIZE, NAMES.length + 2);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

// Where the college is looked at all round, for the reflections. Between two of them they melt
const SPOTS = [
  [-53, 4, 122], [-53, 4, 60], [0, 4, 40], [30, 4, 66], [0, 2.6, 14], [0, 5, -28], [0, 5, -64], [0, 5, -96], [0, 5, -127], [0, 5, -152],
  [28, 5, -154], [66.8, 5, -122], [66.8, 5, -160], [66.8, 5, -202], [67.5, 4.4, -258], [97, 4.6, -245.4], [95, 5, -146], [121, 5, -133], [0, 34, 50], [0, 60, -110],
].map((at) => new THREE.Vector3(...at));

export function createFinish({ renderer, scene, camera, track }) {
  const blank = track(new THREE.WebGLCubeRenderTarget(1));
  const u = {
    uGrain: { value: track(drawSheets()) },
    uStuffA: { value: NAMES.map((n) => new THREE.Vector4(...STUFFS[n].slice(0, 4))) },
    uStuffB: { value: NAMES.map((n) => new THREE.Vector4(...STUFFS[n].slice(4), 0)) },
    uSeenA: { value: blank.texture },
    uSeenB: { value: blank.texture },
    uSeenMix: { value: 0 },
    uSeen: { value: 0 },
    uFine: { value: 1 },
    uShade: { value: null },
    uShadeOn: { value: 0 },
    uSpan: { value: new THREE.Vector2(1, 1) },
  };

  /* Adds the finish to a material, after whatever it already does. */
  const dressed = new WeakSet();
  const dress = (mat, base, { local = false, facade = false, only = false } = {}) => {
    if (dressed.has(mat)) return;
    dressed.add(mat);
    // Some take over the shader of another that already has its finish: then from before that
    const before = mat.onBeforeCompile.bare || mat.onBeforeCompile;
    const key = mat.customProgramCacheKey.bare || mat.customProgramCacheKey.call(mat);
    mat.onBeforeCompile = (shader, gl) => {
      before.call(mat, shader, gl);
      Object.assign(shader.uniforms, u, { uBase: { value: base + 0.5 } });
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aStuff;\nuniform float uBase;\nvarying vec3 vSolid;\nvarying float vStuff;')
        .replace(
          '#include <worldpos_vertex>',
          `#include <worldpos_vertex>
          {
            vec4 solid = vec4(transformed, 1.0);
            float who = 0.0;
            #ifdef USE_INSTANCING
              who = fract(dot(instanceMatrix[3].xyz, vec3(0.731, 0.437, 0.913)));
              ${local ? 'solid.xyz = solid.xyz * vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)) + who * 9.0;' : 'solid = instanceMatrix * solid;'}
            #endif
            ${local ? '' : 'solid = modelMatrix * solid;'}
            vSolid = solid.xyz;
            vStuff = aStuff > 0.5 ? aStuff : uBase + (who - 0.5) * 0.9;
          }`
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform sampler2DArray uGrain;
          uniform samplerCube uSeenA, uSeenB;
          uniform sampler2D uShade;
          uniform vec4 uStuffA[${NAMES.length}];
          uniform vec4 uStuffB[${NAMES.length}];
          uniform float uSeenMix, uSeen, uFine, uShadeOn;
          uniform vec2 uSpan;
          varying vec3 vSolid;
          varying float vStuff;
          float fineShine = 0.0;
          float fineMirror = 0.0;
          float fineShade = 1.0;`
        )
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
          {
            int id = int(floor(vStuff + 0.001));
            ${facade ? 'if (diffuseColor.b > diffuseColor.r * 1.12 && dot(diffuseColor.rgb, vec3(0.333)) < 0.16) id = ' + stuffId('glass') + ';' : ''}
            float own = fract(vStuff);
            vec4 a = uStuffA[id];
            vec4 b = uStuffB[id];
            fineShine = a.w;
            fineMirror = b.x;
            ${
              only
                ? ''
                : `
            vec3 up = inverseTransformDirection(normal, viewMatrix);
            vec3 w = pow(abs(up), vec3(6.0));
            w /= w.x + w.y + w.z;
            vec3 at = vSolid / a.x + own * 5.3;
            vec3 dX = dFdx(vSolid) / a.x;
            vec3 dY = dFdy(vSolid) / a.x;
            float sheet = float(id);
            vec4 g = vec4(0.0);
            vec3 lean = vec3(0.0);
            if (w.x > 0.03) { vec4 s = textureGrad(uGrain, vec3(at.zy, sheet), dX.zy, dY.zy); g += s * w.x; lean += w.x * vec3(0.0, s.a - 0.502, s.b - 0.502); }
            if (w.y > 0.03) { vec4 s = textureGrad(uGrain, vec3(at.xz, sheet), dX.xz, dY.xz); g += s * w.y; lean += w.y * vec3(s.b - 0.502, 0.0, s.a - 0.502); }
            if (w.z > 0.03) { vec4 s = textureGrad(uGrain, vec3(at.xy, sheet), dX.xy, dY.xy); g += s * w.z; lean += w.z * vec3(s.b - 0.502, s.a - 0.502, 0.0); }
            // Blotches of two sizes, wider than any piece, so that no two walls are alike
            vec2 flatAt = w.y > 0.5 ? vSolid.xz : vec2(vSolid.x + vSolid.z, vSolid.y);
            float wide = texture(uGrain, vec3(flatAt / 23.0, ${MACRO}.0)).r + texture(uGrain, vec3(flatAt.yx / 5.7 + 0.3, ${MACRO}.0)).r - 1.0;
            float run = texture(uGrain, vec3(flatAt / vec2(4.6, 15.0) + own, ${STREAK}.0)).r - 0.5;
            float tone = 1.0 + ((g.r - 0.5) * 2.0 * a.z + wide * b.y + run * b.z * (1.0 - w.y) + (own - 0.5) * b.y * 0.5);
            diffuseColor.rgb *= mix(1.0, clamp(tone, 0.35, 1.5), uFine);
            // Old paint is a little warm where it is darker
            diffuseColor.rgb *= mix(vec3(1.0), vec3(1.01, 1.0, 0.975), uFine * clamp(-wide * 6.0 * b.y, 0.0, 1.0));
            fineShine *= clamp(1.0 + (g.r - 0.5) * 0.5 + wide * 0.12, 0.6, 1.04);
            normal = normalize(normal + (viewMatrix * vec4(lean * a.y * 2.2 * uFine, 0.0)).xyz);`
            }
            fineShade = mix(1.0, texture2D(uShade, gl_FragCoord.xy / uSpan).r, uShadeOn * uFine);
          }`
        )
        .replace(
          '#include <lights_fragment_end>',
          `#include <lights_fragment_end>
          #if NUM_DIR_LIGHTS > 0
          {
            // The sun itself on it, only where the sun reaches
            vec3 eye = normalize(vViewPosition);
            vec3 sunDir = directionalLights[0].direction;
            float facing = max(dot(normal, sunDir), 0.0);
            vec3 full = BRDF_Lambert(diffuseColor.rgb) * directionalLights[0].color * facing;
            float lit = clamp(dot(reflectedLight.directDiffuse, vec3(1.0)) / max(dot(full, vec3(1.0)), 0.0005), 0.0, 1.0);
            float hard = exp2(2.0 + fineShine * 8.0);
            float gleam = pow(max(dot(normal, normalize(sunDir + eye)), 0.0), hard) * (hard + 8.0) / 25.0;
            reflectedLight.directDiffuse += min(directionalLights[0].color * gleam * lit * step(0.001, facing) * facing * (fineMirror + 0.01) * fineShine, vec3(2.5)) * uFine;
          }
          #endif`
        )
        .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= fineShade;\nreflectedLight.directDiffuse *= mix(1.0, fineShade, 0.3);')
        .replace(
          '#include <envmap_fragment>',
          `#include <envmap_fragment>
          if (uSeen > 0.0 && fineShine > 0.06) {
            vec3 eye = normalize(vViewPosition);
            float straight = clamp(dot(normal, eye), 0.0, 1.0);
            // Rough things shine less when looked at along them
            float f = fineMirror + (max(fineShine * fineShine, fineMirror) - fineMirror) * pow(1.0 - straight, 5.0) * fineShine;
            vec3 to = inverseTransformDirection(reflect(-eye, normal), viewMatrix);
            to.x = -to.x; // cube maps are kept mirrored
            float blur = (1.0 - fineShine) * 6.5;
            vec3 seen = mix(textureLod(uSeenA, to, blur).rgb, textureLod(uSeenB, to, blur).rgb, uSeenMix);
            f *= uSeen * uFine * mix(0.35, 1.0, fineShade);
            outgoingLight = outgoingLight * (1.0 - f) + min(seen, vec3(6.0)) * f;
          }`
        );
    };
    mat.onBeforeCompile.bare = before;
    mat.customProgramCacheKey = () => `${key}|fine${+local}${+facade}${+only}`;
    mat.customProgramCacheKey.bare = key;
    mat.needsUpdate = true;
  };

  /* Finds out what everything under `part` is made of. maps: which sheets are which stuff. */
  const c = new THREE.Color();
  const size = new THREE.Vector3();
  const m = new THREE.Matrix4();
  const unshaded = new Set(); // leaves, glass and glow: they throw no soft shade
  const dressAll = (part, maps) => {
    part.traverse((o) => {
      if (o.isPoints || o.isSprite) unshaded.add(o);
      if (!o.isMesh) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      if (mats.some((mat) => mat.transparent || mat.alphaTest || !mat.isMeshLambertMaterial || !mat.colorWrite)) unshaded.add(o);
      mats.forEach((mat) => {
        if (!mat.isMeshLambertMaterial || !mat.colorWrite) return;
        if (dressed.has(mat)) return;
        const key = String(mat.customProgramCacheKey.bare || mat.customProgramCacheKey.call(mat));
        if (/^(enamel|painted|polished)/.test(key)) return; // these have a finish of their own
        if (mat.userData.stuff) return dress(mat, stuffId(mat.userData.stuff));
        if (key.startsWith('glow') || mat.alphaTest) return dress(mat, stuffId('leaf'), { only: true });
        if (mat.transparent) return mat.map ? null : dress(mat, stuffId('glass'), { only: true });
        const known = mat.map && maps.get(mat.map.source);
        if (known === 'asphalt' && mat.color.r > mat.color.b * 1.45) return dress(mat, stuffId('soil')); // the same sheet, sunny: sand and earth
        if (known) return dress(mat, stuffId(known));
        if (mat.userData.flat) return dress(mat, stuffId('concrete'));
        if (mat.emissiveMap) return dress(mat, stuffId('plaster'), { facade: true });
        if (mat.map) return dress(mat, stuffId('print'));
        c.copy(mat.color);
        const unit = o.isInstancedMesh && o.geometry.type === 'BoxGeometry';
        dress(mat, stuffId(mat.vertexColors ? 'plaster' : guess(c, 1, 'box')), { local: o.isInstancedMesh && !unit });
      });
      // Boxes drawn all at once: each has a stuff of its own
      if (o.isInstancedMesh && o.instanceColor && o.geometry.type === 'BoxGeometry' && !mats[0].map && !o.geometry.attributes.aStuff) {
        const own = new Float32Array(o.instanceMatrix.count);
        for (let i = 0; i < own.length; i += 1) {
          o.getMatrixAt(i, m);
          size.setFromMatrixScale(m);
          o.getColorAt(i, c);
          c.multiply(mats[0].color);
          own[i] = stuffId(guess(c, Math.min(size.x, size.y, size.z), 'box')) + 0.05 + Math.random() * 0.9;
        }
        const geo = track(new THREE.BufferGeometry());
        Object.entries(o.geometry.attributes).forEach(([name, attribute]) => geo.setAttribute(name, attribute));
        geo.setIndex(o.geometry.index);
        geo.setAttribute('aStuff', new THREE.InstancedBufferAttribute(own, 1));
        o.geometry = geo;
      }
    });
  };

  // --- What stands around, for the reflections ------------------------------------------------
  const kept = {}; // by mood
  const eyeAll = new THREE.CubeCamera(0.4, 4000, blank);
  const look = (mood, sky, hidden) => {
    const near = SPOTS.map((at, i) => [at.distanceTo(camera.position), i]).sort((p, q) => p[0] - q[0]).slice(0, 3);
    kept[mood] ||= {};
    near.slice(0, 2).forEach(([, i]) => {
      if (kept[mood][i]) return;
      const target = track(new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }));
      u.uSeenA.value = blank.texture;
      u.uSeenB.value = blank.texture;
      u.uSeen.value = 0;
      u.uShadeOn.value = 0;
      const shown = hidden.filter((o) => o.visible);
      shown.forEach((o) => (o.visible = false));
      sky.position.copy(SPOTS[i]);
      eyeAll.renderTarget = target;
      eyeAll.position.copy(SPOTS[i]);
      eyeAll.updateMatrixWorld(true);
      eyeAll.update(renderer, scene);
      sky.position.copy(camera.position);
      shown.forEach((o) => (o.visible = true));
      kept[mood][i] = target;
    });
    const [[d1, a], [d2, b], [d3]] = near;
    u.uSeenA.value = kept[mood][a].texture;
    u.uSeenB.value = kept[mood][b].texture;
    // Each fades out as another comes as near, so none ever jumps
    const [ka, kb] = [d3 - d1 + 0.001, d3 - d2];
    u.uSeenMix.value = kb / (ka + kb);
    u.uSeen.value = 1;
  };
  const forget = () => {
    Object.values(kept).forEach((spots) => Object.values(spots).forEach((target) => target.dispose()));
    Object.keys(kept).forEach((mood) => delete kept[mood]);
  };

  // --- Soft shade: how closed in every point is, from the depth of the picture ------------------
  const deep = track(new THREE.WebGLRenderTarget(4, 4, { depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) }));
  const one = { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
  const rough = track(new THREE.WebGLRenderTarget(4, 4, one));
  const soft = track(new THREE.WebGLRenderTarget(4, 4, one));
  const plain = track(new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide }));
  const passU = { uDepth: { value: deep.depthTexture }, uFrom: { value: null }, uBack: { value: new THREE.Matrix4() }, uInto: { value: new THREE.Matrix4() }, uPx: { value: new THREE.Vector2() }, uWay: { value: new THREE.Vector2() } };
  const pass = (fragmentShader) =>
    track(new THREE.ShaderMaterial({ uniforms: passU, depthTest: false, depthWrite: false, fog: false, vertexShader: 'varying vec2 vAt; void main() { vAt = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: `
      uniform sampler2D uDepth, uFrom;
      uniform mat4 uBack, uInto;
      uniform vec2 uPx, uWay;
      varying vec2 vAt;
      vec3 spot(vec2 at) {
        vec4 p = uBack * vec4(vec3(at, texture2D(uDepth, at).r) * 2.0 - 1.0, 1.0);
        return p.xyz / p.w;
      }
      ${fragmentShader}` }));
  const closed = pass(`
    float dice(vec2 p) {
      vec3 q = fract(vec3(p.xyx) * 0.1031);
      q += dot(q, q.yzx + 33.33);
      return fract((q.x + q.y) * q.z);
    }
    void main() {
      if (texture2D(uDepth, vAt).r > 0.99999) { gl_FragColor = vec4(1.0); return; }
      vec3 p = spot(vAt);
      // The flatter side of the point, so edges keep a true face
      vec3 r = spot(vAt + vec2(uPx.x, 0.0)) - p, l = p - spot(vAt - vec2(uPx.x, 0.0));
      vec3 t = spot(vAt + vec2(0.0, uPx.y)) - p, b = p - spot(vAt - vec2(0.0, uPx.y));
      vec3 n = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(t.z) < abs(b.z) ? t : b));
      float turn = dice(gl_FragCoord.xy) * 6.2832;
      float sum = 0.0;
      for (int i = 0; i < 22; i += 1) {
        float k = (float(i) + 0.5) / 22.0;
        float reach = mix(0.12, 3.4, k * k); // near corners first, then what stands around
        float a = turn + float(i) * 2.39996;
        vec2 at = vAt + vec2(cos(a), sin(a)) * reach * vec2(uInto[0][0], uInto[1][1]) * 0.5 / max(-p.z, 0.5);
        vec3 v = spot(at) - p;
        float d = length(v);
        float hide = max(dot(v / max(d, 1e-4), n) - 0.09 - 0.0008 * -p.z, 0.0);
        sum += hide * (1.0 - smoothstep(reach * 1.1, reach * 2.6 + 0.2, d)) * step(0.0, at.x) * step(at.x, 1.0) * step(0.0, at.y) * step(at.y, 1.0);
      }
      gl_FragColor = vec4(vec3(clamp(1.0 - sum / 22.0 * 2.1, 0.0, 1.0)), 1.0);
    }`);
  const even = pass(`
    void main() {
      float here = spot(vAt).z;
      float sum = 0.0;
      float all = 0.0;
      for (int i = -4; i <= 4; i += 1) {
        vec2 at = vAt + uWay * float(i);
        float w = exp(-float(i * i) * 0.09) * exp(-abs(spot(at).z - here) * 9.0 / (0.6 - here * 0.05));
        sum += texture2D(uFrom, at).r * w;
        all += w;
      }
      gl_FragColor = vec4(vec3(sum / all), 1.0);
    }`);
  const stage = new THREE.Scene();
  const quad = new THREE.Mesh(track(new THREE.PlaneGeometry(2, 2)), closed);
  quad.frustumCulled = false;
  stage.add(quad);
  const flat = new THREE.Camera();
  const span = new THREE.Vector2();
  let last = -1;
  const shade = (time, hidden) => {
    renderer.getDrawingBufferSize(span);
    u.uSpan.value.copy(span);
    u.uShadeOn.value = 1;
    // The moments of one picture share it
    if (time > last && time - last < 0.01) return;
    last = time;
    const [w, h] = [Math.ceil(span.x / 2), Math.ceil(span.y / 2)];
    if (deep.width !== w || deep.height !== h) [deep, rough, soft].forEach((target) => target.setSize(w, h));
    const away = [...unshaded, ...hidden].filter((o) => o.visible);
    away.forEach((o) => (o.visible = false));
    scene.overrideMaterial = plain;
    renderer.setRenderTarget(deep);
    renderer.clear();
    renderer.render(scene, camera);
    scene.overrideMaterial = null;
    away.forEach((o) => (o.visible = true));
    passU.uBack.value.copy(camera.projectionMatrixInverse);
    passU.uInto.value.copy(camera.projectionMatrix);
    passU.uPx.value.set(1 / w, 1 / h);
    const run = (mat, from, to, x = 0, y = 0) => {
      quad.material = mat;
      passU.uFrom.value = from?.texture || null;
      passU.uWay.value.set(x / w, y / h);
      renderer.setRenderTarget(to);
      renderer.render(stage, flat);
    };
    run(closed, null, rough);
    run(even, rough, soft, 1, 0);
    run(even, soft, rough, 0, 1);
    renderer.setRenderTarget(null);
    u.uShade.value = rough.texture;
  };

  return { u, dress, dressAll, look, forget, shade };
}
