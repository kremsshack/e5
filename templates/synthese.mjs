import { esc, txt, flag, href, icon, docLink, CATEGORIES } from './helpers.mjs';
import { breadcrumb } from './layout.mjs';

const GROUPS = [
  { key: 'formation', label: 'Réalisations en cours de formation' },
  { key: 'pro_1A', label: 'Réalisations en milieu professionnel, 1re année' },
  { key: 'pro_2A', label: 'Réalisations en milieu professionnel, 2e année' },
  { key: 'perso', label: 'À classer (catégorie à valider avec le formateur)' },
];

export function matrixTable(ctx, { compact = false, linkBase } = {}) {
  const comps = ctx.competences;
  const base = linkBase ?? href(ctx, '');
  const head = `<thead><tr><th scope="col" class="mx-real">Réalisation</th>${compact ? '' : '<th scope="col" class="mx-date">Période</th>'}${comps.map((c) => `<th scope="col" class="mx-c"><a href="${base}realisations.html?c=${c.code}" title="${esc(c.titre)}"><span class="mono">${c.code}</span>${compact ? '' : `<span class="mx-cl">${esc(c.court)}</span>`}</a></th>`).join('')}${compact ? '' : '<th scope="col" class="mx-docs">Documents</th>'}</tr></thead>`;
  const groups = GROUPS.map((g) => {
    const rows = ctx.matrix.filter((m) => m.group === g.key);
    if (!rows.length) return '';
    return `<tbody><tr class="mx-group"><th colspan="${compact ? comps.length + 1 : comps.length + 3}" scope="colgroup">${esc(g.label)}</th></tr>${rows.map((m) => {
      const cells = comps.map((c) => {
        if (!m.comps.includes(c.code)) return '<td class="mx-cell"><span class="sr">non</span></td>';
        const tbc = m.tbcComps.includes(c.code);
        return `<td class="mx-cell mx-on${tbc ? ' mx-tbc' : ''}"><span class="mx-mark" aria-hidden="true"></span><span class="sr">${tbc ? 'oui, à confirmer' : 'oui'}</span></td>`;
      }).join('');
      const docs = compact ? '' : `<td class="mx-docs">${m.docs || '<span class="muted">–</span>'}</td>`;
      return `<tr class="mx-row"><th scope="row" class="mx-real"><a href="${base}${m.path}">${esc(m.titre)}</a></th>${compact ? '' : `<td class="mx-date mono">${m.periode}</td>`}${cells}${docs}</tr>`;
    }).join('')}</tbody>`;
  }).join('');
  const foot = `<tfoot><tr><th scope="row">Couverture</th>${compact ? '' : '<td></td>'}${comps.map((c) => {
    const n = ctx.coverage[c.code] || 0;
    return `<td class="mx-cov${n < 2 ? ' mx-low' : ''}"><span class="mono">${n}</span></td>`;
  }).join('')}${compact ? '' : '<td></td>'}</tr></tfoot>`;
  return `<table class="matrix${compact ? ' matrix-compact' : ''}"><caption class="sr">Réalisations et compétences du bloc 1 qu'elles mobilisent</caption>${head}${groups}${foot}</table>`;
}

export function synthesePage(ctx) {
  const body = `
<section class="wrap page-head">
  ${breadcrumb(ctx, [{ label: 'Synthèse' }])}
  <h1>Tableau de synthèse</h1>
  <p class="lead">Chaque ligne est une réalisation, chaque colonne une compétence du bloc 1. Cliquez sur une ligne pour ouvrir la réalisation, sur une colonne pour voir toutes les réalisations d'une compétence.</p>
  <div class="notice">
    ${icon('file', 18)}
    <p><strong>Version de consultation.</strong> Le document officiel est le tableau de synthèse au format .xlsx (annexe VI-1), déposé avec le dossier.</p>
  </div>
  <div class="actions">
    ${docLink(ctx, ctx.docs.tableauXlsx, 'Tableau officiel', { cls: 'btn-accent' })}
    ${docLink(ctx, ctx.docs.tableauPdf, 'Version PDF')}
  </div>
</section>
<section class="wrap block">
  <div class="table-wrap matrix-wrap" tabindex="0" role="region" aria-label="Matrice réalisations et compétences (défilement horizontal possible)">
    ${matrixTable(ctx)}
  </div>
  <p class="muted mx-legend"><span class="mx-key"><span class="mx-mark"></span> compétence mobilisée</span>${ctx.dev ? '<span class="mx-key mx-tbc"><span class="mx-mark"></span> à confirmer</span>' : ''}</p>
  ${ctx.coverageWarnings.length ? `<p class="muted">${ctx.coverageWarnings.map(esc).join(' ')}</p>` : '<p class="muted">Les six compétences sont couvertes, chacune par au moins deux réalisations.</p>'}
</section>`;
  return { title: 'Synthèse', body, description: 'Matrice des réalisations et des compétences B1.1 à B1.6, version de consultation du tableau de synthèse E5.' };
}

export { GROUPS };
void CATEGORIES; void txt; void flag;
