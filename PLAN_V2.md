# Plan V2 : refonte « Onda » et corrections

**Objectif :** refaire tout le front avec le langage visuel du template Onda (8B, MIT), sans perdre le hors-ligne, le générateur ni les données ; appliquer les corrections de contenu, du diaporama et les bugs.

**Architecture :** on garde `build.mjs` et `/content`. Les gabarits et le CSS sont réécrits. Les animations au scroll du template sont portées en CSS (`animation-timeline`) avec un repli statique. Le petit script de mesure du template est adapté, sans le lissage de la molette.

## Contraintes globales
- Rien n'est inventé ; `/content` fait foi. Jamais « j'ai fait l'AD, les GPO ou BitLocker » pour PARCUS. SRV-LINUX-01 = 192.168.100.103. Formule : « 83 postes prévus, validé sur un poste de test en maquette ».
- Fonctionne en `file://` et sur GitHub Pages : polices woff2 auto-hébergées (Gabarito, Onest, JetBrains Mono), aucune ressource externe.
- Aucun `[À COMPLÉTER` visible en production sur l'accueil ni dans le diaporama (mention sobre ailleurs) ; tout reste visible avec `--dev`.
- Accent = un seul token (`--accent`), violet par défaut, variante cyan capturée.

## Tâches
1. **Contenu** : `skills.json` (preuves PARCUS limitées à Linux, GLPI, LDAPS, RustDesk), champs courts du diaporama dans `presentation-e5.json`, lignes du tableau de synthèse (dates Netz, B1.3, contribution PARCUS).
2. **Polices et tokens** : Gabarito et Onest en woff2, `tokens.css` (couleurs 8B + accent), atomes du template (`m-text-*`, `m-dot`, `m-btn`, `m-badge`, etc.).
3. **Gabarits** : nav en pilule et menu plein écran, accueil en 9 sections (Kerem., positionnement, réalisations, compétences en roue, démarche en anneau, compétences techniques empilées, veille, parcours, contact), pages intérieures lisibles (17–18 px, sommaire collant).
4. **Schémas** : PARCUS et IFIDE redessinés pour fond clair (connecteurs orthogonaux, accent sur ma brique), graphe radial réalisations → compétences pour le rond du hero et la slide 1. Les preuves de type schéma sont rendues en SVG inline (corrige la case noire).
5. **Diaporama** : scène fixe 1920×1080, 10 slides, champs courts sans troncature, slide PARCUS centrée sur ma contribution et un incident LDAP, mode orateur, chrono, F, impression.
6. **Vérification** : `build`, `check-links`, QA Playwright (375, 768, 1280, 1024×768 + 10 slides) dans `_qa/v2/`, captures `accent-violet` / `accent-cyan`, détecteur `impeccable`, grep AD/GPO/BitLocker, PDF du diaporama, tableau xlsx/pdf, `A_COMPLETER.md`, commit.

## Points de vigilance
- Les animations ne doivent jamais masquer du contenu sans JS, en mouvement réduit ou dans un navigateur sans `animation-timeline` (Firefox, Safari anciens).
- La roue des 6 compétences et la piste horizontale ne doivent pas créer de défilement horizontal à 375 px.
- La matrice reste un vrai `<table>` lisible au vidéoprojecteur.
- Le diaporama en 1024×768 : la scène 16:9 est réduite (bandes noires), donc le texte doit rester ≥ 28 px sur la scène.
- Le PDF du diaporama et l'impression : une slide par page, sans HUD.
