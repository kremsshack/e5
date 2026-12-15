import { esc, href, docLink, dot } from './helpers.mjs';
import { pageHero } from './layout.mjs';

export const GROUPS = [
  { key: 'formation', label: 'Réalisations en cours de formation' },
  { key: 'pro_1A', label: 'Réalisations en milieu professionnel, 1re année' },
  { key: 'pro_2A', label: 'Réalisations en milieu professionnel, 2e année' },
  { key: 'perso', label: 'À classer (catégorie à valider avec le formateur)' },
];

export function matrixTable(ctx, { compact = false, linkBase } = {}) {
  const comps = ctx.competences;
  const base = linkBase ?? href(ctx, '');
  const span = compact ? comps.length + 1 : comps.length + 3;
  const head = `<thead><tr><th scope="col" class="mx-real">Réalisation</th>${compact ? '' : '<th scope="col" class="mx-date">Période</th>'}${comps.map((c) => `<th scope="col" class="mx-c"><a href="${base}realisations.html?c=${c.code}" title="${esc(c.titre)}"><span class="mono">${c.code}</span>${compact ? '' : `<span class="mx-cl">${esc(c.court)}</span>`}</a></th>`).join('')}${compact ? '' : '<th scope="col" class="mx-docs">Documents</th>'}</tr></thead>`;
  const groups = GROUPS.map((g) => {
    const rows = ctx.matrix.filter((m) => m.group === g.key);
    if (!rows.length) return '';
    return `<tbody><tr class="mx-group"><th colspan="${span}" scope="colgroup">${esc(g.label)}</th></tr>${rows.map((m) => {
      const cells = comps.map((c) => {
        if (!m.comps.includes(c.code)) return '<td class="mx-cell"><span class="sr">non</span></td>';
        const tbc = m.tbcComps.includes(c.code);
        return `<td class="mx-cell${tbc ? ' mx-tbc' : ''}"><span class="mx-mark" aria-hidden="true"></span><span class="sr">${tbc ? 'oui, à confirmer' : 'oui'}</span></td>`;
      }).join('');
      return `<tr class="mx-row"><th scope="row" class="mx-real"><a href="${base}${m.path}">${esc(compact ? m.court : m.titre)}</a></th>${compact ? '' : `<td class="mx-date mono">${m.periode}</td>`}${cells}${compact ? '' : `<td class="mx-docs">${m.docs || '–'}</td>`}</tr>`;
    }).join('')}</tbody>`;
  }).join('');
  const foot = `<tfoot><tr><th scope="row">Réalisations confirmées</th>${compact ? '' : '<td></td>'}${comps.map((c) => `<td class="mx-cov">${ctx.coverage[c.code] || 0}</td>`).join('')}${compact ? '' : '<td></td>'}</tr></tfoot>`;
  return `<table class="matrix${compact ? ' matrix-compact' : ''}"><caption class="sr">Réalisations et compétences du bloc 1 qu'elles mobilisent</caption>${head}${groups}${foot}</table>`;
}

export function synthesePage(ctx) {
  const meta = `<div class="actions" style="margin-top:0">${docLink(ctx, ctx.docs.tableauXlsx, 'Tableau officiel', { cls: 'm-btn' })}${docLink(ctx, ctx.docs.tableauPdf, 'Version PDF', { cls: 'm-btn-3' })}</div>
  <div class="notice"><strong>Version de consultation.</strong><span style="color:var(--muted-dark)">Le document officiel est le tableau de synthèse au format .xlsx (annexe VI-1), déposé avec le dossier.</span></div>`;
  const body = `${pageHero(ctx, { crumbs: [{ label: 'Synthèse' }], title: 'Synthèse', lead: "Chaque ligne est une réalisation, chaque colonne une compétence du bloc 1. Cliquez sur une ligne pour ouvrir la réalisation, sur une colonne pour voir tout ce qui démontre une compétence.", meta })}
<section class="inner">
  <h2 class="section-title">${dot('Réalisations × compétences')}</h2>
  <div class="table-wrap matrix-wrap" tabindex="0" role="region" aria-label="Matrice des réalisations et des compétences (défilement horizontal possible)">${matrixTable(ctx)}</div>
  <p class="mx-legend"><span class="mx-key"><span class="mx-mark"></span> compétence mobilisée</span><span class="mx-key mx-tbc"><span class="mx-mark"></span> à confirmer (stage en cours)</span></p>
  <p class="muted" style="margin-top:14px">${ctx.coverageWarnings.length ? ctx.coverageWarnings.map(esc).join(' ') : 'Les six compétences sont couvertes, chacune par au moins deux réalisations confirmées.'}</p>
</section>`;
  return { title: 'Synthèse', body, description: 'Matrice des réalisations et des compétences B1.1 à B1.6, version de consultation du tableau de synthèse E5.' };
}
