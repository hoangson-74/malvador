/* ==========================================================================
   MALVADOR — 3D FLYING BOTTLE CHOREOGRAPHY & PARTICLE FILAMENT ENGINE
   100% Pure Vanilla JS · 60fps · Standalone file:// & HTTP Ready
   ========================================================================== */
(() => {
  'use strict';

  const qs = (s, r = document) => r.querySelector(s);
  const qsa = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };

  /* ------------------------------------------------------------------------
     1. PRELOADER RELEASE
     ------------------------------------------------------------------------ */
  const preloader = qs('#preloader');
  const finishPreloader = () => {
    if (preloader && !preloader.classList.contains('done')) {
      preloader.classList.add('done');
    }
  };
  window.addEventListener('load', () => setTimeout(finishPreloader, 520));
  setTimeout(finishPreloader, 1450);

  /* ------------------------------------------------------------------------
     2. HEADER, SCROLL PROGRESS & MOBILE DRAWER
     ------------------------------------------------------------------------ */
  const header = qs('#site-header');
  const progressBar = qs('#scroll-progress');
  const navLinks = qsa('.nav-links a');
  const navSections = ['hero', 'tang-huong', 'sensfeel', 'thiet-ke', 'khoanh-khac', 'dat-hang']
    .map(id => qs('#' + id))
    .filter(Boolean);

  const mobileMenuBtn = qs('#mobile-menu-btn');
  const mobileDrawer = qs('#mobile-drawer');
  const drawerClose = qs('#drawer-close');
  const setDrawer = open => {
    if (!mobileDrawer) return;
    mobileDrawer.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', () => setDrawer(true));
  if (drawerClose) drawerClose.addEventListener('click', () => setDrawer(false));
  qsa('.mobile-drawer a').forEach(a => a.addEventListener('click', () => setDrawer(false)));

  /* ------------------------------------------------------------------------
     3. CANVAS ENGINE: VOLUMETRIC DUST + FLOWING PARTICLE RIBBONS + SPRAY MIST
     ------------------------------------------------------------------------ */
  const canvas = qs('#cosmos-canvas');
  const ctx = canvas ? canvas.getContext('2d', { alpha: true }) : null;
  let W = window.innerWidth;
  let H = window.innerHeight;
  let DPR = Math.min(window.devicePixelRatio || 1, 2);

  const resizeCanvas = () => {
    W = window.innerWidth;
    H = window.innerHeight;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    if (!canvas || !ctx) return;
    canvas.width = Math.floor(W * DPR);
    canvas.height = Math.floor(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  };
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas, { passive: true });

  // Ambient floating amber/silver dust motes
  const dustCount = W < 768 ? 36 : 74;
  const dust = Array.from({ length: dustCount }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    r: 0.6 + Math.random() * 1.9,
    vx: 0.14 + Math.random() * 0.28,
    vy: -0.06 + (Math.random() - 0.5) * 0.24,
    a: 0.18 + Math.random() * 0.58,
    gold: Math.random() > 0.34,
    ph: Math.random() * Math.PI * 2
  }));

  // Flowing 3D ribbon filaments (Signature Act III & IV @webloved effect)
  const ribbonCount = W < 768 ? 14 : 28;
  const ribbons = Array.from({ length: ribbonCount }, (_, i) => ({
    baseY: (i / ribbonCount) * 1.08 - 0.04,
    amp: 28 + (i % 5) * 20,
    freq: 0.0036 + (i % 4) * 0.0012,
    speed: 0.42 + (i % 6) * 0.13,
    phase: i * 0.56,
    gold: i % 3 !== 2,
    density: W < 768 ? 48 : 88
  }));

  // Spray mist burst particles
  const mist = [];
  const spawnSprayMist = (originX, originY, count = 115) => {
    for (let i = 0; i < count; i++) {
      const spreadAngle = -Math.PI * 0.42 + (Math.random() - 0.5) * 1.05;
      const spd = 1.6 + Math.random() * 6.8;
      mist.push({
        x: originX + (Math.random() - 0.5) * 12,
        y: originY + (Math.random() - 0.5) * 10,
        vx: Math.cos(spreadAngle) * spd,
        vy: Math.sin(spreadAngle) * spd - 0.8,
        r: 1.0 + Math.random() * 3.4,
        life: 0,
        maxLife: 46 + Math.random() * 54,
        gold: Math.random() > 0.28
      });
    }
  };

  /* ------------------------------------------------------------------------
     4. SCROLL CHOREOGRAPHY FOR THE 3D FLYING BOTTLE (ACTS I -> IV)
     ------------------------------------------------------------------------ */
  const cinemaStage = qs('#cinema-stage');
  const godRay = qs('#god-ray');
  const giantWord = qs('#giant-wordmark');
  const warriorRing = qs('#warrior-ring');
  const glassVault = qs('#glass-vault');
  const bottleAnchor = qs('#bottle-anchor');
  const bottle3d = qs('#bottle-3d');
  const sprayPill = qs('#spray-pill');

  const actHero = qs('#hero');
  const actFormula = qs('#tang-huong');
  const actSensfeel = qs('#sensfeel');
  const actVault = qs('#thiet-ke');
  const actMoments = qs('#khoanh-khac');

  // Mouse reactive 3D parallax state
  let mx = 0, my = 0;
  let smx = 0, smy = 0;
  window.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    mx = (e.clientX / W - 0.5) * 2;
    my = (e.clientY / H - 0.5) * 2;
  }, { passive: true });

  // Continuous lerped choreography values
  const cur = {
    bx: 0, by: 0, scale: 1.02, rotY: 0, rotZ: 0,
    stageOpacity: 1,
    wordOpacity: 1, wordX: 0, wordScale: 1,
    ringOpacity: 0.25, ringScale: 0.86,
    vaultOpacity: 0, vaultY: -72,
    ribbonOpacity: 0.08
  };

  let sprayOpenUntil = 0;
  let formulaOpen = false;

  const computeScrollTargets = () => {
    const sy = window.scrollY;
    const vh = Math.max(H, 600);
    const maxScroll = Math.max(document.documentElement.scrollHeight - vh, 1);

    // Header & top hairline progress
    if (progressBar) progressBar.style.width = `${(sy / maxScroll) * 100}%`;
    if (header) header.classList.toggle('scrolled', sy > 36);

    // Active nav highlight
    let currentId = 'hero';
    for (const sec of navSections) {
      if (sec.offsetTop - vh * 0.42 <= sy) currentId = sec.id;
    }
    navLinks.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + currentId);
    });

    if (W <= 768) {
      // Mobile: keep subtle ribbons alive when scrolling through SensFeel & Vault
      const sTop = actSensfeel ? actSensfeel.offsetTop : vh * 2;
      const mTop = actMoments ? actMoments.offsetTop : vh * 4;
      const pRib = smoothstep(sTop - vh * 0.7, sTop + vh * 0.1, sy) * (1 - smoothstep(mTop - vh * 0.2, mTop + vh * 0.4, sy));
      return {
        bx: 0, by: 0, scale: 1, rotY: 0, rotZ: 0,
        stageOpacity: 1 - smoothstep(mTop - vh * 0.3, mTop + vh * 0.2, sy) * 0.7,
        wordOpacity: 0, wordX: 0, wordScale: 1,
        ringOpacity: 0, ringScale: 1,
        vaultOpacity: 0, vaultY: 0,
        ribbonOpacity: 0.1 + pRib * 0.8
      };
    }

    // Desktop exact act boundaries
    const tFormula = actFormula ? actFormula.offsetTop : vh;
    const tSens = actSensfeel ? actSensfeel.offsetTop : vh * 2.2;
    const tVault = actVault ? actVault.offsetTop : vh * 3.4;
    const tMoments = actMoments ? actMoments.offsetTop : vh * 4.6;

    // Smooth transitions between acts:
    // w1: Hero -> Formula (bottle glides left & opens gold nozzle)
    const w1 = smoothstep(tFormula - vh * 0.65, tFormula + vh * 0.05, sy);
    // w2: Formula -> SensFeel (bottle glides center, particle ribbons ignite)
    const w2 = smoothstep(tSens - vh * 0.65, tSens + vh * 0.05, sy);
    // w3: SensFeel -> Glass Vault (bottle straightens upright, glass chamber descends)
    const w3 = smoothstep(tVault - vh * 0.62, tVault + vh * 0.04, sy);
    // w4: Glass Vault -> Model Cinema (fixed bottle ascends smoothly out of view)
    const w4 = smoothstep(tMoments - vh * 0.85, tMoments - vh * 0.12, sy);

    // Bottle X position (% of viewport width -> px)
    const bxHero = 0;
    const bxFormula = -W * 0.235;
    const bxSens = 0;
    const bxVault = 0;
    let bx = lerp(bxHero, bxFormula, w1);
    bx = lerp(bx, bxSens, w2);
    bx = lerp(bx, bxVault, w3);

    // Bottle Y position
    let by = lerp(-12, 8, w1);
    by = lerp(by, -34, w2);
    by = lerp(by, -6, w3);
    by = lerp(by, -vh * 0.55, w4);

    // Scale
    let scale = lerp(1.02, 1.12, w1);
    scale = lerp(scale, 0.94, w2);
    scale = lerp(scale, 0.80, w3);
    scale = lerp(scale, 0.72, w4);

    // 3D rotation
    let rotY = lerp(0, 18, w1);
    rotY = lerp(rotY, -12, w2);
    rotY = lerp(rotY, 0, w3);

    let rotZ = lerp(0, -4.5, w1);
    rotZ = lerp(rotZ, 3, w2);
    rotZ = lerp(rotZ, 0, w3);

    // Colossal MALVADOR wordmark
    let wordOpacity = lerp(1, 0.34, w1);
    wordOpacity = lerp(wordOpacity, 0.06, w2);
    const wordX = lerp(0, -W * 0.09, w1);
    const wordScale = lerp(1, 1.07, w1);

    // Warrior halo ring (peaks in SensFeel Act III)
    const ringOpacity = lerp(0.18, 0.34, w1) * (1 - w2) + w2 * (1 - w3) * 0.95 + w3 * (1 - w4) * 0.2;
    const ringScale = lerp(0.84, 1.08, w2) * (1 - w3 * 0.14);

    // Glass Armor Vitrine (descends in Act IV)
    const vaultOpacity = w3 * (1 - w4);
    const vaultY = lerp(-86, 0, w3) - w4 * 120;

    // Flowing Particle Ribbons (ignite in Act III & persist softly through Act IV)
    const ribbonOpacity = 0.06 + w2 * 0.92 * (1 - w4 * 0.78);

    // Open nozzle automatically when bottle rests in Formula act
    formulaOpen = (w1 > 0.52 && w2 < 0.55);

    // Hide floating spray pill once scrolled past Glass Vault
    if (sprayPill) sprayPill.classList.toggle('hidden', w4 > 0.25);

    return {
      bx, by, scale, rotY, rotZ,
      stageOpacity: 1 - w4,
      wordOpacity, wordX, wordScale,
      ringOpacity, ringScale,
      vaultOpacity, vaultY,
      ribbonOpacity
    };
  };

  /* ------------------------------------------------------------------------
     5. MAIN 60FPS ANIMATION LOOP
     ------------------------------------------------------------------------ */
  let t0 = performance.now();
  const renderLoop = now => {
    const t = (now - t0) * 0.001;
    const tgt = computeScrollTargets();

    // Smooth lerp
    const k = 0.085;
    cur.bx = lerp(cur.bx, tgt.bx, k);
    cur.by = lerp(cur.by, tgt.by, k);
    cur.scale = lerp(cur.scale, tgt.scale, k);
    cur.rotY = lerp(cur.rotY, tgt.rotY, k);
    cur.rotZ = lerp(cur.rotZ, tgt.rotZ, k);
    cur.stageOpacity = lerp(cur.stageOpacity, tgt.stageOpacity, 0.12);
    cur.wordOpacity = lerp(cur.wordOpacity, tgt.wordOpacity, k);
    cur.wordX = lerp(cur.wordX, tgt.wordX, k);
    cur.wordScale = lerp(cur.wordScale, tgt.wordScale, k);
    cur.ringOpacity = lerp(cur.ringOpacity, tgt.ringOpacity, k);
    cur.ringScale = lerp(cur.ringScale, tgt.ringScale, k);
    cur.vaultOpacity = lerp(cur.vaultOpacity, tgt.vaultOpacity, 0.1);
    cur.vaultY = lerp(cur.vaultY, tgt.vaultY, 0.1);
    cur.ribbonOpacity = lerp(cur.ribbonOpacity, tgt.ribbonOpacity, 0.08);

    smx = lerp(smx, mx, 0.07);
    smy = lerp(smy, my, 0.07);

    // Continuous zero-gravity levitation bobbing
    const floatY = Math.sin(t * 1.45) * 11;
    const floatRot = Math.cos(t * 1.1) * 1.6;

    if (cinemaStage) {
      cinemaStage.style.opacity = cur.stageOpacity.toFixed(3);
    }

    if (W > 768 && cur.stageOpacity > 0.01) {
      if (godRay) {
        godRay.style.setProperty('--ray-x', `${(cur.bx * 0.55 + smx * 26).toFixed(1)}px`);
        godRay.style.setProperty('--ray-y', `${(smy * 18).toFixed(1)}px`);
      }
      if (giantWord) {
        giantWord.style.opacity = cur.wordOpacity.toFixed(3);
        giantWord.style.transform = `translate3d(${(cur.wordX - smx * 16).toFixed(1)}px, ${(-smy * 8).toFixed(1)}px, 0) scale(${cur.wordScale.toFixed(3)})`;
      }
      if (warriorRing) {
        warriorRing.style.opacity = cur.ringOpacity.toFixed(3);
        warriorRing.style.transform = `translate3d(${cur.bx.toFixed(1)}px, ${(cur.by + floatY * 0.4).toFixed(1)}px, 0) scale(${cur.ringScale.toFixed(3)})`;
      }
      if (glassVault) {
        glassVault.style.opacity = cur.vaultOpacity.toFixed(3);
        glassVault.style.transform = `translate3d(${(cur.bx + smx * 8).toFixed(1)}px, ${(cur.vaultY + smy * 6).toFixed(1)}px, 0)`;
      }
      if (bottleAnchor) {
        bottleAnchor.style.transform = `translate3d(${cur.bx.toFixed(1)}px, ${(cur.by + floatY).toFixed(1)}px, 0) scale(${cur.scale.toFixed(3)})`;
      }
      if (sprayPill) {
        sprayPill.style.setProperty('--pill-x', `${cur.bx.toFixed(1)}px`);
      }
      if (bottle3d) {
        const rx = -smy * 10;
        const ry = cur.rotY + smx * 14;
        const rz = cur.rotZ + floatRot;
        bottle3d.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`;
        const shouldOpen = formulaOpen || now < sprayOpenUntil;
        bottle3d.classList.toggle('is-open', shouldOpen);
      }
    }

    // Draw Canvas (Dust + Flowing Particle Ribbons + Spray Mist)
    if (ctx) {
      ctx.clearRect(0, 0, W, H);

      // 1. Flowing 3D Particle Filaments (Signature @webloved Act III/IV)
      if (cur.ribbonOpacity > 0.02) {
        const ribA = cur.ribbonOpacity;
        ctx.lineWidth = 0.85;
        for (let r = 0; r < ribbons.length; r++) {
          const rb = ribbons[r];
          const cy = rb.baseY * H;
          const pts = rb.density;
          // Draw luminous whisper-thin silk filament strand connecting the particles
          ctx.beginPath();
          for (let j = 0; j < pts; j++) {
            const frac = j / (pts - 1);
            const px = frac * (W + 80) - 40;
            const wave1 = Math.sin(px * rb.freq + t * rb.speed + rb.phase) * rb.amp;
            const wave2 = Math.cos(px * rb.freq * 2.15 - t * rb.speed * 0.72 + rb.phase * 1.5) * (rb.amp * 0.54);
            const mousePush = smy * 34 * Math.sin(frac * Math.PI);
            const py = cy + wave1 + wave2 + mousePush;
            if (j === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = rb.gold
            ? `rgba(244, 196, 108, ${(ribA * 0.14).toFixed(3)})`
            : `rgba(232, 228, 220, ${(ribA * 0.10).toFixed(3)})`;
          ctx.stroke();

          // Draw dense sparkling pearl/gold particle nodes riding the filament
          for (let j = 0; j < pts; j++) {
            const frac = j / (pts - 1);
            const px = frac * (W + 80) - 40;
            const wave1 = Math.sin(px * rb.freq + t * rb.speed + rb.phase) * rb.amp;
            const wave2 = Math.cos(px * rb.freq * 2.15 - t * rb.speed * 0.72 + rb.phase * 1.5) * (rb.amp * 0.54);
            const mousePush = smy * 34 * Math.sin(frac * Math.PI);
            const py = cy + wave1 + wave2 + mousePush;
            const twinkle = 0.35 + 0.65 * Math.sin(t * 2.8 + j * 0.62 + r * 0.9);
            const edgeFade = Math.sin(frac * Math.PI);
            const alpha = ribA * twinkle * edgeFade * (rb.gold ? 0.85 : 0.68);
            if (alpha < 0.03) continue;
            ctx.fillStyle = rb.gold
              ? `rgba(250, 212, 134, ${alpha.toFixed(3)})`
              : `rgba(240, 236, 228, ${alpha.toFixed(3)})`;
            const sz = rb.gold ? 1.85 : 1.45;
            ctx.fillRect(px, py, sz, sz);
          }
        }
      }

      // 2. Volumetric Amber/Silver Dust Motes
      for (let i = 0; i < dust.length; i++) {
        const d = dust[i];
        d.x += d.vx + smx * 0.15;
        d.y += d.vy + Math.sin(t + d.ph) * 0.12;
        if (d.x > W + 10) d.x = -10;
        if (d.y < -10) d.y = H + 10;
        if (d.y > H + 10) d.y = -10;
        const glow = d.a * (0.65 + 0.35 * Math.sin(t * 1.8 + d.ph));
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = d.gold
          ? `rgba(245, 200, 114, ${glow.toFixed(3)})`
          : `rgba(232, 228, 220, ${(glow * 0.7).toFixed(3)})`;
        ctx.fill();
      }

      // 3. Spray Mist Burst Particles
      for (let i = mist.length - 1; i >= 0; i--) {
        const m = mist[i];
        m.life += 1;
        if (m.life >= m.maxLife) {
          mist.splice(i, 1);
          continue;
        }
        m.vx *= 0.968;
        m.vy = m.vy * 0.968 - 0.025;
        m.x += m.vx;
        m.y += m.vy;
        const progress = m.life / m.maxLife;
        const alpha = Math.sin((1 - progress) * Math.PI * 0.5) * 0.65;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r * (1 + progress * 1.8), 0, Math.PI * 2);
        ctx.fillStyle = m.gold
          ? `rgba(248, 206, 126, ${alpha.toFixed(3)})`
          : `rgba(255, 245, 230, ${(alpha * 0.72).toFixed(3)})`;
        ctx.fill();
      }
    }

    requestAnimationFrame(renderLoop);
  };
  requestAnimationFrame(renderLoop);

  /* ------------------------------------------------------------------------
     6. INTERACTIVE SPRAY ACTION & TOAST
     ------------------------------------------------------------------------ */
  const scentToast = qs('#scent-toast');
  let toastTimer = null;
  const showToast = htmlMsg => {
    if (!scentToast) return;
    scentToast.innerHTML = htmlMsg;
    scentToast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => scentToast.classList.remove('show'), 2800);
  };

  const triggerSpray = customLabel => {
    sprayOpenUntil = performance.now() + 2200;
    const mbWrap = qs('#mb-bottle-wrap');
    if (mbWrap) {
      mbWrap.classList.add('is-open');
      setTimeout(() => mbWrap.classList.remove('is-open'), 2200);
    }
    let ox = W * 0.5 + cur.bx;
    let oy = H * 0.34 + cur.by;
    if (W <= 768 && mbWrap) {
      const rect = mbWrap.getBoundingClientRect();
      ox = rect.left + rect.width * 0.52;
      oy = rect.top + rect.height * 0.14;
    }
    spawnSprayMist(ox, oy, W <= 768 ? 78 : 130);
    showToast(customLabel || '<b>MALVADOR 30 ML</b> · Tiêu hồng cay nhẹ · Trầm hương ấm · Da thuộc &amp; Hổ phách');
  };

  if (sprayPill) sprayPill.addEventListener('click', () => triggerSpray());
  const mbSprayBtn = qs('#mb-spray-btn');
  const mbBottleWrap = qs('#mb-bottle-wrap');
  if (mbSprayBtn) mbSprayBtn.addEventListener('click', () => triggerSpray());
  if (mbBottleWrap) mbBottleWrap.addEventListener('click', () => triggerSpray());

  /* ------------------------------------------------------------------------
     7. INTERACTIVE 3-TIER OLFACTORY FORMULA LEDGER
     ------------------------------------------------------------------------ */
  const TIER_DATA = {
    dau: {
      time: '0 – 15 PHÚT · KHOẢNH KHẮC ĐẦU TIÊN',
      story: 'Vỏ chanh và cam bergamot bật lên tươi mát. Tiêu hồng để lại một nét cay nhẹ đầy sắc sảo, xen lẫn lý chua đen, xô thơm và nhụy hoa nghệ tây.',
      rayCore: 'rgba(244, 186, 78, 0.28)',
      rayMid: 'rgba(204, 118, 28, 0.12)',
      rows: [
        ['Cam Bergamot & Vỏ Chanh', 'Mở đầu tươi sắc', '92%'],
        ['Tiêu Hồng (Pink Pepper)', 'Cay nhẹ bản lĩnh', '88%'],
        ['Nhụy Hoa Nghệ Tây', 'Ấm sang tinh tế', '76%'],
        ['Lý Chua Đen & Xô Thơm', 'Cân bằng sạch thoáng', '72%']
      ]
    },
    giua: {
      time: '15 PHÚT – 3 GIỜ · KHI NÀNG ĐỨNG GẦN',
      story: 'Nhũ hương, hoắc hương và trầm hương ấm dần trên da. Hoa nhài, linh lan và trái cây nhiệt đới chín làm dịu đi nét cay ban đầu, tạo chiều sâu cuốn hút.',
      rayCore: 'rgba(226, 134, 42, 0.30)',
      rayMid: 'rgba(156, 62, 18, 0.14)',
      rows: [
        ['Trầm Hương (Oud)', 'Hồn gỗ trầm quyền lực', '96%'],
        ['Nhũ Hương & Hoắc Hương', 'Khói ấm sâu lắng', '90%'],
        ['Hoa Nhài & Hoa Linh Lan', 'Mềm hóa nét cay', '74%'],
        ['Trái Cây Nhiệt Đới Chín', 'Độ mọng cuốn hút', '68%']
      ]
    },
    cuoi: {
      time: 'SAU 3 GIỜ · DẤU ẤN Ở LẠI TRÊN CỔ ÁO',
      story: 'Da thuộc, gỗ tuyết tùng, cỏ hương bài và rêu sồi trầm xuống. Hổ phách, xạ hương và chút caramel để lại vị ngọt ấm đầy vương vấn cùng SENSFEEL™ FOR HIM.',
      rayCore: 'rgba(196, 74, 24, 0.30)',
      rayMid: 'rgba(143, 29, 29, 0.16)',
      rows: [
        ['Da Thuộc & Gỗ Tuyết Tùng', 'Chất nam tính bền bỉ', '98%'],
        ['Hổ Phách & Xạ Hương', 'Vệt hương sát da', '94%'],
        ['Cỏ Hương Bài & Rêu Sồi', 'Khô ráo, phong trần', '84%'],
        ['Caramel & Polycitronellol', 'Khóa hương bay chậm', '82%']
      ]
    }
  };

  const ledgerBody = qs('#ledger-tbody');
  const tierStoryEl = qs('#tier-story-text');
  const tierTimeEl = qs('#tier-time-text');
  const tierTabs = qsa('.tier-tab');

  const renderTier = key => {
    const d = TIER_DATA[key] || TIER_DATA.dau;
    if (ledgerBody) {
      ledgerBody.innerHTML = d.rows.map(r => `
        <tr>
          <td>${r[0]}</td>
          <td class="note-role">${r[1]}</td>
          <td class="note-intensity">${r[2]}</td>
        </tr>
      `).join('');
    }
    if (tierStoryEl) tierStoryEl.textContent = d.story;
    if (tierTimeEl) tierTimeEl.textContent = d.time;
    if (godRay) {
      godRay.style.setProperty('--ray-core', d.rayCore);
      godRay.style.setProperty('--ray-mid', d.rayMid);
    }
    tierTabs.forEach(b => b.classList.toggle('active', b.dataset.tier === key));
  };

  tierTabs.forEach(btn => {
    btn.addEventListener('click', () => {
      renderTier(btn.dataset.tier);
      if (W > 768) {
        spawnSprayMist(W * 0.5 + cur.bx, H * 0.34 + cur.by, 48);
      }
    });
  });
  renderTier('dau');

  /* ------------------------------------------------------------------------
     8. ACT V — MỘT ĐÊM. BA KHOẢNH KHẮC. (REAL DRIVE MODEL CINEMA)
     ------------------------------------------------------------------------ */
  const momentBtns = qsa('.moment-item');
  const momentImgs = qsa('.moment-img');
  const momentBadgeTime = qs('#moment-badge-time');
  const momentBadgeTitle = qs('#moment-badge-title');

  const selectMoment = idx => {
    momentBtns.forEach((b, i) => b.classList.toggle('active', i === idx));
    momentImgs.forEach((im, i) => im.classList.toggle('active', i === idx));
    const activeBtn = momentBtns[idx];
    if (activeBtn && momentBadgeTime && momentBadgeTitle) {
      momentBadgeTime.textContent = activeBtn.dataset.time || '';
      momentBadgeTitle.textContent = activeBtn.dataset.title || '';
    }
  };

  momentBtns.forEach((b, i) => {
    b.addEventListener('click', () => selectMoment(i));
  });

  /* ------------------------------------------------------------------------
     9. PACKAGE SELECTOR & DISCREET ORDER FORM
     ------------------------------------------------------------------------ */
  const PACKAGES = {
    '1': { name: '01 Chai Malvador 30 ml', price: '749.000đ', meta: 'Hằng ngày · Freeship · Đóng gói kín đáo' },
    '2': { name: 'Combo 2 Chai Malvador (2×30 ml)', price: '1.399.000đ', meta: 'Tiết kiệm 99.000đ · Ở nhà & Mang đi tập' },
    '3': { name: 'Combo 3 Chai Malvador (3×30 ml)', price: '1.999.000đ', meta: 'Khuyên dùng · Tiết kiệm 248.000đ · Chỉ 667.000đ/chai' }
  };

  let chosenPkg = '3';
  const pkgCards = qsa('.pkg-card');
  const selName = qs('#order-sel-name');
  const selPrice = qs('#order-sel-price');
  const selMeta = qs('#order-sel-meta');
  const stickyPkg = qs('#sticky-pkg');
  const stickyPrice = qs('#sticky-price');

  const selectPackage = id => {
    chosenPkg = PACKAGES[id] ? id : '3';
    const p = PACKAGES[chosenPkg];
    pkgCards.forEach(c => c.classList.toggle('selected', c.dataset.pkg === chosenPkg));
    if (selName) selName.textContent = p.name;
    if (selPrice) selPrice.textContent = p.price;
    if (selMeta) selMeta.textContent = p.meta;
    if (stickyPkg) stickyPkg.textContent = chosenPkg === '3' ? 'Combo 3 · Tiết kiệm 248K' : (chosenPkg === '2' ? 'Combo 2 · Tiết kiệm 99K' : '1 Chai 30 ml');
    if (stickyPrice) stickyPrice.textContent = p.price;
  };

  pkgCards.forEach(c => c.addEventListener('click', () => selectPackage(c.dataset.pkg)));
  selectPackage('3');

  const orderForm = qs('#malvador-order-form');
  const orderConfirm = qs('#order-confirm');
  if (orderForm && orderConfirm) {
    orderForm.addEventListener('submit', e => {
      e.preventDefault();
      const ten = (qs('#f-ten')?.value || '').trim();
      const sdt = (qs('#f-sdt')?.value || '').trim();
      const diachi = (qs('#f-diachi')?.value || '').trim();
      const kindao = !!qs('#f-kindao')?.checked;
      if (!ten || !sdt || !diachi) return;

      const pkg = PACKAGES[chosenPkg];
      const code = 'MLV-' + String(Math.floor(100000 + Math.random() * 900000));
      try {
        localStorage.setItem('malvador_last_order', JSON.stringify({
          code, ten, sdt, diachi, kindao, goi: pkg.name, gia: pkg.price, time: new Date().toISOString()
        }));
      } catch (_err) {}

      orderConfirm.innerHTML = `
        <strong style="color:var(--gold-bright);letter-spacing:.12em;display:block;margin-bottom:6px">ĐÃ TIẾP NHẬN ĐƠN CHIẾN BINH · MÃ ${code}</strong>
        Cảm ơn anh <b>${ten}</b> đã chọn <b>${pkg.name}</b> (<b>${pkg.price}</b> · Miễn phí vận chuyển${kindao ? ' · Che tên sản phẩm kín đáo' : ''}).
        Đội ngũ Malvador (UMIBIO) sẽ gọi xác nhận qua số <b>${sdt}</b> trong ít phút.
      `;
      orderConfirm.classList.add('show');
      orderForm.reset();
      if (qs('#f-kindao')) qs('#f-kindao').checked = true;
      showToast(`<b>ĐẶT HÀNG THÀNH CÔNG</b> · Mã đơn ${code}`);
    });
  }

  /* ------------------------------------------------------------------------
     10. LIGHTBOX (LOOKBOOK & OFFICIAL CBMP CERTIFICATES) & FAQ ACCORDION
     ------------------------------------------------------------------------ */
  const lightbox = qs('#lightbox');
  const lbImg = qs('#lightbox-img');
  const lbClose = qs('#lightbox-close');

  const openLightbox = (src, alt) => {
    if (!lightbox || !lbImg) return;
    lbImg.src = src;
    lbImg.alt = alt || 'Malvador';
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  };

  qsa('[data-zoom]').forEach(el => {
    el.addEventListener('click', () => {
      openLightbox(el.dataset.zoom, el.dataset.alt || '');
    });
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', e => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeLightbox();
      setDrawer(false);
    }
  });

  // FAQ Accordion
  qsa('.faq-item').forEach(item => {
    const btn = qs('.faq-q', item);
    const body = qs('.faq-a', item);
    if (!btn || !body) return;
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      qsa('.faq-item.open').forEach(o => {
        o.classList.remove('open');
        const ob = qs('.faq-a', o);
        if (ob) ob.style.maxHeight = '0px';
      });
      if (!isOpen) {
        item.classList.add('open');
        body.style.maxHeight = body.scrollHeight + 'px';
      }
    });
  });

  /* ------------------------------------------------------------------------
     11. INTERSECTION REVEAL (WITH SCROLL FALLBACK)
     ------------------------------------------------------------------------ */
  const reveals = qsa('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('in'));
  }
})();
