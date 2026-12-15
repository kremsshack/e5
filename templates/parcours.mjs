import { esc, txt, flag, href, icon, docLink } from './helpers.mjs';
import { breadcrumb } from './layout.mjs';

const ETATS = { passe: 'Fait', en_cours: 'En cours', objectif: 'Objectif' };

export function parcoursPage(ctx) {
  const p = ctx.profil;
  const certs = ctx.certifications;
  const skills = ctx.skills;

  const timeline = `<ol class="timeline">${p.parcours.map((e) => {
    const inner = `<span class="tl-date mono">${esc(e.date)}</span>
      <div class="tl-body"><h3>${e.lien ? `<a href="${href(ctx, e.lien)}">${esc(e.titre)}</a>` : esc(e.titre)}</h3><p>${txt(e.detail)}</p></div>
      <span class="tl-state">${ETATS[e.etat]}</span>`;
    return `<li class="tl-item tl-${e.etat}">${flag(ctx, p, `parcours.${e.id}`, inner)}</li>`;
  }).join('')}</ol>`;

  const certList = certs.obtenues.map((c) => `<li class="cert">
    <div><h3>${esc(c.nom)}</h3><p class="muted">${txt(c.organisme)} · <span class="mono">${esc(c.date)}</span>${c.resultat ? ` · <span class="mono">${esc(c.resultat)}</span>` : ''}</p></div>
    ${docLink(ctx, c.document, 'Certificat')}
  </li>`).join('');

  const levelOrder = ['projet', 'lab', 'theorie', 'apprentissage'];
  const skillBlocks = skills.categories.map((cat) => `<section class="skillcat" aria-labelledby="sk-${slug(cat.nom)}">
    <h3 id="sk-${slug(cat.nom)}">${esc(cat.nom)}</h3>
    <ul>${[...cat.items].sort((a, b) => levelOrder.indexOf(a.niveau) - levelOrder.indexOf(b.niveau)).map((it) => {
      const proofs = it.preuves.map((id) => ctx.realById[id]).filter(Boolean)
        .map((r) => `<a href="${href(ctx, `realisations/${r.id}.html`)}">${esc(r.titre)}</a>`).join(', ');
      const inner = `<span class="sk-name">${esc(it.nom)}</span><span class="lvl lvl-${it.niveau}"><span class="lvl-bar" aria-hidden="true"><i></i><i></i><i></i><i></i></span>${esc(skills.niveaux[it.niveau])}</span>${proofs ? `<span class="sk-proof">Preuve : ${proofs}</span>` : ''}`;
      return `<li>${flag(ctx, skills, it.nom, inner)}</li>`;
    }).join('')}</ul>
  </section>`).join('');

  const legend = `<ul class="lvl-legend">${levelOrder.map((l) => `<li><span class="lvl lvl-${l}"><span class="lvl-bar" aria-hidden="true"><i></i><i></i><i></i><i></i></span>${esc(skills.niveaux[l])}</span></li>`).join('')}</ul>`;

  const pp = p.projet_pro;
  const body = `
<section class="wrap page-head">
  ${breadcrumb(ctx, [{ label: 'Parcours' }])}
  <h1>Parcours</h1>
  <p class="lead">${esc(p.formation)} à ${esc(p.ecole)}, session ${esc(p.session)}. Basé à ${esc(p.localisation)}, ${esc(p.mobilite.toLowerCase())}.</p>
</section>

<section class="wrap block narrow" aria-labelledby="h-tl">
  <h2 id="h-tl">Étapes</h2>
  <p class="muted tl-legend"><span class="tl-key tl-passe">Fait</span><span class="tl-key tl-en_cours">En cours</span><span class="tl-key tl-objectif">Objectif</span></p>
  ${timeline}
  <p class="muted">${esc(p.engagement)} ${esc(p.langues)}</p>
</section>

<section class="wrap block" aria-labelledby="h-pp">
  <h2 id="h-pp">Projet professionnel</h2>
  <div class="split">
    <div>
      <p class="lead-sm">${esc(pp.resume)}</p>
      <ol class="steps">${pp.etapes.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
    </div>
    <div class="card card-flat">
      <h3>Feuille de route de certifications</h3>
      <p class="muted">Ce sont des objectifs, pas des acquis.</p>
      <ul class="roadmap">${pp.certifications_visees.map((c) => `<li><span>${esc(c.nom)}</span><span class="pill ${c.etat === 'En préparation' ? 'pill-live' : 'pill-goal'}">${esc(c.etat)}</span></li>`).join('')}</ul>
    </div>
  </div>
</section>

<section class="wrap block" aria-labelledby="h-cert">
  <h2 id="h-cert">Certifications et apprentissage</h2>
  <ul class="certs">${certList}</ul>
  <div class="split split-top">
    <div>
      <h3>Plateformes d'entraînement</h3>
      <p class="muted">Ce sont des plateformes de pratique, pas des certifications.</p>
      <ul class="list">${certs.entrainement.map((e) => `<li><strong>${esc(e.nom)}</strong> : ${esc(e.detail)}</li>`).join('')}</ul>
    </div>
    <div class="card card-flat" id="lab">
      <h3>${icon('lock', 18)} ${esc(certs.lab.titre)}</h3>
      <p>${esc(certs.lab.description)}</p>
      <ul class="list">${certs.lab.elements.map((e) => `<li>${esc(e)}</li>`).join('')}</ul>
      <p class="muted">${esc(certs.lab.cadre)}</p>
    </div>
  </div>
</section>

<section class="wrap block" aria-labelledby="h-skills">
  <h2 id="h-skills">Compétences techniques</h2>
  <p class="muted">Quatre niveaux honnêtes plutôt que des pourcentages. Chaque compétence renvoie à la réalisation qui la prouve, quand elle existe.</p>
  ${legend}
  <div class="skills">${skillBlocks}</div>
</section>

${p.profil_perso.afficher ? `<section class="wrap block narrow" aria-labelledby="h-perso">
  <h2 id="h-perso">En dehors de l'informatique</h2>
  ${flag(ctx, p, 'profil_perso', `<ul class="list perso">${p.profil_perso.lignes.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>`)}
</section>` : ''}`;
  return { title: 'Parcours', body, description: `Parcours, certifications, compétences techniques et projet professionnel de ${p.nom_affiche}.` };
}

function slug(s) {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
}
