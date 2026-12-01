/* Identity layer — additive interactions. Never touches existing components' logic. */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var raf = window.requestAnimationFrame || function (f) { return setTimeout(f, 16); };

  /* 1 · Scroll coverage meter */
  (function coverage() {
    var bar = document.createElement('div');
    bar.className = 'id-coverage';
    bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML = '<i></i><b>coverage 0%</b>';
    document.body.appendChild(bar);
    var label = bar.querySelector('b'), timer, ticking = false;
    function update() {
      ticking = false;
      var max = document.documentElement.scrollHeight - innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      bar.style.setProperty('--p', p.toFixed(4));
      label.textContent = 'coverage ' + Math.round(p * 100) + '%';
    }
    addEventListener('scroll', function () {
      if (!ticking) { ticking = true; raf(update); }
      bar.classList.add('is-scrolling');
      clearTimeout(timer);
      timer = setTimeout(function () { bar.classList.remove('is-scrolling'); }, 900);
    }, { passive: true });
    update();
  })();

  /* 2 · Section index labels */
  (function indexes() {
    var map = [['about', 'About'], ['expertise', 'Expertise'], ['testrun', 'Process'], ['experience', 'Career'],
      ['services', 'Projects'], ['skills', 'Skills'], ['contact', 'Contact']];
    map.forEach(function (m, i) {
      var sec = document.getElementById(m[0]);
      var title = sec && sec.querySelector('.title');
      if (!title) return;
      var tag = document.createElement('span');
      tag.className = 'id-index';
      tag.setAttribute('aria-hidden', 'true');
      tag.textContent = 'TC-' + String(i + 1).padStart(2, '0') + ' · ' + m[1];
      title.parentNode.insertBefore(tag, title);
    });
  })();

  /* 3 · Hero readout: decode-style cycling through disciplines */
  (function readout() {
    var el = document.getElementById('sig-word');
    var box = el && el.closest('.sig-readout');
    if (!el) return;
    var words = ['Performance', 'Manual', 'Functional', 'API', 'Accessibility', 'Automation'];
    var glyphs = '01<>/{}#$%&*+=';
    var i = 0;
    if (reduce) return;
    function decode(target) {
      var frame = 0, total = 18;
      box.classList.add('is-running');
      (function tick() {
        var out = '';
        for (var c = 0; c < target.length; c++) {
          out += c < (frame / total) * target.length ? target[c] : glyphs[(Math.random() * glyphs.length) | 0];
        }
        el.textContent = out;
        if (++frame <= total) raf(tick); else { el.textContent = target; box.classList.remove('is-running'); }
      })();
    }
    setInterval(function () {
      if (document.hidden) return;
      i = (i + 1) % words.length;
      decode(words[i]);
    }, 2600);
  })();

  /* 4 · Hero latency waveform (live-ish response-time trace under an SLA line) */
  (function wave() {
    var path = document.getElementById('sig-line');
    if (!path) return;
    var pts = [], n = 60, t = 0;
    for (var k = 0; k < n; k++) pts.push(42);
    function sample() {
      t++;
      var base = 42 + Math.sin(t / 7) * 5;
      var spike = Math.random() < 0.05 ? -(16 + Math.random() * 10) : 0;
      return Math.max(6, Math.min(56, base + (Math.random() - 0.5) * 8 + spike));
    }
    function draw() {
      var step = 600 / (n - 1), d = 'M0 ' + pts[0].toFixed(1);
      for (var k = 1; k < n; k++) d += ' L' + (k * step).toFixed(1) + ' ' + pts[k].toFixed(1);
      path.setAttribute('d', d);
    }
    draw();
    if (reduce) return;
    setInterval(function () {
      if (document.hidden) return;
      pts.shift(); pts.push(sample()); draw();
    }, 120);
  })();

  /* 5 · Test Run scroll story */
  (function testRun() {
    var track = document.getElementById('tr-track');
    if (!track) return;
    var stages = [].slice.call(track.querySelectorAll('.tr-stage'));
    var log = document.getElementById('tr-log');
    var pct = document.getElementById('tr-pct');
    var gauge = document.getElementById('tr-gauge-fg');
    var printed = {}, current = -1, ticking = false;

    function print(i) {
      if (printed[i]) return;
      printed[i] = true;
      var lines = stages[i].getAttribute('data-log').split('|');
      lines.forEach(function (text, j) {
        setTimeout(function () {
          var li = document.createElement('li');
          li.textContent = text;
          if (/release|Jira/.test(text)) li.className = 'is-pass';
          log.appendChild(li);
          while (log.children.length > 14) log.removeChild(log.firstChild);
        }, reduce ? 0 : j * 260);
      });
    }
    function update() {
      ticking = false;
      var r = track.getBoundingClientRect();
      var span = r.height - innerHeight * 0.5;
      var p = Math.min(1, Math.max(0, (innerHeight * 0.55 - r.top) / (span > 0 ? span : 1)));
      pct.textContent = Math.round(p * 100);
      gauge.style.setProperty('--p', p.toFixed(3));
      var mid = innerHeight * 0.55, idx = -1;
      stages.forEach(function (s, i) { if (s.getBoundingClientRect().top < mid) idx = i; });
      if (idx !== current) {
        current = idx;
        stages.forEach(function (s, i) {
          s.classList.toggle('is-active', i === idx);
          s.classList.toggle('is-done', i < idx);
        });
        for (var k = 0; k <= idx; k++) print(k);
      }
    }
    addEventListener('scroll', function () { if (!ticking) { ticking = true; raf(update); } }, { passive: true });
    addEventListener('resize', update);
    update();
  })();

  /* 6 · Coverage matrix fill */
  (function cov() {
    var grid = document.querySelector('.cov');
    if (!grid) return;
    [].forEach.call(grid.querySelectorAll('.cov-cell'), function (c) {
      var lvl = parseFloat(getComputedStyle(c).getPropertyValue('--lvl')) || 0;
      c.setAttribute('data-pct', Math.round(lvl * 100) + '%');
    });
    if (!('IntersectionObserver' in window) || reduce) { grid.classList.add('is-in'); return; }
    var io = new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { grid.classList.add('is-in'); io.disconnect(); }
    }, { threshold: 0.25 });
    io.observe(grid);
  })();

  /* 7 · Projects as products: build strip per card */
  (function builds() {
    [].forEach.call(document.querySelectorAll('.proj-card'), function (card, i) {
      var body = card.querySelector('.proj-body');
      if (!body || body.querySelector('.id-build')) return;
      var strip = document.createElement('p');
      strip.className = 'id-build';
      strip.setAttribute('aria-hidden', 'true');
      strip.innerHTML = '<span class="ok">checks passing</span><span>#' + String(i + 1).padStart(2, '0') + ' · ' + card.getAttribute('data-key') + '</span>';
      body.insertBefore(strip, body.firstChild);
    });
  })();

  /* 8 · Career milestones as releases */
  (function versions() {
    var v = { experion: 'release v1 → v3', stackatronix: 'release v4', webandcrafts: 'release v5 · latest' };
    [].forEach.call(document.querySelectorAll('.ms-card[data-exp]'), function (c) {
      var tag = v[c.getAttribute('data-exp')];
      if (tag) c.setAttribute('data-ver', tag);
    });
  })();

  /* 9 · Magnetic buttons (pointer devices only) */
  (function magnetic() {
    if (reduce || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    [].forEach.call(document.querySelectorAll('.hero-btn, .premium-btn-1, .premium-btn-2'), function (b) {
      b.classList.add('id-magnetic');
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) * 0.18, y = (e.clientY - r.top - r.height / 2) * 0.28;
        b.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  })();
})();
