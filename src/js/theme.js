// Thème clair/sombre et mode projection (raccourci P). Le choix est mémorisé si le stockage est disponible.
(function () {
  'use strict';
  var root = document.documentElement;
  function store(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* stockage indisponible : sans effet */ } }

  var SUN = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
  var MOON = '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>';

  function syncButtons() {
    var dark = root.dataset.theme !== 'light';
    document.querySelectorAll('[data-action="theme"]').forEach(function (b) {
      var svg = b.querySelector('svg');
      if (svg) svg.innerHTML = dark ? SUN : MOON;
      b.title = dark ? 'Passer au thème clair' : 'Passer au thème sombre';
      var sr = b.querySelector('.sr');
      if (sr) sr.textContent = b.title;
    });
    var proj = root.classList.contains('projection');
    document.querySelectorAll('[data-action="projection"]').forEach(function (b) {
      b.setAttribute('aria-pressed', proj ? 'true' : 'false');
    });
  }

  function toggleTheme() {
    var next = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.dataset.theme = next;
    store('ky-theme', next);
    syncButtons();
  }
  function toggleProjection() {
    var on = root.classList.toggle('projection');
    store('ky-projection', on ? '1' : '0');
    syncButtons();
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-action]');
    if (!b) return;
    if (b.dataset.action === 'theme') toggleTheme();
    if (b.dataset.action === 'projection') toggleProjection();
  });
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (e.key === 'p' || e.key === 'P') toggleProjection();
  });
  syncButtons();
})();
