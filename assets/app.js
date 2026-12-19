/* ==========================================================================
   MALVADOR v2 — SEEDANCE SCROLL-SCRUBBED CINEMA + 3D FLOWING FILAMENTS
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

  /* 1. Preloader */
  const preloader = qs('#preloader');
  const donePre = () => preloader && preloader.classList.add('done');
  window.addEventListener('load', () => setTimeout(donePre, 420));
  setTimeout(donePre, 1200);

  /* 2. Header & Mobile Drawer */
  const header = qs('#site-header');
  const progressBar = qs('#scroll-progress');
  const navLinks = qsa('.nav a');
  const navSecs = ['hero', 'tang-huong', 'sensfeel', 'thiet-ke', 'hinh-anh', 'dat-hang']
    .map(id => qs('#' + id)).filter(Boolean);

  const drawer = qs('#drawer');
  const toggleDrawer = open => {
    if (!drawer) return;
    drawer.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  qs('#menu-btn')?.addEventListener('click', () => toggleDrawer(true));
  qs('#drawer-close')?.addEventListener('click', () => toggleDrawer(false));
  qsa('.drawer a').forEach(a => a.addEventListener('click', () => toggleDrawer(false)));

  /* 3. Seedance 2.5 Video Integration (live Hero loop + scroll-scrubbing + click-to-spray) */
  const cinemaStage = qs('#cinema-stage');
  const seedanceLayer = qs('#seedance-layer');
  const seedanceVideo = qs('#seedance-video');
  const mbVideoBox = qs('#mb-video-box');
  const mbVideo = qs('#mb-video');
  const mbBottle = qs('#mb-bottle');
  let hasSeedance = false;
  let videoDur = 10.0;
  let sprayBurstUntil = 0;

  const activateDesktopSeedance = () => {
    hasSeedance = true;
    if (seedanceVideo?.duration && isFinite(seedanceVideo.duration)) {
      videoDur = seedanceVideo.duration;
    }
    cinemaStage?.classList.add('has-seedance');
    seedanceLayer?.classList.add('active');
    if (window.scrollY < 45 && window.innerWidth > 768) {
      seedanceVideo?.play?.().catch(() => {});
    }
  };
  const activateMobileSeedance = () => {
    if (mbVideoBox && mbBottle) {
      mbVideoBox.classList.add('active');
      mbBottle.classList.add('hidden');
      mbVideo?.play?.().catch(() => {});
    }
  };
  if (seedanceVideo) {
    seedanceVideo.addEventListener('loadedmetadata', activateDesktopSeedance);
    seedanceVideo.addEventListener('canplay', activateDesktopSeedance, { once: true });
    if (seedanceVideo.readyState >= 1) activateDesktopSeedance();
  }
  if (mbVideo) {
    mbVideo.addEventListener('loadedmetadata', activateMobileSeedance);
    mbVideo.addEventListener('canplay', activateMobileSeedance, { once: true });
    if (mbVideo.readyState >= 1) activateMobileSeedance();
  }

  /* 4. Canvas: Dust + Flowing Silk Particle Filaments + Spray Mist */
  const canvas = qs('#cosmos-canvas');
  const ctx = canvas ? canvas.getContext('2d', { alpha: true }) : null;
  let W = window.innerWidth, H = window.innerHeight, DPR = Math.min(window.devicePixelRatio || 1, 2);
  const onResize = () => {
    W = window.innerWidth; H = window.innerHeight; DPR = Math.min(window.devicePixelRatio || 1, 2);
    if (!canvas || !ctx) return;
    canvas.width = Math.floor(W * DPR);
    canvas.height = Math.floor(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  };
  onResize();
  window.addEventListener('resize', onResize, { passive: true });

  const dust = Array.from({ length: W < 768 ? 32 : 68 }, () => ({
    x: Math.random() * W, y: Math.random() * H,
    r: 0.6 + Math.random() * 1.8,
    vx: 0.14 + Math.random() * 0.25, vy: (Math.random() - 0.5) * 0.22,
    a: 0.16 + Math.random() * 0.54, gold: Math.random() > 0.34, ph: Math.random() * 6.28
  }));

  const ribbons = Array.from({ length: W < 768 ? 14 : 28 }, (_, i) => ({
    baseY: (i / (W < 768 ? 14 : 28)) * 1.08 - 0.04,
    amp: 28 + (i % 5) * 20,
    freq: 0.0036 + (i % 4) * 0.0012,
    speed: 0.42 + (i % 6) * 0.13,
    phase: i * 0.56,
    gold: i % 3 !== 2,
    density: W < 768 ? 44 : 84
  }));

  const mist = [];
  const spawnMist = (ox, oy, count = 120) => {
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI * 0.42 + (Math.random() - 0.5) * 1.05;
      const spd = 1.6 + Math.random() * 6.8;
      mist.push({
        x: ox + (Math.random() - 0.5) * 10, y: oy + (Math.random() - 0.5) * 10,
        vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 0.8,
        r: 1.0 + Math.random() * 3.2, life: 0, maxLife: 48 + Math.random() * 52,
        gold: Math.random() > 0.25
      });
    }
  };

  /* 5. Scroll Choreography (Acts I -> IV) */
  const godRay = qs('#god-ray');
  const giantWord = qs('#giant-word');
  const glassVault = qs('#glass-vault');
  const bottleAnchor = qs('#bottle-anchor');
  const bottle3d = qs('#bottle-3d');
  const sprayBtn = qs('#spray-btn');

  const actScent = qs('#tang-huong');
  const actSens = qs('#sensfeel');
  const actVault = qs('#thiet-ke');
  const actGallery = qs('#hinh-anh');

  let mx = 0, my = 0, smx = 0, smy = 0;
  window.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    mx = (e.clientX / W - 0.5) * 2;
    my = (e.clientY / H - 0.5) * 2;
  }, { passive: true });

  const cur = {
    bx: 0, by: 0, scale: 1.02, rotY: 0, rotZ: 0,
    stageOpacity: 1, wordOpacity: 1, wordX: 0,
    vaultOpacity: 0, vaultY: -76, ribbonOpacity: 0.06,
    vidTime: 0
  };
  let formulaOpen = false;

  const getTargets = () => {
    const sy = window.scrollY;
    const vh = Math.max(H, 600);
    const maxS = Math.max(document.documentElement.scrollHeight - vh, 1);

    if (progressBar) progressBar.style.width = `${(sy / maxS) * 100}%`;
    header?.classList.toggle('scrolled', sy > 36);

    let curId = 'hero';
    for (const s of navSecs) if (s.offsetTop - vh * 0.42 <= sy) curId = s.id;
    navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + curId));

    const tScent = actScent ? actScent.offsetTop : vh;
    const tSens = actSens ? actSens.offsetTop : vh * 2.1;
    const tVault = actVault ? actVault.offsetTop : vh * 3.2;
    const tGal = actGallery ? actGallery.offsetTop : vh * 4.3;

    if (W <= 768) {
      const pRib = smoothstep(tSens - vh * 0.65, tSens + vh * 0.1, sy) * (1 - smoothstep(tGal - vh * 0.2, tGal + vh * 0.3, sy));
      return {
        bx: 0, by: 0, scale: 1, rotY: 0, rotZ: 0,
        stageOpacity: 1 - smoothstep(tGal - vh * 0.3, tGal + vh * 0.2, sy) * 0.72,
        wordOpacity: 0, wordX: 0, vaultOpacity: 0, vaultY: 0,
        ribbonOpacity: 0.08 + pRib * 0.85,
        vidTime: 0
      };
    }

    const w1 = smoothstep(tScent - vh * 0.65, tScent + vh * 0.05, sy);
    const w2 = smoothstep(tSens - vh * 0.65, tSens + vh * 0.05, sy);
    const w3 = smoothstep(tVault - vh * 0.62, tVault + vh * 0.04, sy);
    const w4 = smoothstep(tGal - vh * 0.82, tGal - vh * 0.1, sy);

    let bx = lerp(0, -W * 0.23, w1);
    bx = lerp(bx, 0, w2);

    let by = lerp(-10, 6, w1);
    by = lerp(by, -30, w2);
    by = lerp(by, -4, w3);
    by = lerp(by, -vh * 0.55, w4);

    let scale = lerp(1.02, 1.10, w1);
    scale = lerp(scale, 0.94, w2);
    scale = lerp(scale, 0.80, w3);

    let rotY = lerp(0, 18, w1);
    rotY = lerp(rotY, -12, w2);
    rotY = lerp(rotY, 0, w3);

    let rotZ = lerp(0, -4, w1);
    rotZ = lerp(rotZ, 2.5, w2);
    rotZ = lerp(rotZ, 0, w3);

    const wordOpacity = lerp(1, 0.30, w1) * (1 - w2 * 0.85);
    const wordX = lerp(0, -W * 0.08, w1);
    const vaultOpacity = w3 * (1 - w4);
    const vaultY = lerp(-86, 0, w3) - w4 * 120;
    const ribbonOpacity = 0.05 + w2 * 0.94 * (1 - w4 * 0.78);
    formulaOpen = (w1 > 0.52 && w2 < 0.55);

    if (sprayBtn) sprayBtn.classList.toggle('hidden', w4 > 0.25);

    // Map scroll across Acts I -> IV onto exact Seedance 2.5 beats:
    // Act I (Hero top) -> live autoplay loop; scrolling into Act II scrubs cap lift & explosive spray (3.2s -> 6.6s);
    // Act III (SensFeel) -> swirling oud smoke & gold embers (6.6s -> 8.8s); Act IV (Glass Vault) -> heroic front bottle (9.5s)!
    const p1 = smoothstep(45, tScent + vh * 0.15, sy);
    const p2 = smoothstep(tScent + vh * 0.15, tSens + vh * 0.15, sy);
    const p3 = smoothstep(tSens + vh * 0.15, tVault + vh * 0.12, sy);
    let vidTime = lerp(1.5, 5.65, p1);
    vidTime = lerp(vidTime, 8.15, p2);
    vidTime = lerp(vidTime, Math.min(9.55, Math.max(videoDur - 0.35, 1)), p3);

    return {
      bx, by, scale, rotY, rotZ,
      stageOpacity: 1 - w4, wordOpacity, wordX,
      vaultOpacity, vaultY, ribbonOpacity, vidTime,
      heroLive: sy < 45
    };
  };

  /* 6. 60fps Loop */
  let t0 = performance.now();
  const loop = now => {
    const t = (now - t0) * 0.001;
    const tgt = getTargets();
    const k = 0.09;

    cur.bx = lerp(cur.bx, tgt.bx, k);
    cur.by = lerp(cur.by, tgt.by, k);
    cur.scale = lerp(cur.scale, tgt.scale, k);
    cur.rotY = lerp(cur.rotY, tgt.rotY, k);
    cur.rotZ = lerp(cur.rotZ, tgt.rotZ, k);
    cur.stageOpacity = lerp(cur.stageOpacity, tgt.stageOpacity, 0.12);
    cur.wordOpacity = lerp(cur.wordOpacity, tgt.wordOpacity, k);
    cur.wordX = lerp(cur.wordX, tgt.wordX, k);
    cur.vaultOpacity = lerp(cur.vaultOpacity, tgt.vaultOpacity, 0.1);
    cur.vaultY = lerp(cur.vaultY, tgt.vaultY, 0.1);
    cur.ribbonOpacity = lerp(cur.ribbonOpacity, tgt.ribbonOpacity, 0.08);
    cur.vidTime = lerp(cur.vidTime, tgt.vidTime, 0.12);

    smx = lerp(smx, mx, 0.07);
    smy = lerp(smy, my, 0.07);
    const floatY = Math.sin(t * 1.45) * 10;

    if (cinemaStage) cinemaStage.style.opacity = cur.stageOpacity.toFixed(3);

    if (W > 768 && cur.stageOpacity > 0.01) {
      godRay?.style.setProperty('--ray-x', `${(cur.bx * 0.55 + smx * 24).toFixed(1)}px`);
      godRay?.style.setProperty('--ray-y', `${(smy * 16).toFixed(1)}px`);
      if (giantWord) {
        giantWord.style.opacity = cur.wordOpacity.toFixed(3);
        giantWord.style.transform = `translate3d(${(cur.wordX - smx * 16).toFixed(1)}px, ${(-smy * 8).toFixed(1)}px, 0)`;
      }
      if (glassVault) {
        glassVault.style.opacity = cur.vaultOpacity.toFixed(3);
        glassVault.style.transform = `translate3d(${(cur.bx + smx * 8).toFixed(1)}px, ${(cur.vaultY + smy * 6).toFixed(1)}px, 0)`;
      }
      if (hasSeedance && seedanceLayer && seedanceVideo) {
        seedanceLayer.style.transform = `translate3d(${(cur.bx * 0.88).toFixed(1)}px, ${(cur.by * 0.45).toFixed(1)}px, 0) scale(${cur.scale.toFixed(3)})`;
        // On Hero top (scrollY < 45) OR during active spray click burst: PLAY LIVE!
        // When scrolling down through Acts II–IV: smooth Apple-style 1:1 scroll-scrubbing!
        if (tgt.heroLive || now < sprayBurstUntil) {
          if (seedanceVideo.paused) seedanceVideo.play().catch(() => {});
          cur.vidTime = seedanceVideo.currentTime || 0;
        } else {
          if (!seedanceVideo.paused) seedanceVideo.pause();
          if (Math.abs(seedanceVideo.currentTime - cur.vidTime) > 0.035) {
            try { seedanceVideo.currentTime = cur.vidTime; } catch (_e) {}
          }
        }
      } else if (bottleAnchor && bottle3d) {
        bottleAnchor.style.transform = `translate3d(${cur.bx.toFixed(1)}px, ${(cur.by + floatY).toFixed(1)}px, 0) scale(${cur.scale.toFixed(3)})`;
        bottle3d.style.transform = `rotateX(${(-smy * 10).toFixed(2)}deg) rotateY(${(cur.rotY + smx * 14).toFixed(2)}deg) rotateZ(${(cur.rotZ + Math.cos(t * 1.1) * 1.5).toFixed(2)}deg)`;
        bottle3d.classList.toggle('is-open', formulaOpen || now < sprayBurstUntil);
      }
      sprayBtn?.style.setProperty('--pill-x', `${cur.bx.toFixed(1)}px`);
    }

    if (ctx) {
      ctx.clearRect(0, 0, W, H);
      if (cur.ribbonOpacity > 0.02) {
        const ribA = cur.ribbonOpacity;
        ctx.lineWidth = 0.8;
        for (let r = 0; r < ribbons.length; r++) {
          const rb = ribbons[r], cy = rb.baseY * H, pts = rb.density;
          ctx.beginPath();
          for (let j = 0; j < pts; j++) {
            const f = j / (pts - 1), px = f * (W + 80) - 40;
            const py = cy + Math.sin(px * rb.freq + t * rb.speed + rb.phase) * rb.amp
              + Math.cos(px * rb.freq * 2.1 - t * rb.speed * 0.7 + rb.phase * 1.5) * (rb.amp * 0.52)
              + smy * 32 * Math.sin(f * Math.PI);
            if (j === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = rb.gold ? `rgba(244,196,108,${(ribA * 0.14).toFixed(3)})` : `rgba(232,228,220,${(ribA * 0.1).toFixed(3)})`;
          ctx.stroke();

          for (let j = 0; j < pts; j++) {
            const f = j / (pts - 1), px = f * (W + 80) - 40;
            const py = cy + Math.sin(px * rb.freq + t * rb.speed + rb.phase) * rb.amp
              + Math.cos(px * rb.freq * 2.1 - t * rb.speed * 0.7 + rb.phase * 1.5) * (rb.amp * 0.52)
              + smy * 32 * Math.sin(f * Math.PI);
            const alpha = ribA * (0.35 + 0.65 * Math.sin(t * 2.8 + j * 0.6 + r)) * Math.sin(f * Math.PI) * (rb.gold ? 0.85 : 0.66);
            if (alpha < 0.03) continue;
            ctx.fillStyle = rb.gold ? `rgba(250,212,134,${alpha.toFixed(3)})` : `rgba(240,236,228,${alpha.toFixed(3)})`;
            const sz = rb.gold ? 1.8 : 1.4;
            ctx.fillRect(px, py, sz, sz);
          }
        }
      }
      for (const d of dust) {
        d.x += d.vx + smx * 0.15; d.y += d.vy + Math.sin(t + d.ph) * 0.12;
        if (d.x > W + 10) d.x = -10; if (d.y < -10) d.y = H + 10; if (d.y > H + 10) d.y = -10;
        const g = d.a * (0.65 + 0.35 * Math.sin(t * 1.8 + d.ph));
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 6.283);
        ctx.fillStyle = d.gold ? `rgba(245,200,114,${g.toFixed(3)})` : `rgba(232,228,220,${(g * 0.7).toFixed(3)})`;
        ctx.fill();
      }
      for (let i = mist.length - 1; i >= 0; i--) {
        const m = mist[i]; m.life++;
        if (m.life >= m.maxLife) { mist.splice(i, 1); continue; }
        m.vx *= 0.968; m.vy = m.vy * 0.968 - 0.025; m.x += m.vx; m.y += m.vy;
        const p = m.life / m.maxLife, a = Math.sin((1 - p) * Math.PI * 0.5) * 0.65;
        ctx.beginPath(); ctx.arc(m.x, m.y, m.r * (1 + p * 1.8), 0, 6.283);
        ctx.fillStyle = m.gold ? `rgba(248,206,126,${a.toFixed(3)})` : `rgba(255,245,230,${(a * 0.72).toFixed(3)})`;
        ctx.fill();
      }
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  /* 7. Interactive Spray Action (jumps straight to exact 4.1s Seedance spray burst!) */
  const triggerSpray = () => {
    sprayBurstUntil = performance.now() + 5200;
    if (W > 768 && hasSeedance && seedanceVideo) {
      try {
        seedanceVideo.currentTime = 4.1;
        seedanceVideo.play().catch(() => {});
      } catch (_e) {}
    } else if (W <= 768 && mbVideo && mbVideoBox?.classList.contains('active')) {
      try {
        mbVideo.currentTime = 4.1;
        mbVideo.play().catch(() => {});
      } catch (_e) {}
    } else {
      mbBottle?.classList.add('is-open');
      setTimeout(() => mbBottle?.classList.remove('is-open'), 2200);
    }
    let ox = W * 0.5 + cur.bx, oy = H * 0.34 + cur.by;
    if (W <= 768 && mbVideoBox?.classList.contains('active')) {
      const rc = mbVideoBox.getBoundingClientRect();
      ox = rc.left + rc.width * 0.5; oy = rc.top + rc.height * 0.32;
    } else if (W <= 768 && mbBottle && !mbBottle.classList.contains('hidden')) {
      const rc = mbBottle.getBoundingClientRect();
      ox = rc.left + rc.width * 0.52; oy = rc.top + rc.height * 0.14;
    }
    spawnMist(ox, oy, W <= 768 ? 72 : 120);
  };
  sprayBtn?.addEventListener('click', triggerSpray);
  qs('#mb-spray')?.addEventListener('click', triggerSpray);
  mbVideoBox?.addEventListener('click', triggerSpray);
  mbBottle?.addEventListener('click', triggerSpray);

  /* 8. Scent Row Spotlight Shift */
  const RAYS = {
    dau: ['rgba(244, 186, 78, 0.28)', 'rgba(204, 118, 28, 0.12)'],
    giua: ['rgba(226, 134, 42, 0.30)', 'rgba(156, 62, 18, 0.14)'],
    cuoi: ['rgba(196, 74, 24, 0.30)', 'rgba(143, 29, 29, 0.16)']
  };
  const scentRows = qsa('.scent-row');
  scentRows.forEach(row => {
    row.addEventListener('click', () => {
      scentRows.forEach(r => r.classList.remove('active'));
      row.classList.add('active');
      const cols = RAYS[row.dataset.tier] || RAYS.dau;
      godRay?.style.setProperty('--ray-core', cols[0]);
      godRay?.style.setProperty('--ray-mid', cols[1]);
      if (W > 768) {
        spawnMist(W * 0.5 + cur.bx, H * 0.34 + cur.by, 46);
        if (hasSeedance && seedanceVideo) {
          const tierT = { dau: 4.9, giua: 6.1, cuoi: 7.8 }[row.dataset.tier] || 5.5;
          sprayBurstUntil = performance.now() + 2600;
          try {
            seedanceVideo.currentTime = tierT;
            seedanceVideo.play().catch(() => {});
          } catch (_e) {}
        }
      }
    });
  });

  /* 9. Package Selector & Minimal Form */
  const PKGS = {
    '1': { name: '01 Chai Malvador 30 ml', price: '749.000đ', short: '1 Chai · 30 ml' },
    '2': { name: 'Combo 2 Chai Malvador', price: '1.399.000đ', short: 'Combo 2 · Tiết kiệm 99K' },
    '3': { name: 'Combo 3 Chai Malvador', price: '1.999.000đ', short: 'Combo 3 · Tiết kiệm 248K' }
  };
  let chosen = '3';
  const pkgRows = qsa('.pkg-row');
  const setPkg = id => {
    chosen = PKGS[id] ? id : '3';
    pkgRows.forEach(r => r.classList.toggle('selected', r.dataset.pkg === chosen));
    const p = PKGS[chosen];
    if (qs('#sticky-pkg')) qs('#sticky-pkg').textContent = p.short;
    if (qs('#sticky-price')) qs('#sticky-price').textContent = p.price;
    if (qs('#submit-label')) qs('#submit-label').textContent = `Đặt ${p.name} · ${p.price}`;
  };
  pkgRows.forEach(r => r.addEventListener('click', () => setPkg(r.dataset.pkg)));
  setPkg('3');

  const form = qs('#order-form');
  const confirmEl = qs('#order-confirm');
  form?.addEventListener('submit', e => {
    e.preventDefault();
    const ten = (qs('#f-ten')?.value || '').trim();
    const sdt = (qs('#f-sdt')?.value || '').trim();
    const dc = (qs('#f-diachi')?.value || '').trim();
    if (!ten || !sdt || !dc) return;
    const code = 'MLV-' + Math.floor(100000 + Math.random() * 900000);
    const p = PKGS[chosen];
    try { localStorage.setItem('malvador_order', JSON.stringify({ code, ten, sdt, dc, goi: p.name, gia: p.price })); } catch (_e) {}
    if (confirmEl) {
      confirmEl.innerHTML = `<strong style="color:var(--gold-hi)">ĐÃ TIẾP NHẬN ĐƠN ${code}</strong> — ${p.name} (${p.price} · Freeship · Đóng gói kín đáo). UMIBIO sẽ liên hệ xác nhận qua số <b>${sdt}</b>.`;
      confirmEl.classList.add('show');
    }
    form.reset();
  });

  /* 10. Lightbox */
  const lb = qs('#lightbox'), lbImg = qs('#lightbox-img');
  const openLb = (src, alt) => {
    if (!lb || !lbImg) return;
    lbImg.src = src; lbImg.alt = alt || 'Malvador';
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
  };
  const closeLb = () => {
    lb?.classList.remove('open');
    document.body.style.overflow = '';
  };
  qsa('[data-zoom]').forEach(el => el.addEventListener('click', () => openLb(el.dataset.zoom, el.dataset.alt)));
  qs('#lightbox-close')?.addEventListener('click', closeLb);
  lb?.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  window.addEventListener('keydown', e => { if (e.key === 'Escape') { closeLb(); toggleDrawer(false); } });

  /* 11. Scroll Reveal */
  const revs = qsa('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }), { threshold: 0.12 });
    revs.forEach(el => io.observe(el));
  } else {
    revs.forEach(el => el.classList.add('in'));
  }
})();
