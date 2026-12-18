(function () {
  const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = matchMedia('(pointer: coarse)').matches;
  const weak = reduce || (navigator.deviceMemory && navigator.deviceMemory <= 4) ||
               (coarse && navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
  if (weak) document.documentElement.classList.add('lite');
  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
  const G = window.gsap, ST = window.ScrollTrigger, hasGsap = !!(G && ST);

  /* email: tap to copy */
  const mail = $('#mail');
  if (mail) mail.addEventListener('click', () => {
    const m = mail.dataset.mail, was = mail.textContent;
    const done = () => { mail.textContent = 'Copied!'; setTimeout(() => { mail.textContent = was; }, 2000); };
    if (navigator.clipboard) navigator.clipboard.writeText(m).then(done, () => { location.href = 'mailto:' + m; });
    else location.href = 'mailto:' + m;
  });

  /* ---------- lenticular cards: several pictures, one shows depending on the tilt ---------- */
  const lents = $$('.card').map((card, n) => {
    const box = card.querySelector('.lent'), srcs = (card.dataset.imgs || '').split(',').filter(Boolean);
    const imgs = srcs.map((s, i) => {
      const im = new Image(); im.className = 'lt'; im.src = s; im.alt = i ? '' : card.dataset.t + ' preview';
      im.loading = 'lazy'; im.decoding = 'async'; box.appendChild(im); return im;
    });
    const st = { box, imgs, n, t: .5, input: -1e9, vis: false };
    const set = t => {
      st.t = t; const pos = t * (imgs.length - 1);
      imgs.forEach((im, k) => { im.style.opacity = Math.max(0, 1 - Math.abs(pos - k)).toFixed(2); });
      box.style.setProperty('--sx', (t * 100).toFixed(1) + '%');
    };
    st.set = set; set(.5);
    const move = e => { const r = box.getBoundingClientRect(); st.input = performance.now(); set(clamp((e.clientX - r.left) / r.width)); };
    box.addEventListener('pointermove', move);
    box.addEventListener('pointerdown', move);
    return st;
  });
  addEventListener('deviceorientation', e => {            // tilting the phone moves the cards
    if (e.gamma == null) return;
    const t = clamp(.5 + e.gamma / 50);
    lents.forEach(l => { if (l.vis) { l.input = performance.now(); l.set(t); } });
  }, { passive: true });
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { lents.find(l => l.box === e.target.querySelector('.lent')).vis = e.isIntersecting; }));
    $$('.card').forEach(c => io.observe(c));
  } else lents.forEach(l => { l.vis = true; });

  /* ---------- project info shown beside / under the hand ---------- */
  const P = [
    { t: 'XForge Construction', d: 'Company site with a scroll-controlled intro and a 3D logo, plus a light mode for low-end phones.', g: 'HTML · CSS · JavaScript · Three.js', u: 'https://shedrackeze123.github.io/xforge-website/' },
    { t: 'OmniX Bots Dynamics', d: 'Robotics brand with a 3D robot you can drag to turn around and see from every side, a fleet gallery and a request form.', g: 'HTML · CSS · JavaScript · 3D model', u: 'https://shedrackeze123.github.io/omnix-bots-dynamics/' },
    { t: 'Payvey', d: 'Survey platform with sign-up, plans and payments, a member dashboard and an admin panel.', g: 'HTML · CSS · JavaScript', u: 'https://payvey.netlify.app' },
    { t: 'EVEX Crafts', d: 'Luxury footwear shop with a collection page, a page per shoe and ordering by WhatsApp.', g: 'HTML · CSS · JavaScript', u: 'https://evex-crafts.github.io/' }
  ];
  const setCap = i => {
    const p = P[i]; if (!p) return;
    $('#pc-n').textContent = '0' + (i + 1); $('#pc-t').textContent = p.t; $('#pc-a').href = p.u;
    $$('#plist a').forEach((a, k) => a.classList.toggle('on', k === i));
    const d = $('#pd-d'); if (d) { d.textContent = p.d; $('#pd-g').textContent = p.g; $$('.pdots i').forEach((x, k) => { x.className = k === i ? 'on' : ''; }); }
  };
  const setInfo = setCap;
  const pl = $('#plist');
  if (pl) P.forEach((p, i) => { const a = document.createElement('a'); a.href = p.u; a.target = '_blank'; a.rel = 'noopener'; a.innerHTML = '<b>0' + (i + 1) + '</b><span>' + p.t + '</span><i>&rarr;</i>'; pl.appendChild(a); });
  // put the floating card exactly above his open palm, whatever the screen size
  function place() {
    const sc = $('.scene'); if (!sc) return;
    const r = sc.getBoundingClientRect(), W = r.width, H = r.height, mob = W < 700;
    const fh = H * (mob ? .9 : .78), fw = fh * 2 / 3, ft = H - fh - H * (mob ? .02 : .012), fx = mob ? W * .02 : W * .24;   // the presenter, standing at the bottom
    const ax = fx + fw * .908, ay = ft + fh * .285, cw = mob ? W * .36 : fh * .46;                                          // the card floats just above his open palm
    const set = (k, v) => sc.style.setProperty(k, v);
    set('--fx', fx + 'px'); set('--ft', ft + 'px'); set('--fh', fh + 'px');
    set('--ax', ax + 'px'); set('--ay', ay + 'px'); set('--cw', cw + 'px');
    set('--cy', (ay - cw * .625) + 'px');                      // top edge of the card: the fixed title sits just above it
    set('--evs', (cw / 640).toFixed(4));
  }
  place(); setInfo(0); addEventListener('resize', place);

  /* ---------- no GSAP (offline CDN)? show everything plainly ---------- */
  if (!hasGsap || reduce) {
    $$('[data-a]').forEach(e => { e.style.opacity = 1; });
    $$('.card').forEach((c, i) => { if (i) c.style.display = 'none'; });
    return;
  }
  G.registerPlugin(ST);
  ST.config({ ignoreMobileResize: true });
  ST.create({ trigger: '.stage', start: 'top 90%', end: 'bottom 10%', onToggle: s => fabric.pause(s.isActive) });   // rest the silk while the presentation runs, so cards roll smoothly

  /* ---------- every text block: words rise into place as it scrolls into view ---------- */
  function split(el) {
    const parts = [];
    el.childNodes.forEach(n => { const hot = n.nodeType === 1 && n.tagName === 'EM'; n.textContent.split(/\s+/).filter(Boolean).forEach(w => parts.push([w, hot])); });
    el.textContent = '';
    parts.forEach((q, i) => {
      const s = document.createElement('span'), t = document.createElement('i');
      s.className = 'w'; t.textContent = q[0]; if (q[1]) t.className = 'hot'; s.appendChild(t); el.appendChild(s);
      if (i < parts.length - 1) el.appendChild(document.createTextNode(' '));
    });
    el.style.opacity = 1;
    return el.querySelectorAll('.w > i');
  }
  const play = ws => G.to(ws, { yPercent: 0, duration: .9, ease: 'power4.out', stagger: .035 });
  const aboutWords = [];
  $$('[data-a]').forEach(el => {
    const inAbout = false, ws = split(el);
    G.set(ws, { yPercent: 115 });
    if (inAbout) aboutWords.push(ws);
    else ST.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => play(ws) });
  });

  /* ---------- numbers count up to their value when they come into view ---------- */
  $$('[data-count]').forEach(el => {
    const end = +el.dataset.count, pre = el.dataset.pre || '', suf = el.dataset.suf || '', o = { v: 0 };
    const fmt = v => pre + Math.round(v) + suf;
    el.textContent = fmt(0);
    ST.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => G.to(o, { v: end, duration: 2.2, ease: 'power2.out', onUpdate: () => { el.textContent = fmt(o.v); } }) });
  });

  /* ---------- cards, stats, chips and the hero portrait rise / fade in ---------- */
  G.from('.mh-pic', { scale: 1.08, autoAlpha: 0, duration: 1.4, ease: 'power3.out' });
  G.from('.mh-nums li', { y: 30, autoAlpha: 0, duration: .8, stagger: .12, delay: .5, ease: 'power3.out' });
  $$('.g, .strip').filter(el => !el.parentElement.closest('.g')).forEach(el => {   // a card and everything inside it fade in together
    G.from(el, { y: 44, autoAlpha: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });

  /* ---------- the presenting moment: each project rolls in from the left and lands above his palm ---------- */
  const cards = $$('.card');
  /* ---------- each project plays its own little intro when its card arrives ---------- */
  const tls = [], on = [];
  const ifr = cards[1].querySelector('iframe');
  (function build() {
    const mk = i => { const t = G.timeline({ paused: true }); tls[i] = t; return t; };
    let s = G.utils.selector(cards[0]);
    mk(0).fromTo(s('.xf img'), { scale: 1.15, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 1.1, ease: 'power3.out' });
    s = G.utils.selector(cards[2]);
    mk(2).set(s('.end'), { autoAlpha: 0 }, 0)
      .fromTo(s('.shield'), { scale: .4, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: .6, ease: 'back.out(1.7)' }, 0)
      .fromTo(s('.ring'), { strokeDashoffset: 163 }, { strokeDashoffset: 0, duration: 1.2, ease: 'power1.inOut' }, .3)
      .fromTo(s('.ck'), { strokeDashoffset: 40 }, { strokeDashoffset: 0, duration: .5 }, 1.4)
      .fromTo(s('.wm span, .wm b'), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: .5, stagger: .22 }, .8)
      .fromTo(s('.bar'), { scaleX: 0 }, { scaleX: 1, duration: .6 }, 1.6).fromTo(s('small'), { autoAlpha: 0 }, { autoAlpha: 1, duration: .5 }, 1.9)
      .to(s('.end'), { autoAlpha: 1, duration: .8 }, 3.4);
    tls.forEach(t => t.pause(0));
  })();
  /* ---------- OmniX: the walking Gynoid, started through Sketchfab's own player so the walk animation is switched on ---------- */
  const UID = '69fe1348d12c4338b2d32b7f3f3393d3';
  const OPT = { autostart: 1, ui_theme: 'dark', ui_infos: 0, ui_controls: 0, ui_watermark: 0, ui_hint: 0, ui_settings: 0, ui_fullscreen: 0, ui_vr: 0, ui_ar: 0, ui_help: 0, ui_annotations: 0, dnt: 1 };
  const plain = () => {                                   // fallback: the same plain embed your OmniX site uses
    if (!ifr || ifr.dataset.on !== '1') return;
    ifr.dataset.m = 'plain';
    ifr.src = 'https://sketchfab.com/models/' + UID + '/embed?' + Object.keys(OPT).map(k => k + '=' + OPT[k]).join('&');
  };
  if (ifr) ifr.addEventListener('load', () => { if (ifr.dataset.on === '1' && ifr.dataset.m === 'plain') ifr.classList.add('ok'); });
  const withApi = (ok, fail) => {
    if (window.Sketchfab) return ok();
    const sc = document.createElement('script');
    sc.src = 'https://static.sketchfab.com/api/sketchfab-viewer-1.12.1.js'; sc.onload = ok; sc.onerror = fail;
    document.head.appendChild(sc);
  };
  const robot = v => {
    if (!ifr) return;
    if (v) {
      if (ifr.dataset.on === '1') return;
      ifr.dataset.on = '1'; ifr.dataset.m = '';
      withApi(() => {
        if (ifr.dataset.on !== '1') return;
        try {
          new window.Sketchfab('1.12.1', ifr).init(UID, Object.assign({}, OPT, {
            success: api => {
              api.start();
              api.addEventListener('viewerready', () => {
                api.getAnimations((e, a) => { if (!e && a && a.length) { api.setCurrentAnimationByUID(a[0][0]); api.play(); } });
                const show = () => { if (ifr.dataset.on === '1') ifr.classList.add('ok'); };
                api.getCameraLookAt((e, cam) => {                // the frame is bigger than the card (to hide Sketchfab's buttons); pull the camera back part of the way so the robot fills the card
                  if (!e && cam) { const p = cam.position, t = cam.target, k = 1.7; api.setCameraLookAt([t[0] + (p[0] - t[0]) * k, t[1] + (p[1] - t[1]) * k, t[2] + (p[2] - t[2]) * k], t, 0); }
                  setTimeout(show, 120);
                });
              });
            },
            error: plain
          }));
        } catch (e) { plain(); }
      }, plain);
    } else if (ifr.dataset.on === '1') {
      ifr.dataset.on = ''; ifr.dataset.m = ''; ifr.classList.remove('ok'); ifr.src = 'about:blank';
    }
  };
  /* ---------- EVEX: the real 3D tunnel intro from the EVEX site, played automatically; the logo card appears at the end ---------- */
  const evx = (function () {
    const root = cards[3].querySelector('.evx'), end = cards[3].querySelector('.ev-end');
    const tunnel = root.querySelector('.ex-tunnel'), stage = root.querySelector('.ex-stage'), cv = root.querySelector('.ex-dust'), cx = cv.getContext('2d');
    const items = Array.from(tunnel.querySelectorAll('.ex-item')).map(el => ({ el, z: +el.dataset.z, kind: el.dataset.kind, cap: el.querySelector('figcaption') }));
    const chapters = Array.from(root.querySelectorAll('.ex-chapter')), D = 6.5, TOTAL = 11000;
    const parts = Array.from({ length: 24 }, () => ({ x: Math.random(), y: Math.random(), z: Math.random(), r: Math.random() * 1.6 + .6, s: Math.random() * .04 + .01, ph: Math.random() * 6.28 }));
    let DW = 0, DH = 0, raf = 0, t0 = 0, run = false;
    const smoothe = t => t * t * (3 - 2 * t);
    function dust(p, t) {
      cx.clearRect(0, 0, DW, DH); if (weak) return; cx.globalCompositeOperation = 'lighter';
      for (const q of parts) {
        const depth = .35 + q.z * .9, y = ((q.y - p * depth * 2.2 - t * q.s * .12) % 1 + 1) % 1, x = q.x + Math.sin(t * .4 + q.ph) * .02;
        const tw = .45 + .55 * Math.sin(t * 1.6 + q.ph), R = q.r * depth * 2.4, g = cx.createRadialGradient(x * DW, y * DH, 0, x * DW, y * DH, R * 3);
        g.addColorStop(0, 'rgba(255,226,140,' + (.7 * tw * depth) + ')'); g.addColorStop(1, 'rgba(255,226,140,0)');
        cx.fillStyle = g; cx.beginPath(); cx.arc(x * DW, y * DH, R * 3, 0, 6.283); cx.fill();
      }
      cx.globalCompositeOperation = 'source-over';
    }
    function render(p, t) {
      const camZ = p * TOTAL;
      tunnel.style.transform = 'rotateY(' + Math.sin(p * 11) * 2.4 + 'deg) rotateX(' + Math.sin(p * 7) * 1.3 + 'deg) translateZ(' + camZ + 'px)';
      stage.style.perspectiveOrigin = (50 + Math.sin(p * 13) * 5) + '% ' + (48 + Math.sin(p * 9) * 3) + '%';
      for (const it of items) {
        const d = it.z + camZ; let o;
        if (it.kind === 'portal') o = 1 - clamp((d - 420) / 520);
        else if (it.kind === 'sign') o = clamp((d + 5200) / 2400) * (1 - clamp((d - 260) / 520));
        else o = clamp((d + 5200) / 2500) * (1 - clamp((d - 560) / 480));
        it.el.style.opacity = o.toFixed(3); it.el.style.visibility = o < .01 ? 'hidden' : 'visible';
        if (it.cap) it.cap.style.opacity = (1 - clamp((Math.abs(d) - 260) / 460)).toFixed(3);
      }
      chapters.forEach(c => c.classList.toggle('ex-on', p >= +c.dataset.s && p <= +c.dataset.e));
      dust(p, t);
    }
    function loop(now) {
      if (!run) return;
      const e = (now - t0) / 1000, p = clamp(e / D);
      render(p, e);
      if (p >= 1) { run = false; G.to(end, { autoAlpha: 1, duration: .9 }); return; }
      raf = requestAnimationFrame(loop);
    }
    return {
      play() { cancelAnimationFrame(raf); DW = cv.width = cv.clientWidth; DH = cv.height = cv.clientHeight; G.killTweensOf(end); G.set(end, { autoAlpha: 0 }); run = true; t0 = performance.now(); raf = requestAnimationFrame(loop); },
      stop() { run = false; cancelAnimationFrame(raf); G.killTweensOf(end); G.set(end, { autoAlpha: 0 }); DW = cv.width = cv.clientWidth; DH = cv.height = cv.clientHeight; render(0, 0); }
    };
  })();
  evx.stop();
  let capIdx = -1;
  function syncCards() {
    let best = 0, bo = -1;
    cards.forEach((c, i) => {
      const o = +G.getProperty(c, 'opacity') || 0, v = o > .55;
      if (v !== !!on[i]) { on[i] = v; if (i === 3) { v ? evx.play() : evx.stop(); } else if (tls[i]) { v ? tls[i].restart() : tls[i].pause(0); } }
      if (o > bo) { bo = o; best = i; }
    });
    robot(!!on[1]);                                         // the 3D robot only runs while its own card is on screen
    if (bo > .3 && best !== capIdx) { capIdx = best; setCap(best); G.fromTo('.pc-in', { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: .35 }); }
  }
  const tl = G.timeline({ scrollTrigger: { trigger: '.stage', start: 'top top', end: '+=3800', pin: '.stage .pin', scrub: .6, anticipatePin: 1, onRefresh: place, onUpdate: () => syncCards(), snap: { snapTo: 'labelsDirectional', duration: { min: .2, max: .7 }, delay: .12 } } });
  tl.addLabel('s0', 0);
  cards.forEach((c, i) => {
    tl.fromTo(c, { x: '-55vw', rotation: -160, autoAlpha: 0, scale: .5 }, { x: 0, rotation: 0, autoAlpha: 1, scale: 1, duration: 1, ease: 'power3.out' }, i ? '>-0.35' : 0);
    tl.addLabel('c' + i);
    tl.to({}, { duration: .7 });
    if (i < cards.length - 1) tl.to(c, { x: '45vw', rotation: 110, autoAlpha: 0, scale: .6, duration: .8, ease: 'power2.in' });
  });
  tl.to({}, { duration: .5 }); tl.addLabel('end');

  addEventListener('load', () => ST.refresh());
})();
