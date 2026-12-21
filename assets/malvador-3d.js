/* ==========================================================================
   MALVADOR v4.1 — PHOTO-REALISTIC THREE.JS 3D FLAGSHIP ENGINE
   - Dark Luxury Rim-Lit Studio HDRI (deep obsidian front face, sharp bevel glints!)
   - Exact 1:1 Obsidian-Top -> Molten-Amber-Bottom Heavy Crystal 30ml Flacon
   - 2K Metallic Gold Warrior Helmet Crest & MALVADOR Front Embossing
   - Solid Outward-Normal Glossy Black Cap (100% covers atomizer when closed, lifts in 3D!)
   - Fine Atomized 3D Perfume Vapor + Sparkling Micro-Droplet Spray Jet
   - 6,000 Electric 3D Depth-Sorted Silver-Platinum Silk Filaments (@webloved frame 08)
   - Centered 3D Optical Fresnel Luminous Glass Chamber (@webloved frame 10/11)
   ========================================================================== */
(() => {
  'use strict';

  const canvas = document.getElementById('stage-3d-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const isMobile = window.innerWidth <= 768;

  /* 1. 2x Retina Renderer */
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.outputEncoding = THREE.sRGBEncoding;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x030305);

  const camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.1, 60);
  camera.position.set(0, 0.06, isMobile ? 8.8 : 6.8);

  /* 2. Dark Luxury RIM-LIT Perfume Studio HDRI (Softboxes at SIDES & BACK ONLY so front obsidian glass stays deep black!) */
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const buildStudioEnv = () => {
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x030305);

    // Narrow razor vertical rim softbox on far LEFT (z = -1.2: carves left bevel without washing front face!)
    const stripL = new THREE.Mesh(
      new THREE.PlaneGeometry(1.4, 12),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(4.8, 4.6, 4.5), side: THREE.DoubleSide })
    );
    stripL.position.set(-9.2, 1.4, -1.2);
    stripL.lookAt(0, 0, 0);
    envScene.add(stripL);

    // Narrow razor vertical rim softbox on far RIGHT (carves right bevel + illuminates brushed gold atomizer!)
    const stripR = new THREE.Mesh(
      new THREE.PlaneGeometry(1.1, 11),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(3.8, 3.9, 4.2), side: THREE.DoubleSide })
    );
    stripR.position.set(9.4, 0.8, -1.0);
    stripR.lookAt(0, 0, 0);
    envScene.add(stripR);

    // High overhead narrow key bar (gives clean top-edge specular highlight on black cap & shoulders!)
    const topBar = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 1.2),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 3.3, 3.2), side: THREE.DoubleSide })
    );
    topBar.position.set(-0.8, 9.5, 0.2);
    topBar.lookAt(0, 0, 0);
    envScene.add(topBar);

    // Warm molten-amber bounce floor strictly below bottle (ignites heavy crystal bottom!)
    const botAmber = new THREE.Mesh(
      new THREE.PlaneGeometry(5.5, 5.5),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 1.3, 0.16), side: THREE.DoubleSide })
    );
    botAmber.position.set(0, -8.5, 0.5);
    botAmber.lookAt(0, 0, 0);
    envScene.add(botAmber);

    const rt = pmrem.fromScene(envScene, 0.04);
    envScene.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) o.material.dispose();
    });
    return rt.texture;
  };
  scene.environment = buildStudioEnv();

  /* Sculpted Direct Lights (Side-Key + Back-Rim + Bottom Amber Core) */
  const keyLight = new THREE.DirectionalLight(0xf6f3ee, 1.45);
  keyLight.position.set(-6.0, 4.2, 2.8);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xe4e8f4, 1.65);
  rimLight.position.set(6.5, 2.5, -3.5);
  scene.add(rimLight);

  const goldAccentLight = new THREE.PointLight(0xffe0a8, 1.8, 8.0);
  goldAccentLight.position.set(-1.4, 1.6, 3.4);
  scene.add(goldAccentLight);

  const amberUnderLight = new THREE.PointLight(0xff7208, 3.8, 7.5);
  amberUnderLight.position.set(0, -1.75, 1.2);
  scene.add(amberUnderLight);

  const nozzleLight = new THREE.PointLight(0xffc970, 0.0, 6.5);
  nozzleLight.position.set(0.5, 1.2, 1.4);
  scene.add(nozzleLight);

  /* 3. Volumetric Diagonal Platinum Spotlight Backdrop Shader */
  const bgUniforms = {
    uTime: { value: 0 },
    uRes: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uBeamStrength: { value: 1.0 },
    uBeamWarmth: { value: 0.03 },
    uBeamShiftX: { value: 0.0 },
    uSprayFlash: { value: 0.0 }
  };

  const bgMat = new THREE.ShaderMaterial({
    depthWrite: false,
    depthTest: false,
    uniforms: bgUniforms,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.9999, 1.0);
      }
    `,
    fragmentShader: `
      precision highp float;
      varying vec2 vUv;
      uniform float uTime;
      uniform vec2 uRes;
      uniform vec2 uMouse;
      uniform float uBeamStrength;
      uniform float uBeamWarmth;
      uniform float uBeamShiftX;
      uniform float uSprayFlash;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
                   mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
      }
      float fbm(vec2 p) {
        float v = 0.0, a = 0.5;
        mat2 r = mat2(0.8, -0.6, 0.6, 0.8);
        for (int i = 0; i < 4; i++) { v += a * noise(p); p = r * p * 2.03 + vec2(13.1, 29.3); a *= 0.5; }
        return v;
      }

      void main() {
        float aspect = uRes.x / max(uRes.y, 1.0);
        vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
        vec3 col = vec3(0.010, 0.010, 0.015);

        // Razor-sharp diagonal volumetric platinum beam on deep obsidian void
        vec2 bp = p - vec2(uBeamShiftX + uMouse.x * 0.045, uMouse.y * 0.025);
        vec2 rayOrigin = vec2(-0.74 * min(aspect, 1.55), 0.78);
        vec2 d = bp - rayOrigin;
        vec2 dir = normalize(vec2(0.70, -0.71));
        float along = dot(d, dir);
        float perp = dot(d, vec2(-dir.y, dir.x));

        float spread = 0.062 + max(along, 0.0) * 0.105;
        float core = exp(-(perp * perp) / (2.0 * spread * spread * 0.52));
        float halo = exp(-(perp * perp) / (2.0 * spread * spread * 1.65));
        float alongFade = smoothstep(-0.08, 0.28, along) * (1.0 - smoothstep(1.12, 2.02, along));

        float wisp = 0.68 + 0.52 * fbm(vec2(bp.x * 2.9 - uTime * 0.055, bp.y * 2.9 + uTime * 0.04));
        float backGlow = exp(-dot(bp * vec2(1.42, 1.32), bp * vec2(1.42, 1.32)) * 5.2) * 0.22;

        vec3 platinum = vec3(0.95, 0.94, 0.93);
        vec3 warmAmber = vec3(0.95, 0.60, 0.24);
        vec3 beamCol = mix(platinum, warmAmber, clamp(uBeamWarmth, 0.0, 0.36));

        col += beamCol * ((core * 0.28 + halo * 0.062) * alongFade * wisp + backGlow) * uBeamStrength;

        if (uSprayFlash > 0.01) {
          vec2 sp = bp - vec2(0.28, 0.14);
          float sm = fbm(sp * 5.2 - vec2(uTime * 0.65, uTime * 0.2));
          col += mix(platinum, warmAmber, 0.68) * exp(-dot(sp * vec2(0.85, 1.25), sp * vec2(0.85, 1.25)) * 3.4) * (0.45 + 0.6 * sm) * uSprayFlash * 0.28;
        }

        col += (hash(vUv * uRes + fract(uTime)) - 0.5) / 255.0;
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  const bgQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bgMat);
  bgQuad.frustumCulled = false;
  bgQuad.renderOrder = -100;
  scene.add(bgQuad);

  /* 3B. Monumental 3D Chiseled Chrome "MALVADOR" Plane Sitting PHYSICALLY BEHIND the 3D Bottle (z = -2.4)! */
  const makeWordmarkPlane = () => {
    const c = document.createElement('canvas');
    c.width = 2048;
    c.height = 384;
    const g = c.getContext('2d');
    const drawWord = () => {
      g.clearRect(0, 0, c.width, c.height);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = '500 220px "Cinzel", Georgia, serif';
      const grad = g.createLinearGradient(0, 75, 0, 310);
      grad.addColorStop(0.00, 'rgba(255, 255, 255, 0.62)');
      grad.addColorStop(0.46, 'rgba(218, 218, 228, 0.25)');
      grad.addColorStop(0.52, 'rgba(72, 74, 84, 0.14)');
      grad.addColorStop(1.00, 'rgba(235, 235, 244, 0.38)');
      g.fillStyle = grad;
      g.strokeStyle = 'rgba(245, 243, 239, 0.24)';
      g.lineWidth = 2;
      // Wide tracked luxury letter spacing
      const letters = 'MALVADOR'.split('');
      const step = 228;
      const startX = c.width / 2 - ((letters.length - 1) * step) / 2;
      letters.forEach((ch, idx) => {
        const lx = startX + idx * step;
        g.fillText(ch, lx, c.height / 2 + 6);
        g.strokeText(ch, lx, c.height / 2 + 6);
      });
      tex.needsUpdate = true;
    };
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    drawWord();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(drawWord);
    }
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 1.0,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(10.6, 2.0), mat);
    mesh.position.set(0, 0.04, -2.4);
    scene.add(mesh);
    return { mesh, mat };
  };
  const wordmark3D = makeWordmarkPlane();

  /* 4. Exact Real Malvador Glass Gradient Texture: DEEP JET-BLACK TOP -> GLOWING MOLTEN-AMBER BOTTOM! */
  const makeGlassGradientTex = () => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 1024;
    const g = c.getContext('2d');
    // Note: Canvas y=0 is TOP of bottle (flipY=true -> v=1.0 maps to Canvas y=0!)
    const grad = g.createLinearGradient(0, 0, 0, c.height);
    grad.addColorStop(0.00, '#040406'); // Glossy deep obsidian top shoulder
    grad.addColorStop(0.46, '#080607'); // Pure obsidian behind gold helmet & MALVADOR
    grad.addColorStop(0.58, '#280d02'); // Smooth dark cognac transition
    grad.addColorStop(0.71, '#852e04'); // Deep warm whisky amber
    grad.addColorStop(0.84, '#df6307'); // Glowing molten amber liquid
    grad.addColorStop(0.93, '#ff921a'); // Bright backlit crystal glass base
    grad.addColorStop(0.97, '#c74303'); // Deep ruby-amber base rim
    grad.addColorStop(1.00, '#3a1202');
    g.fillStyle = grad;
    g.fillRect(0, 0, c.width, c.height);

    // Soft inner crystal thickness glow along lower base (smooth optical glass refraction, zero harsh vector lines!)
    const baseGlow = g.createRadialGradient(256, 945, 20, 256, 945, 260);
    baseGlow.addColorStop(0.0, 'rgba(255, 198, 92, 0.42)');
    baseGlow.addColorStop(0.55, 'rgba(255, 130, 24, 0.14)');
    baseGlow.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
    g.fillStyle = baseGlow;
    g.fillRect(0, 620, c.width, 404);

    // Subtle dark vignette at extreme left/right glass walls for authentic thick bevel depth
    const sideV = g.createLinearGradient(0, 0, c.width, 0);
    sideV.addColorStop(0.0, 'rgba(0, 0, 0, 0.52)');
    sideV.addColorStop(0.09, 'rgba(0, 0, 0, 0.0)');
    sideV.addColorStop(0.91, 'rgba(0, 0, 0, 0.0)');
    sideV.addColorStop(1.0, 'rgba(0, 0, 0, 0.52)');
    g.fillStyle = sideV;
    g.fillRect(0, 0, c.width, c.height);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return tex;
  };

  // Matching emissive map: ZERO emission on upper obsidian black, warm fiery glow ONLY in lower amber liquid!
  const makeAmberEmissiveTex = () => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 512;
    const g = c.getContext('2d');
    const grad = g.createLinearGradient(0, 0, 0, c.height);
    grad.addColorStop(0.00, '#000000');
    grad.addColorStop(0.54, '#000000');
    grad.addColorStop(0.72, '#3d1200');
    grad.addColorStop(0.88, '#c94c04');
    grad.addColorStop(0.95, '#ff7d14');
    grad.addColorStop(1.00, '#441200');
    g.fillStyle = grad;
    g.fillRect(0, 0, c.width, c.height);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  };

  /* 5. BUILD TRUE 1:1 MULTI-LAYER 3D MALVADOR 30 ML BOTTLE */
  const bottleRoot = new THREE.Group();
  scene.add(bottleRoot);

  const makeRoundedRectShape = (w, h, r) => {
    const s = new THREE.Shape();
    const x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return s;
  };

  const BW = 1.62, BH = 1.72, BD = 0.72, BR = 0.05;
  const bodyGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(BW, BH, BR), {
    depth: BD - 0.08,
    bevelEnabled: true,
    bevelSegments: 8,
    steps: 1,
    bevelSize: 0.04,
    bevelThickness: 0.04,
    curveSegments: 20
  });
  bodyGeo.center();

  // EXACT UV MAPPING (v=1.0 at TOP py=max -> Canvas y=0 BLACK; v=0.0 at BOTTOM py=min -> Canvas y=1024 MOLTEN AMBER!)
  const posAttr = bodyGeo.attributes.position;
  const uvAttr = bodyGeo.attributes.uv;
  bodyGeo.computeBoundingBox();
  const bb = bodyGeo.boundingBox;
  for (let i = 0; i < posAttr.count; i++) {
    const px = posAttr.getX(i);
    const py = posAttr.getY(i);
    const u = (px - bb.min.x) / (bb.max.x - bb.min.x);
    const v = (py - bb.min.y) / (bb.max.y - bb.min.y);
    uvAttr.setXY(i, u, v);
  }
  uvAttr.needsUpdate = true;

  const outerGlassMat = new THREE.MeshPhysicalMaterial({
    map: makeGlassGradientTex(),
    emissive: new THREE.Color(0xffffff),
    emissiveMap: makeAmberEmissiveTex(),
    emissiveIntensity: 0.78,
    color: 0xffffff,
    roughness: 0.13,
    metalness: 0.06,
    clearcoat: 0.85,
    clearcoatRoughness: 0.06,
    reflectivity: 0.9,
    envMapIntensity: 1.15
  });
  const bodyMesh = new THREE.Mesh(bodyGeo, outerGlassMat);
  bodyMesh.position.y = -0.22;
  bottleRoot.add(bodyMesh);

  // Crisp 2K Metallic Gold Warrior Helmet Crest + MALVADOR Front Embossing (100% High Contrast Over Obsidian Glass!)
  if (window.MALVADOR_DECAL_URI) {
    const texLoader = new THREE.TextureLoader();
    texLoader.load(window.MALVADOR_DECAL_URI, decalTex => {
      decalTex.encoding = THREE.sRGBEncoding;
      decalTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      const decalMat = new THREE.MeshStandardMaterial({
        map: decalTex,
        transparent: true,
        alphaTest: 0.05,
        metalness: 0.88,
        roughness: 0.22,
        emissive: new THREE.Color(0xb88628),
        emissiveMap: decalTex,
        emissiveIntensity: 0.55,
        envMapIntensity: 2.0,
        polygonOffset: true,
        polygonOffsetFactor: -2
      });
      const decalPlane = new THREE.Mesh(new THREE.PlaneGeometry(BW * 0.96, BH * 0.94), decalMat);
      decalPlane.position.set(0, -0.22, BD / 2 + 0.009);
      bottleRoot.add(decalPlane);
    });
  }

  /* Machined Brushed Solid-Gold Spray Atomizer (Hidden seamlessly inside Cap until Cap Lifts!) */
  const goldCollarMat = new THREE.MeshStandardMaterial({
    color: 0xe6be6a,
    metalness: 0.96,
    roughness: 0.22,
    envMapIntensity: 1.85
  });
  const atomizerGroup = new THREE.Group();
  atomizerGroup.position.set(0, 0.64, 0);
  bottleRoot.add(atomizerGroup);

  const collarBase = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.27, 0.19, 48), goldCollarMat);
  collarBase.position.y = 0.095;
  atomizerGroup.add(collarBase);

  const collarRing = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.07, 48), goldCollarMat);
  collarRing.position.y = 0.22;
  atomizerGroup.add(collarRing);

  const nozzleHead = new THREE.Group();
  nozzleHead.position.y = 0.38;
  atomizerGroup.add(nozzleHead);

  const nozzleCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.175, 0.18, 0.26, 48),
    new THREE.MeshStandardMaterial({ color: 0xf2cd7e, metalness: 0.96, roughness: 0.18, envMapIntensity: 2.0 })
  );
  nozzleHead.add(nozzleCyl);

  const nozzleTopRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.172, 0.011, 16, 48),
    new THREE.MeshStandardMaterial({ color: 0xffe4a0, metalness: 0.98, roughness: 0.14, envMapIntensity: 2.2 })
  );
  nozzleTopRim.rotation.x = Math.PI / 2;
  nozzleTopRim.position.y = 0.125;
  nozzleHead.add(nozzleTopRim);

  // Micro spray orifice pointing +X (right toward the 3 scent notes!)
  const orificeMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 0.02, 24),
    new THREE.MeshStandardMaterial({ color: 0x161412, roughness: 0.35, metalness: 0.3 })
  );
  orificeMesh.rotation.z = Math.PI / 2;
  orificeMesh.position.set(0.176, 0.05, 0);
  nozzleHead.add(orificeMesh);

  const sprayAnchor = new THREE.Object3D();
  sprayAnchor.position.set(0.20, 0.05, 0);
  nozzleHead.add(sprayAnchor);

  /* Glossy Jet-Black Heavy Cylindrical Cap — OUTWARD NORMALS (Bottom-to-Top) & OPAQUE when closed! */
  const capGroup = new THREE.Group();
  capGroup.position.set(0, 0.64, 0);
  bottleRoot.add(capGroup);

  // Bottom-to-top Lathe profile so Three.js computes OUTWARD-facing normals!
  const capProfile = [
    new THREE.Vector2(0.365, 0.00),
    new THREE.Vector2(0.392, 0.016),
    new THREE.Vector2(0.392, 0.695),
    new THREE.Vector2(0.365, 0.725),
    new THREE.Vector2(0.00, 0.725)
  ];
  const capGeo = new THREE.LatheGeometry(capProfile, 56);
  const capMat = new THREE.MeshPhysicalMaterial({
    color: 0x050507,
    roughness: 0.11,
    metalness: 0.12,
    clearcoat: 0.92,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.5,
    transparent: false,
    opacity: 1.0,
    depthWrite: true
  });
  const capMesh = new THREE.Mesh(capGeo, capMat);
  capGroup.add(capMesh);

  /* 6. ULTRA-FINE ATOMIZED 3D PERFUME VAPOR & SPARKLING MICRO-DROPLET SPRAY SYSTEM */
  const makeFineMistSprite = () => {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const g = c.getContext('2d');
    const rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0.00, 'rgba(255, 248, 234, 0.95)');
    rg.addColorStop(0.24, 'rgba(255, 206, 134, 0.45)');
    rg.addColorStop(0.58, 'rgba(225, 132, 42, 0.12)');
    rg.addColorStop(1.00, 'rgba(0, 0, 0, 0.0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  };

  const SPRAY_N = isMobile ? 1200 : 2800;
  const spPos = new Float32Array(SPRAY_N * 3);
  const spVel = new Float32Array(SPRAY_N * 3);
  const spLife = new Float32Array(SPRAY_N);
  const spMax = new Float32Array(SPRAY_N);
  const spSize = new Float32Array(SPRAY_N);
  const spAlpha = new Float32Array(SPRAY_N);
  const spCol = new Float32Array(SPRAY_N * 3);
  const spKind = new Float32Array(SPRAY_N); // 0 = fine micro-droplet, 1 = soft gossamer vapor wisp

  for (let i = 0; i < SPRAY_N; i++) {
    spLife[i] = 99;
    spMax[i] = 1;
    spPos[i * 3 + 1] = -999;
  }

  const sprayGeo = new THREE.BufferGeometry();
  sprayGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
  sprayGeo.setAttribute('color', new THREE.BufferAttribute(spCol, 3));
  sprayGeo.setAttribute('aSize', new THREE.BufferAttribute(spSize, 1));
  sprayGeo.setAttribute('aAlpha', new THREE.BufferAttribute(spAlpha, 1));

  const sprayMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTex: { value: makeFineMistSprite() },
      uDpr: { value: Math.min(window.devicePixelRatio || 1, 2) }
    },
    vertexShader: `
      attribute float aSize;
      attribute float aAlpha;
      attribute vec3 color;
      varying vec3 vColor;
      varying float vAlpha;
      uniform float uDpr;
      void main() {
        vColor = color;
        vAlpha = aAlpha;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * uDpr * (215.0 / max(-mv.z, 0.8));
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform sampler2D uTex;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vec4 t = texture2D(uTex, gl_PointCoord);
        float a = t.a * vAlpha;
        if (a < 0.005) discard;
        gl_FragColor = vec4(vColor * t.rgb * vAlpha, a);
      }
    `
  });
  const sprayPoints = new THREE.Points(sprayGeo, sprayMat);
  sprayPoints.frustumCulled = false;
  scene.add(sprayPoints);

  let sprayCursor = 0;
  const tmpOrigin = new THREE.Vector3();
  const tmpDir = new THREE.Vector3();
  const tmpQuat = new THREE.Quaternion();

  const emitSprayDroplets = (count, tintWarm = 1.0) => {
    bottleRoot.updateMatrixWorld(true);
    sprayAnchor.getWorldPosition(tmpOrigin);
    bottleRoot.getWorldQuaternion(tmpQuat);
    // Nozzle fires cleanly rightward & slightly upward (+X, +Y) toward the 3 scent notes!
    tmpDir.set(0.95, 0.28, 0.08).applyQuaternion(tmpQuat).normalize();

    for (let n = 0; n < count; n++) {
      const i = sprayCursor;
      sprayCursor = (sprayCursor + 1) % SPRAY_N;

      const isVapor = Math.random() < 0.26;
      spKind[i] = isVapor ? 1 : 0;

      const coneSpread = isVapor ? (0.32 + Math.random() * 0.28) : (0.16 + Math.random() * 0.28);
      const a1 = (Math.random() - 0.5) * coneSpread;
      const a2 = (Math.random() - 0.5) * coneSpread;
      const spd = isVapor ? (1.8 + Math.random() * 2.8) : (2.6 + Math.random() * 4.6);

      spPos[i * 3 + 0] = tmpOrigin.x + (Math.random() - 0.5) * 0.02;
      spPos[i * 3 + 1] = tmpOrigin.y + (Math.random() - 0.5) * 0.02;
      spPos[i * 3 + 2] = tmpOrigin.z + (Math.random() - 0.5) * 0.02;

      spVel[i * 3 + 0] = (tmpDir.x + a1) * spd;
      spVel[i * 3 + 1] = (tmpDir.y + a2) * spd;
      spVel[i * 3 + 2] = (tmpDir.z + (Math.random() - 0.5) * coneSpread) * spd;

      spLife[i] = 0;
      spMax[i] = isVapor ? (0.85 + Math.random() * 0.65) : (0.55 + Math.random() * 0.65);

      const isPlatinum = Math.random() > 0.56;
      if (isPlatinum) {
        spCol[i * 3 + 0] = 1.00;
        spCol[i * 3 + 1] = 0.96;
        spCol[i * 3 + 2] = 0.88;
      } else {
        spCol[i * 3 + 0] = 1.00;
        spCol[i * 3 + 1] = 0.68 + (1 - tintWarm) * 0.22;
        spCol[i * 3 + 2] = 0.26 + (1 - tintWarm) * 0.45;
      }
    }
  };

  /* 7. 6,000 ELECTRIC BRAIDED 3D DEPTH-SORTED SILVER-PLATINUM SILK FILAMENTS (@webloved frame 08!) */
  const FIL_N = isMobile ? 2600 : 6200;
  const fSeeds = new Float32Array(FIL_N * 4);
  const fPos = new Float32Array(FIL_N * 3);
  for (let i = 0; i < FIL_N; i++) {
    const strand = i % 24;
    const t = ((Math.floor(i / 24) + Math.random() * 0.7) / (FIL_N / 24));
    fSeeds[i * 4 + 0] = strand / 24;
    fSeeds[i * 4 + 1] = Math.min(1, Math.max(0, t));
    fSeeds[i * 4 + 2] = Math.random();
    fSeeds[i * 4 + 3] = Math.random();
  }
  const filGeo = new THREE.BufferGeometry();
  filGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3));
  filGeo.setAttribute('aSeed', new THREE.BufferAttribute(fSeeds, 4));

  const filUniforms = {
    uTime: { value: 0 },
    uStrength: { value: 0.14 },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uDpr: { value: Math.min(window.devicePixelRatio || 1, 2) }
  };

  const filMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending,
    uniforms: filUniforms,
    vertexShader: `
      attribute vec4 aSeed;
      varying float vAlpha;
      varying float vWarm;
      uniform float uTime;
      uniform float uStrength;
      uniform vec2 uMouse;
      uniform float uDpr;

      void main() {
        float strand = aSeed.x * 24.0;
        float t = aSeed.y;
        float jitter = aSeed.z;
        float kind = aSeed.w;

        float flow = uTime * (0.48 + mod(strand, 5.0) * 0.08);
        float x = (t * 2.0 - 1.0) * 5.6;
        float baseY = (fract(strand * 0.173) * 2.0 - 1.0) * 2.35;

        // Dense braided organic turbulent silk veins (exact @webloved frame 08!)
        float w1 = sin(x * 1.05 + flow + strand * 0.95) * 0.78;
        float w2 = cos(x * 2.15 - flow * 1.4 + strand * 2.15) * 0.34;
        float w3 = sin(x * 4.2 + flow * 0.9 + strand * 3.5) * 0.14;
        float y = baseY + w1 + w2 + w3 + (jitter - 0.5) * 0.055;

        float z = cos(x * 0.85 + flow * 0.85 + strand * 1.3) * 1.9 + sin(t * 7.8 - flow) * 0.45;

        vec2 mPos = uMouse * vec2(2.6, 1.5);
        float md = length(vec2(x, y) - mPos);
        float push = exp(-md * md * 0.55) * 0.42;
        y += (y - mPos.y) * push * 0.35;
        z += push * 0.6;

        vec4 mv = modelViewMatrix * vec4(x, y, z, 1.0);
        gl_Position = projectionMatrix * mv;

        float sparkle = 0.68 + 0.32 * sin(uTime * 3.4 + t * 52.0 + strand * 4.9);
        gl_PointSize = (2.4 + fract(kind * 17.3) * 3.0) * uDpr * (7.6 / max(-mv.z, 1.2));

        float edgeFade = smoothstep(0.0, 0.10, t) * (1.0 - smoothstep(0.90, 1.0, t));
        float zFade = smoothstep(-2.8, 1.2, z);
        vAlpha = clamp(edgeFade * (0.55 + 0.75 * zFade) * sparkle * uStrength * 1.55, 0.0, 1.0);
        vWarm = step(0.88, kind);
      }
    `,
    fragmentShader: `
      varying float vAlpha;
      varying float vWarm;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float r = length(c);
        if (r > 0.5) discard;
        float soft = pow(1.0 - r * 2.0, 1.65);
        vec3 silver = vec3(0.96, 0.95, 0.94);
        vec3 amber = vec3(0.98, 0.68, 0.28);
        gl_FragColor = vec4(mix(silver, amber, vWarm) * soft * vAlpha, soft * vAlpha);
      }
    `
  });
  const filamentPoints = new THREE.Points(filGeo, filMat);
  filamentPoints.frustumCulled = false;
  scene.add(filamentPoints);

  /* 8. REAL 3D OPTICAL LUMINOUS FRESNEL GLASS CHAMBER (Act IV — Centered Around Bottle!) */
  const chamberGroup = new THREE.Group();
  chamberGroup.position.set(0, 1.6, 0);
  scene.add(chamberGroup);

  const chUniforms = { uOpacity: { value: 0.0 }, uTime: { value: 0.0 } };
  const cylWallGeo = new THREE.CylinderGeometry(1.16, 1.16, 2.66, 72, 1, true);
  const cylWallMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: chUniforms,
    vertexShader: `
      varying vec3 vNorm;
      varying vec3 vView;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNorm = normalize(normalMatrix * normal);
        vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      precision highp float;
      varying vec3 vNorm;
      varying vec3 vView;
      varying vec2 vUv;
      uniform float uOpacity;
      void main() {
        float ndv = abs(dot(normalize(vNorm), normalize(vView)));
        float fresnel = pow(1.0 - ndv, 3.0);
        float tightRim = pow(1.0 - ndv, 8.0) * 1.55;
        float streak = pow(max(0.0, sin(vUv.x * 18.85 + 0.6)), 18.0) * 0.38;
        float capBloom = pow(abs(vUv.y - 0.5) * 2.0, 5.0) * 0.45;
        float luma = fresnel * 0.75 + tightRim + streak + 0.06 + capBloom;
        vec3 col = mix(vec3(0.98, 0.88, 0.74), vec3(1.0, 0.99, 0.97), clamp(tightRim + 0.4, 0.0, 1.0));
        gl_FragColor = vec4(col * luma * uOpacity, luma * uOpacity);
      }
    `
  });
  chamberGroup.add(new THREE.Mesh(cylWallGeo, cylWallMat));

  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xfff8ef,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const ringTop = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.024, 16, 96), ringMat);
  ringTop.rotation.x = Math.PI / 2;
  ringTop.position.y = 1.33;
  chamberGroup.add(ringTop);

  const ringBot = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.028, 16, 96), ringMat);
  ringBot.rotation.x = Math.PI / 2;
  ringBot.position.y = -1.33;
  chamberGroup.add(ringBot);

  const discMat = new THREE.MeshBasicMaterial({
    color: 0xffe4be,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const botDisc = new THREE.Mesh(new THREE.CircleGeometry(1.14, 64), discMat);
  botDisc.rotation.x = -Math.PI / 2;
  botDisc.position.y = -1.325;
  chamberGroup.add(botDisc);

  /* 9. PUBLIC CHOREOGRAPHY BRIDGE */
  const api = (window.MALVADOR_3D = {
    target: {
      x: 0, y: 0, z: 0,
      scale: 1.0,
      rotX: 0, rotY: 0, rotZ: 0,
      capLift: 0,
      sprayAuto: 0,
      beamStrength: 1.0,
      beamWarmth: 0.03,
      beamShiftX: 0.0,
      filaments: 0.14,
      chamberOpacity: 0.0,
      chamberY: 1.5,
      wordOpacity: 1.0,
      wordX: 0.0,
      stageOpacity: 1.0
    },
    mouseX: 0,
    mouseY: 0,
    sprayBurstTimer: 0,
    sprayTintWarm: 1.0,
    ready: true,
    triggerSpray(tintWarm = 1.0) {
      api.sprayBurstTimer = 1.55;
      api.sprayTintWarm = tintWarm;
      emitSprayDroplets(isMobile ? 320 : 680, tintWarm);
    }
  });

  const cur = { ...api.target };
  let smx = 0, smy = 0;
  let lastT = performance.now();

  const onResize = () => {
    const w = window.innerWidth, h = window.innerHeight;
    camera.aspect = w / h;
    camera.position.z = w <= 768 ? 8.8 : 6.8;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    bgUniforms.uRes.value.set(w, h);
    filUniforms.uDpr.value = Math.min(window.devicePixelRatio || 1, 2);
    sprayMat.uniforms.uDpr.value = Math.min(window.devicePixelRatio || 1, 2);
  };
  window.addEventListener('resize', onResize, { passive: true });

  /* 10. 60FPS CONTINUOUS ANIMATION LOOP */
  const animate = now => {
    const dt = Math.min((now - lastT) * 0.001, 0.05);
    lastT = now;
    const t = now * 0.001;

    const k = 0.13;
    for (const key in cur) {
      cur[key] += (api.target[key] - cur[key]) * k;
    }
    // Faster convergence for chamberY so glass chamber snaps cleanly around bottle on fast scrolls
    cur.chamberY += (api.target.chamberY - cur.chamberY) * 0.18;
    smx += (api.mouseX - smx) * 0.065;
    smy += (api.mouseY - smy) * 0.065;

    const floatY = Math.sin(t * 1.45) * 0.075;
    const idleSpinY = Math.sin(t * 0.65) * 0.11;

    bottleRoot.position.set(cur.x + smx * 0.12, cur.y + floatY - smy * 0.06, cur.z);
    bottleRoot.scale.setScalar(cur.scale);
    bottleRoot.rotation.set(
      cur.rotX + smy * 0.14,
      cur.rotY + idleSpinY + smx * 0.28,
      cur.rotZ + Math.cos(t * 1.05) * 0.02
    );
    bottleRoot.visible = cur.stageOpacity > 0.02;

    // Articulated 3D Cap: 100% OPAQUE & SOLID when seated; turns transparent only while lifting away!
    const activeBurst = api.sprayBurstTimer > 0;
    if (activeBurst) api.sprayBurstTimer = Math.max(0, api.sprayBurstTimer - dt);
    const effectiveLift = Math.max(cur.capLift, activeBurst ? 1.0 : 0.0);

    capGroup.position.y = 0.64 + effectiveLift * 1.75;
    capGroup.rotation.y = effectiveLift * 0.55;
    const capOp = Math.max(0, 1.0 - Math.max(0, (effectiveLift - 0.30) * 1.65));
    const needTransp = capOp < 0.99;
    if (capMat.transparent !== needTransp) {
      capMat.transparent = needTransp;
      capMat.depthWrite = !needTransp;
      capMat.needsUpdate = true;
    }
    capMat.opacity = capOp;
    capGroup.visible = capOp > 0.02;

    // Hide atomizer completely when cap is firmly closed (zero z-fighting!)
    atomizerGroup.visible = effectiveLift > 0.03;

    // Physical Nozzle Press + Fine Atomized 3D Mist Jet!
    const sprayingNow = activeBurst || (cur.sprayAuto > 0.45 && effectiveLift > 0.72);
    const nozzleDepress = sprayingNow ? (0.042 + Math.sin(t * 18) * 0.01) : 0.0;
    nozzleHead.position.y = 0.38 - nozzleDepress;

    if (activeBurst) {
      emitSprayDroplets(isMobile ? 48 : 115, api.sprayTintWarm);
      nozzleLight.intensity = 2.6;
      bgUniforms.uSprayFlash.value = Math.min(1.0, bgUniforms.uSprayFlash.value + dt * 5.0);
    } else if (cur.sprayAuto > 0.45 && effectiveLift > 0.72) {
      const pulse = Math.sin(t * 2.2);
      if (pulse > -0.25) {
        emitSprayDroplets(isMobile ? 28 : 72, api.sprayTintWarm);
        nozzleLight.intensity = 1.8;
        bgUniforms.uSprayFlash.value = Math.min(0.85, bgUniforms.uSprayFlash.value + dt * 3.0);
      } else {
        nozzleLight.intensity *= 0.90;
        bgUniforms.uSprayFlash.value *= 0.94;
      }
    } else {
      nozzleLight.intensity *= 0.88;
      bgUniforms.uSprayFlash.value *= 0.91;
    }

    // Update fine micro-droplet & gossamer vapor physics
    const posArr = sprayGeo.attributes.position.array;
    const sizeArr = sprayGeo.attributes.aSize.array;
    const alphaArr = sprayGeo.attributes.aAlpha.array;
    for (let i = 0; i < SPRAY_N; i++) {
      if (spLife[i] < spMax[i]) {
        spLife[i] += dt;
        const p = spLife[i] / spMax[i];
        const drag = Math.pow(0.16, dt);
        spVel[i * 3 + 0] *= drag;
        spVel[i * 3 + 1] = spVel[i * 3 + 1] * drag + 0.20 * dt;
        spVel[i * 3 + 2] *= drag;

        posArr[i * 3 + 0] += spVel[i * 3 + 0] * dt + Math.sin(t * 2.4 + i) * 0.003;
        posArr[i * 3 + 1] += spVel[i * 3 + 1] * dt;
        posArr[i * 3 + 2] += spVel[i * 3 + 2] * dt + Math.cos(t * 2.0 + i) * 0.003;

        const env = Math.sin(Math.min(1, p) * Math.PI);
        if (spKind[i] > 0.5) {
          // Soft gossamer backlit perfume vapor cloud
          sizeArr[i] = 0.28 + p * 0.72;
          alphaArr[i] = env * 0.38;
        } else {
          // Crisp sparkling atomized golden-white micro-droplets
          sizeArr[i] = 0.065 + p * 0.085;
          alphaArr[i] = env * 0.96;
        }
      } else {
        sizeArr[i] = 0;
        alphaArr[i] = 0;
        posArr[i * 3 + 1] = -999;
      }
    }
    sprayGeo.attributes.position.needsUpdate = true;
    sprayGeo.attributes.aSize.needsUpdate = true;
    sprayGeo.attributes.aAlpha.needsUpdate = true;
    sprayGeo.attributes.color.needsUpdate = true;

    // 3D Chiseled Chrome Wordmark physically BEHIND bottle (z = -2.4 -> bottle cleanly occludes letters!)
    wordmark3D.mesh.visible = cur.wordOpacity > 0.015;
    wordmark3D.mat.opacity = cur.wordOpacity;
    wordmark3D.mesh.position.set(cur.wordX - smx * 0.22, isMobile ? 0.28 : 0.04, -2.4);
    const wScale = isMobile ? 0.44 : 1.0;
    wordmark3D.mesh.scale.set(wScale, wScale, 1);

    // 3D Optical Fresnel Glass Chamber (Centered perfectly around bottle in Act IV!)
    chamberGroup.visible = cur.chamberOpacity > 0.015;
    chamberGroup.position.set(cur.x + smx * 0.12, cur.chamberY - smy * 0.06, cur.z);
    chamberGroup.scale.setScalar(window.innerWidth <= 768 ? 0.68 : 1.0);
    chUniforms.uOpacity.value = cur.chamberOpacity;
    chUniforms.uTime.value = t;
    ringMat.opacity = cur.chamberOpacity * 0.94;
    discMat.opacity = cur.chamberOpacity * 0.16;

    // Volumetric Diagonal Platinum Spotlight & 6,200 3D Silk Filaments
    bgUniforms.uTime.value = t;
    bgUniforms.uMouse.value.set(smx, -smy);
    bgUniforms.uBeamStrength.value = cur.beamStrength;
    bgUniforms.uBeamWarmth.value = cur.beamWarmth;
    bgUniforms.uBeamShiftX.value = cur.beamShiftX;

    filUniforms.uTime.value = t;
    filUniforms.uMouse.value.set(smx, -smy);
    filUniforms.uStrength.value = cur.filaments;

    canvas.style.opacity = cur.stageOpacity.toFixed(3);

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  };
  requestAnimationFrame(animate);
})();
