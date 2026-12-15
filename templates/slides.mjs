// Diaporama E5 : généré à partir de presentation-e5.json et des mêmes données que le site.
import { esc, txt, flag, icon, badge, periode, CATEGORIES } from './helpers.mjs';
import { matrixTable } from './synthese.mjs';
import { parcusSvg, ifideSvg } from './diagrams.mjs';

const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

function detailLink(r) {
  return `<a class="s-link" href="../realisations/${r.id}.html">Voir la fiche détaillée ${icon('external', 16)}</a>`;
}

function strip(s, max = 220) {
  if (!s) return '';
  const clean = String(s);
  return clean.length > max ? `${clean.slice(0, clean.lastIndexOf(' ', max))}…` : clean;
}

const RENDER = {
  titre(ctx) {
    const p = ctx.profil;
    return `<div class="s-title">
  <span class="mono-mark xl" aria-hidden="true">${esc(p.monogramme)}</span>
  <p class="s-kicker">${esc(p.formation)} · session ${esc(p.session)}</p>
  <h1>${esc(p.nom_affiche)}</h1>
  <p class="s-sub">Épreuve E5 : Support et mise à disposition de services informatiques</p>
  <p class="s-meta">${esc(p.ecole)}</p>
</div>`;
  },

  parcours(ctx) {
    const p = ctx.profil;
    return `<h2 class="s-h">Qui je suis</h2>
<ol class="s-tl">${p.parcours.map((e) => `<li class="s-tl-${e.etat}"><span class="mono">${esc(e.date)}</span><strong>${esc(e.titre)}</strong></li>`).join('')}</ol>
<div class="s-cols">
  <div><h3>Projet professionnel</h3><p>${esc(p.projet_pro.resume)}</p></div>
  <div><h3>Certifications visées <span class="s-note">(objectifs)</span></h3><p class="s-chips">${p.projet_pro.certifications_visees.map((c) => `<span${c.etat === 'En préparation' ? ' class="on"' : ''}>${esc(c.nom)}</span>`).join('')}</p></div>
</div>`;
  },

  matrice(ctx) {
    return `<h2 class="s-h">Vue d'ensemble : les six compétences sont couvertes</h2>
<div class="s-matrix">${matrixTable(ctx, { compact: true, linkBase: '../' })}</div>
<p class="s-foot">Version de consultation. Le document officiel est le tableau de synthèse .xlsx.</p>`;
  },

  projet(ctx, s) {
    const r = ctx.realById[s.realisation];
    const cat = CATEGORIES[r.categorie];
    let visual = '';
    if (r.id === 'ap2-parcus') visual = parcusSvg(r);
    else if (r.id === 'ap3-ifide') visual = ifideSvg(r);
    else if (r.missions?.length) {
      visual = `<ul class="s-missions">${r.missions.slice(0, 4).map((m, i) => `<li>${flag(ctx, r, `missions.${i}`, `<strong>${txt(m.titre)}</strong><span>${txt(strip(m.texte, 150))}</span>`)}</li>`).join('')}</ul>`;
    } else if (r.architecture?.plan_adressage?.length) {
      visual = `<div class="s-segments">${r.architecture.plan_adressage.map((x) => `<div><strong>${esc(x.segment)}</strong><span>${esc(x.acces)}</span></div>`).join('')}</div>`;
    }
    const contrib = r.contribution_perso.filter((x) => !/\[À/.test(x)).slice(0, 2);
    const results = r.chiffres?.length
      ? `<dl class="s-figs">${r.chiffres.map((c) => `<div><dd class="mono">${esc(c.valeur)}</dd><dt>${esc(c.libelle)}</dt></div>`).join('')}</dl>`
      : `<ul class="s-list">${r.resultats.slice(0, 1).map((x) => `<li>${txt(x)}</li>`).join('')}</ul>`;
    return `<div class="s-proj">
  <div class="s-proj-text">
    <p class="s-kicker">${esc(cat.court)} · <span class="mono">${txt(periode(r.periode))}</span></p>
    <h2 class="s-h">${esc(r.titre)}</h2>
    <p class="s-lead">${esc(r.sous_titre)}</p>
    <h3>Besoin</h3><p>${txt(strip(r.besoin, 170))}</p>
    <div class="s-contrib"><h3>Ma contribution${r.equipe?.role_kerem ? ` · ${esc(r.equipe.role_kerem)}` : ''}</h3>
      ${contrib.length ? `<ul class="s-list">${contrib.map((x) => `<li>${txt(strip(x, 95))}</li>`).join('')}</ul>` : '<p><span class="ph">[À COMPLÉTER]</span></p>'}
    </div>
    ${results}
    <div class="s-row">${`<span class="badges">${r.competences.map((c) => badge(ctx, c.code, { link: false, tbc: r._tbcComps.includes(c.code) })).join('')}</span>`}${detailLink(r)}</div>
  </div>
  <div class="s-proj-visual">${visual}</div>
</div>`;
  },

  duo(ctx, s) {
    const rs = s.realisations.map((id) => ctx.realById[id]);
    return `<h2 class="s-h">${esc(s.titre)}</h2>
<div class="s-duo">${rs.map((r) => `<div class="s-duo-card">
  <p class="s-kicker">${esc(CATEGORIES[r.categorie].court)}</p>
  <h3>${esc(r.titre)}</h3>
  <p>${txt(r.resume)}</p>
  <p class="s-chips">${r.technologies.slice(0, 6).map((t) => `<span>${esc(t)}</span>`).join('')}</p>
  <div class="s-row">${`<span class="badges">${r.competences.map((c) => badge(ctx, c.code, { link: false, tbc: r._tbcComps.includes(c.code) })).join('')}</span>`}${detailLink(r)}</div>
</div>`).join('')}</div>`;
  },

  devpro(ctx) {
    const v = ctx.veille;
    const c = ctx.certifications;
    return `<h2 class="s-h">Développement professionnel</h2>
<div class="s-cols s-cols-3">
  <div><h3>Veille</h3><p>${esc(v.sujet)}</p><ol class="s-flow">${v.methode.map((m) => `<li>${esc(m.etape)}</li>`).join('')}</ol><p class="s-note">${v.articles.length} articles sourcés, synthèses personnelles</p></div>
  <div><h3>Certifications</h3><ul class="s-list">${c.obtenues.map((x) => `<li>${esc(x.nom)} <span class="mono s-note">${esc(x.date)}</span></li>`).join('')}${c.en_preparation.map((x) => `<li>${esc(x.nom)} <span class="s-note">${esc(x.etat.toLowerCase())}</span></li>`).join('')}</ul></div>
  <div><h3>Lab isolé</h3><p>${esc(strip(c.lab.description, 170))}</p><p class="s-note">${c.entrainement.map((e) => esc(e.nom)).join(' · ')}</p></div>
</div>
<p class="s-foot"><a class="s-link" href="../veille.html">Voir la veille ${icon('external', 16)}</a></p>`;
  },

  conclusion(ctx, s) {
    const p = ctx.profil;
    const pres = ctx.presentation;
    return `<div class="s-end">
  <h2 class="s-h">Ce que je retiens</h2>
  ${flag(ctx, pres, 'retenir', `<ol class="s-retenir">${s.retenir.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>`)}
  <p class="s-q">Place à vos questions</p>
  <p class="s-meta">Portfolio : <span class="mono">${esc(p.site_url.replace('https://', ''))}</span> · <span class="mono">${esc(p.email)}</span></p>
</div>`;
  },
};

export function slidesPage(ctx) {
  const pres = ctx.presentation;
  let cumul = 0;
  const slides = pres.slides.map((s, i) => {
    cumul += s.duree;
    const html = RENDER[s.type](ctx, s);
    return `<section class="slide s-${s.type}" id="s${i + 1}" data-dur="${s.duree}" data-cumul="${cumul}" aria-roledescription="diapositive" aria-label="${i + 1} sur ${pres.slides.length}">
  <div class="slide-in">${html}</div>
  <aside class="notes" hidden><ul>${s.notes.map((n) => `<li>${txt(n)}</li>`).join('')}</ul></aside>
  <span class="s-num mono" aria-hidden="true">${i + 1} / ${pres.slides.length}</span>
</section>`;
  }).join('\n');

  return `<!doctype html>
<html lang="fr" class="no-js${ctx.dev ? ' dev' : ''}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Présentation E5 · ${esc(ctx.profil.nom_affiche)}</title>
<meta name="description" content="Diaporama de l'épreuve E5 (10 minutes) : parcours, matrice des compétences et réalisations.">
<link rel="icon" href="../assets/img/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="../assets/css/slides.css">
<script>document.documentElement.classList.replace('no-js','js');</script>
</head>
<body>
<a class="skip" href="#deck">Aller aux diapositives</a>
<div class="deck" id="deck" data-target="${pres.objectif_secondes}">
${slides}
</div>
<div class="hud" role="toolbar" aria-label="Contrôles du diaporama">
  <a class="hud-btn" href="../index.html">${icon('back', 16)}<span>Portfolio</span></a>
  <span class="hud-sep"></span>
  <button class="hud-btn" type="button" data-go="prev" aria-label="Diapositive précédente">${icon('back', 16)}</button>
  <span class="hud-num mono" aria-live="polite" data-num>1 / ${pres.slides.length}</span>
  <button class="hud-btn" type="button" data-go="next" aria-label="Diapositive suivante">${icon('arrow', 16)}</button>
  <span class="hud-sep"></span>
  <button class="hud-btn" type="button" data-go="notes" aria-pressed="false" title="Mode orateur (N)">Notes <kbd>N</kbd></button>
  <button class="hud-btn" type="button" data-go="full" title="Plein écran (F)">Plein écran <kbd>F</kbd></button>
</div>
<div class="progress" aria-hidden="true"><i data-progress></i></div>
<aside class="speaker" hidden aria-label="Mode orateur">
  <div class="sp-head">
    <div class="sp-timer"><span class="sp-k">Temps écoulé</span><span class="mono sp-clock" data-clock>0:00</span><span class="sp-k">objectif ${fmt(pres.objectif_secondes)}</span></div>
    <div class="sp-slide"><span class="sp-k">Cette diapositive</span><span class="mono" data-slidetime>0:00</span><span class="sp-k">conseillé <span class="mono" data-advice>0:00</span></span></div>
    <div class="sp-slide"><span class="sp-k">Repère cumulé</span><span class="mono" data-cumul-out>0:00</span></div>
    <div class="sp-actions"><button type="button" class="hud-btn" data-timer="toggle">Pause</button><button type="button" class="hud-btn" data-timer="reset">Remettre à zéro</button></div>
  </div>
  <div class="sp-body">
    <div class="sp-notes"><h2>Notes</h2><div data-notes></div></div>
    <div class="sp-next"><h2>Suivante</h2><div class="sp-next-frame" data-next></div></div>
  </div>
</aside>
<script src="../assets/js/slides.js" defer></script>
</body>
</html>
`;
}
