import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { canvasTexture, rand, SCALE } from '../components/intro/campusKit.js';

/*
 * Turns the campus into a plain .glb any 3D program can open. The site draws
 * windows and trees with shaders, which files cannot hold, so buildings get
 * painted walls and trees become small solid crowns. Everything else keeps its
 * own shape and picture. The file is in true metres. Run from the dev page only.
 */
const EDGE = 450; // scene units kept around the centre

/* Four bays by four floors of wall, window and slab line. */
function wallTile(kind) {
  const S = 512;
  const tex = canvasTexture(S, S, (g) => {
    g.fillStyle = '#f4f2ee';
    g.fillRect(0, 0, S, S);
    const c = S / 4;
    const [w, h, top] = [[0.42, 0.42, 0.28], [0.64, 0.44, 0.26], [0.6, 0.26, 0.38]][kind];
    for (let i = 0; i < 4; i += 1) {
      for (let j = 0; j < 4; j += 1) {
        const x = i * c + (c * (1 - w)) / 2;
        const y = j * c + c * top;
        const open = kind === 0 && (i + j * 3) % 5 === 0;
        const v = g.createLinearGradient(x, y, x, y + c * h);
        v.addColorStop(0, open ? '#5d5750' : '#39434f');
        v.addColorStop(1, open ? '#8f867b' : (i * 7 + j * 3) % 4 ? '#56626f' : '#8a949c');
        g.fillStyle = '#c9c6bf';
        g.fillRect(x - 4, y - 4, c * w + 8, c * h + 8);
        g.fillStyle = v;
        g.fillRect(x, y, c * w, c * h);
        g.fillStyle = '#dedbd4';
        g.fillRect(x + (c * w) / 2 - 1.5, y, 3, c * h);
        g.fillStyle = 'rgba(80, 70, 60, 0.1)';
        g.fillRect(x + 4, y + c * h + 4, c * w - 8, c * 0.12);
      }
      g.fillStyle = 'rgba(90, 82, 74, 0.35)';
      g.fillRect(0, (i + 1) * c - 4, S, 4);
    }
  });
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export async function exportGlb(stage) {
  const { world, planting } = stage.explore;
  world.updateMatrixWorld(true);
  const buckets = new Map();
  const bucket = (key, name, make) => {
    if (!buckets.has(key)) buckets.set(key, { name, make, pos: [], nor: [], uv: [], col: [], idx: [] });
    return buckets.get(key);
  };
  const v = new THREE.Vector3();
  const n = new THREE.Vector3();
  const t = new THREE.Vector2();
  const c = new THREE.Color();
  const nm = new THREE.Matrix3();

  // A picture with its tiling already worked into the texture coordinates
  const plain = (map, png) => {
    const tex = map.clone();
    tex.repeat.set(1, 1);
    tex.offset.set(0, 0);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    if (!png) tex.userData = { mimeType: 'image/jpeg' };
    tex.needsUpdate = true;
    return tex;
  };

  const addPart = (geo, mat, matrix, tint, from = 0, count = Infinity) => {
    const cut = mat.alphaTest > 0 || Boolean(mat.transparent && mat.map);
    const key = `${mat.map ? mat.map.source.uuid : 'plain'}|${cut}|${mat.side}`;
    const b = bucket(key, mat.name || 'Part', () => {
      const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0, side: mat.side });
      if (mat.map) m.map = plain(mat.map, cut);
      if (cut) m.alphaTest = 0.5;
      return m;
    });
    const p = geo.attributes.position;
    const no = geo.attributes.normal;
    const uv = geo.attributes.uv;
    const vc = mat.vertexColors ? geo.attributes.color : null;
    const flat = mat.userData.flat;
    if (mat.map) mat.map.updateMatrix();
    nm.getNormalMatrix(matrix);
    const index = geo.index;
    const end = Math.min(index ? index.count : p.count, from + count);
    const seen = new Map();
    for (let i = from; i < end; i += 1) {
      const k = index ? index.getX(i) : i;
      let at = seen.get(k);
      if (at === undefined) {
        at = b.pos.length / 3;
        seen.set(k, at);
        v.fromBufferAttribute(p, k).applyMatrix4(matrix);
        v.x = Math.max(-EDGE, Math.min(EDGE, v.x));
        b.pos.push(v.x, v.y, v.z);
        n.fromBufferAttribute(no, k).applyMatrix3(nm).normalize();
        b.nor.push(n.x, n.y, n.z);
        if (flat) t.set(v.x, v.z);
        else if (uv) t.fromBufferAttribute(uv, k);
        else t.set(0, 0);
        if (mat.map) t.applyMatrix3(mat.map.matrix);
        b.uv.push(t.x, t.y);
        c.copy(mat.color);
        if (tint) c.multiply(tint);
        if (vc) c.multiply(new THREE.Color(vc.getX(k), vc.getY(k), vc.getZ(k)));
        b.col.push(c.r, c.g, c.b);
      }
      b.idx.push(at);
    }
  };

  // --- Plain buildings: painted walls, a roof, the blue stripe ------------------
  const tiles = [0, 1, 2].map(wallTile);
  let roofMap = null;
  world.traverse((o) => {
    const m = Array.isArray(o.material) ? null : o.material;
    if (m?.userData.flat && o.isMesh && !roofMap && m.color.getHex() === 0xffffff && m.map.repeat.x < 0.05) roofMap = m.map;
  });
  if (!roofMap) {
    world.traverse((o) => {
      if (Array.isArray(o.material)) {
        const r = o.material.find((m) => m.userData.flat);
        if (r && !roofMap) roofMap = r.map;
      }
    });
  }
  const quad = (b, corners, normal, uvs, colour) => {
    const at = b.pos.length / 3;
    corners.forEach((q, i) => {
      b.pos.push(...q);
      b.nor.push(...normal);
      b.uv.push(...uvs[i]);
      b.col.push(colour.r, colour.g, colour.b);
    });
    b.idx.push(at, at + 1, at + 2, at, at + 2, at + 3);
  };
  const blue = new THREE.Color('#2f6ea3');
  const addBuildings = (o) => {
    const kinds = o.geometry.attributes.aKind;
    const roofs = o.geometry.attributes.aRoof;
    const m = new THREE.Matrix4();
    const wall = new THREE.Color();
    const roof = new THREE.Color();
    for (let i = 0; i < o.count; i += 1) {
      o.getMatrixAt(i, m);
      const e = m.elements;
      const [w, h, d] = [e[0], e[5], e[10]];
      const [x, z] = [e[12], e[14]];
      const kind = kinds.getX(i);
      o.getColorAt(i, wall);
      roof.fromBufferAttribute(roofs, i);
      const floors = Math.max(1, Math.floor((h / SCALE - 0.7) / (kind === 2 ? 3.5 : 3.05)));
      const b = bucket(`wall${kind}`, ['Houses', 'Institution buildings', 'Department blocks'][kind], () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, map: plain(tiles[kind]) }));
      const bare = bucket('bare', 'Stripes and bands', () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 }));
      [[1, 0, d], [-1, 0, d], [0, 1, w], [0, -1, w]].forEach(([nx, nz, run]) => {
        const bays = Math.max(1, Math.floor((run / SCALE - 0.8) / (kind ? 2.8 : 3.4)));
        // Right-hand direction along the wall as seen from outside
        const [rx, rz] = [nz, -nx];
        const at = (s, y, out = 0) => [x + nx * (w / 2 + out) + (rx * s * run) / 2, y, z + nz * (d / 2 + out) + (rz * s * run) / 2];
        const top = h - 0.7 * SCALE;
        quad(b, [at(-1, 0), at(1, 0), at(1, top), at(-1, top)], [nx, 0, nz], [[0, 0], [bays / 4, 0], [bays / 4, floors / 4], [0, floors / 4]], wall);
        const zero = [[0, 0], [0, 0], [0, 0], [0, 0]];
        quad(bare, [at(-1, top), at(1, top), at(1, h), at(-1, h)], [nx, 0, nz], zero, wall);
        if (kind === 2 && nz) quad(bare, [at(-1, h - 2 * SCALE, 0.06), at(1, h - 2 * SCALE, 0.06), at(1, h - 1.15 * SCALE, 0.06), at(-1, h - 1.15 * SCALE, 0.06)], [nx, 0, nz], zero, blue);
      });
      const r = bucket('roofs', 'Roofs', () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, map: plain(roofMap) }));
      const corners = [[x - w / 2, h, z + d / 2], [x + w / 2, h, z + d / 2], [x + w / 2, h, z - d / 2], [x - w / 2, h, z - d / 2]];
      quad(r, corners, [0, 1, 0], corners.map((q) => [q[0] / 24, q[2] / 24]), roof);
    }
  };

  // --- Everything else keeps its own geometry -------------------------------------
  const tint = new THREE.Color();
  const im = new THREE.Matrix4();
  const full = new THREE.Matrix4();
  world.traverse((o) => {
    if (!o.isMesh || !o.material) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    if (o.isInstancedMesh && o.geometry.attributes.aKind) {
      addBuildings(o);
      return;
    }
    const m0 = mats[0];
    if (o.name === 'turf blades') return; // the lawn's own picture is enough in a file
    if (m0.colorWrite === false || m0.isMeshBasicMaterial || m0.type === 'ShaderMaterial') return;
    o.geometry.computeBoundingSphere();
    if (o.geometry.boundingSphere.radius > 1200) return; // endless ground and hills
    if (!o.geometry.attributes.normal) return;
    const groups = Array.isArray(o.material) ? o.geometry.groups : [{ start: 0, count: Infinity, materialIndex: 0 }];
    // Leaves are stored in random order, so a share of them, drawn larger, still covers the plant
    const leaves = o.userData.all;
    const copies = leaves ? Math.round(leaves * (o.name ? 0.17 : 0.085)) : o.isInstancedMesh ? o.count : 1;
    for (let i = 0; i < copies; i += 1) {
      full.copy(o.matrixWorld);
      if (o.isInstancedMesh) {
        o.getMatrixAt(i, im);
        full.multiply(im);
        if (leaves) full.scale(v.setScalar(o.name ? 1.62 : 1.95));
      }
      const own = o.isInstancedMesh && o.instanceColor;
      if (own) o.getColorAt(i, tint);
      groups.forEach((g) => addPart(o.geometry, mats[g.materialIndex], full, own ? tint : null, g.start, g.count));
    }
  });

  // --- Trees: trunks and lumpy crowns ------------------------------------------------
  {
    const b = bucket('trees', 'Trees', () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }));
    const round = (detail) => {
      const src = new THREE.IcosahedronGeometry(1, detail).attributes.position;
      const ids = new Map();
      const pts = [];
      const idx = [];
      for (let i = 0; i < src.count; i += 1) {
        v.fromBufferAttribute(src, i);
        const key = `${v.x.toFixed(3)},${v.y.toFixed(3)},${v.z.toFixed(3)}`;
        if (!ids.has(key)) {
          ids.set(key, pts.length);
          pts.push(v.clone());
        }
        idx.push(ids.get(key));
      }
      return { pts, idx };
    };
    const [ball, nub] = [round(1), round(0)];
    const lump = (shape, x, y, z, rx, ry, colour) => {
      const at = b.pos.length / 3;
      shape.pts.forEach((q) => {
        const k = rand(0.84, 1.14);
        b.pos.push(x + q.x * rx * k, y + q.y * ry * k, z + q.z * rx * k);
        b.nor.push(q.x, q.y, q.z);
        b.uv.push(0, 0);
        const l = (0.62 + 0.38 * q.y) * k;
        b.col.push(colour[0] * l, colour[1] * l, colour[2] * l);
      });
      shape.idx.forEach((i) => b.idx.push(at + i));
    };
    planting.trees.forEach(([x, z, s], i) => {
      if (Math.abs(x) > EDGE || Math.abs(z) > EDGE) return;
      const h = s * 2.1;
      const g = rand(0.75, 1.15);
      const colour = [0.085 * g * rand(0.85, 1.3), 0.17 * g, 0.035 * g];
      const kind = i % 3;
      const spread = [0.3, 0.22, 0.36][kind] * h;
      const height = [0.24, 0.3, 0.16][kind] * h;
      lump(ball, x, h * 0.66, z, spread, height, colour);
      const a = i * 1.7;
      lump(nub, x + Math.cos(a) * spread * 0.55, h * 0.55, z + Math.sin(a) * spread * 0.55, spread * 0.6, height * 0.7, colour);
      lump(nub, x - Math.cos(a) * spread * 0.5, h * 0.76, z - Math.sin(a) * spread * 0.5, spread * 0.55, height * 0.65, colour);
      // Trunk: three sides are enough at this size
      const at = b.pos.length / 3;
      for (let k = 0; k < 6; k += 1) {
        const q = (k % 3) * 2.0944;
        const r = (k < 3 ? 0.03 : 0.018) * h;
        b.pos.push(x + Math.cos(q) * r, k < 3 ? 0 : h * 0.6, z + Math.sin(q) * r);
        b.nor.push(Math.cos(q), 0, Math.sin(q));
        b.uv.push(0, 0);
        b.col.push(0.09, 0.06, 0.04);
      }
      for (let k = 0; k < 3; k += 1) {
        const j = (k + 1) % 3;
        b.idx.push(at + k, at + k + 3, at + j, at + j, at + k + 3, at + j + 3);
      }
    });
    planting.shrubs.forEach(([x, z, s]) => {
      if (Math.abs(x) > EDGE || Math.abs(z) > EDGE) return;
      const g = rand(0.8, 1.2);
      lump(nub, x, s * 0.35, z, s * 0.62, s * 0.5, [0.08 * g, 0.16 * g, 0.035 * g]);
    });
  }

  // --- Land: the painted sheet, and plain country under its edges ------------------------
  const file = new THREE.Scene();
  const out = new THREE.Group(); // a scene itself cannot carry a scale
  file.add(out);
  out.name = 'ANITS campus';
  const { map, x, z, size } = stage.explore.land;
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshStandardMaterial({ map: plain(map), roughness: 1 }));
  sheet.rotation.x = -Math.PI / 2;
  sheet.position.set(x + size / 2, 0, z + size / 2);
  sheet.name = 'Land';
  const country = new THREE.Mesh(new THREE.PlaneGeometry(EDGE * 2, EDGE * 2), new THREE.MeshStandardMaterial({ color: '#8a8157', roughness: 1 }));
  country.rotation.x = -Math.PI / 2;
  country.position.y = -0.3;
  country.name = 'Open country';
  out.add(sheet, country);
  out.scale.setScalar(1 / SCALE);

  let triangles = 0;
  buckets.forEach((b) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(b.nor, 3));
    const mat = b.make();
    if (mat.map) geo.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2));
    geo.setAttribute('color', new THREE.Uint8BufferAttribute(new Uint8Array(b.col.map((q) => Math.round(Math.min(1, Math.max(0, q)) * 255))), 3, true));
    geo.setIndex(b.pos.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(b.idx, 1) : new THREE.Uint16BufferAttribute(b.idx, 1));
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = b.name;
    triangles += b.idx.length / 3;
    out.add(mesh);
  });
  const data = await new GLTFExporter().parseAsync(file, { binary: true, maxTextureSize: 2048 });
  return { data, triangles, meshes: out.children.length };
}
