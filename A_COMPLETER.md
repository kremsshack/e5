# À compléter

> Fichier généré par `node build.mjs` le 15/12/2026 16:31:16. Ne pas modifier à la main : corrige le contenu dans `/content`, puis relance le build.

| Élément | Nombre |
|---|---|
| Placeholders `[À COMPLÉTER]` / `[À RÉDIGER]` | 69 |
| Faits à confirmer | 23 |
| Preuves manquantes (captures, schémas) | 24 |
| Documents manquants | 5 |
| Alertes de couverture des compétences | 0 |

## Couverture des compétences

| Compétence | Réalisations confirmées |
|---|---|
| B1.1 Gérer le patrimoine informatique | 3 |
| B1.2 Répondre aux incidents et aux demandes d'assistance et d'évolution | 3 |
| B1.3 Développer la présence en ligne de l'organisation | 4 |
| B1.4 Travailler en mode projet | 3 |
| B1.5 Mettre à disposition des utilisateurs un service informatique | 5 |
| B1.6 Organiser son développement professionnel | 2 |

## À vérifier à la main

- [ ] `docs/tableau-synthese-2027.xlsx` : copie générée par `tools/tableau_synthese.py` (valeurs, plus le style des lignes déjà remplies recopié sur les lignes ajoutées). L'ouvrir dans Excel, vérifier la mise en page et les intitulés, puis renseigner le n° de candidat.
- [ ] CV : la version v7 mentionne une « alternance confirmée » (faux) et contient un numéro de téléphone. Fournir une version à jour en PDF dans `docs/CV_Kerem_Yilmaz.pdf`. La conversion de la v7 est rangée dans `docs-prives/` pour référence.
- [ ] Convention et attestations de stage : à garder dans `docs-prives/` (clé USB) et sur Cyclades, jamais en ligne.
- [ ] Veille : relire chaque article à la source et rédiger les synthèses personnelles.
- [ ] Diaporama : répéter avec le chronomètre (touche N), objectif 10:00.

## `content/certifications.json`

**Placeholders**

- [ ] `obtenues[0].organisme` : [À COMPLÉTER : organisme délivrant le certificat]

**Documents attendus**

- [ ] docs/certificat-ai-literacy.pdf (certificat AI Literacy)
- [ ] docs/certificat-cisco-intro-cybersecurity.pdf (certificat Introduction to Cybersecurity)

## `content/presentation-e5.json`

**Faits à confirmer**

- [ ] `retenir` : Les trois leçons de la conclusion sont une proposition : à reformuler avec tes mots.

**Placeholders**

- [ ] `slides[4].incident` : [À COMPLÉTER : un incident résolu, raconté en une ligne]

## `content/profil.json`

**Faits à confirmer**

- [ ] `profil_perso` : Garder ou retirer cette section ? Passer "afficher" à false pour la masquer.
- [ ] `site_url` : URL GitHub Pages supposée : à confirmer après la mise en ligne.
- [ ] `parcours.stage2` : Date de fin du stage à confirmer.

## `content/realisations/abv-habitat.json`

**Faits à confirmer**

- [ ] `categorie` : Catégorie à utiliser dans le tableau de synthèse : à valider avec le formateur.
- [ ] `periode` : Dates de la prestation à compléter.
- [ ] `livrables` : Le site est en ligne : renseigner son URL.

**Placeholders**

- [ ] `periode.debut` : [À COMPLÉTER]
- [ ] `periode.fin` : [À COMPLÉTER]
- [ ] `environnement[0]` : [À COMPLÉTER]
- [ ] `tests[0]` : [À COMPLÉTER : tests réalisés avant la livraison]
- [ ] `resultats[0]` : [À COMPLÉTER : date de mise en ligne]
- [ ] `livrables[0].fichier` : [À COMPLÉTER : URL du site ABV Habitat]

**Preuves attendues**

- [ ] src/img/projects/abv-accueil.webp : Page d'accueil du site ABV Habitat.
- [ ] src/img/projects/abv-galerie.webp : Galerie de réalisations alimentée par JSON.
- [ ] src/img/projects/abv-workspace.webp : Console d'administration Google Workspace (anonymisée).

## `content/realisations/ap1-aquafix.json`

**Faits à confirmer**

- [ ] `periode` : Le tableau de synthèse indiquait 01/2025 → 03/2026 (incohérent). Retenu : 01/2026 → 03/2026.
- [ ] `livrables` : Confirmer que le dépôt GitHub existe et qu'il est public.

**Placeholders**

- [ ] `livrables[0].fichier` : [À COMPLÉTER : URL du dépôt GitHub Aquafix]

**Preuves attendues**

- [ ] src/img/projects/aquafix-accueil.webp : Page d'accueil du site Aquafix.
- [ ] src/img/projects/aquafix-formulaire-mail.webp : Formulaire de contact et mail reçu.
- [ ] src/img/projects/aquafix-arborescence.webp : Arborescence des fichiers du projet.
- [ ] src/img/projects/aquafix-phpmailer.webp : Extrait du traitement PHPMailer (identifiants SMTP masqués).

## `content/realisations/ap2-parcus.json`

**Faits à confirmer**

- [ ] `periode` : Dates précises (12/03 → 26/06/2026) à vérifier sur un document.
- [ ] `incidents` : Incidents tirés de mon CR du 23/04/2026 : compléter le message exact et la démarche.

**Placeholders**

- [ ] `incidents[0].diagnostic` : [À COMPLÉTER : message exact et démarche]
- [ ] `incidents[1].symptome` : [À COMPLÉTER : comportement observé dans GLPI]
- [ ] `incidents[1].diagnostic` : [À COMPLÉTER : comment le problème a été repéré]
- [ ] `incidents[1].verification` : [À COMPLÉTER]
- [ ] `tests[4]` : [À COMPLÉTER : cycle complet d'un ticket GLPI]

**Preuves attendues**

- [ ] src/img/projects/parcus-ufw-status.webp : Règles UFW de SRV-LINUX-01 (refus par défaut, ports ouverts).
- [ ] src/img/projects/parcus-glpi-ldaps.webp : Annuaire LDAPS configuré dans GLPI.
- [ ] src/img/projects/parcus-inventaire-glpi.webp : Inventaire GLPI alimenté par l'agent.
- [ ] src/img/projects/parcus-ticket-glpi.webp : Ticket traité dans le helpdesk GLPI.
- [ ] src/img/projects/parcus-rustdesk.webp : Session RustDesk vers un poste du domaine via le serveur interne.
- [ ] src/img/projects/parcus-gantt.webp : Diagramme de Gantt du projet.

**Documents attendus**

- [ ] docs/parcus-dossier-technique.pdf (Dossier technique PARCUS)

## `content/realisations/ap3-ifide.json`

**Faits à confirmer**

- [ ] `contribution_perso` : Préciser ma part dans les éléments partagés entre les sites.
- [ ] `periode` : Date de fin du projet à compléter.

**Placeholders**

- [ ] `periode.fin` : [À COMPLÉTER : date de fin]
- [ ] `contribution_perso[3]` : [À COMPLÉTER : ma part dans les éléments partagés (VPN IPsec, réplication AD, DHCP Failover)]
- [ ] `repartition[3].kerem` : [À COMPLÉTER]
- [ ] `repartition[3].binome` : [À COMPLÉTER]
- [ ] `architecture.tableau_serveurs[2].ip` : [À COMPLÉTER]
- [ ] `incidents[0].symptome` : [À COMPLÉTER : message d'erreur exact observé]
- [ ] `incidents[0].diagnostic` : [À COMPLÉTER : démarche suivie]
- [ ] `incidents[0].cause` : [À COMPLÉTER]
- [ ] `incidents[0].solution` : [À COMPLÉTER]
- [ ] `incidents[0].verification` : [À COMPLÉTER : sortie de repadmin /replsummary sans erreur]
- [ ] `incidents[1].symptome` : [À COMPLÉTER]
- [ ] `incidents[1].diagnostic` : [À COMPLÉTER]
- [ ] `incidents[1].cause` : [À COMPLÉTER]
- [ ] `incidents[1].solution` : [À COMPLÉTER]
- [ ] `incidents[1].verification` : [À COMPLÉTER]
- [ ] `incidents[2].symptome` : [À COMPLÉTER]
- [ ] `incidents[2].diagnostic` : [À COMPLÉTER]
- [ ] `incidents[2].cause` : [À COMPLÉTER]
- [ ] `incidents[2].solution` : [À COMPLÉTER]
- [ ] `incidents[2].verification` : [À COMPLÉTER]
- [ ] `incidents[3].symptome` : [À COMPLÉTER]
- [ ] `incidents[3].diagnostic` : [À COMPLÉTER]
- [ ] `incidents[3].cause` : [À COMPLÉTER]
- [ ] `incidents[3].solution` : [À COMPLÉTER]
- [ ] `incidents[3].verification` : [À COMPLÉTER]
- [ ] `incidents[4].symptome` : [À COMPLÉTER]
- [ ] `incidents[4].diagnostic` : [À COMPLÉTER]
- [ ] `incidents[4].cause` : [À COMPLÉTER]
- [ ] `incidents[4].solution` : [À COMPLÉTER]
- [ ] `incidents[4].verification` : [À COMPLÉTER]
- [ ] `incidents[5].symptome` : [À COMPLÉTER]
- [ ] `incidents[5].diagnostic` : [À COMPLÉTER]
- [ ] `incidents[5].cause` : [À COMPLÉTER]
- [ ] `incidents[5].solution` : [À COMPLÉTER]
- [ ] `incidents[5].verification` : [À COMPLÉTER]
- [ ] `tests[0]` : [À COMPLÉTER : réplication AD vérifiée (repadmin /replsummary)]
- [ ] `tests[1]` : [À COMPLÉTER : bascule DHCP Failover testée]
- [ ] `tests[2]` : [À COMPLÉTER : tunnel IPsec monté et trafic inter-sites vérifié]
- [ ] `tests[3]` : [À COMPLÉTER : accès aux partages chiffrés selon les droits de chaque groupe]

**Preuves attendues**

- [ ] src/img/projects/ifide-pfsense-ipsec.webp : Règles pfSense et tunnel VPN IPsec monté.
- [ ] src/img/projects/ifide-repadmin.webp : Sortie de repadmin /replsummary.
- [ ] src/img/projects/ifide-dhcp-failover.webp : Configuration du DHCP Failover.
- [ ] src/img/projects/ifide-dfs.webp : Espace de noms et réplication DFS.
- [ ] src/img/projects/ifide-smb-chiffre.webp : Partage SMB avec EncryptData=True.
- [ ] src/img/projects/ifide-acl-ntfs.webp : ACL NTFS d'un dossier de groupe.

## `content/realisations/portfolio.json`

**Faits à confirmer**

- [ ] `livrables` : Créer le dépôt kremsshack/portfolio-e5 (ou kremsshack.github.io) puis confirmer l'URL.

## `content/realisations/stage-cote-a-cote.json`

**Faits à confirmer**

- [ ] `materiel` : Matériel prévisionnel : remplacer par le matériel réellement installé.
- [ ] `architecture` : Plan d'adressage prévisionnel.
- [ ] `bilan` : Bilan provisoire, à réécrire en fin de stage.
- [ ] `competences` : Compétences visées, à confirmer en fin de stage.
- [ ] `existant` : Existant décrit de façon générique : à vérifier sur place.

**Preuves attendues**

- [ ] src/img/projects/cote-a-cote-architecture.webp : Architecture cible (prévisionnelle) du réseau du restaurant.
- [ ] src/img/projects/cote-a-cote-vlan.webp : Configuration des VLAN.

## `content/realisations/stage-netz.json`

**Faits à confirmer**

- [ ] `contribution_perso` : Vérifier que j'ai bien réalisé seul le réseau du commerce ou préciser la part du tuteur.

**Placeholders**

- [ ] `environnement[1]` : [À COMPLÉTER : modèle]
- [ ] `incidents[0].symptome` : [À COMPLÉTER : message exact]
- [ ] `incidents[0].diagnostic` : [À COMPLÉTER : étapes suivies, par exemple ordre de démarrage, entrées UEFI, état du disque]
- [ ] `incidents[0].cause` : [À COMPLÉTER]
- [ ] `incidents[0].risques` : [À COMPLÉTER : alternatives proposées, par exemple remplacement du matériel]
- [ ] `incidents[0].verification` : [À COMPLÉTER : démarrage normal, Windows Update fonctionnel, données du client intactes]
- [ ] `tests[0]` : [À COMPLÉTER : méthode de test]
- [ ] `bilan` : [À COMPLÉTER : ce que ce stage m'a apporté, en 3 ou 4 phrases]

**Preuves attendues**

- [ ] src/img/projects/netz-reseau-commerce.webp : Schéma du réseau du commerce client (anonymisé).
- [ ] src/img/projects/netz-procedure-grub-uefi.webp : Procédure documentée du diagnostic GRUB/UEFI.
- [ ] src/img/projects/netz-app-sav.webp : Application SAV : dépôt d'une demande de réparation.

**Documents attendus**

- [ ] docs/rapport-stage-netz.pdf (Rapport de stage)

## `content/skills.json`

**Faits à confirmer**

- [ ] `Assistants IA pour la documentation et le développement`
- [ ] `BitLocker` : Sur PARCUS, BitLocker a été réalisé par Arthur (appui de ma part) : niveau à confirmer.

## `content/veille.json`

**Faits à confirmer**

- [ ] `articles` : Articles sélectionnés et vérifiés le 15/12/2026. Relire chaque source et rédiger les synthèses personnelles avant l'épreuve.

**Placeholders**

- [ ] `articles[0].synthese_perso` : [À RÉDIGER PAR KEREM]
- [ ] `articles[1].synthese_perso` : [À RÉDIGER PAR KEREM]
- [ ] `articles[2].synthese_perso` : [À RÉDIGER PAR KEREM]
- [ ] `articles[3].synthese_perso` : [À RÉDIGER PAR KEREM]
- [ ] `articles[4].synthese_perso` : [À RÉDIGER PAR KEREM]
- [ ] `articles[5].synthese_perso` : [À RÉDIGER PAR KEREM]
- [ ] `articles[6].synthese_perso` : [À RÉDIGER PAR KEREM]
- [ ] `articles[7].synthese_perso` : [À RÉDIGER PAR KEREM]

## `docs/`

**Documents attendus**

- [ ] docs/CV_Kerem_Yilmaz.pdf (cv)
