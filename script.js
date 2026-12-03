import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// Detect mobile / touch devices to tune WebGL DPR, shader complexity, RAM & network budget
const IS_MOBILE = window.matchMedia('(max-width: 760px)').matches || (navigator.maxTouchPoints > 0 && window.innerWidth < 1024);

// ============================================================================
// 0. INTERACTIVE RELATIVISTIC BLACK-HOLE + 6 BIG 3D PLANETS PRELOADER
// ============================================================================
function initPreloader3D() {
  const canvas = document.getElementById('preloader-3d');
  const bhTextEl = document.getElementById('bh-text');
  const tagEl = document.getElementById('preloader-model-tag');
  if (!canvas || !bhTextEl) return { stop: () => {}, isInteracting: () => false };

  // ---- A. Split 2D "OSWALDO GRACIAS" into per-letter tidal-physics spans ----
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
        angle: 0,
        stretch: 1, squeeze: 1,
        opacity: 1, glow: 0,
      });
    }
  });

  // ---- B. Three.js Relativistic Black Hole + 6 Big PBR Planets + Tidal Streams ----
  const pRenderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !IS_MOBILE, powerPreference: 'high-performance' });
  pRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, IS_MOBILE ? 1.15 : 1.85));
  pRenderer.toneMapping = THREE.ACESFilmicToneMapping;
  pRenderer.toneMappingExposure = 1.25;

  const pScene = new THREE.Scene();
  const pCamera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 120);
  pCamera.position.set(0, 0, 10.6);

  const pPmrem = new THREE.PMREMGenerator(pRenderer);
  pScene.environment = pPmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const sunKey = new THREE.DirectionalLight(0xfff5e4, 2.8);
  sunKey.position.set(6, 5, 8);
  const rimViolet = new THREE.PointLight(0xa855f7, 45, 32);
  rimViolet.position.set(-6, 3, 4);
  const rimCyan = new THREE.PointLight(0x67e8f9, 34, 30);
  rimCyan.position.set(6, -3, 4);
  const bhGlowLight = new THREE.PointLight(0xd8b4fe, 0, 18);
  pScene.add(sunKey, rimViolet, rimCyan, bhGlowLight);

  // ---- C. Real-Time GLSL Relativistic Black Hole Shader (Gargantua Style) ----
  const bhUniforms = {
    uTime: { value: 0 },
    uStrength: { value: 0 },
  };
  const bhMaterial = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    uniforms: bhUniforms,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      precision highp float;
      varying vec2 vUv;
      uniform float uTime;
      uniform float uStrength;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }
      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p *= 2.08;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float ca = cos(-0.19), sa = sin(-0.19);
        p = mat2(ca, -sa, sa, ca) * p;

        float r = length(p);
        float ang = atan(p.y, p.x);

        // 1. Pitch-black Event Horizon Shadow
        float rs = 0.255;
        float shadow = 1.0 - smoothstep(rs - 0.014, rs + 0.012, r);

        // 2. Razor-sharp Photon Ring (Innermost Stable Circular Orbit)
        float photon = exp(-pow((r - (rs + 0.018)) / 0.022, 2.0)) * 1.45;

        // 3. Gravitationally Lensed Top & Bottom Accretion Arches (Einstein Bending)
        float archBand = exp(-pow((r - (rs + 0.075)) / 0.088, 2.0));
        float archVert = pow(abs(sin(ang)), 1.35);
        float archNoise = fbm(vec2(ang * 3.5 + uTime * 1.8, r * 14.0 - uTime * 2.2));
        float lensingArch = archBand * archVert * (0.65 + 0.65 * archNoise);

        // 4. Equatorial Relativistic Accretion Disk (flattened ellipse)
        vec2 dp = vec2(p.x, p.y * 3.65);
        float dr = length(dp);
        float dang = atan(dp.y, dp.x);
        float diskMask = smoothstep(rs * 0.92, rs * 1.25, dr) * (1.0 - smoothstep(0.45, 0.96, dr));
        float spiral = fbm(vec2(dang * 2.5 - dr * 9.0 + uTime * 2.6, dr * 11.0 - uTime * 1.9));
        float streaks = 0.55 + 0.45 * sin(dr * 36.0 - uTime * 5.2 + spiral * 5.5);
        float disk = diskMask * (0.55 + 0.75 * spiral) * streaks;

        // Relativistic Doppler Beaming: approaching left side hotter/brighter
        float doppler = clamp(1.0 - p.x * 0.62, 0.55, 1.55);

        vec3 hotCore = vec3(1.0, 0.95, 0.86);
        vec3 cyanPlasma = vec3(0.42, 0.91, 1.0);
        vec3 violetPlasma = vec3(0.68, 0.34, 0.98);
        vec3 amberEdge = vec3(1.0, 0.56, 0.24);

        vec3 diskCol = mix(violetPlasma, amberEdge, smoothstep(0.25, 0.85, spiral));
        diskCol = mix(diskCol, cyanPlasma, smoothstep(0.15, 0.85, -p.x * 0.6 + 0.35) * 0.55);
        diskCol = mix(diskCol, hotCore, smoothstep(0.55, 0.28, dr));

        vec3 archCol = mix(violetPlasma, hotCore, smoothstep(0.42, 0.26, r));
        archCol = mix(archCol, cyanPlasma, 0.25);

        vec3 glow = diskCol * disk * doppler * 1.45
                  + archCol * lensingArch * doppler * 1.05
                  + mix(hotCore, cyanPlasma, 0.25) * photon * doppler;

        float halo = exp(-pow((r - 0.36) / 0.26, 2.0)) * 0.32;
        glow += violetPlasma * halo;

        // Front half of equatorial disk crosses IN FRONT of the event horizon shadow!
        float frontDisk = disk * smoothstep(0.02, -0.06, p.y) * smoothstep(rs * 0.75, rs * 1.15, abs(p.x) + 0.16);
        vec3 col = mix(glow, vec3(0.01, 0.005, 0.02), shadow * (1.0 - clamp(frontDisk * 1.3, 0.0, 1.0)));
        col += diskCol * frontDisk * doppler * 1.25;

        float edgeFade = 1.0 - smoothstep(0.78, 0.99, r);
        float alpha = clamp((shadow * 0.98 + length(glow) * 0.88) * edgeFade, 0.0, 1.0) * uStrength;

        gl_FragColor = vec4(col, alpha);
      }
    `,
  });

  const blackHole = new THREE.Group();
  const bhQuad = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 5.6), bhMaterial);
  blackHole.add(bhQuad);

  // Swirling relativistic plasma embers spiraling into the event horizon (scaled for mobile GPU)
  const bhPCount = IS_MOBILE ? 110 : 280;
  const bhPos = new Float32Array(bhPCount * 3);
  const bhCols = new Float32Array(bhPCount * 3);
  const bhAngles = new Float32Array(bhPCount);
  const bhRadii = new Float32Array(bhPCount);
  const bhYOff = new Float32Array(bhPCount);
  const cTmp = new THREE.Color();
  for (let i = 0; i < bhPCount; i++) {
    bhAngles[i] = Math.random() * Math.PI * 2;
    bhRadii[i] = 0.75 + Math.random() * 2.1;
    bhYOff[i] = (Math.random() - 0.5) * 0.32;
    bhPos[i * 3] = Math.cos(bhAngles[i]) * bhRadii[i];
    bhPos[i * 3 + 1] = bhYOff[i];
    bhPos[i * 3 + 2] = Math.sin(bhAngles[i]) * bhRadii[i];
    cTmp.setHex(i % 3 === 0 ? 0xfef08a : i % 3 === 1 ? 0x67e8f9 : 0xc084fc);
    bhCols[i * 3] = cTmp.r;
    bhCols[i * 3 + 1] = cTmp.g;
    bhCols[i * 3 + 2] = cTmp.b;
  }
  const bhPGeo = new THREE.BufferGeometry();
  bhPGeo.setAttribute('position', new THREE.BufferAttribute(bhPos, 3));
  bhPGeo.setAttribute('color', new THREE.BufferAttribute(bhCols, 3));
  const bhParticles = new THREE.Points(
    bhPGeo,
    new THREE.PointsMaterial({
      size: 0.055,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  bhParticles.rotation.x = Math.PI * 0.39;
  bhParticles.rotation.z = -0.19;
  blackHole.add(bhParticles);

  blackHole.scale.setScalar(0.001);
  blackHole.visible = false;
  pScene.add(blackHole);

  // ---- D. Photorealistic 3D FBM GLSL Planet Shaders (Zero UV Seams, True Night Terminator & Fresnel Atmo!) ----
  function makeAtmosphere(radius, hexColor, intensity = 0.72) {
    const col = new THREE.Color(hexColor);
    return new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.13, 40, 40),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide,
        uniforms: { uColor: { value: col }, uIntensity: { value: intensity } },
        vertexShader: `
          varying vec3 vNormal;
          varying vec3 vViewDir;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vNormal = normalize(normalMatrix * normal);
            vViewDir = normalize(-mv.xyz);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          varying vec3 vNormal;
          varying vec3 vViewDir;
          uniform vec3 uColor;
          uniform float uIntensity;
          void main() {
            float d = clamp(dot(vNormal, -vViewDir), 0.0, 1.0);
            float rim = pow(1.0 - d, 4.2) * smoothstep(0.0, 0.35, d);
            gl_FragColor = vec4(uColor * (1.5 * uIntensity), rim * uIntensity);
          }
        `,
      })
    );
  }

  function makeRealisticPlanetMaterial(typeIndex, atmoHex) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uType: { value: typeIndex },
        uSunDir: { value: new THREE.Vector3(0.75, 0.45, 0.65).normalize() },
        uAtmoCol: { value: new THREE.Color(atmoHex) },
      },
      vertexShader: `
        varying vec3 vLocalPos;
        varying vec3 vWorldNormal;
        varying vec3 vViewDir;
        void main() {
          vLocalPos = normalize(position);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vWorldNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        precision highp float;
        varying vec3 vLocalPos;
        varying vec3 vWorldNormal;
        varying vec3 vViewDir;
        uniform float uTime;
        uniform float uType;
        uniform vec3 uSunDir;
        uniform vec3 uAtmoCol;

        float hash(vec3 p) {
          p = fract(p * 0.3183099 + 0.1);
          p *= 17.0;
          return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
        }
        float noise(vec3 x) {
          vec3 i = floor(x);
          vec3 f = fract(x);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
                mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
            mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
                mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
            f.z
          );
        }
        float fbm(vec3 p) {
          float v = 0.0;
          float a = 0.52;
          for (int i = 0; i < ${IS_MOBILE ? 3 : 5}; i++) {
            v += a * noise(p);
            p = p * 2.04 + vec3(13.1, 7.7, 5.3);
            a *= 0.5;
          }
          return v;
        }

        void main() {
          vec3 p = vLocalPos;
          vec3 n = normalize(vWorldNormal);
          vec3 v = normalize(vViewDir);
          float ndl = dot(n, uSunDir);
          float day = smoothstep(-0.18, 0.72, ndl);
          float fresnel = pow(1.0 - max(dot(n, v), 0.0), 3.4);

          vec3 albedo = vec3(0.5);
          vec3 emissive = vec3(0.0);
          float spec = 0.0;

          if (uType < 0.5) {
            // 0: Saturnus - Banded Cosmic Gas Giant with turbulent storm eddies
            float turb = fbm(p * 3.8 + vec3(uTime * 0.04, 0.0, 0.0));
            float band = sin((p.y * 12.0 + turb * 3.2)) * 0.5 + 0.5;
            float fine = fbm(vec3(p.x * 4.0, p.y * 16.0 + turb * 2.2, p.z * 4.0));
            vec3 c1 = vec3(0.18, 0.11, 0.34);
            vec3 c2 = vec3(0.52, 0.32, 0.76);
            vec3 c3 = vec3(0.88, 0.72, 0.54);
            vec3 c4 = vec3(0.98, 0.90, 0.78);
            albedo = mix(c1, c2, smoothstep(0.1, 0.55, band));
            albedo = mix(albedo, c3, smoothstep(0.42, 0.82, fine));
            albedo = mix(albedo, c4, smoothstep(0.75, 0.95, band * fine));
          } else if (uType < 1.5) {
            // 1: Vulcan - Dark volcanic basalt crust with glowing molten lava rifts
            float rock = fbm(p * 4.2);
            float crack = abs(fbm(p * 5.8 + vec3(rock * 1.4)) - 0.5);
            float lava = 1.0 - smoothstep(0.015, 0.065, crack);
            albedo = mix(vec3(0.07, 0.05, 0.09), vec3(0.22, 0.14, 0.18), rock);
            vec3 lavaCol = mix(vec3(0.98, 0.25, 0.04), vec3(1.0, 0.88, 0.35), smoothstep(0.45, 0.95, lava));
            emissive = lavaCol * lava * (1.35 + 0.25 * sin(uTime * 2.5 + rock * 8.0));
          } else if (uType < 2.5) {
            // 2: Terra Nova - Deep sapphire oceans, fractal continents, specular glint & drifting clouds
            float h = fbm(p * 3.1 + vec3(2.4, -1.2, 0.8));
            float land = smoothstep(0.49, 0.54, h);
            vec3 ocean = mix(vec3(0.03, 0.14, 0.34), vec3(0.06, 0.36, 0.62), smoothstep(0.22, 0.5, h));
            vec3 ground = mix(vec3(0.10, 0.42, 0.28), vec3(0.58, 0.48, 0.30), smoothstep(0.56, 0.75, h));
            ground = mix(ground, vec3(0.92, 0.95, 0.98), smoothstep(0.74, 0.84, h + abs(p.y) * 0.32));
            albedo = mix(ocean, ground, land);
            // Drifting volumetric clouds
            float clouds = smoothstep(0.52, 0.74, fbm(p * 4.6 + vec3(uTime * 0.06, 0.0, -uTime * 0.03)));
            albedo = mix(albedo, vec3(0.96, 0.98, 1.0), clouds * 0.82);
            // Ocean sun specular glint
            vec3 halfV = normalize(uSunDir + v);
            spec = pow(max(dot(n, halfV), 0.0), 42.0) * (1.0 - land) * (1.0 - clouds) * 0.9;
          } else if (uType < 3.5) {
            // 3: Neptunis - Cryogenic sapphire-cyan ice giant with storm bands
            float turb = fbm(p * 3.4 - vec3(uTime * 0.05, 0.0, 0.0));
            float band = sin(p.y * 10.0 + turb * 2.6) * 0.5 + 0.5;
            albedo = mix(vec3(0.07, 0.16, 0.46), vec3(0.08, 0.56, 0.86), band);
            albedo = mix(albedo, vec3(0.52, 0.92, 0.99), smoothstep(0.55, 0.88, turb));
            albedo = mix(albedo, vec3(0.38, 0.28, 0.86), smoothstep(0.65, 0.95, abs(p.y)));
          } else {
            // 4: Obsidian Core - Dark metallic shattered planetoid with glowing violet crystal veins
            float crag = fbm(p * 4.8);
            float vein = 1.0 - smoothstep(0.012, 0.055, abs(fbm(p * 6.2 + vec3(crag)) - 0.5));
            albedo = mix(vec3(0.05, 0.04, 0.09), vec3(0.18, 0.14, 0.28), crag);
            vec3 veinCol = mix(vec3(0.66, 0.33, 0.98), vec3(0.40, 0.91, 0.98), crag);
            emissive = veinCol * vein * 1.4;
            vec3 halfV = normalize(uSunDir + v);
            spec = pow(max(dot(n, halfV), 0.0), 28.0) * 0.55;
          }

          // Realistic cosmic lighting: bright sunlit crescent + deep shadow night side + subtle violet rim fill
          vec3 col = albedo * (0.09 + 0.98 * day) + vec3(spec * day) + emissive;
          col += uAtmoCol * fresnel * (0.28 + 0.85 * day);

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }

  function makeRingTexture(innerHex, outerHex) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 32;
    const ctx = c.getContext('2d');
    for (let x = 0; x < 512; x++) {
      const u = x / 512;
      const gap = (u > 0.56 && u < 0.63) || (u > 0.28 && u < 0.31) ? 0.08 : 1.0;
      const band = 0.45 + 0.55 * Math.sin(u * 95) * Math.cos(u * 29);
      const edge = Math.sin(u * Math.PI);
      const a = Math.max(0, Math.min(1, edge * gap * (0.45 + 0.55 * band)));
      ctx.fillStyle = u < 0.5 ? innerHex : outerHex;
      ctx.globalAlpha = a * 0.85;
      ctx.fillRect(x, 0, 1, 32);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // ---- E. 6 BIG Interactive 3D Cosmic Models Orbiting "OSWALDO GRACIAS" ----
  const PLANET_DEFS = [
    {
      label: '01 // SATURNUS · RINGED GAS GIANT',
      type: 'gas_giant',
      typeIdx: 0,
      desk: [-5.85, 2.25, -0.4],
      mob: [-1.85, 3.05, -0.5],
      radius: 1.04,
      atmo: 0xc084fc,
      streamHex: 0xf6d6a8,
      hasRings: true,
    },
    {
      label: '02 // VULCAN · MOLTEN EXOPLANET',
      type: 'lava',
      typeIdx: 1,
      desk: [5.85, 2.25, -0.4],
      mob: [1.85, 3.05, -0.5],
      radius: 1.02,
      atmo: 0xf97316,
      streamHex: 0xfb923c,
    },
    {
      label: '03 // TERRA NOVA · OCEANIC BIOSPHERE',
      type: 'terra',
      typeIdx: 2,
      desk: [-5.85, -2.05, -0.2],
      mob: [-1.85, -2.35, -0.5],
      radius: 1.08,
      atmo: 0x38bdf8,
      streamHex: 0x67e8f9,
      hasMoon: true,
    },
    {
      label: '04 // NEPTUNIS · CRYOGENIC ICE GIANT',
      type: 'ice_giant',
      typeIdx: 3,
      desk: [5.85, -2.05, -0.2],
      mob: [1.85, -2.35, -0.5],
      radius: 1.04,
      atmo: 0x67e8f9,
      streamHex: 0x818cf8,
      hasIceRing: true,
    },
    {
      label: '05 // OBSIDIAN CORE · SHATTERED PLANETOID',
      type: 'obsidian',
      typeIdx: 4,
      desk: [-2.35, 3.3, -1.0],
      mob: [0, 3.9, -1.0],
      radius: 0.82,
      atmo: 0xa855f7,
      streamHex: 0xc084fc,
      hasAsteroids: true,
    },
    {
      label: '06 // AETHER · DYSON ASTROLABE',
      type: 'dyson',
      typeIdx: 5,
      desk: [2.35, 3.3, -1.0],
      mob: [0, -3.15, -1.0],
      radius: 0.86,
      atmo: 0x67e8f9,
      streamHex: 0xe879f9,
    },
  ];

  const preModels = [];
  const hitTargets = [];
  const planetShaders = [];

  PLANET_DEFS.forEach((def, idx) => {
    const group = new THREE.Group();
    const bodyGroup = new THREE.Group();
    group.add(bodyGroup);
    pScene.add(group);

    const hitMesh = new THREE.Mesh(
      new THREE.SphereGeometry(def.radius * 1.38, 12, 12),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitMesh.userData.modelIdx = idx;
    group.add(hitMesh);
    hitTargets.push(hitMesh);

    const extras = [];

    if (def.type === 'dyson') {
      const core = new THREE.Mesh(
        new THREE.IcosahedronGeometry(def.radius * 0.56, 4),
        new THREE.MeshPhysicalMaterial({
          color: 0xc084fc,
          emissive: 0x7e22ce,
          emissiveIntensity: 1.35,
          metalness: 0.4,
          roughness: 0.15,
          clearcoat: 1.0,
        })
      );
      bodyGroup.add(core, makeAtmosphere(def.radius * 0.65, 0xc084fc, 0.95));
      const r1 = new THREE.Mesh(
        new THREE.TorusGeometry(def.radius * 0.88, 0.052, 20, 80),
        new THREE.MeshPhysicalMaterial({ color: 0xe9d5ff, metalness: 0.96, roughness: 0.12, clearcoat: 1.0 })
      );
      const r2 = new THREE.Mesh(
        new THREE.TorusGeometry(def.radius * 1.08, 0.04, 20, 80),
        new THREE.MeshPhysicalMaterial({ color: 0x67e8f9, metalness: 0.92, roughness: 0.15, emissive: 0x0891b2, emissiveIntensity: 0.45 })
      );
      const r3 = new THREE.Mesh(
        new THREE.TorusGeometry(def.radius * 1.24, 0.03, 16, 80),
        new THREE.MeshPhysicalMaterial({ color: 0xf59e0b, metalness: 0.95, roughness: 0.14 })
      );
      r1.rotation.x = 0.7;
      r2.rotation.y = 0.9;
      r3.rotation.z = 0.4;
      bodyGroup.add(r1, r2, r3);
      extras.push(r1, r2, r3);
    } else {
      const pMat = makeRealisticPlanetMaterial(def.typeIdx, def.atmo);
      planetShaders.push(pMat);
      const segs = IS_MOBILE ? 28 : 56;
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(def.radius, segs, segs), pMat);
      bodyGroup.add(sphere, makeAtmosphere(def.radius, def.atmo, 0.8));

      if (def.hasRings) {
        const ringGeo = new THREE.RingGeometry(def.radius * 1.28, def.radius * 2.15, 96);
        const pos = ringGeo.attributes.position;
        const uv = ringGeo.attributes.uv;
        for (let i = 0; i < pos.count; i++) {
          const d = Math.hypot(pos.getX(i), pos.getY(i));
          uv.setXY(i, (d - def.radius * 1.28) / (def.radius * 0.87), 0.5);
        }
        const ring = new THREE.Mesh(
          ringGeo,
          new THREE.MeshBasicMaterial({
            map: makeRingTexture('#f6d6a8', '#a855f7'),
            transparent: true,
            opacity: 0.88,
            side: THREE.DoubleSide,
            depthWrite: false,
          })
        );
        ring.rotation.x = Math.PI * 0.39;
        ring.rotation.y = 0.22;
        bodyGroup.add(ring);
      }

      if (def.hasIceRing) {
        const ringGeo = new THREE.RingGeometry(def.radius * 1.26, def.radius * 1.75, 80);
        const pos = ringGeo.attributes.position;
        const uv = ringGeo.attributes.uv;
        for (let i = 0; i < pos.count; i++) {
          const d = Math.hypot(pos.getX(i), pos.getY(i));
          uv.setXY(i, (d - def.radius * 1.26) / (def.radius * 0.49), 0.5);
        }
        const ring = new THREE.Mesh(
          ringGeo,
          new THREE.MeshBasicMaterial({
            map: makeRingTexture('#67e8f9', '#818cf8'),
            transparent: true,
            opacity: 0.72,
            side: THREE.DoubleSide,
            depthWrite: false,
          })
        );
        ring.rotation.x = Math.PI * 0.44;
        ring.rotation.y = -0.3;
        bodyGroup.add(ring);
      }

      if (def.hasMoon) {
        const moonPivot = new THREE.Group();
        const moon = new THREE.Mesh(
          new THREE.SphereGeometry(def.radius * 0.22, 24, 24),
          new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.8, metalness: 0.1 })
        );
        moon.position.set(def.radius * 1.55, 0.2, 0);
        moonPivot.add(moon);
        bodyGroup.add(moonPivot);
        extras.push(moonPivot);
      }

      if (def.hasAsteroids) {
        const belt = new THREE.Group();
        const rockMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7, roughness: 0.35 });
        for (let a = 0; a < 14; a++) {
          const ang = (a / 14) * Math.PI * 2;
          const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.06 + (a % 3) * 0.03, 0), rockMat);
          const dist = def.radius * (1.35 + (a % 3) * 0.16);
          rock.position.set(Math.cos(ang) * dist, (Math.random() - 0.5) * 0.28, Math.sin(ang) * dist);
          belt.add(rock);
        }
        belt.rotation.x = 0.45;
        bodyGroup.add(belt);
        extras.push(belt);
      }
    }

    preModels.push({
      group,
      bodyGroup,
      extras,
      def,
      base: new THREE.Vector3(...def.desk),
      scale: 1,
      spinBoost: 0,
      absorbPulse: 0,
      tidalStretch: 0,
    });
  });

  // ---- F. Real Tidal Disruption Matter Streams (Planets -> Black Hole!) ----
  const STREAM_PER_PLANET = IS_MOBILE ? 24 : 80;
  const TOTAL_STREAM = STREAM_PER_PLANET * preModels.length;
  const stPos = new Float32Array(TOTAL_STREAM * 3);
  const stCols = new Float32Array(TOTAL_STREAM * 3);
  const stProg = new Float32Array(TOTAL_STREAM);
  const stSpread = new Float32Array(TOTAL_STREAM);
  const stSpeed = new Float32Array(TOTAL_STREAM);

  preModels.forEach((m, pIdx) => {
    const col = new THREE.Color(m.def.streamHex);
    for (let j = 0; j < STREAM_PER_PLANET; j++) {
      const idx = pIdx * STREAM_PER_PLANET + j;
      stProg[idx] = Math.random();
      stSpread[idx] = (Math.random() - 0.5) * 0.55;
      stSpeed[idx] = 0.009 + Math.random() * 0.012;
      stCols[idx * 3] = col.r;
      stCols[idx * 3 + 1] = col.g;
      stCols[idx * 3 + 2] = col.b;
    }
  });
  const streamGeo = new THREE.BufferGeometry();
  streamGeo.setAttribute('position', new THREE.BufferAttribute(stPos, 3));
  streamGeo.setAttribute('color', new THREE.BufferAttribute(stCols, 3));
  const streamMat = new THREE.PointsMaterial({
    size: 0.075,
    vertexColors: true,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const tidalStreams = new THREE.Points(streamGeo, streamMat);
  pScene.add(tidalStreams);

  // Ambient deep-space starfield
  const sCount = IS_MOBILE ? 75 : 200;
  const sPos = new Float32Array(sCount * 3);
  for (let i = 0; i < sCount; i++) {
    sPos[i * 3] = (Math.random() - 0.5) * 24;
    sPos[i * 3 + 1] = (Math.random() - 0.5) * 14;
    sPos[i * 3 + 2] = (Math.random() - 0.5) * 8 - 3;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({ color: 0xe9d5ff, size: 0.055, transparent: true, opacity: 0.65 })
  );
  pScene.add(stars);

  // ---- G. Pointer, Black-Hole Hover State, and Raycaster for the 6 Planets ----
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2(99, 99);
  const pointerPx = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5 };
  const smoothBhPx = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5 };
  let overText = false;
  let bhStrength = 0;
  let lastInteraction = 0;
  let hoveredModelIdx = -1;
  let activeAbsorbIdx = -1;

  bhTextEl.addEventListener('pointerenter', (e) => {
    overText = true;
    pointerPx.x = e.clientX;
    pointerPx.y = e.clientY;
    smoothBhPx.x = e.clientX;
    smoothBhPx.y = e.clientY;
    lastInteraction = performance.now();
    if (tagEl) tagEl.textContent = 'EVENT HORIZON ACTIVE · TIDAL DISRUPTION IN PROGRESS';
  });
  bhTextEl.addEventListener('pointerleave', () => {
    overText = false;
    if (tagEl && hoveredModelIdx === -1) {
      tagEl.textContent = 'HOVER NAME FOR BLACK HOLE · CLICK ANY PLANET TO ABSORB';
    }
  });
  // Smooth mobile touch support for dragging the Black Hole over OSWALDO GRACIAS
  bhTextEl.addEventListener('touchstart', (e) => {
    const touch = e.touches[0];
    if (!touch) return;
    overText = true;
    pointerPx.x = touch.clientX;
    pointerPx.y = touch.clientY;
    smoothBhPx.x = touch.clientX;
    smoothBhPx.y = touch.clientY;
    lastInteraction = performance.now();
    if (tagEl) tagEl.textContent = 'EVENT HORIZON ACTIVE · LIFT FINGER TO RESTORE';
  }, { passive: true });
  bhTextEl.addEventListener('touchmove', (e) => {
    const touch = e.touches[0];
    if (!touch) return;
    pointerPx.x = touch.clientX;
    pointerPx.y = touch.clientY;
    lastInteraction = performance.now();
  }, { passive: true });
  bhTextEl.addEventListener('touchend', () => {
    overText = false;
    if (tagEl && hoveredModelIdx === -1) {
      tagEl.textContent = 'TOUCH NAME FOR BLACK HOLE · TAP ANY PLANET TO ABSORB';
    }
  }, { passive: true });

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
      tagEl.textContent = `${preModels[hoveredModelIdx].def.label} — CLICK FOR TIDAL ABSORPTION`;
    } else if (!overText && tagEl) {
      tagEl.textContent = 'HOVER NAME FOR BLACK HOLE · CLICK ANY PLANET TO ABSORB';
    }
  };

  const onPointerDown = () => {
    lastInteraction = performance.now();
    if (hoveredModelIdx >= 0) {
      preModels[hoveredModelIdx].spinBoost += 0.35;
      preModels[hoveredModelIdx].absorbPulse = 1.0;
      activeAbsorbIdx = hoveredModelIdx;
      if (tagEl) tagEl.textContent = `TIDAL DISRUPTION // ${preModels[hoveredModelIdx].def.label}`;
    } else {
      preModels.forEach((m) => (m.spinBoost += 0.14));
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
      const pos = isMob ? m.def.mob : m.def.desk;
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
    if (document.hidden) {
      rafId = requestAnimationFrame(renderLoader);
      return;
    }
    const t = now * 0.001;
    bhUniforms.uTime.value = t;
    planetShaders.forEach((mat) => {
      mat.uniforms.uTime.value = t;
    });

    smoothBhPx.x += (pointerPx.x - smoothBhPx.x) * 0.22;
    smoothBhPx.y += (pointerPx.y - smoothBhPx.y) * 0.22;

    let maxPulse = 0;
    preModels.forEach((m) => {
      m.absorbPulse *= 0.965;
      if (m.absorbPulse > maxPulse) maxPulse = m.absorbPulse;
    });

    // 1. Update Gargantua Black Hole Singularity
    const targetBH = overText ? 1.0 : maxPulse > 0.08 ? Math.min(1.0, maxPulse * 1.2) : 0.0;
    bhStrength += (targetBH - bhStrength) * 0.1;
    bhUniforms.uStrength.value = bhStrength;
    bhGlowLight.intensity = bhStrength * 52;

    if (overText) {
      const wPos = screenToWorldAtZ0(smoothBhPx.x, smoothBhPx.y);
      blackHole.position.x += (wPos.x - blackHole.position.x) * 0.16;
      blackHole.position.y += (wPos.y - blackHole.position.y) * 0.16;
    } else {
      blackHole.position.x += (0 - blackHole.position.x) * 0.1;
      blackHole.position.y += (0 - blackHole.position.y) * 0.1;
    }
    blackHole.position.z = 0.7;
    bhGlowLight.position.copy(blackHole.position);

    const bhScale = 0.001 + bhStrength * 1.18;
    blackHole.scale.setScalar(bhScale);
    blackHole.visible = bhScale > 0.025;

    if (blackHole.visible) {
      const arr = bhPGeo.attributes.position.array;
      for (let i = 0; i < bhPCount; i++) {
        bhAngles[i] += 0.028 + 0.085 / (bhRadii[i] * bhRadii[i]);
        bhRadii[i] -= 0.014;
        if (bhRadii[i] < 0.56) bhRadii[i] = 2.4 + Math.random() * 0.5;
        arr[i * 3] = Math.cos(bhAngles[i]) * bhRadii[i];
        arr[i * 3 + 1] = bhYOff[i] * (bhRadii[i] / 2.2);
        arr[i * 3 + 2] = Math.sin(bhAngles[i]) * bhRadii[i];
      }
      bhPGeo.attributes.position.needsUpdate = true;
    }

    // 2. Real Physical Tidal Spaghettification & Event Horizon Absorption on 2D "OSWALDO GRACIAS"
    const gravRadius = Math.min(340, window.innerWidth * 0.34);
    const horizonRadius = 62;
    chars.forEach((c) => {
      let tx = 0, ty = 0, tStretch = 1, tSqueeze = 1, tOpacity = 1, tGlow = 0;

      if (overText) {
        const rect = c.el.getBoundingClientRect();
        const restX = rect.left + rect.width * 0.5 - c.x;
        const restY = rect.top + rect.height * 0.5 - c.y;
        const dx = smoothBhPx.x - restX;
        const dy = smoothBhPx.y - restY;
        const dist = Math.hypot(dx, dy);

        if (dist < gravRadius) {
          const norm = 1 - dist / gravRadius;
          const force = norm * norm;
          const radAng = Math.atan2(dy, dx);
          c.angle = radAng;

          const pull = force * 0.78;
          const swirl = force * (1 - norm * 0.45) * 44;
          tx = dx * pull - Math.sin(radAng) * swirl;
          ty = dy * pull + Math.cos(radAng) * swirl;

          // TRUE TIDAL SPAGHETTIFICATION: elongate along the radial vector toward the black hole!
          tStretch = 1 + force * 1.15;
          tSqueeze = Math.max(0.24, 1 - force * 0.68);
          tGlow = force;

          // Event Horizon Consumption: shrink & darken smoothly into the shadow
          if (dist < horizonRadius) {
            const consume = 1 - dist / horizonRadius;
            tOpacity = Math.max(0.08, 1 - consume * 0.92);
            tStretch *= 1 - consume * 0.45;
            tSqueeze *= 1 - consume * 0.45;
          }
        }
      }

      const stiff = overText ? 0.14 : 0.2;
      const damp = overText ? 0.74 : 0.68;
      c.vx = (c.vx + (tx - c.x) * stiff) * damp;
      c.vy = (c.vy + (ty - c.y) * stiff) * damp;
      c.x += c.vx;
      c.y += c.vy;
      const rRate = overText ? 0.14 : 0.24;
      c.stretch += (tStretch - c.stretch) * rRate;
      c.squeeze += (tSqueeze - c.squeeze) * rRate;
      c.opacity += (tOpacity - c.opacity) * rRate;
      c.glow += (tGlow - c.glow) * rRate;

      const active = Math.abs(c.x) > 0.12 || Math.abs(c.y) > 0.12 || Math.abs(c.stretch - 1) > 0.008 || c.opacity < 0.99;
      if (active) {
        const deg = (c.angle * 180) / Math.PI;
        c.el.style.transform = `translate3d(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px, 0) rotate(${deg.toFixed(1)}deg) scale(${c.stretch.toFixed(3)}, ${c.squeeze.toFixed(3)}) rotate(${(-deg).toFixed(1)}deg)`;
        c.el.style.opacity = c.opacity.toFixed(3);
        c.el.style.filter = c.glow > 0.06
          ? `drop-shadow(0 0 ${(c.glow * 14).toFixed(1)}px rgba(168,85,247,0.85)) drop-shadow(${(c.x * 0.06).toFixed(1)}px 0 ${(c.glow * 8).toFixed(1)}px rgba(103,232,249,0.75))`
          : '';
      } else {
        c.el.style.transform = '';
        c.el.style.opacity = '';
        c.el.style.filter = '';
      }
    });

    // 3. Update 6 BIG Planets (Gravity Pull + Tidal Elongation + Absorption Streams!)
    const isMob = window.innerWidth < 760;
    preModels.forEach((m, i) => {
      const isHov = i === hoveredModelIdx;
      m.spinBoost *= 0.94;
      const pullFactor = Math.max(overText ? bhStrength * 0.22 : 0, m.absorbPulse * 0.48);

      const targetScale = (isMob ? 0.68 : 1.0) * (isHov ? 1.18 : 1.0) * (1 - m.absorbPulse * 0.22);
      m.scale += (targetScale - m.scale) * 0.12;
      m.group.scale.setScalar(m.scale);

      const pullX = (blackHole.position.x - m.base.x) * pullFactor;
      const pullY = (blackHole.position.y - m.base.y) * pullFactor;

      m.group.position.x += (m.base.x + pullX - m.group.position.x) * 0.1;
      m.group.position.y += (m.base.y + pullY + Math.sin(t * 1.15 + i * 1.3) * 0.18 - m.group.position.y) * 0.1;
      m.group.position.z = m.base.z + (isHov ? 0.75 : 0);

      const targetTidal = Math.max(overText ? bhStrength * 0.12 : 0, m.absorbPulse * 0.34);
      m.tidalStretch += (targetTidal - m.tidalStretch) * 0.12;
      m.bodyGroup.scale.set(1 + m.tidalStretch, 1 - m.tidalStretch * 0.35, 1 - m.tidalStretch * 0.35);

      m.bodyGroup.rotation.y += (isHov ? 0.025 : 0.0065) + m.spinBoost + m.absorbPulse * 0.06;
      m.extras.forEach((ex, exIdx) => {
        ex.rotation.y += (exIdx % 2 === 0 ? 0.018 : -0.014) + m.spinBoost * 0.5;
        ex.rotation.x += exIdx === 0 ? 0.008 : -0.006;
      });
    });

    // 4. Update Curved Keplerian Tidal Matter Streams (Planets -> Black Hole Accretion Disk!)
    const streamIntensity = Math.max(bhStrength, maxPulse);
    streamMat.opacity = streamIntensity * 0.92;
    tidalStreams.visible = streamIntensity > 0.03;

    if (tidalStreams.visible) {
      const sArr = streamGeo.attributes.position.array;
      const bhX = blackHole.position.x;
      const bhY = blackHole.position.y;
      const bhZ = blackHole.position.z;

      preModels.forEach((m, pIdx) => {
        const px = m.group.position.x;
        const py = m.group.position.y;
        const pz = m.group.position.z;
        const dx = bhX - px;
        const dy = bhY - py;
        const perpX = -dy * 0.36;
        const perpY = dx * 0.36;
        const speedBoost = 1 + (pIdx === activeAbsorbIdx ? m.absorbPulse * 2.4 : 0);

        for (let j = 0; j < STREAM_PER_PLANET; j++) {
          const idx = pIdx * STREAM_PER_PLANET + j;
          stProg[idx] += stSpeed[idx] * speedBoost;
          if (stProg[idx] > 1.0) stProg[idx] -= 1.0;

          const u = stProg[idx];
          const inv = 1 - u;
          const cx = (px + bhX) * 0.5 + perpX;
          const cy = (py + bhY) * 0.5 + perpY;
          const swirlR = (1 - u) * 0.25 + u * 0.42;
          const swirlA = u * 9.0 + j * 0.4 + t * 4.2;

          const bx = inv * inv * px + 2 * inv * u * cx + u * u * bhX + Math.cos(swirlA) * swirlR * Math.sin(u * Math.PI);
          const by = inv * inv * py + 2 * inv * u * cy + u * u * bhY + Math.sin(swirlA) * swirlR * Math.sin(u * Math.PI);
          const bz = pz * inv + bhZ * u + stSpread[idx] * inv * 0.6;

          sArr[idx * 3] = bx;
          sArr[idx * 3 + 1] = by;
          sArr[idx * 3 + 2] = bz;
        }
      });
      streamGeo.attributes.position.needsUpdate = true;
    }

    stars.rotation.z = t * 0.015;
    pRenderer.render(pScene, pCamera);
    rafId = requestAnimationFrame(renderLoader);
  }
  rafId = requestAnimationFrame(renderLoader);

  return {
    isInteracting: () => overText || hoveredModelIdx >= 0 || (performance.now() - lastInteraction < 2200),
    stop() {
      running = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('resize', resizeP);
      pPmrem.dispose();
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
  const dpr = Math.min(window.devicePixelRatio || 1, IS_MOBILE ? 1.25 : 2);
  const pw = Math.round(window.innerWidth * dpr);
  const ph = Math.round(window.innerHeight * dpr);
  if (seqCanvas.width !== pw || seqCanvas.height !== ph) {
    seqCanvas.width = pw;
    seqCanvas.height = ph;
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = IS_MOBILE ? 'medium' : 'high';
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

  // On mobile, load every 4th frame (creator: 60f) or 5th frame (battle: 54f)
  // and downscale ImageBitmap to 720px wide -> 4-5x less data & 13x less GPU RAM!
  const stride = IS_MOBILE ? (key === 'battle' ? 5 : 4) : 1;
  const indices = [];
  for (let i = 0; i < reel.total; i += stride) indices.push(i);
  if (indices[indices.length - 1] !== reel.total - 1) indices.push(reel.total - 1);

  let count = 0;
  const totalToLoad = indices.length;
  const paint = () => {
    if (!showUI) return;
    const pct = Math.min(100, Math.round((count / totalToLoad) * 100));
    preloaderFill.style.width = `${pct}%`;
    preloaderPercent.textContent = `${pct}%`;
  };

  const loadOne = async (frameIdx) => {
    const res = await fetch(reel.url(frameIdx + 1), { cache: 'force-cache' });
    if (!res.ok) return;
    const blob = await res.blob();
    if (IS_MOBILE) {
      try {
        cache[frameIdx] = await createImageBitmap(blob, { resizeWidth: 720, resizeQuality: 'medium' });
      } catch (_) {
        cache[frameIdx] = await createImageBitmap(blob);
      }
    } else {
      cache[frameIdx] = await createImageBitmap(blob);
    }
  };

  try { await loadOne(indices[0]); count = 1; paint(); if (key === activeReel) drawSeqFrame(0); } catch (_) {}

  let nextPos = 1;
  const concurrency = IS_MOBILE ? 4 : 12;
  const worker = async () => {
    while (nextPos < totalToLoad) {
      const idx = indices[nextPos++];
      try { await loadOne(idx); } catch (_) {}
      count++;
      paint();
    }
  };
  await Promise.all(Array.from({ length: concurrency }, worker));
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
const renderer = new THREE.WebGLRenderer({ canvas: threeCanvas, alpha: true, antialias: !IS_MOBILE, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, IS_MOBILE ? 1.15 : 1.85));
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
const deferredGLTFs = [];
function createFreeGLTF(url, anchorId, opts) {
  const group = new THREE.Group();
  scene.add(group);
  deferredGLTFs.push(() => {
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
  });
  return { group, el: document.getElementById(anchorId), ...opts };
}

// 3 Static-Anchor Poly Haven Models (Marble Bust matched to Profile card height, Video Camera, Bigger Brass Compass)
const freeModels = [
  createFreeGLTF('models/marble_bust_01/marble_bust_01_1k.gltf', 'anchor-bust', { scaleMult: 1.16, matchHeight: true, spinSpeed: 0.35, baseYRot: -0.25 }),
  createFreeGLTF('models/vintage_video_camera/vintage_video_camera_1k.gltf', 'anchor-camera', { scaleMult: 0.84, spinSpeed: 0.45, baseYRot: 0.55 }),
  createFreeGLTF('models/seadogs_compass/seadogs_compass_1k.gltf', 'anchor-compass', { scaleMult: 1.18, spinSpeed: 0.5, baseYRot: 0.2, tiltX: 0.52 }),
];

// Flying Poly Haven Model: Rangefinder Camera
// Flies smoothly from "FROM CONCEPT TO FINAL RENDER." (#anchor-projector) -> "Multi-Disciplinary Approach" (#anchor-camera-classic) on scroll!
const flyingProcessModel = {
  group: new THREE.Group(),
  startEl: document.getElementById('anchor-projector'),
  endEl: document.getElementById('anchor-camera-classic'),
};
scene.add(flyingProcessModel.group);
deferredGLTFs.push(() => {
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
    (err) => console.warn('Camera GLTF warning:', err)
  );
});
let gltfsStarted = false;
function loadPortfolioGLTFs() {
  if (gltfsStarted) return;
  gltfsStarted = true;
  deferredGLTFs.forEach((fn) => fn());
}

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

  // Skip WebGL render pass when all foreground 3D models & logos are off-screen!
  const anyVisible = logoGroup.visible || flyingProcessModel.group.visible || freeModels.some((m) => m.group.visible);
  if (anyVisible) {
    renderer.render(scene, camera);
    lastThreeRendered = true;
  } else if (lastThreeRendered) {
    renderer.clear();
    lastThreeRendered = false;
  }
}
let lastThreeRendered = true;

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
  if (document.hidden) {
    lastTime = now;
    requestAnimationFrame(tick);
    return;
  }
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
    loadPortfolioGLTFs();
    lastTime = performance.now();
    requestAnimationFrame(tick);
    // Only auto-preload the 72MB Battle reel in the background on desktop; on mobile load on-demand when tapped!
    if (!IS_MOBILE) setTimeout(() => preloadReel('battle', false), 1500);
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
