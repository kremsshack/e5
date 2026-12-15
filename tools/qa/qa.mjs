// QA hors ligne : ouvre /site en file:// dans Edge/Chrome headless (playwright-core),
// teste les fonctionnalités et prend des captures dans /_qa.
//   cd tools/qa && npm install && node qa.mjs
import { chromium } from 'playwright-core';
import { readdir, mkdir } from 'node:fs/promises';
import { join, dirname, relative, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SITE = join(ROOT, 'site');
const OUT = join(ROOT, '_qa');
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
const ctx = await browser.newContext({ offline: true, reducedMotion: 'reduce' });
const failures = [];
const ok = (cond, msg) => { if (!cond) failures.push(msg); console.log(`${cond ? '  ✔' : '  ✖'} ${msg}`); };

const pages = (await walk(SITE)).filter((f) => !f.endsWith('404.html'));
const sizes = [
  { name: '375', width: 375, height: 812 },
  { name: '1024x768', width: 1024, height: 768 },
  { name: '1280', width: 1280, height: 800 },
];

console.log(`Pages (file://, hors ligne, ${channel}) :`);
for (const file of pages) {
  const rel = relative(SITE, file).split(sep).join('/');
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('requestfailed', (r) => errors.push(`échec de chargement : ${r.url()}`));
  for (const s of sizes) {
    await page.setViewportSize({ width: s.width, height: s.height });
    await page.goto(pathToFileURL(file).href);
    await page.waitForLoadState('load');
    await page.evaluate(() => document.fonts.ready);
    if (!rel.startsWith('presentation')) {
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (overflow > 1) failures.push(`${rel} @${s.name} : défilement horizontal de ${overflow}px`);
    }
    if (SHOTS) {
      const name = `${rel.replace(/[/.]/g, '_')}@${s.name}.png`;
      await page.screenshot({ path: join(OUT, name), fullPage: !rel.startsWith('presentation') });
    }
  }
  const fontsOk = await page.evaluate(() => document.fonts.check('16px Inter'));
  ok(errors.length === 0 && fontsOk, `${rel}${errors.length ? ` : ${errors.join(' | ')}` : ''}${fontsOk ? '' : ' (police Inter non chargée)'}`);
  await page.close();
}

const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message));
await page.setViewportSize({ width: 1280, height: 800 });
const url = (p) => pathToFileURL(join(SITE, p)).href;

console.log('\nFiltres :');
await page.goto(url('realisations.html') + '?c=B1.2');
const visible = await page.$$eval('[data-results] .rcard', (cs) => cs.filter((c) => !c.classList.contains('is-hidden')).map((c) => c.dataset.comp));
ok(visible.length > 0 && visible.every((c) => c.includes('B1.2')), `?c=B1.2 → ${visible.length} cartes, toutes avec B1.2`);
await page.click('.chip[data-filter="cat"][data-value="pro_1A"]');
const v2 = await page.$$eval('[data-results] .rcard:not(.is-hidden)', (cs) => cs.length);
ok(v2 === 1, `+ catégorie Stage 1re année → ${v2} carte`);
ok(page.url().includes('cat=pro_1A'), 'filtre reflété dans l\'URL');
await page.keyboard.press('Tab');
await page.click('[data-filters] [data-reset]');
ok(await page.$$eval('[data-results] .rcard:not(.is-hidden)', (cs) => cs.length) === 7, '« Tout afficher » rétablit les 7 réalisations');
// Clavier : focus sur une puce puis Entrée
await page.focus('.chip[data-filter="c"][data-value="B1.6"]');
await page.keyboard.press('Enter');
ok(await page.$$eval('[data-results] .rcard:not(.is-hidden)', (cs) => cs.length) >= 1, 'puce activable au clavier (Entrée)');

console.log('\nThème et projection :');
await page.goto(url('index.html'));
const t1 = await page.evaluate(() => document.documentElement.dataset.theme);
await page.click('[data-action="theme"]');
const t2 = await page.evaluate(() => document.documentElement.dataset.theme);
ok(t1 !== t2, `bascule de thème ${t1} → ${t2}`);
await page.reload();
ok(await page.evaluate(() => document.documentElement.dataset.theme) === t2, 'thème mémorisé après rechargement');
await page.click('[data-action="theme"]');
await page.keyboard.press('p');
ok(await page.evaluate(() => document.documentElement.classList.contains('projection')), 'mode projection avec la touche P');
await page.keyboard.press('p');

console.log('\nLightbox :');
await page.goto(url('realisations/ap2-parcus.html'));
const trig = page.locator('[data-lightbox]').first();
await trig.click();
ok(await page.isVisible('.lightbox'), 'ouverture');
ok(await page.evaluate(() => document.activeElement?.dataset?.lb === 'close'), 'focus placé dans la lightbox');
await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab');
ok(await page.evaluate(() => !!document.activeElement.closest('.lightbox')), 'focus piégé (Tab)');
await page.keyboard.press('Escape');
ok(!(await page.isVisible('.lightbox')), 'fermeture avec Échap');
ok(await page.evaluate(() => document.activeElement?.hasAttribute('data-lightbox')), 'focus restauré sur le déclencheur');

console.log('\nNavigation et accessibilité :');
await page.goto(url('index.html'));
await page.keyboard.press('Tab');
ok(await page.evaluate(() => document.activeElement.classList.contains('skip')), 'premier Tab = lien d\'évitement');
const h1s = await page.$$eval('h1', (h) => h.length);
ok(h1s === 1, `un seul h1 sur l'accueil (${h1s})`);
for (const p of ['index.html', 'realisations.html', 'realisations/ap3-ifide.html', 'synthese.html', 'veille.html', 'parcours.html', 'stages.html']) {
  await page.goto(url(p));
  const bad = await page.evaluate(() => {
    const out = [];
    let last = 0;
    document.querySelectorAll('main h1, main h2, main h3, main h4').forEach((h) => { const l = +h.tagName[1]; if (last && l > last + 1) out.push(`${h.tagName} après h${last} : ${h.textContent.trim().slice(0, 40)}`); last = l; });
    document.querySelectorAll('img:not([alt])').forEach((i) => out.push(`img sans alt ${i.src}`));
    document.querySelectorAll('button').forEach((b) => { if (!b.textContent.trim() && !b.getAttribute('aria-label')) out.push('bouton sans nom'); });
    return out;
  });
  ok(bad.length === 0, `${p} : titres et noms accessibles${bad.length ? ` → ${bad.join(' ; ')}` : ''}`);
}
await page.setViewportSize({ width: 375, height: 800 });
await page.goto(url('index.html'));
await page.click('.menu-toggle');
ok(await page.isVisible('#mainnav a[href="parcours.html"]'), 'menu mobile s\'ouvre');
await page.keyboard.press('Escape');
ok(!(await page.isVisible('#mainnav a[href="parcours.html"]')), 'menu mobile se ferme avec Échap');
await page.setViewportSize({ width: 1280, height: 800 });

console.log('\nDiaporama :');
await page.goto(url('presentation-e5/index.html'));
const n = await page.$$eval('.deck > .slide', (s) => s.length);
ok(n >= 9 && n <= 10, `${n} diapositives`);
await page.keyboard.press('ArrowRight');
ok(await page.evaluate(() => location.hash) === '#2', 'flèche droite → #2');
await page.keyboard.press('End');
ok(await page.evaluate(() => document.querySelector('.slide.active').id) === `s${n}`, 'Fin → dernière diapositive');
await page.keyboard.press('Home');
await page.goto(url('presentation-e5/index.html') + '#4');
ok(await page.evaluate(() => document.querySelector('.slide.active').id) === 's4', 'lien profond #4');
await page.keyboard.press('n');
ok(await page.isVisible('.speaker'), 'mode orateur (N)');
ok((await page.textContent('[data-notes]')).length > 20, 'notes affichées');
ok(await page.$('[data-next] .slide') !== null, 'aperçu de la diapositive suivante');
if (SHOTS) await page.screenshot({ path: join(OUT, 'presentation-e5_orateur@1280.png') });
await page.keyboard.press('n');
await page.emulateMedia({ media: 'print' });
const printPages = await page.evaluate(() => [...document.querySelectorAll('.deck > .slide')].filter((s) => getComputedStyle(s).visibility === 'visible').length);
ok(printPages === n, `impression : ${printPages} diapositives visibles`);
await page.emulateMedia({ media: 'screen' });
const pdfPath = join(ROOT, 'docs-prives', 'presentation-e5.pdf');
const pdfPage = await ctx.newPage();
await pdfPage.goto(url('presentation-e5/index.html'));
await pdfPage.evaluate(() => document.fonts.ready);
await pdfPage.pdf({ path: pdfPath, width: '1600px', height: '900px', printBackground: true, preferCSSPageSize: true });
console.log(`  ✔ PDF de secours : ${relative(ROOT, pdfPath)}`);
ok(errs.length === 0, `aucune erreur JavaScript${errs.length ? ` : ${errs.join(' | ')}` : ''}`);

await browser.close();
console.log(failures.length ? `\n✖ ${failures.length} échec(s) :\n  - ${failures.join('\n  - ')}` : '\n✔ QA réussie.');
process.exit(failures.length ? 1 : 0);
