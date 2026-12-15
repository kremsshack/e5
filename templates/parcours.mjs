import { esc, txt, flag, href, dot, docLink } from './helpers.mjs';
import { pageHero } from './layout.mjs';

const ETATS = { passe: ['Fait', 'pill'], en_cours: ['En cours', 'pill pill-live'], objectif: ['Objectif', 'pill pill-goal'] };
const LEVELS = ['projet', 'lab', 'theorie', 'apprentissage'];

function slug(s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-'); }

export function parcoursPage(ctx) {
  const p = ctx.profil, certs = ctx.certifications, sk = ctx.skills, pp = p.projet_pro;
  const lvl = (n) => `<span class="lvl lvl-${n}"><span class="lvl-bar" aria-hidden="true"><i></i><i></i><i></i><i></i></span>${esc(sk.niveaux[n])}</span>`;

  const timeline = `<ol class="timeline">${p.parcours.map((e) => `<li class="tl-item tl-${e.etat}">${flag(ctx, p, `parcours.${e.id}`, `<span class="mono tl-date">${esc(e.date)}</span><div class="tl-body"><h3>${e.lien ? `<a href="${href(ctx, e.lien)}">${esc(e.titre)}</a>` : esc(e.titre)}</h3><p>${txt(e.detail)}</p></div><span class="${ETATS[e.etat][1]}">${ETATS[e.etat][0]}</span>`)}</li>`).join('')}</ol>`;

  const skills = sk.categories.map((cat) => `<section class="skillcat" aria-labelledby="sk-${slug(cat.nom)}"><h3 id="sk-${slug(cat.nom)}">${dot(cat.nom)}</h3>
    <ul class="lvl-list">${[...cat.items].sort((a, b) => LEVELS.indexOf(a.niveau) - LEVELS.indexOf(b.niveau)).map((it) => {
      const proofs = it.preuves.map((id) => ctx.realById[id]).filter(Boolean).map((r) => `<a href="${href(ctx, `realisations/${r.id}.html`)}">${esc(r.titre)}</a>`).join(', ');
      return `<li>${flag(ctx, sk, it.nom, `<span>${esc(it.nom)}</span>${lvl(it.niveau)}${proofs ? `<span class="sk-proof">Preuve : ${proofs}</span>` : ''}`)}</li>`;
    }).join('')}</ul></section>`).join('');

  const body = `${pageHero(ctx, { crumbs: [{ label: 'Parcours' }], title: 'Parcours', lead: `${esc(p.formation)} à ${esc(p.ecole)}, session ${esc(p.session)}. Basé à ${esc(p.localisation)}, ${esc(p.mobilite.toLowerCase())}. Pas d'alternance : deux stages.` })}
<div class="inner">
  <section class="narrow" aria-labelledby="h-tl" data-8b-motion="fade">
    <h2 class="section-title" id="h-tl">${dot('Étapes')}</h2>
    ${timeline}
    <p class="muted" style="margin-top:18px">${esc(p.engagement)} ${esc(p.langues)}</p>
  </section>

  <section style="margin-top:96px" aria-labelledby="h-pp" data-8b-motion="fade">
    <h2 class="section-title" id="h-pp">${dot('Projet professionnel')}</h2>
    <div class="split">
      <div><p class="m-text-5">${esc(pp.resume)}</p><ol class="steps" style="margin-top:24px">${pp.etapes.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div>
      <div class="card"><h3>Certifications visées</h3><p class="muted">Ce sont des objectifs, pas des acquis.</p><ul class="roadmap" style="margin-top:12px">${pp.certifications_visees.map((c) => `<li><span>${esc(c.nom)}</span><span class="${c.etat === 'En préparation' ? 'pill pill-live' : 'pill pill-goal'}">${esc(c.etat)}</span></li>`).join('')}</ul></div>
    </div>
  </section>

  <section style="margin-top:96px" aria-labelledby="h-cert" data-8b-motion="fade">
    <h2 class="section-title" id="h-cert">${dot('Certifications')}</h2>
    <ul class="certs">${certs.obtenues.map((c) => `<li class="cert"><div><h3>${esc(c.nom)}</h3><p>${txt(c.organisme, 'organisme à préciser')} · <span class="mono">${esc(c.date)}</span>${c.resultat ? ` · <span class="mono">${esc(c.resultat)}</span>` : ''}</p></div>${docLink(ctx, c.document, 'Certificat')}</li>`).join('')}</ul>
    <div class="split" style="margin-top:20px">
      <div class="card"><h3>Plateformes d'entraînement</h3><p class="muted">Ce sont des plateformes de pratique, pas des certifications.</p><ul class="list" style="margin-top:14px">${certs.entrainement.map((e) => `<li><strong>${esc(e.nom)}</strong> : ${esc(e.detail)}</li>`).join('')}</ul></div>
      <div class="card card-dark" id="lab"><h3>${esc(certs.lab.titre)}</h3><p>${esc(certs.lab.description)}</p><ul class="list" style="margin-top:14px">${certs.lab.elements.map((e) => `<li>${esc(e)}</li>`).join('')}</ul><p class="muted" style="margin-top:14px">${esc(certs.lab.cadre)}</p></div>
    </div>
  </section>

  <section style="margin-top:96px" aria-labelledby="h-skills" id="competences" data-8b-motion="fade">
    <h2 class="section-title" id="h-skills">${dot('Compétences techniques')}</h2>
    <p class="m-text-5 muted">Quatre niveaux honnêtes plutôt que des pourcentages. Chaque compétence renvoie à la réalisation qui la prouve, quand elle existe.</p>
    <ul class="lvl-legend">${LEVELS.map((l) => `<li>${lvl(l)}</li>`).join('')}</ul>
    <div class="skills">${skills}</div>
  </section>

  ${p.profil_perso.afficher ? `<section class="narrow" style="margin-top:96px" aria-labelledby="h-perso" data-8b-motion="fade"><h2 class="section-title" id="h-perso">${dot("En dehors de l'informatique")}</h2>${flag(ctx, p, 'profil_perso', `<ul class="list">${p.profil_perso.lignes.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>`)}</section>` : ''}
</div>`;
  return { title: 'Parcours', body, description: `Parcours, certifications, compétences techniques et projet professionnel de ${p.nom_affiche}.` };
}
