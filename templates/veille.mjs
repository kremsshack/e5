import { esc, txt, flag, href, icon, badge } from './helpers.mjs';
import { breadcrumb } from './layout.mjs';

const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
export function dateFr(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MOIS[m - 1]} ${y}`;
}

export function veillePage(ctx) {
  const v = ctx.veille;
  const arts = [...v.articles].sort((a, b) => b.date.localeCompare(a.date));
  const cats = v.categories.filter((c) => arts.some((a) => a.categorie === c));

  const method = `<ol class="flow">${v.methode.map((m) => `<li><span class="flow-k">${esc(m.etape)}</span><span class="flow-d">${esc(m.detail)}</span></li>`).join('')}</ol>`;

  const articles = arts.length
    ? arts.map((a) => `<article class="card article" data-cat="${esc(a.categorie)}">
  <p class="art-meta"><span class="art-cat">${esc(a.categorie)}</span><time datetime="${a.date}">${dateFr(a.date)}</time></p>
  <h3><a href="${esc(a.url)}" rel="noopener" class="stretch-x">${esc(a.titre)}</a></h3>
  <p class="art-src">${esc(a.source)} ${icon('external', 14)}</p>
  <p>${txt(a.resume)}</p>
  <div class="art-synth"><p class="art-synth-k">Ma synthèse</p><p>${txt(a.synthese_perso)}</p></div>
</article>`).join('\n')
    : '<p class="empty">Aucun article pour le moment.</p>';

  const auto = v.automatisation;
  const body = `
<section class="wrap page-head">
  ${breadcrumb(ctx, [{ label: 'Veille' }])}
  <h1>Veille technologique</h1>
  <p class="lead">${esc(v.sujet)}</p>
  <p class="problem"><span class="problem-k">Problématique</span>${esc(v.problematique)}</p>
  <p>${badge(ctx, 'B1.6')} <span class="muted">Mise à jour : <time datetime="${v.date_maj}">${dateFr(v.date_maj)}</time></span></p>
</section>

<section class="wrap block" aria-labelledby="h-meth">
  <h2 id="h-meth">Méthode</h2>
  ${method}
</section>

<section class="wrap block" aria-labelledby="h-src">
  <h2 id="h-src">Sources et outils</h2>
  <ul class="sources">${v.sources.map((s) => `<li><a href="${esc(s.url)}" rel="noopener">${esc(s.nom)}</a><span>${esc(s.role)}</span></li>`).join('')}</ul>
  <p class="muted">Outils : ${v.outils.map(esc).join(', ')}.</p>
</section>

<section class="wrap block" aria-labelledby="h-art">
  <div class="block-head">
    <h2 id="h-art">Articles</h2>
    <div class="fgroup" role="group" aria-label="Filtrer par catégorie" data-vfilters hidden>
      <button type="button" class="chip" data-vcat="" aria-pressed="true">Tous</button>
      ${cats.map((c) => `<button type="button" class="chip" data-vcat="${esc(c)}" aria-pressed="false">${esc(c)}</button>`).join('')}
    </div>
  </div>
  ${flag(ctx, v, 'articles', `<div class="grid-cards grid-articles" data-varticles>${articles}</div>`)}
</section>

<section class="wrap block" aria-labelledby="h-auto">
  <h2 id="h-auto">${esc(auto.titre)} <span class="pill pill-goal">${esc(auto.statut)}</span></h2>
  <p>${esc(auto.description)}</p>
  <ol class="flow flow-plan" aria-label="Pipeline envisagé">${auto.etapes.map((e) => `<li><span class="flow-k">${esc(e)}</span></li>`).join('')}</ol>
  <h3 class="h-sub">Objectifs</h3>
  <ul class="list">${auto.objectifs.map((o) => `<li>${esc(o)}</li>`).join('')}</ul>
</section>`;
  return { title: 'Veille', body, description: `Veille technologique : ${v.sujet}.` };
}

void href;
