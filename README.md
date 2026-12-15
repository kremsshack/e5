# Portfolio E5 de Kerem Yilmaz (BTS SIO SISR, session 2027)

Site statique généré à partir de données. Il fonctionne **en ligne** (GitHub Pages) et **hors ligne** (clé USB, `file://`, sans Internet). Il contient aussi le **diaporama de l'épreuve E5**.

## Installation

Il suffit de [Node.js](https://nodejs.org) 18 ou plus. Le générateur n'a **aucune dépendance npm**.

```bash
node build.mjs          # génère le site dans /site
node build.mjs --dev    # idem, en surlignant les faits à confirmer et les placeholders
node serve.mjs          # sert /site sur http://localhost:8080/
node check-links.mjs    # vérifie les liens internes, les ancres et l'absence de ressource externe
```

Après chaque modification du contenu : `node build.mjs`, puis rechargez la page.

## Structure

```
content/                 ← TOUT le texte du site (le seul endroit à modifier)
  profil.json            identité, contacts, parcours, projet pro
  competences.json       B1.1 → B1.6 et sous-compétences officielles (ne pas modifier)
  realisations/*.json    une réalisation par fichier
  certifications.json    certifications, plateformes d'entraînement, lab
  skills.json            compétences techniques et niveaux
  veille.json            sujet, méthode, sources, articles
  presentation-e5.json   déroulé du diaporama et notes orateur
templates/               fonctions de rendu (une par type de page) et schémas SVG
src/css, src/js          styles et scripts (sans dépendance) ; motion.css = animations au défilement
src/fonts                Gabarito, Onest et JetBrains Mono (woff2 auto-hébergées, licence OFL)
src/legal                licence MIT et crédits du template Onda (publiés dans site/assets/legal)
src/img/projects         captures d'écran des preuves (à fournir)
docs/                    documents PUBLICS (tableau de synthèse, CV, certificats, livrables)
docs-prives/             documents PRIVÉS, jamais publiés (ignoré par Git)
site/                    SORTIE GÉNÉRÉE : ne jamais modifier à la main
tools/                   tableau de synthèse (Python) et QA navigateur (Playwright)
A_COMPLETER.md           généré à chaque build : tout ce qui reste à fournir ou à confirmer
ANALYSE.md               analyse de départ et direction visuelle
```

## Design (V2)

Le design reprend le template **« Onda » de 8B** (licence MIT, `_template/`, non publié) : titres Gabarito extra-gras terminés par un point de couleur, bandes noires et blanches, navigation en pilule, menu plein écran sur mobile. Les animations au défilement sont en CSS (`animation-timeline`). Sans ce support (Firefox, Safari anciens), en mouvement réduit ou sans JavaScript, la page s'affiche dans sa mise en page finale, statique.

**Changer la couleur d'accent :** en haut de `src/css/tokens.css`, remplacez les trois lignes `--accent`, `--accent-ink`, `--accent-text` (les deux variantes violet et cyan y sont notées), puis `node build.mjs`. Les captures de comparaison sont `_qa/accent-violet.png` et `_qa/accent-cyan.png`.

## Modifier une information

Exemple : corriger la date de fin du stage Côte à Côte.

1. Ouvrez `content/realisations/stage-cote-a-cote.json`.
2. Remplacez `"fin": "[À COMPLÉTER : date de fin]"` par `"fin": "27/02/2027"`.
3. Si l'information est désormais sûre, passez son statut à `"confirme"` dans `statut_faits` (ou supprimez la ligne).
4. Lancez `node build.mjs`.

Chaque fait douteux a un statut dans `statut_faits` (`"confirme"` ou `"a_confirmer"`) et une explication dans `notes_statut`. En mode `--dev`, ils sont surlignés en jaune et un panneau en bas à droite les liste.

### Masquer un élément

- Profil personnel (sport, etc.) : `"afficher": false` dans `profil.json` > `profil_perso`.
- Noms des camarades d'AP3 : `"afficher_noms": true` dans `ap3-ifide.json` si tu as leur accord (sinon « 2 camarades »).
- Toute section vide d'une fiche (tableau vide, liste vide) est masquée automatiquement.

## Ajouter une réalisation

1. Copiez un fichier de `content/realisations/` (par exemple `ap1-aquafix.json`) sous un nouveau nom.
2. Changez au minimum `id` (= nom du fichier, sans `.json`), `titre`, `categorie` (`formation`, `pro_1A`, `pro_2A` ou `perso`), `periode`, `ordre` et `competences` (chaque compétence avec une `justification`).
3. `node build.mjs` : la fiche, la carte, la ligne de la matrice et les filtres sont générés. Le build vérifie la couverture des compétences et vous avertit si l'une d'elles n'est couverte qu'une fois.

## Ajouter une capture (preuve)

1. Exportez la capture en **WebP** (moins de 200 Ko, largeur 1280 px conseillée). **Anonymisez** les captures d'entreprise : noms de clients, IP publiques, numéros de série.
2. Copiez-la dans `src/img/projects/` **avec le nom de fichier attendu** : il figure dans le champ `preuves[].fichier` de la réalisation, sur le cadre en pointillés du site, et dans `A_COMPLETER.md`.
3. `node build.mjs` : le cadre en pointillés est remplacé par l'image, avec la lightbox.

Pour ajouter une preuve nouvelle, ajoutez un objet dans `preuves` : `type` (capture, schema, document, code, lien), `fichier`, `legende` (ce qu'on voit), `ce_que_ca_prouve`, `competence`.

## Ajouter un document

Déposez le PDF dans `docs/` avec le nom attendu (voir `A_COMPLETER.md`) : `docs/CV_Kerem_Yilmaz.pdf`, `docs/certificat-ai-literacy.pdf`, etc. Les boutons « bientôt » deviennent alors des liens de téléchargement.

**Jamais dans `docs/`** : convention de stage, attestations signées, documents avec des données personnelles. Ils vont dans `docs-prives/` (clé USB) et sur Cyclades.

## Ajouter un article de veille

Dans `content/veille.json`, ajoutez un objet dans `articles` :

```json
{
  "titre": "Titre exact de l'article",
  "source": "CERT-FR",
  "date": "2027-03-02",
  "url": "https://… (vérifiée)",
  "categorie": "Menaces",
  "resume": "Deux phrases neutres.",
  "synthese_perso": "Ce que ça change pour un administrateur, avec mes mots."
}
```

Les catégories disponibles sont dans `categories`. Mettez aussi à jour `date_maj`. N'ajoutez **jamais** un article que vous n'avez pas lu à la source.

## Diaporama E5

`site/presentation-e5/index.html` (bouton « Présentation E5 » en haut de chaque page).

| Touche | Action |
|---|---|
| → / Espace / ↓ | diapositive suivante |
| ← / ↑ | précédente |
| Début / Fin | première / dernière |
| F | plein écran |
| N | mode orateur : notes, diapositive suivante, chronomètre (orange à 9:00, rouge à 10:00) |

Le lien `…/presentation-e5/index.html#5` ouvre directement la 5e diapositive. Chaque diapositive de projet a un lien « Voir la fiche détaillée » pour rebondir pendant les questions. Le texte des notes se modifie dans `content/presentation-e5.json`.

**Version PDF** : imprimez la page depuis le navigateur (Ctrl+P, « Enregistrer en PDF », marges « Aucune », graphiques d'arrière-plan activés) : une diapositive par page. La QA génère aussi `docs-prives/presentation-e5.pdf`.

Site sur le vidéoprojecteur : la touche **P** (ou l'icône de projecteur) active le **mode projection**, avec un texte plus grand et des contrastes renforcés.

## Tester hors ligne

1. `node build.mjs`
2. Coupez le Wi-Fi, puis ouvrez `site/index.html` par double-clic.
3. Tout doit fonctionner : navigation, filtres, thème, lightbox, diaporama.

QA automatique (captures dans `_qa/`, à regarder) :

```bash
cd tools/qa
npm install          # installe playwright-core (outil de test, pas une dépendance du site)
node qa.mjs          # captures dans _qa/v2, utilise Microsoft Edge ; QA_CHANNEL=chrome pour Chrome
```

## Déployer sur GitHub Pages

1. Créez le dépôt `kremsshack/e5` sur GitHub, puis :
   ```bash
   git remote add origin https://github.com/kremsshack/e5.git
   git push -u origin main
   ```
2. Sur GitHub, une seule fois : *Settings > Pages > Build and deployment > Source : Deploy from a branch*, puis *Branch : `gh-pages` / `(root)`* et *Save*. Laissez le champ *Custom domain* vide.
3. Ensuite, à chaque `git push` sur `main`, le workflow `.github/workflows/pages.yml` vérifie les liens et recopie `/site` dans la branche `gh-pages`. Pensez à lancer `node build.mjs` et à commiter `site/` avant de pousser.
4. Le site est en ligne sur `https://kremsshack.github.io/e5/`. Si l'URL est différente, mettez à jour `site_url` dans `profil.json` (la page 404 et la diapositive de conclusion s'en servent) et la cellule A5 dans `tools/tableau_synthese.py`.

Le dossier `/site` est aussi commité : il est donc toujours prêt à copier sur une clé.

## Clé USB de secours (le jour de l'épreuve)

Le portfolio inaccessible, c'est −10 points. Prévoyez une clé avec :

```
CLE-USB/
├── portfolio/            ← copie complète du dossier /site (ouvrir portfolio/index.html)
├── presentation-e5.pdf   ← docs-prives/presentation-e5.pdf (secours si aucun navigateur)
├── tableau-synthese-2027.xlsx et .pdf
└── docs-prives/          ← convention, attestations, CV complet
```

Avant de partir : `node build.mjs`, `node check-links.mjs`, copiez `site/` sur la clé, puis testez la clé sur **un autre ordinateur, sans Internet**.

## Ce que le site ne fait pas (volontairement)

Pas de framework, pas de CDN, pas de police distante, pas de traceur, pas de cookie, pas de formulaire. Les scripts sont des scripts classiques (et non des modules ES), parce que les modules sont bloqués en `file://`. Sans JavaScript, tout le contenu reste lisible : seuls les filtres, le thème et la lightbox sont des améliorations.
