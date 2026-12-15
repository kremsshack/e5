/* theme.js */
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

/* nav.js */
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
    '<div class="lb-nav"><button type="button" class="lb-btn" data-lb="prev" aria-label="Image précédente">' + ICON('<path d="M15 6l-6 6 6 6"/>') + '</button>' +
    '<button type="button" class="lb-btn" data-lb="next" aria-label="Image suivante">' + ICON('<path d="M9 6l6 6-6 6"/>') + '</button>' +
    '<button type="button" class="lb-btn" data-lb="close" aria-label="Fermer">' + ICON('<path d="M6 6l12 12M18 6L6 18"/>') + '</button></div></div>' +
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
