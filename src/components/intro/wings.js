import * as THREE from 'three';

/*
 * The wings and tail of the bird: single feathers on a jointed arm.
 *
 * Each wing has a shoulder, an elbow and a wrist. On the way down it is
 * stretched out, twisted edge first and bent up by the air. On the way up the
 * elbow and wrist close, the hand trails and the long feathers turn on their
 * shafts to let the air through. That is how a sparrow really beats its wings.
 *
 * Rows of feathers, from below to above: under coverts, flight feathers (3
 * tertials, 8 secondaries, 9 primaries), then greater, median and lesser
 * coverts. Every feather also has a place in the folded wing.
 */

const rand = (a, b) => a + Math.random() * (b - a);
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smooth = (t) => t * t * (3 - 2 * t);
const TAU = Math.PI * 2;

// Body pitch at which the open wings lie flat in the air.
export const FLIGHT_PITCH = 1.3;

const OUT = new THREE.Vector3(1, 0, 0);
const BACK = new THREE.Vector3(0, -Math.sin(FLIGHT_PITCH), -Math.cos(FLIGHT_PITCH));
const AHEAD = BACK.clone().negate();
const UP = new THREE.Vector3(0, Math.cos(FLIGHT_PITCH), -Math.sin(FLIGHT_PITCH));
const LONG = new THREE.Vector3(0, 1, 0); // along a feather

/* Turns a shape that lies along y, facing z, to a direction and a facing. */
export const basisQuat = (dir, normal) => {
  const y = dir.clone().normalize();
  const x = new THREE.Vector3().crossVectors(y, normal).normalize();
  const z = new THREE.Vector3().crossVectors(x, y).normalize();
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
};

/*
 * When it beats and when it rests. Small birds fly in bounds: some quick
 * strokes, then a moment with the wings drawn in, always on an upstroke.
 * rests: [about when, how long]. Returns the phase and how far it is drawn in.
 */
const DOWN = 0.56; // share of a beat spent on the downstroke
const HOLD = DOWN + (1 - DOWN) * 0.45; // where the wing is most closed
export function wingClock(rate, rests) {
  let lost = 0;
  const stops = rests.map(([at, long]) => {
    const beats = (at - lost) * rate;
    const start = lost + (Math.floor(beats) + HOLD) / rate;
    lost += long;
    return [start, long];
  });
  return (t) => {
    let still = 0;
    let tuck = 0;
    stops.forEach(([start, long]) => {
      const k = clamp01((t - start) / long);
      still += k * long;
      tuck = Math.max(tuck, Math.sin(k * Math.PI) ** 0.6);
    });
    return { phase: (t - still) * rate * TAU, tuck };
  };
}

// ---------------------------------------------------------------------------
// Feather textures: four kinds side by side in one picture
// ---------------------------------------------------------------------------
const KIND = { primary: 0, secondary: 1, covert: 2, under: 3 };
const CELL = 256;
const TALL = 512;

function drawFeather(g, cell, o) {
  const x0 = cell * CELL;
  const mid = x0 + CELL * o.shaft;
  const [left, right, top, bottom] = [x0 + 14, x0 + CELL - 14, 10, TALL];
  const outline = new Path2D();
  outline.moveTo(mid - 7, bottom);
  outline.bezierCurveTo(left + 20, bottom - 60, left, bottom - TALL * 0.3, left, TALL * o.full);
  outline.bezierCurveTo(left, TALL * o.full * 0.45, mid - (mid - left) * o.blunt, top, mid, top);
  outline.bezierCurveTo(mid + (right - mid) * o.blunt, top, right, TALL * o.full * 0.45, right, TALL * o.full);
  outline.bezierCurveTo(right, bottom - TALL * 0.3, right - 20, bottom - 60, mid + 7, bottom);
  g.save();
  g.clip(outline);
  const base = g.createLinearGradient(0, bottom, 0, 0);
  o.vane.forEach((c, i) => base.addColorStop(i / (o.vane.length - 1), c));
  g.fillStyle = base;
  g.fillRect(x0, 0, CELL, TALL);
  // Soft dark heart along the shaft
  g.filter = 'blur(9px)';
  g.fillStyle = o.heart;
  g.beginPath();
  g.moveTo(mid - 12, bottom);
  g.quadraticCurveTo(mid - (mid - left) * o.heartWide, TALL * 0.4, mid, top + o.heartTop);
  g.quadraticCurveTo(mid + (right - mid) * o.heartWide, TALL * 0.4, mid + 12, bottom);
  g.fill();
  // Pale fringe, following the outline
  g.strokeStyle = o.fringe;
  g.lineWidth = o.fringeWide;
  g.stroke(outline);
  g.filter = 'none';
  // Barbs: fine curved lines leaving the shaft toward the tip
  for (let y = -40; y < TALL + 90; y += 2.6) {
    [[-1, left], [1, right]].forEach(([, edge]) => {
      const light = Math.random();
      g.strokeStyle = light < 0.45 ? `rgba(255, 226, 190, ${rand(0.05, 0.2)})` : `rgba(28, 14, 8, ${rand(0.06, 0.24)})`;
      g.lineWidth = rand(0.8, 1.7);
      g.beginPath();
      g.moveTo(mid, y);
      g.quadraticCurveTo(lerp(mid, edge, 0.5), y - 26, edge, y - 74);
      g.stroke();
    });
  }
  // The shaft: a light ridge with its own shadow
  g.lineCap = 'round';
  [[5.5, 'rgba(30, 16, 10, 0.55)', 2.5], [3.6, o.quill, 0]].forEach(([wide, colour, off]) => {
    g.strokeStyle = colour;
    g.lineWidth = wide;
    g.beginPath();
    g.moveTo(mid + off, bottom);
    g.lineTo(mid + off, top + 26);
    g.stroke();
  });
  g.restore();
  // Cut the outline out of the bled colour, with a few splits in the vane
  g.save();
  g.globalCompositeOperation = 'destination-in';
  const keep = document.createElement('canvas');
  keep.width = CELL;
  keep.height = TALL;
  const k = keep.getContext('2d');
  k.translate(-x0, 0);
  k.fill(outline);
  k.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < o.splits; i += 1) {
    const edge = Math.random() < 0.5 ? left : right;
    const y = rand(60, TALL * 0.7);
    const deep = rand(0.25, 0.55);
    k.beginPath();
    k.moveTo(edge, y - rand(5, 11));
    k.lineTo(lerp(edge, mid, deep), y + 74 * deep);
    k.lineTo(edge, y + 3);
    k.fill();
  }
  g.beginPath();
  g.rect(x0, 0, CELL, TALL);
  g.clip();
  g.drawImage(keep, x0, 0);
  g.restore();
}

function featherSheet(track) {
  const c = document.createElement('canvas');
  c.width = CELL * 4;
  c.height = TALL;
  const g = c.getContext('2d');
  drawFeather(g, KIND.primary, { shaft: 0.64, full: 0.42, blunt: 0.55, vane: ['#8d7060', '#5e463b', '#453229'], heart: 'rgba(44, 30, 25, 0.65)', heartWide: 0.7, heartTop: 20, fringe: 'rgba(204, 178, 150, 0.75)', fringeWide: 16, quill: '#c39a78', splits: 5 });
  drawFeather(g, KIND.secondary, { shaft: 0.56, full: 0.3, blunt: 0.8, vane: ['#9a7763', '#6f5143', '#553d32'], heart: 'rgba(48, 32, 26, 0.75)', heartWide: 0.75, heartTop: 40, fringe: 'rgba(190, 150, 120, 0.85)', fringeWide: 38, quill: '#cda482', splits: 4 });
  drawFeather(g, KIND.covert, { shaft: 0.5, full: 0.34, blunt: 0.9, vane: ['#a8806a', '#86604d', '#6d4b3c'], heart: 'rgba(54, 35, 28, 0.8)', heartWide: 0.5, heartTop: 70, fringe: 'rgba(232, 208, 178, 0.85)', fringeWide: 36, quill: '#8a5f49', splits: 3 });
  drawFeather(g, KIND.under, { shaft: 0.5, full: 0.34, blunt: 0.9, vane: ['#e6d2ba', '#d9c0a5', '#cdb096'], heart: 'rgba(150, 118, 98, 0.45)', heartWide: 0.5, heartTop: 70, fringe: 'rgba(252, 238, 218, 0.9)', fringeWide: 40, quill: '#c7a98e', splits: 2 });
  const tex = track(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/* A thin plank, arched across and curved along; the picture cuts its outline. */
function plank(track) {
  const across = 4;
  const along = 7;
  const [pos, uv, idx] = [[], [], []];
  for (let r = 0; r <= along; r += 1) {
    const y = r / along;
    for (let i = 0; i <= across; i += 1) {
      const x = i / across - 0.5;
      pos.push(x, y, -0.07 * y * y - x * x * 0.16);
      uv.push(i / across, y);
    }
  }
  for (let r = 0; r < along; r += 1) {
    for (let i = 0; i < across; i += 1) {
      const a = r * (across + 1) + i;
      idx.push(a, a + 1, a + across + 1, a + 1, a + across + 2, a + across + 1);
    }
  }
  const geo = track(new THREE.BufferGeometry());
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

function featherMaterial(track, flex) {
  const mat = track(
    new THREE.MeshLambertMaterial({
      map: featherSheet(track),
      side: THREE.DoubleSide,
      alphaTest: 0.4,
      alphaToCoverage: true,
      // Alpha is only for coverage, as in the fur
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.ZeroFactor,
      blendSrcAlpha: THREE.ZeroFactor,
      blendDstAlpha: THREE.OneFactor,
    })
  );
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uFlex = flex;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aFeather; // kind, turned over, softness\nuniform float uFlex;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = vec2((aFeather.x + mix(uv.x, 1.0 - uv.x, aFeather.y)) * 0.25, uv.y);')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.z += uFlex * aFeather.z * position.y * position.y;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        // Undersides are paler and greyer
        if (!gl_FrontFacing) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.4))) * vec3(1.3, 1.12, 0.98) + vec3(0.07, 0.055, 0.045), 0.6);`
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        #if NUM_DIR_LIGHTS > 0
          // Thin feathers glow with the sun behind them, and shine a little along the vane
          float behind = max(0.0, -dot(normal, directionalLights[0].direction));
          reflectedLight.directDiffuse += directionalLights[0].color * BRDF_Lambert(diffuseColor.rgb) * vec3(0.42, 0.3, 0.2) * behind;
          vec3 halfway = normalize(directionalLights[0].direction + normalize(vViewPosition));
          reflectedLight.directDiffuse += directionalLights[0].color * vec3(0.05, 0.043, 0.036) * pow(max(0.0, dot(normal, halfway)), 14.0);
        #endif`
      );
  };
  mat.customProgramCacheKey = () => 'pragnotsav-feather';
  return mat;
}

// ---------------------------------------------------------------------------
// The wing
// ---------------------------------------------------------------------------
const [UPPER, FORE, HAND] = [0.2, 0.31, 0.2]; // bone lengths
const [ELBOW, WRIST] = [0.16, 0.56]; // where the joints are along the row of feathers, 0 .. 1

// Length of the flight feather at a place along the wing
const reach = (s) => {
  if (s < ELBOW) return lerp(0.36, 0.39, s / ELBOW);
  if (s < WRIST) return lerp(0.39, 0.42, (s - ELBOW) / (WRIST - ELBOW));
  const k = (s - WRIST) / (1 - WRIST);
  return 0.42 + 0.22 * Math.sin(Math.min(1, k * 1.25) * Math.PI * 0.5) - 0.05 * k * k;
};

const ROWS = [
  // n, kind, length against the flight feather, width, ahead of the bone, above it, folded: length at shoulder and tip, drop, lift
  { n: 20, kind: 'primary', part: 1, wide: 0.125, ahead: 0, above: 0, fold: [0.44, 0.6], drop: 1, lift: 0, tint: 1, soft: 1 },
  { n: 16, kind: 'covert', part: 0.52, wide: 0.115, ahead: 0.004, above: 0.012, fold: [0.3, 0.32], drop: 0.9, lift: 0.014, tint: 0.92, soft: 0.25 },
  { n: 15, kind: 'covert', part: 0.33, wide: 0.105, ahead: 0.014, above: 0.021, fold: [0.2, 0.18], drop: 0.8, lift: 0.026, tint: 1.06, soft: 0.1 },
  { n: 14, kind: 'covert', part: 0.22, wide: 0.09, ahead: 0.034, above: 0.027, fold: [0.14, 0.1], drop: 0.5, lift: 0.032, tint: 1.16, soft: 0 },
  { n: 14, kind: 'covert', part: 0.16, wide: 0.08, ahead: 0.056, above: 0.022, fold: [0.12, 0.08], drop: 0.35, lift: 0.03, tint: 1.22, soft: 0 },
  { n: 14, kind: 'under', part: 0.5, wide: 0.13, ahead: 0.008, above: -0.012, fold: [0.24, 0.2], drop: 0.8, lift: -0.03, tint: 0.95, soft: 0.2 },
  { n: 12, kind: 'under', part: 0.26, wide: 0.11, ahead: 0.034, above: -0.02, fold: [0.16, 0.1], drop: 0.5, lift: -0.04, tint: 1.05, soft: 0 },
];
const TAIL = 9;

export function createWings({ track, armFur }) {
  const flex = { value: 0 };
  const feathers = [];
  ROWS.forEach((row, r) => {
    for (let i = 0; i < row.n; i += 1) {
      const s = i / (row.n - 1); // 0 at the shoulder, 1 at the wing tip
      const outer = clamp01((s - WRIST) / (1 - WRIST));
      const inner = clamp01(1 - s / ELBOW);
      feathers.push({
        s,
        row,
        outer,
        kind: r ? KIND[row.kind] : s < WRIST ? KIND.secondary : KIND.primary,
        len: reach(s) * row.part * (r && outer ? lerp(1, 0.8, outer) : 1),
        wide: row.wide * lerp(1, 0.82, outer) * (1 + inner * 0.25),
        above: row.above - i * 0.0011,
        slant: rand(-0.025, 0.025),
        soft: row.soft * lerp(0.4, 1, outer),
        tint: row.tint * (1 + rand(-0.07, 0.07)),
        qFold: basisQuat(new THREE.Vector3(-0.17 - 0.12 * s, -0.78 + 0.14 * s, -0.42 - 0.22 * s), new THREE.Vector3(1, 0.12, -0.34 - 0.16 * s)),
        pFold: new THREE.Vector3(0.14 + row.lift - 0.06 * s, -0.15 * s * row.drop, -0.045 - 0.19 * s),
        lFold: lerp(row.fold[0], row.fold[1], s),
      });
    }
  });
  const n = feathers.length;

  const geo = plank(track);
  const about = new Float32Array((n * 2 + TAIL) * 3);
  const mesh = new THREE.InstancedMesh(geo, featherMaterial(track, flex), n * 2 + TAIL);
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const c = new THREE.Color();
  for (let i = 0; i < mesh.count; i += 1) {
    const f = i < n * 2 ? feathers[i % n] : null;
    const tint = f ? f.tint : 0.95 + Math.random() * 0.15;
    mesh.setColorAt(i, c.setRGB(tint, tint, tint));
    about.set(f ? [f.kind, i < n ? 0 : 1, f.soft] : [KIND.secondary, i - n * 2 < TAIL / 2 ? 1 : 0, 0.35], i * 3);
  }
  geo.setAttribute('aFeather', new THREE.InstancedBufferAttribute(about, 3));

  // The arm itself, covered in the same down as the body
  const arms = [-1, 1].flatMap((side) => [0, 1].map((bone) => Object.assign(armFur(), { userData: { side, bone } })));

  const shoulder = new THREE.Vector3(0.315, 0.6, 0.02);
  const qLevel = basisQuat(OUT, UP);
  const m4 = new THREE.Matrix4();
  const [q, qTurn, qOpen] = [new THREE.Quaternion(), new THREE.Quaternion(), new THREE.Quaternion()];
  const [pos, scl, dir, tailDir, tailUp] = Array.from({ length: 5 }, () => new THREE.Vector3());
  const joints = Array.from({ length: 4 }, () => new THREE.Vector3());
  const lifts = [0, 0, 0, 0];

  // A direction in the wing, turned back from straight out by `angle`, then raised
  const along = (out, angle, raise) => {
    const [x, back] = [Math.cos(angle), Math.sin(angle)];
    return out.set(0, 0, 0).addScaledVector(OUT, x * Math.cos(raise)).addScaledVector(UP, x * Math.sin(raise)).addScaledVector(BACK, back);
  };
  const mirror = (m) => {
    const e = m.elements;
    [1, 2, 4, 8, 12].forEach((i) => (e[i] = -e[i]));
    return m;
  };

  /*
   * open: 0 folded .. 1 spread. phase: 0 at the top of a beat, a full turn a
   * beat. amp: how hard it beats (0 glides). tuck: 1 draws the arm in.
   * fan, twist, bob: tail spread, turned and raised.
   */
  const pose = ({ open = 0, phase = 0, amp = 0, tuck = 0, pitch = 0, fan = 0, twist = 0, bob = 0 }) => {
    const x = ((phase / TAU) % 1 + 1) % 1;
    const goingDown = x < DOWN;
    const theta = (goingDown ? x / DOWN : (x - DOWN) / (1 - DOWN)) * Math.PI;
    const push = goingDown ? Math.sin(theta) : 0;
    const lift = goingDown ? 0 : Math.sin(theta);
    const level = goingDown ? Math.cos(theta) : -Math.cos(theta); // 1 top .. -1 bottom
    const calm = 1 - Math.min(1, amp * 1.4);

    const closed = lerp(Math.min(0.92, 0.06 + calm * 0.08 + lift * 0.82 * Math.min(1, amp * 1.2)), 1, tuck);
    const raise = lerp(0.12 + amp * (0.2 + 0.88 * level), 0.02, tuck * 0.85);
    const bend = lerp(calm * 0.12 + amp * (push * 0.34 - lift * 0.62), -0.1, tuck); // the hand against the arm
    const edge = lerp(amp * (push * 0.34 - lift * 0.5), 0, tuck); // leading edge down
    const swing = amp * (0.02 + 0.17 * (1 - level)) * (1 - tuck); // forward at the bottom
    flex.value = open * (0.05 + amp * (push * 0.26 - lift * 0.16)) * (1 - tuck);

    // Bones: angles back from straight out
    const a1 = lerp(0.26, 1.2, closed) - swing;
    const a2 = lerp(-0.2, -0.92, closed) - swing;
    const a3 = lerp(0.1, 1.5, closed) - swing;
    const firstPrimary = a3 + lerp(1.14, 0.22, closed);
    const lastPrimary = a3 + 0.03;
    [lifts[0], lifts[1], lifts[2], lifts[3]] = [raise, raise + bend * 0.12, raise + bend * 0.55, raise + bend];
    joints[0].copy(shoulder);
    joints[1].copy(joints[0]).addScaledVector(along(dir, a1, lifts[0]), UPPER);
    joints[2].copy(joints[1]).addScaledVector(along(dir, a2, lifts[1]), FORE);
    joints[3].copy(joints[2]).addScaledVector(along(dir, a3, lifts[3]), HAND);

    for (let i = 0; i < n; i += 1) {
      const f = feathers[i];
      const { s } = f;
      // Outer feathers unfold a little later than the shoulder
      const k = smooth(clamp01(open * 1.35 - s * 0.35));
      q.copy(f.qFold);
      pos.copy(f.pFold).add(shoulder);
      let long = f.lFold;
      let wide = f.lFold * lerp(0.16, 0.13, s) + 0.035;
      if (k > 0) {
        let angle;
        let up;
        if (s < ELBOW) {
          const u = s / ELBOW;
          dir.lerpVectors(joints[0], joints[1], lerp(0.35, 1, u));
          angle = lerp(1.62, 1.6, u) - swing * 0.5;
          up = lerp(lifts[0] * 0.5, lifts[1], u);
        } else if (s < WRIST) {
          const u = (s - ELBOW) / (WRIST - ELBOW);
          dir.lerpVectors(joints[1], joints[2], u);
          angle = lerp(1.6 - swing * 0.5, firstPrimary, u ** 1.4);
          up = lerp(lifts[1], lifts[2], u);
        } else {
          dir.lerpVectors(joints[2], joints[3], f.outer);
          angle = lerp(firstPrimary, lastPrimary, f.outer ** 0.85);
          up = lerp(lifts[2], lifts[3], smooth(f.outer));
        }
        // Lying along the wing, raised with it, twisted, then turned on its own shaft
        qOpen.setFromAxisAngle(AHEAD, up);
        dir.addScaledVector(AHEAD, f.row.ahead);
        dir.addScaledVector(tailUp.copy(UP).applyQuaternion(qOpen), f.above * lerp(1, 0.6, closed));
        qOpen.multiply(qTurn.setFromAxisAngle(OUT, edge * lerp(0.3, 1, s)));
        qOpen.multiply(qTurn.setFromAxisAngle(UP, angle + f.slant));
        qOpen.multiply(qLevel);
        qOpen.multiply(qTurn.setFromAxisAngle(LONG, 0.1 + lift * amp * f.outer * 0.55 * (1 - tuck)));
        q.slerp(qOpen, k);
        pos.lerp(dir, k);
        long = lerp(long, f.len, k);
        wide = lerp(wide, f.wide, k);
      }
      // The arch and the curve of the plank are for its width and its length
      m4.compose(pos, q, scl.set(wide, long, long * 0.6));
      mesh.setMatrixAt(i, m4);
      mesh.setMatrixAt(i + n, mirror(m4));
    }

    const spread = 0.1 + pitch * 0.14 + fan * 0.62;
    for (let i = 0; i < TAIL; i += 1) {
      const a = (i - (TAIL - 1) / 2) / ((TAIL - 1) / 2);
      tailDir.set(a * spread, lerp(-0.72, -0.9, pitch) - bob * 0.5, lerp(-0.72, -0.02, pitch) + Math.abs(a) * 0.05 - bob * 0.35 + a * twist * 0.25);
      tailUp.set(a * 0.12 + twist * 0.5, 0.7, -0.7);
      q.copy(basisQuat(tailDir, tailUp));
      const long = 0.37 + pitch * 0.36 + Math.abs(a) * 0.014; // slightly notched
      m4.compose(pos.set(a * 0.045, 0.3 - Math.abs(a) * 0.012 - pitch * 0.12, -0.3 - Math.abs(a) * 0.004 + pitch * 0.12), q, scl.set(0.092 + pitch * 0.05, long, long * (0.5 - pitch * 0.22)));
      mesh.setMatrixAt(n * 2 + i, m4);
    }
    mesh.instanceMatrix.needsUpdate = true;

    arms.forEach((arm) => {
      const { side, bone } = arm.userData;
      arm.visible = open > 0.2;
      if (!arm.visible) return;
      dir.subVectors(joints[bone + 1], joints[bone]);
      const long = dir.length();
      tailUp.copy(UP).applyQuaternion(qTurn.setFromAxisAngle(AHEAD, lifts[bone]));
      const thick = open * (bone ? 0.72 : 1);
      m4.compose(pos.lerpVectors(joints[bone], joints[bone + 1], 0.5), basisQuat(dir, tailUp), scl.set(thick, long * 1.25, thick));
      if (side < 0) mirror(m4);
      m4.decompose(arm.position, arm.quaternion, arm.scale);
    });

    // What the beat does to the body: it hangs on the stroke and is carried up after it
    return { push: open * amp * push, lift: open * amp * lift, heave: open * amp * -Math.sin(x * TAU) };
  };

  return { mesh, arms, pose };
}
