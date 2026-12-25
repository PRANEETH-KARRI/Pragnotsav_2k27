import * as THREE from 'three';
import { rand, bounce, LAND } from '../kit/campusKit.js';

/*
 * Real blades on the ground before Admin, along the way the sparrow skims over it: from its
 * height the painted ground alone looks bare. Only there while the intro is recorded.
 * way: [[x, y, z]...] of the camera; land: the canvas the ground is painted on
 */
const BLADES = 8;
const FIELD = { x0: -15, x1: 54, z0: 46, z1: 88 };
const GREEN = ['#7d8a35', '#8f9440', '#6b7f30', '#a39c4c', '#5e7a2c', '#b0a45c'].map((c) => new THREE.Color(c));

const makeTuft = () => {
  const [position, normal, color, index] = [[], [], [], []];
  for (let i = 0; i < BLADES; i += 1) {
    const a = rand(0, Math.PI * 2);
    const [sx, sz] = [Math.cos(a), Math.sin(a)]; // across the blade
    const [x, z] = [rand(-0.45, 0.45), rand(-0.45, 0.45)];
    const lean = rand(0.1, 0.6);
    const b = a + Math.PI / 2 + rand(-0.5, 0.5);
    const [lx, lz] = [Math.cos(b) * lean, Math.sin(b) * lean];
    const high = rand(0.55, 1);
    const wide = rand(0.028, 0.05);
    const from = position.length / 3;
    [[0, 1, 0.42], [0.5, 0.8, 0.8], [1, 0, 1.25]].forEach(([k, w, light]) => {
      (w ? [-1, 1] : [0]).forEach((side) => {
        position.push(x + lx * k * k + sx * side * w * wide, k * high, z + lz * k * k + sz * side * w * wide);
        normal.push(sz * 0.25, 1, -sx * 0.25);
        color.push(light, light, light * 0.94);
      });
    });
    index.push(from, from + 1, from + 2, from + 1, from + 3, from + 2, from + 2, from + 3, from + 4);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
  geo.setIndex(index);
  return geo;
};

export function createGrass({ track, way, land, heightAt = () => 0, count = 60000 }) {
  const { width, height } = land;
  const { data } = land.getContext('2d').getImageData(0, 0, width, height);
  const mat = track(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  bounce(mat, 0.5);
  const group = new THREE.Group();
  const [spot, turn, size, whole] = [new THREE.Vector3(), new THREE.Quaternion(), new THREE.Vector3(), new THREE.Matrix4()];
  const [up, ink] = [new THREE.Vector3(0, 1, 0), new THREE.Color()];
  const low = way.filter(([x, y, z]) => y < 7 && x > FIELD.x0 && x < FIELD.x1 && z > FIELD.z0 - 4);
  for (let kind = 0; kind < 4; kind += 1) {
    const mesh = new THREE.InstancedMesh(track(makeTuft()), mat, count / 4);
    let n = 0;
    for (let tries = 0; n < count / 4 && tries < count * 2; tries += 1) {
      const [x0, y0, z0] = low[Math.floor(Math.random() * low.length)];
      // Thick below the bird, thinner to the sides; nobody can tell from high up
      if (Math.random() > 1.6 / Math.max(1, y0)) continue;
      const a = Math.random() * Math.PI * 2;
      const far = Math.random() ** 1.5 * 17;
      const [x, z] = [x0 + Math.cos(a) * far, z0 + Math.sin(a) * far];
      if (x < FIELD.x0 || x > FIELD.x1 || z < FIELD.z0 || z > FIELD.z1) continue;
      const px = (Math.floor(((z - LAND.z) / LAND.size) * height) * width + Math.floor(((x - LAND.x) / LAND.size) * width)) * 4;
      const [r, g, b] = [data[px], data[px + 1], data[px + 2]];
      const bare = r > g * 1.16; // trodden earth
      if (bare && Math.random() < 0.75) continue;
      const tall = rand(0.11, 0.24) * (bare ? 0.6 : 1) * (Math.random() < 0.06 ? 1.6 : 1);
      whole.compose(spot.set(x, heightAt(x, z), z), turn.setFromAxisAngle(up, rand(0, 6.28)), size.set(rand(0.3, 0.5), tall, rand(0.3, 0.5)));
      mesh.setMatrixAt(n, whole);
      ink.setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace).lerp(GREEN[Math.floor(Math.random() * GREEN.length)], rand(0.35, 0.75)).multiplyScalar(rand(0.85, 1.25));
      mesh.setColorAt(n, ink);
      n += 1;
    }
    mesh.count = n;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    group.add(mesh);
  }
  group.visible = false;
  return group;
}
