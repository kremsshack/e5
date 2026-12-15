// Menu mobile, table des matières active, topologie interactive, lignes de matrice cliquables, apparition discrète.
(function () {
  'use strict';

  /* Menu mobile */
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('mainnav');
  if (toggle && nav) {
    var close = function (focusBack) {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      if (focusBack) toggle.focus();
    };
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) { var first = nav.querySelector('a'); if (first) first.focus(); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) close(true);
    });
    document.addEventListener('click', function (e) {
      if (nav.classList.contains('open') && !nav.contains(e.target) && !toggle.contains(e.target)) close(false);
    });
  }

  /* Table des matières : section active */
  var tocLinks = document.querySelectorAll('.toc a');
  if (tocLinks.length && 'IntersectionObserver' in window) {
    var map = {};
    tocLinks.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          tocLinks.forEach(function (a) { a.classList.remove('active'); });
          var a = map[en.target.id];
          if (a) a.classList.add('active');
        }
      });
    }, { rootMargin: '-20% 0px -70% 0px' });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }

  /* Topologie : survol d'une compétence ou d'une réalisation */
  var topo = document.querySelector('.topo');
  if (topo) {
    var edges = topo.querySelectorAll('.te');
    var clear = function () {
      topo.classList.remove('has-focus');
      topo.querySelectorAll('.on').forEach(function (n) { n.classList.remove('on'); });
    };
    var light = function (attr, value) {
      clear();
      topo.classList.add('has-focus');
      edges.forEach(function (e) {
        if (e.getAttribute(attr) === value) {
          e.classList.add('on');
          var r = topo.querySelector('.tr[data-r="' + e.getAttribute('data-r') + '"]');
          var c = topo.querySelector('.tc[data-c="' + e.getAttribute('data-c') + '"]');
          if (r) r.classList.add('on');
          if (c) c.classList.add('on');
        }
      });
    };
    topo.querySelectorAll('.tc').forEach(function (n) {
      n.addEventListener('mouseenter', function () { light('data-c', n.getAttribute('data-c')); });
    });
    topo.querySelectorAll('.tr').forEach(function (n) {
      n.addEventListener('mouseenter', function () { light('data-r', n.getAttribute('data-r')); });
    });
    topo.addEventListener('mouseleave', clear);
    // Même retour visuel quand on parcourt la grille des compétences au clavier
    document.querySelectorAll('.ccard a').forEach(function (a) {
      var code = (a.querySelector('.ccard-code') || {}).textContent;
      a.addEventListener('focus', function () { light('data-c', code); });
      a.addEventListener('blur', clear);
      a.addEventListener('mouseenter', function () { light('data-c', code); });
      a.addEventListener('mouseleave', clear);
    });
  }

  /* Infobulles des badges : recalées pour ne jamais sortir de l'écran */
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

  /* Apparition discrète au défilement */
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var targets = document.querySelectorAll('main .block, main .dsec, main .stage');
    var vh = window.innerHeight;
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); rio.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    targets.forEach(function (t) {
      if (t.getBoundingClientRect().top > vh && !location.hash) { t.classList.add('reveal'); rio.observe(t); }
    });
  }
})();
