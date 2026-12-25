import * as THREE from 'three';

/*
 * The campus is built as a few very large meshes, so a sliver in the picture
 * used to cost the whole of it. This cuts the heavy ones into patches of ground
 * that can be left out one by one. The first patch stays in the original mesh
 * and the others hang under it, so hiding or moving the original still works.
 */
const HEAVY = 16000; // triangles worth cutting
const REACH = 26; // patches smaller than this stay whole

/* Halve a list of things along its longer side until each part is small or light. */
function halve(ids, at, weight, out) {
  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < ids.length; i += 1) {
    for (let k = 0; k < 3; k += 1) {
      const v = at[ids[i] * 3 + k];
      if (v < lo[k]) lo[k] = v;
      if (v > hi[k]) hi[k] = v;
    }
  }
  const axis = [0, 1, 2].reduce((a, b) => (hi[b] - lo[b] > hi[a] - lo[a] ? b : a));
  const wide = hi[axis] - lo[axis];
  if (ids.length < 2 || wide < REACH || ids.length * weight < HEAVY) {
    out.push(ids);
    return;
  }
  const middle = (lo[axis] + hi[axis]) / 2;
  // Both halves keep their order: leaves are thinned from the end of the list
  let left = 0;
  for (let i = 0; i < ids.length; i += 1) if (at[ids[i] * 3 + axis] < middle) left += 1;
  if (!left || left === ids.length) {
    out.push(ids);
    return;
  }
  const a = new Uint32Array(left);
  const b = new Uint32Array(ids.length - left);
  for (let i = 0, m = 0, n = 0; i < ids.length; i += 1) {
    if (at[ids[i] * 3 + axis] < middle) a[m++] = ids[i];
    else b[n++] = ids[i];
  }
  halve(a, at, weight, out);
  halve(b, at, weight, out);
}

const like = (from, to) => {
  to.castShadow = from.castShadow;
  to.receiveShadow = from.receiveShadow;
  to.renderOrder = from.renderOrder;
  to.layers.mask = from.layers.mask;
  to.name = from.name;
  to.userData = { ...from.userData };
  from.add(to);
};

/* Fewer leaves further away, as in greenery.js, by the distance to this patch alone. */
const eye = new THREE.Vector3();
function thinPatch(part, reach, least, matrixWorld) {
  const all = part.count;
  part.computeBoundingBox();
  const box = part.boundingBox.clone().applyMatrix4(matrixWorld);
  const metre = matrixWorld.getMaxScaleOnAxis();
  part.userData.all = all;
  part.onBeforeShadow = () => {
    part.count = all;
  };
  part.onBeforeRender = (renderer, scene, camera) => {
    const gap = box.distanceToPoint(eye.setFromMatrixPosition(camera.matrixWorld)) / metre;
    part.count = Math.ceil(all * Math.max(least, Math.min(1, reach / Math.max(gap, 1))));
  };
}

function cutInstances(mesh, each) {
  const { thin } = mesh.userData;
  const n = mesh.count;
  const from = mesh.instanceMatrix.array;
  const tint = mesh.instanceColor?.array;
  const at = new Float32Array(n * 3);
  const m = new THREE.Matrix4();
  const v = new THREE.Vector3();
  for (let i = 0; i < n; i += 1) v.setFromMatrixPosition(m.fromArray(from, i * 16).premultiply(mesh.matrixWorld)).toArray(at, i * 3);
  const parts = [];
  halve(Uint32Array.from({ length: n }, (_, i) => i), at, each, parts);
  if (parts.length < 2) return;
  parts.forEach((ids, p) => {
    const matrix = new Float32Array(ids.length * 16);
    const colour = tint && new Float32Array(ids.length * 3);
    ids.forEach((id, i) => {
      matrix.set(from.subarray(id * 16, id * 16 + 16), i * 16);
      colour?.set(tint.subarray(id * 3, id * 3 + 3), i * 3);
    });
    const part = p ? new THREE.InstancedMesh(mesh.geometry, mesh.material, 0) : mesh;
    part.instanceMatrix = new THREE.InstancedBufferAttribute(matrix, 16);
    if (colour) part.instanceColor = new THREE.InstancedBufferAttribute(colour, 3);
    part.count = ids.length;
    part.boundingBox = null;
    part.boundingSphere = null;
    if (p) like(mesh, part);
    if (thin) thinPatch(part, ...thin, mesh.matrixWorld);
  });
}

function cutSurface(mesh, track) {
  const geo = mesh.geometry;
  const pos = geo.attributes.position;
  const index = geo.index.array;
  const n = index.length / 3;
  const at = new Float32Array(n * 3);
  const p = pos.array;
  const e = mesh.matrixWorld.elements;
  for (let i = 0; i < n * 3; i += 3) {
    const [a, b, c] = [index[i] * 3, index[i + 1] * 3, index[i + 2] * 3];
    const x = (p[a] + p[b] + p[c]) / 3;
    const y = (p[a + 1] + p[b + 1] + p[c + 1]) / 3;
    const z = (p[a + 2] + p[b + 2] + p[c + 2]) / 3;
    at[i] = e[0] * x + e[4] * y + e[8] * z + e[12];
    at[i + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
    at[i + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
  }
  const parts = [];
  halve(Uint32Array.from({ length: n }, (_, i) => i), at, 1, parts);
  if (parts.length < 2) return;
  parts.forEach((ids, nth) => {
    const list = new index.constructor(ids.length * 3);
    const box = new THREE.Box3();
    const { min, max } = box;
    ids.forEach((id, i) => {
      for (let k = 0; k < 3; k += 1) {
        const at3 = index[id * 3 + k];
        list[i * 3 + k] = at3;
        const [x, y, z] = [p[at3 * 3], p[at3 * 3 + 1], p[at3 * 3 + 2]];
        if (x < min.x) min.x = x;
        if (y < min.y) min.y = y;
        if (z < min.z) min.z = z;
        if (x > max.x) max.x = x;
        if (y > max.y) max.y = y;
        if (z > max.z) max.z = z;
      }
    });
    // The points are shared; only the list of triangles is its own
    const piece = track(new THREE.BufferGeometry());
    Object.entries(geo.attributes).forEach(([name, attribute]) => piece.setAttribute(name, attribute));
    piece.setIndex(new THREE.BufferAttribute(list, 1));
    piece.boundingBox = box;
    piece.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
    if (nth) like(mesh, new THREE.Mesh(piece, mesh.material));
    else mesh.geometry = piece;
  });
}

export function cutIntoPatches(world, track, skip = []) {
  world.updateMatrixWorld(true);
  const heavy = [];
  world.traverse((o) => {
    if (!o.isMesh || skip.includes(o) || Array.isArray(o.material) || o.material.transparent) return;
    const geo = o.geometry;
    const each = (geo.index ? geo.index.count : geo.attributes.position.count) / 3;
    const own = Object.values(geo.attributes).some((a) => a.isInstancedBufferAttribute || a.isInterleavedBufferAttribute);
    if (own || (o.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender && !o.userData.thin) || Object.keys(geo.morphAttributes).length || geo.groups.length || geo.attributes.position.normalized || geo.drawRange.count !== Infinity) return;
    if (each * (o.isInstancedMesh ? o.count : 1) > HEAVY && (o.isInstancedMesh || geo.index)) heavy.push([o, each]);
  });
  heavy.forEach(([o, each]) => (o.isInstancedMesh ? cutInstances(o, each) : cutSurface(o, track)));
}
