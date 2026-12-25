import { shapeStatue } from './statues.js';

/* Shapes statues away from the page: { names, mobile } in, one message with plain arrays out for each. */
self.onmessage = ({ data: { names, mobile } }) => {
  names.forEach((name) => {
    const geo = shapeStatue(name, mobile);
    const parts = Object.entries(geo.attributes).map(([key, { array, itemSize, normalized }]) => ({ key, array, itemSize, normalized }));
    const index = geo.index && geo.index.array;
    self.postMessage({ name, parts, index }, [...parts.map(({ array }) => array.buffer), ...(index ? [index.buffer] : [])]);
  });
};
