import { useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { useContent } from '../content/ContentContext';

/*
 * First-visit cinematic intro for Pragnotsav 2K27.
 *
 * Act 1 is a drop from above the clouds: the camera falls through the moonlit
 * cloud deck, breaks out over Visakhapatnam (city lights, coastline, Bay of
 * Bengal) and tracks north-east along NH16 to Sangivalasa. At dawn it dives into
 * real drone footage stills of ANITS: the aerial approach, a pan across the
 * front blocks, and a push-in on the main gate. Act 2 resolves into the Silver
 * Jubilee title card (2K27 watermark, crest, title, tagline, meta) before
 * lifting away to reveal the home page.
 */

const rand = (min, max) => min + Math.random() * (max - min);
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (e0, e1, v) => {
  const t = clamp01((v - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};
const mixRgb = (a, b, t) =>
  `rgb(${Math.round(mix(a[0], b[0], t))}, ${Math.round(mix(a[1], b[1], t))}, ${Math.round(mix(a[2], b[2], t))})`;

// Gaussian-ish random via averaged uniforms (cheap, good enough for cloud puffs).
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
// Standard normal (Box-Muller) for town light clusters.
const gaussN = () =>
  Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());

/*
 * Stylised top-down map of the Visakhapatnam coast. One world unit is ~10 km,
 * north is up, ANITS Sangivalasa sits at the origin and the Bay of Bengal lies
 * to the south-east.
 */
const M = 0.0001; // world units per metre
const ANITS_LAT = 17.9211;
const ANITS_LON = 83.4256;
const VIZAG = { x: -1.9, y: 2.3 };

const coastX = (y) =>
  0.4 - 0.8 * y + 0.1 * Math.sin(y * 2.3) + 0.3 * Math.exp(-((y - 3.15) ** 2) / 0.04);
const isLand = (x, y) => x < coastX(y) - 0.02;

const NH16 = [
  [-2.6, 3.1],
  [-2.0, 2.3],
  [-1.4, 1.6],
  [-0.95, 0.75],
  [-0.5, 0.2],
  [-0.14, 0.027],
  [0.14, 0.027],
  [0.45, -0.25],
  [0.8, -1.0],
  [1.1, -2.2],
];
const BEACH_ROAD = Array.from({ length: 40 }, (_, i) => {
  const y = 2.5 - i * 0.075;
  return [coastX(y) - 0.05, y];
});

// Half the campus width in metres, used to size the target reticle.
const CAMPUS_HALF_M = 260;

/* Pre-render one volumetric, moonlit cloud puff onto an offscreen canvas. */
function makeCloudSprite(size) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  const half = size / 2;
  const puffs = 30 + Math.floor(Math.random() * 16);

  for (let i = 0; i < puffs; i += 1) {
    const a = Math.random() * Math.PI * 2;
    const d = Math.pow(Math.random(), 0.65);
    const x = half + Math.cos(a) * d * size * 0.3;
    const y = half + Math.sin(a) * d * size * 0.18;
    const r = size * (0.06 + (1 - d) * 0.11 + Math.random() * 0.04);
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, 'rgba(232, 240, 252, 0.85)');
    grad.addColorStop(0.55, 'rgba(206, 218, 238, 0.5)');
    grad.addColorStop(1, 'rgba(206, 218, 238, 0)');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }

  // Volume: underside falls into shadow, top catches moonlight.
  g.globalCompositeOperation = 'source-atop';
  const shade = g.createLinearGradient(0, half - size * 0.22, 0, half + size * 0.24);
  shade.addColorStop(0, 'rgba(255, 255, 255, 0.18)');
  shade.addColorStop(0.45, 'rgba(120, 140, 175, 0.12)');
  shade.addColorStop(1, 'rgba(22, 32, 58, 0.62)');
  g.fillStyle = shade;
  g.fillRect(0, 0, size, size);

  const rim = g.createRadialGradient(size * 0.78, size * 0.22, 0, size * 0.78, size * 0.22, size * 0.6);
  rim.addColorStop(0, 'rgba(160, 225, 255, 0.28)');
  rim.addColorStop(1, 'rgba(160, 225, 255, 0)');
  g.fillStyle = rim;
  g.fillRect(0, 0, size, size);

  // Wispy edges: erode the silhouette with a few large, soft holes.
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 14; i += 1) {
    const x = Math.random() * size;
    const y = half + gauss() * size * 0.3;
    const r = size * rand(0.05, 0.11);
    const hole = g.createRadialGradient(x, y, 0, x, y, r);
    hole.addColorStop(0, 'rgba(0, 0, 0, 0.22)');
    hole.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = hole;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }

  return c;
}

/* Small additive glow used for every city light. */
function makeGlowSprite(rgb) {
  const size = 32;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  grad.addColorStop(0, `rgba(${rgb}, 1)`);
  grad.addColorStop(0.18, `rgba(${rgb}, 0.85)`);
  grad.addColorStop(0.45, `rgba(${rgb}, 0.22)`);
  grad.addColorStop(1, `rgba(${rgb}, 0)`);
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

/* City, town, village and highway lights for the Visakhapatnam region. */
function makeMapLights() {
  const lights = [];
  const push = (x, y, r, tone) => {
    if (!isLand(x, y) || Math.hypot(x, y) < 0.032) return;
    lights.push({ x, y, r, tone });
  };

  const towns = [
    [-2.3, 2.75, 900, 0.32], // Visakhapatnam city
    [-1.95, 2.45, 320, 0.18], // beach-side neighbourhoods
    [-2.6, 3.0, 220, 0.2], // port side
    [-1.15, 1.35, 260, 0.16], // Madhurawada
    [-0.95, 0.35, 110, 0.1], // Anandapuram
    [-0.3, -0.12, 130, 0.07], // Tagarapuvalasa
    [-0.02, 0.4, 90, 0.05], // Bheemunipatnam
    [-0.09, 0.07, 36, 0.025], // Sangivalasa village
    [-1.6, -0.8, 60, 0.12],
    [-0.9, -1.5, 50, 0.12],
  ];
  towns.forEach(([tx, ty, n, s]) => {
    for (let i = 0; i < n; i += 1) {
      push(tx + gaussN() * s, ty + gaussN() * s, rand(0.5, 1.4), Math.random());
    }
  });

  for (let i = 0; i < 420; i += 1) {
    push(rand(-4.5, 1.5), rand(-3.5, 4.5), rand(0.35, 0.8), 0.3);
  }

  // Street lights along NH16 and the beach road.
  [NH16, BEACH_ROAD].forEach((path) => {
    for (let k = 0; k < path.length - 1; k += 1) {
      const [x1, y1] = path[k];
      const [x2, y2] = path[k + 1];
      const steps = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 0.018);
      for (let s = 0; s < steps; s += 1) {
        const t = s / steps;
        push(mix(x1, x2, t) + gaussN() * 0.002, mix(y1, y2, t) + gaussN() * 0.002, 0.55, 0.4);
      }
    }
  });

  return lights;
}

export default function IntroCurtain({ onDone }) {
  const { content } = useContent();
  const { meta, departments } = content;
  const eventCount = departments.reduce(
    (sum, dept) => sum + dept.events.length,
    0
  );

  const rootRef = useRef(null);
  const trailRef = useRef(null);
  const slabRef = useRef(null);

  // Act 1: Cloud descent and map flight elements
  const spaceLayerRef = useRef(null);
  const canvasRef = useRef(null);
  const spaceCoordRef = useRef(null);
  const spaceTargetRef = useRef(null);
  const coordLabelRef = useRef(null);
  const altLabelRef = useRef(null);
  const statusRef = useRef(null);
  const droneWrapRef = useRef(null);
  const dronePhotoRef = useRef(null);
  const aerialPhotoRef = useRef(null);
  const gatePhotoRef = useRef(null);
  const gradeRef = useRef(null);
  const grainRef = useRef(null);
  const bloomRef = useRef(null);

  // Act 2: Silver Jubilee brand card elements
  const innerRef = useRef(null);
  const topBarRef = useRef(null);
  const bottomBarRef = useRef(null);
  const crestRef = useRef(null);
  const kickerRef = useRef(null);
  const titleRef = useRef(null);
  const ruleRef = useRef(null);
  const taglineRef = useRef(null);
  const metaRef = useRef(null);
  const watermarkRef = useRef(null);
  const skipRef = useRef(null);

  const timelineRef = useRef(null);
  const rafRef = useRef(0);
  const doneRef = useRef(false);

  // Layout effect so the hidden start states apply before the first paint.
  useLayoutEffect(() => {
    const root = rootRef.current;
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const finish = () => {
      if (doneRef.current) return;
      doneRef.current = true;
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
      root?.classList.remove('is-active');
      onDone?.();
    };

    if (reduced || !root) {
      finish();
      return () => {};
    }

    // Initial state: Act 1 cloud drop on top, Act 2 brand card hidden until we land
    gsap.set([trailRef.current, slabRef.current], { yPercent: 0 });
    gsap.set(spaceLayerRef.current, { opacity: 1 });
    gsap.set([spaceCoordRef.current, spaceTargetRef.current], { opacity: 0, y: 12 });

    gsap.set([topBarRef.current, bottomBarRef.current], { opacity: 0, y: 10 });
    gsap.set(watermarkRef.current, { scale: 1.48, opacity: 0 });
    gsap.set(crestRef.current, { scale: 0.52, opacity: 0 });
    gsap.set([kickerRef.current, titleRef.current, taglineRef.current, metaRef.current], {
      y: 36,
      opacity: 0,
    });
    gsap.set(ruleRef.current, { scaleX: 0, transformOrigin: 'center center' });
    gsap.set(skipRef.current, { opacity: 0 });

    // Campus photo stack: hidden until the dawn handoff from the map
    gsap.set(droneWrapRef.current, {
      scale: 0.55,
      opacity: 0,
      transformOrigin: '50% 50%',
      '--reveal': 0,
    });
    gsap.set(dronePhotoRef.current, { scale: 1, filter: 'blur(8px)', transformOrigin: '50% 82%' });
    gsap.set(aerialPhotoRef.current, { opacity: 0, scale: 1.06, xPercent: 3, transformOrigin: '50% 45%' });
    gsap.set(gatePhotoRef.current, { opacity: 0, scale: 1.04, transformOrigin: '46% 68%' });
    gsap.set([gradeRef.current, grainRef.current, bloomRef.current], { opacity: 0 });

    // Film grain texture for the photo sequence
    if (grainRef.current) {
      const noise = document.createElement('canvas');
      noise.width = 160;
      noise.height = 160;
      const nctx = noise.getContext('2d');
      if (nctx) {
        const img = nctx.createImageData(160, 160);
        for (let i = 0; i < img.data.length; i += 4) {
          const v = Math.random() * 255;
          img.data[i] = v;
          img.data[i + 1] = v;
          img.data[i + 2] = v;
          img.data[i + 3] = 255;
        }
        nctx.putImageData(img, 0, 0);
        grainRef.current.style.backgroundImage = `url(${noise.toDataURL()})`;
      }
    }

    // Camera state driven by the GSAP timeline, read every frame by the canvas.
    const sim = {
      speed: 0.22, // forward (downward) velocity through the cloud volume
      density: 1, // chance a passed cloud respawns ahead; 0 = cloud base cleared
      cloudAlpha: 1,
      fog: 0, // whiteout while inside the densest layer
      shake: 0, // turbulence
      skyMix: 0, // 0 = moonlit above the deck, 1 = dark below the cloud base
      groundAlpha: 0,
      camX: VIZAG.x, // map camera focus (world units)
      camY: VIZAG.y,
      logZoom: -2.2, // map zoom, log of (pixels per world unit / min viewport side)
      reticle: 0,
      lock: 0,
      altitude: 12400,
      canvasOff: false, // photos fully cover the canvas; skip drawing
    };

    const canvas = canvasRef.current;
    const ctx = canvas ? canvas.getContext('2d') : null;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resizeCanvas = () => {
      if (!canvas) return;
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const fontFamily = window.getComputedStyle(document.body).fontFamily || 'sans-serif';
    const spriteSize = width < 700 ? 320 : 448;
    const cloudSprites = ctx ? Array.from({ length: 6 }, () => makeCloudSprite(spriteSize)) : [];
    const glowSprites = ctx
      ? [makeGlowSprite('255, 196, 120'), makeGlowSprite('255, 236, 190'), makeGlowSprite('150, 225, 255')]
      : [];
    const mapLights = makeMapLights();

    const spawnCloud = (cloud, far) => {
      const a = Math.random() * Math.PI * 2;
      const d = Math.pow(Math.random(), 0.8) * 1.5;
      cloud.x = Math.cos(a) * d;
      cloud.y = Math.sin(a) * d * 0.85;
      cloud.z = far ? rand(2.7, 3.3) : rand(0.45, 3.2);
      cloud.size = rand(0.75, 1.6);
      cloud.rot = rand(-0.5, 0.5);
      cloud.spin = rand(-0.05, 0.05);
      cloud.sprite = Math.floor(Math.random() * 6);
      cloud.alpha = rand(0.55, 0.95);
      cloud.dead = false;
      return cloud;
    };
    const clouds = Array.from({ length: 64 }, () => spawnCloud({}, false));

    // Rain/air streaks that sell the falling speed.
    const streaks = Array.from({ length: 110 }, () => ({
      x: rand(-1.4, 1.4),
      y: rand(-1.4, 1.4),
      z: rand(0.1, 1.3),
    }));

    const SKY_TOP_CENTER = [30, 48, 78];
    const SKY_TOP_EDGE = [6, 11, 26];
    const SKY_LOW_CENTER = [10, 16, 30];
    const SKY_LOW_EDGE = [3, 5, 11];

    const drawLabel = (text, x, y, alpha, size, color, spacing = 0.18) => {
      if (alpha < 0.02) return;
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = alpha;
      ctx.font = `600 ${size}px ${fontFamily}`;
      if ('letterSpacing' in ctx) ctx.letterSpacing = `${(size * spacing).toFixed(1)}px`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
      ctx.shadowBlur = 8;
      ctx.fillStyle = color;
      ctx.fillText(text, x, y);
      ctx.restore();
    };

    const tracePolyline = (points, toX, toY) => {
      ctx.beginPath();
      points.forEach(([x, y], i) => {
        if (i === 0) ctx.moveTo(toX(x), toY(y));
        else ctx.lineTo(toX(x), toY(y));
      });
    };

    let lastTime = performance.now();
    let clock = 0;
    let lastCoord = '';
    let lastAlt = '';

    const render = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      clock += dt;

      if (ctx && !sim.canvasOff) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;

        const shakeX = sim.shake * (Math.sin(clock * 37) * 3 + Math.sin(clock * 23.7) * 2);
        const shakeY = sim.shake * (Math.cos(clock * 31) * 3 + Math.sin(clock * 19.3) * 2);
        const cx = width * 0.5 + shakeX;
        const cy = height * 0.5 + shakeY;
        const fov = Math.max(width, height) * 0.62;
        const minDim = Math.min(width, height);

        // Sky / atmosphere looking straight down.
        const sky = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.hypot(width, height) * 0.6);
        sky.addColorStop(0, mixRgb(SKY_TOP_CENTER, SKY_LOW_CENTER, sim.skyMix));
        sky.addColorStop(1, mixRgb(SKY_TOP_EDGE, SKY_LOW_EDGE, sim.skyMix));
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, width, height);

        // Moonlight washing across the cloud deck from the upper right.
        const moonA = (1 - sim.skyMix) * 0.32;
        if (moonA > 0.01) {
          const mx = width * 0.86;
          const my = height * 0.1;
          const moon = ctx.createRadialGradient(mx, my, 0, mx, my, Math.max(width, height) * 0.7);
          moon.addColorStop(0, `rgba(170, 220, 255, ${moonA.toFixed(3)})`);
          moon.addColorStop(1, 'rgba(170, 220, 255, 0)');
          ctx.fillStyle = moon;
          ctx.fillRect(0, 0, width, height);
        }

        // Top-down map: Visakhapatnam coast, roads, lights, ANITS campus.
        if (sim.groundAlpha > 0.01) {
          const ga = sim.groundAlpha;
          const lz = sim.logZoom;
          const zoom = minDim * Math.exp(lz);
          const toX = (x) => cx + (x - sim.camX) * zoom;
          const toY = (y) => cy + (y - sim.camY) * zoom;

          // Bay of Bengal
          const yTop = sim.camY - (cy + 60) / zoom;
          const yBot = sim.camY + (height - cy + 60) / zoom;
          const step = (yBot - yTop) / 140;
          ctx.globalAlpha = ga;
          ctx.beginPath();
          for (let i = 0; i <= 140; i += 1) {
            const y = yTop + step * i;
            if (i === 0) ctx.moveTo(toX(coastX(y)), toY(y));
            else ctx.lineTo(toX(coastX(y)), toY(y));
          }
          ctx.lineTo(width + 4000, toY(yBot));
          ctx.lineTo(width + 4000, toY(yTop));
          ctx.closePath();
          ctx.fillStyle = 'rgba(7, 22, 44, 0.95)';
          ctx.fill();

          ctx.beginPath();
          for (let i = 0; i <= 140; i += 1) {
            const y = yTop + step * i;
            if (i === 0) ctx.moveTo(toX(coastX(y)), toY(y));
            else ctx.lineTo(toX(coastX(y)), toY(y));
          }
          ctx.strokeStyle = 'rgba(140, 210, 255, 0.3)';
          ctx.lineWidth = 1.2;
          ctx.stroke();

          // Highways
          ctx.lineJoin = 'round';
          ctx.strokeStyle = 'rgba(255, 190, 120, 0.2)';
          ctx.lineWidth = Math.max(1, 0.002 * zoom);
          tracePolyline(NH16, toX, toY);
          ctx.stroke();
          ctx.lineWidth = Math.max(1, 0.0012 * zoom);
          tracePolyline(BEACH_ROAD, toX, toY);
          ctx.stroke();

          // City, town and street lights
          ctx.globalCompositeOperation = 'lighter';
          const lightDim = ga * (0.55 + 0.45 * smooth(-1.6, 0, lz));
          for (let i = 0; i < mapLights.length; i += 1) {
            const l = mapLights[i];
            const sx = toX(l.x);
            const sy = toY(l.y);
            if (sx < -20 || sx > width + 20 || sy < -20 || sy > height + 20) continue;
            const sprite = l.tone < 0.62 ? glowSprites[0] : l.tone < 0.94 ? glowSprites[1] : glowSprites[2];
            const s = l.r * 7;
            ctx.globalAlpha = lightDim * (0.6 + 0.4 * Math.sin(clock * 3 + i));
            ctx.drawImage(sprite, sx - s / 2, sy - s / 2, s, s);
          }
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = 1;

          // Map labels, each tied to the zoom range where it makes sense
          const wideA = ga * (1 - smooth(-0.7, 0.1, lz));
          drawLabel('BAY OF BENGAL', toX(-0.6), toY(2.6), wideA * 0.7, 11, 'rgb(140, 200, 255)', 0.35);
          drawLabel('NH 16', toX(-0.82), toY(0.62), ga * (1 - smooth(-0.2, 0.5, lz)) * 0.8, 10, 'rgb(255, 205, 150)');
          if (wideA > 0.02) {
            ctx.globalAlpha = wideA;
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(toX(VIZAG.x), toY(VIZAG.y), 5, 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
          drawLabel('VISAKHAPATNAM', toX(VIZAG.x), toY(VIZAG.y) - 20, wideA, 14, '#eef2f9', 0.28);
          drawLabel(
            'SANGIVALASA',
            toX(0),
            toY(0) - 34,
            ga * smooth(-1.4, -0.5, lz) * (1 - smooth(0.9, 1.5, lz)),
            12,
            '#bfefff',
            0.28
          );

          // Pulsing beacon on ANITS until the campus itself takes over
          const beaconA = ga * (1 - smooth(1.0, 1.7, lz));
          if (beaconA > 0.01) {
            const bx = toX(0);
            const by = toY(0);
            const pulse = (clock * 0.9) % 1;
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = beaconA;
            ctx.drawImage(glowSprites[2], bx - 14, by - 14, 28, 28);
            ctx.globalCompositeOperation = 'source-over';
            ctx.strokeStyle = `rgba(34, 211, 238, ${(0.7 * (1 - pulse) * beaconA).toFixed(3)})`;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(bx, by, 8 + pulse * 40, 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = 1;
          }

          // Target reticle that tracks ANITS and locks onto the campus
          if (sim.reticle > 0.01) {
            const tx = toX(0);
            const ty = toY(0);
            const campusHalf = CAMPUS_HALF_M * M * zoom;
            const half =
              Math.min(Math.max(campusHalf * 1.15, 30), minDim * 0.44) * (1 + (1 - sim.lock) * 0.18);
            const len = half * 0.3;
            const rgb = sim.lock > 0.5 ? '34, 211, 238' : '230, 240, 255';
            ctx.strokeStyle = `rgba(${rgb}, ${(0.9 * sim.reticle * ga).toFixed(3)})`;
            ctx.lineWidth = sim.lock > 0.5 ? 2 : 1.4;
            if (sim.lock > 0.5) {
              ctx.shadowColor = 'rgba(34, 211, 238, 0.9)';
              ctx.shadowBlur = 10;
            }
            ctx.beginPath();
            [
              [-1, -1],
              [1, -1],
              [1, 1],
              [-1, 1],
            ].forEach(([sx, sy]) => {
              const x = tx + sx * half;
              const y = ty + sy * half;
              ctx.moveTo(x - sx * len, y);
              ctx.lineTo(x, y);
              ctx.lineTo(x, y - sy * len);
            });
            ctx.stroke();
            ctx.shadowBlur = 0;
          }
        }

        // Clouds rushing up past the camera, far to near.
        if (sim.cloudAlpha > 0.01 && cloudSprites.length) {
          for (let i = 0; i < clouds.length; i += 1) {
            const c = clouds[i];
            if (c.dead) continue;
            c.z -= sim.speed * dt;
            c.rot += c.spin * dt;
            if (c.z <= 0.08) {
              if (Math.random() < sim.density) spawnCloud(c, true);
              else c.dead = true;
            }
          }
          clouds.sort((a, b) => b.z - a.z);

          for (let i = 0; i < clouds.length; i += 1) {
            const c = clouds[i];
            if (c.dead) continue;
            const s = (c.size / c.z) * fov;
            if (s > width * 7) continue;
            const farFade = clamp01((3.3 - c.z) / 0.8);
            const nearFade = clamp01((c.z - 0.1) / 0.45);
            const a = c.alpha * farFade * nearFade * sim.cloudAlpha;
            if (a < 0.01) continue;
            const sx = cx + (c.x / c.z) * fov;
            const sy = cy + (c.y / c.z) * fov;
            if (sx + s < 0 || sx - s > width || sy + s < 0 || sy - s > height) continue;
            ctx.globalAlpha = a;
            ctx.save();
            ctx.translate(sx, sy);
            ctx.rotate(c.rot);
            ctx.drawImage(cloudSprites[c.sprite], -s / 2, -s / 2, s, s);
            ctx.restore();
          }
          ctx.globalAlpha = 1;
        }

        // Haze whiteout while inside the densest layer.
        if (sim.fog > 0.01) {
          ctx.fillStyle = `rgba(150, 170, 200, ${sim.fog.toFixed(3)})`;
          ctx.fillRect(0, 0, width, height);
        }

        // Air / drizzle streaks, stronger the faster we fall.
        const streakA = clamp01((sim.speed - 0.35) / 1.1) * 0.3;
        if (streakA > 0.01) {
          ctx.strokeStyle = 'rgb(220, 235, 255)';
          ctx.lineWidth = 1;
          for (let i = 0; i < streaks.length; i += 1) {
            const p = streaks[i];
            p.z -= sim.speed * 1.4 * dt;
            if (p.z <= 0.05) {
              p.x = rand(-1.4, 1.4);
              p.y = rand(-1.4, 1.4);
              p.z = rand(1, 1.4);
            }
            const sx = cx + (p.x / p.z) * fov;
            const sy = cy + (p.y / p.z) * fov;
            const tz = p.z + sim.speed * 0.08;
            const px = cx + (p.x / tz) * fov;
            const py = cy + (p.y / tz) * fov;
            ctx.globalAlpha = streakA * clamp01(1.3 - p.z);
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(sx, sy);
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
        }

        // Lens vignette.
        const vig = ctx.createRadialGradient(width / 2, height / 2, minDim * 0.3, width / 2, height / 2, Math.hypot(width, height) * 0.62);
        vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
        vig.addColorStop(1, 'rgba(0, 0, 0, 0.6)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, width, height);
      }

      const lat = ANITS_LAT - sim.camY * 0.0899;
      const lon = ANITS_LON + sim.camX * 0.0945;
      const coordText = `DESCENT · ${lat.toFixed(4)}° N, ${lon.toFixed(4)}° E`;
      if (coordLabelRef.current && coordText !== lastCoord) {
        coordLabelRef.current.textContent = coordText;
        lastCoord = coordText;
      }
      const alt = Math.max(0, Math.round(sim.altitude / 50) * 50);
      const altText = sim.lock > 0.5 ? 'ANITS · MAIN GATE' : `ALT ${alt.toLocaleString('en-US')} M`;
      if (altLabelRef.current && altText !== lastAlt) {
        altLabelRef.current.textContent = altText;
        lastAlt = altText;
      }

      rafRef.current = requestAnimationFrame(render);
    };

    rafRef.current = requestAnimationFrame(render);

    const setStatus = (text) => {
      if (statusRef.current) statusRef.current.textContent = text;
    };

    const brandContent = [
      crestRef.current,
      kickerRef.current,
      titleRef.current,
      ruleRef.current,
      taglineRef.current,
      metaRef.current,
    ];

    const tl = gsap.timeline({
      defaults: { ease: 'power3.out' },
      onComplete: finish,
    });
    timelineRef.current = tl;

    // ------------------------------------------------------------------
    // ACT 1a (0.00s -> 3.40s): Drop through the cloud deck over Vizag
    // ------------------------------------------------------------------
    tl.to(skipRef.current, { opacity: 1, duration: 0.35 }, 0.25)
      .to(
        [spaceCoordRef.current, spaceTargetRef.current],
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.08 },
        0.1
      )
      .call(setStatus, ['Above the clouds · Andhra coast'], 0)
      .call(setStatus, ['Descending through cloud layer'], 1.1)
      .call(setStatus, ['Visakhapatnam below · City of Destiny'], 2.35)
      .to(sim, { altitude: 2600, duration: 2.25, ease: 'power1.in' }, 0.15)
      .to(sim, { altitude: 900, duration: 2.2, ease: 'power1.inOut' }, 2.4)
      .to(sim, { altitude: 120, duration: 1.7, ease: 'power2.out' }, 4.6)
      .to(sim, { altitude: 20, duration: 1.9, ease: 'power1.inOut' }, 6.3)
      // Drift over the moonlit cloud deck before the plunge
      .to(sim, { speed: 0.5, duration: 1.0, ease: 'sine.inOut' }, 0)
      // Gravity takes over: accelerate into the deck with growing turbulence
      .to(sim, { speed: 1.6, duration: 1.2, ease: 'power2.in' }, 1.0)
      .to(sim, { shake: 1, duration: 0.7, ease: 'power1.in' }, 1.3)
      // City lights start glinting through gaps in the clouds
      .to(sim, { groundAlpha: 0.35, duration: 0.7, ease: 'none' }, 1.5)
      .to(sim, { logZoom: -1.5, duration: 1.9, ease: 'power1.out' }, 1.5)
      // Swallowed by the densest layer, then the deck stops refilling
      .to(sim, { fog: 0.5, duration: 0.5, ease: 'power2.in' }, 1.7)
      .to(sim, { density: 0, duration: 0.4, ease: 'none' }, 1.8)
      // Break out below the cloud base: haze clears over Visakhapatnam
      .to(sim, { fog: 0, duration: 0.7, ease: 'power2.out' }, 2.3)
      .to(sim, { skyMix: 1, groundAlpha: 1, duration: 0.85, ease: 'power2.out' }, 2.25)
      .to(sim, { cloudAlpha: 0, duration: 0.8, ease: 'power1.in' }, 2.7)
      .to(sim, { speed: 0.35, shake: 0, duration: 0.8, ease: 'power2.out' }, 2.5)

      // ------------------------------------------------------------------
      // ACT 1b (3.40s -> 4.90s): Track NE along NH16 to Sangivalasa
      // ------------------------------------------------------------------
      .call(setStatus, ['Tracking north-east · Sangivalasa'], 3.4)
      .to(sim, { reticle: 1, duration: 0.5, ease: 'power2.out' }, 3.3)
      .to(sim, { camX: 0, camY: 0, duration: 1.3, ease: 'power2.inOut' }, 3.4)
      .to(sim, { logZoom: 0.6, duration: 1.3, ease: 'power2.inOut' }, 3.4)
      .to(sim, { logZoom: 1.9, duration: 0.8, ease: 'power2.in' }, 4.6)

      // ------------------------------------------------------------------
      // ACT 1c (4.55s -> 9.20s): Dawn handoff into real ANITS drone footage
      // ------------------------------------------------------------------
      .call(setStatus, ['Descending over ANITS campus'], 4.7)
      .to(bloomRef.current, { opacity: 0.7, duration: 0.4, ease: 'power2.in' }, 4.45)
      .to(bloomRef.current, { opacity: 0, duration: 0.8, ease: 'power2.out' }, 4.85)
      // Footage opens from the target point with a soft circular reveal
      .to(droneWrapRef.current, { opacity: 1, duration: 0.35, ease: 'power1.out' }, 4.55)
      .to(droneWrapRef.current, { '--reveal': 150, duration: 0.9, ease: 'power2.inOut' }, 4.55)
      .to(droneWrapRef.current, { scale: 1, duration: 0.9, ease: 'power3.inOut' }, 4.55)
      .set(droneWrapRef.current, { className: 'intro-curtain__photo-wrap is-open' }, 5.5)
      .to(dronePhotoRef.current, { filter: 'blur(0px)', duration: 0.75, ease: 'power2.out' }, 4.6)
      .to([gradeRef.current, grainRef.current], { opacity: 1, duration: 0.5 }, 4.8)
      .to(sim, { groundAlpha: 0, reticle: 0, duration: 0.4, ease: 'none' }, 4.95)
      .set(sim, { canvasOff: true }, 5.5)
      // Drone pushes forward toward the ANITS block
      .to(dronePhotoRef.current, { scale: 1.3, yPercent: -2, duration: 1.6, ease: 'sine.inOut' }, 5.1)

      // Pan across the front aerial with the ANITS letters
      .call(setStatus, ['ANITS · Est. 2001 · Silver Jubilee'], 6.2)
      .to(aerialPhotoRef.current, { opacity: 1, duration: 0.55, ease: 'power2.inOut' }, 6.15)
      .to(aerialPhotoRef.current, { scale: 1.2, xPercent: -3, duration: 2.2, ease: 'sine.inOut' }, 6.15)

      // Ground level: push in on the main gate
      .call(setStatus, ['Main gate · Welcome to Pragnotsav 2K27'], 7.9)
      .to(gatePhotoRef.current, { opacity: 1, duration: 0.5, ease: 'power2.inOut' }, 7.85)
      .to(gatePhotoRef.current, { scale: 1.22, yPercent: -9, duration: 1.6, ease: 'power1.in' }, 7.85)
      .to(sim, { lock: 1, duration: 0.2 }, 8.1)
      .to(
        [spaceCoordRef.current, spaceTargetRef.current],
        { opacity: 0, y: -8, duration: 0.35, ease: 'power2.in' },
        8.95
      )
      .to(spaceLayerRef.current, { opacity: 0, duration: 0.6, ease: 'power2.inOut' }, 9.1)

      // ------------------------------------------------------------------
      // ACT 2 (9.20s -> 12.40s): Silver Jubilee reveal & lift
      // ------------------------------------------------------------------
      .to(watermarkRef.current, { scale: 1, opacity: 1, duration: 1.0, ease: 'power3.out' }, 9.2)
      .to([topBarRef.current, bottomBarRef.current], { opacity: 1, y: 0, duration: 0.48, stagger: 0.06 }, 9.28)
      .to(crestRef.current, { scale: 1, opacity: 1, duration: 0.62, ease: 'back.out(1.6)' }, 9.3)
      .to(kickerRef.current, { y: 0, opacity: 1, duration: 0.44 }, 9.46)
      .to(titleRef.current, { y: 0, opacity: 1, duration: 0.68 }, 9.56)
      .to(ruleRef.current, { scaleX: 1, duration: 0.52, ease: 'power3.inOut' }, 9.8)
      .to(taglineRef.current, { y: 0, opacity: 1, duration: 0.48 }, 9.9)
      .to(metaRef.current, { y: 0, opacity: 1, duration: 0.44 }, 10.02)

      // Hold on the Pragnotsav 2K27 Silver Jubilee curtain, then lift away
      .to(
        brandContent,
        { y: -34, opacity: 0, duration: 0.42, stagger: 0.04, ease: 'power2.in' },
        11.4
      )
      .to([topBarRef.current, bottomBarRef.current], { opacity: 0, duration: 0.35 }, 11.4)
      .to(watermarkRef.current, { opacity: 0, scale: 1.05, duration: 0.44, ease: 'power2.in' }, 11.4)
      .to(skipRef.current, { opacity: 0, duration: 0.28 }, 11.4)
      .to(slabRef.current, { yPercent: -104, duration: 0.86, ease: 'power4.inOut' }, 11.6)
      .to(trailRef.current, { yPercent: -104, duration: 0.86, ease: 'power4.inOut' }, 11.49);

    // Stop the render loop once Act 1 has faded out.
    tl.call(() => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    }, null, 9.8);

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        handleSkip();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('keydown', onKeyDown);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
      tl.kill();
    };
  }, [onDone]);

  const handleSkip = () => {
    if (doneRef.current) return;
    timelineRef.current?.kill();
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    const root = rootRef.current;
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (!reduced && root) {
      gsap.to([spaceLayerRef.current, innerRef.current, skipRef.current], {
        opacity: 0,
        duration: 0.24,
        onComplete: () => {
          doneRef.current = true;
          root.classList.remove('is-active');
          onDone?.();
        },
      });
      return;
    }
    doneRef.current = true;
    root?.classList.remove('is-active');
    onDone?.();
  };

  if (typeof document === 'undefined') return null;

  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  return createPortal(
    <div
      className={`intro-curtain${reducedMotion ? '' : ' is-active'}`}
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Pragnotsav 2K27 cinematic intro"
    >
      <div className="intro-curtain__trail" ref={trailRef} />
      <div className="intro-curtain__slab" ref={slabRef}>
        {/* Act 1: Cloud drop, flight over Visakhapatnam, ANITS drone fly-in */}
        <div className="intro-curtain__space" ref={spaceLayerRef} aria-hidden="true">
          <canvas className="intro-curtain__cosmos" ref={canvasRef} />

          <div className="intro-curtain__photos">
            <div className="intro-curtain__photo-wrap" ref={droneWrapRef}>
              <img
                className="intro-curtain__photo intro-curtain__photo--drone"
                ref={dronePhotoRef}
                src="/assets/intro/anits-drone.webp"
                alt=""
                decoding="async"
              />
            </div>
            <img
              className="intro-curtain__photo intro-curtain__photo--aerial"
              ref={aerialPhotoRef}
              src="/assets/intro/anits-aerial.webp"
              alt=""
              decoding="async"
            />
            <img
              className="intro-curtain__photo intro-curtain__photo--gate"
              ref={gatePhotoRef}
              src="/assets/intro/anits-gate.webp"
              alt=""
              decoding="async"
            />
            <div className="intro-curtain__grade" ref={gradeRef} />
            <div className="intro-curtain__grain" ref={grainRef} />
            <div className="intro-curtain__bloom" ref={bloomRef} />
          </div>

          <div className="intro-curtain__space-hud">
            <div className="intro-curtain__space-coord" ref={spaceCoordRef}>
              <span ref={coordLabelRef}>DESCENT · 17.7143° N, 83.2461° E</span>
              <span ref={altLabelRef}>ALT 12,400 M</span>
            </div>

            <div className="intro-curtain__space-target" ref={spaceTargetRef}>
              <span className="intro-curtain__space-kicker" ref={statusRef}>
                Above the clouds · Andhra coast
              </span>
              <strong>ANITS SANGIVALASA · SILVER JUBILEE</strong>
            </div>
          </div>
        </div>

        {/* Act 2: Signature Pragnotsav 2K27 Silver Jubilee curtain */}
        <div className="intro-curtain__inner" ref={innerRef}>
          <div className="intro-curtain__watermark" ref={watermarkRef} aria-hidden="true">
            2K27
          </div>

          <div className="intro-curtain__bar intro-curtain__bar--top" ref={topBarRef}>
            <span className="intro-curtain__brand">{meta.organizer}</span>
            <span>{meta.edition}</span>
          </div>

          <div className="intro-curtain__center">
            <img
              className="intro-curtain__crest"
              src="/assets/pragnotsav-deepa.png"
              alt=""
              ref={crestRef}
            />
            <span className="intro-curtain__kicker" ref={kickerRef}>
              Presents
            </span>
            <h2 className="intro-curtain__title" ref={titleRef}>
              {meta.name}
            </h2>
            <span className="intro-curtain__rule" ref={ruleRef} />
            <p className="intro-curtain__tagline" ref={taglineRef}>
              {meta.tagline} ({meta.motto})
            </p>
            <p className="intro-curtain__meta" ref={metaRef}>
              {departments.length} department fests · {eventCount} events ·{' '}
              {meta.dates}
            </p>
          </div>

          <div className="intro-curtain__bar intro-curtain__bar--bottom" ref={bottomBarRef}>
            <span>{meta.location}</span>
            <span>National symposium</span>
          </div>
        </div>

        <button
          type="button"
          className="intro-curtain__skip"
          ref={skipRef}
          onClick={handleSkip}
        >
          Skip intro
        </button>
      </div>
    </div>,
    document.body
  );
}
