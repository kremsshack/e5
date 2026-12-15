// Mode projection (raccourci P) : texte plus grand et gris renforcés pour le vidéoprojecteur.
// Le choix est mémorisé si le stockage du navigateur est disponible.
(function () {
  'use strict';
  var root = document.documentElement;
  function sync() {
    var on = root.classList.contains('projection');
    document.querySelectorAll('[data-action="projection"]').forEach(function (b) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  }
  function toggle() {
    var on = root.classList.toggle('projection');
    try { localStorage.setItem('ky-projection', on ? '1' : '0'); } catch (e) { /* stockage indisponible */ }
    sync();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-action="projection"]');
    if (b) toggle();
  });
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (e.key === 'p' || e.key === 'P') toggle();
  });
  sync();
})();
