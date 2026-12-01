/* Contact form: sends in the background through FormSubmit's AJAX endpoint,
   shows a sending state and an inline result instead of leaving the page. */
(function () {
  var form = document.querySelector('.contact form.form');
  if (!form || !window.fetch) return;

  var endpoint = form.getAttribute('action').replace('formsubmit.co/', 'formsubmit.co/ajax/');
  var button = form.querySelector('button[type="submit"]');
  var label = button.textContent;

  var status = document.createElement('p');
  status.className = 'form-status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  button.insertAdjacentElement('afterend', status);

  var hideTimer;
  function show(kind, text) {
    clearTimeout(hideTimer);
    status.className = 'form-status is-' + kind;
    status.textContent = text;
    // The success note clears itself after 10 seconds
    if (kind === 'ok') {
      hideTimer = setTimeout(function () {
        status.classList.add('is-hiding');
        setTimeout(function () { status.className = 'form-status'; status.textContent = ''; }, 400);
      }, 10000);
    }
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (form.querySelector('[name="_honey"]').value) return; // bot filled the hidden field

    var data = new FormData(form);
    var name = (data.get('name') || '').toString().trim();
    data.set('_subject', 'Portfolio contact: ' + (name || 'new message'));
    data.set('_template', 'table');
    data.set('_captcha', 'false');

    button.disabled = true;
    button.classList.add('is-sending');
    button.innerHTML = '<span class="form-spinner" aria-hidden="true"></span>Sending…';
    show('pending', '');

    // FormSubmit can take a few seconds: keep the visitor informed while it works
    var slow = [
      setTimeout(function () { show('pending', 'Still sending, almost there…'); }, 2000),
      setTimeout(function () { show('pending', 'Taking a little longer than usual. Please keep this page open…'); }, 7000)
    ];
    var ctrl = window.AbortController ? new AbortController() : null;
    var giveUp = ctrl && setTimeout(function () { ctrl.abort(); }, 25000);

    fetch(endpoint, { method: 'POST', headers: { Accept: 'application/json' }, body: data, signal: ctrl ? ctrl.signal : undefined })
      .then(function (res) { return res.json().catch(function () { return {}; }).then(function (j) { return { ok: res.ok, body: j }; }); })
      .then(function (r) {
        var success = r.ok && String(r.body.success) !== 'false';
        if (!success) throw new Error(r.body.message || 'Request failed');
        form.reset();
        show('ok', 'Thanks! Your message has been sent. I will get back to you soon.');
      })
      .catch(function () {
        show('error', 'Sorry, the message could not be sent. Please email me directly at manibabu20000@outlook.com.');
      })
      .then(function () {
        slow.forEach(clearTimeout);
        clearTimeout(giveUp);
        button.disabled = false;
        button.classList.remove('is-sending');
        button.textContent = label;
      });
  });
})();
