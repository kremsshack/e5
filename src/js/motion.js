// Kit de mouvement adapté du template Onda (8B, MIT) : mesure des boîtes en variables CSS,
// classe is-in à l'arrivée, découpage des paragraphes en mots. Pas de lissage de la molette.
// Ne s'active que si le navigateur gère animation-timeline et sans préférence de mouvement réduit ;
// sinon la page reste dans sa mise en page finale, statique.
(function () {
  'use strict';
  var root = document.documentElement;
  var live = window.matchMedia && matchMedia('(prefers-reduced-motion: no-preference)').matches &&
    window.CSS && CSS.supports && CSS.supports('animation-timeline: view()') && CSS.supports('order: sibling-index()');
  if (!live) return;
  root.classList.add('motion');

  var guard = function (name, fn) { try { fn(); } catch (e) { console.error('[motion] ' + name, e); } };
  var box = function (el) {
    var x = 0, y = 0, node = el;
    while (node) { x += node.offsetLeft; y += node.offsetTop; node = node.offsetParent; }
    return { x: x, y: y, w: el.offsetWidth, h: el.offsetHeight };
  };
  var measures = [];
  var queued = false;
  var remeasure = function () {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; measures.forEach(function (fn) { guard('mesure', fn); }); });
  };

  /* Mesure des éléments [data-8b-box="nom" | "nom@section" | "nom@html"] */
  guard('box', function () {
    var boxes = Array.prototype.slice.call(document.querySelectorAll('[data-8b-box]'));
    measures.push(function () {
      var writes = [], bases = new Map();
      boxes.forEach(function (el) {
        var section = el.closest('[data-8b-section]') || root;
        if (!bases.has(section)) bases.set(section, box(section));
        var own = box(el), base = bases.get(section);
        var values = { x: own.x - base.x, y: own.y - base.y, px: own.x, py: own.y, w: own.w, h: own.h, cw: el.clientWidth, ch: el.clientHeight };
        el.getAttribute('data-8b-box').trim().split(/\s+/).forEach(function (token) {
          var parts = token.split('@');
          var target = parts[1] === 'section' ? section : parts[1] === 'html' ? root : el;
          Object.keys(values).forEach(function (k) {
            var v = Math.round(values[k] * 100) / 100;
            writes.push([target, '--' + parts[0] + '-' + k, v + 'px'], [target, '--' + parts[0] + '-' + k + '-n', String(v)]);
          });
        });
      });
      writes.forEach(function (w) { w[0].style.setProperty(w[1], w[2]); });
    });
  });

  /* Arrivée à l'écran : ajoute is-in */
  guard('enter', function () {
    var pending = Array.prototype.slice.call(document.querySelectorAll('[data-8b-motion]')).map(function (el) {
      var at = parseFloat(el.getAttribute('data-8b-enter'));
      return { el: el, y: 0, at: at >= 0 && at <= 100 ? at / 100 : 0.88 };
    });
    var checking = false;
    var check = function () {
      checking = false;
      pending = pending.filter(function (item) {
        var out = item.y >= scrollY + innerHeight * item.at;
        if (!out) item.el.classList.add('is-in');
        return out;
      });
    };
    var queue = function () { if (!checking) { checking = true; requestAnimationFrame(check); } };
    measures.push(function () { pending.forEach(function (item) { item.y = box(item.el).y; }); queue(); });
    addEventListener('scroll', queue, { passive: true });
  });

  /* Découpage en mots pour l'effet « encre » */
  guard('split', function () {
    document.querySelectorAll('[data-8b-split="words"]').forEach(function (el) {
      var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      var texts = [];
      while (walker.nextNode()) texts.push(walker.currentNode);
      var index = 0;
      texts.forEach(function (node) {
        var frag = document.createDocumentFragment();
        node.data.split(/(\s+)/).forEach(function (piece) {
          if (!piece) return;
          if (/^\s+$/.test(piece)) { frag.append(piece); return; }
          var w = document.createElement('span');
          w.className = 'w';
          w.textContent = piece;
          w.style.setProperty('--i', index++);
          frag.append(w);
        });
        node.replaceWith(frag);
      });
      el.querySelectorAll('.w').forEach(function (w) { w.style.setProperty('--n', index); });
    });
  });

  new ResizeObserver(remeasure).observe(document.body);
  if (document.fonts) document.fonts.ready.then(remeasure);
  addEventListener('load', remeasure);
  remeasure();
})();
