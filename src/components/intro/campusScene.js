import * as THREE from 'three';

/*
 * Real-time 3D model of the ANITS Sangivalasa campus for the intro fly-in,
 * modelled after reference photos of the campus:
 *  - Main block: long white front with blue framed bays of grey vertical fins,
 *    red accent strips, a taller central tower (red strip flanked by dark glass),
 *    a blue entrance canopy and white "ANITS" letters on the roof.
 *  - Behind it: parallel rows of wings joined by a central spine, solar panels
 *    on the roofs and tree-filled courtyards.
 *  - Salmon / beige older blocks around, green hills on the northern horizon.
 *  - Main gate: white portal beam, logo pillar (Estd. 2001), red and blue
 *    pillars, maroon gates, signboard, palms and flower beds.
 *
 * Units are metres. North is -z, the gate and main road lie to the south (+z).
 * The camera flies along a spline driven by a 0..1 progress value.
 */

const rand = (min, max) => min + Math.random() * (max - min);

// ---------------------------------------------------------------------------
// Small value noise for terrain and texture variation
// ---------------------------------------------------------------------------
function hash2(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function valueNoise(x, y) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi);
  const b = hash2(xi + 1, yi);
  const c = hash2(xi, yi + 1);
  const d = hash2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y, octaves = 4) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i += 1) {
    sum += amp * valueNoise(x * freq, y * freq);
    freq *= 2;
    amp *= 0.5;
  }
  return sum;
}

// ---------------------------------------------------------------------------
// Canvas texture helpers
// ---------------------------------------------------------------------------
function canvasTexture(width, height, draw, { repeat = null, srgb = true } = {}) {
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

function speckle(g, w, h, count, colors, size = [1, 3]) {
  for (let i = 0; i < count; i += 1) {
    g.fillStyle = colors[Math.floor(Math.random() * colors.length)];
    const s = rand(size[0], size[1]);
    g.fillRect(Math.random() * w, Math.random() * h, s, s);
  }
}

const WHITE = '#eceff3';
const BLUE = '#1f4fa6';
const RED = '#b7302e';
const FIN_BG = '#c6ccd5';
const FIN = '#8f99a7';

/* Window grid for a white facade section. */
function drawWindows(g, x0, x1, ppm, heightM, floors, opts = {}) {
  const fh = (heightM - 1) / floors;
  const pitch = opts.pitch || 2.6;
  const ww = opts.ww || 1.5;
  const wh = opts.wh || 1.9;
  const first = x0 + ((x1 - x0) % pitch) / 2 + (pitch - ww) / 2;
  for (let f = 0; f < floors; f += 1) {
    const yTop = heightM - (f + 1) * fh + (fh - wh) * 0.55;
    for (let x = first; x + ww <= x1 + 0.01; x += pitch) {
      const px = x * ppm;
      const py = yTop * ppm;
      const grad = g.createLinearGradient(px, py, px + ww * ppm, py + wh * ppm);
      grad.addColorStop(0, '#5b7088');
      grad.addColorStop(0.55, '#2c3a4b');
      grad.addColorStop(1, '#3f5065');
      g.fillStyle = grad;
      g.fillRect(px, py, ww * ppm, wh * ppm);
      g.fillStyle = 'rgba(255,255,255,0.55)';
      g.fillRect(px + (ww * ppm) / 2 - 0.5, py, 1, wh * ppm);
    }
  }
}

/* Blue framed bay with grey vertical louvres, full height. */
function drawBlueBay(g, x0, x1, ppm, heightM) {
  const top = 0.9;
  const bottom = heightM - 1.4;
  g.fillStyle = BLUE;
  g.fillRect(x0 * ppm, top * ppm, (x1 - x0) * ppm, (bottom - top) * ppm);
  const inset = 0.75;
  const ix0 = x0 + inset;
  const ix1 = x1 - inset;
  g.fillStyle = FIN_BG;
  g.fillRect(ix0 * ppm, (top + inset) * ppm, (ix1 - ix0) * ppm, (bottom - top - inset * 2) * ppm);
  g.strokeStyle = FIN;
  g.lineWidth = Math.max(1, 0.12 * ppm);
  for (let x = ix0 + 0.18; x < ix1; x += 0.34) {
    g.beginPath();
    g.moveTo(x * ppm, (top + inset) * ppm);
    g.lineTo(x * ppm, (bottom - inset) * ppm);
    g.stroke();
  }
  // Shadow inside the frame for depth
  const sh = g.createLinearGradient(ix0 * ppm, 0, (ix0 + 0.9) * ppm, 0);
  sh.addColorStop(0, 'rgba(0,0,0,0.28)');
  sh.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = sh;
  g.fillRect(ix0 * ppm, (top + inset) * ppm, 0.9 * ppm, (bottom - top - inset * 2) * ppm);
}

function facadeBase(g, w, h, ppm) {
  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#f4f6f8');
  grad.addColorStop(1, '#e2e6eb');
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);
  speckle(g, w, h, (w * h) / 60, ['rgba(0,0,0,0.025)', 'rgba(255,255,255,0.05)']);
  // Parapet line and ground floor plinth
  g.fillStyle = 'rgba(0,0,0,0.06)';
  g.fillRect(0, 0.75 * ppm, w, 2);
  g.fillStyle = 'rgba(70,74,80,0.35)';
  g.fillRect(0, h - 0.5 * ppm, w, 0.5 * ppm);
}

/* Front facade of one main-block wing, drawn from segment list. */
function makeWingFrontTexture(segments, widthM, heightM, floors) {
  const ppm = 14;
  return canvasTexture(Math.round(widthM * ppm), Math.round(heightM * ppm), (g, w, h) => {
    facadeBase(g, w, h, ppm);
    let x = 0;
    segments.forEach(([type, sw]) => {
      if (type === 'w') drawWindows(g, x, x + sw, ppm, heightM, floors);
      if (type === 'b') drawBlueBay(g, x, x + sw, ppm, heightM);
      if (type === 'r') {
        g.fillStyle = RED;
        g.fillRect(x * ppm, 0.9 * ppm, sw * ppm, (heightM - 1.4) * ppm);
      }
      x += sw;
    });
  });
}

/* Central tower: white, red strip flanked by dark glass, small windows. */
function makeTowerTexture(widthM, heightM) {
  const ppm = 16;
  return canvasTexture(Math.round(widthM * ppm), Math.round(heightM * ppm), (g, w, h) => {
    facadeBase(g, w, h, ppm);
    const cx = widthM / 2;
    const glass = (x0, x1) => {
      const grad = g.createLinearGradient(x0 * ppm, 0, x1 * ppm, h);
      grad.addColorStop(0, '#26303d');
      grad.addColorStop(0.5, '#3d4d61');
      grad.addColorStop(1, '#1c242e');
      g.fillStyle = grad;
      g.fillRect(x0 * ppm, 1.4 * ppm, (x1 - x0) * ppm, (heightM - 2.2) * ppm);
      g.strokeStyle = 'rgba(180,200,220,0.25)';
      g.lineWidth = 1;
      for (let y = 1.4; y < heightM - 0.8; y += 1.6) {
        g.beginPath();
        g.moveTo(x0 * ppm, y * ppm);
        g.lineTo(x1 * ppm, y * ppm);
        g.stroke();
      }
    };
    glass(cx - 6.2, cx - 3.6);
    glass(cx + 3.6, cx + 6.2);
    g.fillStyle = RED;
    g.fillRect((cx - 1.3) * ppm, 1.2 * ppm, 2.6 * ppm, (heightM - 1.6) * ppm);
    drawWindows(g, 0.6, cx - 7, ppm, heightM, 6, { pitch: 2.2, ww: 1.1, wh: 1.7 });
    drawWindows(g, cx + 7, widthM - 0.6, ppm, heightM, 6, { pitch: 2.2, ww: 1.1, wh: 1.7 });
  });
}

/* Tileable generic facade for rear wings (30 m module). */
function makeGenericFacadeTexture(heightM, floors) {
  const ppm = 10;
  const widthM = 30;
  return canvasTexture(widthM * ppm, Math.round(heightM * ppm), (g, w, h) => {
    facadeBase(g, w, h, ppm);
    drawWindows(g, 0.5, 11, ppm, heightM, floors);
    drawBlueBay(g, 11.5, 18.5, ppm, heightM);
    drawWindows(g, 19, 28, ppm, heightM, floors);
    g.fillStyle = RED;
    g.fillRect(28.4 * ppm, 0.9 * ppm, 1.2 * ppm, (heightM - 1.4) * ppm);
  });
}

function makePlainFacadeTexture(base, windowTint, heightM, floors) {
  const ppm = 8;
  const widthM = 24;
  return canvasTexture(widthM * ppm, Math.round(heightM * ppm), (g, w, h) => {
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    speckle(g, w, h, (w * h) / 40, ['rgba(0,0,0,0.04)', 'rgba(255,255,255,0.05)']);
    const fh = heightM / floors;
    for (let f = 0; f < floors; f += 1) {
      for (let x = 1; x < widthM - 1; x += 3) {
        g.fillStyle = windowTint;
        g.fillRect(x * ppm, (f * fh + fh * 0.3) * ppm, 1.6 * ppm, fh * 0.45 * ppm);
      }
      g.fillStyle = 'rgba(0,0,0,0.12)';
      g.fillRect(0, (f + 1) * fh * ppm - 2, w, 2);
    }
  });
}

function makeRoofTexture() {
  return canvasTexture(
    256,
    256,
    (g, w, h) => {
      g.fillStyle = '#c9ccce';
      g.fillRect(0, 0, w, h);
      speckle(g, w, h, 5000, ['#bfc2c5', '#d4d7d9', '#b5b9bd', '#dadcdf'], [1, 3]);
    },
    { repeat: [1, 1] }
  );
}

function makeGrassTexture() {
  return canvasTexture(
    256,
    256,
    (g, w, h) => {
      g.fillStyle = '#5f8f3e';
      g.fillRect(0, 0, w, h);
      speckle(g, w, h, 9000, ['#557f36', '#6a9a45', '#4c7330', '#77a54f', '#5a8a3a'], [1, 2.5]);
    },
    { repeat: [1, 1] }
  );
}

function makeAsphaltTexture() {
  return canvasTexture(
    128,
    128,
    (g, w, h) => {
      g.fillStyle = '#4a4d52';
      g.fillRect(0, 0, w, h);
      speckle(g, w, h, 3000, ['#3f4247', '#55585d', '#45484c'], [1, 2]);
    },
    { repeat: [1, 1] }
  );
}

function makeLettersTexture(text) {
  return canvasTexture(1024, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.font = '900 200px "Arial Black", Arial, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.lineWidth = 14;
    g.strokeStyle = '#1f4fa6';
    g.strokeText(text, w / 2, h / 2 + 8);
    g.fillStyle = '#f7f9fb';
    g.fillText(text, w / 2, h / 2 + 8);
  });
}

function drawEmblem(g, cx, cy, r, color) {
  g.strokeStyle = color;
  g.lineWidth = r * 0.08;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    g.beginPath();
    g.ellipse(cx + Math.cos(a) * r * 0.42, cy + Math.sin(a) * r * 0.42, r * 0.3, r * 0.16, a, 0, Math.PI * 2);
    g.stroke();
  }
  g.beginPath();
  g.arc(cx, cy, r * 0.18, 0, Math.PI * 2);
  g.stroke();
}

function makeGatePillarTexture() {
  return canvasTexture(256, 512, (g, w, h) => {
    g.fillStyle = '#f2f4f6';
    g.fillRect(0, 0, w, h);
    speckle(g, w, h, 1500, ['rgba(0,0,0,0.03)']);
    drawEmblem(g, w / 2, 170, 52, '#24427a');
    g.fillStyle = '#1b2f57';
    g.font = '900 58px "Arial Black", Arial, sans-serif';
    g.textAlign = 'center';
    g.fillText('ANITS', w / 2, 278);
    g.font = '700 26px Arial, sans-serif';
    g.fillText('Estd. 2001', w / 2, 318);
    // Window of the security cabin below
    g.fillStyle = '#4a5866';
    g.fillRect(70, 400, 52, 46);
    g.fillRect(134, 400, 52, 46);
  });
}

function makeSignboardTexture() {
  return canvasTexture(1024, 256, (g, w, h) => {
    g.fillStyle = '#f7f8f9';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#9aa3ad';
    g.lineWidth = 10;
    g.strokeRect(14, 14, w - 28, h - 28);
    g.fillStyle = '#1b2f57';
    g.font = '900 96px "Arial Black", Arial, sans-serif';
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.fillText('ANITS', 70, 112);
    drawEmblem(g, 520, 108, 46, '#1b2f57');
    g.font = '700 28px Arial, sans-serif';
    g.fillText('ANIL NEERUKONDA INSTITUTE OF TECHNOLOGY & SCIENCES', 70, 200);
  });
}

function makeGateBarsTexture() {
  return canvasTexture(256, 64, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#5b2121';
    g.fillRect(0, 0, w, 6);
    g.fillRect(0, h - 6, w, 6);
    g.fillRect(0, h / 2 - 2, w, 4);
    for (let x = 4; x < w; x += 10) g.fillRect(x, 0, 3, h);
  });
}

// ---------------------------------------------------------------------------
// Scene
// ---------------------------------------------------------------------------
export function createCampusScene({ canvas, width, height, dpr, mobile }) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(dpr, mobile ? 1.25 : 1.75));
  renderer.setSize(width, height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const HORIZON = new THREE.Color('#e7dccb');
  scene.fog = new THREE.FogExp2(HORIZON.getHex(), 0.0012);
  scene.background = HORIZON;

  const camera = new THREE.PerspectiveCamera(width < height ? 62 : 46, width / height, 0.5, 7000);

  const disposables = [];
  const track = (obj) => {
    disposables.push(obj);
    return obj;
  };

  // --- Sky dome ------------------------------------------------------------
  const sunDir = new THREE.Vector3(0.55, 0.38, 0.62).normalize();
  const skyMat = track(
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uZenith: { value: new THREE.Color('#5f97d0') },
        uHorizon: { value: HORIZON.clone() },
        uSun: { value: new THREE.Color('#ffd9a6') },
        uSunDir: { value: sunDir },
      },
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uZenith;
        uniform vec3 uHorizon;
        uniform vec3 uSun;
        uniform vec3 uSunDir;
        varying vec3 vDir;
        void main() {
          float h = clamp(vDir.y, 0.0, 1.0);
          vec3 col = mix(uHorizon, uZenith, pow(h, 0.55));
          float s = max(dot(normalize(vDir), uSunDir), 0.0);
          col += uSun * (pow(s, 6.0) * 0.35 + pow(s, 120.0) * 1.2);
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    })
  );
  const sky = new THREE.Mesh(track(new THREE.SphereGeometry(3000, 32, 16)), skyMat);
  sky.renderOrder = -1;
  scene.add(sky);

  // --- Lights ----------------------------------------------------------------
  scene.add(new THREE.HemisphereLight('#cfe3ff', '#5d6b45', 1.05));
  const sun = new THREE.DirectionalLight('#ffe2bd', 2.6);
  sun.position.copy(sunDir).multiplyScalar(500);
  sun.castShadow = true;
  const sm = mobile ? 1024 : 2048;
  sun.shadow.mapSize.set(sm, sm);
  Object.assign(sun.shadow.camera, { left: -240, right: 240, top: 240, bottom: -240, near: 50, far: 1200 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.6;
  scene.add(sun);
  scene.add(sun.target);

  // --- Materials -----------------------------------------------------------
  const std = (params) => track(new THREE.MeshStandardMaterial({ roughness: 0.88, metalness: 0, ...params }));
  const roofTex = track(makeRoofTexture());
  const roofMat = std({ map: roofTex, color: '#ffffff' });
  const whiteMat = std({ color: '#eef1f4' });
  const blueMat = std({ color: BLUE, roughness: 0.6 });
  const redMat = std({ color: RED, roughness: 0.7 });

  const tiled = (tex, rx, ry = 1) => {
    const t = track(tex.clone());
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.needsUpdate = true;
    return t;
  };

  // Box with per-face materials: [px, nx, py, ny, pz, nz]
  const addBox = (w, h, d, x, y, z, mats, { cast = true, receive = true } = {}) => {
    const mesh = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), mats);
    mesh.position.set(x, y, z);
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    scene.add(mesh);
    return mesh;
  };

  // --- Ground --------------------------------------------------------------
  const grassTex = track(makeGrassTexture());
  const groundGeo = track(new THREE.PlaneGeometry(7000, 7000, 140, 140));
  groundGeo.rotateX(-Math.PI / 2);
  {
    const pos = groundGeo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const n = fbm(x * 0.004 + 10, z * 0.004 + 3);
      const field = fbm(x * 0.012, z * 0.012, 2);
      c.setRGB(0.62 + n * 0.35 + field * 0.1, 0.72 + n * 0.25, 0.48 + n * 0.12);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    groundGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  }
  const groundGrass = tiled(grassTex, 700, 700);
  const ground = new THREE.Mesh(groundGeo, std({ map: groundGrass, vertexColors: true }));
  ground.receiveShadow = true;
  scene.add(ground);

  // Manicured lawns (brighter) in front of the main block
  const lawnMat = std({ map: tiled(grassTex, 30, 24), color: '#bfe39a' });
  const addFlat = (w, d, x, z, mat, y = 0.05) => {
    const m = new THREE.Mesh(track(new THREE.PlaneGeometry(w, d)), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    m.receiveShadow = true;
    scene.add(m);
    return m;
  };
  addFlat(84, 120, -50, 90, lawnMat);
  addFlat(84, 120, 54, 90, lawnMat);

  // Roads
  const asphalt = track(makeAsphaltTexture());
  const roadMat = (rx, ry) => std({ map: tiled(asphalt, rx, ry), roughness: 0.95 });
  addFlat(1600, 11, 0, 178, roadMat(160, 1), 0.08); // main road outside the gate
  addFlat(8, 148, 2, 90, roadMat(1, 18), 0.09); // driveway gate -> portico
  addFlat(200, 7, 0, 25, roadMat(28, 1), 0.08); // road along the facade
  addFlat(7, 200, -100, -60, roadMat(1, 28), 0.08); // west campus road
  addFlat(7, 200, 100, -60, roadMat(1, 28), 0.08); // east campus road
  {
    // Centre line on the main road
    const lineMat = std({ color: '#e9e4d6', roughness: 0.7 });
    for (let x = -780; x < 780; x += 12) addFlat(5, 0.25, x, 178, lineMat, 0.1);
  }

  // --- Hills on the northern horizon (Eastern Ghats) --------------------------
  {
    const geo = track(new THREE.PlaneGeometry(6000, 1800, 220, 80));
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i);
      const z = pos.getZ(i); // -900..900 local
      const depth = (900 - z) / 1800; // 0 near edge -> 1 far edge
      const ridge = Math.pow(fbm(x * 0.0016 + 4, 1.7, 5), 1.4);
      const envelope = Math.min(1, depth * 2.2) * (0.6 + 0.4 * Math.sin(x * 0.0011 + 1.3));
      const y = Math.max(0, ridge * 330 * envelope + fbm(x * 0.01, z * 0.01, 3) * 18 - 25);
      pos.setY(i, y);
      const shade = 0.55 + fbm(x * 0.006, z * 0.006, 3) * 0.35;
      colors[i * 3] = 0.36 * shade;
      colors[i * 3 + 1] = 0.47 * shade;
      colors[i * 3 + 2] = 0.31 * shade;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    const hills = new THREE.Mesh(geo, std({ vertexColors: true, roughness: 1 }));
    hills.position.set(0, 0, -1250);
    scene.add(hills);
  }

  // --- Main academic block ---------------------------------------------------
  const WING_W = 75;
  const WING_H = 22;
  const WING_D = 18;
  const wingSegments = [
    ['w', 5],
    ['b', 12],
    ['w', 3],
    ['b', 12],
    ['w', 8],
    ['r', 2.5],
    ['w', 10],
    ['b', 12],
    ['w', 10.5],
  ];
  const wingFront = track(makeWingFrontTexture(wingSegments, WING_W, WING_H, 5));
  const wingFrontMirror = track(wingFront.clone());
  wingFrontMirror.wrapS = THREE.RepeatWrapping;
  wingFrontMirror.repeat.x = -1;
  wingFrontMirror.offset.x = 1;
  wingFrontMirror.needsUpdate = true;
  const genericFacade = track(makeGenericFacadeTexture(18, 4));
  const genericFacade22 = track(makeGenericFacadeTexture(WING_H, 5));

  const sideMat = (len, tex = genericFacade22) => std({ map: tiled(tex, Math.max(1, len / 30), 1) });

  // Left wing (x -90..-15) and right wing (x 15..90)
  addBox(WING_W, WING_H, WING_D, -52.5, WING_H / 2, 0, [
    whiteMat,
    sideMat(WING_D),
    roofMat,
    whiteMat,
    std({ map: wingFront }),
    sideMat(WING_W),
  ]);
  addBox(WING_W, WING_H, WING_D, 52.5, WING_H / 2, 0, [
    sideMat(WING_D),
    whiteMat,
    roofMat,
    whiteMat,
    std({ map: wingFrontMirror }),
    sideMat(WING_W),
  ]);

  // Central tower
  const TOWER_H = 27;
  const towerTex = track(makeTowerTexture(30, TOWER_H));
  addBox(30, TOWER_H, 24, 0, TOWER_H / 2, 3, [whiteMat, whiteMat, roofMat, whiteMat, std({ map: towerTex }), whiteMat]);
  // Parapets
  addBox(181, 1.1, 0.5, 0, WING_H + 0.55, 8.75, whiteMat);
  addBox(31, 1.1, 0.5, 0, TOWER_H + 0.55, 14.75, whiteMat);

  // Blue entrance canopy (portico) at the base of the tower
  addBox(13, 0.9, 8, 0, 6.2, 19, [blueMat, blueMat, blueMat, blueMat, blueMat, blueMat]);
  [-6, 6].forEach((x) => [22.6].forEach((z) => addBox(0.9, 5.8, 0.9, x, 2.9, z, blueMat)));
  addBox(13, 0.5, 0.5, 0, 6.9, 22.8, blueMat);

  // "ANITS" letters on the roof above the tower
  {
    const lettersTex = track(makeLettersTexture('ANITS'));
    const letterMat = std({ map: lettersTex, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.5 });
    const backMat = std({ map: lettersTex, transparent: true, alphaTest: 0.4, color: '#9fb0c8', side: THREE.DoubleSide });
    const geo = track(new THREE.PlaneGeometry(26, 6.5));
    const front = new THREE.Mesh(geo, letterMat);
    front.position.set(0, TOWER_H + 3.6, 12.4);
    front.castShadow = true;
    scene.add(front);
    for (let i = 1; i <= 3; i += 1) {
      const back = new THREE.Mesh(geo, backMat);
      back.position.set(0, TOWER_H + 3.6, 12.4 - i * 0.18);
      scene.add(back);
    }
    addBox(24, 0.5, 1.2, 0, TOWER_H + 0.35, 12.2, whiteMat);
  }

  // --- Rear wings: comb of rows joined by a spine -------------------------------
  const REAR_H = 18;
  const rearRows = [
    { x: 0, z: -43, w: 150 },
    { x: 0, z: -88, w: 150 },
    { x: 0, z: -133, w: 120 },
  ];
  rearRows.forEach((row) =>
    addBox(row.w, REAR_H, 14, row.x, REAR_H / 2, row.z, [
      sideMat(14, genericFacade),
      sideMat(14, genericFacade),
      roofMat,
      whiteMat,
      sideMat(row.w, genericFacade),
      sideMat(row.w, genericFacade),
    ])
  );
  addBox(16, REAR_H, 130, 0, REAR_H / 2, -74, [
    sideMat(130, genericFacade),
    sideMat(130, genericFacade),
    roofMat,
    whiteMat,
    whiteMat,
    whiteMat,
  ]);
  [-83, 83].forEach((x) =>
    addBox(14, REAR_H, 92, x, REAR_H / 2, -55, [
      sideMat(92, genericFacade),
      sideMat(92, genericFacade),
      roofMat,
      whiteMat,
      std({ map: tiled(genericFacade, 0.5, 1) }),
      whiteMat,
    ])
  );
  // Red end strips like the reference photos
  [-75.2, 75.2].forEach((x) => [-43, -88].forEach((z) => addBox(0.4, REAR_H - 1, 6, x, (REAR_H - 1) / 2, z, redMat)));

  // Solar panels on the rear roofs
  {
    const panels = [];
    const pushPanels = (x0, x1, z0, z1, y) => {
      for (let x = x0 + 2; x < x1 - 2; x += 3.2) {
        for (let z = z0 + 1.5; z < z1 - 1.5; z += 2.6) panels.push([x, y, z]);
      }
    };
    rearRows.forEach((row) => pushPanels(row.x - row.w / 2 + 3, row.x + row.w / 2 - 3, row.z - 6, row.z + 6, REAR_H + 0.6));
    [-83, 83].forEach((x) => pushPanels(x - 6, x + 6, -100, -10, REAR_H + 0.6));
    const geo = track(new THREE.BoxGeometry(2.8, 0.12, 1.7));
    const mat = std({ color: '#1c2a47', roughness: 0.35, metalness: 0.4 });
    const inst = new THREE.InstancedMesh(geo, mat, panels.length);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.26, 0, 0));
    panels.forEach(([x, y, z], i) => {
      m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, 1, 1));
      inst.setMatrixAt(i, m);
    });
    inst.castShadow = true;
    scene.add(inst);
  }

  // --- Surrounding older buildings ---------------------------------------------
  const salmonTex = track(makePlainFacadeTexture('#d28a69', 'rgba(70,45,35,0.55)', 32, 8));
  const beigeTex = track(makePlainFacadeTexture('#d8c8a6', 'rgba(70,65,55,0.5)', 26, 6));
  const creamTex = track(makePlainFacadeTexture('#e6dfd0', 'rgba(60,70,80,0.5)', 14, 3));
  const orangeRoof = std({ color: '#df8a3e' });
  const plainBox = (tex, w, h, d, x, z, roof = roofMat) =>
    addBox(w, h, d, x, h / 2, z, [
      std({ map: tiled(tex, d / 24, 1) }),
      std({ map: tiled(tex, d / 24, 1) }),
      roof,
      whiteMat,
      std({ map: tiled(tex, w / 24, 1) }),
      std({ map: tiled(tex, w / 24, 1) }),
    ]);
  plainBox(salmonTex, 42, 32, 40, -175, -20);
  plainBox(salmonTex, 36, 24, 30, -180, -90);
  plainBox(beigeTex, 60, 26, 44, 175, -55);
  plainBox(beigeTex, 46, 20, 36, 190, -140);
  plainBox(creamTex, 120, 14, 28, -10, -215, orangeRoof);
  plainBox(creamTex, 60, 12, 26, -130, -200, orangeRoof);
  plainBox(creamTex, 70, 12, 26, 120, -230, orangeRoof);
  plainBox(beigeTex, 50, 22, 30, -260, -300);
  plainBox(creamTex, 80, 16, 30, 240, -320);

  // --- Main gate ---------------------------------------------------------------
  const GATE_Z = 160;
  {
    const pillarTex = track(makeGatePillarTexture());
    // Central logo pillar block with the security cabin
    addBox(4.4, 9.2, 3.2, -6, 4.6, GATE_Z, [whiteMat, whiteMat, whiteMat, whiteMat, std({ map: pillarTex }), whiteMat]);
    // Portal beam spanning the gate
    addBox(36, 1.4, 2.4, 0, 7.6, GATE_Z, whiteMat);
    addBox(36, 0.4, 2.6, 0, 8.4, GATE_Z, whiteMat);
    // Red pillar (west) and blue pillars (east)
    addBox(1.9, 7.6, 1.9, -17, 3.8, GATE_Z, redMat);
    addBox(1.5, 7.4, 1.5, 11.5, 3.7, GATE_Z, blueMat);
    addBox(1.5, 7.4, 1.5, 14.5, 3.7, GATE_Z, blueMat);
    addBox(1.4, 7.6, 1.4, 17.4, 3.8, GATE_Z, whiteMat);
    // Maroon sliding gates (west closed, east slid open behind the blue pillars)
    const bars = track(makeGateBarsTexture());
    const gateMat = std({ map: bars, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, color: '#ffffff' });
    const gateGeo = track(new THREE.PlaneGeometry(9.5, 2.3));
    const g1 = new THREE.Mesh(gateGeo, gateMat);
    g1.position.set(-11.6, 1.2, GATE_Z + 0.4);
    g1.castShadow = true;
    scene.add(g1);
    const g2 = new THREE.Mesh(gateGeo, gateMat);
    g2.position.set(16, 1.2, GATE_Z - 1.4);
    g2.castShadow = true;
    scene.add(g2);
    // Signboard on the east side
    const signTex = track(makeSignboardTexture());
    addBox(15, 3.6, 0.7, 27, 2.6, GATE_Z + 2, [whiteMat, whiteMat, whiteMat, whiteMat, std({ map: signTex }), whiteMat]);
    addBox(16, 0.8, 1.2, 27, 0.4, GATE_Z + 2, std({ color: '#9aa1a8' }));
    // Compound wall with railing
    const wallMat = std({ color: '#e7e2d6' });
    const railMat = std({ map: tiled(bars, 40, 1), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide });
    [
      [-220, -18],
      [35, 240],
    ].forEach(([x0, x1]) => {
      const w = x1 - x0;
      addBox(w, 1.2, 0.5, (x0 + x1) / 2, 0.6, GATE_Z, wallMat);
      const rail = new THREE.Mesh(track(new THREE.PlaneGeometry(w, 1.1)), railMat);
      rail.position.set((x0 + x1) / 2, 1.75, GATE_Z);
      scene.add(rail);
    });
    // Flower beds just inside the gate
    const bedColors = ['#d9475f', '#f2c14e', '#e8738a', '#7cc35a', '#c63b4e'];
    const bedGeo = track(new THREE.SphereGeometry(0.6, 8, 6));
    const bedMat = std({ color: '#ffffff', roughness: 0.9 });
    const beds = new THREE.InstancedMesh(bedGeo, bedMat, 420);
    const m = new THREE.Matrix4();
    const c = new THREE.Color();
    for (let i = 0; i < 420; i += 1) {
      const side = i % 2 ? 1 : -1;
      const x = side > 0 ? rand(7, 22) : rand(-30, -9);
      const z = rand(GATE_Z - 26, GATE_Z - 3);
      const s = rand(0.5, 1.1);
      m.compose(new THREE.Vector3(x, s * 0.35, z), new THREE.Quaternion(), new THREE.Vector3(s, s * 0.6, s));
      beds.setMatrixAt(i, m);
      beds.setColorAt(i, c.set(bedColors[Math.floor(Math.random() * bedColors.length)]));
    }
    beds.receiveShadow = true;
    scene.add(beds);
  }

  // --- Trees -------------------------------------------------------------------
  const blocked = [
    [-95, 95, -15, 26], // main block + canopy
    [-92, 92, -145, -15], // rear complex footprint
    [-200, -150, -45, 5],
    [-200, -160, -110, -70],
    [140, 210, -80, -30],
    [160, 220, -160, -120],
    [-75, 55, -232, -198],
    [-165, -95, -215, -185],
    [80, 160, -245, -215],
    [-4, 10, 20, 172], // driveway
    [-30, 36, 140, 186], // gate zone and road
    [-800, 800, 171, 185], // main road
    [-104, -96, -160, 40],
    [96, 104, -160, 40],
  ];
  const courtyards = [
    [-72, -12, -34, -14],
    [12, 72, -34, -14],
    [-72, -12, -79, -52],
    [12, 72, -79, -52],
    [-58, -12, -124, -97],
    [12, 58, -124, -97],
  ];
  const isBlocked = (x, z) => blocked.some(([x0, x1, z0, z1]) => x > x0 && x < x1 && z > z0 && z < z1);
  const inCourtyard = (x, z) => courtyards.some(([x0, x1, z0, z1]) => x > x0 && x < x1 && z > z0 && z < z1);

  const treeSpots = [];
  courtyards.forEach(([x0, x1, z0, z1]) => {
    for (let i = 0; i < 22; i += 1) treeSpots.push([rand(x0 + 2, x1 - 2), rand(z0 + 2, z1 - 2), rand(3, 5)]);
  });
  // Front lawn edges and along the facade road, keeping the central view open
  for (let i = 0; i < 140; i += 1) {
    const side = Math.random() < 0.5 ? -1 : 1;
    const x = side * rand(34, 100);
    const z = rand(32, 152);
    if (!isBlocked(x, z)) treeSpots.push([x, z, rand(3.5, 6.5)]);
  }
  // A few big trees framing the drive, like the gate photo
  [
    [-14, 120, 7],
    [16, 128, 6.5],
    [-20, 60, 6],
    [24, 70, 6.5],
  ].forEach((t) => treeSpots.push(t));
  // Dense tree cover around the campus fading into the countryside
  let guard = 0;
  while (treeSpots.length < (mobile ? 900 : 1500) && guard < 20000) {
    guard += 1;
    const r = Math.pow(Math.random(), 0.7) * 700 + 60;
    const a = Math.random() * Math.PI * 2;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r * 0.9 - 40;
    if (isBlocked(x, z) || inCourtyard(x, z)) continue;
    if (Math.abs(x) < 120 && z > -20 && z < 160 && Math.random() < 0.7) continue;
    const clump = fbm(x * 0.01 + 7, z * 0.01 + 2, 3);
    if (clump < 0.42) continue;
    treeSpots.push([x, z, rand(3.5, 7.5)]);
  }

  {
    const crownGeo = track(new THREE.IcosahedronGeometry(1, 2));
    const p = crownGeo.attributes.position;
    for (let i = 0; i < p.count; i += 1) {
      const v = new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i));
      const n = 0.82 + fbm(v.x * 2.3 + 5, v.z * 2.3 + v.y * 1.7, 3) * 0.45;
      v.multiplyScalar(n);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    crownGeo.computeVertexNormals();
    const crownMat = std({ color: '#ffffff', roughness: 0.95 });
    const crowns = new THREE.InstancedMesh(crownGeo, crownMat, treeSpots.length * 2);
    const trunkGeo = track(new THREE.CylinderGeometry(0.18, 0.28, 1, 6));
    trunkGeo.translate(0, 0.5, 0);
    const trunks = new THREE.InstancedMesh(trunkGeo, std({ color: '#5b4632' }), treeSpots.length);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const c = new THREE.Color();
    const greens = ['#3f6b2c', '#4d7a32', '#355d26', '#5a8a3a', '#2f5422', '#46702e'];
    let k = 0;
    treeSpots.forEach(([x, z, s], i) => {
      const trunkH = s * 0.9;
      m.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(s * 0.25, trunkH, s * 0.25));
      trunks.setMatrixAt(i, m);
      const base = greens[Math.floor(Math.random() * greens.length)];
      for (let j = 0; j < 2; j += 1) {
        q.setFromEuler(new THREE.Euler(0, Math.random() * Math.PI * 2, 0));
        const cs = s * (j ? rand(0.55, 0.75) : 1);
        m.compose(
          new THREE.Vector3(x + (j ? rand(-0.4, 0.4) * s : 0), trunkH + cs * 0.55 + (j ? s * 0.35 : 0), z + (j ? rand(-0.4, 0.4) * s : 0)),
          q,
          new THREE.Vector3(cs, cs * rand(0.7, 0.9), cs)
        );
        crowns.setMatrixAt(k, m);
        crowns.setColorAt(k, c.set(base).offsetHSL(rand(-0.02, 0.02), 0, rand(-0.04, 0.05)));
        k += 1;
      }
    });
    q.identity();
    crowns.castShadow = true;
    crowns.receiveShadow = true;
    trunks.castShadow = true;
    scene.add(crowns);
    scene.add(trunks);
  }

  // Palms along the wall near the gate
  {
    const palmSpots = [
      [-40, GATE_Z - 6],
      [-62, GATE_Z - 9],
      [44, GATE_Z - 7],
      [60, GATE_Z - 5],
      [-28, GATE_Z - 18],
      [36, GATE_Z - 20],
    ];
    const trunkMat = std({ color: '#7d6a55' });
    const frondMat = std({ color: '#3f6f2a', side: THREE.DoubleSide, roughness: 0.9 });
    const frondGeo = track(new THREE.PlaneGeometry(1.1, 5.2, 1, 4));
    {
      const p = frondGeo.attributes.position;
      for (let i = 0; i < p.count; i += 1) {
        const y = p.getY(i) + 2.6;
        p.setZ(i, -0.06 * y * y);
        p.setX(i, p.getX(i) * (1 - y / 6.5));
      }
      frondGeo.translate(0, 2.6, 0);
      frondGeo.computeVertexNormals();
    }
    palmSpots.forEach(([x, z]) => {
      const h = rand(9, 12);
      const trunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.32, h, 7)), trunkMat);
      trunk.position.set(x, h / 2, z);
      trunk.rotation.z = rand(-0.06, 0.06);
      trunk.castShadow = true;
      scene.add(trunk);
      for (let f = 0; f < 9; f += 1) {
        const frond = new THREE.Mesh(frondGeo, frondMat);
        frond.position.set(x, h, z);
        frond.rotation.set(-1.05 + rand(-0.15, 0.2), (f / 9) * Math.PI * 2, 0, 'YXZ');
        frond.castShadow = true;
        scene.add(frond);
      }
    });
  }

  // --- Camera path ---------------------------------------------------------------
  // 0.00 high over the countryside south of campus, hills ahead
  // 0.25 descending toward the complex (solar roofs, courtyards)
  // 0.50 front aerial facing the facade and the ANITS letters
  // 0.75 craned down to street level outside the main gate
  // 1.00 pushed through the gate onto the drive
  const posCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(160, 430, 980),
      new THREE.Vector3(70, 175, 470),
      new THREE.Vector3(6, 50, 150),
      new THREE.Vector3(3, 4.8, 214),
      new THREE.Vector3(3, 3.3, 146),
    ],
    false,
    'centripetal'
  );
  const lookCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0, 0, -70),
      new THREE.Vector3(0, 8, -50),
      new THREE.Vector3(0, 21, 0),
      new THREE.Vector3(2, 8, 120),
      new THREE.Vector3(2, 10, 40),
    ],
    false,
    'centripetal'
  );

  const tmpPos = new THREE.Vector3();
  const tmpLook = new THREE.Vector3();
  let fogDensity = 0.0012;

  const render = (progress, haze, time) => {
    const u = Math.min(1, Math.max(0, progress));
    posCurve.getPoint(u, tmpPos);
    lookCurve.getPoint(u, tmpLook);
    // Gentle drone sway
    tmpPos.x += Math.sin(time * 0.7) * 0.6 * (1 - u * 0.7);
    tmpPos.y += Math.sin(time * 0.9 + 1.3) * 0.35 * (1 - u * 0.8);
    camera.position.copy(tmpPos);
    camera.lookAt(tmpLook);
    sky.position.copy(camera.position);
    fogDensity = 0.00042 + haze * 0.006;
    scene.fog.density = fogDensity;
    renderer.render(scene, camera);
    return camera.position.y;
  };

  const resize = (w, h) => {
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < h ? 62 : 46;
    camera.updateProjectionMatrix();
  };

  // Warm up shaders so the first visible frame does not stall
  render(0, 1, 0);

  const dispose = () => {
    scene.traverse((obj) => {
      if (obj.isInstancedMesh) obj.dispose();
    });
    disposables.forEach((d) => d.dispose?.());
    renderer.dispose();
    renderer.forceContextLoss?.();
  };

  return { render, resize, dispose };
}
