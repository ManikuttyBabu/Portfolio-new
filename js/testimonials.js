/* Testimonials: "Read more" opens a popup with the full recommendation */
(function () {
  'use strict';
  var cards = document.querySelectorAll('.tm-card');
  if (!cards.length) return;

  var modal = document.createElement('div');
  modal.className = 'tm-modal'; modal.hidden = true;
  modal.innerHTML =
    '<div class="tm-modal-backdrop" data-close></div>' +
    '<div class="tm-modal-box" role="dialog" aria-modal="true" aria-labelledby="tm-modal-name">' +
      '<button type="button" class="tm-modal-close" data-close aria-label="Close"><i class="fas fa-times" aria-hidden="true"></i></button>' +
      '<span class="tm-mark" aria-hidden="true">&ldquo;</span>' +
      '<div class="tm-modal-who"></div>' +
      '<div class="tm-modal-text"></div>' +
    '</div>';
  document.body.appendChild(modal);
  var box = modal.querySelector('.tm-modal-box'), who = modal.querySelector('.tm-modal-who'),
      text = modal.querySelector('.tm-modal-text'), closeBtn = modal.querySelector('.tm-modal-close'), opener = null;

  function open(card, btn) {
    opener = btn;
    who.innerHTML = card.querySelector('.tm-who').innerHTML;
    var nm = who.querySelector('strong'); if (nm) nm.id = 'tm-modal-name';
    text.innerHTML = ''; text.appendChild(card.querySelector('.tm-full').content.cloneNode(true));
    box.classList.toggle('tm-alt', card === cards[1]);
    modal.hidden = false; document.documentElement.classList.add('tm-lock');
    requestAnimationFrame(function () { modal.classList.add('is-open'); });
    closeBtn.focus();
  }
  function close() {
    modal.classList.remove('is-open'); document.documentElement.classList.remove('tm-lock');
    setTimeout(function () { modal.hidden = true; }, 250);
    if (opener) opener.focus();
  }
  modal.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) close(); });
  document.addEventListener('keydown', function (e) { if (!modal.hidden && e.key === 'Escape') close(); });

  [].forEach.call(cards, function (card) {
    var q = card.querySelector('.tm-quote'), full = card.querySelector('.tm-full');
    if (!q || !full) return;
    /* Short excerpt with "Read more" running inline at the end of the text */
    var t = full.content.querySelector('p').textContent.trim(), cut = t.slice(0, 190);
    cut = cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:.\s]+$/, '');
    q.innerHTML = '<p></p>';
    q.firstChild.textContent = cut + '… ';
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'tm-more'; b.setAttribute('aria-haspopup', 'dialog');
    b.textContent = 'Read more';
    q.firstChild.appendChild(b);
    b.addEventListener('click', function () { open(card, b); });
  });
})();
