import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// ============================================================================
// 0. FULL-SCREEN 3D INTERACTIVE PRELOADER ("OSWALDO GRACIAS" + FLANKING 3D MODELS)
// ============================================================================
function initPreloader3D() {
  const canvas = document.getElementById('preloader-3d');
  if (!canvas) return { stop: () => {} };

  const pRenderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  pRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  pRenderer.toneMapping = THREE.ACESFilmicToneMapping;
  pRenderer.toneMappingExposure = 1.3;

  const pScene = new THREE.Scene();
  const pCamera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
  pCamera.position.set(0, 0, 8.2);

  const pPmrem = new THREE.PMREMGenerator(pRenderer);
  pScene.environment = pPmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const kLight = new THREE.DirectionalLight(0xffffff, 2.4);
  kLight.position.set(4, 5, 7);
  const vLight = new THREE.PointLight(0xa855f7, 36, 26);
  vLight.position.set(-4.5, 2, 4.5);
  const cLight = new THREE.PointLight(0x67e8f9, 26, 24);
  cLight.position.set(4.5, -2, 4.5);
  pScene.add(kLight, vLight, cLight);

  // High-res metallic 3D Nameplate Texture ("OSWALDO" crisp white + "GRACIAS" studio purple)
  function createNameTexture() {
    const c = document.createElement('canvas');
    c.width = 1600;
    c.height = 460;
    const g = c.getContext('2d');

    // Deep glossy glass-obsidian backing with subtle violet sheen
    const bg = g.createLinearGradient(0, 0, 1600, 460);
    bg.addColorStop(0, '#161126');
    bg.addColorStop(0.5, '#0c0a15');
    bg.addColorStop(1, '#18102b');
    g.fillStyle = bg;
    g.fillRect(0, 0, 1600, 460);

    // Subtle glowing rim border
    const borderGrad = g.createLinearGradient(0, 0, 1600, 0);
    borderGrad.addColorStop(0, '#67E8F9');
    borderGrad.addColorStop(0.5, '#A855F7');
    borderGrad.addColorStop(1, '#67E8F9');
    g.strokeStyle = borderGrad;
    g.lineWidth = 10;
    g.strokeRect(18, 18, 1564, 424);

    // Subtle specular sheen band
    const sheen = g.createRadialGradient(520, 120, 20, 520, 120, 620);
    sheen.addColorStop(0, 'rgba(196, 181, 253, 0.22)');
    sheen.addColorStop(1, 'rgba(196, 181, 253, 0)');
    g.fillStyle = sheen;
    g.fillRect(0, 0, 1600, 460);

    // Top mono kicker
    g.fillStyle = '#67E8F9';
    g.font = '500 28px "IBM Plex Mono", monospace';
    g.textAlign = 'center';
    g.fillText('3D ARTIST  ·  GRAPHIC DESIGNER  ·  VIDEO EDITOR', 800, 108);

    // Bold "OSWALDO" (white) + "GRACIAS" (vivid purple)
    g.font = '800 132px "Syne", "Space Grotesk", sans-serif';
    g.textBaseline = 'middle';
    const w1 = g.measureText('OSWALDO ').width;
    const w2 = g.measureText('GRACIAS').width;
    const startX = 800 - (w1 + w2) / 2;

    g.textAlign = 'left';
    g.shadowColor = 'rgba(255, 255, 255, 0.35)';
    g.shadowBlur = 20;
    g.fillStyle = '#FFFFFF';
    g.fillText('OSWALDO ', startX, 256);

    g.shadowColor = 'rgba(168, 85, 247, 0.85)';
    g.shadowBlur = 32;
    g.fillStyle = '#A855F7';
    g.fillText('GRACIAS', startX + w1, 256);

    // Bottom subtle subtitle
    g.shadowBlur = 0;
    g.textAlign = 'center';
    g.fillStyle = 'rgba(202, 195, 214, 0.72)';
    g.font = '500 24px "IBM Plex Mono", monospace';
    g.fillText('MUMBAI, INDIA  —  INTERACTIVE 3D PORTFOLIO', 800, 382);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }

  const heroGroup = new THREE.Group();
  pScene.add(heroGroup);

  // Center 3D Extruded Beveled Nameplate ("OSWALDO GRACIAS")
  const nameTex = createNameTexture();
  const edgeMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, metalness: 0.92, roughness: 0.16, emissive: 0x3b0764, emissiveIntensity: 0.4 });
  const faceMat = new THREE.MeshPhysicalMaterial({ map: nameTex, metalness: 0.25, roughness: 0.18, clearcoat: 1.0, clearcoatRoughness: 0.08 });
  const nameSlab = new THREE.Mesh(
    new THREE.BoxGeometry(4.9, 1.42, 0.26),
    [edgeMat, edgeMat, edgeMat, edgeMat, faceMat, faceMat]
  );
  heroGroup.add(nameSlab);

  // LEFT 3D Model beside "OSWALDO GRACIAS": Glossy Chrome-Violet TorusKnot + Wireframe Cage
  const leftModel = new THREE.Group();
  const leftKnot = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.62, 0.2, 110, 20),
    new THREE.MeshPhysicalMaterial({ color: 0xa855f7, metalness: 0.9, roughness: 0.12, clearcoat: 1.0, emissive: 0x2e1065, emissiveIntensity: 0.5 })
  );
  const leftRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.02, 0.025, 16, 64),
    new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.65 })
  );
  leftModel.add(leftKnot, leftRing);
  pScene.add(leftModel);

  // RIGHT 3D Model beside "OSWALDO GRACIAS": Faceted Chrome Icosahedron + Orbiting Rings
  const rightModel = new THREE.Group();
  const rightCore = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.72, 0),
    new THREE.MeshPhysicalMaterial({ color: 0x67e8f9, metalness: 0.92, roughness: 0.14, clearcoat: 1.0, emissive: 0x0c4a6e, emissiveIntensity: 0.45 })
  );
  const rightWire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.98, 1),
    new THREE.MeshBasicMaterial({ color: 0xc4b5fd, wireframe: true, transparent: true, opacity: 0.32 })
  );
  rightModel.add(rightCore, rightWire);
  pScene.add(rightModel);

  // Floating 3D studio starfield particles
  const pCount = 120;
  const pArr = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    pArr[i * 3] = (Math.random() - 0.5) * 16;
    pArr[i * 3 + 1] = (Math.random() - 0.5) * 9;
    pArr[i * 3 + 2] = (Math.random() - 0.5) * 6 - 1;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(pArr, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({ color: 0xe9d5ff, size: 0.055, transparent: true, opacity: 0.7 })
  );
  pScene.add(stars);

  // Interactive pointer + click/tap impulse
  const pMouse = { x: 0, y: 0, tx: 0, ty: 0 };
  let spinImpulse = 0;
  const onMove = (e) => {
    pMouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pMouse.ty = -(e.clientY / window.innerHeight) * 2 + 1;
  };
  const onTap = () => { spinImpulse += 0.28; };
  window.addEventListener('pointermove', onMove, { passive: true });
  canvas.addEventListener('pointerdown', onTap, { passive: true });

  const resizeP = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    pRenderer.setSize(w, h, false);
    pCamera.aspect = w / h;
    pCamera.updateProjectionMatrix();

    // Responsive positioning for Mobile vs Desktop
    if (w < 720) {
      heroGroup.scale.setScalar(0.56);
      leftModel.position.set(-1.1, 1.55, -0.2);
      leftModel.scale.setScalar(0.68);
      rightModel.position.set(1.1, 1.55, -0.2);
      rightModel.scale.setScalar(0.68);
    } else {
      heroGroup.scale.setScalar(1.0);
      leftModel.position.set(-3.95, 0.1, 0.1);
      leftModel.scale.setScalar(1.0);
      rightModel.position.set(3.95, 0.1, 0.1);
      rightModel.scale.setScalar(1.0);
    }
  };
  resizeP();
  window.addEventListener('resize', resizeP);

  let running = true;
  let rafId = 0;
  function renderLoader(now) {
    if (!running) return;
    const t = now * 0.001;
    pMouse.x += (pMouse.tx - pMouse.x) * 0.09;
    pMouse.y += (pMouse.ty - pMouse.y) * 0.09;
    spinImpulse *= 0.93;

    // 3D Nameplate interactively tilts toward cursor & floats smoothly
    heroGroup.rotation.y = pMouse.x * 0.34 + Math.sin(t * 0.9) * 0.06;
    heroGroup.rotation.x = -pMouse.y * 0.22 + Math.cos(t * 0.7) * 0.04;
    heroGroup.position.y = Math.sin(t * 1.4) * 0.12;
    heroGroup.position.x = pMouse.x * 0.24;

    // Flanking 3D models react dynamically with the 3D text & cursor!
    leftKnot.rotation.x = t * 0.65 + pMouse.y * 0.9;
    leftKnot.rotation.y = t * 0.9 + pMouse.x * 1.1 + spinImpulse * 8;
    leftRing.rotation.x = Math.PI * 0.35 + t * 0.5;
    leftRing.rotation.y = -t * 0.7;
    leftModel.position.y = (window.innerWidth < 720 ? 1.55 : 0.1) + Math.sin(t * 1.6 + 1.2) * 0.18 + pMouse.y * 0.35;

    rightCore.rotation.x = -t * 0.55 - pMouse.y * 0.9;
    rightCore.rotation.y = -t * 0.85 + pMouse.x * 1.1 - spinImpulse * 8;
    rightWire.rotation.z = t * 0.4;
    rightModel.position.y = (window.innerWidth < 720 ? 1.55 : 0.1) + Math.cos(t * 1.6) * 0.18 - pMouse.y * 0.35;

    // Dynamic light tracking cursor across the 3D text
    vLight.position.x = -3.5 + pMouse.x * 4;
    vLight.position.y = 1.5 + pMouse.y * 3;
    stars.rotation.y = t * 0.04 + pMouse.x * 0.12;

    pRenderer.render(pScene, pCamera);
    rafId = requestAnimationFrame(renderLoader);
  }
  rafId = requestAnimationFrame(renderLoader);

  return {
    stop() {
      running = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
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
  updateSeqMetrics();
  await preloadReel('creator', true);

  // Hold interactive 3D preloader briefly so visitors experience the 3D name & models
  const elapsed = performance.now() - bootStart;
  const minShowMs = 1500;
  if (elapsed < minShowMs) {
    await new Promise((r) => setTimeout(r, minShowMs - elapsed));
  }

  document.body.classList.remove('is-loading');
  preloader.classList.add('is-hidden');
  setTimeout(() => preloader3D.stop(), 850);

  targetP = smoothP = getScrollP();
  lastDrawn = -1;
  drawSeqFrame(Math.round(smoothP * (REELS.creator.total - 1)));
  lastTime = performance.now();
  requestAnimationFrame(tick);
  setTimeout(() => preloadReel('battle', false), 1500);
}

boot();
