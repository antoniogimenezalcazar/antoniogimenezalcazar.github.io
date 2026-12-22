(function () {
  'use strict';

  var root = document.documentElement;

  /* ---------------------------------------------------------- theme */

  function systemIsDark() {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  function currentTheme() {
    var set = root.getAttribute('data-theme');
    if (set === 'dark' || set === 'light') return set;
    return systemIsDark() ? 'dark' : 'light';
  }

  var toggle = document.getElementById('theme-toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) { /* private mode */ }
      toggle.setAttribute('aria-label', next === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    });
  }

  /* ------------------------------------------------- scroll reveals */

  var reveals = document.querySelectorAll('.reveal');

  if (!('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    reveals.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

    reveals.forEach(function (el) { io.observe(el); });
  }

  /* -------------------------------------------- sticky header hairline */

  var topbar = document.querySelector('.topbar');
  if (topbar) {
    var onScroll = function () {
      topbar.classList.toggle('stuck', window.scrollY > 8);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* On narrow screens the nav scrolls sideways: bring the current page into view. */
  var here = document.querySelector('.nav [aria-current]');
  if (here) here.parentNode.scrollLeft = here.offsetLeft - 60;

  /* ------------------------------------------------ active nav link */

  var links = Array.prototype.slice.call(document.querySelectorAll('.nav a'));
  var sections = links
    .map(function (a) {
      var h = a.getAttribute('href');
      return h.charAt(0) === '#' ? document.querySelector(h) : null;
    })
    .filter(Boolean);

  if (sections.length && 'IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) {
          a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-64px 0px -70% 0px', threshold: 0 });

    sections.forEach(function (s) { spy.observe(s); });

    // The last section is too short to reach the spy's band: mark it at the bottom.
    window.addEventListener('scroll', function () {
      if (window.innerHeight + window.scrollY < document.documentElement.scrollHeight - 4) return;
      var last = '#' + sections[sections.length - 1].id;
      links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === last); });
    }, { passive: true });
  }

  /* ------------------------------------------------- deep sky field */

  // One fixed sky behind the whole page. Three depth layers drift at
  // different rates as you scroll; below the hero the field dims so it
  // never competes with the text.
  var sky = document.querySelector('.skyfield');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (sky && sky.getContext) {
    var ctx = sky.getContext('2d');

    // Deterministic PRNG: the field is identical on every visit.
    function rng(seed) {
      return function () {
        seed = (seed * 1664525 + 1013904223) % 4294967296;
        return seed / 4294967296;
      };
    }

    var stars = [];
    (function build() {
      var rand = rng(20260913);
      // depth 0 = far (many, faint, slow), 2 = near (few, bright, faster)
      var counts = [170, 70, 22];
      for (var dpt = 0; dpt < 3; dpt++) {
        for (var i = 0; i < counts[dpt]; i++) {
          stars.push({
            x: rand(), y: rand(), d: dpt,
            mag: Math.min(1, Math.pow(rand(), 2.2) * 0.7 + dpt * 0.18),
            accent: rand() > 0.9,
            warm: rand() > 0.86,
            phase: rand() * Math.PI * 2,
            speed: 0.3 + rand() * 0.8,
            twinkles: rand() > 0.4
          });
        }
      }
    })();

    var PARALLAX = [0.04, 0.09, 0.17];
    var w = 0, h = 0, dpr = 1, heroH = 800;
    var heroEl = document.querySelector('.hero');

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      sky.width = Math.round(w * dpr);
      sky.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      heroH = heroEl ? heroEl.offsetHeight : h;
    }

    function render(t) {
      if (!w || !h) return;
      var dark = currentTheme() === 'dark';
      var css = getComputedStyle(document.documentElement);
      var accent = css.getPropertyValue('--accent').trim() || '#0a8';
      var sy = window.scrollY || 0;

      // Full strength over the hero, settling to a quieter field below it.
      var k = Math.max(0, Math.min(1, 1 - sy / (heroH * 0.9)));
      var dim = (dark ? 0.5 : 0.42) + (1 - (dark ? 0.5 : 0.42)) * k;

      ctx.clearRect(0, 0, w, h);
      var drift = reduceMotion ? 0 : Math.sin(t / 47000) * 10;

      for (var i = 0; i < stars.length; i++) {
        var st = stars[i];
        var span = h + 40;
        var yy = (st.y * span - sy * PARALLAX[st.d]) % span;
        if (yy < 0) yy += span;
        yy -= 20;
        var xx = st.x * w + drift * (st.d + 1) * 0.5;

        var tw = st.twinkles && !reduceMotion
          ? 0.6 + 0.4 * Math.sin(t / 1000 * st.speed + st.phase) : 1;

        var r, a, col;
        if (dark) {
          r = 0.4 + st.mag * 1.5;
          a = (0.22 + st.mag * 0.7) * tw * dim;
          col = st.accent ? accent : st.warm ? '#f3d9b0' : '#dfe6f0';
        } else {
          // Crisp points, no halos: on a pale ground anything soft reads as dirt.
          r = 0.45 + st.mag * 1.1;
          a = (0.28 + st.mag * 0.5) * tw * dim;
          col = st.accent ? accent : '#2a3140';
        }

        if (dark && st.mag > 0.7) {
          ctx.globalAlpha = a * 0.14;
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(xx, yy, r * 4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = a;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(xx, yy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      sky.classList.add('in');
    }

    // ~30 fps is plenty for a slow twinkle, and halves the cost.
    var raf = null, lastDraw = 0;
    function frame(now) {
      if (now - lastDraw > 33) { render(now); lastDraw = now; }
      raf = requestAnimationFrame(frame);
    }
    function start() { if (!raf && !reduceMotion) raf = requestAnimationFrame(frame); }
    function stop() { if (raf) cancelAnimationFrame(raf); raf = null; }

    resize();
    render(performance.now());
    start();

    document.addEventListener('visibilitychange', function () {
      document.hidden ? stop() : start();
    });

    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () { resize(); render(performance.now()); }, 150);
    });

    // With motion reduced there is no loop, so redraw on scroll for parallax.
    if (reduceMotion) {
      window.addEventListener('scroll', function () { render(0); }, { passive: true });
    }

    if (toggle) toggle.addEventListener('click', function () {
      setTimeout(function () { render(performance.now()); }, 30);
    });
  }

  /* ----------------------------------------------------- portrait */

  // Shown only once the file actually loads, so a missing portrait.jpg
  // leaves no broken image behind.
  var portraitFig = document.querySelector('.portrait-fig');
  var portrait = portraitFig && portraitFig.querySelector('img');
  if (portrait) {
    var showPortrait = function () {
      portraitFig.hidden = false;
      portraitFig.classList.add('in');
    };
    if (portrait.complete && portrait.naturalWidth > 0) showPortrait();
    else portrait.addEventListener('load', showPortrait);
  }

  /* --------------------------------------------- J-PAS filter strips */

  // 56 filters: a broad near-UV band, 54 narrow bands spread evenly from
  // 3780 to 9100 Å, and a broad band at the red end. The colours are an
  // approximate rendering of each wavelength, for decoration, not data.
  function waveColour(nm) {
    var r = 0, g = 0, b = 0, w = Math.max(380, Math.min(780, nm));
    if (w < 440)      { r = (440 - w) / 60; b = 1; }
    else if (w < 490) { g = (w - 440) / 50; b = 1; }
    else if (w < 510) { g = 1; b = (510 - w) / 20; }
    else if (w < 580) { r = (w - 510) / 70; g = 1; }
    else if (w < 645) { r = 1; g = (645 - w) / 65; }
    else              { r = 1; }
    // Fade towards both ends, and further still outside the visible range.
    var f = w < 420 ? 0.35 + 0.65 * (w - 380) / 40 : w > 700 ? 0.35 + 0.65 * (780 - w) / 80 : 1;
    if (nm > 780) f *= Math.max(0.45, 1 - (nm - 780) / 260);
    if (nm < 380) f *= 0.8;
    var c = function (v) { return Math.round(255 * Math.pow(v * f, 0.8)); };
    return 'rgb(' + c(r) + ',' + c(g) + ',' + c(b) + ')';
  }

  var bands = [{ nm: 349, broad: true }];
  for (var k = 0; k < 54; k++) bands.push({ nm: 378 + k * (910 - 378) / 53 });
  bands.push({ nm: 950, broad: true });

  var strips = document.querySelectorAll('.filters');
  Array.prototype.forEach.call(strips, function (strip) {
    bands.forEach(function (bd) {
      var i = document.createElement('i');
      i.style.background = waveColour(bd.nm);
      if (bd.broad) i.className = 'broad';
      strip.appendChild(i);
    });
  });

  // The top strip doubles as reading progress: bands light up in order.
  var top = document.querySelector('.filters-top');
  if (top) {
    var cells = top.children;
    var topTicking = false;
    var updateTop = function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var frac = max > 0 ? window.scrollY / max : 0;
      var lit = Math.round(frac * cells.length);
      for (var j = 0; j < cells.length; j++) cells[j].classList.toggle('on', j < lit);
    };
    window.addEventListener('scroll', function () {
      if (topTicking) return;
      topTicking = true;
      requestAnimationFrame(function () { updateTop(); topTicking = false; });
    }, { passive: true });
    window.addEventListener('resize', updateTop);
    updateTop();
  }

  /* ------------------------------------- hero spectrum on narrow screens */

  // The schematic spectrum is very wide and short. On a phone it is stretched
  // vertically around its baseline so the lines read at a useful size.
  var heroSpec = document.querySelector('.spectrum');
  if (heroSpec) {
    var specNarrow = window.matchMedia('(max-width: 720px)');
    var BASE_Y = 190, STRETCH = 2.2;
    var specLabels = heroSpec.querySelectorAll('.sp-label text');
    Array.prototype.forEach.call(specLabels, function (tx) { tx.dataset.y0 = tx.getAttribute('y'); });
    var stretchable = heroSpec.querySelectorAll('.sp-glow, .sp-continuum, .sp-lines');
    var fitSpec = function () {
      var on = specNarrow.matches;
      heroSpec.setAttribute('viewBox', on ? '0 -205 1000 425' : '0 0 1000 220');
      Array.prototype.forEach.call(stretchable, function (n) {
        if (on) n.setAttribute('transform', 'matrix(1 0 0 ' + STRETCH + ' 0 ' + (BASE_Y * (1 - STRETCH)) + ')');
        else n.removeAttribute('transform');
      });
      Array.prototype.forEach.call(specLabels, function (tx) {
        var y0 = parseFloat(tx.dataset.y0);
        tx.setAttribute('y', on ? (BASE_Y - (BASE_Y - y0) * STRETCH + 8).toFixed(1) : y0);
      });
    };
    fitSpec();
    if (specNarrow.addEventListener) specNarrow.addEventListener('change', fitSpec);
  }

  /* ------------------------------------------- "how I find them" plot */

  // A schematic galaxy spectrum is redshifted through the J-PAS narrow-band
  // filters. Each dot is the mean flux across one 145 Å filter; the filter
  // holding [O III] 5007 is shaded. Illustrative, not data.
  var ex = document.querySelector('.explainer');
  if (ex) {
    var SVGNS = 'http://www.w3.org/2000/svg';
    var exSvg = ex.querySelector('.ex-svg');
    var slider = ex.querySelector('input[type=range]');
    var outEl = ex.querySelector('.ex-out');
    var playBtn = ex.querySelector('.ex-play');

    // On narrow screens the plot is drawn taller (S stretches the flux axis)
    // so the lines stay legible instead of shrinking with the width.
    var L0 = 3500, L1 = 9500, Y0 = 196, W = 1000, S = 1, exZ = 0;
    var exNarrow = window.matchMedia('(max-width: 760px)');
    var px = function (lam) { return (lam - L0) / (L1 - L0) * W; };
    var el = function (name, attrs, parent) {
      var n = document.createElementNS(SVGNS, name);
      for (var a in attrs) n.setAttribute(a, attrs[a]);
      (parent || exSvg).appendChild(n);
      return n;
    };

    var exLines = [
      [3727, 40], [3869, 13], [4102, 7], [4340, 12], [4861, 26],
      [4959, 46], [5007, 136], [5876, 4], [6563, 70], [6584, 3]
    ];
    var SIG = 13; // Å, observed, broadened so the line stays visible

    function flux(lam, z) {
      var f = 0;
      for (var i = 0; i < exLines.length; i++) {
        var d = (lam - exLines[i][0] * (1 + z)) / (SIG * (1 + z * 0.5));
        if (d > -5 && d < 5) f += exLines[i][1] * Math.exp(-0.5 * d * d);
      }
      return f;
    }

    var filt = [];
    for (var q = 0; q < 54; q++) filt.push(3780 + q * (9100 - 3780) / 53);

    var shade, spec, dotEls, lblO3, lblHa;

    function build() {
      var narrow = exNarrow.matches;
      Y0 = narrow ? 372 : 196;
      S = narrow ? 2.4 : 1;
      exSvg.setAttribute('viewBox', '0 0 1000 ' + (narrow ? 460 : 250));
      while (exSvg.firstChild) exSvg.removeChild(exSvg.firstChild);

      shade = el('rect', { 'class': 'ex-shade', y: 14, height: Y0 - 14, width: px(L0 + 145) });
      el('path', { 'class': 'ex-axis', d: 'M0 ' + (Y0 + 8) + ' H' + W });
      [4000, 5000, 6000, 7000, 8000, 9000].forEach(function (l) {
        el('path', { 'class': 'ex-axis', d: 'M' + px(l) + ' ' + (Y0 + 8) + ' v8' });
        var tx = el('text', { 'class': 'ex-tick', x: px(l), y: Y0 + (narrow ? 56 : 34), 'text-anchor': 'middle' });
        tx.textContent = l === 9000 ? '9000 Å' : String(l);
      });
      spec = el('path', { 'class': 'ex-spec' });
      dotEls = filt.map(function (l) {
        return el('circle', { cx: px(l), fill: waveColour(l / 10), 'class': 'ex-dot' });
      });
      lblO3 = el('text', { 'class': 'ex-lbl ex-lbl-key', 'text-anchor': 'middle' });
      lblO3.textContent = '[O III]';
      lblHa = el('text', { 'class': 'ex-lbl', 'text-anchor': 'middle' });
      lblHa.textContent = 'Hα';
      draw(exZ);
    }

    function draw(z) {
      var d = '';
      for (var x = 0; x <= W; x += 2) {
        var lam = L0 + x / W * (L1 - L0);
        d += (x ? 'L' : 'M') + x + ' ' + (Y0 - S * flux(lam, z)).toFixed(1);
      }
      spec.setAttribute('d', d);

      var o3 = 5007 * (1 + z), best = -1, bestD = 1e9;
      for (var i = 0; i < filt.length; i++) {
        var s = 0;
        for (var k = -6; k <= 6; k++) s += flux(filt[i] + k * 12.08, z);
        dotEls[i].setAttribute('cy', (Y0 - S * s / 13).toFixed(1));
        var dd = Math.abs(filt[i] - o3);
        if (dd < bestD) { bestD = dd; best = i; }
      }
      for (var j = 0; j < dotEls.length; j++) dotEls[j].classList.toggle('hit', j === best && bestD < 72.5);
      shade.setAttribute('x', px(filt[best] - 72.5).toFixed(1));
      shade.style.opacity = bestD < 72.5 ? 1 : 0;

      lblO3.setAttribute('x', px(o3).toFixed(1));
      lblO3.setAttribute('y', (Y0 - S * 136 - 18).toFixed(1));
      var ha = 6563 * (1 + z);
      lblHa.setAttribute('x', px(ha).toFixed(1));
      lblHa.setAttribute('y', (Y0 - S * 70 - 16).toFixed(1));
      lblHa.style.opacity = ha < L1 - 60 ? 1 : 0;

      slider.value = z.toFixed(3);
      outEl.textContent = 'z = ' + z.toFixed(2) + ' · [O III] λ5007 observed at ' + Math.round(o3) + ' Å';
    }

    var exDir = 1, exPlaying = !reduceMotion, exVisible = false, exRaf = null, exLast = null;
    var PERIOD = 9000; // ms for 0 → 0.8

    function exFrame(now) {
      if (exLast === null) exLast = now;
      var dt = Math.min(64, now - exLast); exLast = now;
      exZ += exDir * 0.8 * dt / PERIOD;
      if (exZ >= 0.8) { exZ = 0.8; exDir = -1; }
      if (exZ <= 0) { exZ = 0; exDir = 1; }
      draw(exZ);
      exRaf = requestAnimationFrame(exFrame);
    }
    function exSync() {
      var run = exPlaying && exVisible && !document.hidden;
      if (run && !exRaf) { exLast = null; exRaf = requestAnimationFrame(exFrame); }
      if (!run && exRaf) { cancelAnimationFrame(exRaf); exRaf = null; }
      ex.classList.toggle('paused', !exPlaying);
      playBtn.setAttribute('aria-label', exPlaying ? 'Pause animation' : 'Play animation');
    }

    playBtn.addEventListener('click', function () { exPlaying = !exPlaying; exSync(); });
    slider.addEventListener('input', function () {
      exPlaying = false; exSync();
      exZ = parseFloat(slider.value); draw(exZ);
    });
    document.addEventListener('visibilitychange', exSync);
    if ('IntersectionObserver' in window) {
      var exWatch = new IntersectionObserver(function (es) {
        exVisible = es[0].isIntersecting; exSync();
      }, { threshold: 0.2 });
      exWatch.observe(ex);
    }

    exZ = reduceMotion ? 0.3 : 0;
    build();
    if (exNarrow.addEventListener) exNarrow.addEventListener('change', build);
    exSync();
  }

  /* ---------------------------------------------------------- lightbox */

  var box = document.querySelector('.lightbox');
  if (box && typeof box.showModal === 'function') {
    var boxImg = box.querySelector('img');
    var boxCap = box.querySelector('.lightbox-cap');

    var open = function (img) {
      var fig = img.closest('figure');
      var cap = fig && fig.querySelector('figcaption');
      boxImg.src = img.currentSrc || img.src;
      boxImg.alt = img.alt || '';
      boxCap.textContent = cap ? cap.textContent.trim() : '';
      boxCap.hidden = !boxCap.textContent;
      box.showModal();
    };

    // Photographs only. The paper figures already link to their full-resolution
    // file, and a scientific plot is better opened in its own tab.
    var shots = document.querySelectorAll('.shot img');
    Array.prototype.forEach.call(shots, function (img) {
      img.setAttribute('tabindex', '0');
      img.setAttribute('role', 'button');
      img.setAttribute('aria-label', 'Enlarge: ' + (img.alt || 'photograph'));
      img.addEventListener('click', function () { open(img); });
      img.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(img); }
      });
    });

    box.querySelector('.lightbox-close').addEventListener('click', function () { box.close(); });

    // Click outside the picture closes it; clicks on the picture must not.
    box.addEventListener('click', function (e) {
      if (e.target === box) box.close();
    });

    box.addEventListener('close', function () { boxImg.removeAttribute('src'); });
  }

  /* ------------------------------------------------------------ misc */

  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
