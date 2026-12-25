import * as THREE from 'three';

/*
 * What stands around the idol, mirrored in her gold, her paint, the granite and the brass
 * lamp while the home page lives: the hall, taken once for each light, and the bird, taken
 * again all the time. The flame is not in the picture but worked out for every point, so its
 * glints flicker with it and wander when the view moves.
 */
const EYE = new THREE.Vector3(0.47, 1.68, 0); // just before the lamp
const FACE = 128;
const BIRD_SIDE = 0; // the bird stands on the +x side of the lamp
const REACH = 7; // what stands further from the lamp cannot be seen on that side
const FINE = 60000; // points: the idol itself, hardly seen on that side and far too much to draw again

const uniforms = {
  uAround: { value: null },
  uAroundOn: { value: 0 },
  uFlame: { value: new THREE.Vector4(0, 0, 0, 0) }, // where it is, and how bright
};

const GLSL = `
  uniform samplerCube uAround;
  uniform float uAroundOn;
  uniform vec4 uFlame;
  // The walls of the hall are near, so the picture is laid onto them instead of far away
  vec3 around(vec3 n, float blur, float sharp) {
    vec3 p = cameraPosition + (vec4(-vViewPosition, 0.0) * viewMatrix).xyz;
    vec3 way = inverseTransformDirection(reflect(-normalize(vViewPosition), n), viewMatrix);
    way = mix(way, vec3(0.0001), lessThan(abs(way), vec3(0.0001)));
    vec3 far = (mix(vec3(-4.4, 0.16, -15.0), vec3(4.4, 6.0, 15.0), step(0.0, way)) - p) / way;
    vec3 to = p + way * max(min(far.x, min(far.y, far.z)), 0.05) - vec3(${EYE.toArray().map((v) => v.toFixed(2)).join(', ')});
    vec3 seen = min(textureLod(uAround, to, blur).rgb, vec3(3.0));
    vec3 flame = uFlame.xyz - p;
    float near = dot(flame, flame);
    float glint = pow(max(dot(way, flame * inversesqrt(near)), 0.0), sharp);
    return seen + vec3(1.0, 0.56, 0.2) * glint * uFlame.w / (0.12 + near);
  }`;

/* Lets a material mirror what is around it. `add` is GLSL that uses around() */
export const mirrors = (shader, at, add) => {
  Object.assign(shader.uniforms, uniforms);
  shader.fragmentShader = shader.fragmentShader.replace('void main() {', `${GLSL}\nvoid main() {`).replace(at, `if (uAroundOn > 0.0) {\n${add}\n}\n${at}`);
};

export function createAround({ renderer, scene, track }) {
  const blank = track(new THREE.WebGLCubeRenderTarget(1));
  const target = track(new THREE.WebGLCubeRenderTarget(FACE, { type: THREE.HalfFloatType, minFilter: THREE.LinearMipmapLinearFilter }));
  const eye = new THREE.CubeCamera(0.05, 4000, target);
  eye.position.copy(EYE);
  eye.coordinateSystem = renderer.coordinateSystem;
  eye.updateCoordinateSystem();
  eye.updateMatrixWorld(true);
  uniforms.uAround.value = blank.texture;
  uniforms.uAroundOn.value = 0;
  let mood = '';
  let faces = 0; // how many of the six are done
  let strength = 0;
  let turn = 0;

  const take = (face, hidden, leaves, near) => {
    const shown = hidden.filter((o) => o.visible);
    shown.forEach((o) => (o.visible = false));
    if (near) leaves.forEach(({ o, box, mask }) => (o.layers.mask = box && box.distanceToPoint(EYE) < REACH && box.max.x > EYE.x && o.geometry.attributes.position.count < FINE ? mask : 0));
    uniforms.uAround.value = blank.texture; // it cannot be seen in itself
    const on = uniforms.uAroundOn.value;
    uniforms.uAroundOn.value = 0;
    target.texture.generateMipmaps = near || face === 5;
    renderer.setRenderTarget(target, face);
    renderer.render(scene, eye.children[face]);
    renderer.setRenderTarget(null);
    uniforms.uAroundOn.value = on;
    uniforms.uAround.value = target.texture;
    if (near) leaves.forEach(({ o, mask }) => (o.layers.mask = mask));
    shown.forEach((o) => (o.visible = true));
  };

  return {
    // Before each picture of the home page. The films end without it, so it comes up slowly.
    // Returns how far it is up
    step({ dt, now, hidden, leaves, still }) {
      if (now !== mood) {
        mood = now;
        faces = 0;
        strength = 0;
      }
      if (faces < 6) {
        take(faces, hidden, leaves, false);
        faces += 1;
      } else {
        strength = Math.min(1, strength + dt / 2.4);
        turn += 1;
        if (!still && turn % 3 === 0) take(BIRD_SIDE, hidden, leaves, true);
      }
      return (uniforms.uAroundOn.value = strength * strength * (3 - 2 * strength));
    },
    flame: (at, bright) => uniforms.uFlame.value.set(at.x, at.y, at.z, bright),
    off: () => (uniforms.uAroundOn.value = 0),
    rest: () => (strength = 0),
    full: () => (strength = 1),
    ready: () => faces === 6,
    // The scene changed: take it again
    forget: () => (mood = ''),
  };
}
