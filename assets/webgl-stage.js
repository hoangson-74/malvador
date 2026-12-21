/* ==========================================================================
   MALVADOR v3 — GPU WEBGL2 VOLUMETRIC LIGHT, 5000 3D FILAMENT PARTICLES
   & OPTICAL FRESNEL GLASS CHAMBER (Zero dependencies, 60fps offline)
   ========================================================================== */
(() => {
  'use strict';

  const canvas = document.getElementById('webgl-canvas');
  if (!canvas) return;

  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
    premultipliedAlpha: false
  }) || canvas.getContext('webgl', { alpha: true, antialias: true });

  // Public state bridged cleanly from app.js scroll choreography
  const state = (window.MALVADOR_GL = {
    time: 0,
    mouseX: 0,
    mouseY: 0,
    beamStrength: 1.0,
    beamWarmth: 0.08,
    beamShiftX: 0.0,
    filamentStrength: 0.18,
    chamberStrength: 0.0,
    chamberX: 0.0,
    chamberY: 0.0,
    sprayPulse: 0.0,
    ready: Boolean(gl)
  });

  if (!gl) return;

  const isWebGL2 = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;

  const compile = (type, src) => {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error('Shader error:', gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };

  const link = (vsSrc, fsSrc) => {
    const vs = compile(gl.VERTEX_SHADER, vsSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return null;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error('Program link error:', gl.getProgramInfoLog(prog));
      return null;
    }
    return prog;
  };

  /* ------------------------------------------------------------------------
     PASS 1: VOLUMETRIC PLATINUM SPOTLIGHT + SMOKE + OPTICAL GLASS CHAMBER
     ------------------------------------------------------------------------ */
  const quadVS = isWebGL2 ? `#version 300 es
    in vec2 aPos;
    out vec2 vUv;
    void main() {
      vUv = aPos * 0.5 + 0.5;
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  ` : `
    attribute vec2 aPos;
    varying vec2 vUv;
    void main() {
      vUv = aPos * 0.5 + 0.5;
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const quadFS = (isWebGL2 ? `#version 300 es
    precision highp float;
    in vec2 vUv;
    out vec4 fragColor;
  ` : `
    precision highp float;
    varying vec2 vUv;
  `) + `
    uniform vec2 uRes;
    uniform float uTime;
    uniform vec2 uMouse;
    uniform float uBeam;
    uniform float uWarmth;
    uniform float uBeamShiftX;
    uniform float uChamber;
    uniform vec2 uChamberPos;
    uniform float uSpray;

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
      mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
      for (int i = 0; i < 4; i++) {
        v += a * noise(p);
        p = rot * p * 2.02 + vec2(17.1, 31.7);
        a *= 0.5;
      }
      return v;
    }

    void main() {
      vec2 uv = vUv;
      float aspect = uRes.x / max(uRes.y, 1.0);
      vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

      // Base pure jet-black obsidian ground
      vec3 col = vec3(0.011, 0.011, 0.016);

      // 1. Razor-sharp Diagonal Volumetric Platinum Spotlight (@webloved signature — deep black outside beam!)
      if (uBeam > 0.005) {
        vec2 bp = p - vec2(uBeamShiftX + uMouse.x * 0.055, uMouse.y * 0.028);
        vec2 rayOrigin = vec2(-0.72 * min(aspect, 1.55), 0.78);
        vec2 d = bp - rayOrigin;
        vec2 dir = normalize(vec2(0.70, -0.71));
        float along = dot(d, dir);
        float perp = dot(d, vec2(-dir.y, dir.x));

        // Surgical crisp light shaft (stays pitch-black outside cone!)
        float spread = 0.068 + max(along, 0.0) * 0.105;
        float core = exp(-(perp * perp) / (2.0 * spread * spread * 0.55));
        float softHalo = exp(-(perp * perp) / (2.0 * spread * spread * 1.65));
        float alongFade = smoothstep(-0.08, 0.30, along) * (1.0 - smoothstep(1.15, 2.05, along));

        // Organic volumetric smoke wisps strictly inside the spotlight shaft
        float smoke1 = fbm(vec2(bp.x * 2.8 - uTime * 0.06, bp.y * 2.8 + uTime * 0.04));
        float smoke2 = fbm(vec2(bp.x * 5.6 + uTime * 0.08, bp.y * 4.4 - uTime * 0.05));
        float wisps = 0.65 + 0.55 * (smoke1 * 0.62 + smoke2 * 0.38);

        // Tight backlight behind bottle only (leaves outer edges pure jet black!)
        float centerDist = length(bp * vec2(1.45, 1.35));
        float subjectBloom = exp(-centerDist * centerDist * 5.8) * 0.24;

        // Crisp cool silver-platinum light shaft
        vec3 platinum = vec3(0.95, 0.94, 0.93);
        vec3 moltenAmber = vec3(0.92, 0.62, 0.28);
        vec3 beamCol = mix(platinum, moltenAmber, clamp(uWarmth, 0.0, 0.42));

        float beamVal = (core * 0.28 + softHalo * 0.065) * alongFade * wisps;
        col += beamCol * beamVal * uBeam;
        col += mix(platinum, moltenAmber, clamp(uWarmth * 0.9 + 0.12, 0.0, 0.45)) * subjectBloom * uBeam;

        // Spray impulse flash along upper-right diagonal mist corridor
        if (uSpray > 0.01) {
          vec2 sp = bp - vec2(0.16, 0.16);
          float sd = length(sp * vec2(1.1, 1.6));
          float sMist = fbm(sp * 6.5 - vec2(uTime * 0.8, uTime * 0.4));
          col += vec3(0.98, 0.68, 0.32) * exp(-sd * sd * 3.4) * (0.45 + 0.65 * sMist) * uSpray * 0.55;
        }
      }

      // 2. Optical Volumetric Fresnel Luminous Glass Chamber (Act IV — @webloved frame 10/11)
      if (uChamber > 0.005) {
        vec2 cp = p - uChamberPos;
        float cylW = min(aspect * 0.20, 0.245);
        float cylH = 0.315;
        float ax = abs(cp.x) / cylW;
        float ay = abs(cp.y) / cylH;

        float inY = 1.0 - smoothstep(0.97, 1.015, ay);
        float inX = 1.0 - smoothstep(0.98, 1.02, ax);

        // Blazing optical Fresnel rim glow at left & right cylindrical walls
        float rimWall = exp(-pow((ax - 0.96) * 24.0, 2.0)) * inY;
        float softWall = exp(-pow((ax - 0.88) * 6.5, 2.0)) * inY * 0.42;
        float innerSheen = (0.14 + 0.12 * pow(ax, 3.0)) * inX * inY;

        // Vertical optical chrome refraction streaks inside glass
        float streak1 = exp(-pow((cp.x + cylW * 0.62) * 34.0, 2.0)) * inY * 0.45;
        float streak2 = exp(-pow((cp.x - cylW * 0.56) * 42.0, 2.0)) * inY * 0.35;

        // Luminous elliptical top & bottom caustic rings
        vec2 topP = vec2(cp.x / cylW, (cp.y - cylH) / (cylW * 0.15));
        vec2 botP = vec2(cp.x / cylW, (cp.y + cylH) / (cylW * 0.15));
        float topRing = exp(-pow((length(topP) - 1.0) * 11.0, 2.0));
        float botRing = exp(-pow((length(botP) - 1.0) * 11.0, 2.0));
        float topCapGlow = exp(-dot(topP, topP) * 1.15) * 0.38;
        float botCapGlow = exp(-dot(botP, botP) * 1.15) * 0.48;

        // Outer soft volumetric glass bloom
        float boxDist = length(max(abs(cp) - vec2(cylW, cylH), 0.0));
        float outerGlow = exp(-boxDist * 7.5) * 0.24;

        vec3 glassWhite = vec3(0.98, 0.96, 0.93);
        vec3 warmEdge = vec3(0.96, 0.80, 0.62);

        float glassLuma = rimWall * 1.15 + softWall + innerSheen + streak1 + streak2
                        + (topRing + botRing) * 0.85 + topCapGlow + botCapGlow;

        col += mix(warmEdge, glassWhite, clamp(rimWall + topRing + botRing + 0.35, 0.0, 1.0)) * glassLuma * uChamber;
        col += vec3(0.90, 0.82, 0.72) * outerGlow * uChamber;
      }

      // Micro filmic dither to prevent 8-bit dark banding
      col += (hash(uv * uRes + fract(uTime)) - 0.5) / 255.0;

      ` + (isWebGL2 ? `fragColor = vec4(col, 1.0);` : `gl_FragColor = vec4(col, 1.0);`) + `
    }
  `;

  /* ------------------------------------------------------------------------
     PASS 2: 5,000 3D CURL-NOISE SILVER-PLATINUM SILK FILAMENT PARTICLES
     ------------------------------------------------------------------------ */
  const ptVS = (isWebGL2 ? `#version 300 es
    in vec4 aSeed;     // x: strand id [0..1], y: t along strand [0..1], z: radial jitter, w: size/amber flag
    out float vAlpha;
    out float vWarm;
  ` : `
    attribute vec4 aSeed;
    varying float vAlpha;
    varying float vWarm;
  `) + `
    uniform vec2 uRes;
    uniform float uTime;
    uniform vec2 uMouse;
    uniform float uFilaments;
    uniform float uSpray;

    void main() {
      float aspect = uRes.x / max(uRes.y, 1.0);
      float strand = aSeed.x * 26.0;
      float t = aSeed.y;
      float jitter = aSeed.z;
      float kind = aSeed.w;

      // Dense braided 3D silk/smoke veins (exact @webloved frame 08 turbulent silver point currents!)
      float phase = strand * 1.91 + t * 9.5;
      float flow = uTime * (0.34 + mod(strand, 5.0) * 0.06);

      float x = (t * 2.0 - 1.0) * 1.52 * max(aspect, 1.0);
      float baseY = (fract(strand * 0.173) * 2.0 - 1.0) * 0.86;

      // Multi-octave turbulent curl braids
      float wave1 = sin(x * 2.8 + flow + strand * 0.92) * 0.26;
      float wave2 = cos(x * 5.6 - flow * 1.45 + strand * 2.15) * 0.12;
      float wave3 = sin(x * 11.4 + flow * 0.85 + strand * 3.7) * 0.055;
      float braidOffset = (jitter - 0.5) * 0.024;
      float y = baseY + wave1 + wave2 + wave3 + braidOffset;

      float z = cos(x * 2.2 + flow * 0.85 + strand * 1.25) * 0.54 + sin(phase * 0.75 - flow) * 0.24;

      // Smooth 3D cursor magnetic swirl
      vec2 mWorld = uMouse * vec2(aspect * 0.65, 0.55);
      float md = length(vec2(x, y) - mWorld);
      float push = exp(-md * md * 2.8) * 0.16;
      y += (y - mWorld.y) * push;
      z += push * 0.35;

      // Perspective camera projection
      float camZ = 2.12;
      float persp = 1.65 / max(camZ - z, 0.45);
      vec2 proj = vec2(x / max(aspect, 0.65), y) * persp;

      gl_Position = vec4(proj, 0.0, 1.0);

      // Luminous crystalline silver dots clearly forming braided filaments
      float dpr = clamp(uRes.x / 1100.0, 0.9, 2.2);
      float sparkle = 0.65 + 0.35 * sin(uTime * 3.6 + t * 48.0 + strand * 5.7);
      gl_PointSize = (1.65 + fract(kind * 13.7) * 2.65) * persp * dpr * (0.72 + 0.45 * uFilaments);

      float edgeFade = smoothstep(0.0, 0.10, t) * (1.0 - smoothstep(0.90, 1.0, t));
      float depthFade = smoothstep(-0.85, 0.60, z);
      vAlpha = clamp(edgeFade * (0.42 + 0.78 * depthFade) * sparkle * uFilaments * 1.25, 0.0, 1.0);
      vWarm = step(0.86, kind);
    }
  `;

  const ptFS = (isWebGL2 ? `#version 300 es
    precision highp float;
    in float vAlpha;
    in float vWarm;
    out vec4 fragColor;
  ` : `
    precision highp float;
    varying float vAlpha;
    varying float vWarm;
  `) + `
    void main() {
      vec2 c = gl_PointCoord - 0.5;
      float r = length(c);
      if (r > 0.5) discard;
      float soft = pow(1.0 - r * 2.0, 1.85);
      vec3 silver = vec3(0.95, 0.94, 0.92);
      vec3 amber = vec3(0.98, 0.67, 0.28);
      vec3 col = mix(silver, amber, vWarm);
      float a = soft * vAlpha;
      ` + (isWebGL2 ? `fragColor = vec4(col * a, a);` : `gl_FragColor = vec4(col * a, a);`) + `
    }
  `;

  const quadProg = link(quadVS, quadFS);
  const ptProg = link(ptVS, ptFS);
  if (!quadProg || !ptProg) return;

  // Fullscreen quad buffer
  const quadBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

  // 6,500 crisp 3D filament particles tightly braided across 26 strands
  const isMobile = window.innerWidth <= 768;
  const COUNT = isMobile ? 2800 : 6500;
  const ptData = new Float32Array(COUNT * 4);
  for (let i = 0; i < COUNT; i++) {
    const strandIdx = i % 26;
    const t = ((Math.floor(i / 26) + Math.random() * 0.75) / (COUNT / 26));
    ptData[i * 4 + 0] = strandIdx / 26;
    ptData[i * 4 + 1] = Math.min(1, Math.max(0, t));
    ptData[i * 4 + 2] = Math.random();
    ptData[i * 4 + 3] = Math.random();
  }
  const ptBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, ptBuf);
  gl.bufferData(gl.ARRAY_BUFFER, ptData, gl.STATIC_DRAW);

  // Uniform locations
  const qU = {
    aPos: gl.getAttribLocation(quadProg, 'aPos'),
    uRes: gl.getUniformLocation(quadProg, 'uRes'),
    uTime: gl.getUniformLocation(quadProg, 'uTime'),
    uMouse: gl.getUniformLocation(quadProg, 'uMouse'),
    uBeam: gl.getUniformLocation(quadProg, 'uBeam'),
    uWarmth: gl.getUniformLocation(quadProg, 'uWarmth'),
    uBeamShiftX: gl.getUniformLocation(quadProg, 'uBeamShiftX'),
    uChamber: gl.getUniformLocation(quadProg, 'uChamber'),
    uChamberPos: gl.getUniformLocation(quadProg, 'uChamberPos'),
    uSpray: gl.getUniformLocation(quadProg, 'uSpray')
  };
  const pU = {
    aSeed: gl.getAttribLocation(ptProg, 'aSeed'),
    uRes: gl.getUniformLocation(ptProg, 'uRes'),
    uTime: gl.getUniformLocation(ptProg, 'uTime'),
    uMouse: gl.getUniformLocation(ptProg, 'uMouse'),
    uFilaments: gl.getUniformLocation(ptProg, 'uFilaments'),
    uSpray: gl.getUniformLocation(ptProg, 'uSpray')
  };

  let W = 1, H = 1;
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, Math.floor(window.innerWidth * dpr));
    H = Math.max(1, Math.floor(window.innerHeight * dpr));
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }
    gl.viewport(0, 0, W, H);
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });

  const start = performance.now();
  const render = now => {
    const t = (now - start) * 0.001;
    state.time = t;
    state.sprayPulse *= 0.94;

    gl.disable(gl.DEPTH_TEST);

    // Pass 1: Volumetric Platinum Beam + Smoke + Optical Glass Chamber
    gl.disable(gl.BLEND);
    gl.useProgram(quadProg);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.enableVertexAttribArray(qU.aPos);
    gl.vertexAttribPointer(qU.aPos, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(qU.uRes, W, H);
    gl.uniform1f(qU.uTime, t);
    gl.uniform2f(qU.uMouse, state.mouseX, state.mouseY);
    gl.uniform1f(qU.uBeam, state.beamStrength);
    gl.uniform1f(qU.uWarmth, state.beamWarmth);
    gl.uniform1f(qU.uBeamShiftX, state.beamShiftX);
    gl.uniform1f(qU.uChamber, state.chamberStrength);
    gl.uniform2f(qU.uChamberPos, state.chamberX, state.chamberY);
    gl.uniform1f(qU.uSpray, state.sprayPulse);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    // Pass 2: 5,000 Additive 3D Curl-Noise Silver-Platinum Filaments
    if (state.filamentStrength > 0.01) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(ptProg);
      gl.bindBuffer(gl.ARRAY_BUFFER, ptBuf);
      gl.enableVertexAttribArray(pU.aSeed);
      gl.vertexAttribPointer(pU.aSeed, 4, gl.FLOAT, false, 0, 0);
      gl.uniform2f(pU.uRes, W, H);
      gl.uniform1f(pU.uTime, t);
      gl.uniform2f(pU.uMouse, state.mouseX, state.mouseY);
      gl.uniform1f(pU.uFilaments, state.filamentStrength);
      gl.uniform1f(pU.uSpray, state.sprayPulse);
      gl.drawArrays(gl.POINTS, 0, COUNT);
    }

    requestAnimationFrame(render);
  };
  requestAnimationFrame(render);
})();
