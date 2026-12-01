/* Contact avatar waves once, the first time the heading scrolls into view. */
(function () {
  var head = document.querySelector('.contact .gi-head');
  if (!head || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (entries) {
    if (!entries[0].isIntersecting) return;
    head.classList.add('is-waving');
    io.disconnect();
  }, { threshold: 0.6 });
  io.observe(head);
})();
