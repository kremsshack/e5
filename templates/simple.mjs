import { esc, href, icon, docLink } from './helpers.mjs';
import { breadcrumb } from './layout.mjs';

export function contactPage(ctx) {
  const p = ctx.profil;
  const body = `
<section class="wrap page-head narrow">
  ${breadcrumb(ctx, [{ label: 'Contact' }])}
  <h1>Contact</h1>
  <p class="lead">Pour une question sur une réalisation, un document ou mon parcours.</p>
</section>
<section class="wrap narrow block">
  <ul class="contacts">
    <li><span class="ct-k">${icon('mail')} E-mail</span><a class="mono" href="mailto:${esc(p.email)}">${esc(p.email)}</a></li>
    <li><span class="ct-k">${icon('linkedin')} LinkedIn</span><a href="${esc(p.linkedin)}" rel="noopener">${esc(p.linkedin.replace('https://www.', ''))}</a></li>
    <li><span class="ct-k">${icon('github')} GitHub</span><a href="${esc(p.github)}" rel="noopener">${esc(p.github.replace('https://', ''))}</a></li>
  </ul>
  <p class="muted">${esc(p.localisation)} · ${esc(p.mobilite)}.</p>
  <div class="actions">${docLink(ctx, ctx.docs.cv, 'Télécharger le CV')}</div>
</section>`;
  return { title: 'Contact', body, description: `Contacter ${p.nom_affiche}.` };
}

export function mentionsPage(ctx) {
  const p = ctx.profil;
  const body = `
<section class="wrap page-head narrow">
  ${breadcrumb(ctx, [{ label: 'Mentions légales' }])}
  <h1>Mentions légales</h1>
</section>
<section class="wrap narrow block prose">
  <h2>Éditeur du site</h2>
  <p>${esc(p.nom_affiche)}, étudiant en ${esc(p.formation)} à ${esc(p.ecole)}.<br>E-mail : <a href="mailto:${esc(p.email)}">${esc(p.email)}</a></p>
  <h2>Hébergement</h2>
  <p>GitHub Pages, GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis.</p>
  <h2>Propriété intellectuelle</h2>
  <p>Les contenus de ce site (textes, schémas, code) sont la propriété de ${esc(p.nom_affiche)}, sauf mention contraire. Toute reproduction, même partielle, nécessite une autorisation préalable.</p>
  <p>Les polices Inter et JetBrains Mono sont distribuées sous licence SIL Open Font License 1.1 ; elles sont hébergées avec le site.</p>
  <h2>Contextes pédagogiques</h2>
  <p>Les projets AP1 (Aquafix), AP2 (PARCUS) et AP3 (IFIDE) sont des cas pédagogiques réalisés en formation. Les captures issues d'entreprises sont anonymisées : aucun nom de tiers, aucune adresse IP publique, aucun numéro de série.</p>
  <h2>Données personnelles</h2>
  <p>Ce site ne collecte aucune donnée personnelle et ne dépose aucun cookie. Il ne charge aucune ressource externe et n'utilise aucun outil de mesure d'audience. Le choix du thème est mémorisé uniquement dans votre navigateur. Conformément au RGPD, vous disposez d'un droit d'accès et de rectification en écrivant à l'adresse ci-dessus.</p>
</section>`;
  return { title: 'Mentions légales', body };
}

export function notFoundPage(ctx) {
  const body = `
<section class="wrap narrow nf">
  <pre class="term nf-term" aria-hidden="true"><span class="cmd"><span class="prompt">PS&gt;</span> Test-NetConnection -ComputerName page-demandee</span>
<span class="nf-err">AVERTISSEMENT : ressource introuvable (404)</span></pre>
  <h1>Cette page n'existe pas</h1>
  <p class="lead">Le lien est peut-être ancien, ou l'adresse contient une faute de frappe.</p>
  <div class="actions">
    <a class="btn btn-accent" href="${href(ctx, 'index.html')}">${icon('back', 16)}<span>Retour à l'accueil</span></a>
    <a class="btn btn-ghost" href="${href(ctx, 'realisations.html')}">Voir les réalisations</a>
  </div>
</section>`;
  return { title: 'Page introuvable', body };
}

void breadcrumb;
