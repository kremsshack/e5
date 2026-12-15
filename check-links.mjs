#!/usr/bin/env node
// Vérifie /site : liens internes, ancres, ressources, et absence de ressource externe chargée.
//   node check-links.mjs
import { readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, dirname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = join(dirname(fileURLToPath(import.meta.url)), 'site');

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...await walk(p)); else out.push(p);
  }
  return out;
}

const files = (await walk(SITE)).filter((f) => f.endsWith('.html'));
const idsCache = new Map();
async function idsOf(file) {
  if (!idsCache.has(file)) {
    const html = await readFile(file, 'utf8');
    idsCache.set(file, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  }
  return idsCache.get(file);
}

const problems = [];
const externalLinks = new Set();
let checked = 0;

for (const file of files) {
  const rel = relative(SITE, file).split(sep).join('/');
  if (rel === '404.html') continue; // utilise <base href> vers le site en ligne
  const html = (await readFile(file, 'utf8')).replace(/<!--[\s\S]*?-->/g, '');
  const ids = await idsOf(file);

  // Ressources chargées automatiquement : doivent être locales
  for (const m of html.matchAll(/<(script|img|link|source|iframe|video|audio)\b[^>]*?\s(?:src|href)="([^"]+)"/gi)) {
    const [, tag, url] = m;
    if (/^(https?:)?\/\//i.test(url)) problems.push(`${rel} : ressource externe chargée <${tag}> ${url}`);
  }
  if (/@import\s+url\(\s*['"]?https?:/i.test(html) || /url\(\s*['"]?https?:/i.test(html)) problems.push(`${rel} : url() externe dans le HTML`);

  for (const m of html.matchAll(/\s(href|src)="([^"]*)"/g)) {
    const url = m[2];
    if (!url || /^(mailto:|tel:|data:|javascript:)/i.test(url)) continue;
    if (/^https?:\/\//i.test(url)) { externalLinks.add(url); continue; }
    checked++;
    const [pathPart, hash] = url.split('#');
    const clean = pathPart.split('?')[0];
    let target = clean ? resolve(dirname(file), decodeURIComponent(clean)) : file;
    if (clean && clean.endsWith('/')) problems.push(`${rel} : lien vers un dossier (${url}) ; en file:// il faut viser index.html`);
    if (!existsSync(target)) { problems.push(`${rel} : cible introuvable ${url}`); continue; }
    if (hash && target.endsWith('.html')) {
      const tIds = target === file ? ids : await idsOf(target);
      if (!tIds.has(decodeURIComponent(hash)) && !/^\d+$/.test(hash)) problems.push(`${rel} : ancre introuvable ${url}`);
    }
  }
}

// CSS : url() externes
for (const css of (await walk(SITE)).filter((f) => f.endsWith('.css'))) {
  const txt = await readFile(css, 'utf8');
  for (const m of txt.matchAll(/url\(\s*['"]?([^'")]+)/g)) {
    const u = m[1];
    if (/^https?:/i.test(u)) problems.push(`${relative(SITE, css)} : url() externe ${u}`);
    else if (!u.startsWith('data:') && !existsSync(resolve(dirname(css), u))) problems.push(`${relative(SITE, css)} : fichier introuvable ${u}`);
  }
}

console.log(`${files.length} pages, ${checked} liens internes vérifiés, ${externalLinks.size} liens externes (non chargés automatiquement, non vérifiés).`);
if (problems.length) {
  console.error(`✖ ${problems.length} problème(s) :\n  - ${problems.join('\n  - ')}`);
  process.exit(1);
}
console.log('✔ Aucun lien cassé, aucune ressource externe chargée.');
