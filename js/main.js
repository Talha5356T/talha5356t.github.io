/* ==========================================================================
   Talha Sohail Portfolio: site script (no dependencies)
   Header state, mobile nav, scroll reveal, lightbox, contact form.
   ========================================================================== */
(function () {
  'use strict';

  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');

  /* ---------- Header background on scroll ---------- */
  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 24);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Mobile navigation ---------- */
  function setNav(open) {
    if (!header || !toggle) return;
    header.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setNav(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setNav(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && header.classList.contains('is-open')) { setNav(false); toggle.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (header.classList.contains('is-open') && !header.contains(e.target)) setNav(false);
    });
    window.matchMedia('(min-width: 992px)').addEventListener('change', function (mq) { if (mq.matches) setNav(false); });
  }

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll('[data-reveal]');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('in-view'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('in-view'); io.unobserve(entry.target); }
      });
    }, { threshold: 0.01, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Lightbox (native <dialog>) ---------- */
  var openers = document.querySelectorAll('[data-lightbox]');
  if (openers.length && typeof HTMLDialogElement === 'function') {
    var dlg = document.createElement('dialog');
    dlg.className = 'lightbox';
    dlg.setAttribute('aria-label', 'Image preview');
    dlg.innerHTML = '<button class="lightbox-close" type="button" aria-label="Close preview"><i class="bi bi-x-lg" aria-hidden="true"></i></button>' +
      '<img alt=""><p class="lightbox-caption"></p>';
    document.body.appendChild(dlg);
    var img = dlg.querySelector('img');
    var cap = dlg.querySelector('.lightbox-caption');
    dlg.querySelector('.lightbox-close').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    openers.forEach(function (btn) {
      btn.addEventListener('click', function () {
        img.src = btn.getAttribute('data-lightbox');
        img.alt = btn.getAttribute('data-caption') || '';
        cap.textContent = btn.getAttribute('data-caption') || '';
        dlg.showModal();
      });
    });
  }

  /* ---------- Footer year ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Contact form ---------- */
  var form = document.getElementById('contactForm');
  if (!form) return;
  var status = document.getElementById('formStatus');
  var submit = form.querySelector('button[type="submit"]');

  function show(msg, type) {
    status.textContent = msg;
    status.className = 'form-status' + (type ? ' is-' + type : '');
  }

  var params = new URLSearchParams(window.location.search);

  // Pre-select a service when arriving from a "Discuss a project" link (?service=SEO)
  var pre = params.get('service');
  if (pre) {
    form.querySelectorAll('input[name="service[]"]').forEach(function (cb) { if (cb.value === pre) cb.checked = true; });
  }

  // Result of a no-JS submit (send.php redirects back here)
  if (params.get('sent') === '1') show('Thanks! Your message has been sent. I usually reply within 24 hours.', 'success');
  else if (params.get('error')) show(params.get('error'), 'error');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }

    var captcha = form.querySelector('[name="h-captcha-response"]');
    if (!captcha || !captcha.value) { show('Please complete the hCaptcha check.', 'error'); return; }

    show('Sending your message…');
    submit.disabled = true;

    fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      .then(function (res) {
        return res.json().catch(function () { return { success: false }; }).then(function (data) {
          if (!res.ok || !data.success) throw new Error(data.message || 'Something went wrong. Please email or WhatsApp me instead.');
          return data;
        });
      })
      .then(function (data) {
        show(data.message, 'success');
        form.reset();
        if (typeof gtag === 'function') gtag('event', 'generate_lead', { method: 'contact_form' });
      })
      .catch(function (err) {
        show(err.message || 'Network error. Please email or WhatsApp me instead.', 'error');
      })
      .finally(function () {
        submit.disabled = false;
        if (window.hcaptcha) window.hcaptcha.reset();
      });
  });
})();
