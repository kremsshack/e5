#!/usr/bin/env node
// Générateur du portfolio : lit /content, produit un site 100 % statique dans /site.
// Aucune dépendance npm. Node >= 18.
//   node build.mjs         build de production
//   node build.mjs --dev   build qui surligne les faits à confirmer et les placeholders
import { readFile, writeFile, mkdir, rm, readdir, copyFile, stat } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { join, dirname, extname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

import { layout } from './templates/layout.mjs';
import { homePage } from './templates/home.mjs';
import { parcoursPage } from './templates/parcours.mjs';
import { listPage, detailPage } from './templates/realisations.mjs';
import { stagesPage } from './templates/stages.mjs';
import { synthesePage } from './templates/synthese.mjs';
import { veillePage } from './templates/veille.mjs';
import { contactPage, mentionsPage, notFoundPage } from './templates/simple.mjs';
import { slidesPage } from './templates/slides.mjs';
import { DIAGRAMS } from './templates/diagrams.mjs';
import { CATEGORIES, periode as fmtPeriode, href as hrefFn, esc, setDev, txt as txtFn } from './templates/helpers.mjs';
setDev(process.argv.includes('--dev'));

const ROOT = dirname(fileURLToPath(import.meta.url));
const SITE = join(ROOT, 'site');
const DEV = process.argv.includes('--dev');
const t0 = Date.now();

const PLACEHOLDER_RE = /\[À (?:COMPLÉTER|RÉDIGER)[^\]]*\]/g;

/* ------------------------------------------------------------------ Lecture du contenu */
async function readJson(rel) {
  const file = join(ROOT, rel);
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch (err) {
    console.error(`\n✖ Impossible de lire ${rel} : ${err.message}`);
    process.exit(1);
  }
}

const content = {
  profil: await readJson('content/profil.json'),
  competences: (await readJson('content/competences.json')).competences,
  certifications: await readJson('content/certifications.json'),
  skills: await readJson('content/skills.json'),
  veille: await readJson('content/veille.json'),
  presentation: await readJson('content/presentation-e5.json'),
  realisations: [],
};
const realFiles = (await readdir(join(ROOT, 'content/realisations'))).filter((f) => f.endsWith('.json')).sort();
for (const f of realFiles) {
  const r = await readJson(`content/realisations/${f}`);
  r._file = `content/realisations/${f}`;
  content.realisations.push(r);
}
content.realisations.sort((a, b) => (a.ordre ?? 99) - (b.ordre ?? 99));

/* ------------------------------------------------------------------ Validation minimale */
const errors = [];
const compCodes = new Set(content.competences.map((c) => c.code));
for (const r of content.realisations) {
  for (const k of ['id', 'titre', 'categorie', 'periode', 'competences']) if (r[k] == null) errors.push(`${r._file} : champ « ${k} » manquant`);
  if (!CATEGORIES[r.categorie]) errors.push(`${r._file} : catégorie inconnue « ${r.categorie} »`);
  if (!r.competences?.length) errors.push(`${r._file} : aucune compétence`);
  for (const c of r.competences || []) {
    if (!compCodes.has(c.code)) errors.push(`${r._file} : compétence inconnue ${c.code}`);
    if (!c.justification) errors.push(`${r._file} : compétence ${c.code} sans justification`);
  }
  for (const k of ['objectifs', 'contribution_perso', 'repartition', 'environnement', 'technologies', 'etapes', 'incidents', 'tests', 'resultats', 'livrables', 'preuves']) r[k] ??= [];
  r.architecture ??= {};
  r.equipe ??= {};
}
if (errors.length) {
  console.error(`\n✖ Contenu invalide :\n  - ${errors.join('\n  - ')}`);
  process.exit(1);
}

/* ------------------------------------------------------------------ Données dérivées */
function yearsOf(p) {
  const ys = [p.debut, p.fin].map((x) => String(x || '').match(/(20\d\d)/)?.[1]).filter(Boolean).map(Number);
  if (!ys.length) return [];
  const from = Math.min(...ys);
  const to = Math.max(...ys);
  const out = [];
  for (let y = from; y <= to; y++) out.push(String(y));
  return out;
}

for (const r of content.realisations) {
  r._years = yearsOf(r.periode);
  const allTbc = r.statut_faits?.competences === 'a_confirmer';
  r._tbcComps = r.competences.filter((c) => allTbc || c.a_confirmer || r.statut_faits?.[`competences.${c.code}`] === 'a_confirmer').map((c) => c.code);
}

const realById = Object.fromEntries(content.realisations.map((r) => [r.id, r]));
const competencesByCode = Object.fromEntries(content.competences.map((c) => [c.code, c]));

// Matrice réalisations × compétences (+ ligne veille / certifications)
const matrix = content.realisations.map((r) => ({
  id: r.id,
  titre: r.titre,
  court: r.titre.replace('Stage restaurant ', '').replace('Stage ', ''),
  catCourt: CATEGORIES[r.categorie].court,
  group: r.categorie,
  comps: r.competences.map((c) => c.code),
  tbcComps: r._tbcComps,
  path: `realisations/${r.id}.html`,
  periode: txtFn(fmtPeriode(r.periode)),
}));
matrix.push({
  id: 'veille',
  titre: 'Veille technologique et certifications',
  court: 'Veille et certifications',
  catCourt: 'Développement pro',
  group: 'formation',
  comps: ['B1.6'],
  tbcComps: [],
  path: 'veille.html',
  periode: '09/2025 → 2027',
});
// Ordre d'affichage : groupes officiels
const groupOrder = ['formation', 'pro_1A', 'pro_2A', 'perso'];
matrix.sort((a, b) => groupOrder.indexOf(a.group) - groupOrder.indexOf(b.group));

const coverage = {};
for (const c of content.competences) coverage[c.code] = matrix.filter((m) => m.comps.includes(c.code) && !m.tbcComps.includes(c.code)).length;
const coverageWarnings = [];
for (const c of content.competences) {
  const n = coverage[c.code];
  if (n === 0) coverageWarnings.push(`${c.code} n'est couverte par aucune réalisation confirmée.`);
  else if (n === 1) coverageWarnings.push(`${c.code} n'est couverte que par une seule réalisation confirmée.`);
}

/* ------------------------------------------------------------------ Documents et preuves */
const DOCS = {
  cv: 'docs/CV_Kerem_Yilmaz.pdf',
  tableauXlsx: 'docs/tableau-synthese-2027.xlsx',
  tableauPdf: 'docs/tableau-synthese-2027.pdf',
};
const docExists = (p) => !!p && !/\[À/.test(p) && existsSync(join(ROOT, p));

function imageSize(file) {
  try {
    const b = readFileSync(file);
    if (b.toString('ascii', 1, 4) === 'PNG') return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
    if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
      const kind = b.toString('ascii', 12, 16);
      if (kind === 'VP8X') return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
      if (kind === 'VP8 ') return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
      if (kind === 'VP8L') { const n = b.readUInt32LE(21); return { w: (n & 0x3fff) + 1, h: ((n >> 14) & 0x3fff) + 1 }; }
    }
    if (b[0] === 0xff && b[1] === 0xd8) {
      let i = 2;
      while (i < b.length) {
        const m = b[i + 1];
        const len = b.readUInt16BE(i + 2);
        if (m >= 0xc0 && m <= 0xc3) return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
        i += 2 + len;
      }
    }
  } catch { /* taille par défaut */ }
  return null;
}

const imagesToCopy = [];
for (const r of content.realisations) {
  const sch = r.architecture?.schema;
  if (sch && DIAGRAMS[sch]) r._diagramInline = DIAGRAMS[sch].render(r);
  for (const p of r.preuves) {
    if (p.fichier?.startsWith('diagrams/') && DIAGRAMS[p.fichier.slice(9)]) {
      p._svg = DIAGRAMS[p.fichier.slice(9)].render(r, { slug: `preuve-${p.fichier.slice(9, -4)}` });
      p._src = `assets/img/${p.fichier}`;
      p._w = p.fichier.includes('parcus') ? 780 : 840;
      p._h = p.fichier.includes('parcus') ? 470 : 520;
      continue;
    }
    const src = join(ROOT, 'src/img/projects', p.fichier || '');
    if (p.fichier && existsSync(src)) {
      p._src = `assets/img/projects/${p.fichier}`;
      const size = imageSize(src);
      if (size) { p._w = size.w; p._h = size.h; }
      imagesToCopy.push(p.fichier);
    }
  }
}

/* ------------------------------------------------------------------ Rapport A_COMPLETER */
const report = { byFile: {}, totalFlags: 0 };
const bucket = (f) => (report.byFile[f] ??= { placeholders: [], aConfirmer: [], preuves: [], documents: [] });

function walk(obj, path, file) {
  if (typeof obj === 'string') {
    const m = obj.match(PLACEHOLDER_RE);
    if (m) bucket(file).placeholders.push({ path, text: m.join(' ') });
  } else if (Array.isArray(obj)) {
    obj.forEach((v, i) => walk(v, `${path}[${i}]`, file));
  } else if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      if (k.startsWith('_') || k === 'notes_statut' || k === 'statut_faits') continue;
      walk(v, path ? `${path}.${k}` : k, file);
    }
  }
}
function tbcOf(obj, file) {
  for (const [k, v] of Object.entries(obj.statut_faits || {})) {
    if (v === 'a_confirmer') bucket(file).aConfirmer.push({ key: k, note: obj.notes_statut?.[k] || '' });
  }
}
const sources = [
  ['content/profil.json', content.profil],
  ['content/certifications.json', content.certifications],
  ['content/skills.json', content.skills],
  ['content/veille.json', content.veille],
  ['content/presentation-e5.json', content.presentation],
  ...content.realisations.map((r) => [r._file, r]),
];
for (const [file, obj] of sources) { walk(obj, '', file); tbcOf(obj, file); }
for (const it of content.certifications.obtenues) {
  if (it.statut === 'a_confirmer') bucket('content/certifications.json').aConfirmer.push({ key: it.nom, note: '' });
  if (!docExists(it.document)) bucket('content/certifications.json').documents.push(`${it.document} (certificat ${it.nom})`);
}
for (const r of content.realisations) {
  for (const p of r.preuves) if (!p._src) bucket(r._file).preuves.push(`src/img/projects/${p.fichier} : ${p.legende}`);
  for (const l of r.livrables) if (l.type === 'document' && !docExists(l.fichier)) bucket(r._file).documents.push(`${l.fichier} (${l.titre})`);
}
for (const [k, p] of Object.entries(DOCS)) if (!docExists(p)) bucket('docs/').documents.push(`${p} (${k})`);

for (const b of Object.values(report.byFile)) report.totalFlags += b.placeholders.length + b.aConfirmer.length;
const totalPlaceholders = Object.values(report.byFile).reduce((n, b) => n + b.placeholders.length, 0);
const totalTbc = Object.values(report.byFile).reduce((n, b) => n + b.aConfirmer.length, 0);
const totalPreuves = Object.values(report.byFile).reduce((n, b) => n + b.preuves.length, 0);
const totalDocs = Object.values(report.byFile).reduce((n, b) => n + b.documents.length, 0);

/* ------------------------------------------------------------------ Contexte de rendu */
function makeCtx(depth, navActive) {
  return {
    ...content,
    dev: DEV,
    depth,
    navActive,
    rootPrefix: depth ? '../'.repeat(depth) : '',
    realById,
    competencesByCode,
    matrix: matrix.map((m) => ({ ...m, href: (depth ? '../'.repeat(depth) : '') + m.path })),
    coverage,
    coverageWarnings,
    report,
    docs: DOCS,
    docExists,
  };
}

/* ------------------------------------------------------------------ Assets */
async function bundle(files, dir) {
  const parts = [];
  for (const f of files) parts.push(`/* ${f} */\n${await readFile(join(ROOT, dir, f), 'utf8')}`);
  return parts.join('\n');
}

async function copyDir(from, to) {
  if (!existsSync(from)) return 0;
  await mkdir(to, { recursive: true });
  let n = 0;
  for (const e of await readdir(from, { withFileTypes: true })) {
    if (e.isDirectory()) n += await copyDir(join(from, e.name), join(to, e.name));
    else if (!e.name.startsWith('.') && e.name !== 'README.md') { await copyFile(join(from, e.name), join(to, e.name)); n++; }
  }
  return n;
}

async function out(rel, html) {
  const file = join(SITE, rel);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html, 'utf8');
}

await rm(SITE, { recursive: true, force: true });
await mkdir(SITE, { recursive: true });

const cssSite = await bundle(['tokens.css', 'base.css', 'components.css', 'pages.css', 'print.css'], 'src/css');
const cssSlides = await bundle(['tokens.css', 'base.css', 'components.css', ...(existsSync(join(ROOT, 'src/css/slides.css')) ? ['slides.css'] : [])], 'src/css');
await out('assets/css/motion.css', await bundle(['motion.css'], 'src/css'));
await copyDir(join(ROOT, 'src/legal'), join(SITE, 'assets/legal'));
await out('assets/css/site.css', cssSite);
await out('assets/css/slides.css', cssSlides);
await out('assets/js/site.js', await bundle(['motion.js', 'theme.js', 'nav.js', 'filters.js', 'lightbox.js', 'dev.js'], 'src/js'));
await out('assets/js/slides.js', await bundle(['slides.js'], 'src/js'));
await copyDir(join(ROOT, 'src/fonts'), join(SITE, 'assets/fonts'));
await copyDir(join(ROOT, 'src/img/icons'), join(SITE, 'assets/img'));
for (const f of imagesToCopy) {
  await mkdir(dirname(join(SITE, 'assets/img/projects', f)), { recursive: true });
  await copyFile(join(ROOT, 'src/img/projects', f), join(SITE, 'assets/img/projects', f));
}
for (const [name, d] of Object.entries(DIAGRAMS)) {
  await out(`assets/img/diagrams/${name}`, d.render(realById[d.id], { standalone: true }));
}
const docsCopied = await copyDir(join(ROOT, 'docs'), join(SITE, 'docs'));
await writeFile(join(SITE, '.nojekyll'), '');

/* ------------------------------------------------------------------ Pages */
const pages = [
  ['index.html', 0, 'accueil', homePage],
  ['parcours.html', 0, 'parcours', parcoursPage],
  ['realisations.html', 0, 'realisations', listPage],
  ['stages.html', 0, 'stages', stagesPage],
  ['synthese.html', 0, 'synthese', synthesePage],
  ['veille.html', 0, 'veille', veillePage],
  ['contact.html', 0, 'contact', contactPage],
  ['mentions-legales.html', 0, 'mentions', mentionsPage],
];
for (const [file, depth, nav, fn] of pages) {
  const ctx = makeCtx(depth, nav);
  await out(file, layout(ctx, fn(ctx)));
}
// 404 : servie par GitHub Pages à n'importe quelle profondeur, d'où la balise <base>.
{
  const ctx = makeCtx(0, '');
  await out('404.html', layout(ctx, { ...notFoundPage(ctx), base: content.profil.site_url }));
}
const reals = content.realisations;
for (let i = 0; i < reals.length; i++) {
  const r = reals[i];
  const ctx = makeCtx(1, r.categorie.startsWith('pro') ? 'stages' : 'realisations');
  await out(`realisations/${r.id}.html`, layout(ctx, detailPage(ctx, r, reals[i - 1], reals[i + 1])));
}
await out('presentation-e5/index.html', slidesPage(makeCtx(1, '')));

/* ------------------------------------------------------------------ A_COMPLETER.md */
const md = [];
md.push('# À compléter', '');
md.push(`> Fichier généré par \`node build.mjs\` le ${new Date().toLocaleString('fr-FR')}. Ne pas modifier à la main : corrige le contenu dans \`/content\`, puis relance le build.`, '');
md.push('| Élément | Nombre |', '|---|---|');
md.push(`| Placeholders \`[À COMPLÉTER]\` / \`[À RÉDIGER]\` | ${totalPlaceholders} |`);
md.push(`| Faits à confirmer | ${totalTbc} |`);
md.push(`| Preuves manquantes (captures, schémas) | ${totalPreuves} |`);
md.push(`| Documents manquants | ${totalDocs} |`);
md.push(`| Alertes de couverture des compétences | ${coverageWarnings.length} |`, '');
md.push('## Couverture des compétences', '');
md.push('| Compétence | Réalisations confirmées |', '|---|---|');
for (const c of content.competences) md.push(`| ${c.code} ${c.titre} | ${coverage[c.code]}${coverage[c.code] < 2 ? ' ⚠' : ''} |`);
md.push('');
if (coverageWarnings.length) md.push(...coverageWarnings.map((w) => `- ⚠ ${w}`), '');
md.push('## À vérifier à la main', '');
md.push('- [ ] `docs/tableau-synthese-2027.xlsx` : copie générée par `tools/tableau_synthese.py` (valeurs, plus le style des lignes déjà remplies recopié sur les lignes ajoutées). L\'ouvrir dans Excel, vérifier la mise en page et les intitulés, puis renseigner le n° de candidat.');
md.push('- [ ] CV : la version v7 mentionne une « alternance confirmée » (faux) et contient un numéro de téléphone. Fournir une version à jour en PDF dans `docs/CV_Kerem_Yilmaz.pdf`. La conversion de la v7 est rangée dans `docs-prives/` pour référence.');
md.push('- [ ] Convention et attestations de stage : à garder dans `docs-prives/` (clé USB) et sur Cyclades, jamais en ligne.');
md.push('- [ ] Veille : relire chaque article à la source et rédiger les synthèses personnelles.');
md.push('- [ ] Diaporama : répéter avec le chronomètre (touche N), objectif 10:00.', '');
for (const [file, b] of Object.entries(report.byFile).sort()) {
  if (!b.placeholders.length && !b.aConfirmer.length && !b.preuves.length && !b.documents.length) continue;
  md.push(`## \`${file}\``, '');
  if (b.aConfirmer.length) { md.push('**Faits à confirmer**', ''); b.aConfirmer.forEach((x) => md.push(`- [ ] \`${x.key}\`${x.note ? ` : ${x.note}` : ''}`)); md.push(''); }
  if (b.placeholders.length) { md.push('**Placeholders**', ''); b.placeholders.forEach((x) => md.push(`- [ ] \`${x.path}\` : ${x.text}`)); md.push(''); }
  if (b.preuves.length) { md.push('**Preuves attendues**', ''); b.preuves.forEach((x) => md.push(`- [ ] ${x}`)); md.push(''); }
  if (b.documents.length) { md.push('**Documents attendus**', ''); b.documents.forEach((x) => md.push(`- [ ] ${x}`)); md.push(''); }
}
await writeFile(join(ROOT, 'A_COMPLETER.md'), md.join('\n'), 'utf8');

/* ------------------------------------------------------------------ Bilan console */
const htmlCount = (await listFiles(SITE)).filter((f) => f.endsWith('.html')).length;
async function listFiles(dir) {
  const outList = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) outList.push(...await listFiles(p)); else outList.push(p);
  }
  return outList;
}
console.log(`✔ Build ${DEV ? 'DÉVELOPPEMENT (surlignage actif)' : 'production'} : ${htmlCount} pages, ${docsCopied} documents, en ${Date.now() - t0} ms → ${relative(process.cwd(), SITE) || 'site'}/`);
console.log(`  ${totalTbc} faits à confirmer · ${totalPlaceholders} placeholders · ${totalPreuves} preuves manquantes · ${totalDocs} documents manquants (détail : A_COMPLETER.md)`);
for (const w of coverageWarnings) console.warn(`  ⚠ Couverture : ${w}`);
if (!DEV && totalPlaceholders) console.warn(`  ⚠ Il reste ${totalPlaceholders} « [À COMPLÉTER » dans le contenu publié.`);
void stat; void extname; void hrefFn;
