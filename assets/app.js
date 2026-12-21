/* ==========================================================================
   MALVADOR v5 — APPLE / DIOR 60FPS PRE-DECODED PHOTOREALISTIC SEQUENCE ENGINE
   Zero fake 3D blocks · Zero video lag · Instant 0ms scroll scrubbing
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
  const finishPreloader = () => preloader && preloader.classList.add('done');

  /* 2. Header, Nav & Mobile Drawer */
  const header = qs('#site-header');
  const scrollLine = qs('#scroll-line');
  const navLinks = qsa('.nav a');
  const navIds = ['hero', 'tang-huong', 'sensfeel', 'lop-giap', 'hinh-anh'];
  const navSections = navIds.map(id => qs('#' + id)).filter(Boolean);

  const drawer = qs('#drawer');
  const toggleDrawer = open => {
    if (!drawer) return;
    drawer.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  qs('#menu-btn')?.addEventListener('click', () => toggleDrawer(true));
  qs('#drawer-close')?.addEventListener('click', () => toggleDrawer(false));
  qsa('.drawer a').forEach(a => a.addEventListener('click', () => toggleDrawer(false)));

  /* 3. 96-Frame High-Sharpness Photorealistic Sequence Loader (0ms Scrub Latency!) */
  const FRAME_COUNT = 96;
  const frames = new Array(FRAME_COUNT).fill(null);
  const ready = new Array(FRAME_COUNT).fill(false);

  const pad3 = n => String(n).padStart(3, '0');
  const loadFrame = idx => {
    if (frames[idx]) return;
    const img = new Image();
    img.decoding = 'async';
    img.src = `anh/seq/f${pad3(idx)}.webp`;
    img.onload = () => {
      ready[idx] = true;
      if (idx === 0) {
        drawCurrentFrame(true);
        setTimeout(finishPreloader, 180);
      }
    };
    frames[idx] = img;
  };

  // Priority pass: Frame 0 immediate, then every 4th keyframe, then backfill all 96 smoothly
  loadFrame(0);
  setTimeout(() => {
    for (let i = 4; i < FRAME_COUNT; i += 4) loadFrame(i);
    setTimeout(() => {
      for (let i = 1; i < FRAME_COUNT; i++) {
        if (i % 4 !== 0) loadFrame(i);
      }
    }, 120);
  }, 40);
  setTimeout(finishPreloader, 1100);

  const getBestFrame = idx => {
    const k = clamp(Math.round(idx), 0, FRAME_COUNT - 1);
    if (ready[k]) return frames[k];
    for (let d = 1; d < FRAME_COUNT; d++) {
      if (k - d >= 0 && ready[k - d]) return frames[k - d];
      if (k + d < FRAME_COUNT && ready[k + d]) return frames[k + d];
    }
    return null;
  };

  /* 4. Canvas Setup & Smart Responsive Framing */
  const stage = qs('#cinema-stage');
  const beam = qs('#cinema-beam');
  const seqWrap = qs('#seq-wrap');
  const canvas = qs('#seq-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const chromeBackdrop = qs('#chrome-backdrop');
  const glassVault = qs('#glass-vault');
  const sprayPill = qs('#spray-pill');

  let cw = window.innerWidth;
  let ch = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const resizeCanvas = () => {
    cw = window.innerWidth;
    ch = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    drawCurrentFrame(true);
  };
  window.addEventListener('resize', resizeCanvas, { passive: true });

  /* 5. Continuous Scroll State -> Smooth Interpolated 60fps Engine */
  const secHero = qs('#hero');
  const secScent = qs('#tang-huong');
  const secSens = qs('#sensfeel');
  const secChamber = qs('#lop-giap');
  const secLookbook = qs('#hinh-anh');
  const scentRows = qsa('.scent-row');

  const target = {
    frame: 0,
    shiftX: 0,       // horizontal stage glide (px fraction of viewport width)
    scale: 1.0,
    wordOp: 1.0,
    vaultOp: 0.0,
    stageOp: 1.0,
    beamOp: 1.0
  };
  const cur = { ...target };

  let mouseX = 0, mouseY = 0, smx = 0, smy = 0;
  let burstActive = false;
  let burstStart = 0;
  let lastDrawnKey = '';
  let userSelectedTier = false;

  window.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  const setActiveTier = tierIdx => {
    scentRows.forEach((r, i) => r.classList.toggle('active', i === tierIdx));
  };

  const computeTargets = () => {
    const sy = window.scrollY;
    const vh = Math.max(window.innerHeight, 600);
    const maxS = Math.max(document.documentElement.scrollHeight - vh, 1);
    const isMob = cw <= 768;

    if (scrollLine) scrollLine.style.width = `${(sy / maxS) * 100}%`;
    header?.classList.toggle('scrolled', sy > 32);

    let curId = 'hero';
    for (const s of navSections) {
      if (s.offsetTop - vh * 0.45 <= sy) curId = s.id;
    }
    navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + curId));

    const tScent = secScent ? secScent.offsetTop : vh;
    const hScent = secScent ? secScent.offsetHeight : vh * 2;
    const tSens = secSens ? secSens.offsetTop : tScent + hScent;
    const hSens = secSens ? secSens.offsetHeight : vh * 1.4;
    const tChamb = secChamber ? secChamber.offsetTop : tSens + hSens;
    const hChamb = secChamber ? secChamber.offsetHeight : vh * 1.3;
    const tLook = secLookbook ? secLookbook.offsetTop : tChamb + hChamb;

    // Normalized continuous progress across each act (Mobile leads slightly so golden mist blasts right when #tang-huong enters!)
    const pHero = clamp(sy / Math.max(tScent, 1), 0, 1);
    const scentLead = isMob ? vh * 0.52 : vh * 0.35;
    const pScent = clamp((sy - tScent + scentLead) / Math.max(hScent - vh * 0.25, vh * 0.8), 0, 1);
    const pSens = clamp((sy - tSens + vh * 0.45) / Math.max(hSens - vh * 0.2, vh * 0.7), 0, 1);
    const pChamb = clamp((sy - tChamb + vh * 0.45) / Math.max(hChamb - vh * 0.2, vh * 0.65), 0, 1);
    const pOut = smoothstep(tLook - vh * 0.72, tLook - vh * 0.05, sy);

    // Map continuous scroll to the 96 photorealistic frames (ZERO cuts!):
    // Hero: 0..10 | Act II Cap Lift + Mist Spray: 10..57 | Act III Smoke Swirl: 57..84 | Act IV Vault: 84..95
    let frame = lerp(0, 10, pHero);
    if (pScent > 0) frame = lerp(10, 57, pScent);
    if (pSens > 0) frame = lerp(57, 84, pSens);
    if (pChamb > 0) frame = lerp(84, 95, pChamb);

    // Sync active scent tier row smoothly while scrolling through Act II spray!
    if (pScent > 0.05 && pScent < 0.98 && !userSelectedTier) {
      const tierIdx = pScent < 0.42 ? 0 : (pScent < 0.72 ? 1 : 2);
      setActiveTier(tierIdx);
    }

    // Smooth horizontal stage glide (Desktop glides left in Act II so mist sprays right into scent rows!)
    const inScent = smoothstep(0.0, 0.20, pScent) * (1 - smoothstep(0.0, 0.35, pSens));
    const shiftX = isMob ? 0 : -0.175 * inScent;

    // Gentle optical breathing scale across acts
    const inChamb = smoothstep(0.08, 0.48, pChamb) * (1 - pOut);
    const scale = isMob
      ? 1.0
      : lerp(1.0, 1.06, inScent) * lerp(1.0, 0.94, inChamb);

    target.frame = frame;
    target.shiftX = shiftX;
    target.scale = scale;
    target.wordOp = clamp(1 - pHero * 1.65, 0, 1);
    target.vaultOp = inChamb;
    target.stageOp = 1 - pOut;
    target.beamOp = clamp((1 - inScent * 0.45) * (1 - pOut), 0, 1);

    // Floating spray trigger: Hidden on Hero (Hero already has "Mở nắp xịt thử" + CUỘN!) -> appears cleanly in Acts II-IV!
    if (sprayPill) {
      const hidePill = isMob ? (pScent < 0.05 || pSens > 0.25) : (pScent < 0.04 || pOut > 0.25);
      sprayPill.classList.toggle('hidden', hidePill);
      sprayPill.style.setProperty('--pill-x', isMob ? '0px' : `${(shiftX * cw * 0.85).toFixed(1)}px`);
    }
  };

  /* 6. Crisp Retina Canvas Draw (Smart Framing on Both Desktop 1440px & Mobile 375px!) */
  const drawCurrentFrame = (force = false) => {
    const frameIdx = burstActive
      ? cur.burstFrame
      : cur.frame;
    const img = getBestFrame(frameIdx);
    if (!img) return;

    const k = `${Math.round(frameIdx)}_${cw}_${ch}_${cur.shiftX.toFixed(3)}_${cur.scale.toFixed(3)}`;
    if (!force && k === lastDrawnKey) return;
    lastDrawnKey = k;

    const W = canvas.width;
    const H = canvas.height;
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);

    const iw = img.naturalWidth || 1600;
    const ih = img.naturalHeight || 900;
    const isMob = cw <= 768;

    if (!isMob) {
      // Desktop: Crisp cinematic fit preserving 100% of mist jet + optical crystal sharpness!
      const fitScale = Math.min(W / iw, H / ih) * 1.06 * cur.scale;
      const dw = iw * fitScale;
      const dh = ih * fitScale;
      const dx = (W - dw) * 0.5 + cur.shiftX * W;
      const dy = (H - dh) * 0.52;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, dx, dy, dw, dh);
    } else {
      // Mobile 375x812: Dynamic editorial crop framed cleanly in top 39% stage (ZERO overlap with text below!)
      const sprayPan = smoothstep(22, 46, frameIdx) * (1 - smoothstep(60, 82, frameIdx));
      const sw = lerp(860, 1220, sprayPan);
      const sx = lerp(370, 380, sprayPan);
      const sh = ih;
      const sy = 0;

      const targetH = H * 0.39;
      const targetW = targetH * (sw / sh);
      const dw = Math.min(W * 1.0, targetW);
      const dh = dw * (sh / sw);
      const dx = (W - dw) * 0.5;
      const dy = H * 0.08;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
    }
  };

  /* 7. 60fps Continuous Animation Loop */
  const tick = now => {
    const t = now * 0.001;
    const k = 0.14;
    cur.frame += (target.frame - cur.frame) * k;
    cur.shiftX += (target.shiftX - cur.shiftX) * k;
    cur.scale += (target.scale - cur.scale) * k;
    cur.wordOp += (target.wordOp - cur.wordOp) * k;
    cur.vaultOp += (target.vaultOp - cur.vaultOp) * k;
    cur.stageOp += (target.stageOp - cur.stageOp) * k;
    cur.beamOp += (target.beamOp - cur.beamOp) * k;
    smx += (mouseX - smx) * 0.06;
    smy += (mouseY - smy) * 0.06;

    // Interactive on-demand mist burst replay (frames 22 -> 58 smoothly over 1.55s!)
    if (burstActive) {
      const elapsed = (now - burstStart) / 1550;
      if (elapsed >= 1) {
        burstActive = false;
      } else {
        const ease = 1 - Math.pow(1 - elapsed, 2.2);
        cur.burstFrame = lerp(22, 58, ease);
      }
    }

    if (cur.stageOp > 0.01) {
      drawCurrentFrame(false);

      // Gentle 3D levitation & subtle mouse tilt on the photorealistic bottle stage
      const floatY = Math.sin(t * 1.35) * 4.5;
      const rx = -smy * 3.2;
      const ry = smx * 4.5;
      if (seqWrap) {
        seqWrap.style.transform = `perspective(1400px) translate3d(0, ${floatY.toFixed(2)}px, 0) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      }
    }

    if (stage) stage.style.opacity = cur.stageOp.toFixed(3);
    if (beam) beam.style.opacity = cur.beamOp.toFixed(3);
    if (chromeBackdrop) {
      chromeBackdrop.style.opacity = cur.wordOp.toFixed(3);
      chromeBackdrop.style.transform = `translate3d(${(-smx * 16).toFixed(1)}px, 0, 0)`;
    }
    if (glassVault) {
      glassVault.style.opacity = cur.vaultOp.toFixed(3);
      const vs = lerp(0.94, 1.0, cur.vaultOp);
      glassVault.style.transform = `translate(-50%, -50%) scale(${vs.toFixed(3)})`;
    }

    requestAnimationFrame(tick);
  };

  window.addEventListener('scroll', computeTargets, { passive: true });
  resizeCanvas();
  computeTargets();
  // Snap initial state immediately on first paint so there is zero slide-in glitch
  Object.assign(cur, target);
  drawCurrentFrame(true);
  requestAnimationFrame(tick);

  /* 8. Interactive Spray Replay Triggers (Hero + Pill + 3 Official Scent Tiers) */
  const triggerSprayBurst = () => {
    burstActive = true;
    burstStart = performance.now();
    cur.burstFrame = 22;
  };

  sprayPill?.addEventListener('click', triggerSprayBurst);
  qs('#hero-spray-link')?.addEventListener('click', () => {
    if (secScent) {
      const y = secScent.offsetTop + Math.min(window.innerHeight * 0.45, 420);
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
    setTimeout(triggerSprayBurst, 350);
  });

  scentRows.forEach((row, idx) => {
    row.addEventListener('click', () => {
      userSelectedTier = true;
      setActiveTier(idx);
      triggerSprayBurst();
      setTimeout(() => { userSelectedTier = false; }, 2200);
    });
  });

  /* 9. Boutique Dynamic Product Switcher & Reservation Form */
  const PKGS = {
    '1': { name: '01 Chai Malvador (30 ml)', price: '749.000đ', short: '1 Chai · 30 ml', img: 'anh/bottle-capped.webp' },
    '2': { name: 'Combo 2 Chai Malvador (2 × 30 ml)', price: '1.399.000đ', short: 'Combo 2 · Tiết kiệm 99K', img: 'anh/unbox-noir.webp' },
    '3': { name: 'Combo 3 Chai Malvador (3 × 30 ml)', price: '1.999.000đ', short: 'Combo 3 · Tiết kiệm 248K', img: 'anh/box-duo-tilt.webp' }
  };
  let chosen = '3';
  const tierRows = qsa('.tier-row');
  const boutiqueImg = qs('#boutique-img');

  const selectPkg = id => {
    chosen = PKGS[id] ? id : '3';
    const p = PKGS[chosen];
    tierRows.forEach(r => r.classList.toggle('selected', r.dataset.pkg === chosen));
    if (qs('#summary-name')) qs('#summary-name').textContent = p.name;
    if (qs('#summary-price')) qs('#summary-price').textContent = p.price;
    if (qs('#submit-label')) qs('#submit-label').textContent = `Xác nhận đặt hàng · ${p.price}`;
    if (qs('#sticky-pkg')) qs('#sticky-pkg').textContent = p.short;
    if (qs('#sticky-price')) qs('#sticky-price').textContent = p.price;

    if (boutiqueImg && boutiqueImg.getAttribute('src') !== p.img) {
      boutiqueImg.classList.add('swap');
      setTimeout(() => {
        boutiqueImg.setAttribute('src', p.img);
        boutiqueImg.classList.remove('swap');
      }, 170);
    }
  };
  tierRows.forEach(r => r.addEventListener('click', () => selectPkg(r.dataset.pkg)));
  selectPkg('3');

  const orderForm = qs('#order-form');
  const confirmEl = qs('#order-confirm');
  orderForm?.addEventListener('submit', e => {
    e.preventDefault();
    const ten = (qs('#f-ten')?.value || '').trim();
    const sdt = (qs('#f-sdt')?.value || '').trim();
    const dc = (qs('#f-diachi')?.value || '').trim();
    if (!ten || !sdt || !dc) return;
    const code = 'MLV-' + Math.floor(100000 + Math.random() * 900000);
    const p = PKGS[chosen];
    try { localStorage.setItem('malvador_order', JSON.stringify({ code, ten, sdt, dc, goi: p.name, gia: p.price })); } catch (_e) {}
    if (confirmEl) {
      confirmEl.innerHTML = `<strong>ĐÃ TIẾP NHẬN ĐƠN ${code}</strong> — ${p.name} (${p.price} · Miễn phí vận chuyển · Đóng gói kín đáo). UMIBIO sẽ liên hệ xác nhận qua số <strong>${sdt}</strong>.`;
      confirmEl.classList.add('show');
    }
    orderForm.reset();
  });

  /* 10. Full-Screen Lightbox */
  const lb = qs('#lightbox'), lbImg = qs('#lightbox-img');
  const openLb = (src, alt) => {
    if (!lb || !lbImg) return;
    lbImg.src = src; lbImg.alt = alt || 'Malvador';
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };
  const closeLb = () => {
    lb?.classList.remove('open');
    lb?.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };
  qsa('[data-zoom]').forEach(el => el.addEventListener('click', () => openLb(el.dataset.zoom, el.dataset.alt)));
  qs('#lightbox-close')?.addEventListener('click', closeLb);
  lb?.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  window.addEventListener('keydown', e => { if (e.key === 'Escape') { closeLb(); toggleDrawer(false); } });

  /* 11. Scroll Reveal */
  const reveals = qsa('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }), { threshold: 0.12 });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('in'));
  }
})();
