// Custom QA Test Engineer loader.
// Shows a short "inspecting the product" animation with rotating status
// messages, then transitions into the portfolio. Shown once per browser
// session so it does not reappear during in-session navigation.
(function () {
  var loader = document.getElementById('qa-loader');
  if (!loader) return;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Skip the loader if it has already been seen in this session.
  var seen = false;
  try { seen = sessionStorage.getItem('qa-loader-seen') === '1'; } catch (e) {}
  if (seen) {
    loader.parentNode && loader.parentNode.removeChild(loader);
    document.documentElement.classList.add('hero-in');
    return;
  }

  document.documentElement.classList.add('qa-loading');

  var msgEl = document.getElementById('qa-loader-msg');
  var messages = [
    'Initializing Quality Checks…',
    'Inspecting Every Detail…',
    'Preparing the Testing Environment…'
  ];
  var i = 0;
  var msgTimer = 0;
  if (msgEl && !reduce) {
    msgTimer = window.setInterval(function () {
      i = (i + 1) % messages.length;
      msgEl.style.opacity = '0';
      window.setTimeout(function () {
        msgEl.textContent = messages[i];
        msgEl.style.opacity = '1';
      }, 220);
    }, 1200);
  }

  var start = Date.now();
  var MIN_VISIBLE = reduce ? 0 : 1600;
  var done = false;

  function hide() {
    if (done) return;
    done = true;
    if (msgTimer) window.clearInterval(msgTimer);
    try { sessionStorage.setItem('qa-loader-seen', '1'); } catch (e) {}

    var wait = Math.max(0, MIN_VISIBLE - (Date.now() - start));
    window.setTimeout(function () {
      loader.classList.add('is-hidden');
      document.documentElement.classList.remove('qa-loading');
      // Hand off to the cinematic hero entrance as the loader fades.
      document.documentElement.classList.add('hero-in');
      var remove = function () {
        if (loader && loader.parentNode) loader.parentNode.removeChild(loader);
      };
      loader.addEventListener('transitionend', remove, { once: true });
      window.setTimeout(remove, 900);
    }, wait);
  }

  if (document.readyState === 'complete') hide();
  else window.addEventListener('load', hide, { once: true });

  // Safety fallback: never let a slow resource trap the visitor.
  window.setTimeout(hide, 5000);
})();
