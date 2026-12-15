import { realBadges, esc, txt, flag, isTbc, isEmpty, hasPlaceholder, href, badge, badges, periode, statutPill, icon, CATEGORIES, docLink } from './helpers.mjs';
import { breadcrumb } from './layout.mjs';

/* ------------------------------------------------------------------ Carte */
export function card(ctx, r, opts = {}) {
  const cat = CATEGORIES[r.categorie];
  const codes = r.competences.map((c) => c.code);
  const years = r._years.join(' ');
  const tbcCodes = r._tbcComps;
  const H = opts.h || 'h3';
  return `<article class="card rcard" data-cat="${r.categorie}" data-comp="${codes.join(' ')}" data-years="${years}">
  <div class="rcard-top">
    <span class="rcard-cat">${esc(cat.court)}</span>
    ${statutPill(r.periode.statut)}
  </div>
  <${H} class="rcard-title"><a class="stretch" href="${href(ctx, `realisations/${r.id}.html`)}">${esc(r.titre)}</a></${H}>
  <p class="rcard-sub">${esc(r.sous_titre)}</p>
  <p class="rcard-resume">${txt(r.resume)}</p>
  <p class="rcard-tech">${r.technologies.slice(0, 5).map((x) => `<span>${esc(x)}</span>`).join('')}</p>
  <div class="rcard-foot">
    <span class="rcard-date mono">${flag(ctx, r, 'periode', txt(periode(r.periode)))}</span>
    <span class="badges">${codes.map((c) => badge(ctx, c, { link: false, tbc: tbcCodes.includes(c) })).join('')}</span>
  </div>
</article>`;
}

/* ------------------------------------------------------------------ Liste + filtres */
export function listPage(ctx) {
  const reals = ctx.realisations;
  const years = [...new Set(reals.flatMap((r) => r._years))].sort();
  const chip = (group, value, label, extra = '') => `<button type="button" class="chip" data-filter="${group}" data-value="${value}" aria-pressed="false"${extra}>${label}</button>`;
  const catsUsed = Object.keys(CATEGORIES).filter((k) => reals.some((r) => r.categorie === k));

  const filters = `<div class="filters" data-filters hidden>
  <div class="fgroup" role="group" aria-labelledby="f-comp">
    <span class="flabel" id="f-comp">Compétence</span>
    ${ctx.competences.map((c) => chip('c', c.code, `<span class="mono">${c.code}</span> ${esc(c.court)}`, ` title="${esc(c.titre)}"`)).join('')}
  </div>
  <div class="fgroup" role="group" aria-labelledby="f-cat">
    <span class="flabel" id="f-cat">Catégorie</span>
    ${catsUsed.map((k) => chip('cat', k, esc(CATEGORIES[k].court))).join('')}
  </div>
  <div class="fgroup" role="group" aria-labelledby="f-per">
    <span class="flabel" id="f-per">Période</span>
    ${years.map((y) => chip('p', y, `<span class="mono">${y}</span>`)).join('')}
  </div>
  <div class="fstatus">
    <p class="fcount" aria-live="polite" data-count>${reals.length} réalisations</p>
    <button type="button" class="linkbtn" data-reset hidden>Tout afficher</button>
  </div>
</div>`;

  const body = `
<section class="wrap page-head">
  ${breadcrumb(ctx, [{ label: 'Réalisations' }])}
  <h1>Réalisations</h1>
  <p class="lead">Projets de formation, stages et prestations. Filtrez par compétence pour voir tout ce qui la démontre.</p>
  ${filters}
</section>
<section class="wrap">
  <div class="grid-cards" data-results>
    ${reals.map((r) => card(ctx, r, { h: 'h2' })).join('\n')}
  </div>
  <p class="empty" data-empty hidden>Aucune réalisation ne correspond à ces filtres. <button type="button" class="linkbtn" data-reset>Tout afficher</button></p>
</section>`;
  return { title: 'Réalisations', body, description: 'Toutes les réalisations de Kerem Yilmaz, filtrables par compétence du bloc 1, par catégorie et par période.' };
}

/* ------------------------------------------------------------------ Preuves */
const PREUVE_ICON = { capture: 'image', schema: 'diagram', document: 'file', code: 'code', lien: 'link' };

export function preuveFigure(ctx, r, p, i) {
  const id = `preuve-${i + 1}`;
  const caption = `<figcaption>
    <span class="fig-what">${txt(p.legende)}</span>
    <span class="fig-why">${txt(p.ce_que_ca_prouve)}</span>
    ${p.competence ? badge(ctx, p.competence) : ''}
  </figcaption>`;
  if (p._diagram) {
    return `<figure class="proof" id="${id}">
  <button type="button" class="proof-media proof-svg" data-lightbox="${r.id}" data-caption="${esc(p.legende)}" aria-label="Agrandir : ${esc(p.legende)}">${p._diagram}</button>
  ${caption}
</figure>`;
  }
  if (p._src) {
    return `<figure class="proof" id="${id}">
  <button type="button" class="proof-media${p.type === 'schema' ? ' proof-diagram' : ''}" data-lightbox="${r.id}" data-caption="${esc(p.legende)}" aria-label="Agrandir : ${esc(p.legende)}"><img src="${href(ctx, p._src)}" alt="${esc(p.legende)}" width="${p._w || 1280}" height="${p._h || 800}" loading="lazy" decoding="async"></button>
  ${caption}
</figure>`;
  }
  return `<figure class="proof proof-missing" id="${id}">
  <div class="proof-ph" role="img" aria-label="Preuve à venir : ${esc(p.legende)}">
    ${icon(PREUVE_ICON[p.type] || 'image', 28)}
    <span class="proof-ph-type">${esc(p.type)} à venir</span>
    <code>${esc(p.fichier)}</code>
  </div>
  ${caption}
</figure>`;
}

/* ------------------------------------------------------------------ Incident (fiche terminal) */
function incident(ctx, inc, i) {
  const field = (label, val) => (isEmpty(val) ? '' : `<div class="inc-row"><dt>${label}</dt><dd>${txt(val)}</dd></div>`);
  let cmds = '';
  if (inc.commandes?.length) {
    const lines = inc.commandes.map((c) => `<span class="cmd"><span class="prompt" aria-hidden="true">PS&gt;</span> ${esc(c)}</span>`).join('\n');
    if (inc.commandes_a_confirmer) {
      // Commandes typiques proposées : visibles en mode dev seulement, en commentaire HTML en production.
      cmds = ctx.dev
        ? `<div class="inc-row"><dt>Commandes</dt><dd><mark class="tbc" title="À confirmer avec mes vraies sorties">Commandes typiques, à confirmer avec mes vraies sorties</mark><pre class="term">${lines}</pre></dd></div>`
        : `<!-- Commandes typiques à confirmer avec mes vraies sorties : ${esc(inc.commandes.join(' | '))} -->`;
    } else {
      cmds = `<div class="inc-row"><dt>Commandes</dt><dd><pre class="term">${lines}</pre></dd></div>`;
    }
  }
  return `<article class="incident" id="incident-${i}">
  <header class="inc-head"><span class="inc-dots" aria-hidden="true"><i></i><i></i><i></i></span><h3>${txt(inc.titre)}</h3></header>
  <dl class="inc-body">
    ${field('Symptôme', inc.symptome)}
    ${field('Diagnostic', inc.diagnostic)}
    ${cmds}
    ${field('Cause', inc.cause)}
    ${field('Solution', inc.solution)}
    ${field('Risques', inc.risques)}
    ${field('Vérification', inc.verification)}
  </dl>
</article>`;
}

/* ------------------------------------------------------------------ Page de détail */
export function detailPage(ctx, r, prev, next) {
  const cat = CATEGORIES[r.categorie];
  const sections = [];
  const add = (id, title, html) => { if (html) sections.push({ id, title, html }); };
  const list = (arr, cls = 'list') => (isEmpty(arr) ? '' : `<ul class="${cls}">${arr.map((x) => `<li>${txt(x)}</li>`).join('')}</ul>`);
  const olist = (arr) => (isEmpty(arr) ? '' : `<ol class="steps">${arr.map((x) => `<li>${txt(x)}</li>`).join('')}</ol>`);

  add('contexte', 'Contexte', r.contexte ? `<p>${txt(r.contexte)}</p>${r.existant ? `<p><strong>Existant :</strong> ${txt(r.existant)}</p>` : ''}` : '');
  add('besoin', 'Besoin', r.besoin ? `<p>${txt(r.besoin)}</p>` : '');
  add('objectifs', 'Objectifs', list(r.objectifs));
  const env = [...(r.environnement || [])];
  add('environnement', 'Environnement technique', (env.length || r.technologies.length) ? `${list(env)}<p class="tags">${r.technologies.map((x) => `<span>${esc(x)}</span>`).join('')}</p>` : '');

  // Contribution personnelle
  const eq = r.equipe || {};
  let team = '';
  if (eq.taille > 1) {
    const names = eq.afficher_noms ? eq.membres.map(esc).join(', ') : esc(eq.libelle_anonyme || `${eq.taille - 1} camarades`);
    team = `<p class="contrib-team">Équipe de ${eq.taille} personnes, avec ${flag(ctx, r, 'equipe.membres', names)}. Mon rôle : <strong>${flag(ctx, r, 'equipe.role_kerem', txt(eq.role_kerem))}</strong>.</p>`;
  } else if (eq.role_kerem) {
    team = `<p class="contrib-team">Mon rôle : <strong>${txt(eq.role_kerem)}</strong>.</p>`;
  }
  let rep = '';
  if (!isEmpty(r.repartition)) {
    const other = eq.taille > 2 ? 'Camarades' : 'Binôme';
    rep = `<div class="table-wrap"><table class="tbl">
      <caption>Répartition des tâches</caption>
      <thead><tr><th scope="col">Tâche</th><th scope="col">Moi</th><th scope="col">${other}</th></tr></thead>
      <tbody>${r.repartition.map((x) => `<tr><th scope="row">${txt(x.tache)}</th><td>${txt(x.kerem) || '–'}</td><td>${txt(x.binome) || '–'}</td></tr>`).join('')}</tbody>
    </table></div>`;
    rep = flag(ctx, r, 'repartition', rep);
  }
  add('contribution', 'Ma contribution personnelle', `<div class="contrib">${team}${flag(ctx, r, 'contribution_perso', list(r.contribution_perso, 'list list-check'))}${rep}</div>`);

  // Missions (stages)
  if (!isEmpty(r.missions)) {
    add('missions', 'Missions', `<ol class="missions">${r.missions.map((m, i) => {
      const tbc = m.statut === 'a_confirmer';
      const inner = `<h3>${txt(m.titre)}</h3><p>${txt(m.texte)}</p>${badges(ctx, m.competences, { tbc })}`;
      return `<li${m.ancre ? ` data-anchor="${m.ancre}"` : ''}>${flag(ctx, r, `missions.${i}`, inner)}</li>`;
    }).join('')}</ol>`);
  }

  // Architecture
  const arch = r.architecture || {};
  let archHtml = '';
  if (r._diagramInline) archHtml += `<figure class="diagram-fig"><button type="button" class="proof-media proof-svg" data-lightbox="${r.id}-arch" data-caption="${esc(r.titre)} : schéma de synthèse" aria-label="Agrandir le schéma">${r._diagramInline}</button><figcaption>Schéma de synthèse établi à partir des éléments du projet.</figcaption></figure>`;
  if (!isEmpty(arch.tableau_serveurs)) {
    archHtml += `<div class="table-wrap"><table class="tbl tbl-servers">
      <caption>Serveurs et postes</caption>
      <thead><tr><th scope="col">Nom</th><th scope="col">Système</th><th scope="col">Adresse IP</th><th scope="col">Rôles</th></tr></thead>
      <tbody>${arch.tableau_serveurs.map((s) => `<tr><th scope="row" class="mono">${txt(s.nom)}</th><td>${txt(s.os)}</td><td class="mono">${txt(s.ip)}</td><td>${txt(s.roles)}</td></tr>`).join('')}</tbody>
    </table></div>`;
  }
  if (!isEmpty(arch.plan_adressage)) {
    archHtml += `<div class="table-wrap"><table class="tbl">
      <caption>Plan d'adressage et segmentation (cible)</caption>
      <thead><tr><th scope="col">Segment</th><th scope="col">VLAN</th><th scope="col">Réseau</th><th scope="col">Accès autorisés</th></tr></thead>
      <tbody>${arch.plan_adressage.map((s) => `<tr><th scope="row">${txt(s.segment)}</th><td class="mono">${txt(s.vlan)}</td><td class="mono">${txt(s.reseau)}</td><td>${txt(s.acces)}</td></tr>`).join('')}</tbody>
    </table></div>`;
  }
  if (!isEmpty(r.materiel)) archHtml += `<h3 class="h-sub">Matériel</h3>${list(r.materiel)}`;
  if (!isEmpty(r.arborescence) && !r._diagramInline) archHtml += `<pre class="term">${r.arborescence.map(esc).join('\n')}</pre>`;
  add('architecture', 'Architecture', archHtml);

  add('etapes', 'Étapes', olist(r.etapes));
  if (!isEmpty(r.incidents)) {
    add('incidents', 'Incidents et résolutions', `<p class="muted">Chaque fiche suit la même démarche : symptôme, diagnostic, commandes, cause, solution, vérification.</p>${r.incidents.map((inc, i) => incident(ctx, inc, i)).join('')}`);
  }
  add('tests', 'Tests', list(r.tests, 'list list-check'));

  let res = '';
  if (!isEmpty(r.chiffres)) res += `<dl class="figures">${r.chiffres.map((c) => `<div><dt>${txt(c.libelle)}</dt><dd class="mono">${txt(c.valeur)}</dd></div>`).join('')}</dl>`;
  res += list(r.resultats);
  if (r.bilan) res += `<h3 class="h-sub">Bilan</h3><p>${txt(r.bilan)}</p>`;
  if (r.documentation) res += `<h3 class="h-sub">Documentation</h3><p>${txt(r.documentation)}</p>`;
  add('resultats', 'Résultats', res);

  // Livrables et preuves
  let lp = '';
  if (!isEmpty(r.livrables)) {
    lp += `<ul class="deliverables">${r.livrables.map((l) => {
      if (l.type === 'sur_demande') return `<li><span class="btn btn-disabled" aria-disabled="true">${icon('lock', 16)}<span>${esc(l.titre)}</span><span class="btn-meta">disponible sur demande, présentée le jour de l'épreuve</span></span></li>`;
      if (l.type === 'lien') {
        if (hasPlaceholder(l.fichier) || !l.fichier) return `<li>${flag(ctx, r, 'livrables', `<span class="btn btn-disabled" aria-disabled="true">${icon('link', 16)}<span>${esc(l.titre)}</span><span class="btn-meta">${txt(l.fichier || 'lien à venir')}</span></span>`)}</li>`;
        return `<li>${flag(ctx, r, 'livrables', `<a class="btn btn-ghost" href="${esc(l.fichier)}" rel="noopener">${icon('external', 16)}<span>${esc(l.titre)}</span></a>`)}</li>`;
      }
      return `<li>${docLink(ctx, l.fichier, l.titre)}</li>`;
    }).join('')}</ul>`;
  }
  if (!isEmpty(r.preuves)) lp += `<div class="proofs">${r.preuves.map((p, i) => preuveFigure(ctx, r, p, i)).join('')}</div>`;
  add('preuves', 'Livrables et preuves', lp);

  add('competences', 'Compétences mobilisées', `<ul class="comp-just">${r.competences.map((c) => {
    const tbc = r._tbcComps.includes(c.code);
    const inner = `${badge(ctx, c.code, { tbc })}<div><p class="cj-title">${esc(ctx.competencesByCode[c.code].titre)}</p><p>${txt(c.justification)}</p></div>`;
    return `<li>${tbc ? flag(ctx, { statut_faits: { x: 'a_confirmer' }, notes_statut: { x: r.notes_statut?.[`competences.${c.code}`] || r.notes_statut?.competences || 'À confirmer' } }, 'x', inner) : inner}</li>`;
  }).join('')}</ul>`);

  const toc = `<nav class="toc" aria-label="Sommaire de la fiche"><p class="toc-title">Sur cette page</p><ol>${sections.map((s) => `<li><a href="#${s.id}">${s.title}</a></li>`).join('')}</ol></nav>`;
  const crumbs = r.categorie.startsWith('pro')
    ? [{ label: 'Stages', path: 'stages.html' }, { label: r.titre }]
    : [{ label: 'Réalisations', path: 'realisations.html' }, { label: r.titre }];

  const pager = `<nav class="pager" aria-label="Autres réalisations">
    ${prev ? `<a class="pager-prev" href="${href(ctx, `realisations/${prev.id}.html`)}"><span class="pager-k">Précédente</span><span class="pager-t">${esc(prev.titre)}</span></a>` : '<span></span>'}
    ${next ? `<a class="pager-next" href="${href(ctx, `realisations/${next.id}.html`)}"><span class="pager-k">Suivante</span><span class="pager-t">${esc(next.titre)}</span></a>` : '<span></span>'}
  </nav>`;

  const ent = r.entreprise;
  const body = `
<div class="wrap detail-head">
  ${breadcrumb(ctx, crumbs)}
  <div class="dh-meta">
    <span class="rcard-cat">${flag(ctx, r, 'categorie', esc(cat.label))}</span>
    ${statutPill(r.periode.statut)}
    <span class="mono dh-date">${flag(ctx, r, 'periode', txt(periode(r.periode)))}</span>
  </div>
  <h1>${esc(r.titre)}</h1>
  <p class="lead">${esc(r.sous_titre)}</p>
  <p class="dh-cadre">${flag(ctx, r, 'cadre', txt(r.cadre))}${ent ? ` · ${esc(ent.nom)}, ${esc(ent.lieu)} · Tuteur : ${esc(ent.tuteur)}` : ''}</p>
  ${realBadges(ctx, r)}
</div>
<div class="wrap detail-grid">
  ${toc}
  <div class="detail-body">
    ${sections.map((s) => `<section class="dsec${s.id === 'contribution' ? ' dsec-contrib' : ''}" id="${s.id}" aria-labelledby="${s.id}-h"><h2 id="${s.id}-h">${s.title}</h2>${s.html}</section>`).join('\n')}
    ${pager}
  </div>
</div>`;
  return { title: r.titre, body, description: `${r.titre} : ${r.sous_titre}. ${r.resume}` };
}
