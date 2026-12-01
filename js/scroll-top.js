/* Every page load or reload starts at the top: the browser does not restore the old
   scroll position, and a #section in the address bar is cleared so it cannot jump there. */
(function () {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  function toTop() { window.scrollTo(0, 0); }
  toTop();
  document.addEventListener('DOMContentLoaded', toTop);
  window.addEventListener('load', toTop);
  // Pages restored from the back/forward cache start at the top too
  window.addEventListener('pageshow', function (e) { if (e.persisted) toTop(); });
})();
