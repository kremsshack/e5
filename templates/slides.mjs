// Diaporama E5 : scène fixe 1920×1080 mise à l'échelle (frontend-slides), identité du site (Onda).
// Aucune troncature : chaque slide utilise les champs courts de presentation-e5.json.
import { esc, txt, flag, icon, badge, periode, CATEGORIES, onlyPlaceholder, isEmpty, dot } from './helpers.mjs';
import { matrixTable } from './synthese.mjs';
import { radialGraph } from './diagrams.mjs';
import { caseVisual } from './home.mjs';

const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const fiche = (r) => `<a class="s-link" href="../realisations/${r.id}.html">Voir la fiche détaillée ${icon('external', 's-ico')}</a>`;
const sBadges = (ctx, r) => `<span class="badges">${r.competences.map((c) => badge(ctx, c.code, { link: false, tip: false, tbc: r._tbcComps.includes(c.code) })).join('')}</span>`;
const keep = (s) => !isEmpty(s) && (ctx_dev || !onlyPlaceholder(s));
let ctx_dev = false;

const RENDER = {
  titre(ctx, s) {
    const p = ctx.profil;
    return { theme: 'dark', html: `<div class="s-title">
  <div class="s-title-text">
    <p class="s-kicker">${esc(p.formation)} · session ${esc(p.session)}</p>
    <h1 class="s-giant">${dot(p.prenom)}</h1>
    <p class="s-name">${esc(p.nom_affiche)}</p>
    <p class="s-sub">${esc(s.sous_titre)}</p>
    <p class="s-meta">${esc(p.ecole)}</p>
  </div>
  <div class="s-title-visual"><span class="s-orbit" aria-hidden="true"><span class="s-moon"></span></span><span class="s-disc">${radialGraph(ctx, { slug: 's1-graphe', cls: 's-graph' })}</span><p class="s-caption">Mes réalisations (au centre) reliées aux six compétences du bloc 1</p></div>
</div>` };
  },

  parcours(ctx, s) {
    const p = ctx.profil;
    return { theme: 'light', html: `<h2 class="s-h">${dot(s.titre)}</h2>
<ol class="s-tl">${s.etapes.map((e) => `<li class="s-tl-${e.etat}"><span class="s-tl-date">${esc(e.date)}</span><strong>${esc(e.label)}</strong></li>`).join('')}</ol>
<div class="s-cols">
  <div class="s-panel s-panel-dark"><h3>Projet professionnel</h3><p>${esc(s.projet_court)}</p></div>
  <div class="s-panel"><h3>Certifications visées <span class="s-note">(des objectifs)</span></h3><p class="s-chips">${p.projet_pro.certifications_visees.map((c) => `<span${c.etat === 'En préparation' ? ' class="on"' : ''}>${esc(c.nom)}${c.etat === 'En préparation' ? ' · en préparation' : ''}</span>`).join('')}</p></div>
</div>` };
  },

  matrice(ctx, s) {
    return { theme: 'light', html: `<h2 class="s-h">${dot(s.titre)}</h2>
<div class="s-matrix">${matrixTable(ctx, { compact: true, linkBase: '../' })}</div>
<p class="s-foot">Version de consultation. Le document officiel est le tableau de synthèse .xlsx. Cercle vide : à confirmer.</p>` };
  },

  projet(ctx, s, i) {
    const r = ctx.realById[s.realisation];
    const theme = i % 2 ? 'dark' : 'light';
    const contrib = s.contribution.filter(keep);
    const chiffres = r.chiffres?.length ? `<dl class="s-figs">${r.chiffres.map((c) => `<div><dd>${esc(c.valeur)}</dd><dt>${esc(c.libelle)}</dt></div>`).join('')}</dl>` : '';
    const incident = keep(s.incident) ? `<div class="s-incident"><span class="s-incident-k">Incident résolu</span><p>${txt(s.incident)}</p></div>` : '';
    return { theme, html: `<div class="s-proj">
  <div class="s-proj-text">
    <p class="s-kicker">${esc(CATEGORIES[r.categorie].court)} · <span class="mono">${txt(periode(r.periode))}</span></p>
    <h2 class="s-h s-h-proj">${dot(r.titre)}</h2>
    <p class="s-role">${esc(s.role)}</p>
    <div class="s-block"><h3>Besoin</h3><p>${txt(s.besoin)}</p></div>
    <div class="s-block"><h3>${esc(s.contribution_titre || 'Ma contribution')}</h3><ul class="s-list">${contrib.map((x) => `<li>${txt(x)}</li>`).join('')}</ul></div>
    ${s.binome ? `<p class="s-binome">${esc(s.binome)}</p>` : ''}
  </div>
  <div class="s-proj-side">
    <div class="s-visual">${caseVisual(ctx, r, `s${i}`)}</div>
    ${incident}
    ${chiffres}
    ${!r.chiffres?.length && keep(s.perimetre) ? `<p class="s-perimetre">${txt(s.perimetre)}</p>` : ''}
    <div class="s-row">${sBadges(ctx, r)}${fiche(r)}</div>
  </div>
</div>` };
  },

  duo(ctx, s) {
    const rs = s.realisations.map((id) => ctx.realById[id]);
    return { theme: 'dark', html: `<h2 class="s-h">${dot(s.titre)}</h2>
<div class="s-duo">${rs.map((r) => `<div class="s-duo-card">
  <p class="s-kicker">${esc(CATEGORIES[r.categorie].court)}</p>
  <h3>${esc(r.titre)}</h3>
  <p class="s-duo-line">${esc(s.lignes[r.id])}</p>
  <p class="s-chips">${r.technologies.slice(0, 5).map((t) => `<span>${esc(t)}</span>`).join('')}</p>
  <div class="s-row">${sBadges(ctx, r)}${fiche(r)}</div>
</div>`).join('')}</div>` };
  },

  devpro(ctx, s) {
    const v = ctx.veille, c = ctx.certifications;
    return { theme: 'light', html: `<h2 class="s-h">${dot(s.titre)}</h2>
<div class="s-three">
  <div class="s-panel s-panel-accent"><h3>Veille</h3><p>${esc(s.veille_court)}</p><ol class="s-flow">${v.methode.map((m) => `<li>${esc(m.etape)}</li>`).join('')}</ol><p class="s-note">${v.articles.length} articles sourcés, synthèse personnelle</p></div>
  <div class="s-panel"><h3>Certifications</h3><ul class="s-list">${c.obtenues.map((x) => `<li>${esc(x.nom)} <span class="s-note">${esc(x.date)}</span></li>`).join('')}${c.en_preparation.map((x) => `<li>${esc(x.nom.replace(/ \(.*\)$/, ''))} <span class="s-note">${esc(x.etat.toLowerCase())}</span></li>`).join('')}</ul></div>
  <div class="s-panel s-panel-dark"><h3>Lab personnel</h3><p>${esc(s.lab_court)}</p><p class="s-chips">${c.entrainement.map((e) => `<span>${esc(e.nom)}</span>`).join('')}</p></div>
</div>
<p class="s-foot"><a class="s-link" href="../veille.html">Voir la veille ${icon('external', 's-ico')}</a></p>` };
  },

  conclusion(ctx, s) {
    const p = ctx.profil;
    return { theme: 'accent', html: `<div class="s-end">
  <h2 class="s-h">${dot('Ce que je retiens')}</h2>
  ${flag(ctx, ctx.presentation, 'retenir', `<ol class="s-retenir">${s.retenir.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>`)}
  <p class="s-q">${dot('Place à vos questions')}</p>
  <p class="s-meta">Portfolio : <span class="mono">${esc(p.site_url.replace('https://', ''))}</span> · <span class="mono">${esc(p.email)}</span></p>
</div>` };
  },
};

export function slidesPage(ctx) {
  ctx_dev = ctx.dev;
  const pres = ctx.presentation;
  let cumul = 0;
  const slides = pres.slides.map((s, i) => {
    cumul += s.duree;
    const { theme, html } = RENDER[s.type](ctx, s, i);
    return `<section class="slide slide-${s.type} theme-${theme}" id="s${i + 1}" data-dur="${s.duree}" data-cumul="${cumul}" aria-roledescription="diapositive" aria-label="${i + 1} sur ${pres.slides.length}">
  <div class="slide-in">${html}</div>
  <aside class="notes" hidden><ul>${s.notes.map((n) => `<li>${txt(n)}</li>`).join('')}</ul></aside>
  <span class="s-num" aria-hidden="true">${i + 1} / ${pres.slides.length}</span>
</section>`;
  }).join('\n');

  return `<!doctype html>
<!-- Diaporama E5 généré par build.mjs. Design : template « Onda » de 8B (MIT), scène fixe 1920×1080. -->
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
<div class="deck-viewport" id="viewport">
  <div class="deck-stage" id="deck" data-target="${pres.objectif_secondes}">
${slides}
  </div>
</div>
<div class="hud" role="toolbar" aria-label="Contrôles du diaporama">
  <a class="hud-btn" href="../index.html">Portfolio</a>
  <span class="hud-sep"></span>
  <button class="hud-btn" type="button" data-go="prev" aria-label="Diapositive précédente">${icon('back', 'hud-ico')}</button>
  <span class="hud-num" aria-live="polite" data-num>1 / ${pres.slides.length}</span>
  <button class="hud-btn" type="button" data-go="next" aria-label="Diapositive suivante">${icon('arrow', 'hud-ico')}</button>
  <span class="hud-sep"></span>
  <button class="hud-btn" type="button" data-go="notes" aria-pressed="false" title="Mode orateur (N)">Notes <kbd>N</kbd></button>
  <button class="hud-btn" type="button" data-go="full" title="Plein écran (F)">Plein écran <kbd>F</kbd></button>
</div>
<div class="progress" aria-hidden="true"><i data-progress></i></div>
<aside class="speaker" hidden aria-label="Mode orateur">
  <div class="sp-head">
    <div class="sp-timer"><span class="sp-k">Temps écoulé</span><span class="sp-clock" data-clock>0:00</span><span class="sp-k">objectif ${fmt(pres.objectif_secondes)}</span></div>
    <div class="sp-slide"><span class="sp-k">Cette diapositive</span><span class="sp-big" data-slidetime>0:00</span><span class="sp-k">conseillé <span data-advice>0:00</span></span></div>
    <div class="sp-slide"><span class="sp-k">Repère</span><span class="sp-big" data-cumul-out>0:00</span><span class="sp-k">fin de cette diapositive</span></div>
    <div class="sp-actions"><button type="button" class="hud-btn" data-timer="toggle">Démarrer</button><button type="button" class="hud-btn" data-timer="reset">Remettre à zéro</button></div>
  </div>
  <div class="sp-notes"><h2>Notes</h2><div data-notes></div></div>
  <div class="sp-next"><h2>Diapositive suivante</h2><div class="sp-next-frame" data-next></div></div>
</aside>
<script src="../assets/js/slides.js" defer></script>
</body>
</html>
`;
}
