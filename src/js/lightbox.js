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
