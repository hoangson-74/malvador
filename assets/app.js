/* ==========================================================================
   MALVADOR v4 — CONTINUOUS 3D SCROLL CHOREOGRAPHY ORCHESTRATOR
   One Unbroken Journey: Hero -> 360° Cap Lift & 3D Spray -> 5600 Silk Filaments
   -> 3D Optical Glass Chamber -> Real Drive Model Lookbook -> Boutique Order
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

  /* 3. Mouse & Touch Pointer Tracking for Live 3D Bottle Parallax */
  window.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || !window.MALVADOR_3D) return;
    window.MALVADOR_3D.mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    window.MALVADOR_3D.mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  /* 4. Continuous Seamless Scroll Mapping -> Three.js 3D Scene (Acts I -> IV) */
  const chromeBackdrop = qs('#chrome-backdrop');
  const sprayPill = qs('#spray-pill');
  const secScent = qs('#tang-huong');
  const secSens = qs('#sensfeel');
  const secChamber = qs('#lop-giap');
  const secLookbook = qs('#hinh-anh');

  const updateScroll = () => {
    const sy = window.scrollY;
    const vw = window.innerWidth;
    const vh = Math.max(window.innerHeight, 600);
    const maxS = Math.max(document.documentElement.scrollHeight - vh, 1);

    if (scrollLine) scrollLine.style.width = `${(sy / maxS) * 100}%`;
    header?.classList.toggle('scrolled', sy > 32);

    let curId = 'hero';
    for (const s of navSections) {
      if (s.offsetTop - vh * 0.45 <= sy) curId = s.id;
    }
    navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + curId));

    const tScent = secScent ? secScent.offsetTop : vh;
    const tSens = secSens ? secSens.offsetTop : vh * 2.2;
    const tChamb = secChamber ? secChamber.offsetTop : vh * 3.3;
    const tLook = secLookbook ? secLookbook.offsetTop : vh * 4.5;

    // 4 seamless continuous weights across the single unbroken 3D world
    const w1 = smoothstep(tScent - vh * 0.72, tScent - vh * 0.05, sy); // Hero -> Act II (Cap Lift & 3D Spray!)
    const w2 = smoothstep(tSens - vh * 0.72, tSens - vh * 0.05, sy);   // Act II -> Act III (6,200 3D Silk Filaments!)
    const w3 = smoothstep(tChamb - vh * 0.72, tChamb - vh * 0.05, sy); // Act III -> Act IV (3D Optical Glass Chamber!)
    const w4 = smoothstep(tLook - vh * 0.82, tLook - vh * 0.08, sy);   // Act IV -> Act V (Real Model Lookbook)

    const isMob = vw <= 768;

    // Bottle 3D coordinates: ONE CONTINUOUS PATH (Zero cuts!)
    let x = isMob ? 0 : lerp(0, -1.62, w1);
    x = lerp(x, 0, w2);

    let y = isMob ? lerp(0.32, 0.95, w1) : lerp(-0.04, -0.06, w1);
    y = lerp(y, isMob ? 0.68 : 0.16, w2);
    y = lerp(y, isMob ? -0.02 : -0.10, w3);
    y = lerp(y, 3.8, w4);

    let scale = isMob ? lerp(0.64, 0.58, w1) : lerp(1.0, 1.04, w1);
    scale = lerp(scale, isMob ? 0.60 : 0.92, w2);
    scale = lerp(scale, isMob ? 0.48 : 0.78, w3);

    // Clean three-quarter showcase rotation — gold helmet & MALVADOR face ALWAYS stay heroically visible!
    // Hero (0) -> Act II (+0.38 rad facing right toward scent notes!) -> Act III (-0.34 rad) -> Act IV (0 front-center!)
    let rotY = lerp(0, 0.38, w1);
    rotY = lerp(rotY, -0.34, w2);
    rotY = lerp(rotY, 0, w3);

    let rotX = lerp(0.02, 0.06, w1);
    rotX = lerp(rotX, -0.04, w2);
    rotX = lerp(rotX, 0.02, w3);

    // Tilt 14° right in Act II so 3D gold atomizer fires spray plume cleanly rightward toward the 3 scent notes!
    let rotZ = lerp(0, isMob ? -0.14 : -0.22, w1);
    rotZ = lerp(rotZ, 0.06, w2);
    rotZ = lerp(rotZ, 0, w3);

    // 3D Cap lifts smoothly straight up during Act II & closes cleanly back on in Act III/IV!
    const capLift = clamp(w1 * (1 - w2 * 1.15), 0, 1);
    const sprayAuto = clamp((w1 - 0.25) * 1.6 * (1 - w2 * 1.6), 0, 1);

    // Volumetric spotlight, 6,200 3D silk filaments, and centered 3D Optical Fresnel Glass Chamber
    const beamStrength = clamp(1.0 - w4, 0, 1);
    const beamWarmth = clamp(0.03 + w1 * 0.26 * (1 - w2) + w3 * 0.12, 0, 0.36);
    const beamShiftX = isMob ? 0 : lerp(0, -0.24, w1 * (1 - w2));
    const filaments = clamp((0.14 + w2 * 0.92) * (1 - w4), 0, 1);
    const chamberOpacity = clamp(w3 * (1 - w4), 0, 1);
    const chamberY = lerp(1.5, isMob ? 0.04 : 0.02, w3) + w4 * 3.8;
    const wordOpacity = clamp((1 - w1 * 0.72) * (1 - w2 * 0.9), 0, 1);
    const wordX = -w1 * 0.55;
    const stageOpacity = 1 - w4;

    if (window.MALVADOR_3D) {
      Object.assign(window.MALVADOR_3D.target, {
        x, y, z: 0,
        scale, rotX, rotY, rotZ,
        capLift, sprayAuto,
        beamStrength, beamWarmth, beamShiftX,
        filaments, chamberOpacity, chamberY, wordOpacity, wordX, stageOpacity
      });
    }

    // Hide DOM fallback wordmark (now rendered in true 3D physically BEHIND the bottle!)
    if (chromeBackdrop) chromeBackdrop.style.display = 'none';

    // Floating spray trigger tracks bottle horizontally on Desktop; on Mobile shows only in Act II (never covers Hero CTA or Act IV dossier!)
    if (sprayPill) {
      const hidePill = isMob ? (w1 < 0.35 || w2 > 0.45) : (w4 > 0.2);
      sprayPill.classList.toggle('hidden', hidePill);
      if (!isMob) {
        sprayPill.style.setProperty('--pill-x', `${(x * 165).toFixed(1)}px`);
      } else {
        sprayPill.style.setProperty('--pill-x', '0px');
      }
    }
  };

  window.addEventListener('scroll', updateScroll, { passive: true });
  window.addEventListener('resize', updateScroll, { passive: true });
  updateScroll();

  /* 5. Interactive 3D Mist Spray Actions (Hero + Floating Pill + Scent Tiers) */
  const fire3DSpray = (warm = 1.0) => {
    window.MALVADOR_3D?.triggerSpray(warm);
  };
  sprayPill?.addEventListener('click', () => fire3DSpray(1.0));
  qs('#hero-spray-link')?.addEventListener('click', () => fire3DSpray(1.0));

  const scentRows = qsa('.scent-row');
  const TIER_WARM = { dau: 0.72, giua: 1.0, cuoi: 1.15 };
  scentRows.forEach(row => {
    row.addEventListener('click', () => {
      scentRows.forEach(r => r.classList.remove('active'));
      row.classList.add('active');
      fire3DSpray(TIER_WARM[row.dataset.tier] || 1.0);
    });
  });

  /* 6. Boutique Dynamic Product Switcher & Reservation Form */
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

  /* 7. Lightbox */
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

  /* 8. Scroll Reveal */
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
