import { esc, href, icon } from './helpers.mjs';

const NAV = [
  { id: 'accueil', label: 'Accueil', path: 'index.html' },
  { id: 'parcours', label: 'Parcours', path: 'parcours.html' },
  { id: 'realisations', label: 'Réalisations', path: 'realisations.html' },
  { id: 'stages', label: 'Stages', path: 'stages.html' },
  { id: 'synthese', label: 'Synthèse', path: 'synthese.html' },
  { id: 'veille', label: 'Veille', path: 'veille.html' },
  { id: 'contact', label: 'Contact', path: 'contact.html' },
];

// Appliqué avant l'affichage pour éviter un flash de thème. Tout accès au stockage est protégé.
const HEAD_SCRIPT = `(function(d){var e=d.documentElement;e.classList.remove('no-js');e.classList.add('js');try{var t=localStorage.getItem('ky-theme');if(t==='light'||t==='dark'){e.dataset.theme=t}if(localStorage.getItem('ky-projection')==='1'){e.classList.add('projection')}}catch(_){}})(document);`;

export function breadcrumb(ctx, items) {
  if (!items?.length) return '';
  const parts = [`<li><a href="${href(ctx, 'index.html')}">Accueil</a></li>`];
  items.forEach((it, i) => {
    const last = i === items.length - 1;
    parts.push(last
      ? `<li><span aria-current="page">${esc(it.label)}</span></li>`
      : `<li><a href="${href(ctx, it.path)}">${esc(it.label)}</a></li>`);
  });
  return `<nav class="crumbs" aria-label="Fil d'Ariane"><ol>${parts.join('')}</ol></nav>`;
}

export function layout(ctx, page) {
  const { profil } = ctx;
  const title = page.title ? `${page.title} · ${profil.nom_affiche}` : `${profil.nom_affiche} · Portfolio BTS SIO SISR`;
  const desc = page.description || `Portfolio de ${profil.nom_affiche}, ${profil.formation}, session ${profil.session} : réalisations, compétences du bloc 1 et présentation E5.`;
  const navLinks = NAV.map((n) => `<li><a href="${href(ctx, n.path)}"${ctx.navActive === n.id ? ' aria-current="page"' : ''}>${n.label}</a></li>`).join('');
  const base = page.base ? `<base href="${esc(page.base)}">` : '';

  return `<!doctype html>
<html lang="fr" class="no-js${ctx.dev ? ' dev' : ''}" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${base}<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="author" content="${esc(profil.nom_affiche)}">
<meta name="color-scheme" content="dark light">
<meta name="theme-color" content="#0B0F17">
<link rel="icon" href="${href(ctx, 'assets/img/favicon.svg')}" type="image/svg+xml">
<link rel="stylesheet" href="${href(ctx, 'assets/css/site.css')}">
<script>${HEAD_SCRIPT}</script>
</head>
<body class="page-${esc(ctx.navActive || 'autre')}">
<a class="skip" href="#contenu">Aller au contenu</a>
<header class="topbar">
  <div class="topbar-in">
    <a class="brand" href="${href(ctx, 'index.html')}" aria-label="${esc(profil.nom_affiche)}, retour à l'accueil">
      <span class="mono-mark" aria-hidden="true">${esc(profil.monogramme)}</span>
      <span class="brand-name">${esc(profil.nom_affiche)}</span>
    </a>
    <nav class="mainnav" id="mainnav" aria-label="Navigation principale">
      <ul>${navLinks}</ul>
    </nav>
    <div class="topbar-tools">
      <button class="tool" type="button" data-action="projection" aria-pressed="false" title="Mode projection (raccourci P)">${icon('projector')}<span class="sr">Mode projection</span></button>
      <button class="tool" type="button" data-action="theme" title="Changer de thème">${icon('sun')}<span class="sr">Basculer entre thème clair et sombre</span></button>
      <a class="btn btn-accent btn-e5" href="${href(ctx, 'presentation-e5/index.html')}">${icon('play', 14)}<span>Présentation E5</span></a>
      <button class="tool menu-toggle" type="button" aria-expanded="false" aria-controls="mainnav">${icon('menu')}<span class="sr">Menu</span></button>
    </div>
  </div>
</header>
<main id="contenu" tabindex="-1">
${page.body}
</main>
<footer class="foot">
  <div class="wrap foot-in">
    <p><span class="mono-mark sm" aria-hidden="true">${esc(profil.monogramme)}</span> ${esc(profil.nom_affiche)}, ${esc(profil.formation)}, ${esc(profil.ecole)}. Session ${esc(profil.session)}.</p>
    <ul class="foot-links">
      <li><a href="${href(ctx, 'synthese.html')}">Tableau de synthèse</a></li>
      <li><a href="${href(ctx, 'contact.html')}">Contact</a></li>
      <li><a href="${href(ctx, 'mentions-legales.html')}">Mentions légales</a></li>
    </ul>
    <p class="foot-note">Site statique, sans cookie ni traceur. Il fonctionne aussi hors ligne.</p>
  </div>
</footer>
${ctx.dev ? devPanel(ctx) : ''}
<script src="${href(ctx, 'assets/js/site.js')}" defer></script>
</body>
</html>
`;
}

function devPanel(ctx) {
  return `<aside class="devpanel" aria-label="Mode développement">
  <button type="button" class="devpanel-toggle" aria-expanded="false"><span class="devpanel-count" data-dev-count>0</span> à confirmer sur cette page</button>
  <div class="devpanel-body" hidden>
    <p>Total du site : <strong>${ctx.report.totalFlags}</strong> éléments. Liste complète dans <code>A_COMPLETER.md</code>.</p>
    <ol data-dev-list></ol>
  </div>
</aside>`;
}
