import { realBadges, esc, txt, flag, href, icon, badges, periode, statutPill, isEmpty } from './helpers.mjs';
import { breadcrumb } from './layout.mjs';

export function stagesPage(ctx) {
  const stages = ctx.realisations.filter((r) => r.categorie === 'pro_1A' || r.categorie === 'pro_2A')
    .sort((a, b) => a.categorie.localeCompare(b.categorie));

  const blocks = stages.map((r) => {
    const e = r.entreprise;
    const detail = href(ctx, `realisations/${r.id}.html`);
    const missions = (r.missions?.length ? r.missions : r.objectifs.map((o) => ({ titre: o, texte: '', competences: [] })));
    return `<section class="stage" id="${r.id}" aria-labelledby="${r.id}-h">
  <header class="stage-head">
    <p class="stage-k">${r.categorie === 'pro_1A' ? 'Stage de 1re année' : 'Stage de 2e année'} ${statutPill(r.periode.statut)}</p>
    <h2 id="${r.id}-h">${esc(e.nom)}</h2>
    <dl class="facts">
      <div><dt>Lieu</dt><dd>${esc(e.lieu)}</dd></div>
      <div><dt>Activité</dt><dd>${esc(e.activite)}</dd></div>
      <div><dt>Période</dt><dd class="mono">${flag(ctx, r, 'periode', txt(periode(r.periode)))}</dd></div>
      <div><dt>Tuteur</dt><dd>${esc(e.tuteur)}</dd></div>
    </dl>
  </header>
  <div class="stage-body">
    <h3>Contexte</h3>
    <p>${txt(r.contexte)}</p>
    <h3>${r.missions?.length ? 'Missions' : 'Objectifs'}</h3>
    <ul class="mission-list">${missions.map((m, i) => {
      const target = m.ancre ? `${detail}#${m.ancre === 'commerce' ? 'etapes' : 'incidents'}` : detail;
      const inner = `<a href="${target}"><strong>${txt(m.titre)}</strong>${m.texte ? `<span>${txt(m.texte)}</span>` : ''}</a>${m.competences.length ? badges(ctx, m.competences, { link: false, tbc: m.statut === 'a_confirmer' }) : ''}`;
      return `<li>${m.statut === 'a_confirmer' ? flag(ctx, r, `missions.${i}`, inner) : inner}</li>`;
    }).join('')}</ul>
    <h3>Compétences</h3>
    ${realBadges(ctx, r)}
    ${r.categorie === 'pro_2A' ? '<p class="muted">Compétences visées, à confirmer en fin de stage.</p>' : ''}
    <h3>Bilan</h3>
    <p>${isEmpty(r.bilan) ? 'À venir.' : txt(r.bilan)}</p>
    <h3>Documents</h3>
    <ul class="list">
      <li>Attestation de stage : déposée sur Cyclades, disponible sur demande et présentée le jour de l'épreuve.</li>
      <li>Convention de stage : non publiée en ligne (données personnelles), présentée le jour de l'épreuve.</li>
    </ul>
    <p><a class="btn btn-ghost" href="${detail}">Voir la fiche détaillée ${icon('arrow', 16)}</a></p>
  </div>
</section>`;
  }).join('\n');

  const body = `
<section class="wrap page-head">
  ${breadcrumb(ctx, [{ label: 'Stages' }])}
  <h1>Stages</h1>
  <p class="lead">Mes deux périodes en milieu professionnel. Chaque mission renvoie vers sa fiche détaillée.</p>
  <p class="muted">Je ne suis pas en alternance : ce sont deux stages distincts.</p>
</section>
<div class="wrap stages">${blocks}</div>`;
  return { title: 'Stages', body, description: 'Stages de 1re et de 2e année : entreprises, missions, compétences et documents.' };
}
