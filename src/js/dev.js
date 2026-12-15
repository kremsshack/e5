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
