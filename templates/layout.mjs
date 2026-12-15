import { esc, href, icon, dot } from './helpers.mjs';

export const NAV = [
  { id: 'parcours', label: 'Parcours', path: 'parcours.html' },
  { id: 'realisations', label: 'Réalisations', path: 'realisations.html' },
  { id: 'stages', label: 'Stages', path: 'stages.html' },
  { id: 'synthese', label: 'Synthèse', path: 'synthese.html' },
  { id: 'veille', label: 'Veille', path: 'veille.html' },
  { id: 'contact', label: 'Contact', path: 'contact.html' },
];

// Avant l'affichage : classe js, mode projection mémorisé, et activation du mouvement
// seulement si le navigateur le gère et sans préférence de mouvement réduit.
const HEAD_SCRIPT = `(function(d){var e=d.documentElement;e.classList.remove('no-js');e.classList.add('js');try{if(localStorage.getItem('ky-projection')==='1')e.classList.add('projection')}catch(_){}try{if(matchMedia('(prefers-reduced-motion: no-preference)').matches&&CSS.supports('animation-timeline: view()')&&CSS.supports('order: sibling-index()'))e.classList.add('motion')}catch(_){}})(document);`;

export function breadcrumb(ctx, items) {
  if (!items?.length) return '';
  const parts = [`<li><a href="${href(ctx, 'index.html')}">Accueil</a></li>`];
  items.forEach((it, i) => {
    parts.push(i === items.length - 1
      ? `<li><span aria-current="page">${esc(it.label)}</span></li>`
      : `<li><a href="${href(ctx, it.path)}">${esc(it.label)}</a></li>`);
  });
  return `<nav class="crumbs" aria-label="Fil d'Ariane"><ol>${parts.join('')}</ol></nav>`;
}

/** En-tête sombre des pages intérieures : titre géant terminé par le point. */
export function pageHero(ctx, { crumbs, title, lead, meta = '' }) {
  return `<section class="page-hero on-dark" data-8b-section="page-hero">
  ${breadcrumb(ctx, crumbs)}
  <h1 class="m-text-3" data-8b-motion="rise">${dot(title)}</h1>
  ${lead ? `<p class="m-text-5 page-hero__lead">${lead}</p>` : ''}
  ${meta ? `<div class="page-hero__meta">${meta}</div>` : ''}
</section>`;
}

export function layout(ctx, page) {
  const { profil } = ctx;
  const title = page.title ? `${page.title} · ${profil.nom_affiche}` : `${profil.nom_affiche} · Portfolio BTS SIO SISR, session ${profil.session}`;
  const desc = page.description || `Portfolio de ${profil.nom_affiche}, ${profil.formation}, session ${profil.session} : réalisations, compétences du bloc 1 et présentation E5.`;
  const cur = (id) => (ctx.navActive === id ? ' aria-current="page"' : '');
  const links = NAV.map((n) => `<li><a class="m-link-2" href="${href(ctx, n.path)}"${cur(n.id)}>${n.label}</a></li>`).join('');
  const menuLinks = [{ id: 'accueil', label: 'Accueil', path: 'index.html' }, ...NAV].map((n) => `<li><a href="${href(ctx, n.path)}"${cur(n.id)}>${dot(n.label)}</a></li>`).join('');
  const base = page.base ? `<base href="${esc(page.base)}">` : '';

  return `<!doctype html>
<!--
  Portfolio de ${esc(profil.nom_affiche)}, généré par build.mjs à partir de /content.
  Design : template « Onda » de 8B (https://8b.com/templates/onda/), licence MIT, voir assets/legal/.
-->
<html lang="fr" class="no-js${ctx.dev ? ' dev' : ''}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${base}<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="author" content="${esc(profil.nom_affiche)}">
<meta name="generator" content="8B Templates (Onda), build.mjs">
<meta name="theme-color" content="#0d0c11">
<link rel="icon" href="${href(ctx, 'assets/img/favicon.svg')}" type="image/svg+xml">
<link rel="stylesheet" href="${href(ctx, 'assets/css/site.css')}">
<link rel="stylesheet" href="${href(ctx, 'assets/css/motion.css')}" media="(prefers-reduced-motion: no-preference) and (scripting: enabled)">
<script>${HEAD_SCRIPT}</script>
</head>
<body class="m-text page-${esc(ctx.navActive || 'autre')}">
<a class="skip" href="#contenu">Aller au contenu</a>
<header id="navigation">
  <a class="nav__brand" href="${href(ctx, 'index.html')}" aria-label="${esc(profil.nom_affiche)}, retour à l'accueil">${dot(profil.prenom)}</a>
  <nav class="nav__links" aria-label="Navigation principale"><ul>${links}</ul></nav>
  <div class="nav__tools">
    <button class="m-icon" type="button" data-action="projection" aria-pressed="false" title="Mode projection : texte plus grand (touche P)">${icon('projector', '')}<span class="sr">Mode projection</span></button>
    <a class="m-btn nav__cta" href="${href(ctx, 'presentation-e5/index.html')}"><span class="m-btn__label">Présentation E5</span></a>
    <button class="m-btn-2 nav__menu" type="button" popovertarget="menu" aria-controls="menu"><span class="m-btn__label">Menu</span></button>
  </div>
  <div class="menu" id="menu" role="dialog" aria-modal="true" aria-label="Menu" popover>
    <div class="menu__top"><button class="m-icon menu__close" type="button" aria-label="Fermer le menu" popovertarget="menu" popovertargetaction="hide">${icon('close', '')}</button></div>
    <ul class="menu__list">${menuLinks}<li><a href="${href(ctx, 'presentation-e5/index.html')}">${dot('Présentation E5')}</a></li></ul>
    <p class="menu__foot">${esc(profil.email)} · ${esc(profil.localisation)}</p>
  </div>
</header>
<main id="contenu" tabindex="-1">
${page.body}
</main>
${footer(ctx)}
${ctx.dev ? devPanel(ctx) : ''}
<script src="${href(ctx, 'assets/js/site.js')}" defer></script>
</body>
</html>
`;
}

function footer(ctx) {
  const p = ctx.profil;
  const link = (path, label) => `<a class="m-link-2" href="${href(ctx, path)}">${label}</a>`;
  return `<footer id="footer" class="on-dark" data-8b-section="footer">
  <p class="m-text-2 footer__bye" style="--len:6" aria-hidden="true"><span class="footer__word">Merci</span><span class="footer__period"></span></p>
  <div class="footer__grid">
    <nav class="footer__col" aria-label="Pages">
      <p class="m-text-6 footer__label">Explorer</p>
      ${link('index.html', 'Accueil')}${link('parcours.html', 'Parcours')}${link('realisations.html', 'Réalisations')}${link('stages.html', 'Stages')}${link('veille.html', 'Veille')}
    </nav>
    <div class="footer__col">
      <p class="m-text-6 footer__label">Épreuve E5</p>
      ${link('presentation-e5/index.html', 'Présentation E5')}${link('synthese.html', 'Tableau de synthèse')}
      ${ctx.docExists(ctx.docs.tableauXlsx) ? `<a class="m-link-2" href="${href(ctx, ctx.docs.tableauXlsx)}" download>Tableau officiel (.xlsx)</a>` : ''}
    </div>
    <div class="footer__col">
      <p class="m-text-6 footer__label">Contact</p>
      <a class="m-link-2" href="mailto:${esc(p.email)}">${esc(p.email)}</a>
      <a class="m-link-2" href="${esc(p.linkedin)}" rel="noopener">LinkedIn</a>
      <a class="m-link-2" href="${esc(p.github)}" rel="noopener">GitHub</a>
    </div>
    <div class="footer__col">
      <p class="m-text-6 footer__label">Ce site</p>
      ${link('mentions-legales.html', 'Mentions légales')}
      <a class="m-link-2" href="${href(ctx, 'assets/legal/LICENSE-template-onda.txt')}">Licence du template (MIT)</a>
      <span class="m-text-6 footer__label">Sans cookie ni traceur, utilisable hors ligne.</span>
    </div>
  </div>
  <div class="footer__legal m-text-6"><p>© 2026 ${esc(p.nom_affiche)} · ${esc(p.formation)}, ${esc(p.ecole)} · Design : template Onda de <a href="https://8b.com/" rel="noopener">8B</a></p><p>Session ${esc(p.session)}</p></div>
</footer>`;
}

function devPanel(ctx) {
  return `<aside class="devpanel" aria-label="Mode développement">
  <button type="button" class="devpanel-toggle" aria-expanded="false"><span class="devpanel-count" data-dev-count>0</span> à confirmer ici</button>
  <div class="devpanel-body" hidden>
    <p>Total du site : <strong>${ctx.report.totalFlags}</strong> éléments. Liste complète dans <code>A_COMPLETER.md</code>.</p>
    <ol data-dev-list></ol>
  </div>
</aside>`;
}
