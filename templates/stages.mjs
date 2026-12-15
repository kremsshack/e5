import { esc, txt, flag, href, realBadges, badges, periode, statutPill, isEmpty, items, arrowLink } from './helpers.mjs';
import { pageHero } from './layout.mjs';

export function stagesPage(ctx) {
  const stages = ctx.realisations.filter((r) => r.categorie === 'pro_1A' || r.categorie === 'pro_2A').sort((a, b) => a.categorie.localeCompare(b.categorie));
  const blocks = stages.map((r) => {
    const e = r.entreprise;
    const detail = href(ctx, `realisations/${r.id}.html`);
    const missions = r.missions?.length ? r.missions : items(r.contribution_perso).map((o) => ({ titre: o, texte: '', competences: [] }));
    return `<section class="stage" id="${r.id}" aria-labelledby="${r.id}-h" data-8b-motion="fade">
  <header class="stage-head on-dark">
    <p class="stage-k">${r.categorie === 'pro_1A' ? 'Stage de 1re année' : 'Stage de 2e année'} ${statutPill(r.periode.statut)}</p>
    <h2 id="${r.id}-h">${esc(e.nom)}<span class="m-dot" aria-hidden="true"></span></h2>
    <dl class="facts">
      <div><dt>Lieu</dt><dd>${esc(e.lieu)}</dd></div>
      <div><dt>Activité</dt><dd>${esc(e.activite)}</dd></div>
      <div><dt>Période</dt><dd class="mono">${flag(ctx, r, 'periode', txt(periode(r.periode)))}</dd></div>
      <div><dt>Tuteur</dt><dd>${esc(e.tuteur)}</dd></div>
    </dl>
    ${r.periode_detail ? `<p class="muted" style="color:var(--muted-dark);margin-top:16px">${txt(r.periode_detail)}</p>` : ''}
  </header>
  <div class="stage-body">
    <h3>Contexte</h3><p>${txt(r.contexte)}</p>
    <h3>${r.missions?.length ? 'Missions' : 'Ma mission'}</h3>
    <ul class="mission-list">${missions.map((m, i) => {
      const target = m.ancre ? `${detail}#${m.ancre === 'commerce' ? 'etapes' : 'incidents'}` : detail;
      const inner = `<a href="${target}"><strong>${txt(m.titre)}</strong>${m.texte ? `<span>${txt(m.texte)}</span>` : ''}</a>${m.competences.length ? badges(ctx, m.competences, { link: false, tip: false, tbc: m.statut === 'a_confirmer' }) : ''}`;
      return `<li>${m.statut === 'a_confirmer' ? flag(ctx, r, `missions.${i}`, inner) : inner}</li>`;
    }).join('')}</ul>
    <h3>Compétences</h3>${realBadges(ctx, r)}
    ${r.categorie === 'pro_2A' ? '<p class="muted" style="margin-top:10px">Compétences visées, à confirmer en fin de stage.</p>' : ''}
    <h3>Bilan</h3><p>${isEmpty(r.bilan) ? '<span class="tbd">À venir.</span>' : flag(ctx, r, 'bilan', txt(r.bilan))}</p>
    <h3>Documents</h3>
    <ul class="list">
      <li>Attestation de stage : déposée sur Cyclades, présentée le jour de l'épreuve.</li>
      <li>Convention de stage : non publiée en ligne (données personnelles), présentée le jour de l'épreuve.</li>
    </ul>
    <p class="actions">${arrowLink(detail, 'Voir la fiche détaillée')}</p>
  </div>
</section>`;
  }).join('\n');
  const body = `${pageHero(ctx, { crumbs: [{ label: 'Stages' }], title: 'Stages', lead: "Mes deux périodes en milieu professionnel. Je ne suis pas en alternance : ce sont deux stages distincts. Chaque mission renvoie vers sa fiche détaillée." })}
<div class="inner">${blocks}</div>`;
  return { title: 'Stages', body, description: 'Stages de 1re et de 2e année : entreprises, missions, compétences et documents.' };
}
