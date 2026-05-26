/* =====================================================
   impress-utils.js — shared helpers for every deck
   ===================================================== */

(function () {
  'use strict';

  /* ── Progress bar ── */
  function initProgressBar() {
    const bar     = document.getElementById('progress-bar');
    const counter = document.getElementById('step-counter');
    const steps   = Array.from(document.querySelectorAll('.step'));
    if (!bar || !steps.length) return;

    document.addEventListener('impress:stepenter', function (e) {
      const idx      = steps.indexOf(e.target);
      const progress = steps.length > 1 ? (idx / (steps.length - 1)) * 100 : 100;
      bar.style.width = progress + '%';
      if (counter) counter.textContent = (idx + 1) + ' / ' + steps.length;
    });
  }

  /* ── Animate.css integration ── */
  function initAnimateCss() {
    document.addEventListener('impress:stepenter', function (e) {
      e.target.querySelectorAll('[data-animate]').forEach(function (el) {
        el.classList.add('animate__animated', el.dataset.animate);
      });
    });

    document.addEventListener('impress:stepleave', function (e) {
      e.target.querySelectorAll('[data-animate]').forEach(function (el) {
        el.classList.remove('animate__animated', el.dataset.animate);
      });
    });
  }

  /* ── Keyboard extras ── */
  function initKeyboard() {
    document.addEventListener('keydown', function (e) {
      // ESC → back to hub
      if (e.key === 'Escape') {
        const hub = document.getElementById('back-to-hub');
        if (hub) window.location.href = hub.getAttribute('href');
      }
    });
  }

  /* ── Nav hint fade ── */
  function initNavHint() {
    const hint = document.getElementById('nav-hint');
    if (!hint) return;
    document.addEventListener('impress:stepenter', function () {
      hint.style.opacity = '1';
      clearTimeout(hint._t);
      hint._t = setTimeout(function () { hint.style.opacity = '0'; }, 3000);
    });
    hint.style.transition = 'opacity 1s';
  }

  /* ── Init all ── */
  document.addEventListener('DOMContentLoaded', function () {
    initProgressBar();
    initAnimateCss();
    initKeyboard();
    initNavHint();
  });
})();
