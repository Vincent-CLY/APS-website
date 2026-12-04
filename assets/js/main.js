/* APS website — shared behaviour. Vanilla JS only, no dependency.
   ponytail: contact form is front-end only (validation + success state, no
   backend). Ceiling: point the form at a real endpoint — in WordPress, a
   WPForms / Contact Form 7 handler — and remove the demo submit. */
(function () {
  'use strict';

  /* Mobile nav */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('main-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }
    });
  }

  /* Toast (used by Eng + social links that have no school URL yet) */
  var toast = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 4000);
  }
  document.querySelectorAll('[data-toast]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      showToast(el.getAttribute('data-toast'));
    });
  });

  /* Back to top */
  var topBtn = document.getElementById('back-to-top');
  if (topBtn) {
    window.addEventListener('scroll', function () {
      topBtn.classList.toggle('show', window.scrollY > 600);
    }, { passive: true });
    topBtn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }

  /* Contact form: validate, then show Figma success copy. No data leaves the page. */
  var form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      form.querySelectorAll('[required]').forEach(function (field) {
        var err = document.getElementById(field.id + '-error');
        var bad = !field.value.trim() || (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim()));
        if (err) err.classList.toggle('show', bad);
        field.setAttribute('aria-invalid', bad ? 'true' : 'false');
        if (bad) ok = false;
      });
      if (!ok) { showToast('請填好所有必填欄位，並檢查電郵格式。'); return; }
      form.hidden = true;
      var done = document.getElementById('form-success');
      if (done) { done.classList.add('show'); done.focus(); }
    });
  }

  /* Gallery lightbox */
  var grid = document.getElementById('photo-grid');
  var box = document.getElementById('lightbox');
  if (grid && box) {
    var img = box.querySelector('img');
    var items = Array.prototype.slice.call(grid.querySelectorAll('button[data-full]'));
    var current = 0;
    var lastFocus = null;
    function open(i) {
      current = i;
      img.src = items[i].getAttribute('data-full');
      img.alt = items[i].querySelector('img').alt || '相片';
      box.classList.add('open');
      box.querySelector('.lb-close').focus();
    }
    function close() { box.classList.remove('open'); if (lastFocus) lastFocus.focus(); }
    function step(d) { open((current + d + items.length) % items.length); }
    items.forEach(function (btn, i) {
      btn.addEventListener('click', function () { lastFocus = btn; open(i); });
    });
    box.querySelector('.lb-close').addEventListener('click', close);
    box.querySelector('.lb-prev').addEventListener('click', function () { step(-1); });
    box.querySelector('.lb-next').addEventListener('click', function () { step(1); });
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    document.addEventListener('keydown', function (e) {
      if (!box.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    });
  }
})();
