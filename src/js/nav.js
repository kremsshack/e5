// Menu plein écran (popover, avec repli), sommaire actif, lignes de matrice cliquables, infobulles recalées.
(function () {
  'use strict';

  /* Menu plein écran sur mobile : popover natif, repli par l'attribut hidden */
  var menu = document.getElementById('menu');
  if (menu && !('popover' in HTMLElement.prototype)) {
    menu.removeAttribute('popover');
    menu.hidden = true;
    document.querySelectorAll('[popovertarget="menu"]').forEach(function (b) {
      b.addEventListener('click', function () {
        var open = menu.hidden;
        menu.hidden = !open;
        if (open) { var c = menu.querySelector('.menu__close'); if (c) c.focus(); }
      });
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) menu.hidden = true; });
  }
  if (menu) {
    menu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { try { menu.hidePopover(); } catch (e) { menu.hidden = true; } });
    });
  }

  /* Sommaire : section active */
  var tocLinks = document.querySelectorAll('.toc a');
  if (tocLinks.length && 'IntersectionObserver' in window) {
    var map = {};
    tocLinks.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        tocLinks.forEach(function (a) { a.classList.remove('active'); });
        var a = map[en.target.id];
        if (a) a.classList.add('active');
      });
    }, { rootMargin: '-20% 0px -70% 0px' });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }

  /* Infobulles des badges : jamais hors de l'écran */
  var placeTip = function (e) {
    var tip = e.currentTarget.querySelector('.badge-tip');
    if (!tip) return;
    tip.classList.remove('tip-left', 'tip-right');
    var r = tip.getBoundingClientRect();
    if (r.left < 8) tip.classList.add('tip-left');
    else if (r.right > document.documentElement.clientWidth - 8) tip.classList.add('tip-right');
  };
  document.querySelectorAll('.badge').forEach(function (b) {
    b.addEventListener('mouseenter', placeTip);
    b.addEventListener('focus', placeTip);
  });

  /* Matrice : toute la ligne est cliquable (le lien reste l'accès clavier) */
  document.querySelectorAll('.mx-row').forEach(function (tr) {
    var link = tr.querySelector('.mx-real a');
    if (!link) return;
    tr.addEventListener('click', function (e) {
      if (e.target.closest('a')) return;
      if (window.getSelection && String(window.getSelection())) return;
      window.location.href = link.href;
    });
  });
})();
