/* ==========================================================================
   MALVADOR v3 — ORCHESTRATOR
   WebGL2 3D Stage Choreography + Scroll-Expanding Dual TVC + Boutique Logic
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
  window.addEventListener('load', () => setTimeout(finishPreloader, 360));
  setTimeout(finishPreloader, 1100);

  /* 2. Header, Drawer & Active Nav */
  const header = qs('#site-header');
  const scrollLine = qs('#scroll-line');
  const navLinks = qsa('.nav a');
  const navIds = ['hero', 'tvc-xit-huong', 'tang-huong', 'tvc-nguoi-mau', 'lop-giap', 'hinh-anh'];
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

  /* 3. Scroll-Locked 1080p Cinema Scrubbing (Desktop) + Instant Fast-Cut Autoplay (Mobile) */
  const sprayVideo = qs('#tvc-spray-video');
  const modelVideo = qs('#tvc-model-video');
  const sprayBar = qs('#spray-bar');
  const modelBar = qs('#model-bar');
  const sprayFrame = qs('#tvc-spray-frame');
  const modelFrame = qs('#tvc-model-frame');
  const secSpray = qs('#tvc-xit-huong');
  const secModel = qs('#tvc-nguoi-mau');

  let sprayManualUntil = 0;
  let modelManualUntil = 0;
  let spraySmoothT = 0;
  let modelSmoothT = 0;

  // On Mobile (<=768px), autoplay fast-cut 5.3s / 5.8s videos immediately when visible
  const bindMobileAutoplay = vid => {
    if (!vid || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(entries => {
      if (window.innerWidth > 768) return;
      entries.forEach(en => {
        if (en.isIntersecting && en.intersectionRatio >= 0.25) {
          vid.play().catch(() => {});
        } else {
          vid.pause();
        }
      });
    }, { threshold: [0, 0.25, 0.6] });
    io.observe(vid);
  };
  bindMobileAutoplay(sprayVideo);
  bindMobileAutoplay(modelVideo);

  // Beat jump controls for TVC #1 (snappy 5.37s timeline!)
  const beatBtns = qsa('.beat-btn');
  beatBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTime = parseFloat(btn.dataset.time || '0');
      beatBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      if (sprayVideo) {
        sprayManualUntil = performance.now() + 5600;
        try {
          sprayVideo.currentTime = targetTime;
          sprayVideo.play().catch(() => {});
        } catch (_e) {}
      }
    });
  });

  qs('#replay-spray-btn')?.addEventListener('click', () => {
    if (!sprayVideo) return;
    sprayManualUntil = performance.now() + 5600;
    try {
      sprayVideo.currentTime = 0.05;
      sprayVideo.play().catch(() => {});
    } catch (_e) {}
  });

  qs('#replay-model-btn')?.addEventListener('click', () => {
    if (!modelVideo) return;
    modelManualUntil = performance.now() + 6000;
    try {
      modelVideo.currentTime = 0.05;
      modelVideo.play().catch(() => {});
    } catch (_e) {}
  });

  // Cancel manual autoplay smoothly if user manually scrolls the wheel inside a TVC chapter
  window.addEventListener('wheel', () => {
    if (window.innerWidth > 768) {
      sprayManualUntil = 0;
      modelManualUntil = 0;
    }
  }, { passive: true });

  // Drive a pinned TVC video directly with scroll progress (0% -> 100%) so user NEVER scrolls past the action!
  const drivePinnedTvc = (section, frame, video, bar, manualUntil, smoothRef, now) => {
    if (!section || !frame || !video) return smoothRef;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const dur = (video.duration && isFinite(video.duration)) ? video.duration : 5.5;

    if (vw <= 768) {
      if (bar && dur) bar.style.width = `${((video.currentTime || 0) / dur) * 100}%`;
      return video.currentTime || 0;
    }

    const rc = section.getBoundingClientRect();
    const travel = Math.max(section.offsetHeight - vh, 1);

    // Smoothly expand clip-path from subtle frame to full 100% cinema right as top locks
    const enter = smoothstep(vh * 0.72, 0, rc.top);
    const leave = 1 - smoothstep(0, -vh * 0.45, rc.bottom - vh);
    const open = clamp(Math.min(enter, leave), 0, 1);
    frame.style.setProperty('--inset-y', `${((1 - open) * 3.8).toFixed(2)}%`);
    frame.style.setProperty('--inset-x', `${((1 - open) * 4.2).toFixed(2)}%`);

    // Map entire sticky scroll travel + slight entry lead-in smoothly across 0 -> dur
    const rawProg = clamp((-rc.top + vh * 0.14) / (travel + vh * 0.14), 0, 1);
    const targetT = rawProg * Math.max(dur - 0.04, 0.1);

    if (now < manualUntil) {
      if (video.paused) video.play().catch(() => {});
      smoothRef = video.currentTime || 0;
    } else if (rc.top < vh && rc.bottom > 0) {
      if (!video.paused) video.pause();
      smoothRef = lerp(smoothRef, targetT, 0.22);
      if (Math.abs((video.currentTime || 0) - smoothRef) > 0.02) {
        try { video.currentTime = smoothRef; } catch (_e) {}
      }
    } else {
      if (!video.paused) video.pause();
    }

    if (bar && dur) bar.style.width = `${clamp((smoothRef / dur) * 100, 0, 100)}%`;
    return smoothRef;
  };

  const updateCinemaHud = now => {
    spraySmoothT = drivePinnedTvc(secSpray, sprayFrame, sprayVideo, sprayBar, sprayManualUntil, spraySmoothT, now);
    modelSmoothT = drivePinnedTvc(secModel, modelFrame, modelVideo, modelBar, modelManualUntil, modelSmoothT, now);

    if (sprayVideo) {
      const t = spraySmoothT;
      const activeKey = t < 1.05 ? '0.1' : t < 3.45 ? '1.2' : '3.6';
      beatBtns.forEach(b => b.classList.toggle('active', b.dataset.time === activeKey));
    }
  };

  /* 4. WebGL2 + 3D Bottle Stage Scroll Choreography (Acts I & IV) */
  const stage3d = qs('#stage-3d');
  const chromeWord = qs('#chrome-word');
  const bottleRig = qs('#bottle-rig');
  const bottleCard = qs('#bottle-card');
  const secHero = qs('#hero');
  const secChamber = qs('#lop-giap');
  const secLookbook = qs('#hinh-anh');

  let mx = 0, my = 0, smx = 0, smy = 0;
  window.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    mx = (e.clientX / window.innerWidth - 0.5) * 2;
    my = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  const cur = {
    stageOpacity: 1,
    wordOpacity: 1,
    bottleY: 0,
    bottleScale: 1,
    beamStrength: 1,
    beamWarmth: 0.08,
    filamentStrength: 0.16,
    chamberStrength: 0
  };

  const startTime = performance.now();
  const loop = now => {
    const t = (now - startTime) * 0.001;
    const sy = window.scrollY;
    const vw = window.innerWidth;
    const vh = Math.max(window.innerHeight, 600);
    const maxS = Math.max(document.documentElement.scrollHeight - vh, 1);

    if (scrollLine) scrollLine.style.width = `${(sy / maxS) * 100}%`;
    header?.classList.toggle('scrolled', sy > 32);

    // Active nav tracking
    let curId = 'hero';
    for (const s of navSections) {
      if (s.offsetTop - vh * 0.45 <= sy) curId = s.id;
    }
    navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + curId));

    // Drive scroll-scrubbed pinned 1080p TVC theaters
    updateCinemaHud(now);

    // Compute targets for Hero (Act I) and WebGL Chamber (Act IV)
    const heroExit = secSpray ? smoothstep(secHero.offsetTop + vh * 0.25, secSpray.offsetTop - vh * 0.12, sy) : 0;
    const chamberTop = secChamber ? secChamber.offsetTop : vh * 5;
    const lookbookTop = secLookbook ? secLookbook.offsetTop : vh * 6.5;

    const chamberIn = smoothstep(chamberTop - vh * 0.72, chamberTop - vh * 0.08, sy);
    const chamberOut = smoothstep(lookbookTop - vh * 0.78, lookbookTop - vh * 0.15, sy);
    const inChamber = chamberIn * (1 - chamberOut);
    const inHero = 1 - heroExit;

    const tgtStage = clamp(Math.max(inHero, inChamber), 0, 1);
    const tgtWord = inHero;
    const tgtBottleY = lerp(0, -48, heroExit) * (1 - chamberIn) + lerp(44, 0, chamberIn) * chamberIn - chamberOut * 90;
    const tgtBottleScale = lerp(1.0, 0.86, inChamber);
    const tgtBeam = clamp(inHero * 1.0 + inChamber * 0.72, 0.08, 1.0);
    const tgtWarmth = lerp(0.06, 0.22, inChamber);
    const tgtFilaments = clamp(inHero * 0.18 + inChamber * 1.0, 0.06, 1.0);
    const tgtChamber = inChamber;

    const k = 0.09;
    cur.stageOpacity = lerp(cur.stageOpacity, tgtStage, 0.12);
    cur.wordOpacity = lerp(cur.wordOpacity, tgtWord, k);
    cur.bottleY = lerp(cur.bottleY, tgtBottleY, k);
    cur.bottleScale = lerp(cur.bottleScale, tgtBottleScale, k);
    cur.beamStrength = lerp(cur.beamStrength, tgtBeam, k);
    cur.beamWarmth = lerp(cur.beamWarmth, tgtWarmth, k);
    cur.filamentStrength = lerp(cur.filamentStrength, tgtFilaments, k);
    cur.chamberStrength = lerp(cur.chamberStrength, tgtChamber, k);

    smx = lerp(smx, mx, 0.065);
    smy = lerp(smy, my, 0.065);

    // Push smooth uniforms to WebGL2 stage
    if (window.MALVADOR_GL) {
      window.MALVADOR_GL.mouseX = smx;
      window.MALVADOR_GL.mouseY = -smy;
      window.MALVADOR_GL.beamStrength = cur.beamStrength;
      window.MALVADOR_GL.beamWarmth = cur.beamWarmth;
      window.MALVADOR_GL.filamentStrength = cur.filamentStrength;
      window.MALVADOR_GL.chamberStrength = cur.chamberStrength;
      window.MALVADOR_GL.chamberX = smx * 0.025;
      window.MALVADOR_GL.chamberY = -smy * 0.02;
    }

    // Drive Desktop 3D Chrome Wordmark & Levitating Bottle
    if (vw > 768 && stage3d) {
      stage3d.style.opacity = cur.stageOpacity.toFixed(3);
      if (chromeWord) {
        chromeWord.style.opacity = cur.wordOpacity.toFixed(3);
        chromeWord.style.transform = `translate3d(${(-smx * 18).toFixed(1)}px, ${(-smy * 10).toFixed(1)}px, 0)`;
      }
      if (bottleRig && bottleCard) {
        const floatY = Math.sin(t * 1.35) * 10;
        const rotY = Math.sin(t * 0.72) * 8 + smx * 16;
        const rotX = -smy * 11;
        const rotZ = Math.cos(t * 0.9) * 1.4;
        bottleRig.style.transform = `translate3d(${(smx * 14).toFixed(1)}px, ${(cur.bottleY + floatY).toFixed(1)}px, 0) scale(${cur.bottleScale.toFixed(3)})`;
        bottleCard.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg)`;
      }
    }

    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  /* 5. Boutique Dynamic Product Switcher & Reservation Form */
  const PKGS = {
    '1': {
      name: '01 Chai Malvador (30 ml)',
      price: '749.000đ',
      short: '1 Chai · 30 ml',
      img: 'anh/bottle-capped.webp'
    },
    '2': {
      name: 'Combo 2 Chai Malvador (2 × 30 ml)',
      price: '1.399.000đ',
      short: 'Combo 2 · Tiết kiệm 99K',
      img: 'anh/unbox-noir.webp'
    },
    '3': {
      name: 'Combo 3 Chai Malvador (3 × 30 ml)',
      price: '1.999.000đ',
      short: 'Combo 3 · Tiết kiệm 248K',
      img: 'anh/box-duo-tilt.webp'
    }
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

  /* 6. Lightbox */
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

  /* 7. Scroll Reveal */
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
