import * as THREE from 'three';
import { rand, bounce } from './campusKit.js';

/*
 * Building fronts in relief: lists of boxes laid out on upright faces, with the
 * windows and coolers they share. Used by adminBack.js and sideRoad.js.
 */
export const W = '#fbf8f0';
const SKIN = '#f3efe5';

/* Lays the wall map by the size of each box, so no stain is ever stretched. */
function bySize(mat) {
  const lit = mat.onBeforeCompile;
  mat.onBeforeCompile = (shader) => {
    lit(shader);
    shader.vertexShader = shader.vertexShader.replace(
      '#include <uv_vertex>',
      `#include <uv_vertex>
      #ifdef USE_INSTANCING
        vec3 span = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
        vec2 face = abs(normal.x) > 0.5 ? span.zy : abs(normal.y) > 0.5 ? span.xz : span.xy;
        vMapUv = uv * face / 9.0 + instanceMatrix[3].xy * 0.137;
      #endif`
    );
    // Painted walls: only a trace of the weathering
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.rgb *= mix(vec3(1.0), texture2D(map, vMapUv).rgb, 0.38);');
  };
  mat.customProgramCacheKey = () => 'walls by size';
  return mat;
}

export function wallKit({ std, track, plaster, group }) {
  const wall = []; // [x, y, z, w, h, d, colour], painted plaster
  const plain = [];
  const inner = []; // inside the corridors
  const cube = track(new THREE.BoxGeometry(1, 1, 1));
  const draw = (list, mat, cast = true) => {
    const inst = new THREE.InstancedMesh(cube, mat, list.length);
    const m = new THREE.Matrix4();
    const c = new THREE.Color();
    list.forEach(([x, y, z, w, h, d, colour], i) => {
      inst.setMatrixAt(i, m.makeScale(w, h, d).setPosition(x, y, z));
      inst.setColorAt(i, c.set(colour));
    });
    inst.castShadow = cast;
    inst.receiveShadow = true;
    inst.userData.walls = true;
    group.add(inst);
  };
  const skin = bounce(std({ color: SKIN }), 0.95);
  /* Pieces on an upright face: u along it, v up, `out` in front of it. */
  const on = (axis, at, sign) => (list, u, v, out, w, h, d, colour) =>
    list.push(axis === 'z' ? [u, v, at + sign * out, w, h, d, colour] : [at + sign * out, v, u, d, h, w, colour]);
  const win = (face, u, v, w, h, { shade = null } = {}) => {
    face(plain, u, v, 0.03, w + 0.16, h + 0.16, 0.08, '#f6f6f2');
    [-1, 1].forEach((k) => {
      face(plain, u + (k * w) / 4, v, 0.06, w / 2 - 0.07, h - 0.04, 0.06, ['#3d474c', '#59656a', '#2f383c', '#7c8a8d'][Math.floor(rand(0, 4))]);
      if (Math.random() < 0.3) face(plain, u + (k * w) / 4 + 0.04, v, 0.075, w / 4, h - 0.1, 0.05, '#cfd3cd');
    });
    if (shade) face(wall, u, v + h / 2 + 0.32, 0.24, w + 0.7, 0.09, 0.5, shade);
  };
  const cooler = (face, u, v) => {
    face(plain, u, v, 0.26, 0.82, 0.56, 0.32, '#e9e7df');
    face(plain, u - 0.12, v, 0.425, 0.44, 0.44, 0.02, '#4a4e50');
    face(plain, u - 0.12, v, 0.437, 0.1, 0.1, 0.02, '#a9adac');
  };

  const finish = () => {
    draw(wall, bySize(bounce(std({ map: plaster, color: '#ffffff' }), 0.95)));
    draw(plain, bounce(std({}), 0.8), false);
    if (inner.length) draw(inner, bounce(std({}), 0.12));
  };
  return { wall, plain, inner, on, win, cooler, skin, finish, W };
}

/*
 * The end wall of a department block (CSE, ECE, CHEM and EEE are alike): cream
 * window bands between ledges, white piers, a blue strip under the parapet and
 * brick red corners. k: +1 on the ECE side, -1 on the CSE side.
 */
export const BLOCK = [6.4, 42.9]; // from the walkway wall to the outer wall
export const BRICK = '#a9594c';
export const GROOVE = '#84382f';
export const STRIP = '#5f8fc4';
export function endWall({ wall, plain, on, win, cooler }, p, { k, at, sign, cool = 0.2 }) {
  const f = on('z', at, sign);
  const [a, b] = BLOCK;
  const u = (t) => k * (a + t);
  const long = b - a;
  const mid = (k * (a + b)) / 2;
  f(wall, mid, 7.75, -0.3, long, 15.5, 0.6, '#f6f3ea');
  const RISE = [2.9, 9.0, 10.3, 17.6, 18.9, 26.2, 27.5, 33.6]; // where the piers stand
  for (let s = 0; s < 4; s += 1) {
    const y0 = 0.7 + s * 3.55;
    const [sill, head] = [y0 + 0.95, y0 + 2.3];
    // Cream band between two ledges
    f(plain, mid, (sill + head) / 2, 0.006, long - 5, head - sill + 0.2, 0.012, '#f1e6c8');
    f(wall, mid, sill - 0.2, 0.2, long - 5, 0.24, 0.42, '#efece2');
    f(wall, mid, head + 0.26, 0.26, long - 5, 0.22, 0.54, '#f7f5ee');
    f(plain, mid, sill - 0.35, 0.2, long - 5, 0.05, 0.4, '#b9b3a4');
    for (let i = 0; i < RISE.length - 1; i += 1) {
      const w = RISE[i + 1] - RISE[i];
      if (w < 3) continue;
      [0.27, 0.73].forEach((t) => {
        const mark = u(RISE[i] + w * t);
        win(f, mark, (sill + head) / 2, 1.65, head - sill);
        if (Math.random() < cool) cooler(f, mark + rand(-0.4, 0.4), sill + 0.22);
      });
    }
  }
  RISE.forEach((t, i) => {
    f(wall, u(t), 7.95, 0.3, 0.62, 15.9, 0.66, '#fbf9f2');
    const next = RISE[i + 1];
    if (next - t > 3) f(wall, u((t + next) / 2), 14.72, 0.16, next - t - 0.62, 0.75, 0.34, STRIP);
    if (i % 2) p.bar([u(t) + 0.5, 0.2, at + sign * 0.14], [u(t) + 0.5, 15.2, at + sign * 0.14], 0.055, '#dedad0', { seg: 7 });
  });
  f(wall, mid, 15.5, 0.05, long - 5, 0.24, 0.4, '#f7f5ee');
  // Brick red corners with their grooves and the drain pipe
  [[1.3, 1], [long - 1.3, -1]].forEach(([t, way]) => {
    f(wall, u(t), 8, 0.12, 2.8, 16, 0.9, BRICK);
    for (let y = 1.7; y < 16; y += 1.78) f(plain, u(t), y, 0.575, 2.82, 0.045, 0.02, GROOVE);
    p.bar([u(t + way * 1.55), 0.2, at + sign * 0.35], [u(t + way * 1.55), 15.6, at + sign * 0.35], 0.06, '#8f2c25', { seg: 8 });
  });
  f(wall, u(-0.14), 8, -1.2, 0.34, 16, 2.6, BRICK);
}
