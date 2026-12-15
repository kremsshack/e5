import { esc, href, docLink, dot, arrowLink } from './helpers.mjs';
import { pageHero } from './layout.mjs';

export function contactPage(ctx) {
  const p = ctx.profil;
  const body = `${pageHero(ctx, { crumbs: [{ label: 'Contact' }], title: 'Contact', lead: 'Pour une question sur une réalisation, un document ou mon parcours. Pas de formulaire : écrivez-moi directement.' })}
<div class="inner"><div class="narrow">
  <ul class="contacts">
    <li><span class="ct-k">E-mail</span><a href="mailto:${esc(p.email)}">${esc(p.email)}</a></li>
    <li><span class="ct-k">LinkedIn</span><a href="${esc(p.linkedin)}" rel="noopener">${esc(p.linkedin.replace('https://www.', ''))}</a></li>
    <li><span class="ct-k">GitHub</span><a href="${esc(p.github)}" rel="noopener">${esc(p.github.replace('https://', ''))}</a></li>
  </ul>
  <p class="muted" style="margin-top:18px">${esc(p.localisation)} · ${esc(p.mobilite)}.</p>
  <div class="actions"><a class="m-btn" href="${href(ctx, 'presentation-e5/index.html')}"><span class="m-btn__label">Présentation E5</span></a><a class="m-btn-3" href="${href(ctx, 'synthese.html')}"><span class="m-btn__label">Tableau de synthèse</span></a>${docLink(ctx, ctx.docs.cv, 'Télécharger le CV')}</div>
</div></div>`;
  return { title: 'Contact', body, description: `Contacter ${p.nom_affiche}.` };
}

export function mentionsPage(ctx) {
  const p = ctx.profil;
  const body = `${pageHero(ctx, { crumbs: [{ label: 'Mentions légales' }], title: 'Mentions légales' })}
<div class="inner"><div class="narrow prose">
  <h2>Éditeur du site</h2>
  <p>${esc(p.nom_affiche)}, étudiant en ${esc(p.formation)} à ${esc(p.ecole)}.<br>E-mail : <a href="mailto:${esc(p.email)}">${esc(p.email)}</a></p>
  <h2>Hébergement</h2>
  <p>GitHub Pages, GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis.</p>
  <h2>Design et licences</h2>
  <p>Le design de ce site reprend le template « Onda » de <a href="https://8b.com/templates/onda/" rel="noopener">8B</a>, distribué sous licence MIT : <a href="${href(ctx, 'assets/legal/LICENSE-template-onda.txt')}">licence</a> et <a href="${href(ctx, 'assets/legal/CREDITS-template-onda.md')}">crédits</a> du template. Les photos Unsplash du template ne sont pas utilisées ici : les visuels sont des schémas réalisés pour ce portfolio.</p>
  <p>Polices Gabarito, Onest et JetBrains Mono, sous licence SIL Open Font License 1.1, hébergées avec le site.</p>
  <h2>Propriété intellectuelle</h2>
  <p>Les contenus de ce site (textes, schémas) sont la propriété de ${esc(p.nom_affiche)}, sauf mention contraire. Toute reproduction, même partielle, nécessite une autorisation préalable.</p>
  <h2>Contextes pédagogiques</h2>
  <p>Les projets AP1 (Aquafix), AP2 (PARCUS) et AP3 (IFIDE) sont des cas pédagogiques réalisés en formation. Les captures issues d'entreprises sont anonymisées : aucun nom de tiers, aucune adresse IP publique, aucun numéro de série.</p>
  <h2>Données personnelles</h2>
  <p>Ce site ne collecte aucune donnée personnelle et ne dépose aucun cookie. Il ne charge aucune ressource externe et n'utilise aucun outil de mesure d'audience. Le choix du mode projection est mémorisé uniquement dans votre navigateur. Conformément au RGPD, vous disposez d'un droit d'accès et de rectification en écrivant à l'adresse ci-dessus.</p>
</div></div>`;
  return { title: 'Mentions légales', body };
}

export function notFoundPage(ctx) {
  const body = `<section class="page-hero on-dark nf">
  <h1 class="m-text-3">${dot('Introuvable')}</h1>
  <p class="m-text-5 page-hero__lead">Cette page n'existe pas. Le lien est peut-être ancien, ou l'adresse contient une faute de frappe.</p>
  <div class="actions"><a class="m-btn" href="${href(ctx, 'index.html')}"><span class="m-btn__label">Retour à l'accueil</span></a>${arrowLink(href(ctx, 'realisations.html'), 'Voir les réalisations')}</div>
</section>`;
  return { title: 'Page introuvable', body };
}
