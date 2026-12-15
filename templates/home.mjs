import { esc, txt, href, icon, docLink } from './helpers.mjs';
import { card } from './realisations.mjs';
import { topology } from './diagrams.mjs';

export function homePage(ctx) {
  const p = ctx.profil;
  const vedettes = ctx.realisations.filter((r) => r.vedette);
  const autres = ctx.realisations.filter((r) => !r.vedette);

  const comps = ctx.competences.map((c) => {
    const rows = ctx.matrix.filter((m) => m.comps.includes(c.code));
    const conf = rows.filter((m) => !m.tbcComps.includes(c.code)).length;
    const vis = rows.length - conf;
    return `<li class="ccard">
  <a class="stretch" href="${href(ctx, `realisations.html?c=${c.code}`)}"><span class="ccard-code mono">${c.code}</span><span class="ccard-title">${esc(c.titre)}</span></a>
  <p class="ccard-n"><span class="mono">${conf}</span> ${conf > 1 ? 'réalisations' : 'réalisation'}${vis ? ` <span class="muted">+ ${vis} à confirmer</span>` : ''}</p>
  <p class="ccard-list">${rows.map((m) => esc(m.court)).join(', ')}</p>
</li>`;
  }).join('');

  const body = `
<section class="hero">
  <div class="wrap hero-grid">
    <div class="hero-text">
      <p class="hero-id"><span class="mono-mark lg" aria-hidden="true">${esc(p.monogramme)}</span><span>${esc(p.formation)}<br>${esc(p.ecole)} · session ${esc(p.session)}</span></p>
      <h1 class="hero-title">${esc(p.nom_affiche)}</h1>
      <p class="hero-role">${esc(p.positionnement)}</p>
      <p class="hero-claim">${esc(p.accroche)}</p>
      <div class="hero-actions">
        <a class="btn btn-accent" href="${href(ctx, 'presentation-e5/index.html')}">${icon('play', 14)}<span>Présentation E5</span></a>
        <a class="btn btn-ghost" href="${href(ctx, 'synthese.html')}">${icon('diagram', 16)}<span>Tableau de synthèse</span></a>
        ${docLink(ctx, ctx.docs.cv, 'Télécharger le CV')}
      </div>
    </div>
    <div class="hero-topo" aria-hidden="false">
      ${topology(ctx)}
      <p class="topo-hint">Survolez une compétence pour voir les réalisations qui la prouvent.</p>
    </div>
  </div>
</section>

<section class="wrap block" aria-labelledby="h-comp">
  <div class="block-head">
    <h2 id="h-comp">Les six compétences du bloc 1</h2>
    <p class="muted">Chaque compétence mène à la liste des réalisations qui la démontrent.</p>
  </div>
  <ul class="ccards">${comps}</ul>
</section>

<section class="wrap block" aria-labelledby="h-real">
  <div class="block-head">
    <h2 id="h-real">Réalisations principales</h2>
    <a class="more" href="${href(ctx, 'realisations.html')}">Toutes les réalisations ${icon('arrow', 16)}</a>
  </div>
  <div class="grid-cards grid-feature">
    ${vedettes.map((r) => card(ctx, r)).join('\n')}
  </div>
  <div class="grid-cards grid-small">
    ${autres.map((r) => card(ctx, r)).join('\n')}
  </div>
</section>

<section class="wrap block pitch" aria-labelledby="h-pitch">
  <h2 id="h-pitch">En bref</h2>
  <div class="pitch-body">${p.pitch.map((x) => `<p>${txt(x)}</p>`).join('')}</div>
  <p><a class="more" href="${href(ctx, 'parcours.html')}">Mon parcours et mon projet professionnel ${icon('arrow', 16)}</a></p>
</section>`;
  return { title: '', body };
}
