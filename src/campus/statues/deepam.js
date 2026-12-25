import * as THREE from 'three';
import { canvasTexture, rand, speckle, bounce } from '../kit/campusKit.js';
import { collector } from '../places/mainGate.js';
import { drawFlame } from '../kit/flame.js';
import { mirrors } from '../scene/around.js';
import { sculptor } from './sculpt.js';

/*
 * The Pragnotsav deepam at the feet of the Saraswati idol: the lamp of the logo
 * in brass (a wide bowl with pointed ends, two crescents crossing under a leaf
 * flame), the size of a real one, set on the granite base of the idol itself.
 * Scene units (1.4 to the metre). Local origin: the stone under the lamp, front = +z.
 */
const SIZE = 0.46; // the bowl below is drawn one unit long; the real one is 33 cm
export const SEAT = [0.43, 0, 0.03]; // where the bird stands, beside it

/* Polished metal as a light ball: sky above, warm floor below, a hot streak. */
function makeBrass() {
  return canvasTexture(256, 256, (g, w, h) => {
    const v = g.createLinearGradient(0, 0, 0, h);
    [[0, '#fff0c4'], [0.16, '#e9b659'], [0.36, '#b97a28'], [0.5, '#6a3b10'], [0.6, '#8d5419'], [0.78, '#d99a3e'], [0.92, '#8a5116'], [1, '#3d2008']].forEach(([s, c]) => v.addColorStop(s, c));
    g.fillStyle = v;
    g.fillRect(0, 0, w, h);
    const spot = (x, y, r, rgb, a) => {
      const b = g.createRadialGradient(x, y, 0, x, y, r);
      b.addColorStop(0, `rgba(${rgb}, ${a})`);
      b.addColorStop(1, `rgba(${rgb}, 0)`);
      g.fillStyle = b;
      g.fillRect(0, 0, w, h);
    };
    spot(92, 62, 58, '255, 250, 226', 0.95);
    spot(172, 46, 34, '255, 226, 160', 0.8);
    spot(214, 150, 54, '255, 176, 84', 0.5);
    spot(34, 150, 46, '255, 214, 140', 0.45);
    spot(128, 236, 60, '255, 190, 96', 0.4);
  });
}

/* Flower-powder drawing on the floor before the idol. */
function makeRangoli() {
  return canvasTexture(1024, 1024, (g, w) => {
    const c = w / 2;
    const petals = (n, r0, r1, wide, colour, turn = 0) => {
      g.fillStyle = colour;
      for (let i = 0; i < n; i += 1) {
        g.save();
        g.translate(c, c);
        g.rotate(((i + turn) * Math.PI * 2) / n);
        g.beginPath();
        g.moveTo(0, -r0);
        g.bezierCurveTo(wide, -r0 - (r1 - r0) * 0.35, wide * 0.7, -r0 - (r1 - r0) * 0.8, 0, -r1);
        g.bezierCurveTo(-wide * 0.7, -r0 - (r1 - r0) * 0.8, -wide, -r0 - (r1 - r0) * 0.35, 0, -r0);
        g.fill();
        g.restore();
      }
    };
    const ring = (r, width, colour) => {
      g.strokeStyle = colour;
      g.lineWidth = width;
      g.beginPath();
      g.arc(c, c, r, 0, Math.PI * 2);
      g.stroke();
    };
    const dots = (n, r, size, colour) => {
      g.fillStyle = colour;
      for (let i = 0; i < n; i += 1) {
        const a = (i * Math.PI * 2) / n;
        g.beginPath();
        g.arc(c + Math.cos(a) * r, c + Math.sin(a) * r, size, 0, Math.PI * 2);
        g.fill();
      }
    };
    petals(16, 330, 486, 52, '#c2421f');
    petals(16, 344, 456, 34, '#f0a52a');
    ring(330, 22, '#fff6e2');
    petals(16, 210, 322, 44, '#7a1f3d', 0.5);
    petals(16, 224, 300, 27, '#e8743a', 0.5);
    ring(206, 16, '#f6c445');
    petals(8, 60, 196, 58, '#fff3dc');
    petals(8, 78, 172, 36, '#d6552a');
    petals(8, 70, 190, 26, '#2f7a4c', 0.5);
    ring(56, 14, '#fff3dc');
    dots(1, 0, 40, '#f6b02e');
    dots(32, 330, 8, '#a8321f');
    dots(48, 498, 6, '#fff3dc');
    // Powder, not paint: grains missing and grains astray
    g.globalCompositeOperation = 'destination-out';
    speckle(g, w, w, 26000, ['rgba(0,0,0,0.5)', 'rgba(0,0,0,0.25)'], [1, 3.4]);
    g.globalCompositeOperation = 'source-over';
    speckle(g, w, w, 500, ['rgba(240,165,42,0.5)', 'rgba(255,243,220,0.5)'], [1, 2.4]);
  });
}

/*
 * The bowl. Along x it runs from tip to tip; round the section it goes from
 * the back rim under the belly to the front rim.
 */
const RIM = (u) => 0.29 + 0.15 * u * u; // height of the rim above the foot
const WIDE = (u) => 0.27 * (1 - u * u) ** 0.72; // half the opening, front to back
const DEEP = (u) => 0.25 * (1 - u * u) ** 0.5;
const LONG = 0.5;

function bowlShell(inset, flip) {
  const [N, M] = [56, 22];
  const at = [];
  const uv = [];
  const index = [];
  for (let i = 0; i <= N; i += 1) {
    const u = -Math.cos((i / N) * Math.PI) * 0.9995;
    for (let j = 0; j <= M; j += 1) {
      const a = Math.PI * (1 - j / M);
      at.push(u * (LONG - inset), RIM(u) - Math.sin(a) ** 0.86 * Math.max(0, DEEP(u) - inset), Math.cos(a) * Math.max(0, WIDE(u) - inset));
      uv.push(i / N, j / M);
      if (i < N && j < M) {
        const k = i * (M + 1) + j;
        const quad = [k, k + M + 1, k + 1, k + 1, k + M + 1, k + M + 2];
        index.push(...(flip ? quad.reverse() : quad));
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return geo;
}

/* A rod along a curve that swells in the middle and runs out to points. */
function blade(points, thick, seg = 40) {
  const curve = new THREE.CatmullRomCurve3(points.map((a) => new THREE.Vector3(...a)));
  const geo = new THREE.TubeGeometry(curve, seg, 1, 10);
  const p = geo.attributes.position;
  const mid = new THREE.Vector3();
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 1) {
    const t = Math.floor(i / 11) / seg;
    curve.getPointAt(t, mid);
    v.fromBufferAttribute(p, i).sub(mid).multiplyScalar(thick * (0.12 + 0.88 * Math.sin(Math.PI * t) ** 0.7)).add(mid);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

export function buildDeepam({ std, track }) {
  const group = new THREE.Group();
  const lamp = new THREE.Group();
  lamp.scale.setScalar(SIZE);
  group.add(lamp);
  const add = (geo, mat, cast = true, to = lamp) => {
    const mesh = new THREE.Mesh(track(geo), mat);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    to.add(mesh);
    return mesh;
  };

  const brass = track(new THREE.MeshMatcapMaterial({ matcap: track(makeBrass()), color: '#cfa56a', side: THREE.DoubleSide }));
  // In the living picture it mirrors the hall, the bird and its own flame
  brass.onBeforeCompile = (shader) =>
    mirrors(
      shader,
      '#include <opaque_fragment>',
      `float edge = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 4.0);
      vec3 tint = mix(diffuseColor.rgb * vec3(1.3, 0.92, 0.5), vec3(1.0, 0.9, 0.74), edge * 0.5);
      outgoingLight = mix(outgoingLight, outgoingLight * 0.66 + around(normal, 2.4, 60.0) * tint * 0.8, uAroundOn * 0.8);`
    );
  const gilt = collector();

  // --- The lamp -------------------------------------------------------------------------
  // Plate it stands on
  gilt.lathe([[0, 0.012], [0.3, 0.012], [0.36, 0.035], [0.385, 0.036], [0.385, 0.024], [0.3, 0], [0, 0]], 0, 0, 0.02, '#c79a63', { seg: 56 });
  // Foot
  gilt.lathe([[0, 0.012], [0.17, 0.012], [0.175, 0.03], [0.115, 0.05], [0.075, 0.075], [0.1, 0.1], [0.12, 0.11]], 0, 0, 0.02, '#ffffff', { seg: 40, scale: [1.25, 1, 0.9] });
  gilt.ring(0.088, 0.012, 0, 0.078, 0.02, '#ffffff', { rot: [Math.PI / 2, 0, 0], scale: [1.25, 0.9, 1] });
  const base = [0, 0.02, 0.02];
  gilt.put(bowlShell(0, false), '#ffffff', ...base);
  gilt.put(bowlShell(0.018, true), '#c98f4a', ...base);
  // Rolled rim, front and back
  [-1, 1].forEach((k) => {
    const rim = [];
    for (let i = 0; i <= 20; i += 1) {
      const u = -Math.cos((i / 20) * Math.PI) * 0.998;
      rim.push([u * LONG, RIM(u), k * WIDE(u)]);
    }
    gilt.put(blade(rim, 0.017, 60), '#ffffff', ...base);
  });
  // Row of petals beaten into the belly
  for (let i = -6; i <= 6; i += 1) {
    const u = i / 7.6;
    const a = 0.62; // how far down from the rim
    gilt.ball(0.026, 0.044, 0.01, base[0] + u * LONG, base[1] + RIM(u) - Math.sin(a) ** 0.86 * DEEP(u), base[2] + Math.cos(a) * WIDE(u) + 0.002, '#ffffff', { rot: [0.75, u * 0.6, -u * 0.5], seg: 12, rings: 8 });
  }
  // The two crescents of the logo, crossing under the flame
  gilt.put(blade([[-0.485, 0.425, 0], [-0.33, 0.37, 0.13], [-0.1, 0.335, 0.185], [0.1, 0.36, 0.13], [0.2, 0.42, 0.05]], 0.034), '#ffffff', ...base);
  gilt.put(blade([[0.485, 0.425, 0], [0.33, 0.37, -0.1], [0.1, 0.345, -0.13], [-0.1, 0.375, -0.08], [-0.2, 0.43, -0.02]], 0.034), '#ffffff', ...base);
  // Chased work: beads round the plate and the foot, scrolls along the belly, a stone at the middle
  const fine = sculptor(gilt);
  const hoop = (r, y, sx, sz, n = 28) => Array.from({ length: n }, (_, i) => [Math.cos((i / n) * Math.PI * 2) * r * sx, y, 0.02 + Math.sin((i / n) * Math.PI * 2) * r * sz]);
  fine.beads(hoop(0.352, 0.038, 1, 1), 74, 0.0105, '#ffffff', { closed: true });
  fine.beads(hoop(0.172, 0.036, 1.25, 0.9), 52, 0.0085, '#ffffff', { closed: true });
  for (let i = -4; i <= 4; i += 1) {
    if (!i) continue;
    const u = i / 5.6;
    const a = 1.02;
    const at = [base[0] + u * LONG, base[1] + RIM(u) - Math.sin(a) ** 0.86 * DEEP(u), base[2] + Math.cos(a) * WIDE(u) + 0.006];
    fine.scroll(at, [u * 0.6, -0.75, 1], 0.036 * (1 - 0.35 * Math.abs(u)), '#ffe9c0', { flip: Math.sign(i), thick: 0.17 });
  }
  fine.gem([base[0], base[1] + 0.125, base[2] + 0.185], [0, -0.6, 1], 0.03, '#a8323a', '#ffffff', { dots: 12, tall: 1 });
  [-1, 1].forEach((k) => {
    // The points of the bowl end in small buds
    gilt.ball(0.02, 0.02, 0.02, base[0] + k * 0.512, base[1] + 0.45, base[2], '#ffffff', { seg: 14, rings: 10 });
    gilt.ball(0.0105, 0.017, 0.0105, base[0] + k * 0.522, base[1] + 0.474, base[2], '#ffffff', { seg: 12, rings: 9, rot: [0, 0, -k * 0.4] });
  });
  // Wick holder
  gilt.lathe([[0, 0.24], [0.05, 0.25], [0.034, 0.31], [0.046, 0.35], [0.03, 0.36], [0, 0.355]], base[0], base[1], base[2] + 0.02, '#ffffff', { seg: 20 });
  add(gilt.merge(), Object.assign(brass, { vertexColors: true }));

  // Oil, glowing round the wick
  {
    const [N, at, uv, index] = [40, [0, 0, 0], [0.5, 0.5], []];
    for (let i = 0; i < N; i += 1) {
      const a = (i / N) * Math.PI * 2;
      const u = Math.cos(a) * 0.86;
      at.push(u * LONG, 0, Math.sign(Math.sin(a)) * (WIDE(u) - 0.03) * Math.min(1, Math.abs(Math.sin(a)) * 3));
      uv.push(0.5 + Math.cos(a) / 2, 0.5 + Math.sin(a) / 2);
      index.push(0, i + 1 === N ? 1 : i + 2, i + 1);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(index);
    geo.computeVertexNormals();
    const glow = canvasTexture(64, 64, (g) => {
      const r = g.createRadialGradient(32, 32, 0, 32, 32, 34);
      r.addColorStop(0, '#ffe9a8');
      r.addColorStop(0.3, '#f39a35');
      r.addColorStop(1, '#5c2608');
      g.fillStyle = r;
      g.fillRect(0, 0, 64, 64);
    });
    add(geo, track(new THREE.MeshBasicMaterial({ map: track(glow), side: THREE.DoubleSide })), false).position.set(base[0], base[1] + 0.27, base[2]);
  }

  // --- Marigolds and loose petals ---------------------------------------------------------------
  {
    const p = collector();
    // Double marigolds: three rings of ruffled petals, smaller towards the heart
    const kit = sculptor(p, { fine: 1.5 });
    const bloom = (x, y, z, r, c) => [[1.05, 0, 0.5], [0.8, 0.34, 0.5], [0.5, 0.6, 0.55]].forEach(([size, up, flat], i) => kit.flower([x, y + r * up, z], r * size, c, { turn: x * 9 + i * 0.7, flat }));
    const tones = ['#f39a1d', '#f7bd2f', '#e5651a'];
    // Laid beside her foot, never on it, and round the lamp
    [[-0.49, 0.17, 0.036, 0], [-0.55, 0.11, 0.03, 1], [-0.12, 0.18, 0.028, 2], [-0.68, 0.15, 0.034, 1], [-0.76, 0.12, 0.03, 0], [-0.98, 0.14, 0.034, 0], [-1.05, 0.1, 0.03, 2], [0.27, 0.15, 0.03, 0], [0.58, 0.13, 0.032, 1]].forEach(([x, z, r, c]) => bloom(x, r * 0.6, z, r, tones[c]));
    for (let i = 0; i < 44; i += 1) p.ball(0.017, 0.003, 0.01, rand(-1.4, 0.6), 0.004, rand(0.02, 0.2), ['#f7bd2f', '#e5651a', '#c2321d', '#fbe3c0'][i % 4], { rot: [rand(-0.2, 0.2), rand(0, 3), 0], seg: 7, rings: 4 });
    add(p.merge(), bounce(std({ vertexColors: true }), 0.7), false, group);
  }

  // --- Flame and its glow ---------------------------------------------------------------------
  const flames = [];
  {
    const c = document.createElement('canvas');
    c.width = 192;
    c.height = 256;
    drawFlame(c.getContext('2d'), 192, 256);
    const flameTex = track(new THREE.CanvasTexture(c));
    flameTex.colorSpace = THREE.SRGBColorSpace;
    const haloTex = track(
      canvasTexture(128, 128, (g) => {
        const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
        r.addColorStop(0, 'rgba(255, 170, 74, 0.4)');
        r.addColorStop(0.3, 'rgba(255, 130, 40, 0.15)');
        r.addColorStop(1, 'rgba(255, 110, 20, 0)');
        g.fillStyle = r;
        g.fillRect(0, 0, 128, 128);
      })
    );
    const glow = (map, w, h, y, z) => {
      const sp = new THREE.Sprite(track(new THREE.SpriteMaterial({ map, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false, toneMapped: false })));
      sp.position.set(base[0], base[1] + y, z);
      sp.scale.set(w, h, 1);
      lamp.add(sp);
      flames.push({ sp, w, h });
    };
    glow(haloTex, 1.9, 1.9, 0.52, 0.24);
    glow(flameTex, 0.42, 0.56, 0.35 + 0.2, 0.06);
  }

  // Soft dark patch under the bird
  const contact = add(
    new THREE.PlaneGeometry(0.3, 0.22).rotateX(-Math.PI / 2),
    track(
      new THREE.MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
        map: track(
          canvasTexture(64, 64, (g) => {
            const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
            r.addColorStop(0, 'rgba(18, 10, 8, 0.72)');
            r.addColorStop(0.55, 'rgba(18, 10, 8, 0.3)');
            r.addColorStop(1, 'rgba(18, 10, 8, 0)');
            g.fillStyle = r;
            g.fillRect(0, 0, 64, 64);
          })
        ),
      })
    ),
    false,
    group
  );
  contact.position.set(SEAT[0], 0.006, SEAT[2]);
  contact.renderOrder = 1;

  const rangoli = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.75, 1.75).rotateX(-Math.PI / 2)),
    bounce(std({ map: track(makeRangoli()), transparent: true, depthWrite: false }), 1)
  );
  rangoli.receiveShadow = true;

  return { group, flames, contact, brass, rangoli, wick: [0, 0.3, 0.3] };
}
