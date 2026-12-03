import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// ============================================================================
// 0. INTERACTIVE BLACK-HOLE 2D TEXT + 6 INTERACTIVE 3D MODELS PRELOADER
// ============================================================================
function initPreloader3D() {
  const canvas = document.getElementById('preloader-3d');
  const bhTextEl = document.getElementById('bh-text');
  const tagEl = document.getElementById('preloader-model-tag');
  if (!canvas || !bhTextEl) return { stop: () => {}, isInteracting: () => false };

  // ---- A. Split 2D "OSWALDO GRACIAS" into per-letter physics spans ----
  const chars = [];
  bhTextEl.querySelectorAll('.bh-word').forEach((wordEl) => {
    const str = wordEl.dataset.word || wordEl.textContent;
    wordEl.textContent = '';
    for (const ch of str) {
      const span = document.createElement('span');
      span.className = 'bh-char';
      span.textContent = ch;
      wordEl.appendChild(span);
      chars.push({
        el: span,
        x: 0, y: 0, vx: 0, vy: 0,
        rot: 0, vrot: 0,
        sx: 1, sy: 1, blur: 0,
      });
    }
  });

  // ---- B. Three.js Black Hole Singularity + 6 Interactive 3D Models ----
  const pRenderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  pRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  pRenderer.toneMapping = THREE.ACESFilmicToneMapping;
  pRenderer.toneMappingExposure = 1.28;

  const pScene = new THREE.Scene();
  const pCamera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
  pCamera.position.set(0, 0, 9.2);

  const pPmrem = new THREE.PMREMGenerator(pRenderer);
  pScene.environment = pPmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const kLight = new THREE.DirectionalLight(0xffffff, 2.3);
  kLight.position.set(4, 5, 7);
  const vLight = new THREE.PointLight(0xa855f7, 38, 28);
  vLight.position.set(-4, 2, 4);
  const cLight = new THREE.PointLight(0x67e8f9, 28, 26);
  cLight.position.set(4, -2, 4);
  pScene.add(kLight, vLight, cLight);

  // Relativistic 3D Black Hole (Event Horizon + Glowing Plasma Accretion Disk + Einstein Lensing Halo + Swirling Dust)
  const blackHole = new THREE.Group();
  const eventHorizon = new THREE.Mesh(
    new THREE.SphereGeometry(0.46, 40, 40),
    new THREE.MeshBasicMaterial({ color: 0x010004 })
  );
  const photonRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.51, 0.028, 24, 96),
    new THREE.MeshBasicMaterial({ color: 0xf5f3ff, transparent: true, opacity: 0.96, blending: THREE.AdditiveBlending, depthWrite: false })
  );

  // Procedural glowing plasma accretion disk texture
  const diskCanvas = document.createElement('canvas');
  diskCanvas.width = 512;
  diskCanvas.height = 512;
  const dctx = diskCanvas.getContext('2d');
  const cx = 256, cy = 256;
  const grad = dctx.createRadialGradient(cx, cy, 78, cx, cy, 250);
  grad.addColorStop(0.0, 'rgba(255, 255, 255, 0)');
  grad.addColorStop(0.14, 'rgba(233, 213, 255, 0.95)');
  grad.addColorStop(0.32, 'rgba(103, 232, 249, 0.85)');
  grad.addColorStop(0.58, 'rgba(168, 85, 247, 0.72)');
  grad.addColorStop(0.84, 'rgba(109, 40, 217, 0.25)');
  grad.addColorStop(1.0, 'rgba(5, 4, 10, 0)');
  dctx.fillStyle = grad;
  dctx.fillRect(0, 0, 512, 512);
  // Subtle relativistic spiral streaks
  for (let s = 0; s < 36; s++) {
    const a = (s / 36) * Math.PI * 2;
    dctx.save();
    dctx.translate(cx, cy);
    dctx.rotate(a);
    dctx.strokeStyle = s % 2 === 0 ? 'rgba(103, 232, 249, 0.22)' : 'rgba(216, 180, 254, 0.25)';
    dctx.lineWidth = 2.5;
    dctx.beginPath();
    dctx.arc(0, 0, 100 + (s % 5) * 26, 0, Math.PI * 0.48);
    dctx.stroke();
    dctx.restore();
  }
  const diskTex = new THREE.CanvasTexture(diskCanvas);
  const accretionOuter = new THREE.Mesh(
    new THREE.PlaneGeometry(3.1, 3.1),
    new THREE.MeshBasicMaterial({ map: diskTex, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
  );
  accretionOuter.rotation.x = Math.PI * 0.37;

  // Vertical Einstein gravitational-lensing halo
  const accretionCyan = new THREE.Mesh(
    new THREE.PlaneGeometry(2.05, 2.05),
    new THREE.MeshBasicMaterial({ map: diskTex, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
  );
  accretionCyan.rotation.x = 0.08;

  // Swirling accretion particles sucked into the black hole
  const bhPCount = 160;
  const bhPos = new Float32Array(bhPCount * 3);
  const bhAngles = new Float32Array(bhPCount);
  const bhRadii = new Float32Array(bhPCount);
  for (let i = 0; i < bhPCount; i++) {
    bhAngles[i] = Math.random() * Math.PI * 2;
    bhRadii[i] = 0.58 + Math.random() * 1.45;
    bhPos[i * 3] = Math.cos(bhAngles[i]) * bhRadii[i];
    bhPos[i * 3 + 1] = (Math.random() - 0.5) * 0.28;
    bhPos[i * 3 + 2] = Math.sin(bhAngles[i]) * bhRadii[i];
  }
  const bhPGeo = new THREE.BufferGeometry();
  bhPGeo.setAttribute('position', new THREE.BufferAttribute(bhPos, 3));
  const bhParticles = new THREE.Points(
    bhPGeo,
    new THREE.PointsMaterial({ color: 0xc4b5fd, size: 0.048, transparent: true, opacity: 0.9 })
  );
  bhParticles.rotation.x = Math.PI * 0.36;

  blackHole.add(eventHorizon, photonRing, accretionOuter, accretionCyan, bhParticles);
  blackHole.scale.setScalar(0.001);
  pScene.add(blackHole);

  // 6 Interactive 3D Models Orbiting Around "OSWALDO GRACIAS"
  const pLoader = new GLTFLoader();
  const MODEL_SLOTS = [
    { label: '01 // SCULPT · MARBLE BUST', url: 'models/marble_bust_01/marble_bust_01_1k.gltf', desk: [-4.6, 2.0, -0.3], mob: [-1.7, 2.7, -0.4], size: 1.55 },
    { label: '02 // OPTICS · RANGEFINDER CAMERA', url: 'models/camera_01/Camera_01_1k.gltf', desk: [4.6, 2.0, -0.3], mob: [1.7, 2.7, -0.4], size: 1.5 },
    { label: '03 // CINEMA · VIDEO RIG', url: 'models/vintage_video_camera/vintage_video_camera_1k.gltf', desk: [-4.9, -1.5, -0.2], mob: [-1.7, -2.0, -0.4], size: 1.5 },
    { label: '04 // DIRECTION · BRASS COMPASS', url: 'models/seadogs_compass/seadogs_compass_1k.gltf', desk: [4.9, -1.5, -0.2], mob: [1.7, -2.0, -0.4], size: 1.45 },
    { label: '05 // MOTION · 8MM PROJECTOR', url: 'models/filmstrip_projector_8mm/filmstrip_projector_8mm_1k.gltf', desk: [-2.4, 2.65, -0.8], mob: [0, 3.25, -0.8], size: 1.35 },
    { label: '06 // 3D CRAFT · CHROME TORUS KNOT', url: null, desk: [2.4, 2.65, -0.8], mob: [0, -2.65, -0.8], size: 1.25 },
  ];

  const preModels = [];
  const hitTargets = [];

  MODEL_SLOTS.forEach((slot, idx) => {
    const group = new THREE.Group();
    pScene.add(group);

    // Invisible hit sphere for crisp Raycaster hover & click interaction
    const hitMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, 12, 12),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitMesh.userData.modelIdx = idx;
    group.add(hitMesh);
    hitTargets.push(hitMesh);

    if (slot.url) {
      pLoader.load(
        slot.url,
        (gltf) => {
          const m = gltf.scene;
          const box = new THREE.Box3().setFromObject(m);
          const sz = box.getSize(new THREE.Vector3());
          const ctr = box.getCenter(new THREE.Vector3());
          const s = slot.size / (Math.max(sz.x, sz.y, sz.z) || 1);
          m.scale.setScalar(s);
          m.position.sub(ctr.multiplyScalar(s));
          group.add(m);
        },
        undefined,
        () => {}
      );
    } else {
      // 6th model: Glossy Chrome-Violet Studio TorusKnot + Cyan Ring
      const knot = new THREE.Mesh(
        new THREE.TorusKnotGeometry(0.46, 0.16, 100, 20),
        new THREE.MeshPhysicalMaterial({ color: 0xa855f7, metalness: 0.92, roughness: 0.12, clearcoat: 1.0, emissive: 0x3b0764, emissiveIntensity: 0.45 })
      );
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.76, 0.024, 16, 64),
        new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.7 })
      );
      group.add(knot, ring);
    }

    preModels.push({
      group,
      slot,
      base: new THREE.Vector3(...slot.desk),
      scale: 1,
      spinBoost: 0,
      hovered: false,
    });
  });

  // Ambient deep-space starfield
  const sCount = 150;
  const sPos = new Float32Array(sCount * 3);
  for (let i = 0; i < sCount; i++) {
    sPos[i * 3] = (Math.random() - 0.5) * 18;
    sPos[i * 3 + 1] = (Math.random() - 0.5) * 10;
    sPos[i * 3 + 2] = (Math.random() - 0.5) * 6 - 2;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({ color: 0xe9d5ff, size: 0.05, transparent: true, opacity: 0.6 })
  );
  pScene.add(stars);

  // Pointer, Black-Hole Hover State, and Raycaster for the 6 3D Models
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2(99, 99);
  const pointerPx = { x: -9999, y: -9999 };
  let overText = false;
  let bhStrength = 0;
  let lastInteraction = 0;
  let hoveredModelIdx = -1;

  bhTextEl.addEventListener('pointerenter', () => {
    overText = true;
    lastInteraction = performance.now();
    if (tagEl) tagEl.textContent = 'SINGULARITY ACTIVE · MOVE OUTSIDE TEXT TO RESTORE';
  });
  bhTextEl.addEventListener('pointerleave', () => {
    overText = false;
    if (tagEl && hoveredModelIdx === -1) {
      tagEl.textContent = 'HOVER NAME FOR BLACK HOLE · CLICK ANY 3D MODEL';
    }
  });

  const onPointerMove = (e) => {
    pointerPx.x = e.clientX;
    pointerPx.y = e.clientY;
    ndc.x = (e.clientX / window.innerWidth) * 2 - 1;
    ndc.y = -(e.clientY / window.innerHeight) * 2 + 1;
    lastInteraction = performance.now();

    raycaster.setFromCamera(ndc, pCamera);
    const hits = raycaster.intersectObjects(hitTargets, false);
    hoveredModelIdx = hits.length ? hits[0].object.userData.modelIdx : -1;
    canvas.style.cursor = hoveredModelIdx >= 0 ? 'pointer' : 'default';

    if (hoveredModelIdx >= 0 && tagEl) {
      tagEl.textContent = `${preModels[hoveredModelIdx].slot.label} — CLICK TO SPIN`;
    } else if (!overText && tagEl) {
      tagEl.textContent = 'HOVER NAME FOR BLACK HOLE · CLICK ANY 3D MODEL';
    }
  };

  const onPointerDown = () => {
    lastInteraction = performance.now();
    if (hoveredModelIdx >= 0) {
      preModels[hoveredModelIdx].spinBoost += 0.42;
    } else {
      // Clicking anywhere pulses all 6 models!
      preModels.forEach((m) => (m.spinBoost += 0.16));
    }
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerdown', onPointerDown, { passive: true });

  const resizeP = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    pRenderer.setSize(w, h, false);
    pCamera.aspect = w / h;
    pCamera.updateProjectionMatrix();
    const isMob = w < 760;
    preModels.forEach((m) => {
      const pos = isMob ? m.slot.mob : m.slot.desk;
      m.base.set(pos[0], pos[1], pos[2]);
    });
  };
  resizeP();
  window.addEventListener('resize', resizeP);

  function screenToWorldAtZ0(px, py) {
    const vFov = (pCamera.fov * Math.PI) / 180;
    const worldH = 2 * Math.tan(vFov / 2) * pCamera.position.z;
    const worldW = worldH * pCamera.aspect;
    return {
      x: ((px / window.innerWidth) - 0.5) * worldW,
      y: -((py / window.innerHeight) - 0.5) * worldH,
    };
  }

  let running = true;
  let rafId = 0;

  function renderLoader(now) {
    if (!running) return;
    const t = now * 0.001;

    // 1. Update 3D Black Hole Singularity (expands dramatically when hovering "OSWALDO GRACIAS"!)
    const targetBH = overText ? 1.0 : 0.0;
    bhStrength += (targetBH - bhStrength) * 0.12;

    if (pointerPx.x > -1000) {
      const wPos = screenToWorldAtZ0(pointerPx.x, pointerPx.y);
      blackHole.position.x += (wPos.x - blackHole.position.x) * 0.18;
      blackHole.position.y += (wPos.y - blackHole.position.y) * 0.18;
      blackHole.position.z = 0.6;
    }

    const bhScale = 0.001 + bhStrength * 1.15;
    blackHole.scale.setScalar(bhScale);
    blackHole.visible = bhScale > 0.02;

    if (blackHole.visible) {
      accretionOuter.rotation.z = t * 2.6;
      accretionCyan.rotation.z = -t * 3.8;
      photonRing.rotation.z = t * 1.8;
      const arr = bhPGeo.attributes.position.array;
      for (let i = 0; i < bhPCount; i++) {
        bhAngles[i] += 0.055 + (1.6 - bhRadii[i]) * 0.04;
        bhRadii[i] -= 0.012;
        if (bhRadii[i] < 0.52) bhRadii[i] = 1.9 + Math.random() * 0.4;
        arr[i * 3] = Math.cos(bhAngles[i]) * bhRadii[i];
        arr[i * 3 + 2] = Math.sin(bhAngles[i]) * bhRadii[i];
      }
      bhPGeo.attributes.position.needsUpdate = true;
    }

    // 2. Update 2D "OSWALDO GRACIAS" Black-Hole Gravitational Distortion + Elastic Restore!
    const radius = Math.min(280, window.innerWidth * 0.28);
    chars.forEach((c) => {
      let tx = 0, ty = 0, trot = 0, tsx = 1, tsy = 1, tblur = 0;

      if (overText) {
        const rect = c.el.getBoundingClientRect();
        // Undo current offset to get rest center
        const cx = rect.left + rect.width * 0.5 - c.x;
        const cy = rect.top + rect.height * 0.5 - c.y;
        const dx = pointerPx.x - cx;
        const dy = pointerPx.y - cy;
        const dist = Math.hypot(dx, dy);

        if (dist < radius) {
          const force = Math.pow(1 - dist / radius, 1.65);
          const angle = Math.atan2(dy, dx);
          // Pull strongly into singularity + swirl tangentially + spaghettify!
          const pull = force * 0.72;
          const swirl = force * 38;
          tx = dx * pull - Math.sin(angle) * swirl;
          ty = dy * pull + Math.cos(angle) * swirl;
          trot = force * (dx >= 0 ? 52 : -52);
          tsx = 1 + force * 0.45;
          tsy = Math.max(0.28, 1 - force * 0.62);
          tblur = force * 3.2;
        }
      }

      // Smooth spring restoration when cursor leaves!
      const stiff = overText ? 0.16 : 0.13;
      const damp = overText ? 0.72 : 0.78;
      c.vx = (c.vx + (tx - c.x) * stiff) * damp;
      c.vy = (c.vy + (ty - c.y) * stiff) * damp;
      c.x += c.vx;
      c.y += c.vy;
      c.vrot = (c.vrot + (trot - c.rot) * stiff) * damp;
      c.rot += c.vrot;
      c.sx += (tsx - c.sx) * 0.16;
      c.sy += (tsy - c.sy) * 0.16;
      c.blur += (tblur - c.blur) * 0.18;

      if (Math.abs(c.x) > 0.05 || Math.abs(c.y) > 0.05 || Math.abs(c.rot) > 0.05 || c.blur > 0.05) {
        c.el.style.transform = `translate3d(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px, 0) rotate(${c.rot.toFixed(1)}deg) scale(${c.sx.toFixed(3)}, ${c.sy.toFixed(3)})`;
        c.el.style.filter = c.blur > 0.12 ? `blur(${c.blur.toFixed(2)}px) drop-shadow(${(c.x * 0.08).toFixed(1)}px 0 6px rgba(103,232,249,0.8))` : '';
      } else {
        c.el.style.transform = '';
        c.el.style.filter = '';
      }
    });

    // 3. Update All 6 Interactive 3D Models (Float + Hover Scale + Click Spin + Black Hole Gravity Pull!)
    preModels.forEach((m, i) => {
      const isHov = i === hoveredModelIdx;
      m.spinBoost *= 0.94;
      const targetScale = (window.innerWidth < 760 ? 0.72 : 1.0) * (isHov ? 1.24 : 1.0);
      m.scale += (targetScale - m.scale) * 0.12;
      m.group.scale.setScalar(m.scale);

      // Subtle gravitational lean toward cursor black hole!
      const pullX = overText ? (blackHole.position.x - m.base.x) * 0.08 * bhStrength : 0;
      const pullY = overText ? (blackHole.position.y - m.base.y) * 0.08 * bhStrength : 0;

      m.group.position.x += (m.base.x + pullX - m.group.position.x) * 0.1;
      m.group.position.y += (m.base.y + pullY + Math.sin(t * 1.4 + i * 1.1) * 0.16 - m.group.position.y) * 0.1;
      m.group.position.z = m.base.z + (isHov ? 0.8 : 0);

      m.group.rotation.y += (isHov ? 0.035 : 0.009) + m.spinBoost;
      m.group.rotation.x = Math.sin(t * 0.8 + i) * 0.18 + (ndc.y < 10 ? -ndc.y * 0.18 : 0);
    });

    stars.rotation.y = t * 0.03;
    pRenderer.render(pScene, pCamera);
    rafId = requestAnimationFrame(renderLoader);
  }
  rafId = requestAnimationFrame(renderLoader);

  return {
    isInteracting: () => overText || hoveredModelIdx >= 0 || (performance.now() - lastInteraction < 1800),
    stop() {
      running = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('resize', resizeP);
      pRenderer.dispose();
    },
  };
}

const preloader3D = initPreloader3D();

// ============================================================================
// 1. WATERMARK-FREE DUAL REEL SCROLL ANIMATION (CREATOR 240f + QHD BATTLE 270f)
// ============================================================================
const REELS = {
  creator: {
    total: 240,
    width: 1280,
    height: 720,
    url: (n) => `creator-frames/frame-${String(n).padStart(3, '0')}.jpg?v=clean2`,
  },
  battle: {
    total: 270,
    width: 2560,
    height: 1440,
    url: (n) => `frames/ezgif-frame-${String(n).padStart(3, '0')}.jpg?v=restored4`,
  },
};

let activeReel = 'creator';
const caches = {
  creator: new Array(REELS.creator.total).fill(null),
  battle: new Array(REELS.battle.total).fill(null),
};
const loadedReels = { creator: false, battle: false };

const seqCanvas = document.getElementById('sequence-canvas');
const ctx = seqCanvas.getContext('2d', { alpha: false, desynchronized: true });
const preloader = document.getElementById('preloader');
const preloaderFill = document.getElementById('preloader-fill');
const preloaderPercent = document.getElementById('preloader-percent');
const progressFill = document.getElementById('progress-fill');

let drawRect = { x: 0, y: 0, w: 0, h: 0 };
let targetP = 0;
let smoothP = 0;
let lastDrawn = -1;
let lastTime = performance.now();

function updateSeqMetrics() {
  const reel = REELS[activeReel];
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const pw = Math.round(window.innerWidth * dpr);
  const ph = Math.round(window.innerHeight * dpr);
  if (seqCanvas.width !== pw || seqCanvas.height !== ph) {
    seqCanvas.width = pw;
    seqCanvas.height = ph;
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const s = Math.max(pw / reel.width, ph / reel.height);
  const w = reel.width * s;
  const h = reel.height * s;
  drawRect = { x: (pw - w) * 0.5, y: (ph - h) * 0.5, w, h };
  lastDrawn = -1;
}

function drawSeqFrame(idx) {
  const reel = REELS[activeReel];
  const cache = caches[activeReel];
  const i = Math.max(0, Math.min(reel.total - 1, idx));
  if (i === lastDrawn) return;

  let bmp = cache[i];
  if (!bmp) {
    for (let o = 1; o < reel.total; o++) {
      if (i - o >= 0 && cache[i - o]) { bmp = cache[i - o]; break; }
      if (i + o < reel.total && cache[i + o]) { bmp = cache[i + o]; break; }
    }
  }
  if (!bmp) return;
  ctx.drawImage(bmp, drawRect.x, drawRect.y, drawRect.w, drawRect.h);
  lastDrawn = i;
}

async function preloadReel(key, showUI = false) {
  if (loadedReels[key]) return;
  const reel = REELS[key];
  const cache = caches[key];
  let count = 0;
  const paint = () => {
    if (!showUI) return;
    const pct = Math.round((count / reel.total) * 100);
    preloaderFill.style.width = `${pct}%`;
    preloaderPercent.textContent = `${pct}%`;
  };
  const loadOne = async (i) => {
    const res = await fetch(reel.url(i + 1), { cache: 'force-cache' });
    if (!res.ok) return;
    cache[i] = await createImageBitmap(await res.blob());
  };
  try { await loadOne(0); count = 1; paint(); if (key === activeReel) drawSeqFrame(0); } catch (_) {}

  let next = 1;
  const worker = async () => {
    while (next < reel.total) {
      const i = next++;
      try { await loadOne(i); } catch (_) {}
      count++;
      paint();
    }
  };
  await Promise.all(Array.from({ length: 12 }, worker));
  loadedReels[key] = true;
}

// ============================================================================
// 2. FREE-FLOATING FOREGROUND THREE.JS 3D STAGE (11 MODELS, ZERO BOXES!)
//    5 Poly Haven CC0 Models + 6 Glossy Beveled 3D Software Logos
// ============================================================================
const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
window.addEventListener('pointermove', (e) => {
  mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.ty = -(e.clientY / window.innerHeight) * 2 + 1;
}, { passive: true });

const threeCanvas = document.getElementById('three-foreground');
const renderer = new THREE.WebGLRenderer({ canvas: threeCanvas, alpha: true, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;

const scene = new THREE.Scene();
const CAM_Z = 8;
const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 0, CAM_Z);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
keyLight.position.set(5, 6, 7);
const violetLight = new THREE.PointLight(0x7c3aed, 26, 26);
violetLight.position.set(-4.5, 2.5, 4);
const cyanLight = new THREE.PointLight(0x67e8f9, 20, 24);
cyanLight.position.set(4.5, -2.0, 4.5);
scene.add(keyLight, violetLight, cyanLight);

function getAnchorWorldBox(el) {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const visible = r.bottom > -80 && r.top < vh + 80 && r.width > 10 && r.height > 10;

  const vFov = (camera.fov * Math.PI) / 180;
  const worldH = 2 * Math.tan(vFov / 2) * CAM_Z;
  const worldW = worldH * camera.aspect;

  const cx = r.left + r.width * 0.5;
  const cy = r.top + r.height * 0.5;

  const x = ((cx / vw) - 0.5) * worldW;
  const y = -((cy / vh) - 0.5) * worldH;
  const w = (r.width / vw) * worldW;
  const h = (r.height / vh) * worldH;

  const centerDist = Math.abs((cy / vh) - 0.5);
  const visibility = visible ? Math.max(0, Math.min(1, 1.38 - centerDist * 1.45)) : 0;

  return { x, y, w, h, visible, visibility };
}

const gltfLoader = new GLTFLoader();
function createFreeGLTF(url, anchorId, opts) {
  const group = new THREE.Group();
  scene.add(group);
  gltfLoader.load(
    url,
    (gltf) => {
      const m = gltf.scene;
      const box = new THREE.Box3().setFromObject(m);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const s = 1.0 / maxDim;
      m.scale.setScalar(s);
      m.position.sub(center.multiplyScalar(s));
      group.add(m);
    },
    undefined,
    (err) => console.warn(`GLTF load warning (${url}):`, err)
  );
  return { group, el: document.getElementById(anchorId), ...opts };
}

// 3 Static-Anchor Poly Haven Models (Marble Bust matched to Profile card height, Video Camera, Bigger Brass Compass)
const freeModels = [
  createFreeGLTF('models/marble_bust_01/marble_bust_01_1k.gltf', 'anchor-bust', { scaleMult: 1.16, matchHeight: true, spinSpeed: 0.35, baseYRot: -0.25 }),
  createFreeGLTF('models/vintage_video_camera/vintage_video_camera_1k.gltf', 'anchor-camera', { scaleMult: 0.84, spinSpeed: 0.45, baseYRot: 0.55 }),
  createFreeGLTF('models/seadogs_compass/seadogs_compass_1k.gltf', 'anchor-compass', { scaleMult: 1.18, spinSpeed: 0.5, baseYRot: 0.2, tiltX: 0.52 }),
];

// Flying Poly Haven Model: Vintage Spacecraft Instrument
// Flies smoothly from "FROM CONCEPT TO FINAL RENDER." (#anchor-projector) -> "Multi-Disciplinary Approach" (#anchor-camera-classic) on scroll!
const flyingProcessModel = {
  group: new THREE.Group(),
  startEl: document.getElementById('anchor-projector'),
  endEl: document.getElementById('anchor-camera-classic'),
};
scene.add(flyingProcessModel.group);
gltfLoader.load(
  'models/camera_01/Camera_01_1k.gltf',
  (gltf) => {
    const m = gltf.scene;
    const box = new THREE.Box3().setFromObject(m);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const s = 1.0 / maxDim;
    m.scale.setScalar(s);
    m.position.sub(center.multiplyScalar(s));
    flyingProcessModel.group.add(m);
  },
  undefined,
  (err) => console.warn('Spacecraft GLTF warning:', err)
);

// 6 Glossy Beveled 3D Software Logos Floating Freely Over Skills (NO BOX!)
function createSoftwareLogoTexture(code, subtitle, bgHex, accentHex) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d');

  const grad = g.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, bgHex);
  grad.addColorStop(1, '#090910');
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 512);

  g.strokeStyle = accentHex;
  g.lineWidth = 18;
  g.strokeRect(32, 32, 448, 448);

  const shine = g.createRadialGradient(110, 90, 10, 110, 90, 260);
  shine.addColorStop(0, 'rgba(255,255,255,0.22)');
  shine.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = shine;
  g.fillRect(0, 0, 512, 512);

  g.fillStyle = accentHex;
  g.font = '700 198px "Space Grotesk", sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(code, 256, 240);

  g.fillStyle = '#F5F5F5';
  g.font = '500 32px "IBM Plex Mono", monospace';
  g.fillText(subtitle, 256, 395);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

const SOFTWARE_LOGOS = [
  { code: 'Ma', sub: 'MAYA', bg: '#0b2b2f', accent: '#38bdf8' },
  { code: '3ds', sub: '3DS MAX', bg: '#0c2734', accent: '#67e8f9' },
  { code: 'Sp', sub: 'SUBSTANCE', bg: '#32101a', accent: '#fb7185' },
  { code: 'Ps', sub: 'PHOTOSHOP', bg: '#081b3b', accent: '#38bdf8' },
  { code: 'Ae', sub: 'AFTER FX', bg: '#180d3a', accent: '#c4b5fd' },
  { code: 'Pr', sub: 'PREMIERE', bg: '#260b38', accent: '#e879f9' },
];

const logoGroup = new THREE.Group();
scene.add(logoGroup);
const logoMeshes = [];
const tileGeo = new THREE.BoxGeometry(1, 1, 0.22);
let activeLogoIdx = 0;

SOFTWARE_LOGOS.forEach((item) => {
  const tex = createSoftwareLogoTexture(item.code, item.sub, item.bg, item.accent);
  const rim = new THREE.MeshStandardMaterial({ color: new THREE.Color(item.accent), metalness: 0.9, roughness: 0.16 });
  const face = new THREE.MeshPhysicalMaterial({ map: tex, metalness: 0.35, roughness: 0.15, clearcoat: 1.0, clearcoatRoughness: 0.08 });
  const mesh = new THREE.Mesh(tileGeo, [rim, rim, rim, rim, face, face]);
  logoGroup.add(mesh);
  logoMeshes.push(mesh);
});

const anchorLogos = document.getElementById('anchor-logos');

function syncForeground3D(t) {
  const hide3D = document.body.classList.contains('cinema');

  // Sync static-anchor Poly Haven Models (Marble Bust matched to Profile Card height, Video Camera, Larger Brass Compass)
  freeModels.forEach((item, idx) => {
    const b = getAnchorWorldBox(item.el);
    if (!hide3D && b && b.visible && b.visibility > 0.02) {
      item.group.visible = true;
      item.group.position.set(b.x, b.y + Math.sin(t * 1.3 + idx) * 0.08, 0.35);
      const baseDim = item.matchHeight ? b.h : Math.min(b.w * 0.95, b.h * 1.15);
      const s = baseDim * item.scaleMult * b.visibility;
      item.group.scale.setScalar(Math.max(0.001, s));
      item.group.rotation.y = item.baseYRot + t * item.spinSpeed + mouse.x * 0.7;
      item.group.rotation.x = (item.tiltX || 0.08) - mouse.y * 0.28;
      item.group.rotation.z = Math.sin(t * 0.7 + idx) * 0.07;
    } else {
      item.group.visible = false;
    }
  });

  // Sync Flying 3D Model: Flies smoothly from #anchor-projector (FROM CONCEPT TO FINAL RENDER) -> #anchor-camera-classic (Multi-Disciplinary Approach)
  if (!hide3D && flyingProcessModel.startEl && flyingProcessModel.endEl) {
    const sRect = flyingProcessModel.startEl.getBoundingClientRect();
    const eRect = flyingProcessModel.endEl.getBoundingClientRect();
    const vh = window.innerHeight;
    const vw = window.innerWidth;
    const inRange = eRect.bottom > -120 && sRect.top < vh + 120;

    if (inRange) {
      const startCenterY = sRect.top + sRect.height * 0.5;
      const endCenterY = eRect.top + eRect.height * 0.5;
      const span = Math.max(1, endCenterY - startCenterY);
      // 0 when start anchor is at viewport center, 1 when end anchor reaches viewport center
      const rawT = Math.max(0, Math.min(1, (vh * 0.5 - startCenterY) / span));
      const flightT = rawT * rawT * (3 - 2 * rawT);

      const sBox = getAnchorWorldBox(flyingProcessModel.startEl);
      const eBox = getAnchorWorldBox(flyingProcessModel.endEl);

      // Smooth fade at top & bottom boundaries of the whole Process section
      const fadeIn = Math.max(0, Math.min(1, (vh + 100 - sRect.top) / 240));
      const fadeOut = Math.max(0, Math.min(1, (eRect.bottom + 100) / 240));
      const vis = Math.min(fadeIn, fadeOut);

      const x = sBox.x + (eBox.x - sBox.x) * flightT;
      const y = sBox.y + (eBox.y - sBox.y) * flightT + Math.sin(t * 1.5) * 0.09;
      // Dramatic forward 3D arc as it flies diagonally across the cards!
      const z = 0.4 + Math.sin(flightT * Math.PI) * 1.75;

      const baseScale = ((sBox.h + eBox.h) * 0.5) * 1.05;
      const flyBoost = 1 + Math.sin(flightT * Math.PI) * 0.22;

      flyingProcessModel.group.visible = vis > 0.02;
      flyingProcessModel.group.position.set(x, y, z);
      flyingProcessModel.group.scale.setScalar(Math.max(0.001, baseScale * flyBoost * vis));
      flyingProcessModel.group.rotation.y = 0.4 + flightT * Math.PI * 2.2 + t * 0.4 + mouse.x * 0.6;
      flyingProcessModel.group.rotation.x = 0.14 + Math.sin(flightT * Math.PI) * 0.35 - mouse.y * 0.25;
      flyingProcessModel.group.rotation.z = -Math.sin(flightT * Math.PI) * 0.38;
    } else {
      flyingProcessModel.group.visible = false;
    }
  } else {
    flyingProcessModel.group.visible = false;
  }

  // Sync 6 Free-Floating Beveled 3D Software Logos (Auto 3x2 grid on Mobile, 6-in-a-row arc on Tablet/Desktop!)
  const lBox = getAnchorWorldBox(anchorLogos);
  if (!hide3D && lBox && lBox.visible && lBox.visibility > 0.02) {
    logoGroup.visible = true;
    logoGroup.position.set(lBox.x, lBox.y, 0.3);
    const isMobile = window.innerWidth < 680;

    if (isMobile) {
      const tileSize = Math.min(lBox.w / 3.6, lBox.h / 2.6) * lBox.visibility;
      const colStep = Math.min(lBox.w / 3.1, tileSize * 1.32);
      const rowStep = Math.min(lBox.h / 2.2, tileSize * 1.28);

      logoMeshes.forEach((m, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const isFocused = i === activeLogoIdx;
        const targetScale = tileSize * (isFocused ? 1.18 : 0.94);
        m.scale.x += (targetScale - m.scale.x) * 0.14;
        m.scale.y += (targetScale - m.scale.y) * 0.14;
        m.scale.z += (targetScale - m.scale.z) * 0.14;

        const xPos = (col - 1) * colStep;
        const yPos = (0.5 - row) * rowStep + Math.sin(t * 1.65 + i * 0.9) * 0.05;
        const zPos = isFocused ? 0.55 : 0.12;
        m.position.set(xPos, yPos, zPos);

        const targetRotY = isFocused ? Math.sin(t * 1.7) * 0.35 : Math.sin(t * 0.9 + i) * 0.24;
        m.rotation.y += (targetRotY - m.rotation.y) * 0.12;
        m.rotation.x = Math.cos(t * 0.8 + i) * 0.1;
      });
    } else {
      const tileSize = Math.min(lBox.h * 0.68, lBox.w / 7.1) * lBox.visibility;
      const spacing = Math.min(lBox.w / 6.2, tileSize * 1.4);

      logoMeshes.forEach((m, i) => {
        const isFocused = i === activeLogoIdx;
        const targetScale = tileSize * (isFocused ? 1.24 : 0.94);
        m.scale.x += (targetScale - m.scale.x) * 0.14;
        m.scale.y += (targetScale - m.scale.y) * 0.14;
        m.scale.z += (targetScale - m.scale.z) * 0.14;

        const xPos = (i - 2.5) * spacing;
        const yPos = Math.sin(t * 1.65 + i * 0.9) * 0.09 + (isFocused ? 0.1 : 0);
        const zPos = isFocused ? 0.6 : Math.cos((i - 2.5) * 0.42) * 0.22;
        m.position.set(xPos, yPos, zPos);

        const targetRotY = isFocused ? Math.sin(t * 1.7) * 0.38 + mouse.x * 0.48 : Math.sin(t * 0.9 + i) * 0.28 + mouse.x * 0.25;
        m.rotation.y += (targetRotY - m.rotation.y) * 0.12;
        m.rotation.x = Math.cos(t * 0.8 + i) * 0.12 - mouse.y * 0.22;
      });
    }
  } else {
    logoGroup.visible = false;
  }

  renderer.render(scene, camera);
}

function resizeThree() {
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
}
resizeThree();

// ============================================================================
// 3. UI INTERACTIONS
// ============================================================================
const logoTabs = document.querySelectorAll('.logo-tab');
logoTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    activeLogoIdx = Number(tab.dataset.logo);
    logoTabs.forEach((t) => t.classList.toggle('is-active', t === tab));
  });
});

const cylViewport = document.getElementById('cylinder-viewport');
const cylRing = document.getElementById('cylinder-ring');
let cylAngle = 0;
let cylTarget = 0;
let dragging = false;
let dragX = 0;
let dragStart = 0;

document.getElementById('prev-card').addEventListener('click', () => (cylTarget += 45));
document.getElementById('next-card').addEventListener('click', () => (cylTarget -= 45));
cylViewport.addEventListener('pointerdown', (e) => { dragging = true; dragX = e.clientX; dragStart = cylTarget; });
window.addEventListener('pointermove', (e) => { if (dragging) cylTarget = dragStart + (e.clientX - dragX) * 0.32; });
window.addEventListener('pointerup', () => (dragging = false));

document.querySelectorAll('.reel-btn').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const key = btn.dataset.reel;
    if (key === activeReel) return;
    activeReel = key;
    document.querySelectorAll('.reel-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
    updateSeqMetrics();
    if (!loadedReels[key]) await preloadReel(key, false);
    lastDrawn = -1;
    drawSeqFrame(Math.round(smoothP * (REELS[key].total - 1)));
  });
});

const cinemaBtn = document.getElementById('cinema-btn');
function toggleCinema(force) {
  const on = typeof force === 'boolean' ? force : !document.body.classList.contains('cinema');
  document.body.classList.toggle('cinema', on);
  cinemaBtn.setAttribute('aria-pressed', String(on));
  cinemaBtn.textContent = on ? 'Show UI' : 'Cinema';
}
cinemaBtn.addEventListener('click', () => toggleCinema());
window.addEventListener('keydown', (e) => {
  if (e.key === 'h' || e.key === 'H') toggleCinema();
  if (e.key === 'Escape') toggleCinema(false);
});

const copyBtn = document.getElementById('copy-email');
copyBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText('oswaldogracias456@gmail.com');
    copyBtn.textContent = 'Copied ✓';
    setTimeout(() => (copyBtn.textContent = 'Copy Email'), 2000);
  } catch (_) {}
});

document.getElementById('replay-btn').addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

const navLinks = document.querySelectorAll('[data-nav]');
const navObs = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      navLinks.forEach((a) => a.classList.toggle('is-active', a.dataset.nav === entry.target.id));
    }
  });
}, { rootMargin: '-40% 0px -45% 0px' });
['home', 'about', 'skills', 'process', 'experience', 'education', 'contact'].forEach((id) => {
  const el = document.getElementById(id);
  if (el) navObs.observe(el);
});

// ============================================================================
// 4. MASTER 60–120FPS RENDER LOOP
// ============================================================================
function getScrollP() {
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  return Math.max(0, Math.min(1, (window.scrollY || 0) / max));
}

function tick(now) {
  const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
  lastTime = now;
  const t = now * 0.001;

  mouse.x += (mouse.tx - mouse.x) * 0.08;
  mouse.y += (mouse.ty - mouse.y) * 0.08;

  targetP = getScrollP();
  const alpha = 1 - Math.exp(-15 * dt);
  smoothP = Math.abs(targetP - smoothP) < 0.00012 ? targetP : smoothP + (targetP - smoothP) * alpha;

  const reel = REELS[activeReel];
  drawSeqFrame(Math.round(smoothP * (reel.total - 1)));
  progressFill.style.width = `${(smoothP * 100).toFixed(2)}%`;

  if (!dragging) cylTarget -= dt * 11;
  cylAngle += (cylTarget - cylAngle) * 0.08;
  if (cylRing) {
    cylRing.style.transform = `rotateX(-6deg) rotateY(${(cylAngle - smoothP * 180).toFixed(2)}deg)`;
  }

  syncForeground3D(t);
  requestAnimationFrame(tick);
}

const handleResize = () => {
  updateSeqMetrics();
  resizeThree();
  drawSeqFrame(Math.round(smoothP * (REELS[activeReel].total - 1)));
};
window.addEventListener('resize', handleResize);
window.addEventListener('orientationchange', () => setTimeout(handleResize, 120));

async function boot() {
  const bootStart = performance.now();
  const enterBtn = document.getElementById('preloader-enter');
  const hintEl = document.getElementById('preloader-hint');
  updateSeqMetrics();
  await preloadReel('creator', true);

  let entered = false;
  const enterSite = () => {
    if (entered) return;
    entered = true;
    document.body.classList.remove('is-loading');
    preloader.classList.add('is-hidden');
    setTimeout(() => preloader3D.stop(), 850);

    targetP = smoothP = getScrollP();
    lastDrawn = -1;
    drawSeqFrame(Math.round(smoothP * (REELS.creator.total - 1)));
    lastTime = performance.now();
    requestAnimationFrame(tick);
    setTimeout(() => preloadReel('battle', false), 1500);
  };

  if (hintEl) hintEl.textContent = 'READY — EXPLORE OR ENTER';
  if (enterBtn) {
    enterBtn.hidden = false;
    enterBtn.addEventListener('click', enterSite);
  }

  // Auto-enter smoothly after 3.6s if user isn't actively playing with the black hole / 3D models
  const elapsed = performance.now() - bootStart;
  const waitMs = Math.max(2200, 3600 - elapsed);
  const checkAuto = () => {
    if (entered) return;
    if (preloader3D.isInteracting()) {
      setTimeout(checkAuto, 1200);
    } else {
      enterSite();
    }
  };
  setTimeout(checkAuto, waitMs);
}

boot();
