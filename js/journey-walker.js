/* Career Journey — miniature QA Engineer walking a winding career trail, driven by scroll.
   Additive layer: reads the existing roadmap geometry, never edits milestone content.
   Outfit grows with the career: tee (Trainee) → shirt (Associate TE) → formal (Test Engineer)
   → blazer (Stackatronix) → suit (Webandcrafts). */
(function () {
  'use strict';
  var roadmap = document.getElementById('roadmap');
  if (!roadmap) return;
  var road = roadmap.querySelector('.road');
  var milestones = [].slice.call(roadmap.querySelectorAll('.milestone'));
  if (!road || milestones.length < 2) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg';
  roadmap.classList.add('jw-trail-on');

  var STORY = {
    experion: { title: 'First Step', html: '<span class="jw-path"><b data-r="0">Trainee</b> <i>→</i> <b data-r="1">Associate TE</b> <i>→</i> <b data-r="2">Test Engineer</b></span>' },
    stackatronix: { title: 'Growing Stronger', html: '<span class="jw-pos"><i class="fas fa-cash-register" aria-hidden="true"></i> POS testing · Remote</span>' },
    webandcrafts: { title: 'Current Chapter', html: '<span class="jw-current">Current position</span>' }
  };

  /* ---------- Character: same face/hair/glasses throughout; outfit layers crossfade via --o1..--o4 ---------- */
  var SKIN = '#e3a57c', SKIN_D = '#d6966e', HAIR = '#17171c';
  function arm(x, side) {
    var cx = x + 2.6;
    return '<g class="jw-arm jw-arm--' + side + '">' +
      '<rect x="' + x + '" y="22.5" width="5.2" height="14.5" rx="2.6" fill="' + SKIN + '"/>' +
      '<rect x="' + x + '" y="22.3" width="5.2" height="6.2" rx="2.4" fill="#3fae9f"/>' +
      '<rect x="' + x + '" y="22.5" width="5.2" height="14.5" rx="2.6" fill="#9cc3f5" style="opacity:var(--o1)"/>' +
      '<rect x="' + x + '" y="22.5" width="5.2" height="14.5" rx="2.6" fill="#e9eef9" style="opacity:var(--o2)"/>' +
      (side === 'l' ? '<rect x="' + x + '" y="34.6" width="5.2" height="1.4" fill="#c9b3ff" style="opacity:var(--o2)"/>' : '') +
      '<rect x="' + x + '" y="22.5" width="5.2" height="14.5" rx="2.6" fill="#3e4a6e" style="opacity:var(--o3)"/>' +
      '<rect x="' + x + '" y="22.5" width="5.2" height="14.5" rx="2.6" fill="#22263b" style="opacity:var(--o4)"/>' +
      /* Silver MacBook held in the right hand: appears on arrival at Webandcrafts (--mac) */
      (side === 'r' ? '<g class="jw-mac" style="opacity:var(--mac,0)">' +
        '<rect x="' + (x - 1.4) + '" y="30.6" width="10.4" height="13.6" rx="1.1" fill="#c7cbd3" stroke="#8e94a1" stroke-width=".5"/>' +
        '<rect x="' + (x - 1.4) + '" y="30.6" width="10.4" height="1.4" rx=".7" fill="#e6e8ed"/>' +
        '<circle cx="' + (x + 3.8) + '" cy="37.4" r="1.3" fill="#9aa0ab"/>' +
        '<circle cx="' + (x + 4.6) + '" cy="35.9" r=".45" fill="#9aa0ab"/>' +
      '</g>' : '') +
      '<circle cx="' + cx + '" cy="38" r="2.3" fill="' + SKIN + '"/></g>';
  }
  function leg(x, side) {
    var cx = x + 2.4;
    return '<g class="jw-leg jw-leg--' + side + '">' +
      '<rect x="' + x + '" y="37" width="5.2" height="17" rx="2.2" fill="#3d5f8f"/>' +
      '<ellipse cx="' + cx + '" cy="55" rx="3.6" ry="2" fill="#eef1f6"/>' +
      '<rect x="' + x + '" y="37" width="5.2" height="17" rx="2.2" fill="#2b2f45" style="opacity:var(--o2)"/>' +
      '<rect x="' + x + '" y="37" width="5.2" height="17" rx="2.2" fill="#22263b" style="opacity:var(--o4)"/>' +
      '<ellipse cx="' + cx + '" cy="55" rx="3.6" ry="2" fill="#121218" style="opacity:var(--o2)"/></g>';
  }
  var SVG =
    '<svg class="jw-svg" viewBox="0 0 40 60" aria-hidden="true" focusable="false">' +
      '<defs><linearGradient id="jw-scr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8f7ee6"/><stop offset="1" stop-color="#3b2d93"/></linearGradient></defs>' +
      leg(14.2, 'l') + leg(20.6, 'r') +
      '<g class="jw-body">' +
        arm(7, 'l') + arm(27.8, 'r') +
        /* Stage 0: casual tee */
        '<rect x="11" y="21.5" width="18" height="17.5" rx="5" fill="#45b8a8"/>' +
        '<path class="jw-front" d="M17 21.6 Q20 24.4 23 21.6" fill="none" stroke="#2f8f82" stroke-width="1"/>' +
        /* Stage 1: collared smart-casual shirt + lanyard */
        '<g style="opacity:var(--o1)"><rect x="11" y="21.5" width="18" height="17.5" rx="5" fill="#9cc3f5"/>' +
          '<g class="jw-front"><path d="M16.6 21.4 L20 25 L23.4 21.4 L21.6 21.4 L20 23.2 L18.4 21.4Z" fill="#cfe1fb"/>' +
          '<path d="M16.4 22 L19.6 31 M23.6 22 L20.4 31" stroke="#1c2442" stroke-width=".9"/>' +
          '<rect x="18" y="30.6" width="4" height="5" rx=".8" fill="#f4f6fb" stroke="#1c2442" stroke-width=".5"/></g></g>' +
        /* Stage 2: formal shirt, belt */
        '<g style="opacity:var(--o2)"><rect x="11" y="21.5" width="18" height="17.5" rx="5" fill="#e9eef9"/>' +
          '<g class="jw-front"><path d="M16.6 21.4 L20 25 L23.4 21.4" fill="none" stroke="#b8c4dc" stroke-width="1"/>' +
          '<path d="M20 25 V37" stroke="#cfd8ea" stroke-width=".6"/></g>' +
          '<rect x="12" y="37.4" width="16" height="2.2" rx="1" fill="#1d1d26"/><rect class="jw-front" x="19" y="37.5" width="2" height="2" rx=".4" fill="#c9b3ff"/></g>' +
        /* Stage 3: blazer over the shirt */
        '<g style="opacity:var(--o3)"><path d="M11 26.5 Q11 21.5 16 21.5 L18.2 21.5 L19.2 39 L11 39Z M29 26.5 Q29 21.5 24 21.5 L21.8 21.5 L20.8 39 L29 39Z" fill="#3e4a6e"/>' +
          '<path class="jw-front" d="M17.2 21.6 L19.4 29 M22.8 21.6 L20.6 29" stroke="#2c3552" stroke-width="1"/></g>' +
        /* Stage 4: executive suit, tie, pocket square */
        '<g style="opacity:var(--o4)"><path d="M11 26.5 Q11 21.5 16 21.5 L18.2 21.5 L19.2 39 L11 39Z M29 26.5 Q29 21.5 24 21.5 L21.8 21.5 L20.8 39 L29 39Z" fill="#22263b"/>' +
          '<g class="jw-front"><path d="M19.2 22.6 L20.8 22.6 L21.4 32 L20 34 L18.6 32Z" fill="#a98cf0"/>' +
          '<path d="M17.2 21.6 L19.4 29 M22.8 21.6 L20.6 29" stroke="#3a4060" stroke-width="1"/>' +
          '<path d="M24.2 26 L26.8 26 L26.2 27.4 L24.6 27.4Z" fill="#5de4c7"/></g></g>' +
        /* Fresher's laptop bag (fades out after the trainee stage) */
        '<g style="opacity:var(--bag)"><path d="M27 22.5 L12.5 36" stroke="#5b4231" stroke-width="1.3"/>' +
          '<rect x="5.6" y="34" width="8" height="6.4" rx="1.4" fill="#7a5a40"/><rect x="5.6" y="35.6" width="8" height="1" fill="#5b4231"/></g>' +
        /* Open MacBook held in front once he has arrived at Webandcrafts (CSS shows it when standing at the current stop) */
        '<g class="jw-front jw-mac-open" style="opacity:var(--mac,0)">' +
          '<g class="jw-mac-lid">' +
            '<rect x="11.2" y="25.6" width="17.6" height="11.4" rx="1" fill="#2a2d36"/>' +
            '<rect x="12.2" y="26.6" width="15.6" height="9.4" rx=".4" fill="#4b3bb0"/>' +
            '<rect x="12.2" y="26.6" width="15.6" height="9.4" rx=".4" fill="url(#jw-scr)"/>' +
            '<rect x="13.6" y="28.2" width="6" height=".9" rx=".45" fill="#fff" opacity=".85"/>' +
            '<rect x="13.6" y="30" width="10" height=".7" rx=".35" fill="#fff" opacity=".5"/>' +
            '<rect x="13.6" y="31.5" width="8" height=".7" rx=".35" fill="#fff" opacity=".5"/>' +
            '<path d="M13.8 34.4 L16.4 33 L19 33.8 L22 32 L26 32.6" fill="none" stroke="#5de4c7" stroke-width=".7" stroke-linecap="round"/>' +
          '</g>' +
          '<path d="M10.2 37 H29.8 L28.6 39 H11.4Z" fill="#c7cbd3" stroke="#8e94a1" stroke-width=".4"/>' +
          '<rect x="18" y="37" width="4" height=".6" rx=".3" fill="#9aa0ab"/>' +
        '</g>' +
        /* Head: identical at every stage */
        '<rect x="18" y="18.5" width="4" height="4" fill="' + SKIN_D + '"/>' +
        '<circle cx="12.9" cy="13.6" r="1.6" fill="' + SKIN_D + '"/><circle cx="27.1" cy="13.6" r="1.6" fill="' + SKIN_D + '"/>' +
        '<ellipse cx="20" cy="12.8" rx="7" ry="7.8" fill="' + SKIN + '"/>' +
        '<g class="jw-front">' +
          '<path d="M12.6 11.2 C12 4.2 16.8 1.4 21 1.8 C26.2 1.4 29 5.4 27.5 11.2 C26.4 7.6 23.4 6.4 20.2 7 C17 6.4 14.2 8 12.6 11.2Z" fill="' + HAIR + '"/>' +
          '<rect x="13.9" y="10.9" width="5.4" height="4.2" rx="1.3" fill="rgba(255,255,255,.18)" stroke="#111" stroke-width="1"/>' +
          '<rect x="20.7" y="10.9" width="5.4" height="4.2" rx="1.3" fill="rgba(255,255,255,.18)" stroke="#111" stroke-width="1"/>' +
          '<path d="M19.3 12.4 H20.7" stroke="#111" stroke-width=".9"/>' +
          '<circle cx="16.7" cy="13" r=".9" fill="#2a1a12"/><circle cx="23.3" cy="13" r=".9" fill="#2a1a12"/>' +
          '<path d="M16 17.6 Q18 16 20 16.9 Q22 16 24 17.6 Q22 17.4 20 18 Q18 17.4 16 17.6Z" fill="' + HAIR + '"/>' +
        '</g>' +
        '<g class="jw-back"><ellipse cx="20" cy="11.6" rx="7.3" ry="7.6" fill="' + HAIR + '"/><path d="M13 9 C14 2.4 26 2.4 27 9" fill="' + HAIR + '"/></g>' +
      '</g>' +
    '</svg>';

  /* ---------- Trail (behind cards) and walker layer (above) ---------- */
  var trail = document.createElementNS(NS, 'svg');
  trail.setAttribute('class', 'jw-trail');
  trail.setAttribute('aria-hidden', 'true');
  var trailBase = document.createElementNS(NS, 'path'); trailBase.setAttribute('class', 'jw-trail-base');
  var trailLine = document.createElementNS(NS, 'path'); trailLine.setAttribute('class', 'jw-trail-line');
  var plats = document.createElementNS(NS, 'g');
  trail.appendChild(trailBase); trail.appendChild(trailLine); trail.appendChild(plats);
  roadmap.insertBefore(trail, roadmap.firstChild);

  var layer = document.createElement('div');
  layer.className = 'jw-layer';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML =
    '<div class="jw-steps"></div>' +
    '<div class="jw" id="jw-walker"><span class="jw-shadow"></span><span class="jw-ring"></span><div class="jw-char">' + SVG + '</div>' +
    '<div class="jw-bubble"><strong class="jw-bubble-title"></strong><span class="jw-bubble-body"></span></div></div>';
  roadmap.appendChild(layer);
  var walker = layer.querySelector('.jw');
  var steps = layer.querySelector('.jw-steps');
  var bubbleTitle = layer.querySelector('.jw-bubble-title');
  var bubbleBody = layer.querySelector('.jw-bubble-body');

  /* ---------- Geometry ---------- */
  var stops = [], xs = [], cx = 0, zone = 120, lut = [];
  function rem() { return parseFloat(getComputedStyle(document.documentElement).fontSize) || 10; }

  function measure() {
    var r = rem(), w = innerWidth, mobile = w <= 760;
    cx = road.offsetLeft;
    /* Each stop is a platform BESIDE its pin, on the side away from the card, so the walker never covers a pin. */
    var side = w <= 1024 ? 4.4 * r : 5 * r;
    xs = milestones.map(function (m) {
      var pin = m.querySelector('.ms-pin'), card = m.querySelector('.ms-card');
      var pl = m.offsetLeft + (pin ? pin.offsetLeft : cx - 17), pw = pin ? pin.offsetWidth : 34;
      if (mobile) {   // centre of the free lane between the pin (plus its halo) and the card
        var cardL = card ? m.offsetLeft + card.offsetLeft : pl + pw + 5 * r;
        return (pl + pw + 0.6 * r + cardL) / 2;
      }
      var pc = pl + pw / 2;
      return pc + (m.classList.contains('milestone--left') ? side : -side);
    });
    stops = milestones.map(function (m) {
      var pin = m.querySelector('.ms-pin');
      return m.offsetTop + (pin ? pin.offsetTop + pin.offsetHeight / 2 : 17) + 12;   // feet slightly below the pin centre
    });
    zone = Math.min(220, Math.max(70, innerHeight * (mobile ? 0.24 : 0.14)));

    /* Smooth S-curves between platforms (vertical tangents at every stop). Desktop crosses the centre between
       companies; mobile weaves gently on its own side of the pins. */
    var d = 'M' + xs[0] + ' ' + Math.max(0, stops[0] - 60) + ' L' + xs[0] + ' ' + stops[0];
    for (var i = 0; i < stops.length - 1; i++) {
      var a = stops[i], b = stops[i + 1], h = (b - a) * 0.5, x0 = xs[i], x1 = xs[i + 1];
      if (mobile) {
        var mid = (a + b) / 2, wx = x0 - 1.8 * r, q = h * 0.55;
        d += ' C' + x0 + ' ' + (a + q) + ' ' + wx + ' ' + (mid - q) + ' ' + wx + ' ' + mid;
        d += ' C' + wx + ' ' + (mid + q) + ' ' + x1 + ' ' + (b - q) + ' ' + x1 + ' ' + b;
      } else {
        d += ' C' + x0 + ' ' + (a + h) + ' ' + x1 + ' ' + (b - h) + ' ' + x1 + ' ' + b;
      }
    }
    var end = stops[stops.length - 1], xl = xs[xs.length - 1];
    d += ' L' + xl + ' ' + Math.min(roadmap.offsetHeight - 4, end + 100);
    trail.setAttribute('viewBox', '0 0 ' + roadmap.offsetWidth + ' ' + roadmap.offsetHeight);
    trailBase.setAttribute('d', d);
    trailLine.setAttribute('d', d);

    /* Milestone platforms: soft rings around each pin. */
    plats.textContent = '';
    milestones.forEach(function (m, k) {
      var e = document.createElementNS(NS, 'ellipse');
      e.setAttribute('class', 'jw-plat' + (m.classList.contains('milestone--current') ? ' is-current' : ''));
      e.setAttribute('cx', xs[k]);
      e.setAttribute('cy', stops[k] + 2);
      e.setAttribute('rx', (mobile ? 1.6 : 2.6) * r); e.setAttribute('ry', (mobile ? 0.6 : 0.9) * r);
      plats.appendChild(e);
    });

    /* y → x lookup (each segment is monotonic in y). */
    lut = [];
    var total = trailLine.getTotalLength();
    for (var L = 0; L <= total; L += 3) { var pt = trailLine.getPointAtLength(L); lut.push(pt.x, pt.y); }
  }
  function xAt(y) {
    var lo = 0, hi = lut.length / 2 - 1;
    if (hi < 1) return xs[0] || cx;
    while (hi - lo > 1) { var m = (lo + hi) >> 1; if (lut[m * 2 + 1] < y) lo = m; else hi = m; }
    var y0 = lut[lo * 2 + 1], y1 = lut[hi * 2 + 1], t = y1 > y0 ? (y - y0) / (y1 - y0) : 0;
    t = Math.max(0, Math.min(1, t));
    return lut[lo * 2] + (lut[hi * 2] - lut[lo * 2]) * t;
  }

  /* Scroll → position + outfit stage s ∈ [0,4]. Experion has a longer dwell in which s goes 0→2
     (Trainee → Associate TE → Test Engineer); each walk then adds one stage. */
  function targetFromScroll() {
    var t = innerHeight * 0.5 - roadmap.getBoundingClientRect().top;
    var n = stops.length, first = stops[0], last = stops[n - 1];
    var firstEnd = first + zone * 2.2;
    function clamp(v) { return Math.max(0, Math.min(1, v)); }
    if (t <= firstEnd) return { y: first, stop: 0, s: 2 * clamp((t - first + zone * 0.6) / (zone * 2.2)) };
    if (t >= last - zone) return { y: last, stop: n - 1, s: n + 1 };
    for (var i = 0; i < n - 1; i++) {
      var a = stops[i], b = stops[i + 1], start = i === 0 ? firstEnd : a + zone;
      if (t < start) return { y: a, stop: i, s: 2 + i };
      if (t <= b - zone) {
        var f = (t - start) / ((b - zone) - start);
        return { y: a + (b - a) * f, stop: -1, s: 2 + i + f };
      }
      if (t < b + zone) return { y: b, stop: i + 1, s: 3 + i };
    }
    return { y: last, stop: n - 1, s: n + 1 };
  }

  /* ---------- Motion ---------- */
  var y = null, v = 0, s = 0, target = null, lastStep = 0, stepSide = 1, running = false, currentStop = -2, roleShown = -1;
  var raf = window.requestAnimationFrame || function (f) { return setTimeout(f, 16); };

  function applyOutfit() {
    for (var k = 1; k <= 4; k++) walker.style.setProperty('--o' + k, Math.max(0, Math.min(1, s - (k - 1))).toFixed(3));
    walker.style.setProperty('--bag', Math.max(0, Math.min(1, 1 - s)).toFixed(3));
    walker.style.setProperty('--mac', Math.max(0, Math.min(1, (s - 3.6) / 0.4)).toFixed(3));   // MacBook at Webandcrafts
    var role = s < 0.5 ? 0 : (s < 1.5 ? 1 : 2);
    if (role !== roleShown) {
      roleShown = role;
      [].forEach.call(bubbleBody.querySelectorAll('[data-r]'), function (b) { b.classList.toggle('is-on', +b.getAttribute('data-r') === role); });
    }
  }

  function setStop(i) {
    if (i === currentStop) return;
    currentStop = i;
    milestones.forEach(function (m, k) { m.classList.toggle('jw-here', k === i); });
    walker.classList.remove('is-left', 'is-right', 'is-current', 'has-bubble');
    if (i < 0) return;
    var m = milestones[i], story = STORY[m.getAttribute('data-exp')];
    walker.classList.add(m.classList.contains('milestone--left') ? 'is-right' : 'is-left');
    if (m.classList.contains('milestone--current')) walker.classList.add('is-current');   // triggers the final transformation flourish
    if (story) {
      bubbleTitle.textContent = story.title;
      bubbleBody.innerHTML = story.html;
      roleShown = -1; applyOutfit();
      walker.classList.add('has-bubble');
    }
  }

  function footstep(px, py) {
    var el = document.createElement('span');
    el.className = 'jw-step';
    stepSide = -stepSide;
    el.style.transform = 'translate(' + (px + stepSide * 4) + 'px,' + py + 'px)';
    steps.appendChild(el);
    setTimeout(function () { el.remove(); }, 1100);
  }

  function render(moving, dir) {
    var x = xAt(y);
    walker.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
    walker.classList.toggle('is-walking', moving);
    walker.classList.toggle('is-up', moving && dir < 0);   // back view only while walking up; faces visitor at rest
    return x;
  }

  function frame() {
    var tgt = target.y, diff = tgt - y;
    if (reduce) { y = tgt; v = 0; s = target.s; }
    else {
      v += diff * 0.018; v *= 0.84;
      if (v > 7) v = 7; if (v < -7) v = -7;
      if ((tgt - y) * (tgt - y - v) <= 0) { y = tgt; v = 0; } else y += v;
      s += (target.s - s) * 0.14;
      if (Math.abs(target.s - s) < 0.002) s = target.s;
    }
    var moving = Math.abs(diff) > 1.2 || Math.abs(v) > 0.15;
    if (!moving) { y = tgt; v = 0; }
    var x = render(moving && !reduce, moving ? diff : 0);
    if (moving && !reduce && Math.abs(y - lastStep) > 16) { footstep(x, y); lastStep = y; }
    applyOutfit();
    setStop(moving ? -1 : target.stop);
    if (moving || s !== target.s) raf(frame); else running = false;
  }

  function update() {
    target = targetFromScroll();
    if (y === null) { y = target.y; s = target.s; lastStep = y; render(false, 0); applyOutfit(); setStop(target.stop); return; }
    if (!running) { running = true; raf(frame); }
  }

  measure();
  update();
  addEventListener('scroll', update, { passive: true });
  var rz;
  function remeasure() { clearTimeout(rz); rz = setTimeout(function () { measure(); y = null; update(); }, 60); }
  addEventListener('resize', remeasure);
  addEventListener('load', remeasure);
  if ('ResizeObserver' in window) new ResizeObserver(remeasure).observe(roadmap);
})();
