import { esc, txt, flag, items, isEmpty, hasPlaceholder, onlyPlaceholder, href, badge, realBadges, badges, periode, statutPill, icon, dot, CATEGORIES, docLink } from './helpers.mjs';
import { pageHero } from './layout.mjs';
import { caseVisual } from './home.mjs';

/* ------------------------------------------------------------------ Carte */
export function card(ctx, r, opts = {}) {
  const cat = CATEGORIES[r.categorie];
  const H = opts.h || 'h3';
  return `<article class="rcard" data-cat="${r.categorie}" data-comp="${r.competences.map((c) => c.code).join(' ')}" data-years="${r._years.join(' ')}">
  <div class="rcard-top"><span class="rcard-cat">${flag(ctx, r, 'categorie', esc(cat.court))}</span>${statutPill(r.periode.statut)}</div>
  <${H} class="rcard-title"><a href="${href(ctx, `realisations/${r.id}.html`)}">${esc(r.titre)}</a></${H}>
  <p class="rcard-sub">${esc(r.sous_titre)}</p>
  <p class="rcard-resume">${txt(r.resume)}</p>
  <p class="rcard-tech">${r.technologies.slice(0, 5).map((x) => `<span class="m-badge">${esc(x)}</span>`).join('')}</p>
  <div class="rcard-foot"><span class="rcard-date mono">${flag(ctx, r, 'periode', txt(periode(r.periode)))}</span>${realBadges(ctx, r, { link: false, tip: false })}</div>
</article>`;
}

/* ------------------------------------------------------------------ Liste + filtres */
export function listPage(ctx) {
  const reals = ctx.realisations;
  const years = [...new Set(reals.flatMap((r) => r._years))].sort();
  const chip = (group, value, label, extra = '') => `<button type="button" class="chip" data-filter="${group}" data-value="${value}" aria-pressed="false"${extra}>${label}</button>`;
  const cats = Object.keys(CATEGORIES).filter((k) => reals.some((r) => r.categorie === k));
  const filters = `<div class="filters" data-filters hidden>
  <div class="fgroup" role="group" aria-labelledby="f-comp"><span class="flabel" id="f-comp">Compétence</span>${ctx.competences.map((c) => chip('c', c.code, `<span class="mono">${c.code}</span> ${esc(c.court)}`, ` title="${esc(c.titre)}"`)).join('')}</div>
  <div class="fgroup" role="group" aria-labelledby="f-cat"><span class="flabel" id="f-cat">Catégorie</span>${cats.map((k) => chip('cat', k, esc(CATEGORIES[k].court))).join('')}</div>
  <div class="fgroup" role="group" aria-labelledby="f-per"><span class="flabel" id="f-per">Période</span>${years.map((y) => chip('p', y, `<span class="mono">${y}</span>`)).join('')}</div>
  <div class="fstatus"><p class="fcount" aria-live="polite" data-count>${reals.length} réalisations</p><button type="button" class="linkbtn" data-reset hidden>Tout afficher</button></div>
</div>`;
  const body = `${pageHero(ctx, { crumbs: [{ label: 'Réalisations' }], title: 'Réalisations', lead: 'Projets de formation, stages et prestations. Filtrez par compétence pour voir tout ce qui la démontre.', meta: filters })}
<section class="inner">
  <div class="rgrid" data-results>${reals.map((r) => card(ctx, r, { h: 'h2' })).join('\n')}</div>
  <p class="empty" data-empty hidden>Aucune réalisation ne correspond à ces filtres. <button type="button" class="linkbtn" data-reset>Tout afficher</button></p>
</section>`;
  return { title: 'Réalisations', body, description: 'Toutes les réalisations de Kerem Yilmaz, filtrables par compétence du bloc 1, par catégorie et par période.' };
}

/* ------------------------------------------------------------------ Preuves */
const PREUVE_ICON = { capture: 'image', schema: 'diagram', document: 'file', code: 'code', lien: 'link' };
export function preuveFigure(ctx, r, p, i) {
  const id = `preuve-${i + 1}`;
  const caption = `<figcaption><span class="fig-what">${txt(p.legende)}</span><span class="fig-why">${txt(p.ce_que_ca_prouve)}</span>${p.competence ? badge(ctx, p.competence) : ''}</figcaption>`;
  if (p._svg) {
    return `<figure class="proof proof-wide" id="${id}"><button type="button" class="proof-media proof-svg" data-lightbox="${r.id}" data-caption="${esc(p.legende)}" aria-label="Agrandir : ${esc(p.legende)}">${p._svg}</button>${caption}</figure>`;
  }
  if (p._src) {
    return `<figure class="proof" id="${id}"><button type="button" class="proof-media" data-lightbox="${r.id}" data-caption="${esc(p.legende)}" aria-label="Agrandir : ${esc(p.legende)}"><img src="${href(ctx, p._src)}" alt="${esc(p.legende)}" width="${p._w || 1280}" height="${p._h || 800}" loading="lazy" decoding="async"></button>${caption}</figure>`;
  }
  return `<figure class="proof" id="${id}"><div class="proof-ph" role="img" aria-label="Preuve à venir : ${esc(p.legende)}">${icon(PREUVE_ICON[p.type] || 'image', '')}<span class="proof-ph-type">${esc(p.type === 'schema' ? 'Schéma' : p.type === 'code' ? 'Extrait de code' : 'Capture')} à venir</span>${ctx.dev ? `<code>${esc(p.fichier)}</code>` : ''}</div>${caption}</figure>`;
}

/* ------------------------------------------------------------------ Fiche d'incident */
function incident(ctx, inc, i) {
  const field = (label, val) => (isEmpty(val) ? '' : `<div class="inc-row"><dt>${label}</dt><dd>${txt(val)}</dd></div>`);
  let cmds = '';
  if (inc.commandes?.length) {
    const lines = inc.commandes.map((c) => `<span class="cmd"><span class="prompt" aria-hidden="true">PS&gt;</span> ${esc(c)}</span>`).join('\n');
    if (inc.commandes_a_confirmer) {
      cmds = ctx.dev
        ? `<div class="inc-row"><dt>Commandes</dt><dd><mark class="tbc" title="À confirmer avec mes vraies sorties">Commandes typiques, à confirmer avec mes vraies sorties</mark><pre class="term">${lines}</pre></dd></div>`
        : `<!-- Commandes typiques à confirmer avec mes vraies sorties : ${esc(inc.commandes.join(' | '))} -->`;
    } else cmds = `<div class="inc-row"><dt>Commandes</dt><dd><pre class="term">${lines}</pre></dd></div>`;
  }
  const rows = [field('Symptôme', inc.symptome), field('Diagnostic', inc.diagnostic), cmds, field('Cause', inc.cause), field('Solution', inc.solution), field('Risques', inc.risques), field('Vérification', inc.verification)].join('');
  const documented = [inc.symptome, inc.cause, inc.solution, inc.verification].some((x) => x && !onlyPlaceholder(x));
  return `<article class="incident" id="incident-${i}">
  <header class="inc-head"><span class="inc-dots" aria-hidden="true"><i></i><i></i><i></i></span><h3>${txt(inc.titre)}</h3></header>
  <dl class="inc-body">${documented || ctx.dev ? rows : '<div class="inc-row"><dt>État</dt><dd><span class="tbd">Fiche en cours de documentation.</span></dd></div>'}</dl>
</article>`;
}

/* ------------------------------------------------------------------ Page de détail */
export function detailPage(ctx, r, prev, next) {
  const cat = CATEGORIES[r.categorie];
  const sections = [];
  const add = (id, title, html) => { if (html) sections.push({ id, title, html }); };
  const list = (arr) => (isEmpty(arr) ? '' : `<ul class="list">${items(arr).map((x) => `<li>${txt(x)}</li>`).join('')}</ul>`);
  const steps = (arr) => (isEmpty(arr) ? '' : `<ol class="steps">${items(arr).map((x) => `<li>${txt(x)}</li>`).join('')}</ol>`);

  add('contexte', 'Contexte', r.contexte ? `<p>${txt(r.contexte)}</p>${!isEmpty(r.existant) ? `<p><strong>Existant :</strong> ${txt(r.existant)}</p>` : ''}${r.periode_detail ? `<p>${txt(r.periode_detail)}</p>` : ''}` : '');
  add('besoin', 'Besoin', r.besoin ? `<p>${txt(r.besoin)}</p>` : '');
  add('objectifs', 'Objectifs', list(r.objectifs));
  add('environnement', 'Environnement technique', `${list(r.environnement)}<p class="tags" style="margin-top:18px">${r.technologies.map((x) => `<span class="m-badge">${esc(x)}</span>`).join('')}</p>`);

  const eq = r.equipe || {};
  let team = '';
  if (eq.taille > 1) {
    const names = eq.afficher_noms ? eq.membres.map(esc).join(', ') : esc(eq.libelle_anonyme || `${eq.taille - 1} camarades`);
    team = `<p class="contrib-team">Équipe de ${eq.taille} personnes, avec ${flag(ctx, r, 'equipe.membres', names)}. Mon rôle : <strong>${flag(ctx, r, 'equipe.role_kerem', txt(eq.role_kerem))}</strong>.</p>`;
  } else if (eq.role_kerem) team = `<p class="contrib-team">Mon rôle : <strong>${txt(eq.role_kerem)}</strong>.</p>`;
  let rep = '';
  if (!isEmpty(r.repartition)) {
    const other = eq.taille > 2 ? 'Camarades' : (eq.membres?.[0] && eq.afficher_noms ? esc(eq.membres[0].split(' ')[0]) : 'Binôme');
    rep = flag(ctx, r, 'repartition', `<div class="table-wrap"><table class="tbl"><caption>Qui a fait quoi</caption><thead><tr><th scope="col">Tâche</th><th scope="col">Moi</th><th scope="col">${other}</th></tr></thead><tbody>${r.repartition.map((x) => `<tr><th scope="row">${txt(x.tache)}</th><td>${txt(x.kerem, 'à préciser') || '–'}</td><td>${txt(x.binome, 'à préciser') || '–'}</td></tr>`).join('')}</tbody></table></div>`);
  }
  add('contribution', 'Ma contribution', `<div class="contrib">${team}${flag(ctx, r, 'contribution_perso', list(r.contribution_perso))}${rep}</div>`);

  if (!isEmpty(r.missions)) {
    add('missions', 'Missions', `<ol class="missions">${r.missions.map((m, i) => `<li${m.ancre ? ` id="mission-${m.ancre}"` : ''}>${flag(ctx, r, `missions.${i}`, `<h3>${txt(m.titre)}</h3><p>${txt(m.texte)}</p>${badges(ctx, m.competences, { tbc: m.statut === 'a_confirmer' })}`)}</li>`).join('')}</ol>`);
  }

  const arch = r.architecture || {};
  let archHtml = '';
  if (r._diagramInline) archHtml += `<figure class="diagram-fig"><button type="button" class="proof-media proof-svg" data-lightbox="${r.id}-arch" data-caption="${esc(r.titre)} : schéma de synthèse" aria-label="Agrandir le schéma">${r._diagramInline}</button><figcaption>Schéma de synthèse établi à partir des éléments du projet. Cliquer pour agrandir.</figcaption></figure>`;
  else {
    const vis = caseVisual(ctx, r, 'fiche');
    if (vis) archHtml += `<figure class="diagram-fig"><div class="proof-media proof-svg" style="cursor:default">${vis}</div><figcaption>Schéma de synthèse établi à partir des éléments du projet.</figcaption></figure>`;
  }
  if (!isEmpty(arch.tableau_serveurs)) archHtml += `<div class="table-wrap"><table class="tbl"><caption>Serveurs et postes</caption><thead><tr><th scope="col">Nom</th><th scope="col">Système</th><th scope="col">Adresse IP</th><th scope="col">Rôles</th></tr></thead><tbody>${arch.tableau_serveurs.map((s) => `<tr><th scope="row" class="mono">${txt(s.nom)}</th><td>${txt(s.os)}</td><td class="mono">${txt(s.ip, 'à préciser')}</td><td>${txt(s.roles)}</td></tr>`).join('')}</tbody></table></div>`;
  if (!isEmpty(arch.plan_adressage)) archHtml += `<div class="table-wrap"><table class="tbl"><caption>Plan d'adressage et segmentation (cible)</caption><thead><tr><th scope="col">Segment</th><th scope="col">VLAN</th><th scope="col">Réseau</th><th scope="col">Accès autorisés</th></tr></thead><tbody>${arch.plan_adressage.map((s) => `<tr><th scope="row">${txt(s.segment)}</th><td class="mono">${txt(s.vlan, 'à définir')}</td><td class="mono">${txt(s.reseau, 'à définir')}</td><td>${txt(s.acces)}</td></tr>`).join('')}</tbody></table></div>`;
  if (!isEmpty(r.materiel)) archHtml += `<h3 class="sub-title">Matériel</h3>${list(r.materiel)}`;
  add('architecture', 'Architecture', archHtml);

  add('etapes', 'Étapes', steps(r.etapes));
  if (!isEmpty(r.incidents)) add('incidents', 'Incidents et résolutions', `<p class="muted">Chaque fiche suit la même démarche : symptôme, diagnostic, commandes, cause, solution, vérification.</p>${r.incidents.map((inc, i) => incident(ctx, inc, i)).join('')}`);
  add('tests', 'Tests', list(r.tests));

  let res = '';
  if (!isEmpty(r.chiffres)) res += `<dl class="figures">${r.chiffres.map((c) => `<div><dt>${txt(c.libelle)}</dt><dd>${txt(c.valeur)}</dd></div>`).join('')}</dl>`;
  res += list(r.resultats);
  if (!isEmpty(r.bilan)) res += `<h3 class="sub-title">Bilan</h3><p>${txt(r.bilan)}</p>`;
  if (!isEmpty(r.documentation)) res += `<h3 class="sub-title">Documentation</h3><p>${txt(r.documentation)}</p>`;
  add('resultats', 'Résultats', res);

  let lp = '';
  if (!isEmpty(r.livrables)) {
    lp += `<ul class="deliverables">${r.livrables.map((l) => {
      if (l.type === 'sur_demande') return `<li><span class="m-btn-off" aria-disabled="true">${esc(l.titre)}<span class="btn-meta">présentée le jour de l'épreuve</span></span></li>`;
      if (l.type === 'lien') {
        if (!l.fichier || hasPlaceholder(l.fichier)) return `<li>${flag(ctx, r, 'livrables', `<span class="m-btn-off" aria-disabled="true">${esc(l.titre)}<span class="btn-meta">${ctx.dev ? txt(l.fichier) : 'lien à venir'}</span></span>`)}</li>`;
        return `<li>${flag(ctx, r, 'livrables', `<a class="m-btn-3" href="${esc(l.fichier)}" rel="noopener"><span class="m-btn__label">${esc(l.titre)}</span></a>`)}</li>`;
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
  const crumbs = r.categorie.startsWith('pro') ? [{ label: 'Stages', path: 'stages.html' }, { label: r.titre }] : [{ label: 'Réalisations', path: 'realisations.html' }, { label: r.titre }];
  const pager = `<nav class="pager" aria-label="Autres réalisations">
    ${prev ? `<a class="pager-prev" href="${href(ctx, `realisations/${prev.id}.html`)}"><span class="pager-k">Réalisation précédente</span><span class="pager-t">${esc(prev.titre)}</span></a>` : '<span></span>'}
    ${next ? `<a class="pager-next" href="${href(ctx, `realisations/${next.id}.html`)}"><span class="pager-k">Réalisation suivante</span><span class="pager-t">${esc(next.titre)}</span></a>` : '<span></span>'}
  </nav>`;
  const ent = r.entreprise;
  const meta = `<span class="m-badge">${flag(ctx, r, 'categorie', esc(cat.label))}</span>${statutPill(r.periode.statut)}<span class="mono">${flag(ctx, r, 'periode', txt(periode(r.periode)))}</span>${realBadges(ctx, r)}`;
  const lead = `${esc(r.sous_titre)}<br><span style="font-size:.8em">${flag(ctx, r, 'cadre', txt(r.cadre))}${ent ? ` · ${esc(ent.nom)}, ${esc(ent.lieu)} · Tuteur : ${esc(ent.tuteur)}` : ''}</span>`;
  const body = `${pageHero(ctx, { crumbs, title: r.titre, lead, meta })}
<div class="inner"><div class="detail-grid">
  ${toc}
  <div class="detail-body">
    ${sections.map((s) => `<section class="dsec${s.id === 'contribution' ? ' dsec-contrib' : ''}" id="${s.id}" aria-labelledby="${s.id}-h"><h2 id="${s.id}-h">${dot(s.title)}</h2>${s.html}</section>`).join('\n')}
    ${pager}
  </div>
</div></div>`;
  return { title: r.titre, body, description: `${r.titre} : ${r.sous_titre}.` };
}
