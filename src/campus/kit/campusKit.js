import * as THREE from 'three';
import { mirrors } from '../scene/around.js';

/*
 * Surfaces for the 3D campus: canvas helpers, the painted land sheet, roofs,
 * solar tables and one material that turns plain boxes into whole buildings.
 */

export const rand = (min, max) => min + Math.random() * (max - min);

export function canvasTexture(width, height, draw, { repeat = null, srgb = true } = {}) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const g = c.getContext('2d');
  draw(g, width, height);
  const tex = new THREE.CanvasTexture(c);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  return tex;
}

export function speckle(g, w, h, count, colors, size = [1, 3]) {
  for (let i = 0; i < count; i += 1) {
    g.fillStyle = colors[Math.floor(Math.random() * colors.length)];
    const s = rand(size[0], size[1]);
    g.fillRect(Math.random() * w, Math.random() * h, s, s);
  }
}

/* Draws at every wrapped position so a tile has no visible seam. */
function wrapped(w, h, x, y, r, draw) {
  for (let ox = -w; ox <= w; ox += w) {
    for (let oy = -h; oy <= h; oy += h) {
      if (x + ox > -r && x + ox < w + r && y + oy > -r && y + oy < h + r) draw(x + ox, y + oy);
    }
  }
}

/* Neutral grey tufts, crumbs and pebbles. Multiplies the painted land. */
export function makeDetailTexture() {
  return canvasTexture(
    512,
    512,
    (g, w, h) => {
      g.fillStyle = '#808080';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 90; i += 1) {
        const r = rand(20, 80);
        const dark = Math.random() < 0.5;
        wrapped(w, h, rand(0, w), rand(0, h), r, (x, y) => {
          const b = g.createRadialGradient(x, y, 0, x, y, r);
          b.addColorStop(0, dark ? 'rgba(0,0,0,0.13)' : 'rgba(255,255,255,0.11)');
          b.addColorStop(1, dark ? 'rgba(0,0,0,0)' : 'rgba(255,255,255,0)');
          g.fillStyle = b;
          g.fillRect(x - r, y - r, r * 2, r * 2);
        });
      }
      speckle(g, w, h, 14000, ['rgba(0,0,0,0.2)', 'rgba(255,255,255,0.18)', 'rgba(0,0,0,0.1)'], [1, 2.6]);
      g.lineWidth = 1;
      for (let i = 0; i < 9000; i += 1) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        g.strokeStyle = Math.random() < 0.5 ? 'rgba(0,0,0,0.24)' : 'rgba(255,255,255,0.22)';
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + rand(-3, 3), y - rand(2, 7));
        g.stroke();
      }
    },
    { repeat: [1, 1], srgb: false }
  );
}

/* Weathered flat roof, 24 m to a side: joints, patches, ponding and streaks. */
export function makeFlatRoofTexture() {
  return canvasTexture(
    512,
    512,
    (g, w, h) => {
      g.fillStyle = '#c4beb4';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i += 1) {
        const r = rand(14, 74);
        const tone = ['82,74,66', '60,58,56', '238,232,220', '140,112,86'][i % 4];
        wrapped(w, h, rand(0, w), rand(0, h), r, (x, y) => {
          const b = g.createRadialGradient(x, y, r * 0.2, x, y, r);
          b.addColorStop(0, `rgba(${tone},0.17)`);
          b.addColorStop(0.8, `rgba(${tone},0.11)`);
          b.addColorStop(1, `rgba(${tone},0)`);
          g.fillStyle = b;
          g.fillRect(x - r, y - r, r * 2, r * 2);
        });
      }
      for (let i = 0; i < 16; i += 1) {
        g.fillStyle = i % 2 ? 'rgba(226,221,210,0.34)' : 'rgba(96,90,84,0.2)';
        g.fillRect(rand(0, w - 80), rand(0, h - 60), rand(16, 80), rand(10, 54));
      }
      g.strokeStyle = 'rgba(66,60,54,0.4)';
      g.lineWidth = 1.6;
      for (let i = 0; i < 4; i += 1) {
        const p = i * 128 + 1;
        g.beginPath();
        g.moveTo(p, 0);
        g.lineTo(p, h);
        g.moveTo(0, p);
        g.lineTo(w, p);
        g.stroke();
      }
      g.lineWidth = 1;
      for (let i = 0; i < 22; i += 1) {
        let x = rand(0, w);
        let y = rand(0, h);
        g.strokeStyle = `rgba(50,44,40,${rand(0.15, 0.4)})`;
        g.beginPath();
        g.moveTo(x, y);
        for (let k = 0; k < 7; k += 1) {
          x += rand(-20, 20);
          y += rand(-20, 20);
          g.lineTo(x, y);
        }
        g.stroke();
      }
      speckle(g, w, h, 9000, ['rgba(0,0,0,0.09)', 'rgba(255,255,255,0.11)'], [1, 3]);
    },
    { repeat: [1 / 24, 1 / 24] }
  );
}

/* A solar table: framed modules of dark cells with a faint sky gradient. */
export function makePanelTexture(cols = 6, rows = 2) {
  return canvasTexture(cols * 44, rows * 72, (g, w, h) => {
    g.fillStyle = '#aab4c0';
    g.fillRect(0, 0, w, h);
    for (let c = 0; c < cols; c += 1) {
      for (let r = 0; r < rows; r += 1) {
        const x = c * 44 + 2;
        const y = r * 72 + 2;
        const v = g.createLinearGradient(x, y, x + 40, y + 68);
        const k = rand(-5, 7);
        v.addColorStop(0, `rgb(${116 + k}, ${130 + k}, ${152 + k})`);
        v.addColorStop(1, `rgb(${66 + k}, ${80 + k}, ${106 + k})`);
        g.fillStyle = v;
        g.fillRect(x, y, 40, 68);
        g.strokeStyle = 'rgba(188, 200, 216, 0.4)';
        g.lineWidth = 1;
        for (let i = 1; i < 4; i += 1) {
          g.beginPath();
          g.moveTo(x + i * 10, y);
          g.lineTo(x + i * 10, y + 68);
          g.stroke();
        }
        for (let i = 1; i < 7; i += 1) {
          g.beginPath();
          g.moveTo(x, y + i * 9.7);
          g.lineTo(x + 40, y + i * 9.7);
          g.stroke();
        }
      }
    }
  });
}

/* Maps a material by world position (metres), whatever the box it is on. */
export function worldMapped(mat) {
  mat.userData.flat = true;
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      '#include <uv_vertex>',
      `#include <uv_vertex>
      vec4 flatPos = vec4(position, 1.0);
      #ifdef USE_INSTANCING
        flatPos = instanceMatrix * flatPos;
      #endif
      flatPos = modelMatrix * flatPos;
      vMapUv = (mapTransform * vec3(flatPos.xz, 1.0)).xy;`
    );
  };
  return mat;
}

/*
 * The land seen from the air, painted once: earth and dry grass broken up by
 * noise, worn grounds, leaf litter under the trees, dusty road edges and the
 * soft darkening where walls and crowns meet the ground.
 * Areas: { x0, x1, z0, z1, soft, tone, amount }
 */
export const LAND = { x: -300, z: -340, size: 600 };

export function paintLand({ size, areas, roads, footprints, trees }) {
  // Table noise: a few hundred thousand lookups have to stay cheap
  const T = 256;
  const table = new Float32Array(T * T);
  for (let i = 0; i < table.length; i += 1) table[i] = Math.random();
  const noise = (x, y) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    let u = x - xi;
    let v = y - yi;
    u = u * u * (3 - 2 * u);
    v = v * v * (3 - 2 * v);
    const x0 = xi & 255;
    const x1 = (xi + 1) & 255;
    const y0 = (yi & 255) * T;
    const y1 = ((yi + 1) & 255) * T;
    const a = table[y0 + x0];
    const b = table[y0 + x1];
    const c = table[y1 + x0];
    const d = table[y1 + x1];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (x, y) => noise(x, y) * 0.5 + noise(x * 2.1 + 9, y * 2.1) * 0.27 + noise(x * 4.3, y * 4.3 + 5) * 0.15 + noise(x * 9.1 + 3, y * 9.1) * 0.08;
  const step = (a, b, v) => {
    const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };

  const half = size / 2;
  const base = document.createElement('canvas');
  base.width = half;
  base.height = half;
  const bg = base.getContext('2d');
  const image = bg.createImageData(half, half);
  const px = image.data;
  for (let j = 0; j < half; j += 1) {
    const z = LAND.z + (j / half) * LAND.size;
    for (let i = 0; i < half; i += 1) {
      const x = LAND.x + (i / half) * LAND.size;
      const broad = fbm(x * 0.013 + 40, z * 0.013 + 11);
      const fine = fbm(x * 0.075 + 7, z * 0.075 + 90);
      // Green scrub through dry grass to bare earth
      const dry = step(0.36, 0.56, broad);
      const bare = step(0.52, 0.66, broad * 0.6 + fine * 0.4);
      let r = 88 + (142 - 88) * dry;
      let g = 108 + (128 - 108) * dry;
      let b = 52 + (76 - 52) * dry;
      r += (166 - r) * bare;
      g += (127 - g) * bare;
      b += (90 - b) * bare;
      const wobble = (fine - 0.5) * 16;
      for (let a = 0; a < areas.length; a += 1) {
        const s = areas[a];
        const soft = s.soft;
        // Nowhere near this one, whatever the wobble (8 at the most)
        const far = soft + 8;
        if (x < s.x0 - far || x > s.x1 + far || z < s.z0 - far || z > s.z1 + far) continue;
        const k =
          step(s.x0 - soft, s.x0 + soft, x + wobble) *
          (1 - step(s.x1 - soft, s.x1 + soft, x + wobble)) *
          step(s.z0 - soft, s.z0 + soft, z + wobble) *
          (1 - step(s.z1 - soft, s.z1 + soft, z + wobble)) *
          s.amount *
          (s.patchy ? step(0.5 - s.patchy, 0.5 + s.patchy * 0.4, fine) : 1);
        if (k > 0.003) {
          r += (s.tone[0] - r) * k;
          g += (s.tone[1] - g) * k;
          b += (s.tone[2] - b) * k;
        }
      }
      const shade = 0.82 + fine * 0.36;
      const o = (j * half + i) * 4;
      px[o] = r * shade;
      px[o + 1] = g * shade;
      px[o + 2] = b * shade;
      px[o + 3] = 255;
    }
  }
  bg.putImageData(image, 0, 0);

  const tex = canvasTexture(size, size, (g) => {
    const m = size / LAND.size; // pixels per metre
    const X = (x) => (x - LAND.x) * m;
    const Z = (z) => (z - LAND.z) * m;
    g.imageSmoothingQuality = 'high';
    g.drawImage(base, 0, 0, size, size);
    // Footpaths people have worn across the open ground
    g.lineCap = 'round';
    [
      [[-34, 34], [6, 52], [62, 62]],
      [[70, 34], [40, 58], [-20, 92]],
      [[94, -30], [150, -80], [206, -150]],
      [[116, -112], [160, -70], [200, -34]],
    ].forEach((path) => {
      for (let pass = 0; pass < 3; pass += 1) {
        g.strokeStyle = 'rgba(196, 158, 116, 0.2)';
        g.lineWidth = (3.4 - pass) * m;
        g.beginPath();
        g.moveTo(X(path[0][0]), Z(path[0][1]));
        g.quadraticCurveTo(X(path[1][0]), Z(path[1][1]), X(path[2][0]), Z(path[2][1]));
        g.stroke();
      }
    });
    // Dust along the road edges
    roads.forEach(([x, z, w, d]) => {
      g.shadowColor = 'rgba(178, 148, 112, 0.95)';
      g.shadowBlur = 5 * m;
      g.fillStyle = 'rgba(168, 142, 110, 0.75)';
      g.fillRect(X(x - w / 2 - 0.8), Z(z - d / 2 - 0.8), (w + 1.6) * m, (d + 1.6) * m);
    });
    // Leaf litter and shade under the crowns
    const blob = document.createElement('canvas');
    blob.width = 64;
    blob.height = 64;
    const b = blob.getContext('2d');
    const grad = b.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(40, 36, 20, 0.62)');
    grad.addColorStop(0.55, 'rgba(46, 42, 22, 0.36)');
    grad.addColorStop(1, 'rgba(50, 46, 24, 0)');
    b.fillStyle = grad;
    b.fillRect(0, 0, 64, 64);
    g.shadowBlur = 0;
    g.shadowColor = 'transparent';
    trees.forEach(([x, z, s]) => {
      const r = s * 1.05 * m;
      g.drawImage(blob, X(x) - r, Z(z) - r, r * 2, r * 2);
    });
    // Paved plinths, then the darkness where walls meet the ground
    footprints.forEach(([x, z, w, d]) => {
      g.fillStyle = 'rgba(160, 150, 136, 0.8)';
      g.fillRect(X(x - w / 2 - 1.8), Z(z - d / 2 - 1.8), (w + 3.6) * m, (d + 3.6) * m);
    });
    footprints.forEach(([x, z, w, d]) => {
      g.shadowColor = 'rgba(24, 20, 18, 0.85)';
      g.shadowBlur = 5 * m;
      g.fillStyle = '#2c2723';
      g.fillRect(X(x - w / 2), Z(z - d / 2), w * m, d * m);
    });
  });
  return tex;
}

/* The ground: the land sheet over the campus, plain country beyond it. */
export function makeLandMaterial(uLand) {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uLand = uLand.land;
    shader.uniforms.uDetail = uLand.detail;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vLand;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLand = (modelMatrix * vec4(position, 1.0)).xz;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform sampler2D uLand;
        uniform sampler2D uDetail;
        varying vec2 vLand;`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        {
          vec2 luv = (vLand - vec2(${LAND.x.toFixed(1)}, ${LAND.z.toFixed(1)})) / ${LAND.size.toFixed(1)};
          vec2 rim = min(luv, 1.0 - luv);
          // The rim of the painted sheet wanders, so it never reads as a line from the air
          float drift = texture2D(uDetail, vLand / 211.0).r * 0.06 + texture2D(uDetail, vLand.yx / 67.0 + 0.2).r * 0.025;
          float inside = smoothstep(0.0, 0.15, min(rim.x, rim.y) - drift + 0.02) * smoothstep(0.0, 0.02, min(rim.x, rim.y));
          vec3 sheet = texture2D(uLand, vec2(luv.x, 1.0 - luv.y)).rgb;
          diffuseColor.rgb = mix(diffuseColor.rgb, sheet, inside);
          // Three scales of the same grain, so no repeat shows from any height
          float close = texture2D(uDetail, vLand / 6.0).r;
          float middle = texture2D(uDetail, vLand.yx / 31.0).r;
          float wide = texture2D(uDetail, vLand / 173.0 + 0.37).r;
          diffuseColor.rgb *= clamp((close * 0.9 + middle * 0.65 + wide * 0.45) , 0.45, 1.6);
        }`
      )
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= diffuseColor.rgb;');
  };
  return mat;
}

/*
 * One material for every plain building. Boxes are instanced; the shader draws
 * floors, windows, sunshades, balconies, stains and the roof in real metres,
 * at SCALE units to the metre.
 * Per instance: colour (walls), aRoof (tint) and aKind: 0 house, 1 institution,
 * 2 department block (blue stripe under the parapet, low wide windows).
 */
const SCALE = 1.4;

export function makeBuildingMaterial({ plaster, roof, glow }) {
  const mat = new THREE.MeshLambertMaterial({ color: '#ffffff' });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uPlaster = { value: plaster };
    shader.uniforms.uRoof = { value: roof };
    shader.uniforms.uGlow = glow;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        attribute float aKind;
        attribute vec3 aRoof;
        varying vec3 vSpot;
        varying vec3 vSpan;
        varying vec3 vSide;
        varying vec2 vWide;
        varying vec3 vRoofTint;
        varying vec2 vWho;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vSpan = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
        vSpot = (position + vec3(0.5)) * vSpan;
        vSide = normal;
        vWide = (modelMatrix * instanceMatrix * vec4(position, 1.0)).xz;
        vRoofTint = aRoof;
        vWho = vec2(aKind, fract(dot(instanceMatrix[3].xz, vec2(0.0731, 0.1137))));`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform sampler2D uPlaster;
        uniform sampler2D uRoof;
        uniform float uGlow;
        varying vec3 vSpot;
        varying vec3 vSpan;
        varying vec3 vSide;
        varying vec2 vWide;
        varying vec3 vRoofTint;
        varying vec2 vWho;
        float chance(vec2 p) {
          vec3 q = fract(vec3(p.xyx) * 0.1031);
          q += dot(q, q.yzx + 33.33);
          return fract((q.x + q.y) * q.z);
        }
        float pane(vec2 p, vec2 lo, vec2 hi, vec2 soft) {
          vec2 a = smoothstep(lo - soft, lo + soft, p) * (1.0 - smoothstep(hi - soft, hi + soft, p));
          return a.x * a.y;
        }`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec3 lamps = vec3(0.0);
        if (vSide.y > 0.5) {
          diffuseColor.rgb = texture2D(uRoof, vWide / 24.0).rgb * vRoofTint;
        } else {
          bool across = abs(vSide.x) > 0.5;
          vec3 spot = vSpot / ${SCALE.toFixed(2)};
          vec3 size = vSpan / ${SCALE.toFixed(2)};
          float u = across ? spot.z : spot.x;
          float run = across ? size.z : size.x;
          float v = spot.y;
          float kind = min(vWho.x, 1.0);
          float dept = step(1.5, vWho.x);
          float bays = max(1.0, floor((run - 0.8) / mix(3.4, 2.8, kind)));
          float pitch = (run - 0.8) / bays;
          float floors = max(1.0, floor((size.y - 0.7) / mix(3.05, 3.5, dept)));
          float rise = (size.y - 0.7) / floors;
          vec2 q = vec2((u - 0.4) / pitch, v / rise);
          vec2 id = floor(q);
          vec2 p = fract(q) * vec2(pitch, rise);
          vec2 soft = clamp(vec2(fwidth(u), fwidth(v)), 0.015, 1.2);
          float far = smoothstep(0.5, 1.5, max(soft.x, soft.y));
          float ok = step(0.0, id.x) * step(id.x, bays - 0.5) * step(id.y, floors - 0.5);
          float face = across ? vSide.x * 3.0 : vSide.z * 7.0;
          float luck = chance(id + vWho.y * 91.0 + face);

          vec3 wall = diffuseColor.rgb;
          float stain = texture2D(uPlaster, vec2(u * 0.05 + vWho.y, v * 0.035)).r;
          wall *= 0.5 + 0.62 * stain;
          wall *= mix(0.72, 1.0, smoothstep(0.0, 1.6, v));
          // Slab line at every floor, parapet band at the top
          float slab = 1.0 - smoothstep(0.2 - soft.y, 0.2 + soft.y, p.y);
          wall *= mix(1.0 - 0.2 * slab, 0.97, far);
          wall *= mix(1.0, 1.1, smoothstep(-0.05, 0.05, v - (size.y - 0.9)));

          float stripe = smoothstep(-soft.y, soft.y, v - (size.y - 2.0)) * (1.0 - smoothstep(-soft.y, soft.y, v - (size.y - 1.15)));
          wall = mix(wall, vec3(0.05, 0.2, 0.42) * (0.6 + 0.5 * stain), stripe * dept * (across ? 0.0 : 1.0));

          // Houses have an open balcony in some bays
          float balcony = (1.0 - kind) * step(0.66, chance(vec2(id.x, face + vWho.y * 37.0))) * step(0.5, id.y) * ok;
          vec2 mid = vec2(pitch * 0.5, 0.0);
          vec2 lo = mix(vec2(mid.x - 0.72, 1.0), vec2(0.18, 1.05), balcony);
          vec2 hi = mix(vec2(mid.x + 0.72, 2.35), vec2(pitch - 0.18, rise - 0.3), balcony);
          lo = mix(lo, vec2(mid.x - 0.95, 0.95), kind);
          hi = mix(hi, vec2(mid.x + 0.95, 2.45), kind);
          lo = mix(lo, vec2(mid.x - 0.85, 1.5), dept);
          hi = mix(hi, vec2(mid.x + 0.85, 2.55), dept);
          float glass = pane(p, lo, hi, soft) * ok;
          float bars = 1.0 - smoothstep(0.03, 0.03 + soft.x, abs(p.x - mid.x)) * (1.0 - balcony);
          float shade = pane(p, vec2(lo.x - 0.2, hi.y), vec2(hi.x + 0.2, hi.y + 0.16), soft) * ok * (1.0 - balcony);
          float under = pane(p, vec2(lo.x, hi.y - 0.5), vec2(hi.x, hi.y), soft) * ok;
          float drip = pane(p, vec2(lo.x + 0.1, 0.1), vec2(hi.x - 0.1, lo.y), soft) * ok;
          vec3 dark = mix(vec3(0.05, 0.065, 0.085), vec3(0.17, 0.2, 0.23), luck * luck);
          dark = mix(dark, wall * 0.3, balcony);
          dark = mix(dark, vec3(0.5), bars * 0.35);
          wall *= 1.0 - drip * 0.1;
          wall = mix(wall, wall * 1.18, shade);
          vec3 near = mix(wall, dark * (1.0 - under * 0.45), glass);
          diffuseColor.rgb = mix(near, wall * 0.78, far);
          float lit = step(0.62, luck) * (1.0 - balcony * 0.5);
          lamps = vec3(1.0, 0.52, 0.2) * mix(glass * lit, 0.07, far) * (0.25 + luck * 0.35);
        }`
      )
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += lamps * uGlow;');
  };
  return mat;
}

/* Leaves let the sun through: their shaded side glows instead of going black. */
export function translucent(mat, amount) {
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <lights_fragment_end>',
      `#include <lights_fragment_end>
      #if NUM_DIR_LIGHTS > 0
        reflectedLight.directDiffuse += directionalLights[0].color * BRDF_Lambert(diffuseColor.rgb) * vec3(${(amount * 1.05).toFixed(3)}, ${amount.toFixed(3)}, ${(amount * 0.45).toFixed(3)});
      #endif`
    );
  };
  mat.customProgramCacheKey = () => `glow${amount}`; // the amount is written into the shader
  return mat;
}

/* Light thrown back into covered places by the floor and the walls. */
export function bounce(mat, amount) {
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <lights_fragment_end>',
      `#include <lights_fragment_end>
      #if NUM_HEMI_LIGHTS > 0
        reflectedLight.indirectDiffuse += dot(hemisphereLights[0].skyColor + hemisphereLights[0].groundColor, vec3(0.333)) * vec3(1.0, 0.93, 0.82) * BRDF_Lambert(diffuseColor.rgb) * ${amount.toFixed(3)};
      #endif`
    );
  };
  mat.customProgramCacheKey = () => `bounce${amount}`; // the amount is written into the shader
  return mat;
}

/*
 * Statues that stand outside: enamel paint that catches the sun, and gold that
 * is engraved all over, dark in its hollows. Gold is known by its colour.
 */
const NOISE = 32;
let noise = null;
const withNoise = (shader) => {
  if (!noise) {
    noise = new THREE.Data3DTexture(Uint8Array.from({ length: NOISE ** 3 }, () => Math.random() * 256), NOISE, NOISE, NOISE);
    Object.assign(noise, { format: THREE.RedFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, wrapR: THREE.RepeatWrapping, unpackAlignment: 1, needsUpdate: true });
  }
  if (shader.uniforms.uNoise) return;
  shader.uniforms.uNoise = { value: noise };
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <common>',
    `#include <common>
    uniform sampler3D uNoise;
    // A solid of soft random values, one to each unit
    float carve(vec3 p) {
      vec3 i = floor(p);
      vec3 f = p - i;
      return textureLod(uNoise, (i + f * f * (3.0 - 2.0 * f) + 0.5) / ${NOISE}.0, 0.0).r;
    }`
  );
};
const engraved = (shader, grain) => {
  withNoise(shader);
  shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCut;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCut = position;');
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>\nvarying vec3 vCut;\nfloat metal = 0.0;\nfloat hollow = 0.0;`)
    .replace(
      '#include <color_fragment>',
      `#include <color_fragment>
      {
        vec3 k = diffuseColor.rgb;
        metal = smoothstep(0.42, 0.5, k.g / max(k.r, 0.001)) * smoothstep(0.24, 0.13, k.b / max(k.r, 0.001)) * smoothstep(0.86, 0.76, k.r) * smoothstep(0.62, 0.575, k.g / max(k.r, 0.001));
        float near = smoothstep(0.75, 0.2, length(fwidth(vCut)) * ${grain.toFixed(1)});
        if (metal * near > 0.01) {
          // Winding lines: where a stirred noise crosses its middle
          vec3 g = vCut * ${grain.toFixed(1)};
          g += 1.5 * vec3(carve(g.yzx * 0.7 + 3.1), carve(g.zxy * 0.7 + 7.7), carve(g.xyz * 0.7 + 1.3));
          hollow = metal * near * (1.0 - smoothstep(0.0, 0.34, abs(carve(g) - 0.5) * 2.0));
        }
        diffuseColor.rgb *= 1.0 - 0.55 * hollow;
        diffuseColor.rgb *= 1.0 + (carve(vCut * 7.0) - 0.5) * 0.12;
      }`
    )
    .replace(
      '#include <normal_fragment_maps>',
      `#include <normal_fragment_maps>
      {
        vec3 q = -vViewPosition;
        vec3 dx = dFdx(q);
        vec3 dy = dFdy(q);
        vec3 r1 = cross(dy, normal);
        vec3 r2 = cross(normal, dx);
        float det = dot(dx, r1);
        vec3 slope = sign(det) * (dFdx(hollow) * r1 + dFdy(hollow) * r2) * 0.0016;
        normal = normalize(abs(det) * normal + slope);
      }`
    );
};
export function enamel(mat, { shine = 0.5, fill = 0.5, grain = 60 } = {}) {
  mat.onBeforeCompile = (shader) => {
    engraved(shader, grain);
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <lights_fragment_end>',
      `#include <lights_fragment_end>
      {
        vec3 eye = normalize(vViewPosition);
        #if NUM_HEMI_LIGHTS > 0
          float up = dot(normal, (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
          vec3 sky = mix(hemisphereLights[0].groundColor, hemisphereLights[0].skyColor, up * 0.5 + 0.5);
          reflectedLight.indirectDiffuse += dot(sky, vec3(0.333)) * vec3(1.0, 0.95, 0.88) * BRDF_Lambert(diffuseColor.rgb) * ${fill.toFixed(2)} * (0.55 + 0.45 * up);
          float rim = pow(1.0 - clamp(dot(normal, eye), 0.0, 1.0), 4.0);
          reflectedLight.directDiffuse += sky * mix(vec3(0.05), diffuseColor.rgb * 0.5, metal) * (rim + metal * 0.35 * smoothstep(0.1, 0.9, up)) * ${shine.toFixed(2)};
        #endif
        #if NUM_DIR_LIGHTS > 0
          vec3 sunDir = directionalLights[0].direction;
          float facing = max(dot(normal, sunDir), 0.0);
          vec3 full = BRDF_Lambert(diffuseColor.rgb) * directionalLights[0].color * facing;
          float lit = clamp(dot(reflectedLight.directDiffuse, vec3(1.0)) / max(dot(full, vec3(1.0)), 0.0005), 0.0, 1.0);
          float gleam = pow(max(dot(normal, normalize(sunDir + eye)), 0.0), mix(60.0, 22.0, metal));
          reflectedLight.directDiffuse += directionalLights[0].color * mix(vec3(0.09), diffuseColor.rgb * 0.55, metal) * gleam * lit * step(0.001, facing) * ${shine.toFixed(2)};
        #endif
      }`
    );
  };
  mat.customProgramCacheKey = () => `enamel${shine}-${fill}-${grain}`;
  return mat;
}

/*
 * Painted plaster and polished stone seen from close by, in the hall: like
 * bounce(), but lit from one side, with undersides in shade, a soft shine and
 * the slight unevenness of a brush.
 */
export function painted(mat, amount, { shine = 0.4, grain = 0.12, gold = 0 } = {}) {
  mat.onBeforeCompile = (shader) => {
    withNoise(shader);
    if (gold) engraved(shader, gold);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSkin;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSkin = position;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSkin;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float wear = carve(vSkin * vec3(9.0, 5.0, 9.0)) * 0.6 + carve(vSkin * 34.0) * 0.4;
        diffuseColor.rgb *= 1.0 + (wear - 0.5) * 2.0 * ${grain.toFixed(3)};`
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        #if NUM_HEMI_LIGHTS > 0
        {
          vec3 fill = dot(hemisphereLights[0].skyColor + hemisphereLights[0].groundColor, vec3(0.333)) * vec3(1.0, 0.93, 0.82);
          vec3 key = normalize((viewMatrix * vec4(0.62, 0.62, 0.48, 0.0)).xyz);
          vec3 up = (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz;
          vec3 eye = normalize(vViewPosition);
          float side = clamp((dot(normal, key) + 0.2) / 1.2, 0.0, 1.0);
          float open = 0.42 + 0.58 * smoothstep(-0.7, 0.5, dot(normal, up));
          reflectedLight.indirectDiffuse *= open;
          reflectedLight.indirectDiffuse += fill * BRDF_Lambert(diffuseColor.rgb) * ${amount.toFixed(3)} * (0.3 * open + 1.15 * side);
          float gleam = pow(max(dot(normal, normalize(key + eye)), 0.0), 38.0) * (0.7 + 0.6 * wear);
          float edge = pow(1.0 - clamp(dot(normal, eye), 0.0, 1.0), 3.5);
          reflectedLight.directDiffuse += fill * ${shine.toFixed(3)} * (gleam * 0.55 + edge * 0.16)${gold ? ' * mix(vec3(1.0), diffuseColor.rgb * 5.0, metal)' : ''};
        }
        #endif`
      );
    // Gold mirrors the hall, blurred by its engraving; paint and stone only when looked at along them
    mirrors(
      shader,
      '#include <opaque_fragment>',
      `float along = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 4.0);
      ${
        gold
          ? `float f = mix(0.012 + 0.07 * along, 0.62, metal) * uAroundOn * (1.0 - 0.7 * hollow);
      vec3 tint = mix(vec3(1.0), diffuseColor.rgb / max(diffuseColor.r, 0.05) * vec3(1.05, 0.96, 0.9), metal);
      outgoingLight = outgoingLight * (1.0 - f * mix(1.0, 0.55, metal)) + around(normal, mix(2.6, 1.6, metal), mix(90.0, 48.0, metal)) * tint * f;`
          : `float f = (${(shine * 0.05).toFixed(3)} + ${(shine * 0.26).toFixed(3)} * along) * (1.15 - 0.3 * wear) * uAroundOn;
      outgoingLight = outgoingLight * (1.0 - f) + around(normal, 1.8, 150.0) * f;`
      }`
    );
  };
  mat.customProgramCacheKey = () => `painted${amount}-${shine}-${grain}-${gold}`;
  return mat;
}
