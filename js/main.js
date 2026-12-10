/* John.F — interactions partagées par toutes les pages */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(pointer: fine)').matches;
  var EN = document.documentElement.lang === 'en';
  var T = function (fr, en) { return EN ? en : fr; };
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
      function done(ok) { btn.textContent = ok ? T('Adresse copiée', 'Address copied') : T('Sélectionnez l’adresse ci-dessus', 'Select the address above'); }
      try { navigator.clipboard.writeText(txt).then(function () { done(true); }, function () { done(false); }); }
      catch (e) { done(false); }
    });
  });

  /* Salut multilingue tapé (accueil) */
  var greet = $('#greet');
  if (greet) {
    var btns = $$('.langs button'), words = btns.map(function (b) { return b.dataset.w; });
    var idx = Math.max(0, btns.findIndex(function (b) { return b.classList.contains('on'); })), timer = null, auto = true;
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
  /* Mode jour / nuit, mémorisé dans le navigateur */
  (function theme() {
    var btn = $('#themeToggle'); if (!btn) return;
    var root = document.documentElement, meta = document.querySelector('meta[name="theme-color"]');
    var set = function (t) {
      if (t === 'light') root.dataset.theme = 'light'; else delete root.dataset.theme;
      btn.setAttribute('aria-label', t === 'light' ? T('Passer en mode nuit', 'Switch to dark mode') : T('Passer en mode clair', 'Switch to light mode'));
      if (meta) meta.setAttribute('content', t === 'light' ? '#F4F7FD' : '#071230');
    };
    set(root.dataset.theme === 'light' ? 'light' : 'dark');
    btn.addEventListener('click', function () {
      var t = root.dataset.theme === 'light' ? 'dark' : 'light';
      set(t);
      try { localStorage.setItem('johnf-theme', t); } catch (e) {}
    });
  })();

  /* Formulaire de contact : envoi direct par e-mail (FormSubmit), sans quitter la page */
  (function contactForm() {
    var f = $('#contactForm'); if (!f) return;
    var next = f.querySelector('[name="_next"]');
    if (next && /^https?:/.test(location.protocol)) next.value = location.origin + location.pathname.replace(/[^/]*$/, '') + 'merci.html';
    var note = $('.form-note', f), btn = f.querySelector('button[type="submit"], .btn');
    f.addEventListener('submit', function (e) {
      if (f.dataset.native) return;
      if (f.querySelector('[name="_honey"]').value) { e.preventDefault(); return; }
      // Hors serveur web (fichier ouvert en local) ou sans fetch : envoi classique.
      if (!window.fetch || !window.FormData || !/^https?:/.test(location.protocol)) return;
      e.preventDefault();
      var label = btn ? btn.textContent : '';
      if (btn) { btn.disabled = true; btn.textContent = T('Envoi en cours…', 'Sending…'); }
      var native = function () { f.dataset.native = '1'; HTMLFormElement.prototype.submit.call(f); };
      fetch(f.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), { method: 'POST', headers: { 'Accept': 'application/json' }, body: new FormData(f) })
        .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
        .then(function (res) {
          var msg = String(res.d && res.d.message || '');
          if (res.ok && String(res.d.success) !== 'false') { location.href = next ? next.value : 'merci.html'; return; }
          if (/activat/i.test(msg)) {
            if (note) { note.className = 'form-note ok'; note.textContent = T("Formulaire en cours d'activation : un e-mail « Activate Form » vient d'être envoyé à fandry.joh@gmail.com. Cliquez sur le lien, puis renvoyez votre message.", "This form is being activated: an “Activate Form” e-mail has just been sent to fandry.joh@gmail.com. Click the link, then send your message again."); }
            if (btn) { btn.disabled = false; btn.textContent = label; }
            return;
          }
          native();
        })
        .catch(native);
    });
  })();

  /* Accueil : diaporama voyage / audiovisuel derrière la carte */
  (function cosmoHero() {
    var slides = $$('.cz-slide'), btns = $$('.cz-switch button'); if (slides.length < 2) return;
    var i = 0, timer = null;
    var load = function (s) { var im = s && s.querySelector('img[data-src]'); if (!im) return; if (im.dataset.srcset) im.srcset = im.dataset.srcset; im.src = im.dataset.src; im.removeAttribute('data-src'); im.removeAttribute('data-srcset'); };
    var cat = function (s) { return +(s.getAttribute('data-cat') || 0); };
    var show = function (n) {
      i = n; load(slides[n]); load(slides[(n + 1) % slides.length]);
      slides.forEach(function (s, j) { s.classList.toggle('on', j === n); });
      var c = cat(slides[n]);
      btns.forEach(function (b, j) { b.classList.toggle('on', j === c); b.setAttribute('aria-pressed', j === c ? 'true' : 'false'); });
    };
    var play = function () { clearInterval(timer); if (!reduce) timer = setInterval(function () { if (!document.hidden) show((i + 1) % slides.length); }, 6000); };
    btns.forEach(function (b, j) { b.addEventListener('click', function () { for (var k = 0; k < slides.length; k++) { if (cat(slides[k]) === j) { show(k); break; } } play(); }); });
    load(slides[1]);
    play();
  })();

  (function story() {
    var st = $('.story'); if (!st) return;
    if (reduce) { st.classList.add('static'); $$('.st', st).forEach(function (a) { a.classList.add('on'); }); return; }
    var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
    var range = function (p, a, b) { return clamp((p - a) / (b - a)); };
    var ease = function (t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
    var A = $('.sp-a', st), B = $('.sp-b', st), flash = $('.sp-flash', st);
    var texts = $$('.st', st), dots = $$('.story-dots i', st), hint = $('.scroll-hint', st);
    var wipe = $('#wipe'), hero = $('.hero');
    var last = -1;
    function frame() {
      var r = st.getBoundingClientRect();
      var p = clamp(-r.top / (r.height - innerHeight));
      if (wipe && hero) {
        var h = hero.getBoundingClientRect(), k = clamp(-h.top / (h.height * 0.9));
        wipe.style.transform = 'translateY(' + (78 - k * 78) + '%)';
      }
      if (Math.abs(p - last) < 0.0005) return; last = p;
      /* Photo 1 : lente poussée de caméra, puis zoom rapide vers la lumière */
      var a = range(p, 0, 0.4), z = ease(range(p, 0.4, 0.55));
      A.style.transform = 'scale(' + (1.05 + a * 0.12 + z * 1.4) + ')';
      A.style.opacity = 1 - range(p, 0.5, 0.56);
      A.style.filter = 'blur(' + (z * 6) + 'px) saturate(1.05) contrast(1.03) brightness(1.04)';
      flash.style.opacity = Math.sin(Math.PI * range(p, 0.44, 0.62)) * 0.85;
      /* Photo 2 : elle arrive de loin et se pose */
      var b = ease(range(p, 0.5, 0.75));
      B.style.opacity = range(p, 0.5, 0.58);
      B.style.transform = 'scale(' + (1.35 - b * 0.3 + range(p, 0.75, 1) * 0.06) + ')';
      B.style.filter = 'blur(' + ((1 - range(p, 0.5, 0.62)) * 8) + 'px) saturate(1.05) contrast(1.03) brightness(' + (1.04 - range(p, 0.86, 1) * 0.3) + ')';
      texts.forEach(function (t) { t.classList.toggle('on', p >= +t.dataset.from && p < +t.dataset.to); });
      dots.forEach(function (d, i) { d.classList.toggle('on', i === (p < 0.45 ? 0 : p < 0.8 ? 1 : 2)); });
      if (hint) hint.style.opacity = p > 0.03 ? 0 : 1;
    }
    addEventListener('scroll', function () { requestAnimationFrame(frame); }, { passive: true });
    addEventListener('resize', function () { last = -1; frame(); });
    frame();
  })();

  /* Parallaxe légère des éléments marqués data-speed */
  /* Hero photo : les deux images glissent l'une vers l'autre au défilement */
  (function heroPhotos() {
    var t = $('.hp-travel'), c = $('.hp-cam'), seam = $('.hp-seam'); if (!t || reduce) return;
    var run = function () {
      var k = Math.min(1, scrollY / innerHeight), m = innerWidth <= 820 ? 0 : 1;
      t.style.transform = 'translateY(' + (k * 18) + '%) scale(' + (1 + k * 0.08) + ')';
      c.style.transform = 'translateX(' + (-k * 20 * m) + 'vw)';
      if (seam) seam.style.transform = 'translateX(' + (-k * 20 * m) + 'vw)';
    };
    addEventListener('scroll', function () { requestAnimationFrame(run); }, { passive: true }); run();
  })();

  /* Cascades : les cartes d'une grille apparaissent l'une après l'autre */
  (function stagger() {
    var groups = $$('.apps, .shows, .method, .metier-list, .offers, .formats, .bento, .tools, .contact-cards, .metier-proof, .metier-logos');
    if (reduce || !('IntersectionObserver' in window)) return;
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var g = e.target; g.classList.add('go'); io2.unobserve(g);
        setTimeout(function () { g.classList.add('done'); }, 1400 + g.children.length * 90);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    groups.forEach(function (g) {
      if (g.getBoundingClientRect().top < innerHeight * 0.9) return;
      Array.prototype.forEach.call(g.children, function (ch, i) { ch.style.setProperty('--i', i); });
      g.classList.add('stagger'); io2.observe(g);
    });
  })();

  /* Passages : l'accueil s'efface, le récit s'ouvre en fondu, les photos des métiers s'ouvrent */
  (function passages() {
    if (reduce) return;
    var hero = $('.hero'), heroWrap = hero && $('.wrap', hero), story = $('.story'), stage = story && $('.stage', story);
    var metiers = $$('.metier-photo');
    var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
    var run = function () {
      var vh = innerHeight;
      if (heroWrap) {
        var k = clamp(scrollY / (hero.offsetHeight * 0.85));
        heroWrap.style.transform = 'translateY(' + (-k * 90) + 'px)';
        heroWrap.style.opacity = 1 - k * 1.1;
      }
      if (stage) {
        var r = story.getBoundingClientRect();
        var inF = clamp(r.top / vh);                       /* fondu d'entrée */
        var endP = clamp((-r.top - (r.height - vh * 1.3)) / (vh * 0.3)) * 0.9; /* fondu de sortie */
        stage.style.setProperty('--story-fade', Math.max(inF * 0.9, endP).toFixed(3));
      }
      metiers.forEach(function (ph) {
        var r = ph.parentNode.getBoundingClientRect();
        var k = clamp((vh - r.top) / (vh * 0.9));
        var e = 1 - Math.pow(1 - k, 3);
        ph.style.setProperty('--clip', ((1 - e) * 14).toFixed(2) + '%');
        ph.style.setProperty('--clip-r', ((1 - e) * 28).toFixed(1) + 'px');
      });
    };
    addEventListener('scroll', function () { requestAnimationFrame(run); }, { passive: true });
    addEventListener('resize', run); run();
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
