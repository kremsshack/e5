import { esc, txt, href, dot, arrowLink, badge, realBadges, periode, statutPill, docLink, CATEGORIES, items, onlyPlaceholder } from './helpers.mjs';
import { radialGraph, parcusSvg, ifideSvg, segmentsSvg } from './diagrams.mjs';
import { dateFr } from './veille.mjs';

// Regroupement des 7 catégories techniques en 5 cartes (la scène d'empilement en attend 5).
const CAP_GROUPS = [
  { titre: 'Systèmes et virtualisation', cats: ['Systèmes', 'Virtualisation'] },
  { titre: 'Réseaux', cats: ['Réseaux'] },
  { titre: 'Sécurité', cats: ['Sécurité'] },
  { titre: 'Développement', cats: ['Développement'] },
  { titre: 'Outils et IA', cats: ['Outils', 'IA'] },
];
const LEVEL_ORDER = ['projet', 'lab', 'theorie', 'apprentissage'];

export function caseVisual(ctx, r, slugPrefix = 'case') {
  if (r.id === 'ap2-parcus') return parcusSvg(r, { slug: `${slugPrefix}-parcus` });
  if (r.id === 'ap3-ifide') return ifideSvg(r, { slug: `${slugPrefix}-ifide` });
  const slide = ctx.presentation.slides.find((s) => s.realisation === r.id && s.segments);
  if (slide) return segmentsSvg(slide.segments, { slug: `${slugPrefix}-${r.id}`, title: `Segmentation du réseau : ${r.titre}`, core: 'Firewall', isolated: 0 });
  const plan = r.architecture?.plan_adressage;
  if (plan?.length) {
    const segs = plan.map((p) => ({ nom: onlyPlaceholder(p.vlan) ? p.segment : `VLAN ${p.vlan}`, detail: onlyPlaceholder(p.vlan) ? '' : p.segment }));
    const iso = Math.max(0, plan.findIndex((p) => /clients/i.test(p.segment)));
    return segmentsSvg(segs, { slug: `${slugPrefix}-${r.id}`, title: `Architecture cible : ${r.titre}`, core: 'Pare-feu', isolated: iso });
  }
  return '';
}

export function homePage(ctx) {
  const p = ctx.profil;
  const vedettes = ctx.realisations.filter((r) => r.vedette);
  const v = ctx.veille;
  const arts = [...v.articles].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);

  /* ---- Hero ---- */
  const hero = `<section id="hero" class="on-dark" data-8b-section="hero" aria-labelledby="hero-title">
  <div class="hero__intro">
    <p class="m-text-5 hero__lead">${esc(p.positionnement)}, en 2e année de ${esc(p.formation)} à ${esc(p.ecole)}.</p>
    <p class="hero__sub">Session ${esc(p.session)} · ${esc(p.localisation)}</p>
    ${arrowLink('#work', 'Voir les réalisations')}
  </div>
  <h1 class="m-text-2 hero__title" id="hero-title" style="--len:6"><span class="sr">${esc(p.nom_affiche)}, portfolio BTS SIO SISR</span><span class="hero__word" aria-hidden="true"><span class="hero__mask"><span class="hero__glyphs">${esc(p.prenom)}</span></span></span><span class="hero__period"><span class="hero__stage"><span class="hero__orbit" aria-hidden="true"><span class="hero__moon"></span></span><span class="hero__aperture" data-8b-box="hero-ap">${radialGraph(ctx, { slug: 'hero-graphe' })}<span class="hero__tint" aria-hidden="true"></span></span></span></span></h1>
</section>`;

  /* ---- Positionnement ---- */
  const index = [
    ['#work', 'Mes réalisations'], ['#again', 'Les six compétences'], ['#method', 'Ma démarche'],
    ['#capabilities', 'Compétences techniques'], ['#journal', 'Ma veille'], ['#contact', 'Me contacter'],
  ];
  const statement = `<section id="statement" data-8b-section="statement" aria-labelledby="statement-title">
  <h2 class="m-text-3 statement__title" id="statement-title"><span class="statement__line">Technicien systèmes</span><span class="statement__line">et réseaux en formation<span class="m-dot statement__dot" aria-hidden="true" data-8b-box="statement-dot@html"></span></span></h2>
  <div class="statement__body">
    <div class="m-text-5 statement__lead" data-8b-motion="ink" data-8b-split="words">${p.pitch.map((x) => `<p>${txt(x)}</p>`).join('')}</div>
    <nav class="statement__index" aria-label="Sur cette page" data-8b-motion="arrive" data-8b-enter="85%">
      <ul data-8b-items>${index.map(([h, l]) => `<li>${arrowLink(h, l)}</li>`).join('')}</ul>
    </nav>
  </div>
</section>`;

  /* ---- Réalisations (vedettes) ---- */
  const cases = vedettes.map((r) => `<li class="case" data-8b-box="work-case">
    <span class="m-badge case__tag">${esc(CATEGORIES[r.categorie].court)}</span>
    <div class="case__media" aria-hidden="true">${caseVisual(ctx, r)}</div>
    <div class="case__text">
      <h3 class="m-text-4 case__name"><a href="${href(ctx, `realisations/${r.id}.html`)}">${esc(r.titre)}</a></h3>
      <p class="m-text-5 case__line">${esc(r.sous_titre)}</p>
      <div class="case__foot"><span class="mono">${txt(periode(r.periode))}</span>${realBadges(ctx, r, { link: false, tip: false })}</div>
    </div>
  </li>`).join('');
  const work = `<section id="work" class="on-dark" data-8b-section="work" aria-labelledby="work-title" data-8b-box="work">
  <div class="work__plate" aria-hidden="true"></div>
  <div class="work__stage">
    <div class="work__head">
      <h2 class="m-text-3" id="work-title">${dot('Réalisations')}</h2>
      <p class="m-text-5 work__lead">Les trois projets qui portent l'essentiel de mon dossier. Chaque carte ouvre la fiche complète, avec les preuves.</p>
    </div>
    <div class="work__window"><ul class="work__track" data-8b-items data-8b-box="work-track@section">${cases}</ul></div>
    <div class="work__more">${arrowLink(href(ctx, 'realisations.html'), `Les ${ctx.realisations.length} réalisations`)}${arrowLink(href(ctx, 'stages.html'), 'Les deux stages')}</div>
  </div>
</section>`;

  /* ---- Six compétences ---- */
  const partners = ctx.competences.map((c) => {
    const rows = ctx.matrix.filter((m) => m.comps.includes(c.code));
    const conf = rows.filter((m) => !m.tbcComps.includes(c.code));
    return `<li class="partner">
    <a class="partner__card" href="${href(ctx, `realisations.html?c=${c.code}`)}" aria-label="${esc(`${c.code} : ${c.titre}. ${conf.length} réalisations. Voir les réalisations`)}">
      <span class="partner__code" aria-hidden="true">${esc(c.code.replace('B', ''))}<span class="m-dot"></span></span>
      <span class="partner__text">
        <span class="m-badge partner__year">${esc(c.code)}</span>
        <span class="m-text-4 partner__name">${esc(c.titre)}</span>
        <span class="partner__line">${conf.map((m) => esc(m.court)).join(', ')}${conf.length < rows.length ? ' · + à confirmer' : ''}</span>
        <span class="partner__cta">Voir les ${conf.length} réalisations</span>
      </span>
    </a>
  </li>`;
  }).join('');
  const again = `<section id="again" class="on-dark" data-8b-section="again" aria-labelledby="again-title">
  <div class="again__stage">
    <div class="again__head" data-8b-box="again-head@section">
      <h2 class="m-text-3" id="again-title">${dot('Six compétences')}</h2>
      <p class="m-text-5 again__lead">Le bloc 1 du BTS, couvert en entier. Un clic sur une compétence filtre les réalisations qui la prouvent.</p>
    </div>
    <div class="again__swing"><ul class="again__wheel" data-8b-items data-8b-box="again-wheel@section">${partners}</ul></div>
  </div>
</section>`;

  /* ---- Démarche ---- */
  const steps = [
    ['Besoin', "Comprendre l'architecture du SI et le vrai besoin. Chez PARCUS : SLA inadaptés, RGPD article 32, aucun inventaire."],
    ['Conception', 'Comparer avant de choisir, avec des matrices de scoring : GLPI plutôt que Snipe-IT ou OCS, RustDesk plutôt que TeamViewer.'],
    ['Déploiement', "Installer, sécuriser, intégrer : un serveur Ubuntu en refus par défaut, GLPI relié à l'Active Directory en LDAPS."],
    ['Tests et documentation', 'Vérifier puis écrire : RustDesk testé avant la démonstration, la documentation technique de mes briques.'],
  ];
  const method = `<section id="method" data-8b-section="method" aria-labelledby="method-title">
  <div class="method__head">
    <h2 class="m-text-3" id="method-title" data-8b-motion="rise">${dot('Ma démarche')}</h2>
    <p class="m-text-5 method__lead" data-8b-motion="ink" data-8b-split="words">Quatre étapes, toujours dans le même ordre. Les exemples viennent du projet PARCUS.</p>
  </div>
  <div class="method__body">
    <div class="method__ring" aria-hidden="true">
      <svg class="method__svg" viewBox="0 0 400 400"><circle class="method__track" cx="200" cy="200" r="170"/><circle class="method__arc" cx="200" cy="200" r="170" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="0"/></svg>
      <span class="method__station" style="--x:0;--y:-1"></span><span class="method__station" style="--x:1;--y:0"></span><span class="method__station" style="--x:0;--y:1"></span><span class="method__station" style="--x:-1;--y:0"></span>
      <span class="method__arm"><span class="method__runner"></span></span>
    </div>
    <ol class="method__steps" data-8b-items>${steps.map(([h, s], i) => `<li class="step"><span class="step__n">Étape ${i + 1} sur 4</span><h3 class="m-text-4">${esc(h)}</h3><p class="m-text-5 step__text">${esc(s)}</p></li>`).join('')}</ol>
  </div>
</section>`;

  /* ---- Compétences techniques ---- */
  const sk = ctx.skills;
  const deck = CAP_GROUPS.map((g) => {
    const its = sk.categories.filter((c) => g.cats.includes(c.nom)).flatMap((c) => c.items)
      .sort((a, b) => LEVEL_ORDER.indexOf(a.niveau) - LEVEL_ORDER.indexOf(b.niveau));
    const nProjet = its.filter((x) => x.niveau === 'projet').length;
    return `<li class="service m-surface">
    <div class="service__text">
      <h3 class="m-text-4">${esc(g.titre)}</h3>
      <p class="m-text-5 service__line">${nProjet} pratiquée${nProjet > 1 ? 's' : ''} en projet ou en entreprise, sur ${its.length}.</p>
      <ul class="service__tags">${its.filter((x) => x.niveau === 'projet').slice(0, 4).map((x) => `<li class="m-badge">${esc(x.nom.replace(/ \(.*\)$/, ''))}</li>`).join('')}</ul>
    </div>
    <div class="service__media"><ul class="lvl-list">${its.map((x) => `<li><span>${esc(x.nom)}</span><span class="lvl lvl-${x.niveau}"><span class="lvl-bar" aria-hidden="true"><i></i><i></i><i></i><i></i></span>${esc(sk.niveaux[x.niveau])}</span></li>`).join('')}</ul></div>
    <span class="service__shade" aria-hidden="true"></span>
  </li>`;
  }).join('');
  const capabilities = `<section id="capabilities" class="on-dark" data-8b-section="capabilities" aria-labelledby="capabilities-title">
  <div class="capabilities__head">
    <h2 class="m-text-3" id="capabilities-title" data-8b-motion="rise">${dot('Ce que je sais faire')}</h2>
    <p class="m-text-5 capabilities__lead">Quatre niveaux honnêtes plutôt que des pourcentages : pratiqué en projet ou en entreprise, pratiqué en lab, connaissances théoriques, en apprentissage.</p>
  </div>
  <ol class="capabilities__deck" data-8b-items>${deck}</ol>
  <p class="actions">${arrowLink(href(ctx, 'parcours.html#h-skills'), 'Le détail, avec les preuves')}</p>
</section>`;

  /* ---- Veille ---- */
  const journal = `<section id="journal" data-8b-section="journal" aria-labelledby="journal-title">
  <div class="journal__head">
    <h2 class="m-text-3" id="journal-title" data-8b-motion="rise">${dot('Veille')}</h2>
    ${arrowLink(href(ctx, 'veille.html'), 'Toute la veille')}
  </div>
  <div class="journal__body">
    <div class="journal__frame">
      <span class="journal__ring" aria-hidden="true"></span>
      <p class="m-text-6">Mon sujet</p>
      <p class="m-text-4">${esc(v.sujet)}</p>
      <p>${esc(v.problematique)}</p>
    </div>
    <ol class="journal__list">${arts.map((a) => `<li class="story"><p class="m-text-6 story__meta"><span>${esc(a.categorie)}</span> · <time datetime="${a.date}">${dateFr(a.date)}</time> · ${esc(a.source)}</p><h3 class="m-text-7"><a href="${esc(a.url)}" rel="noopener">${esc(a.titre)}</a></h3><p class="m-text story__text">${esc(a.resume)}</p></li>`).join('')}</ol>
  </div>
</section>`;

  /* ---- Parcours en bref ---- */
  const ETAT = { passe: ['Fait', 'pill'], en_cours: ['En cours', 'pill pill-live'], objectif: ['Objectif', 'pill pill-goal'] };
  const parcours = `<section id="parcours" data-8b-section="parcours" aria-labelledby="parcours-title">
  <div>
    <h2 class="m-text-3 prc__title" id="parcours-title" data-8b-motion="rise">${dot('Parcours')}</h2>
    <p class="actions">${arrowLink(href(ctx, 'parcours.html'), 'Parcours complet et projet professionnel')}</p>
  </div>
  <ol class="prc__list">${p.parcours.map((e) => `<li class="prc__row"><span class="mono prc__date">${esc(e.date)}</span><span class="m-text-7 prc__name">${e.lien ? `<a href="${href(ctx, e.lien)}">${esc(e.titre)}</a>` : esc(e.titre)}</span><span class="${ETAT[e.etat][1]}">${ETAT[e.etat][0]}</span></li>`).join('')}</ol>
</section>`;

  /* ---- Contact ---- */
  const contact = `<section id="contact" data-8b-section="contact" aria-labelledby="contact-title">
  <h2 class="m-text-3 contact__title" id="contact-title" style="--len:7"><span class="contact__voice">Contact</span><span class="m-dot" aria-hidden="true"></span></h2>
  <div class="contact__grid">
    <div class="contact__info">
      <p class="m-text-5 contact__lead">Pour une question sur une réalisation, un document ou mon parcours.</p>
      <a class="contact__mail" href="mailto:${esc(p.email)}"><span>${esc(p.email)}</span></a>
      <dl class="contact__places">
        <div><dt class="m-text-7">LinkedIn</dt><dd><a href="${esc(p.linkedin)}" rel="noopener">${esc(p.linkedin.replace('https://www.', ''))}</a></dd></div>
        <div><dt class="m-text-7">GitHub</dt><dd><a href="${esc(p.github)}" rel="noopener">${esc(p.github.replace('https://', ''))}</a></dd></div>
        <div><dt class="m-text-7">Basé à</dt><dd>${esc(p.localisation)}<br>${esc(p.mobilite)}</dd></div>
      </dl>
    </div>
    <div class="contact__panel m-surface">
      <h3 class="m-text-7">${dot('Pour le jury')}</h3>
      <p>Le diaporama de l'épreuve, la version de consultation du tableau de synthèse et le document officiel.</p>
      <div class="actions">
        <a class="m-btn" href="${href(ctx, 'presentation-e5/index.html')}"><span class="m-btn__label">Présentation E5</span></a>
        <a class="m-btn-3" href="${href(ctx, 'synthese.html')}"><span class="m-btn__label">Tableau de synthèse</span></a>
        ${docLink(ctx, ctx.docs.cv, 'Télécharger le CV')}
      </div>
    </div>
  </div>
</section>`;

  return { title: '', body: [hero, statement, work, again, method, capabilities, journal, parcours, contact].join('\n') };
}

void badge; void statutPill; void items;
