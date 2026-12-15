import { esc, txt, flag, badge, dot } from './helpers.mjs';
import { pageHero } from './layout.mjs';

const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
export function dateFr(iso) { const [y, m, d] = iso.split('-').map(Number); return `${d} ${MOIS[m - 1]} ${y}`; }

export function veillePage(ctx) {
  const v = ctx.veille;
  const arts = [...v.articles].sort((a, b) => b.date.localeCompare(a.date));
  const cats = v.categories.filter((c) => arts.some((a) => a.categorie === c));
  const auto = v.automatisation;
  const articles = arts.map((a) => `<article class="article" data-cat="${esc(a.categorie)}">
  <p class="art-meta"><span class="art-cat">${esc(a.categorie)}</span><time datetime="${a.date}">${dateFr(a.date)}</time></p>
  <h3><a href="${esc(a.url)}" rel="noopener">${esc(a.titre)}</a></h3>
  <p class="art-src">${esc(a.source)}</p>
  <p>${txt(a.resume)}</p>
  <div class="art-synth"><p class="art-synth-k">Ma synthèse</p><p>${txt(a.synthese_perso, 'synthèse personnelle en cours de rédaction')}</p></div>
</article>`).join('\n');
  const meta = `<div class="problem"><span class="problem-k">Problématique</span><span>${esc(v.problematique)}</span></div><p style="margin-top:20px">${badge(ctx, 'B1.6')} <span style="color:var(--muted-dark);margin-left:8px">Mise à jour : <time datetime="${v.date_maj}">${dateFr(v.date_maj)}</time></span></p>`;
  const body = `${pageHero(ctx, { crumbs: [{ label: 'Veille' }], title: 'Veille', lead: esc(v.sujet), meta })}
<div class="inner">
  <section aria-labelledby="h-meth" data-8b-motion="fade"><h2 class="section-title" id="h-meth">${dot('Méthode')}</h2><ol class="flow">${v.methode.map((m) => `<li><span class="flow-k">${esc(m.etape)}</span><span class="flow-d">${esc(m.detail)}</span></li>`).join('')}</ol></section>
  <section style="margin-top:96px" aria-labelledby="h-art">
    <h2 class="section-title" id="h-art">${dot('Articles')}</h2>
    <div class="fgroup vfilters" role="group" aria-label="Filtrer par catégorie" data-vfilters hidden><button type="button" class="chip" data-vcat="" aria-pressed="true">Tous</button>${cats.map((c) => `<button type="button" class="chip" data-vcat="${esc(c)}" aria-pressed="false">${esc(c)}</button>`).join('')}</div>
    ${flag(ctx, v, 'articles', `<div class="agrid" data-varticles>${articles}</div>`)}
  </section>
  <section style="margin-top:96px" aria-labelledby="h-src" data-8b-motion="fade"><h2 class="section-title" id="h-src">${dot('Sources')}</h2><ul class="sources">${v.sources.map((s) => `<li><a href="${esc(s.url)}" rel="noopener">${esc(s.nom)}</a><span>${esc(s.role)}</span></li>`).join('')}</ul><p class="muted" style="margin-top:16px">Outils : ${v.outils.map(esc).join(', ')}.</p></section>
  <section style="margin-top:96px" aria-labelledby="h-auto" data-8b-motion="fade"><h2 class="section-title" id="h-auto">${dot(auto.titre)}</h2><p><span class="pill pill-goal">${esc(auto.statut)}</span></p><p style="margin-top:14px">${esc(auto.description)}</p><ol class="flow flow-plan" style="margin-top:24px" aria-label="Pipeline envisagé">${auto.etapes.map((e) => `<li><span class="flow-k">${esc(e)}</span></li>`).join('')}</ol><h3 class="sub-title">Objectifs</h3><ul class="list">${auto.objectifs.map((o) => `<li>${esc(o)}</li>`).join('')}</ul></section>
</div>`;
  return { title: 'Veille', body, description: `Veille technologique : ${v.sujet}.` };
}
