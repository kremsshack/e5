/* slides.js */
// Diaporama E5 : scène 1920×1080 mise à l'échelle, navigation clavier et boutons, lien profond #n,
// plein écran (F), mode orateur (N) avec chronomètre (orange à 9:00, rouge à 10:00).
(function () {
  'use strict';
  var viewport = document.getElementById('viewport');
  var stage = document.getElementById('deck');
  var slides = Array.prototype.slice.call(stage.querySelectorAll(':scope > .slide'));
  var total = slides.length;
  var current = 0;
  var numEl = document.querySelector('[data-num]');
  var bar = document.querySelector('[data-progress]');
  var speaker = document.querySelector('.speaker');
  var notesBtn = document.querySelector('[data-go="notes"]');
  var target = Number(stage.dataset.target) || 600;

  /* Mise à l'échelle uniforme de la scène (lettrage noir si le ratio diffère) */
  function fit() {
    var w = viewport.clientWidth, h = viewport.clientHeight;
    var s = Math.min(w / 1920, h / 1080);
    var x = (w - 1920 * s) / 2, y = (h - 1080 * s) / 2;
    stage.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')';
    var frame = speaker.querySelector('[data-next]');
    if (!speaker.hidden) frame.style.setProperty('--ns', (frame.clientWidth / 1920).toFixed(4));
  }
  window.addEventListener('resize', fit);

  /* Chronomètre */
  var timerStarted = false, running = false, elapsed = 0, lastTick = 0, slideStart = Date.now();
  var clock = document.querySelector('[data-clock]');
  var timerBox = document.querySelector('.sp-timer');
  var slideTime = document.querySelector('[data-slidetime]');
  var advice = document.querySelector('[data-advice]');
  var cumul = document.querySelector('[data-cumul-out]');
  var toggleBtn = document.querySelector('[data-timer="toggle"]');
  function fmt(sec) { sec = Math.max(0, Math.floor(sec)); return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); }
  function startTimer() { timerStarted = true; running = true; lastTick = Date.now(); toggleBtn.textContent = 'Pause'; }
  function tick() {
    if (running) { var now = Date.now(); elapsed += (now - lastTick) / 1000; lastTick = now; }
    clock.textContent = fmt(elapsed);
    timerBox.classList.toggle('warn', elapsed >= target - 60 && elapsed < target);
    timerBox.classList.toggle('over', elapsed >= target);
    var st = (Date.now() - slideStart) / 1000;
    slideTime.textContent = fmt(st);
    slideTime.parentElement.classList.toggle('warn', st > (Number(slides[current].dataset.dur) || 0));
  }
  setInterval(tick, 250);
  toggleBtn.addEventListener('click', function () {
    if (!timerStarted) { startTimer(); return; }
    running = !running; lastTick = Date.now();
    toggleBtn.textContent = running ? 'Pause' : 'Reprendre';
  });
  document.querySelector('[data-timer="reset"]').addEventListener('click', function () {
    elapsed = 0; timerStarted = false; running = false; slideStart = Date.now(); toggleBtn.textContent = 'Démarrer'; tick();
  });

  /* Mode orateur */
  function renderSpeaker() {
    if (speaker.hidden) return;
    var s = slides[current];
    speaker.querySelector('[data-notes]').innerHTML = s.querySelector('.notes').innerHTML;
    advice.textContent = fmt(Number(s.dataset.dur) || 0);
    cumul.textContent = fmt(Number(s.dataset.cumul) || 0);
    var frame = speaker.querySelector('[data-next]');
    frame.innerHTML = '';
    var next = slides[current + 1];
    if (next) {
      var clone = next.cloneNode(true);
      clone.removeAttribute('id');
      clone.classList.add('active');
      clone.setAttribute('aria-hidden', 'true');
      clone.querySelectorAll('[id]').forEach(function (n) { n.removeAttribute('id'); });
      clone.querySelectorAll('a, button').forEach(function (a) { a.setAttribute('tabindex', '-1'); });
      frame.appendChild(clone);
    } else {
      frame.innerHTML = '<div class="sp-end">Dernière diapositive</div>';
    }
    fit();
  }
  function toggleNotes() {
    speaker.hidden = !speaker.hidden;
    document.body.classList.toggle('speaking', !speaker.hidden);
    notesBtn.setAttribute('aria-pressed', speaker.hidden ? 'false' : 'true');
    renderSpeaker();
    fit();
  }

  /* Navigation */
  function go(n, fromHash) {
    n = Math.max(0, Math.min(total - 1, n));
    slides[current].classList.remove('active');
    slides[current].setAttribute('aria-hidden', 'true');
    current = n;
    slides[current].classList.add('active');
    slides[current].removeAttribute('aria-hidden');
    numEl.textContent = (current + 1) + ' / ' + total;
    bar.style.width = ((current + 1) / total * 100) + '%';
    if (!fromHash) { try { history.replaceState(null, '', '#' + (current + 1)); } catch (e) { location.hash = String(current + 1); } }
    slideStart = Date.now();
    if (!timerStarted && current > 0) startTimer();
    renderSpeaker();
  }
  slides.forEach(function (s) { s.setAttribute('aria-hidden', 'true'); });
  function fromHash() { var n = parseInt(String(location.hash).replace('#', '').replace(/^s/, ''), 10); return isNaN(n) ? 0 : n - 1; }
  window.addEventListener('hashchange', function () { var n = fromHash(); if (n !== current) go(n, true); });

  function toggleFull() {
    try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } catch (e) { /* non disponible */ }
  }
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest && e.target.closest('button, a') && (e.key === ' ' || e.key === 'Enter')) return;
    switch (e.key) {
      case 'ArrowRight': case 'ArrowDown': case 'PageDown': case ' ': e.preventDefault(); go(current + 1); break;
      case 'ArrowLeft': case 'ArrowUp': case 'PageUp': e.preventDefault(); go(current - 1); break;
      case 'Home': e.preventDefault(); go(0); break;
      case 'End': e.preventDefault(); go(total - 1); break;
      case 'f': case 'F': toggleFull(); break;
      case 'n': case 'N': toggleNotes(); break;
      default:
    }
  });
  document.querySelector('[data-go="prev"]').addEventListener('click', function () { go(current - 1); });
  document.querySelector('[data-go="next"]').addEventListener('click', function () { go(current + 1); });
  notesBtn.addEventListener('click', toggleNotes);
  document.querySelector('[data-go="full"]').addEventListener('click', toggleFull);

  var tx = null;
  viewport.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  viewport.addEventListener('touchend', function (e) {
    if (tx === null) return;
    var d = tx - e.changedTouches[0].clientX;
    if (Math.abs(d) > 50) go(current + (d > 0 ? 1 : -1));
    tx = null;
  });

  fit();
  go(fromHash(), true);
})();
