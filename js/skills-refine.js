/* Skills: fill the bars once when they scroll into view. Without JS or with reduced motion, bars stay full. */
(function () {
  'use strict';
  var root = document.querySelector('#skills .skills-left');
  if (!root || !('IntersectionObserver' in window)) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  root.classList.add('sk-ready');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      root.classList.add('sk-in');
      io.disconnect();
    });
  }, { threshold: 0.3 });
  io.observe(root);
})();
