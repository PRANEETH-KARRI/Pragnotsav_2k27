import * as THREE from 'three';
import { shapeStatue } from './statues.js';

/*
 * Shaping the statues is a third of the work of building the campus, so other cores of
 * the device do it while this one builds the rest. Where a worker cannot run, it is done here.
 */
const SHARES = [['saraswati'], ['mandapam', 'vinayaka', 'shiva']];

export function carveStatues(mobile) {
  const made = {};
  SHARES.forEach((names) => {
    const waiting = {};
    names.forEach((name) => (made[name] = new Promise((resolve) => (waiting[name] = resolve))));
    const here = () => {
      Object.keys(waiting).forEach((name) => {
        waiting[name](shapeStatue(name, mobile));
        delete waiting[name];
      });
    };
    try {
      const worker = new Worker(new URL('./statueWorker.js', import.meta.url), { type: 'module' });
      worker.onmessage = ({ data: { name, parts, index } }) => {
        const geo = new THREE.BufferGeometry();
        parts.forEach(({ key, array, itemSize, normalized }) => geo.setAttribute(key, new THREE.BufferAttribute(array, itemSize, normalized)));
        if (index) geo.setIndex(new THREE.BufferAttribute(index, 1));
        waiting[name]?.(geo);
        delete waiting[name];
        if (!Object.keys(waiting).length) worker.terminate();
      };
      worker.onerror = () => {
        worker.terminate();
        here();
      };
      worker.postMessage({ names, mobile });
    } catch {
      here();
    }
  });
  const placed = [];
  return {
    // Stands a statue somewhere: the mesh is there at once, its shape follows
    stand(name, matrix, add, material) {
      const mesh = add(new THREE.BufferGeometry(), material);
      placed.push(
        made[name].then((geo) => {
          geo.applyMatrix4(matrix);
          Object.entries(geo.attributes).forEach(([key, attribute]) => mesh.geometry.setAttribute(key, attribute));
          mesh.geometry.setIndex(geo.index);
        })
      );
      return mesh;
    },
    done: () => Promise.all(placed),
  };
}
