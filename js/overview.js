/* Recruiter overview: count-up stats, illustrative performance chart, case-study link. */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.getElementById('overview');
  if (!root) return;

  /* Count-up when the stats strip becomes visible (final value is already in the HTML). */
  var nums = [].slice.call(root.querySelectorAll('.ov-num[data-count]'));
  function countUp(el) {
    var end = parseInt(el.getAttribute('data-count'), 10), suffix = el.getAttribute('data-suffix') || '';
    var start = performance.now(), dur = 1100;
    (function tick(now) {
      var t = Math.min(1, (now - start) / dur), e = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(end * e) + suffix;
      if (t < 1) requestAnimationFrame(tick);
    })(start);
  }
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        countUp(en.target);
        io.unobserve(en.target);
      });
    }, { threshold: 0.6 });
    nums.forEach(function (n) { io.observe(n); });
  }

  /* Illustrative ramp-up chart: a shape only, no values or axes. */
  var rt = document.getElementById('ov-rt'), users = document.getElementById('ov-users');
  if (rt && users) {
    var W = 400, H = 120, N = 48, phase = 0;
    function load(x) { return Math.min(1, x / 0.6); }               // ramp, then hold
    function resp(x, p) {                                            // flat, then bends upward under load
      var l = load(x), bend = Math.max(0, l - 0.7) * 2.2;
      return 0.22 + 0.12 * l + bend * bend * 0.5 + Math.sin(x * 18 + p) * 0.015;
    }
    function path(fn) {
      var d = '';
      for (var i = 0; i < N; i++) {
        var x = i / (N - 1), y = H - 10 - fn(x) * (H - 20);
        d += (i ? ' L' : 'M') + (x * W).toFixed(1) + ' ' + y.toFixed(1);
      }
      return d;
    }
    users.setAttribute('d', path(function (x) { return load(x) * 0.85; }));
    function draw() { rt.setAttribute('d', path(function (x) { return resp(x, phase); })); }
    draw();
    if (!reduce) {
      setInterval(function () {
        if (document.hidden) return;
        phase += 0.25; draw();
      }, 140);
    }
  }

  /* Case-study link reuses the existing career modal. */
  var link = root.querySelector('[data-open-exp]');
  if (link) {
    link.addEventListener('click', function () {
      var card = document.querySelector('.ms-card[data-exp="' + link.getAttribute('data-open-exp') + '"]');
      if (card) card.click(); else location.hash = '#experience';
    });
  }
})();
