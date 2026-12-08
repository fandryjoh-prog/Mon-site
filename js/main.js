/* John.F — interactions partagées par toutes les pages */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(pointer: fine)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  /* Année du pied de page */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* Barre de progression et en-tête au défilement */
  var prog = $('#prog'), header = $('header.top');
  function onScroll() {
    var h = document.documentElement.scrollHeight - innerHeight;
    if (prog) prog.style.transform = 'scaleX(' + (h > 0 ? scrollY / h : 0) + ')';
    if (header) header.classList.toggle('scrolled', scrollY > 8);
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Menu mobile */
  var burger = $('.burger');
  if (burger) {
    burger.addEventListener('click', function () {
      var open = document.body.classList.toggle('menu-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    $$('.nav a').forEach(function (a) {
      a.addEventListener('click', function () { document.body.classList.remove('menu-open'); burger.setAttribute('aria-expanded', 'false'); });
    });
    addEventListener('keydown', function (e) { if (e.key === 'Escape') { document.body.classList.remove('menu-open'); burger.setAttribute('aria-expanded', 'false'); } });
  }

  /* Copier l'adresse e-mail */
  $$('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var txt = btn.getAttribute('data-copy');
      function done(ok) { btn.textContent = ok ? 'Adresse copiée' : 'Sélectionnez l’adresse ci-dessus'; }
      try { navigator.clipboard.writeText(txt).then(function () { done(true); }, function () { done(false); }); }
      catch (e) { done(false); }
    });
  });

  /* Salut multilingue tapé (accueil) */
  var greet = $('#greet');
  if (greet) {
    var btns = $$('.langs button'), words = btns.map(function (b) { return b.dataset.w; });
    var idx = 0, timer = null, auto = true;
    var setOn = function (i) { btns.forEach(function (b, j) { b.classList.toggle('on', j === i); }); };
    var typeWord = function (w, done) {
      if (reduce) { greet.textContent = w; if (done) done(); return; }
      var cur = greet.textContent; clearTimeout(timer);
      (function erase() {
        if (cur.length) { cur = cur.slice(0, -1); greet.textContent = cur || '​'; timer = setTimeout(erase, 45); }
        else { var k = 0; (function type() { k++; greet.textContent = w.slice(0, k); if (k < w.length) timer = setTimeout(type, 90); else if (done) done(); })(); }
      })();
    };
    var cycle = function () {
      if (!auto) return;
      timer = setTimeout(function () { idx = (idx + 1) % words.length; setOn(idx); typeWord(words[idx], cycle); }, 2600);
    };
    btns.forEach(function (b, i) { b.addEventListener('click', function () { auto = false; idx = i; setOn(i); typeWord(words[i]); }); });
    if (!reduce) cycle();
  }

  /* Compteurs */
  if (!reduce) {
    $$('[data-count]').forEach(function (el) {
      var to = +el.dataset.count, from = +(el.dataset.from || 0), t0 = null, dur = 1600;
      el.textContent = from;
      var step = function (t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / dur); var e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); };
      setTimeout(function () { requestAnimationFrame(step); }, 300);
    });
  }

  /* Apparition au défilement (seulement ce qui est sous l'écran au chargement) */
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.1 });
    var show = function (el) { el.classList.add('revealed'); el.classList.remove('will-reveal'); };
    $$('[data-reveal]').forEach(function (el) {
      if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('will-reveal'); io.observe(el); }
    });
    addEventListener('scroll', function () {
      $$('.will-reveal').forEach(function (el) { if (el.getBoundingClientRect().top < innerHeight) { show(el); io.unobserve(el); } });
    }, { passive: true });
  }

  /* Filtres du parcours */
  var fbtns = $$('.filters button');
  fbtns.forEach(function (b) {
    b.addEventListener('click', function () {
      fbtns.forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      $$('.xp li').forEach(function (li) { li.classList.toggle('dim', b.dataset.f !== 'all' && li.dataset.cat !== b.dataset.f); });
    });
  });


  /* =====================================================
     Défilement narratif de l'accueil : voyage, puis audiovisuel
     ===================================================== */
  (function story() {
    var st = $('.story'); if (!st) return;
    if (reduce) { st.classList.add('static'); $$('.st', st).forEach(function (a) { a.classList.add('on'); }); return; }
    var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
    var range = function (p, a, b) { return clamp((p - a) / (b - a)); };
    var ease = function (t) { return 1 - Math.pow(1 - t, 3); };
    var L = function (svg, n) { return $('[data-l="' + n + '"]', svg); };
    var A = $('.scene-a', st), B = $('.scene-b', st);
    var far = L(A, 'far'), mid = L(A, 'mid'), near = L(A, 'near'), stars = L(A, 'stars'), moon = L(A, 'moon'), veil = L(A, 'veil');
    var path = $('#flight', st), plane = $('#plane', st), len = path.getTotalLength();
    path.style.strokeDasharray = len; path.style.strokeDashoffset = len;
    var pins = $$('.pin', st).map(function (g) { var t = +g.dataset.t, pt = path.getPointAtLength(t * len); return { g: g, t: t, x: pt.x, y: pt.y }; });
    var lens = L(B, 'lens'), orbit = L(B, 'orbit'), film = L(B, 'film'), beamL = L(B, 'beamL'), beamR = L(B, 'beamR');
    var blades = $$('.blade', st), orbs = $$('.orb', st);
    var texts = $$('.st', st), dots = $$('.story-dots i', st), hint = $('.scroll-hint', st);
    var wipe = $('#wipe'), hero = $('.hero');
    var tf = function (el, v) { if (el) el.setAttribute('transform', v); };
    var last = -1;

    function frame() {
      var r = st.getBoundingClientRect();
      var p = clamp(-r.top / (r.height - innerHeight));
      if (wipe && hero) {
        var h = hero.getBoundingClientRect(), k = clamp(-h.top / (h.height * 0.9));
        wipe.style.transform = 'translateY(' + (78 - k * 78) + '%)';
      }
      if (Math.abs(p - last) < 0.0005) return; last = p;

      /* Scène A : le ciel, l'avion et les nuages */
      /* Caméra : sur écran étroit, le cadre suit l'avion */
      var vbW = Math.min(1600, 900 * innerWidth / innerHeight), cam = 0;
      var a = range(p, 0, 0.36);
      tf(stars, 'translate(0 ' + (-a * 30) + ')');
      tf(moon, 'translate(' + (-a * 60) + ' ' + (a * 40) + ')');
      tf(far, 'translate(0 ' + (a * 30) + ')');
      tf(mid, 'translate(0 ' + (a * 60) + ')');
      tf(near, 'translate(0 ' + (a * 120) + ')');
      var t = ease(range(p, 0.02, 0.34));
      path.style.strokeDashoffset = len * (1 - t);
      var pt = path.getPointAtLength(t * len), pt2 = path.getPointAtLength(Math.min(len, t * len + 2));
      var ang = Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 180 / Math.PI;
      if (vbW < 1600) cam = Math.max(0, Math.min(1600 - vbW, pt.x - vbW * 0.55));
      A.setAttribute('viewBox', cam + ' 0 ' + vbW + ' 900');
      B.setAttribute('viewBox', (800 - vbW / 2) + ' 0 ' + vbW + ' 900');
      var cx = cam + vbW / 2, ls = Math.min(1, vbW / 760);
      tf(plane, 'translate(' + pt.x + ' ' + pt.y + ') rotate(' + ang + ') scale(' + (0.8 + t * 0.5) + ')');
      pins.forEach(function (o) { var v = clamp((t - o.t) / 0.06); o.g.style.opacity = v; tf(o.g, 'translate(' + o.x + ' ' + o.y + ') scale(' + (0.4 + ease(v) * 0.6) + ')'); });
      /* Traversée des nuages (zoom) */
      var v = range(p, 0.34, 0.5), vs = 0.2 + Math.pow(v, 2) * 6;
      tf(veil, 'translate(' + cx + ' 450) scale(' + vs + ') translate(-800 -450)');
      veil.style.opacity = p < 0.34 ? 0 : 1 - range(p, 0.5, 0.56);
      A.style.opacity = 1 - range(p, 0.5, 0.52);

      /* Scène B : l'objectif s'ouvre sur le plateau */
      B.style.opacity = range(p, 0.48, 0.52);
      var b = range(p, 0.5, 1), o = ease(range(p, 0.52, 0.72));
      tf(lens, 'translate(' + (innerWidth >= 1000 ? 960 : 800) + ' ' + (innerWidth < 700 ? 330 : 430) + ') scale(' + ((0.85 + b * 0.25) * ls) + ') translate(-800 -450)');
      blades.forEach(function (bl) {
        var ang = (+bl.dataset.a + 22.5) * Math.PI / 180, d = o * 320;
        tf(bl, 'translate(' + (Math.sin(ang) * d) + ' ' + (-Math.cos(ang) * d) + ') rotate(' + (o * 30) + ' 800 450)');
      });
      orbs.forEach(function (g, i) {
        var an = (i / orbs.length) * Math.PI * 2 + b * Math.PI * 1.4;
        tf(g, 'translate(' + (800 + Math.cos(an) * 190) + ' ' + (470 + Math.sin(an) * 150) + ') scale(' + (0.4 + o * 0.6) + ')');
      });
      tf(film, 'translate(' + (-b * 900) + ' 790)');
      tf(beamL, 'rotate(' + (-8 + b * 14) + ' 200 -40)');
      tf(beamR, 'rotate(' + (8 - b * 14) + ' 1400 -40)');

      /* Textes et repères */
      var active = 0;
      texts.forEach(function (el, i) { var on = p >= +el.dataset.from && p < +el.dataset.to; el.classList.toggle('on', on); if (on) active = i; });
      dots.forEach(function (d, i) { d.classList.toggle('on', i === (p < 0.45 ? 0 : p < 0.85 ? 1 : 2)); });
      if (hint) hint.style.opacity = p > 0.03 ? 0 : 1;
    }
    var ticking = false;
    var req = function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; frame(); }); } };
    addEventListener('scroll', req, { passive: true }); addEventListener('resize', function () { last = -1; req(); });
    frame();
  })();

  /* Parallaxe légère des éléments marqués data-speed */
  /* Hero photo : les deux images glissent l'une vers l'autre au défilement */
  (function heroPhotos() {
    var t = $('.hp-travel'), c = $('.hp-cam'), seam = $('.hp-seam'); if (!t || reduce) return;
    var run = function () {
      var k = Math.min(1, scrollY / innerHeight), m = innerWidth <= 820 ? 0 : 1;
      t.style.transform = 'translateY(' + (k * 18) + '%) scale(' + (1 + k * 0.08) + ')';
      c.style.transform = 'translateX(' + (-k * 20 * m) + '%)';
      if (seam) seam.style.transform = 'translateX(' + (-k * 20 * m) + '%)';
    };
    addEventListener('scroll', function () { requestAnimationFrame(run); }, { passive: true }); run();
  })();

  (function parallax() {
    var els = $$('[data-speed]'); if (!els.length || reduce) return;
    var run = function () {
      els.forEach(function (el) {
        var r = el.getBoundingClientRect(), c = r.top + r.height / 2 - innerHeight / 2;
        el.style.transform = 'translateY(' + (c * +el.dataset.speed) + 'px)';
      });
    };
    addEventListener('scroll', function () { requestAnimationFrame(run); }, { passive: true }); run();
  })();

  initFx(finePointer && !reduce);
  if (!finePointer || reduce) return;
  document.body.classList.add('has-pointer');

  /* Halo qui suit le curseur */
  var glow = $('#glow');
  if (glow) addEventListener('pointermove', function (e) { glow.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)'; }, { passive: true });

  /* Cartes inclinables */
  $$('[data-tilt]').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--mx', x * 100 + '%'); el.style.setProperty('--my', y * 100 + '%');
      el.style.transform = 'perspective(900px) rotateX(' + ((0.5 - y) * 6) + 'deg) rotateY(' + ((x - 0.5) * 8) + 'deg) translateY(-4px)';
    });
    el.addEventListener('pointerleave', function () { el.style.transform = ''; });
  });

  /* Portrait en parallaxe */
  var ph = $('.portrait-hero');
  if (ph) {
    var pimg = $('img', ph);
    ph.addEventListener('pointermove', function (e) {
      var r = ph.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      ph.style.transform = 'perspective(900px) rotateY(' + x * 8 + 'deg) rotateX(' + (-y * 6) + 'deg)';
      pimg.style.transform = 'translate(' + x * 14 + 'px,' + y * 8 + 'px)';
    });
    ph.addEventListener('pointerleave', function () { ph.style.transform = ''; pimg.style.transform = ''; });
  }

  /* Boutons magnétiques */
  $$('.btn, .link-arrow').forEach(function (a) {
    a.addEventListener('pointermove', function (e) { var r = a.getBoundingClientRect(); a.style.transform = 'translate(' + (e.clientX - r.left - r.width / 2) * 0.2 + 'px,' + (e.clientY - r.top - r.height / 2) * 0.3 + 'px)'; });
    a.addEventListener('pointerleave', function () { a.style.transform = ''; });
  });

  /* Constellation animée (hero d'accueil) */
  function initFx(interactive) {
    var c = $('#fx'); if (!c || reduce) return;
    var ctx = c.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1), W, H, pts = [], mouse = { x: -999, y: -999 };
    var size = function () {
      var r = c.getBoundingClientRect(); W = r.width; H = r.height; c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(90, W * H / 14000)); pts = [];
      for (var i = 0; i < n; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: Math.random() * 1.6 + .6 });
    };
    size(); addEventListener('resize', size);
    if (interactive) c.parentElement.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    c.parentElement.addEventListener('pointerleave', function () { mouse.x = mouse.y = -999; });
    var visible = true;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(c);
    (function frame() {
      requestAnimationFrame(frame); if (!visible) return;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i]; p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
        var dxm = p.x - mouse.x, dym = p.y - mouse.y, dm = Math.sqrt(dxm * dxm + dym * dym);
        if (dm < 140 && dm > 0) { p.x += dxm / dm * .8; p.y += dym / dm * .8; ctx.strokeStyle = 'rgba(124,196,255,' + (1 - dm / 140) * .6 + ')'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], dx = p.x - q.x, dy = p.y - q.y, d = dx * dx + dy * dy;
          if (d < 12000) { ctx.strokeStyle = 'rgba(61,139,255,' + (1 - d / 12000) * .35 + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        }
        ctx.fillStyle = 'rgba(200,225,255,.85)'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
    })();
  }
})();
