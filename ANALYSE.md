# Analyse de départ et direction visuelle

> Étapes 1 et 2 du §12 du cahier des charges, rédigées le 15/12/2026.

## 1. Écarts relevés dans l'ancien site et les documents

| Source | Affirmation | Traitement |
|---|---|---|
| Site, CV, présentation | « Alternance confirmée Netz 2026–2027 » | **Supprimée** partout (faux). |
| Site, tableau .xlsx (A10) | Aquafix « livré à un client réel » | Supprimée : entreprise fictive (AP1). |
| CV v7 | Aquafix « en cours de négociation avec le client pour achat » | Non reprise. À clarifier (voir questions). |
| Site, tableau .xlsx (A20) | App SAV « en production / utilisée au quotidien » | Supprimée : statut à préciser. |
| Site (compétences, PARCUS) | Windows Server 2022 | Corrigé en **2025**. |
| Présentation, tableau | Session 2026 | Corrigée en **2027**. |
| Site | Barres de compétences en %, compteurs animés à 0 | Remplacés par 4 niveaux honnêtes. |
| Site | 6 articles de veille + pipeline « RSS → IA → Notion → Claude API » présenté comme opérationnel | Articles supprimés, pipeline présenté « en conception ». |
| Site | « Disponible pour une alternance dès septembre 2026 » | Supprimée (obsolète). |
| Ancienne présentation, slide 3 | PARCUS coché B1.3 et B1.6, Aquafix coché B1.6 | Matrice refaite selon le §3.10. |
| Tableau .xlsx (B10) | Aquafix « 01/2025 au 03/2026 » | Incohérent : le BTS commence en 09/2025. Retenu 01/2026 → 03/2026, *à confirmer*. |
| Tableau .xlsx (B9) | PARCUS du **12/03/26 au 26/06/26** | Dates précises reprises (cohérentes avec le §3.4). |
| Tableau .xlsx (A9) | « Société des Parkings de l'Eurométropole de Strasbourg » | Formulation du cahier des charges conservée (« société de gestion de stationnement »). |
| CV v7 | Contient un numéro de téléphone, une adresse hotmail et l'alternance « confirmée » | **Pas publié en ligne** : converti dans `docs-prives/`, à mettre à jour (voir `A_COMPLETER.md`). |
| CV v7 | Lab : Metasploitable, Nmap, John the Ripper, démonstration de buffer overflow + rapport de remédiation | Repris dans le lab personnel (niveau « Pratiqué en lab »). Rapport de remédiation : preuve à fournir. |
| Ancien site | E-mail `kryilmaz@proton.me` | L'orthographe « proton.me » est confirmée par l'ancien site et les mentions légales. |

## 2. Questions (aucune n'est bloquante : des valeurs par défaut prudentes sont appliquées)

1. **Noms des camarades d'AP3** en ligne ? Par défaut, je n'affiche que « 2 camarades » (le nom d'Arthur Simon, déjà public sur l'ancien site, est conservé pour l'AP2). Le choix se fait par un drapeau dans `content/realisations/ap3-ifide.json`.
2. **Vizir** est-il déclaré (SIRET) ? Par défaut : « mon activité de prestations informatiques ».
3. **Section « profil personnel »** : affichée, courte, et marquée *à confirmer*.
4. **App SAV Netz** : quel est son statut réel (prototype, livrée, utilisée) ?
5. **CV** : une version à jour (sans alternance, sans téléphone si tu préfères) est à fournir pour le bouton « Télécharger le CV ».

## 3. Direction visuelle

**Sujet** : le dossier d'un technicien systèmes et réseaux, lu par un jury qui doit vérifier vite. Le site doit ressembler à une **console d'exploitation bien tenue**, pas à une plaquette.

**Couleurs (tokens)**

| Rôle | Valeur |
|---|---|
| `--bg` nuit | `#0B0F17` |
| `--surface` | `#111723` |
| `--line` (bordure 1px) | `#1F2836` |
| `--text` | `#E6E9EF` |
| `--muted` | `#98A2B3` |
| `--accent` cyan | `#22D3EE` (≈ 10 % de la surface visuelle) |
| États | succès `#4ADE80` · en cours `#F5B84B` · à confirmer `#E8D44D` (mode dev) |

**Typographie** : Inter variable pour le texte, et JetBrains Mono **uniquement pour les objets techniques** (noms d'hôtes, IP, commandes, codes B1.x). La mono a un sens : elle désigne quelque chose qu'on pourrait taper dans un terminal. Les titres sont en Inter 600, avec une approche légèrement serrée. Pas de capitales espacées en série.

**Signature (le seul endroit audacieux)** : la **topologie des compétences**. Sur l'accueil, les 6 compétences B1.x sont des nœuds reliés aux réalisations qui les prouvent, comme un schéma réseau ; chaque nœud et chaque lien est cliquable. Le même langage (nœuds, liens, segments colorés) est repris dans les schémas PARCUS et IFIDE. Le reste reste calme : grille de points discrète dans le hero, cartes à bordure 1px, aucune ombre décorative.

**Mise en page** : alignement à gauche, colonne de lecture d'environ 70 caractères, grille à 12 colonnes sur desktop. Les fiches de réalisation ont une table des matières collante à gauche.

```
┌ nav ─────────────────────────────────────── [Présentation E5] ┐
│ KY  Kerem Yilmaz                                               │
│ Technicien systèmes & réseaux en formation      ┌ topologie ┐ │
│ BTS SIO SISR · session 2027                     │ B1.1──AP2 │ │
│ [CV] [Tableau de synthèse] [Présentation E5]    │  │  ╲     │ │
│                                                 │ B1.2  AP3 │ │
│                                                 └───────────┘ │
├ Réalisations (cartes) ────────────────────────────────────────┤
```

**Contrôle anti-générique** : pas d'eyebrows en capitales au-dessus de chaque titre, pas de « → » systématique sur les liens, numérotation réservée aux vraies séquences (timeline, étapes, slides). Le mouvement se limite à une seule apparition orchestrée du hero, plus les retours d'état (filtres, lightbox).
