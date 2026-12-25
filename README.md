# 🦊 Héros du CE1

Application web éducative en français pour les enfants de **CE1 (7 ans)**, pensée pour les enfants **TDAH** et **dyslexiques** : français et mathématiques sous forme de missions courtes, avec des étoiles, des badges et une mascotte, **sans chrono et sans note**.

Elle suit les programmes du cycle 2 (annexes 3 et 4) et la démarche **Spec Driven Development** : la spécification et un prompt pack pour IA se trouvent dans [`specs/`](specs/) et [`PROMPTS.md`](PROMPTS.md).

| Accueil | Question avec pavé numérique | Collection |
|---|---|---|
| ![Accueil](docs/captures/accueil.png) | ![Pavé numérique](docs/captures/pave-numerique.png) | ![Collection](docs/captures/collection.png) |

## Ce que fait l'application

- **22 missions** : 10 en français, 12 en mathématiques (voir le tableau ci-dessous).
- **2 formats de réponse** : choix multiples (2 à 4 propositions) ou pavé numérique pour les calculs et les nombres.
- **Bienveillance** : une question par écran, pas de chrono, pas de mot « faux ». Mauvaise réponse → un indice et un réessai. Deux mauvaises réponses → la bonne réponse et son explication.
- **Récompenses** : +1 étoile par bonne réponse du premier coup, +2 si la mission est réussie sans faute ; maîtrise de la mission sur 3 étoiles ; 29 badges (22 badges de mission + 7 badges d'étape) ; écran de collection ; « Mission du jour ».
- **Questions toujours nouvelles** en maths grâce à des générateurs (nombres, calcul mental, tables d'addition, doubles et moitiés, compléments, opérations, problèmes, fractions, horloge, graphiques).
- **Visuels pédagogiques en SVG** : fractions (camembert, barre), horloges, figures, opérations posées, diagrammes en barres, tableaux à double entrée, mots en syllabes.
- **Espace adulte** : suivi par profil (étoiles, missions terminées, parties, temps de jeu, détail par mission), réinitialisation et suppression.

## Accessibilité TDAH / dyslexie

- Police **OpenDyslexic activée par défaut** (espacement des lettres et des mots renforcé), retour possible à une police standard.
- **Trois tailles de texte** (Normal, Grand, Très grand).
- **Lecture à voix haute** (synthèse vocale du navigateur) : automatique ou à la demande avec le bouton « Écouter ». Le texte est toujours affiché.
- **Mode calme** : supprime animations et confettis.
- **Pause calme** avec respiration guidée ; « Quitter » ne fait jamais perdre d'étoile.
- Grandes cibles tactiles, focus clavier visible, contrastes travaillés (objectif WCAG AA), libellés ARIA, modales accessibles.
- Aucune ressource externe : polices, sons (Web Audio) et visuels sont locaux.

## Contenu pédagogique

| Id | Matière | Mission | Sous-domaine |
|---|---|---|---|
| `fr-sons` | Français | Sons et syllabes | Lecture · décodage |
| `fr-mots` | Français | Mots et sens | Vocabulaire |
| `fr-phrase` | Français | La phrase | Grammaire |
| `fr-accords` | Français | Accords et verbes | Orthographe grammaticale |
| `fr-ortho` | Français | Orthographe des mots | Orthographe lexicale |
| `fr-lire` | Français | Je lis, je comprends | Lecture · compréhension |
| `fr-ecoute` | Français | J'écoute, je comprends | Oral |
| `fr-sujet-verbe` | Français | Le sujet et le verbe | Grammaire · sujet et verbe |
| `fr-pronoms` | Français | Les pronoms personnels | Grammaire · pronoms |
| `fr-c-s` | Français | La lettre C et la lettre S | Orthographe · lettres C et S |
| `math-nombres` | Maths | Nombres jusqu'à 1000 | Numération |
| `math-calcul` | Maths | Calcul malin | Calcul mental |
| `math-operations` | Maths | Opérations | Les quatre opérations |
| `math-problemes` | Maths | Problèmes pas à pas | Résolution de problèmes |
| `math-fractions` | Maths | Fractions et partage | Fractions |
| `math-mesures` | Maths | Mesures et monnaie | Grandeurs et mesures |
| `math-temps` | Maths | L'heure et les durées | Repérage dans le temps |
| `math-geo` | Maths | Formes, solides et espace | Espace et géométrie |
| `math-donnees` | Maths | Enquêtes et graphiques | Organisation et gestion de données |
| `math-tables` | Maths | Tables d'addition | Calcul mental · tables |
| `math-doubles` | Maths | Doubles et moitiés | Calcul mental · doubles et moitiés |
| `math-complements` | Maths | Compléments à 10 et à 100 | Calcul mental · compléments |

Le détail (notions travaillées, exemples, limites) est dans [`specs/programme-ce1.md`](specs/programme-ce1.md).

## Démarrage

Prérequis : **Node.js 22.5 ou plus** (testé avec Node 24). Aucune dépendance npm : `npm install` est inutile.

```bash
npm start
# puis ouvrir http://localhost:3000
```

Variables d'environnement facultatives :

| Variable | Rôle | Défaut |
|---|---|---|
| `PORT` | Port HTTP | `3000` |
| `CE1_DB_PATH` | Chemin de la base SQLite | `data/ce1.db` |

`npm run dev` relance le serveur automatiquement à chaque modification (`node --watch`).

La base est créée automatiquement au premier démarrage. Pour repartir de zéro : arrêter le serveur et supprimer le dossier `data/`.

## Structure du projet

```
server.js                 Serveur HTTP + API JSON + SQLite (node:http, node:sqlite)
content/catalog.json      Source de vérité : 22 missions, 8 avatars, 7 badges d'étape
public/
  index.html              Page unique
  css/styles.css          Design system et accessibilité
  fonts/                  Fredoka, Nunito, OpenDyslexic + licences OFL
  js/core.js              Utilitaires (tirage, qcm, échappement)
  js/visuals.js           Visuels SVG (fractions, horloges, figures…)
  js/data/francais.js     Banques de questions de français
  js/data/maths.js        Banques et générateurs de mathématiques
  js/app.js               Application monopage (écrans, jeu, réglages)
specs/                    constitution, specification, plan, taches, programme-ce1
PROMPTS.md                Prompt pack SDD pour IA
docs/captures/            Captures d'écran
data/                     Base SQLite (générée, non versionnée)
```

## API

| Méthode | Route | Rôle |
|---|---|---|
| GET | `/api/health` | Vérification de vie |
| GET | `/api/catalog` | Catalogue des missions, avatars et badges |
| GET | `/api/profiles` | Liste des profils avec totaux |
| POST | `/api/profiles` | Créer un profil `{ name, avatar }` |
| GET | `/api/profiles/:id` | Détail d'un profil |
| GET | `/api/profiles/:id/progress` | Progression complète (étoiles, badges, statistiques par mission) |
| POST | `/api/profiles/:id/sessions` | Enregistrer une mission `{ missionId, score, total, durationSec }` |
| POST | `/api/profiles/:id/reset` | Effacer sessions et badges, garder le profil |
| DELETE | `/api/profiles/:id` | Supprimer le profil et sa progression |

Le barème (étoiles, maîtrise, badges) est **recalculé par le serveur**. Le détail est dans [`specs/plan.md`](specs/plan.md).

## Données et confidentialité

- Prénom ou surnom (16 caractères max), avatar, résultats : stockés **localement** dans SQLite (`data/ce1.db`).
- Réglages d'accessibilité : stockés dans le navigateur (`localStorage`).
- Aucune donnée envoyée sur Internet, aucun compte, aucun traceur, aucune publicité.
- La porte de l'espace adulte (« 6 × 7 = 42 ») est un simple garde-fou contre les clics d'enfants, **pas une authentification**.

## Documentation SDD et prompts

| Fichier | Contenu |
|---|---|
| [`specs/constitution.md`](specs/constitution.md) | Règles non négociables (pédagogie, accessibilité, données, stack, sécurité) |
| [`specs/specification.md`](specs/specification.md) | Exigences FR-01 à FR-10, scénarios d'acceptation, limites |
| [`specs/plan.md`](specs/plan.md) | Architecture, schéma SQLite, API, moteur de jeu, design system, décisions |
| [`specs/taches.md`](specs/taches.md) | Tâches faites et restantes |
| [`specs/programme-ce1.md`](specs/programme-ce1.md) | Lien entre les missions et les programmes de français et de maths |
| [`PROMPTS.md`](PROMPTS.md) | Prompts à copier-coller dans une IA (étape 0 à 8 + prompts de correction, d'ajout de mission, de revue) |

**Utiliser les prompts :** ouvrir une IA de code qui a accès au dossier (ou au dépôt), lui donner les fichiers de `specs/`, puis envoyer les prompts de `PROMPTS.md` dans l'ordre, un seul à la fois.

## Dépôt GitHub

Le dépôt cible indiqué au départ est **`https://github.com/superpawpatrol/school-ce1`**.

> **État de la livraison :** la version 1.0 est publiée sur la branche **`v1.0`** du dépôt connecté **`https://github.com/superpawpatrol/freebuff-schools`**. Le dépôt `school-ce1` n'était pas connecté : rien n'y a été poussé.

Pour reporter le projet sur `school-ce1` (à faire par vous, ou à demander à une IA connectée à ce dépôt) :

```bash
git clone --branch v1.0 https://github.com/superpawpatrol/freebuff-schools.git school-ce1
cd school-ce1
git remote set-url origin https://github.com/superpawpatrol/school-ce1.git
git push -u origin v1.0
```

Le dossier `data/` (base SQLite) et `node_modules/` ne sont pas versionnés.

## Vérifications effectuées

- `node --check` sur `server.js` et les 5 fichiers JS de `public/js/` : OK après la dernière modification.
- Validation du contenu : 22 banques présentes, réponses et explications valides, 400 tirages par générateur, rendu des visuels : OK.
- Test de fumée API (base temporaire) : santé, catalogue, création et validation de profil, session parfaite (7 étoiles, badges `mission`, `Premier pas`, `Sans faute`), refus des entrées invalides, progression, réinitialisation, suppression, fichiers statiques, traversée de répertoire bloquée : OK.
- Parcours dans un navigateur (Chromium piloté) : création de profil, carte, introduction, QCM, pavé numérique, indice, mauvaise réponse puis réponse révélée, pause, résultat, collection, réglages (police, mode calme), porte adulte, espace adulte, suppression du profil de test. Aucune erreur console. Largeurs observées : 432, 500 et 1009 px.

**Non vérifié :** lecture avec un vrai lecteur d'écran, qualité audio réelle de la synthèse vocale, Safari/iOS, largeur 360 px exactement, audit formel RGAA/WCAG, test avec des enfants, relecture des contenus par un enseignant de CE1.

## Limites connues

- La synthèse vocale dépend des voix disponibles sur l'appareil.
- L'écriture de textes et la lecture à voix haute (fluence) ne sont pas évaluées en V1.
- Les données sont liées à la machine : pas de sauvegarde ni de synchronisation.
- L'application n'a pas de valeur thérapeutique ou diagnostique.

## Licences

- Code : licence MIT (voir `package.json`).
- Polices : Fredoka, Nunito, OpenDyslexic — SIL Open Font License 1.1 (voir [`public/fonts/LICENCES.md`](public/fonts/LICENCES.md) et `public/fonts/licenses/`).
