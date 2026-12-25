# Plan technique — Héros du CE1 (V1)

## 1. Vue d'ensemble

```
  Navigateur (enfant / adulte)
  ┌─────────────────────────────────────────────────────────┐
  │  public/index.html                                       │
  │  public/css/styles.css   (design system + accessibilité) │
  │  public/js/core.js       (utilitaires : qcm, tirage)     │
  │  public/js/visuals.js    (SVG : fractions, horloges…)     │
  │  public/js/data/*.js     (banques de questions + générateurs) │
  │  public/js/app.js        (état, rendu, jeu, réglages)    │
  │  public/fonts/*          (Fredoka, Nunito, OpenDyslexic) │
  └──────────────────────────────┬──────────────────────────┘
                                 │ fetch JSON (même origine)
  ┌──────────────────────────────▼──────────────────────────┐
  │  server.js — Node.js ≥ 22.5, node:http, node:sqlite      │
  │  · fichiers statiques de public/                         │
  │  · API JSON /api/*                                       │
  │  · barème, badges et validation côté serveur             │
  └──────────────────────────────┬──────────────────────────┘
                                 │
                    data/ce1.db (SQLite, créé au démarrage)
                    content/catalog.json (source de vérité
                    des missions, avatars et badges d'étape)
```

Choix structurants (voir §9) : zéro dépendance npm, JavaScript natif sans framework, contenu pédagogique côté client, progression côté serveur, réglages d'accessibilité dans le navigateur.

## 2. Arborescence

```
school-ce1/
├── server.js                     # serveur HTTP + API + SQLite
├── package.json                  # scripts start / dev, engines >= 22.5
├── content/catalog.json          # 22 missions, 7 badges d'étape, avatars, 5 questions/mission
├── public/
│   ├── index.html
│   ├── css/styles.css
│   ├── fonts/                    # polices + licences OFL
│   └── js/
│       ├── core.js               # CE1.shuffle, randInt, pick, sample, qcm, escapeHtml
│       ├── visuals.js            # CE1_VISUALS.render(visual) → SVG/HTML
│       ├── data/francais.js      # CE1_BANKS['fr-*']
│       ├── data/maths.js         # CE1_BANKS['math-*']
│       └── app.js                # application monopage
├── specs/                        # constitution, specification, plan, taches, programme-ce1
├── docs/captures/                # captures d'écran (README)
├── PROMPTS.md                    # prompt pack pour IA (SDD)
├── README.md
└── .gitignore                    # data/, node_modules/, logs
```

Fichiers générés au démarrage (non versionnés) : `data/ce1.db`, `data/ce1.db-wal`, `data/ce1.db-shm`.

## 3. Rôles des modules front

| Fichier | Responsabilité |
|---|---|
| `core.js` | `shuffle`, `randInt`, `pick`, `sample`, `qcm(correct, wrongs, base)` (mélange les propositions et renvoie l'index de la bonne réponse), `escapeHtml`. |
| `visuals.js` | `render(visual)` : `fraction` (camembert/barre), `clock`, `shape`, `word` (syllabes colorées), `column` (opération posée), `barchart`, `table`. Tout est en SVG/HTML local, avec `aria-label`. |
| `data/francais.js` | 10 banques statiques (`questions`), 9 à 16 questions par mission. |
| `data/maths.js` | Banques statiques + générateurs (`generate()`, `staticCount`). Helpers : `numQ` (choix numériques), `padQ` (pavé numérique). |
| `app.js` | État global, routeur de vues (`profiles`, `home`, `intro`, `game`, `result`, `collection`, `adult`), modales (`settings`, `pause`, `adult-gate`), moteur de session, barème local d'affichage, synthèse vocale, sons Web Audio, confettis, appels API. |

Chargement : scripts classiques (`defer`) dans l'ordre `core.js`, `visuals.js`, `data/francais.js`, `data/maths.js`, `app.js`. Pas de bundler, pas de module ES.

## 4. Modèle de données SQLite

Base : `data/ce1.db` (surcharge : variable d'environnement `CE1_DB_PATH`). `PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;`

```sql
CREATE TABLE profiles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  avatar TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_id INTEGER NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  mission_id TEXT NOT NULL,
  score INTEGER NOT NULL,       -- bonnes réponses du premier coup
  total INTEGER NOT NULL,       -- nombre de questions (5)
  rating INTEGER NOT NULL,      -- 1..3, calculé par le serveur
  stars INTEGER NOT NULL,       -- score + 2 si score = total
  duration_sec INTEGER NOT NULL DEFAULT 0,
  played_at TEXT NOT NULL       -- ISO 8601
);

CREATE TABLE badges (
  profile_id INTEGER NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  badge_id TEXT NOT NULL,       -- 'mission:<id>' ou identifiant d'étape
  earned_at TEXT NOT NULL,
  PRIMARY KEY (profile_id, badge_id)
);

CREATE INDEX idx_sessions_profile ON sessions(profile_id, id);
```

Les dates sont stockées en ISO 8601 (UTC) et affichées au format court français (`jour mois`).

## 5. API JSON

Toutes les réponses sont en JSON UTF-8, `Cache-Control: no-store`. Erreurs : `{ "error": "message en français" }` avec un code HTTP adapté.

| Méthode | Route | Corps | Réponse | Notes |
|---|---|---|---|---|
| GET | `/api/health` | — | `{ ok: true, app: "Héros du CE1" }` | Vérification de vie |
| GET | `/api/catalog` | — | contenu de `content/catalog.json` | Missions, avatars, badges d'étape, `questionsPerMission` |
| GET | `/api/profiles` | — | `[{ id, name, avatar, createdAt, totalStars, sessionsCount, lastPlayed }]` | Tri par id |
| POST | `/api/profiles` | `{ name, avatar }` | `201` + profil | Nom 1–16 caractères après normalisation des espaces ; avatar dans la liste ; 12 profils max ; erreurs 400 |
| GET | `/api/profiles/:id` | — | `{ id, name, avatar, createdAt }` | 404 si absent |
| GET | `/api/profiles/:id/progress` | — | `{ profile, totalStars, sessionsCount, totalDurationSec, badges[], missionStats{}, recent[] }` | `missionStats[id] = { plays, bestRating, bestScore, total, lastPlayed, stars }` |
| POST | `/api/profiles/:id/sessions` | `{ missionId, score, total, durationSec }` | `201` + `{ session, newBadges[], totalStars }` | `missionId` connu ; `total` entier 1–10 ; `score` entier 0–total ; `rating` et `stars` recalculés ; `durationSec` borné 0–3600 ; badges mission + étapes |
| POST | `/api/profiles/:id/reset` | — | `{ ok: true }` | Supprime sessions et badges, garde le profil |
| DELETE | `/api/profiles/:id` | — | `{ ok: true }` | Supprime le profil (cascade sessions et badges) |
| GET | `/` et fichiers | — | fichiers de `public/` | `index.html` par défaut ; repli monopage pour une route sans extension ; 404 sinon ; chemin hors `public/` refusé |

Règles de calcul (serveur, `server.js`) :

```
rating = (score === total) ? 3 : (score / total >= 0.6 ? 2 : 1)
stars  = score + (score === total ? 2 : 0)
```

Badges :
- badge de mission `mission:<id>` inséré avec `INSERT OR IGNORE` à chaque session ;
- étapes évaluées après insertion à partir de toutes les sessions du profil : `first-mission`, `perfect`, `stars-50`, `stars-100`, `fr-explorer` (10 missions de français), `math-explorer` (12 missions de maths), `champion` (22 missions) ;
- seuls les badges nouvellement insérés sont renvoyés dans `newBadges`.

Sécurité : corps limité à 16 Ko, JSON objet obligatoire, identifiants numériques vérifiés, requêtes préparées, avatars limités au catalogue, aucun secret.

## 6. Moteur de jeu (client)

### 6.1 Format d'une question

```js
// QCM
{
  prompt: 'Combien de syllabes entends-tu dans le mot « chapeau » ?',
  choices: ['4 syllabes', '2 syllabes', '3 syllabes', '1 syllabe'], // 2 à 4 entrées (texte ou { emoji, text })
  answer: 1,                       // index de la bonne réponse
  hint: 'Frappe dans tes mains…',  // facultatif
  explain: 'On entend 2 syllabes : cha - peau.',
  passage: '…',                    // facultatif : texte à lire / écouter
  visual: { kind: 'word', parts: ['ba', 'teau'] } // facultatif
}
// Pavé numérique : pas de champ choices, answer est un nombre
{ prompt: 'Pose et calcule : 245 + 437', answer: 682, visual: { kind: 'column', terms: [245, 437], op: '+' }, … }
```

Construction d'une session (`buildQuestions(missionId, 5)`) :
- si la banque a un générateur : tirer `staticCount` questions statiques (au hasard) puis générer jusqu'à 5 questions, sans doublon de clé `prompt|réponse|visuel` (300 essais max, puis complément par la banque statique) ;
- sinon : tirer 5 questions statiques au hasard ;
- mélanger l'ordre des questions.

Durée de génération : négligeable (questions créées à la volée). Aucune graine aléatoire : les questions changent à chaque partie.

### 6.2 État d'une session

```
{ mission, questions[5], index, score, attempts, wrongChoices[],
  hintOpen, padValue, done, gotStar, feedback: null|'correct'|'wrong'|'revealed',
  startTime, finishing, result }
```

Transitions :
- choix correct → `done = true`, `feedback = 'correct'`, +1 étoile si `attempts === 0` ;
- choix incorrect → `attempts + 1`, proposition barrée, `hintOpen = true`, `feedback = 'wrong'` ; au 2e échec → `done = true`, `feedback = 'revealed'` ;
- pavé : mêmes règles après « Valider » (la saisie reste modifiable après un premier échec) ;
- « Continuer » → question suivante (réinitialisation des champs de la question) ou `finishSession()` à la fin ;
- `finishSession()` : calcule le résultat localement pour l'affichage, envoie la session au serveur (une seule fois grâce à `finishing`), recharge la progression, affiche le résultat ; en cas d'échec réseau, affiche le résultat local + avertissement.

### 6.3 Synthèse vocale et sons

- `tts.speak(texte, { force })` : `SpeechSynthesisUtterance`, `lang = 'fr-FR'`, voix française si disponible, débit 0,94. Lecture automatique si `settings.readAloud`, lecture forcée via « Écouter » ou test de voix. `tts.stop()` à chaque changement d'écran / question.
- Texte lu : passage + mot affiché (« Le mot : bateau. ») + consigne + réponses possibles ou « Réponds avec le clavier numérique. ».
- `sfx` : oscillateurs Web Audio (pop, réussite, essai, fanfare), conditionnés au réglage `sound` ; contexte créé au premier clic (règle d'autoplay des navigateurs).

## 7. Design system

### 7.1 Jetons principaux (CSS)

| Jeton | Valeur | Usage |
|---|---|---|
| `--bg` | `#FFF6E6` | Fond crème à petits points |
| `--ink` / `--ink-soft` | `#2E2838` / `#5B5368` | Textes |
| `--brand` / `--brand-dark` | `#CC4A22` / `#973312` | Boutons primaires, accents |
| `--mint` / `--mint-dark` | `#17806B` / `#0F604F` | Réussite, interrupteurs actifs |
| `--sky` / `--sky-dark` | `#2B6FD6` / `#1F53A6` | Accents maths, indices |
| `--sun` / `--sun-dark` | `#FFC53D` / `#C98A00` | Étoile courante, accents |
| `--violet`, `--rose` | `#7B5BE0`, `#C93D6C` | Passages, accents |
| Teintes de mission | 8 classes `.tint-*` (`--tint`, `--tint-shadow`) | Icônes et ombres des cartes |

- Polices : `--font-display: Fredoka` (titres, boutons, chiffres) ; `--font-body: Nunito` ou `OpenDyslexic` quand le réglage dyslexie est actif.
- Échelle : `html` 17 px par défaut, 18,7 px en « Grand », 20,6 px en « Très grand » ; toutes les tailles en `rem`.
- Arrondis généreux (18–30 px), ombres pleines sous les boutons pour un effet « jeu », boutons tactiles (≥ 44–54 px de haut).
- Mascotte « Pixel le renard » : SVG inline (fonction `mascotSVG`), animation de flottement désactivée en mode calme.
- Mise en page : `.app` centré (max 1140 px), grilles de missions `auto-fill minmax(240px, 1fr)`, passage en une colonne sous 560 px.

### 7.2 Accessibilité

- `html[data-font="dys"]` : OpenDyslexic + `letter-spacing: 0.02em`, `word-spacing: 0.06em`, interlignage renforcé sur les textes longs.
- `html[data-calm="true"] *, ::before, ::after` : aucune animation ni transition ; `@media (prefers-reduced-motion: reduce)` équivalent.
- `:focus-visible` : contour bleu 4 px, décalage 3 px. Lien d'évitement « Aller au contenu ».
- Modales : `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, focus initial, fermeture Échap (réglages, porte adulte).
- Interrupteurs : `role="switch"`, `aria-checked` ; segmentation de taille : `aria-pressed`.
- Retour de réponse : `role="status"` + marques ✓/✗ + couleur ; points de progression `aria-hidden` complétés par « Question X sur 5 » ; barres de progression `role="progressbar"`.
- Jamais d'information par la couleur seule ; pas de texte justifié ; cibles ≥ 44 px.
- Libellés ARIA sur les boutons-icônes quand le texte est masqué sur petit écran.

## 8. Contenu : conventions et garde-fous

- IDs de missions : `fr-*` (10), `math-*` (12) — alignés entre `content/catalog.json` et `CE1_BANKS`.
- Chaque banque : `{ questions: [...] }` ou `{ staticCount, questions: [...], generate() }`.
- `qcm(correct, wrongs, base)` garantit une réponse unique et un index valide ; `numQ` et `padQ` (maths) standardisent les questions numériques.
- Bornes : CP/CE1 uniquement ; entiers ≤ 1000 ; tables de multiplication 0–10 ; fractions de dénominateur 2, 3, 4, 5, 6, 8 ou 10 et ≤ 1 ; horloge limitée aux heures entières, demi-heures et quarts d'heure ; monnaie en euros et centimes (écriture à virgule).
- Les générateurs produisent aussi l'indice et l'explication à partir des nombres tirés (pas de texte figé incohérent).
- Vérification automatisable : script de contrôle (non versionné) exécuté pendant le développement — 400 tirages par générateur, vérification `prompt`, `explain`, `answer` dans les bornes, propositions uniques, rendu de chaque visuel.

## 9. Décisions d'architecture

1. **Zéro dépendance** : `node:http` + `node:sqlite` suffisent et évitent toute installation, compilation native ou chaîne d'approvisionnement. `npm start` fonctionne sur une machine avec Node ≥ 22.5.
2. **JavaScript natif sans framework** : l'application tient en 5 fichiers JS ; un framework ajouterait du poids et de la complexité sans bénéfice.
3. **Contenu côté client, résultats côté serveur** : les questions et générateurs sont dans le navigateur (jeu instantané, pas de latence) ; le serveur ne fait pas confiance au client pour le barème et les badges.
4. **Réglages dans le navigateur, progression dans SQLite** : les préférences d'accessibilité sont propres à l'appareil ; la progression est partagée entre les navigateurs qui pointent vers le même serveur.
5. **Pas de verrouillage des missions** : l'enfant choisit ; la difficulté est portée par les questions, pas par un parcours imposé.
6. **Polices et visuels locaux** : pas de CDN (confidentialité, fonctionnement sans Internet côté client, cohérence). Icônes en emoji natifs ; visuels pédagogiques en SVG généré.
7. **Une seule source de vérité pour les missions et les badges** : `content/catalog.json`, servi par `/api/catalog` et lu par le serveur pour valider les missions.
8. **Pas de graine aléatoire** : simplicité ; les sessions restent variées grâce aux générateurs et au tirage aléatoire.

## 10. Vérification (fait pendant le développement)

- `node --check` sur `server.js` et les 5 fichiers JS front.
- Script de validation du contenu : 22 banques présentes, réponses valides, explications présentes, 400 tirages par générateur, visuels rendus.
- Test de fumée API : santé, catalogue, création de profil, validation (profil vide → 400, mission inconnue → 400, score incohérent → 400), session parfaite (7 étoiles, maîtrise 3, badges `mission:fr-sons`, `first-mission`, `perfect`), progression, fichiers statiques, réinitialisation, suppression.
- Vérification visuelle dans un navigateur (Playwright) : création de profil, carte, introduction, QCM, pavé numérique, indices, erreurs et révélation, pause, résultat, collection, réglages, porte adulte, espace adulte, suppression. Largeurs observées : 432, 500, 1009 px. Aucune erreur console.

Non vérifié à ce jour : 360 px exactement, lecteur d'écran réel, voix TTS réelle, Safari/iOS, test utilisateur avec enfants.

## 11. Évolutions envisagées (hors V1)

- Révision espacée : reprendre les questions manquées ; suivi par compétence fine.
- Choix du niveau de lecture / masquage progressif des syllabes ; réglage de l'espacement des lettres.
- Nouvelles missions (ex. : lecture expressive, monnaie avancée, symétrie) sur le même format de banque.
- Mode « 3 questions » pour les séances très courtes (TDAH) ; minuteur visuel optionnel pour les parents.
- Export PDF/CSV pour l'enseignant ; sauvegarde/restauration de `data/ce1.db`.
- Application installable (PWA) avec cache hors-ligne.
- Tests automatisés (unitaires sur les générateurs, API, E2E).
