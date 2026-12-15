/* motion.js */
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

/* theme.js */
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

/* nav.js */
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

/* filters.js */
// Filtres des réalisations (synchronisés dans l'URL : ?c=B1.2&cat=formation&p=2026) et filtres de la veille.
(function () {
  'use strict';

  var box = document.querySelector('[data-filters]');
  if (box) {
    var cards = Array.prototype.slice.call(document.querySelectorAll('[data-results] .rcard'));
    var count = box.querySelector('[data-count]');
    var empty = document.querySelector('[data-empty]');
    var resets = document.querySelectorAll('[data-reset]');
    var state = { c: null, cat: null, p: null };

    var readUrl = function () {
      var q = new URLSearchParams(window.location.search);
      ['c', 'cat', 'p'].forEach(function (k) { state[k] = q.get(k); });
    };
    var writeUrl = function () {
      var q = new URLSearchParams();
      ['c', 'cat', 'p'].forEach(function (k) { if (state[k]) q.set(k, state[k]); });
      var s = q.toString();
      var url = window.location.pathname + (s ? '?' + s : '');
      try { history.replaceState(null, '', url); } catch (e) { /* file:// sur certains navigateurs */ }
    };
    var apply = function () {
      var n = 0;
      cards.forEach(function (card) {
        var ok = (!state.c || (' ' + card.dataset.comp + ' ').indexOf(' ' + state.c + ' ') > -1)
          && (!state.cat || card.dataset.cat === state.cat)
          && (!state.p || (' ' + card.dataset.years + ' ').indexOf(' ' + state.p + ' ') > -1);
        card.classList.toggle('is-hidden', !ok);
        if (ok) n++;
      });
      box.querySelectorAll('.chip').forEach(function (chip) {
        chip.setAttribute('aria-pressed', state[chip.dataset.filter] === chip.dataset.value ? 'true' : 'false');
      });
      var active = state.c || state.cat || state.p;
      count.textContent = n + (n > 1 ? ' réalisations' : ' réalisation') + (active ? ' sur ' + cards.length : '');
      if (state.c) {
        var chip = box.querySelector('.chip[data-filter="c"][data-value="' + state.c + '"]');
        if (chip) count.textContent += ' pour ' + state.c + ' (' + chip.title + ')';
      }
      empty.hidden = n !== 0;
      resets.forEach(function (r) { r.hidden = !active; });
    };

    box.hidden = false;
    box.addEventListener('click', function (e) {
      var chip = e.target.closest('.chip');
      if (!chip) return;
      var k = chip.dataset.filter;
      state[k] = state[k] === chip.dataset.value ? null : chip.dataset.value;
      writeUrl();
      apply();
    });
    resets.forEach(function (r) {
      r.addEventListener('click', function () { state = { c: null, cat: null, p: null }; writeUrl(); apply(); });
    });
    readUrl();
    apply();
  }

  /* Veille : filtre par catégorie */
  var vf = document.querySelector('[data-vfilters]');
  if (vf) {
    var arts = document.querySelectorAll('[data-varticles] .article');
    vf.hidden = false;
    vf.addEventListener('click', function (e) {
      var chip = e.target.closest('.chip');
      if (!chip) return;
      var cat = chip.dataset.vcat;
      vf.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'); });
      arts.forEach(function (a) { a.classList.toggle('is-hidden', !!cat && a.dataset.cat !== cat); });
    });
  }
})();

/* lightbox.js */
// Lightbox accessible : Échap pour fermer, flèches pour naviguer, focus piégé puis restauré.
(function () {
  'use strict';
  var triggers = Array.prototype.slice.call(document.querySelectorAll('[data-lightbox]'));
  if (!triggers.length) return;

  var ICON = function (d) { return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var box = document.createElement('div');
  box.className = 'lightbox';
  box.hidden = true;
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-labelledby', 'lb-caption');
  box.innerHTML =
    '<div class="lb-bar"><span class="lb-count" data-lb-count></span>' +
    '<div class="lb-nav"><button type="button" class="m-icon" data-lb="prev" aria-label="Image précédente">' + ICON('<path d="M15 6l-6 6 6 6"/>') + '</button>' +
    '<button type="button" class="m-icon" data-lb="next" aria-label="Image suivante">' + ICON('<path d="M9 6l6 6-6 6"/>') + '</button>' +
    '<button type="button" class="m-icon" data-lb="close" aria-label="Fermer">' + ICON('<path d="M6 6l12 12M18 6L6 18"/>') + '</button></div></div>' +
    '<div class="lb-stage" data-lb-stage></div><p class="lb-caption" id="lb-caption" data-lb-caption></p>';
  document.body.appendChild(box);

  var stage = box.querySelector('[data-lb-stage]');
  var caption = box.querySelector('[data-lb-caption]');
  var counter = box.querySelector('[data-lb-count]');
  var group = [];
  var index = 0;
  var opener = null;

  function show(i) {
    index = (i + group.length) % group.length;
    var t = group[index];
    stage.innerHTML = '';
    var img = t.querySelector('img');
    var svg = t.querySelector('svg.diagram');
    if (img) {
      var big = document.createElement('img');
      big.src = img.currentSrc || img.src;
      big.alt = img.alt;
      stage.appendChild(big);
    } else if (svg) {
      var clone = svg.cloneNode(true);
      clone.removeAttribute('width');
      clone.removeAttribute('height');
      stage.appendChild(clone);
    }
    caption.textContent = t.dataset.caption || '';
    counter.textContent = group.length > 1 ? (index + 1) + ' / ' + group.length : '';
    box.querySelector('[data-lb="prev"]').hidden = group.length < 2;
    box.querySelector('[data-lb="next"]').hidden = group.length < 2;
  }
  function open(trigger) {
    opener = trigger;
    group = triggers.filter(function (t) { return t.dataset.lightbox === trigger.dataset.lightbox; });
    box.hidden = false;
    document.body.style.overflow = 'hidden';
    show(group.indexOf(trigger));
    box.querySelector('[data-lb="close"]').focus();
  }
  function close() {
    box.hidden = true;
    stage.innerHTML = '';
    document.body.style.overflow = '';
    if (opener) opener.focus();
  }

  triggers.forEach(function (t) { t.addEventListener('click', function () { open(t); }); });
  box.addEventListener('click', function (e) {
    var b = e.target.closest('[data-lb]');
    if (b) {
      if (b.dataset.lb === 'close') close();
      if (b.dataset.lb === 'prev') show(index - 1);
      if (b.dataset.lb === 'next') show(index + 1);
    } else if (e.target === box || e.target === stage) {
      close();
    }
  });
  document.addEventListener('keydown', function (e) {
    if (box.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); show(index - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); show(index + 1); }
    else if (e.key === 'Tab') {
      var f = Array.prototype.filter.call(box.querySelectorAll('button'), function (b) { return !b.hidden; });
      var first = f[0];
      var last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      else if (!box.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    }
  });
})();

/* dev.js */
// Mode développement (node build.mjs --dev) : compte et liste les éléments à confirmer de la page.
(function () {
  'use strict';
  if (!document.documentElement.classList.contains('dev')) return;
  var panel = document.querySelector('.devpanel');
  if (!panel) return;
  var items = Array.prototype.slice.call(document.querySelectorAll('main mark.tbc, main .ph'))
    .filter(function (el) { return !el.parentElement.closest('mark.tbc, .ph'); });
  panel.querySelector('[data-dev-count]').textContent = items.length;
  var list = panel.querySelector('[data-dev-list]');
  items.forEach(function (el, i) {
    if (!el.id) el.id = 'dev-' + (i + 1);
    var li = document.createElement('li');
    var a = document.createElement('a');
    a.href = '#' + el.id;
    var label = (el.getAttribute('title') || el.textContent || '').replace(/\s+/g, ' ').trim();
    a.textContent = label.length > 90 ? label.slice(0, 90) + '…' : label;
    a.addEventListener('click', function () {
      el.classList.remove('dev-target');
      void el.offsetWidth;
      el.classList.add('dev-target');
    });
    li.appendChild(a);
    list.appendChild(li);
  });
  var btn = panel.querySelector('.devpanel-toggle');
  var body = panel.querySelector('.devpanel-body');
  btn.addEventListener('click', function () {
    body.hidden = !body.hidden;
    btn.setAttribute('aria-expanded', body.hidden ? 'false' : 'true');
  });
})();
