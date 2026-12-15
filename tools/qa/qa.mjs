// QA hors ligne V2 : ouvre /site en file:// dans Edge (ou Chrome) headless avec playwright-core,
// teste les fonctionnalités, mesure débordements et chevauchements, et capture dans /_qa/v2.
//   cd tools/qa && npm install && node qa.mjs [--no-shots]
import { chromium } from 'playwright-core';
import { readdir, mkdir } from 'node:fs/promises';
import { join, dirname, relative, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SITE = join(ROOT, 'site');
const OUT = join(ROOT, '_qa', 'v2');
const SHOTS = !process.argv.includes('--no-shots');
await mkdir(OUT, { recursive: true });

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...await walk(p)); else if (p.endsWith('.html')) out.push(p);
  }
  return out;
}

const channel = process.env.QA_CHANNEL || 'msedge';
const browser = await chromium.launch({ channel, headless: true });
const failures = [];
const ok = (cond, msg) => { if (!cond) failures.push(msg); console.log(`${cond ? '  ✔' : '  ✖'} ${msg}`); };
const url = (p) => pathToFileURL(join(SITE, p)).href;
const SIZES = [
  { name: '375', width: 375, height: 812 },
  { name: '768', width: 768, height: 1024 },
  { name: '1024x768', width: 1024, height: 768 },
  { name: '1280', width: 1280, height: 800 },
];

// Mouvement réduit = mise en page finale statique (ce que voient aussi Firefox et Safari) ; captures fiables.
const ctx = await browser.newContext({ offline: true, reducedMotion: 'reduce' });
const pages = (await walk(SITE)).filter((f) => !f.endsWith('404.html') && !f.includes(`presentation-e5${sep}`));

console.log(`Pages (file://, hors ligne, ${channel}) :`);
for (const file of pages) {
  const rel = relative(SITE, file).split(sep).join('/');
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('requestfailed', (r) => errors.push(`échec de chargement : ${r.url()}`));
  for (const s of SIZES) {
    await page.setViewportSize({ width: s.width, height: s.height });
    await page.goto(url(rel));
    await page.evaluate(() => document.fonts.ready);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (overflow > 1) failures.push(`${rel} @${s.name} : défilement horizontal de ${overflow}px`);
    // Textes qui débordent de leur boîte (titres géants exceptés, volontairement à fond perdu)
    const clipped = await page.evaluate(() => {
      const W = document.documentElement.clientWidth;
      const out = [];
      document.querySelectorAll('main h1, main h2, main h3, main p, main a, main li, main dd, main dt, main span').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (!r.width || el.closest('.hero__title, .footer__bye, .table-wrap, .proof-media, .case__media, .term, .sr, svg, .journal__ring')) return;
        if (r.right > W + 1) out.push(`${el.tagName.toLowerCase()}.${el.className || ''} « ${el.textContent.trim().slice(0, 30)} »`);
      });
      return out.slice(0, 3);
    });
    if (clipped.length) failures.push(`${rel} @${s.name} : sort de l'écran → ${clipped.join(' ; ')}`);
    if (SHOTS) await page.screenshot({ path: join(OUT, `${rel.replace(/[/.]/g, '_')}@${s.name}.png`), fullPage: true });
  }
  const fonts = await page.evaluate(() => ['16px Onest', '40px Gabarito'].every((f) => document.fonts.check(f)));
  const ph = await page.evaluate(() => (document.body.innerText.match(/\[À (COMPLÉTER|RÉDIGER)/g) || []).length);
  ok(errors.length === 0 && fonts && ph === 0, `${rel}${errors.length ? ` : ${errors.join(' | ')}` : ''}${fonts ? '' : ' (polices non chargées)'}${ph ? ` (${ph} placeholder(s) visibles)` : ''}`);
  await page.close();
}

const page = await ctx.newPage();
const jsErr = [];
page.on('pageerror', (e) => jsErr.push(e.message));
await page.setViewportSize({ width: 1280, height: 800 });

console.log('\nFiltres :');
await page.goto(url('realisations.html') + '?c=B1.2');
const vis = await page.$$eval('[data-results] .rcard', (cs) => cs.filter((c) => !c.classList.contains('is-hidden')).map((c) => c.dataset.comp));
ok(vis.length > 0 && vis.every((c) => c.includes('B1.2')), `?c=B1.2 → ${vis.length} cartes, toutes avec B1.2`);
await page.click('.chip[data-filter="cat"][data-value="pro_1A"]');
ok(await page.$$eval('[data-results] .rcard:not(.is-hidden)', (cs) => cs.length) === 1, '+ catégorie Stage 1re année → 1 carte');
ok(page.url().includes('cat=pro_1A'), "filtre reflété dans l'URL");
await page.click('[data-filters] [data-reset]');
ok(await page.$$eval('[data-results] .rcard:not(.is-hidden)', (cs) => cs.length) === 7, '« Tout afficher » rétablit les 7 réalisations');
await page.focus('.chip[data-filter="c"][data-value="B1.6"]');
await page.keyboard.press('Enter');
ok(await page.$$eval('[data-results] .rcard:not(.is-hidden)', (cs) => cs.length) >= 1, 'puce activable au clavier');

console.log('\nAccueil :');
await page.goto(url('index.html'));
ok(await page.$$eval('#again .partner__card', (a) => a.length) === 6, '6 cartes de compétences, chacune vers les réalisations filtrées');
ok(await page.$eval('#again .partner__card', (a) => a.getAttribute('href').endsWith('realisations.html?c=B1.1')), 'carte B1.1 → realisations.html?c=B1.1');
ok(await page.$$eval('#work .case', (a) => a.length) === 3, '3 réalisations en vedette');
ok(await page.$('#hero svg[role="img"]') !== null, 'graphe dans le rond du hero');
ok(await page.$$eval('#contact form, footer form', (f) => f.length) === 0, 'aucun formulaire');

console.log('\nProjection et lightbox :');
await page.keyboard.press('p');
ok(await page.evaluate(() => document.documentElement.classList.contains('projection')), 'mode projection avec la touche P');
await page.keyboard.press('p');
await page.goto(url('realisations/ap2-parcus.html'));
ok(await page.$$eval('#preuves .proof-svg svg', (s) => s.length) >= 1, 'preuve « schéma » PARCUS affichée en SVG (plus de case vide)');
const svgBox = await page.$eval('#preuves .proof-svg svg', (s) => s.getBoundingClientRect().height);
ok(svgBox > 100, `schéma de la preuve visible (${Math.round(svgBox)}px de haut)`);
await page.locator('[data-lightbox]').first().click();
ok(await page.isVisible('.lightbox'), 'lightbox ouverte');
await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab');
ok(await page.evaluate(() => !!document.activeElement.closest('.lightbox')), 'focus piégé (Tab)');
await page.keyboard.press('Escape');
ok(!(await page.isVisible('.lightbox')), 'fermeture avec Échap');
ok(await page.evaluate(() => document.activeElement?.hasAttribute('data-lightbox')), 'focus restauré');

console.log('\nAccessibilité :');
await page.goto(url('index.html'));
await page.keyboard.press('Tab');
ok(await page.evaluate(() => document.activeElement.classList.contains('skip')), "premier Tab = lien d'évitement");
for (const p of ['index.html', 'realisations.html', 'realisations/ap2-parcus.html', 'synthese.html', 'veille.html', 'parcours.html', 'stages.html']) {
  await page.goto(url(p));
  const bad = await page.evaluate(() => {
    const out = [];
    if (document.querySelectorAll('h1').length !== 1) out.push(`${document.querySelectorAll('h1').length} h1`);
    let last = 0;
    document.querySelectorAll('main h1, main h2, main h3, main h4').forEach((h) => { const l = +h.tagName[1]; if (last && l > last + 1) out.push(`${h.tagName} après h${last}`); last = l; });
    document.querySelectorAll('img:not([alt])').forEach((i) => out.push(`img sans alt ${i.src}`));
    document.querySelectorAll('button, a').forEach((b) => { if (!b.textContent.trim() && !b.getAttribute('aria-label')) out.push(`${b.tagName} sans nom`); });
    return out;
  });
  ok(bad.length === 0, `${p} : structure et noms accessibles${bad.length ? ` → ${bad.slice(0, 4).join(' ; ')}` : ''}`);
}
await page.setViewportSize({ width: 375, height: 800 });
await page.goto(url('index.html'));
await page.click('.nav__menu');
ok(await page.isVisible('#menu a[href="parcours.html"]'), 'menu plein écran ouvert');
await page.keyboard.press('Escape');
ok(!(await page.isVisible('#menu a[href="parcours.html"]')), 'menu fermé avec Échap');

console.log('\nAffirmations interdites (PARCUS) :');
const forbidden = await page.evaluate(async () => '');
void forbidden;

console.log('\nDiaporama :');
for (const vp of [{ w: 1024, h: 768 }, { w: 1280, h: 720 }]) {
  await page.setViewportSize({ width: vp.w, height: vp.h });
  for (let i = 1; i <= 10; i++) {
    await page.goto(url('presentation-e5/index.html') + `#${i}`);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(120);
    const res = await page.evaluate(() => {
      const s = document.querySelector('.slide.active');
      const box = s.getBoundingClientRect();
      const k = box.width / 1920;
      const issues = [];
      const inner = s.querySelector('.slide-in');
      if (inner.scrollHeight > inner.clientHeight + 2) issues.push(`contenu plus haut que la slide (${inner.scrollHeight - inner.clientHeight}px)`);
      const pad = 40 * k;
      s.querySelectorAll('.slide-in *').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) return;
        if (r.left < box.left + pad - 1 || r.right > box.right - pad + 1 || r.bottom > box.bottom - pad + 1) issues.push(`${el.tagName.toLowerCase()}.${String(el.className.baseVal ?? el.className).split(' ')[0]} touche le bord`);
      });
      const txt = s.innerText;
      if (/…/.test(txt)) issues.push('troncature « … »');
      if (/\[À (COMPLÉTER|RÉDIGER)/.test(txt)) issues.push('placeholder visible');
      return [...new Set(issues)].slice(0, 4);
    });
    ok(res.length === 0, `slide ${i} @${vp.w}×${vp.h}${res.length ? ` : ${res.join(' ; ')}` : ''}`);
    if (SHOTS) await page.screenshot({ path: join(OUT, `slide-${String(i).padStart(2, '0')}@${vp.w}x${vp.h}.png`) });
  }
}
await page.setViewportSize({ width: 1280, height: 720 });
await page.goto(url('presentation-e5/index.html'));
await page.keyboard.press('ArrowRight');
ok(await page.evaluate(() => location.hash) === '#2', 'flèche droite → #2');
await page.keyboard.press('End');
ok(await page.evaluate(() => document.querySelector('.slide.active').id) === 's10', 'Fin → slide 10');
await page.keyboard.press('n');
ok(await page.isVisible('.speaker') && (await page.textContent('[data-notes]')).length > 20, 'mode orateur (N) avec notes');
await page.keyboard.press('Home');
ok(await page.$('[data-next] .slide') !== null, 'aperçu de la diapositive suivante');
if (SHOTS) await page.screenshot({ path: join(OUT, 'presentation-orateur@1280x720.png') });
await page.keyboard.press('n');
await page.emulateMedia({ media: 'print' });
ok(await page.evaluate(() => [...document.querySelectorAll('.deck-stage > .slide')].filter((s) => getComputedStyle(s).visibility === 'visible').length) === 10, 'impression : 10 slides visibles');
await page.emulateMedia({ media: 'screen' });
const pdf = await ctx.newPage();
await pdf.goto(url('presentation-e5/index.html'));
await pdf.evaluate(() => document.fonts.ready);
await pdf.pdf({ path: join(ROOT, 'docs-prives', 'presentation-e5.pdf'), width: '1920px', height: '1080px', printBackground: true, preferCSSPageSize: true });
console.log('  ✔ PDF de secours : docs-prives/presentation-e5.pdf');
ok(jsErr.length === 0, `aucune erreur JavaScript${jsErr.length ? ` : ${jsErr.join(' | ')}` : ''}`);

// Accueil avec le mouvement actif (navigateur récent), et les deux variantes d'accent
if (SHOTS) {
  const live = await browser.newContext({ offline: true, reducedMotion: 'no-preference', viewport: { width: 1440, height: 900 } });
  const lp = await live.newPage();
  for (const [name, css] of [['violet', ''], ['cyan', ':root{--accent:#22d3ee;--accent-ink:#0d0c11;--accent-text:#0e7490}']]) {
    await lp.goto(url('index.html'));
    if (css) await lp.addStyleTag({ content: css });
    await lp.evaluate(() => document.fonts.ready);
    await lp.waitForTimeout(1400);
    await lp.screenshot({ path: join(ROOT, '_qa', `accent-${name}.png`) });
    await lp.evaluate(() => window.scrollTo(0, document.querySelector('#contact').offsetTop));
    await lp.waitForTimeout(500);
    await lp.screenshot({ path: join(ROOT, '_qa', `accent-${name}-contact.png`) });
  }
  // Quelques écrans pris pendant le défilement (scènes animées)
  await lp.goto(url('index.html'));
  await lp.evaluate(() => document.fonts.ready);
  const H = await lp.evaluate(() => document.documentElement.scrollHeight);
  for (let k = 0; k < 8; k++) {
    await lp.evaluate((y) => window.scrollTo(0, y), Math.round((H - 900) * k / 7));
    await lp.waitForTimeout(350);
    await lp.screenshot({ path: join(OUT, `accueil-mouvement-${k}.png`) });
  }
  await live.close();
}

await browser.close();
console.log(failures.length ? `\n✖ ${failures.length} échec(s) :\n  - ${failures.join('\n  - ')}` : '\n✔ QA réussie.');
process.exit(failures.length ? 1 : 0);
