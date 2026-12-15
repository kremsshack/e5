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
