/* Rechtsanwälte Wulf & Collegen – Startseite */
(function () {
  'use strict';

  /* ---------- Schriftgröße A / A+ / A++ ---------- */
  var root = document.documentElement;
  var sizeButtons = document.querySelectorAll('.textsize button');

  function setSize(size) {
    if (size === 'normal') delete root.dataset.textsize;
    else root.dataset.textsize = size;
    sizeButtons.forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.size === size));
    });
    try { localStorage.setItem('wc-textsize', size === 'normal' ? '' : size); } catch (e) {}
  }
  setSize(root.dataset.textsize || 'normal');
  sizeButtons.forEach(function (b) {
    b.addEventListener('click', function () { setSize(b.dataset.size); });
  });

  /* ---------- Mobiles Menü ---------- */
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('hauptmenue');

  function closeMenu() {
    toggle.setAttribute('aria-expanded', 'false');
    nav.classList.remove('is-open');
  }
  toggle.addEventListener('click', function () {
    var open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!open));
    nav.classList.toggle('is-open', !open);
  });

  /* ---------- Untermenüs (per Klick – zuverlässiger als Hover) ---------- */
  var subItems = document.querySelectorAll('.has-sub');

  function closeAllSubs(except) {
    subItems.forEach(function (item) {
      if (item === except) return;
      item.classList.remove('is-open');
      item.querySelector('.nav__link').setAttribute('aria-expanded', 'false');
    });
  }

  subItems.forEach(function (item) {
    var btn = item.querySelector('.nav__link');
    btn.addEventListener('click', function () {
      var open = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
      closeAllSubs(item);
    });
  });

  document.addEventListener('click', function (e) {
    if (!e.target.closest('.has-sub')) closeAllSubs();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeAllSubs(); closeMenu(); }
  });

  // Menü nach Klick auf Sprungmarke schließen
  nav.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', closeMenu);
  });

  /* ---------- Kontakt-Funnel (5 Schritte) ---------- */
  var funnel = document.querySelector('[data-funnel]');
  if (funnel) {
    var fForm = funnel.querySelector('form');
    var panels = funnel.querySelectorAll('.funnel__panel');
    var stepDots = funnel.querySelectorAll('.funnel__steps li');
    var bar = funnel.querySelector('.funnel__bar span');
    var stepNow = funnel.querySelector('[data-step-now]');
    var btnBack = funnel.querySelector('[data-back]');
    var btnNext = funnel.querySelector('[data-next]');
    var btnSubmit = funnel.querySelector('[data-submit]');
    var urgentBox = funnel.querySelector('[data-urgent-box]');
    var summary = funnel.querySelector('[data-summary]');
    var total = panels.length;
    var current = 1;
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function radioValue(name) {
      var r = fForm.querySelector('input[name="' + name + '"]:checked');
      return r ? r.value : '';
    }
    function emailOk(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); }

    var validators = {
      1: function () { return !!radioValue('thema'); },
      2: function () { return !!radioValue('frist'); },
      3: function () { return !!radioValue('beratung'); },
      4: function () {
        var t = fForm.querySelector('#f-msg');
        var ok = t.value.trim().length >= 5;
        t.setAttribute('aria-invalid', String(!ok));
        return ok;
      },
      5: function () {
        var n = fForm.querySelector('#f-name'), m = fForm.querySelector('#f-mail'), d = fForm.querySelector('#f-dsgvo');
        var okN = n.value.trim().length > 1, okM = emailOk(m.value), okD = d.checked;
        n.setAttribute('aria-invalid', String(!okN));
        m.setAttribute('aria-invalid', String(!okM));
        d.setAttribute('aria-invalid', String(!okD));
        return okN && okM && okD;
      }
    };

    function panel(n) { return funnel.querySelector('.funnel__panel[data-step="' + n + '"]'); }

    function showError(n, show) {
      var err = panel(n).querySelector('.funnel__error');
      if (err) err.hidden = !show;
    }

    function escapeHtml(s) {
      return s.replace(/[&<>"']/g, function (ch) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
      });
    }

    function renderSummary() {
      var rows = [['Thema', radioValue('thema'), 1], ['Frist', radioValue('frist'), 2], ['Beratung', radioValue('beratung'), 3]];
      summary.innerHTML = '<h4>Ihre Angaben im Überblick</h4><dl>' + rows.map(function (r) {
        return '<dt>' + r[0] + '</dt><dd>' + escapeHtml(r[1]) + '</dd><dd><button type="button" data-goto="' + r[2] + '">ändern</button></dd>';
      }).join('') + '</dl>';
    }

    function go(n, focus) {
      current = n;
      panels.forEach(function (p) {
        var active = Number(p.dataset.step) === n;
        p.hidden = !active;
        p.classList.toggle('is-active', active);
      });
      stepDots.forEach(function (li, i) {
        li.classList.toggle('is-active', i + 1 === n);
        li.classList.toggle('is-done', i + 1 < n);
      });
      bar.style.width = (n / total * 100) + '%';
      stepNow.textContent = n;
      btnBack.hidden = n === 1;
      btnNext.hidden = n === total;
      btnSubmit.hidden = n !== total;
      if (n === total) renderSummary();

      if (focus !== false) {
        var legend = panel(n).querySelector('.funnel__q');
        legend.setAttribute('tabindex', '-1');
        legend.focus({ preventScroll: true });
        var top = funnel.getBoundingClientRect().top;
        if (top < 0 || top > window.innerHeight * 0.5) {
          funnel.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        }
      }
    }

    function next() {
      if (!validators[current]()) { showError(current, true); return; }
      showError(current, false);
      if (current < total) go(current + 1);
    }

    btnNext.addEventListener('click', next);
    btnBack.addEventListener('click', function () { if (current > 1) go(current - 1); });

    // "ändern"-Links in der Zusammenfassung
    summary.addEventListener('click', function (e) {
      var b = e.target.closest('[data-goto]');
      if (b) go(Number(b.dataset.goto));
    });

    // Auswahl: Fehlermeldung ausblenden; bei eindeutigen Antworten automatisch weiter
    fForm.addEventListener('change', function (e) {
      var t = e.target;
      if (t.type !== 'radio') return;
      showError(current, false);
      if (t.name === 'frist') {
        var urgent = t.hasAttribute('data-urgent');
        urgentBox.hidden = !urgent;
        if (urgent) return; // Hinweis lesen lassen, nicht automatisch weiter
      }
      setTimeout(function () { if (validators[current]()) next(); }, 450);
    });

    // Eingabetaste in Textfeldern löst nicht vorzeitig das Absenden aus
    fForm.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target.tagName === 'INPUT' && current < total) { e.preventDefault(); next(); }
    });

    fForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validators[total]()) { showError(total, true); return; }
      showError(total, false);

      /* TODO (Integration): Daten an das WordPress-Kontaktformular / den Mail-Endpunkt senden, z. B.
         fetch(fForm.action, { method: 'POST', body: new FormData(fForm) }).then(...)  */

      fForm.hidden = true;
      funnel.querySelector('.funnel__progress').hidden = true;
      funnel.querySelector('.funnel__count').hidden = true;
      var done = funnel.querySelector('[data-done]');
      done.hidden = false;
      done.focus();
    });

    go(1, false);
  }

  /* ---------- Siegel: Google-Hinweis & Auszeichnung umdrehen ---------- */
  var gInfo = document.querySelector('.gcard__info');
  if (gInfo) {
    gInfo.addEventListener('click', function (e) {
      e.stopPropagation();
      gInfo.setAttribute('aria-expanded', String(gInfo.getAttribute('aria-expanded') !== 'true'));
    });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('.gcard')) gInfo.setAttribute('aria-expanded', 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') gInfo.setAttribute('aria-expanded', 'false');
    });
  }

  document.querySelectorAll('.award').forEach(function (btn) {
    btn.addEventListener('click', function () {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('aria-pressed') !== 'true'));
    });
  });

  /* ---------- Jahr im Footer ---------- */
  var y = document.querySelector('[data-year]');
  if (y) y.textContent = new Date().getFullYear();
})();
