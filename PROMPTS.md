# Prompt pack SDD — Héros du CE1

Ce fichier contient les prompts à copier-coller dans une IA de code (assistant connecté à GitHub, agent de développement, etc.) pour construire, faire évoluer ou vérifier l'application **« Héros du CE1 »** selon la démarche Spec Driven Development.

- Dépôt GitHub cible : `https://github.com/superpawpatrol/school-ce1`
- Stack : HTML, CSS, JavaScript natif, Node.js ≥ 22.5, SQLite (`node:sqlite`), zéro dépendance npm.
- Spécification de référence : dossier `specs/` (`constitution.md`, `specification.md`, `plan.md`, `taches.md`, `programme-ce1.md`).

## Mode d'emploi

1. Ouvre une IA de code qui peut lire et écrire les fichiers du dépôt (ou qui travaille dans un dossier de projet).
2. Donne-lui accès au dossier `specs/` (ou colle le contenu des 5 fichiers si l'IA n'a pas accès aux fichiers).
3. Envoie les prompts **dans l'ordre**, un seul à la fois : `Prompt 0`, puis `Prompt 1`, …, `Prompt 8`.
4. Après chaque prompt : lis le compte rendu de l'IA, vérifie ce qu'elle dit avoir testé, puis envoie le prompt suivant. Si quelque chose ne va pas, utilise un prompt complémentaire (fin de document).
5. Ne colle **jamais** de clé, de token ou de mot de passe dans un prompt. Si le dépôt n'est pas accessible à l'IA, elle doit le dire et attendre qu'il soit connecté.
6. Un prompt par étape : c'est ce qui garde le code aligné avec la spécification.

> Remarque : l'application décrite par cette spécification existe déjà dans ce dépôt. Les prompts servent à la reconstruire ailleurs, à la faire évoluer avec une autre IA, ou à auditer ce qui existe. Le prompt 0 demande d'abord à l'IA de lire les specs et de signaler les écarts.

---

## Prompt 0 — Cadre, rôle et règles (à envoyer en premier)

```text
Tu es développeur web senior et expert en Spec Driven Development. Nous allons construire (ou faire évoluer) « Héros du CE1 », une application web éducative pour des enfants de CE1 (7 ans), adaptée aux enfants TDAH et dyslexiques, avec des apprentissages sous forme de jeu et des récompenses. Tout est en français.

COMMENCE PAR LIRE, en entier et sans rien modifier :
- specs/constitution.md
- specs/specification.md
- specs/plan.md
- specs/taches.md
- specs/programme-ce1.md
- ce fichier de prompts s'il est présent dans le dépôt (PROMPTS.md)

RÈGLES ABSOLUES :
1. Stack imposée : HTML, CSS, JavaScript natif (aucun framework, aucun build), Node.js ≥ 22.5, SQLite via node:sqlite. Zéro dépendance npm.
2. L'application, ses contenus, ses messages et ta réponse sont en français. Textes pour enfants : courts, simples, sans jargon.
3. Bienveillance : ni note négative, ni chronomètre imposé, ni classement, ni mot « faux ». L'enfant peut toujours réessayer. Après deux erreurs, on montre la bonne réponse et l'explication.
4. Accessibilité TDAH / dyslexie intégrée : une question par écran, police OpenDyslexic par défaut, lecture à voix haute, mode calme, pause, grandes cibles, clavier.
5. Fidélité au programme CE1 (annexes 3 et 4) et aux limites définies dans specs/programme-ce1.md. N'introduis aucune notion hors CE1.
6. Données minimales : prénom ou surnom (16 caractères max), avatar dans une liste fermée, aucune donnée envoyée sur Internet, aucune ressource externe chargée par l'application.
7. Ne jamais inventer une fonctionnalité, un contenu ou un chiffre : si une information manque dans les specs, dis-le explicitement et propose une hypothèse avant de coder.
8. Dépôt cible : https://github.com/superpawpatrol/school-ce1. Ne pousse jamais vers un autre dépôt. Si ce dépôt n'est pas accessible, dis-le et demande qu'il soit connecté.
9. Aucun secret (clé, token, mot de passe) dans le code, les fichiers ou les réponses.
10. Après chaque étape : exécute les vérifications utiles, puis dis clairement ce que tu as vérifié, ce qui a échoué et ce que tu n'as pas pu vérifier. Ne prétends jamais avoir vu une interface que tu n'as pas affichée.

Pour l'instant, ne code rien. Réponds uniquement par :
« Prêt. J'ai lu les specs. » suivi de la liste des points que tu as compris et de toute contradiction ou ambiguïté repérée dans les specs. Puis attends mon prompt 1.
```

---

## Prompt 1 — Socle : serveur, base SQLite et API

```text
Étape 1 (voir specs/taches.md, phase 1, et specs/plan.md §2 à §5).

OBJECTIF : créer le socle du projet, sans interface encore.

TRAVAIL DEMANDÉ :
1. package.json : nom « school-ce1 », scripts "start": "node server.js" et "dev": "node --watch server.js", "engines": { "node": ">=22.5.0" }, aucune dépendance.
2. .gitignore : data/, node_modules/, *.log, .env.
3. content/catalog.json : la source de vérité du contenu.
   - 22 missions (10 français, 12 mathématiques) : pour chacune id, matière (francais | maths), titre, sous-domaine, description courte, icône emoji, identifiant de teinte (parmi 8), et une liste ordonnée. Utilise exactement les ids, titres et sous-domaines du tableau FR-06 de specs/specification.md.
   - 8 avatars (emoji d'animaux).
   - 7 badges d'étape : first-mission, perfect, stars-50, stars-100, fr-explorer, math-explorer, champion — avec nom, description, icône emoji et condition (voir FR-05).
   - "questionsPerMission": 5.
4. server.js : serveur HTTP avec node:http et node:sqlite (DatabaseSync), aucun autre module externe.
   - Sert les fichiers statiques de public/ (index.html par défaut, types MIME corrects, protection contre la traversée de répertoire, 404 sinon). Pour une route sans extension inconnue, renvoyer index.html (application monopage).
   - Base SQLite dans data/ce1.db (dossier créé si besoin, chemin surchargeable par la variable d'environnement CE1_DB_PATH). Tables conformes à specs/plan.md §4 : profiles, sessions, badges, index ; clés étrangères activées ; journal WAL.
   - API JSON (Cache-Control: no-store), erreurs { "error": "message en français" } avec code HTTP adapté :
     GET /api/health ; GET /api/catalog ;
     GET /api/profiles ; POST /api/profiles ; GET /api/profiles/:id ;
     GET /api/profiles/:id/progress ; POST /api/profiles/:id/sessions ;
     POST /api/profiles/:id/reset ; DELETE /api/profiles/:id.
   - Règles serveur : nom 1 à 16 caractères après normalisation des espaces, avatar dans la liste du catalogue, 12 profils maximum ; mission inconnue refusée ; total entier 1 à 10 ; score entier entre 0 et total ; durée bornée 0 à 3600 s ; corps limité à 16 Ko ; JSON invalide refusé.
   - Barème recalculé côté serveur : rating = 3 si score = total, 2 si score/total ≥ 0,6, sinon 1 ; stars = score + 2 si score = total, sinon score.
   - Badges : badge de mission « mission:<id> » à chaque session ; les 7 badges d'étape sont évalués sur l'ensemble des sessions du profil. POST /sessions renvoie { session, newBadges, totalStars }.
   - Le port vient de process.env.PORT (3000 par défaut), l'hôte écoute sur 0.0.0.0.
   - Toutes les requêtes SQL sont préparées (paramètres liés).

VÉRIFICATIONS À FAIRE (et à me montrer) :
- node --check server.js ;
- démarre le serveur sur une base temporaire (CE1_DB_PATH=/tmp/ce1-test.db PORT=3100) ;
- avec curl : santé, catalogue, création d'un profil valide, refus d'un profil vide (400), session parfaite sur fr-sons (attendu : 7 étoiles, rating 3, badges mission:fr-sons + first-mission + perfect), mission inconnue (400), score supérieur au total (400), progression, reset, suppression, fichier statique, tentative de traversée de répertoire (404).

CONTRAINTES : pas de front pour l'instant (public/ sera créé à l'étape 3) ; pas de dépendance npm ; commentaires en français.
Critères d'acceptation : le serveur démarre, toutes les vérifications ci-dessus passent, et tu me dis ce qui reste non testé. Ne pousse rien sur GitHub à cette étape.
```

---

## Prompt 2 — Contenu pédagogique (français et mathématiques)

```text
Étape 2 (voir specs/programme-ce1.md, specs/specification.md FR-06, specs/plan.md §6.1 et §8).

OBJECTIF : écrire tout le contenu des 22 missions sous forme de données, sans interface.

TRAVAIL DEMANDÉ :
1. public/js/core.js : objet global window.CE1 avec shuffle, randInt(a, b), pick(arr), sample(arr, n), qcm(correct, wrongs, base) et escapeHtml(texte).
   - qcm(correct, wrongs, base) construit une question à choix multiples : propositions mélangées, champ choices, answer = index de la bonne réponse, et tous les champs de base (prompt, hint, explain, passage, visual).
   - Chaque proposition peut être un texte ou un objet { emoji, text }.
2. public/js/data/francais.js : banques CE1_BANKS['fr-sons'], ['fr-mots'], ['fr-phrase'], ['fr-accords'], ['fr-ortho'], ['fr-lire'], ['fr-ecoute'], ['fr-sujet-verbe'], ['fr-pronoms'], ['fr-c-s'].
   - Respecte les thèmes et les exemples de specs/programme-ce1.md §1. Nombre de questions : 14, 15, 14, 16, 15, 9, 12, 16, 16, 16.
   - Chaque question a : prompt, choices (2 à 4), answer, explain, hint. Les questions fr-lire et fr-ecoute ont aussi un passage court (2 à 4 phrases). Ajoute un visual { kind: 'word', parts: [...] } quand c'est utile.
   - Ton positif, univers d'enfant (école, animaux, jeux, gâteaux, famille). Aucun contenu anxiogène.
3. public/js/data/maths.js : banques CE1_BANKS['math-nombres'], ['math-calcul'], ['math-operations'], ['math-problemes'], ['math-fractions'], ['math-mesures'], ['math-temps'], ['math-geo'], ['math-donnees'], ['math-tables'], ['math-doubles'], ['math-complements'].
   - Banques statiques : math-mesures (16), math-geo (17), math-temps (15 + générateur d'horloge, staticCount 3), math-donnees (6 sur un tableau à double entrée « transport des élèves », staticCount 3, + générateur de diagramme en barres à 4 fruits : types read, max, diff, total).
   - Banques avec générateur : math-nombres (4 statiques dont 2 tirées, 7 types : chiffre des centaines/dizaines/unités, décomposition, nombre juste après, comparaison, plus grand nombre, encadrement, nombre juste avant) ; math-calcul (générateur seul, 13 types : + dizaines, − dizaines, + centaines, − centaines, + 9/19/29, − 9, × 10, double, moitié, complément, table d'addition, table de multiplication, facteur manquant) ; math-operations (2 statiques, 6 types dont addition posée, soustraction posée, somme de 3 nombres, commutativité, pair/impair, choix de l'opération pour des rangées d'élèves) ; math-problemes (5 statiques dont 2 tirées, 6 types : parties-tout, état initial, « de plus », écart, paquets, partage) ; math-fractions (2 statiques, 7 types : fraction coloriée, numérateur/dénominateur, comparaison même dénominateur, comparaison de fractions unitaires, addition, soustraction, complément à 1) ; math-tables (générateur seul, 4 types : table de +1 à +10, terme manquant, petit problème, plus grand résultat) ; math-doubles (2 statiques, 6 types : double, moitié, double en situation, moitié en situation, terme manquant « double », terme manquant « moitié ») ; math-complements (2 statiques, 7 types : complément à 10, complément à 100 avec des dizaines, complément à 100 avec des nombres terminés par 5, premier terme manquant, situations concrètes à 10 et à 100, lien 10 → 100).
   - Chaque générateur renvoie une question complète avec prompt, answer, explain et hint, construits à partir des nombres tirés (pas de texte incohérent).
   - QCM numériques : 4 propositions distinctes et plausibles. Pavé numérique : answer est un nombre ; utilise-le pour les calculs posés et les nombres à écrire.
   - Visuels décrits dans les questions : { kind: 'fraction', num, den, shape: 'pie' | 'bar' }, { kind: 'clock', h, m }, { kind: 'shape', shape: 'carre' | 'rectangle' | 'triangle' | 'disque' }, { kind: 'word', parts }, { kind: 'column', terms, op }, { kind: 'barchart', labels, values }, { kind: 'table', cols, rows }.
4. RÈGLES DE CONTENU : nombres entiers ≤ 1000 ; dénominateurs de fractions ∈ {2, 3, 4, 5, 6, 8, 10} ; fractions ≤ 1 ; tables de 0 à 10 ; horloge limitée aux heures entières, quarts d'heure et demi-heures ; monnaie en euros/centimes avec virgule ; pas de division posée ; pas de nombres décimaux hors monnaie ; aucune notion CE2.

VÉRIFICATIONS À FAIRE :
- node --check sur les 3 fichiers ;
- un script de validation (temporaire, non versionné) qui charge les banques avec un window factice et vérifie, pour chaque question statique et pour 400 tirages de chaque générateur : prompt et explain présents, answer valide (index dans les choices pour un QCM, nombre ≥ 0 pour le pavé), propositions distinctes, bornes respectées ; puis qui compte les questions par banque.
- Montre-moi le résultat (attendu : « VALIDATION CONTENU OK » et les compteurs).

Critères d'acceptation : 22 banques présentes, au moins 5 questions possibles par mission, aucun doublon de proposition, aucune erreur au chargement. N'écris pas encore l'interface.
```

---

## Prompt 3 — Interface, design system et coquille accessible

```text
Étape 3 (voir specs/plan.md §7, specs/specification.md FR-01, FR-02 et FR-07, specs/constitution.md §5).

OBJECTIF : créer l'interface HTML/CSS et les deux premiers écrans (profils et carte), sans le moteur de jeu.

TRAVAIL DEMANDÉ :
1. public/index.html : page unique en français (lang="fr"), avec lien d'évitement « Aller au contenu », un conteneur #app pour l'application, les conteneurs de modales (#modal-root), de toast (#toast) et de confettis. Charge les polices locales, styles.css puis (en defer) core.js, visuals.js, data/francais.js, data/maths.js, app.js.
2. public/fonts/ : polices auto-hébergées Fredoka, Nunito, OpenDyslexic (Regular et Bold au format woff2 ou ttf). documente leur origine et leur licence (SIL OFL 1.1) dans public/fonts/LICENCES.md, avec le texte des licences. Aucun CDN, aucune requête externe.
3. public/css/styles.css : design system complet.
   - Palette : fond crème #FFF6E6 à petits points ; textes #2E2838 / #5B5368 ; accent principal #CC4A22 ; réussite #17806B ; maths/indices #2B6FD6 ; étoiles #FFC53D ; violet #7B5BE0 ; rose #C93D6C ; 8 teintes de mission (tint-0 à tint-7) avec --tint et --tint-shadow.
   - Typos : Fredoka pour titres, boutons et chiffres ; Nunito par défaut ; OpenDyslexic + espacement lettres/mots renforcé quand html[data-font="dys"].
   - Composants : boutons (.btn, .btn-primary, .btn-ghost, .btn-sun, .btn-danger), cartes arrondies (18 à 30 px) avec ombre pleine sous les boutons, champ de saisie, avatars, cartes de profil, en-tête, cartes de mission avec pastille d'icône et étoiles de maîtrise, barres de progression, badges, modale (backdrop + panneau), interrupteur accessible, segmentation de taille de texte, toast, confettis.
   - Responsive : grille de missions auto-fill minmax(240px, 1fr) ; une colonne sous 560 px ; dans l'en-tête, libellés masqués en icônes seules sous 760 px (garder les aria-label).
   - Accessibilité : :focus-visible (contour 4 px), contrastes AA pour les textes, cibles ≥ 44 px, pas de texte justifié, animations désactivées avec html[data-calm="true"] et avec prefers-reduced-motion.
4. public/js/app.js (début) : état global, settings (dyslexiaFont true, fontScale 'normal', readAloud true, calm false, sound true) persistés dans localStorage (clé ce1_settings_v1), application des attributs data-font, data-scale, data-calm sur <html>, chargement du catalogue par GET /api/catalog, écran d'erreur « Oups ! » avec bouton « Réessayer » si le serveur ne répond pas.
5. Écran « Qui joue aujourd'hui ? » : liste des profils (avatar, nom, étoiles), bouton « Nouveau joueur », formulaire de création (prénom ou surnom 1–16 caractères, choix parmi les 8 avatars, message d'erreur clair), puis carte.
6. Écran carte : en-tête (logo « Héros du CE1 » avec mascotte renard, total d'étoiles, bouton collection 🏅, bouton réglages ⚙️, bouton adulte 👨‍👩‍👧), message « Bonjour {prénom} ! Prends ton temps : il n'y a pas de chrono. », compteur « Missions terminées x / 22 », encart « Mission du jour » (mission la moins jouée, stable pour un profil et un jour donné, bouton « C'est parti ! »), puis deux sections Français (10 missions) et Mathématiques (12 missions) avec progression et cartes de mission (icône, titre, sous-domaine, étoiles de maîtrise 0–3).
7. La mascotte « Pixel le renard » est un SVG inline dessiné dans le code (aucun fichier image externe).

VÉRIFICATIONS À FAIRE :
- node --check sur les fichiers JS ;
- démarre le serveur et ouvre la page ; crée un profil de test, vérifie l'écran carte, recharge la page (le réglage de police doit persister) ; regarde aussi en largeur mobile (environ 430 px). Si tu ne peux pas afficher de navigateur, dis-le explicitement au lieu de dire que c'est vérifié.

Critères d'acceptation : la page se charge sans erreur console, les fetch /api/catalog et /api/profiles fonctionnent, les textes sont lisibles et non tronqués en mobile. Ne code pas encore la mission elle-même.
```

---

## Prompt 4 — Moteur de jeu, visuels et parcours d'une mission

```text
Étape 4 (voir specs/specification.md FR-03 et FR-04, specs/plan.md §6).

OBJECTIF : permettre de jouer une mission complète de 5 questions, avec deux formats de réponse, indices et correction.

TRAVAIL DEMANDÉ :
1. public/js/visuals.js : window.CE1_VISUALS.render(visual) renvoie du SVG/HTML local accessible (aria-label) pour : fraction (camembert ou barre, parts coloriées = numérateur), horloge à aiguilles (heures 1–12, minutes 0/15/30), figure (carré, rectangle, triangle, disque), mot découpé en syllabes colorées, opération posée en colonnes (termes et opérateur), diagramme en barres (labels + valeurs, axe gradué), tableau à double entrée (colonnes, lignes, en-tête).
2. public/js/app.js — écran d'introduction de mission : icône, titre, sous-domaine, description, « 5 questions courtes, sans chrono », rappel du barème (« 1 étoile par bonne réponse du premier coup, +2 si sans faute »), bouton « Commencer la mission » et bouton retour.
3. buildQuestions(missionId, 5) : tirage de 5 questions.
   - Banque avec générateur : tirer staticCount questions statiques au hasard, compléter avec generate() jusqu'à 5, sans doublon de clé « prompt|réponse|visuel » (limiter les essais et compléter par la banque statique si besoin).
   - Banque statique : tirer 5 questions au hasard (toutes si la banque en a moins de 5).
   - Mélanger l'ordre des questions.
4. Écran de jeu :
   - en-tête : bouton « Quitter » (ouvre la pause), nom de la mission, bouton « Pause », compteur « Question X sur 5 » + 5 points (le point de la question courante est jaune, les suivants sont vides).
   - carte de question : étiquette du sous-domaine, passage éventuel (encadré), visuel éventuel, consigne, bouton « Écouter » (si synthèse vocale disponible) et bouton « Un indice » (si la question a un indice).
   - QCM : boutons de choix (texte ou emoji + texte), 2 à 4, empilés ou en grille.
   - Pavé numérique : zone d'affichage (affiche « ? » ou un chiffre), touches 1–9, 0, effacement (icône), bouton « Valider » ; 4 chiffres maximum ; bouton désactivé si la saisie est vide.
5. Règles de réponse :
   - bonne réponse au premier essai : +1 étoile, encart de réussite (titre, explication), bouton « Continuer » (ou « Voir mes étoiles » à la dernière question) ;
   - mauvaise réponse : encart « Presque ! Tu peux réessayer. 💪 » reprenant l'indice ; en QCM la proposition choisie est barrée et désactivée ; au pavé la saisie reste modifiable ; aucun mot « faux » ;
   - deuxième mauvaise réponse : encart « La bonne réponse était : … » + explication + « Continuer », 0 étoile pour la question ;
   - « Un indice » affiche l'indice dans un encadré sans retirer d'étoile ; ne pas afficher l'indice deux fois quand l'encart d'essai manqué le reprend déjà ;
   - bouton « Écouter » relance la lecture de la question.
6. Pause : modale avec titre « Pause calme », cercle qui respire (désactivé en mode calme), message « Tu peux souffler. Rien ne presse. », boutons « Je reprends » et « Arrêter la mission ». Arrêter ramène à la carte sans enregistrer de session.
7. Transitions d'écran simples (fondu léger), désactivées en mode calme. Aucune animation sur les éléments cliquables qui empêche de cliquer.

VÉRIFICATIONS À FAIRE :
- node --check ;
- dans le navigateur (ou en décrivant précisément ce que tu ne peux pas tester) : jouer une mission QCM (bonne réponse, mauvaise réponse, 2 mauvaises réponses), jouer une mission avec pavé numérique (« Problèmes pas à pas » ou « Opérations »), mettre en pause puis arrêter. Vérifie l'absence d'erreur console.
- Vérifie que les visuels s'affichent : fraction, horloge, figure, diagramme, tableau, opération posée.

Critères d'acceptation : une mission se déroule de la question 1 à la question 5, les points de progression avancent, aucun blocage possible, le compteur d'étoiles de la session est exact (+1 par bonne réponse du premier coup).
```

---

## Prompt 5 — Récompenses, badges, collection et sauvegarde

```text
Étape 5 (voir specs/specification.md FR-05 et FR-09, specs/plan.md §5).

OBJECTIF : enregistrer les sessions et afficher toutes les récompenses.

TRAVAIL DEMANDÉ :
1. À la fin de la mission, appeler finishSession() :
   - calculer l'affichage localement (score, total, rating 3/2/1, étoiles gagnées, nouveaux badges provisoires) ;
   - envoyer une seule fois POST /api/profiles/:id/sessions avec { missionId, score, total, durationSec } (garde « finishing » contre le double envoi ; durée = temps écoulé plafonné à 3600 s) ;
   - recharger GET /api/profiles/:id/progress et mettre à jour le profil, les badges et la carte ;
   - si l'appel échoue : afficher quand même le résultat local avec un message d'avertissement (« Ta partie n'a pas pu être enregistrée… »).
2. Écran de résultat : grande mascotte joyeuse, titre (« Mission réussie sans faute ! » si 5/5, sinon « Mission terminée ! »), 3 étoiles de maîtrise (rating), score (« x / 5 bonnes réponses du premier coup »), bloc « +N étoiles » et total du profil, liste des nouveaux badges (icône, nom), boutons « Rejouer » (relance la même mission immédiatement), « Retour à la carte », « Ma collection ». Confettis (CSS/JS) sauf si le mode calme est actif.
3. Badges : afficher les 29 badges (22 badges de mission « mission:<id> » + les 7 badges d'étape du catalogue). Un badge débloqué est coloré avec « Mission terminée ✓ » ou « Débloqué ✓ » ; un badge verrouillé est grisé, avec un cadenas et sa condition (« Termine la mission pour débloquer ce badge. », « Réussir une mission sans aucune erreur. », « Gagner 50 étoiles. », etc.).
4. Écran « Ma collection » : bouton retour, titre, compteur total d'étoiles et « x / 29 badges », sections « Badges des missions » et « Badges des défis ». Revenir à la carte met à jour l'affichage.
5. Carte : après une session, la mission affiche sa meilleure maîtrise (1 à 3 étoiles, grisées sinon), les barres de progression des mondes avancent, le compteur « Missions terminées » et le total d'étoiles sont à jour. La « Mission du jour » change si elle a été jouée.
6. Message de fin de carte : « Pixel t'accompagne : une question à la fois, sans chrono. Prends ton temps ! 🦊 ».

VÉRIFICATIONS À FAIRE :
- node --check ;
- scénario complet dans le navigateur si possible : mission 5/5 → résultat 7 étoiles, maîtrise 3, badges mission + Premier pas + Sans faute, total du profil +7, collection mise à jour ; puis mission avec des erreurs → résultat sans faute absent, maîtrise selon le score ; puis « Rejouer ».
- Vérifie aussi côté API que le total d'étoiles en base correspond à l'affichage.
- Si tu ne peux pas tester dans un navigateur, dis-le explicitement.

Critères d'acceptation : aucune session enregistrée deux fois, les badges affichés correspondent à ceux renvoyés par le serveur, la collection et la carte sont cohérentes après un rechargement de page.
```

---

## Prompt 6 — Accessibilité TDAH / dyslexie : réglages, voix, sons, pauses

```text
Étape 6 (voir specs/specification.md FR-07 et specs/constitution.md §5).

OBJECTIF : finaliser les aides à l'attention et à la lecture, sans surcharger l'interface.

TRAVAIL DEMANDÉ :
1. Modale « Réglages » (bouton ⚙️ de l'en-tête) : titre, sous-titre « Choisis ce qui t'aide le mieux pour apprendre. », fermeture par bouton ✕, clic sur le fond et touche Échap ; role="dialog", aria-modal, focus placé dans la modale, focus rendu au bouton d'origine à la fermeture. Contient :
   - « Police spéciale dyslexie » (interrupteur role="switch") : « Lettres plus faciles à distinguer (OpenDyslexic) et espacement plus grand. » — activé par défaut ;
   - « Taille du texte » (3 boutons Normal / Grand / Très grand, aria-pressed) : « Agrandis les textes si tu en as besoin. » ;
   - « Lire à voix haute » : « Les questions sont lues automatiquement. Le bouton "Écouter" reste toujours disponible. » — si la synthèse vocale n'est pas disponible, remplacer par « Ton navigateur ne propose pas la lecture à voix haute. Tu peux lire les questions à l'écran. » ;
   - « Mode calme » : « Moins d'animations pour rester concentré. » ;
   - « Sons » : « Petits sons de réussite et de fin de mission. » ;
   - un bouton « Écouter un exemple » (lit une phrase de test avec la voix choisie) ;
   - un petit rappel : « Tes réglages restent sur cet appareil. »
   Chaque changement s'applique immédiatement et est enregistré dans localStorage (ce1_settings_v1).
2. Synthèse vocale : utiliser window.speechSynthesis si présent ; utterance.lang = 'fr-FR', choisir une voix française si disponible, débit environ 0,94. Lire le passage, le mot affiché (« Le mot : bateau. »), la consigne, puis les réponses ou « Réponds avec le clavier numérique. ». Lecture automatique à l'affichage d'une question si readAloud ; bouton « Écouter » sinon (forcé). Tout arrêter (cancel) au changement d'écran, à la pause, à l'ouverture d'une modale et à la fin de mission. Le bouton « Écouter » est masqué si speechSynthesis est absent.
3. Sons : synthèse Web Audio (oscillateurs), aucun fichier audio : « pop » léger au clic, carillon de réussite, petit son doux d'essai manqué, fanfare courte de fin de mission. Contexte audio créé au premier geste utilisateur ; rien si le réglage sound est désactivé.
4. Mode calme : html[data-calm="true"] désactive toutes les animations et transitions (y compris la mascotte, les confettis et les modales) ; respecter aussi @media (prefers-reduced-motion: reduce).
5. Clavier et lecteurs d'écran : ordre de tabulation logique, :focus-visible visible partout, aria-label sur les boutons-icônes, aria-live="polite" sur le toast, role="status" sur les encarts de retour, aria-label sur les visuels pédagogiques, libellé complet des points de progression.
6. Vérifie le contraste des principaux couples texte/fond (objectif AA : 4,5:1 pour le texte normal).

VÉRIFICATIONS À FAIRE :
- node --check ;
- dans le navigateur (ou en décrivant les limites) : ouvrir les réglages, désactiver la police dyslexie, passer en « Très grand », activer le mode calme, fermer, recharger : les choix sont conservés ; vérifier que le bouton « Écouter » existe quand la synthèse vocale est disponible ; vérifier qu'aucune erreur console n'apparaît ; vérifier la navigation au clavier (Tab, Entrée, Échap) dans les réglages et la pause.
- Si tu ne peux pas écouter l'audio ni utiliser un lecteur d'écran, dis-le explicitement.

Critères d'acceptation : aucun message d'erreur si speechSynthesis ou AudioContext est absent, réglages persistants, mode calme sans aucune animation, textes toujours lisibles aux trois tailles.
```

---

## Prompt 7 — Espace adulte

```text
Étape 7 (voir specs/specification.md FR-08 et specs/plan.md §5).

OBJECTIF : donner au parent ou à l'enseignant un suivi simple, sans compte ni mot de passe.

TRAVAIL DEMANDÉ :
1. Bouton 👨‍👩‍👧 dans l'en-tête de la carte → modale « porte adulte » : « Espace adulte — Pour les parents et les enseignants. Combien font 6 × 7 ? », champ numérique, bouton « Entrer ». Mauvaise réponse : « Ce n'est pas la bonne réponse. Réessaie. » Bonne réponse (42) : ouvre l'espace adulte. role="dialog", aria-modal, Échap ferme, focus géré.
2. Espace adulte (pleine page) :
   - bouton « ← Retour » (revient à la carte, ou à l'écran des profils s'il n'y a plus de profil) ;
   - encadré d'information : « Suivi de la progression. Les profils et les résultats sont enregistrés dans une base SQLite sur cet ordinateur. Aucune donnée ne part sur Internet. » et « Comment lire les résultats : une mission rapporte jusqu'à 3 étoiles de maîtrise. Les questions sont courtes, sans chrono, et l'enfant peut réessayer sans perdre d'étoile déjà gagnée. » ;
   - pour chaque profil (GET /api/profiles/:id/progress) : avatar, nom, boutons « Réinitialiser » et « Supprimer », alors que « {totalStars} étoiles », « {missions terminées} / 22 missions », « {parties} parties », « Temps de jeu : … », « Dernière partie : … » (date courte en français), et un bloc repliable « Détail par mission » (tableau : Mission, Meilleure réussite en étoiles, Meilleur score « x / 5 », Parties, Dernière fois) ;
   - « Réinitialiser » : confirmation (« Réinitialiser la progression de {nom} ? Les étoiles et les badges seront effacés. ») puis POST /reset et rechargement ;
   - « Supprimer » : confirmation (« Supprimer le profil de {nom} et toute sa progression ? ») puis DELETE, rechargement ; s'il ne reste aucun profil : « Aucun profil pour le moment. » ;
   - état vide : « Aucun profil pour le moment. » ;
   - formulaire des dates en français court (« 25 déc. »), durées lisibles (« 1 min », « 2 min 30 s »).
3. Ne pas transformer cette porte en authentification : indique dans le README et dans l'interface que c'est un simple garde-fou pour éviter les clics d'enfants, sur une application prévue pour un usage local.

VÉRIFICATIONS À FAIRE :
- node --check ;
- dans le navigateur si possible : entrer 41 (refus), entrer 42 (accès), déplier le détail d'un profil, réinitialiser un profil de test, le supprimer, vérifier qu'il disparaît de « Qui joue ? » et que la base ne contient plus ses sessions ni ses badges.
- Attention : accepter les boîtes de confirmation (window.confirm) dans un test automatisé se fait avec un seul gestionnaire de dialogue.

Critères d'acceptation : aucune donnée supprimée sans confirmation, aucune erreur console, retour à l'écran des profils quand la liste est vide.
```

---

## Prompt 8 — Vérification finale, README et dépôt GitHub

```text
Étape 8 (voir specs/taches.md phase 8 et specs/constitution.md §10).

OBJECTIF : vérifier l'ensemble, documenter et publier sur le dépôt cible.

TRAVAIL DEMANDÉ :
1. Vérifications complètes :
   - node --check sur server.js et tous les fichiers de public/js/ ;
   - relance le script de validation du contenu (22 banques, réponses valides, explications, 400 tirages par générateur) ;
   - démarre le serveur sur une base temporaire et rejoue le test de fumée API de l'étape 1 ;
   - vérifie dans le navigateur (si disponible) le parcours : créer un profil → carte → mission QCM → mission pavé numérique → résultat → collection → réglages → porte adulte → espace adulte → retour. Vérifie l'absence d'erreur console.
   - liste ce que tu n'as pas pu vérifier (lecteur d'écran, audio réel, Safari, 360 px exactement, etc.). Ne prétends rien sans l'avoir observé.
2. README.md en français : présentation, captures d'écran (dossier docs/captures/), fonctionnalités, accessibilité, tableau des 22 missions, prérequis (Node.js ≥ 22.5), démarrage (npm start, http://localhost:3000, variables PORT et CE1_DB_PATH), structure du projet, API, données et confidentialité, démarche SDD et prompts (specs/, PROMPTS.md), limites, licences (code et polices OFL).
3. Vérifie que .gitignore exclut data/, node_modules/, *.log.
4. Dépôt GitHub cible : https://github.com/superpawpatrol/school-ce1
   - Si ce dépôt est accessible et que je confirme : crée une branche « feature/v1-socle », ajoute tous les fichiers du projet (sans data/), fais un commit dont le message explique le pourquoi (« Application CE1 de français et de maths accessible TDAH/dyslexie : socle complet, contenu, interface et prompts SDD »), pousse la branche et ouvre une pull request vers la branche principale. Montre-moi le lien de la pull request.
   - Si le dépôt n'est pas accessible ou si je ne l'ai pas confirmé : NE POUSSE RIEN. Dis-le explicitement et donne-moi la liste des fichiers et les commandes git à exécuter moi-même (git init, git add, git commit, git remote add origin …, git push -u origin main).
5. Termine par un compte rendu honnête : ce qui a été vérifié, comment, ce qui n'a pas été vérifié, et ce qu'il reste à faire (relecture pédagogique par un enseignant, audit d'accessibilité, tests avec des enfants).

Ne jamais écrire de token ni de clé dans un fichier ou dans la réponse.
```

---

## Prompts complémentaires

### A — Corriger un bug

```text
Un bug est signalé sur « Héros du CE1 ».
- Ce que j'observe : {décris précisément : écran, action, message, ce que tu attendais}
- Étapes pour le reproduire : {1…, 2…, 3…}
- Fichiers probablement concernés : {facultatif}

Relis d'abord les parties de specs/specification.md et specs/plan.md liées à ce comportement. Trouve la cause réelle, corrige le minimum de code nécessaire, sans changer le comportement décrit par les specs ni ajouter de fonctionnalité. Vérifie avec node --check et le test le plus ciblé possible. Dis-moi : la cause, la correction, ce que tu as vérifié, ce que tu n'as pas pu vérifier. Si l'observation contredit la spécification, signale-le avant de corriger.
```

### B — Ajouter une mission ou des questions

```text
Je veux ajouter {une mission / des questions} sur : {thème précis, ex. « le son [è] : ai, ei, et »}.
Contraintes :
- rattacher la mission à un sous-domaine du programme CE1 (specs/programme-ce1.md) ; ne rien introduire hors CE1 ;
- mettre à jour, dans cet ordre : specs/programme-ce1.md, specs/specification.md (tableau FR-06 si nouvelle mission), content/catalog.json (id, titre, sous-domaine, teinte, icône, description), puis la banque dans public/js/data/ ;
- si c'est une nouvelle mission : vérifier que le total de missions reste cohérent (compteurs « / 16 », badges fr-explorer / math-explorer / champion dans server.js et le catalogue), et adapter les textes qui citent le nombre de missions ;
- chaque question : prompt, choices (2 à 4) ou pavé numérique, answer, explain, hint ; une seule bonne réponse ; ton positif ;
- faire tourner le script de validation du contenu et montrer le résultat.
Ne touche à rien d'autre. Liste les fichiers modifiés.
```

### C — Revue d'accessibilité et de qualité

```text
Fais une revue critique de « Héros du CE1 » par rapport à specs/constitution.md et specs/specification.md, sans modifier de fichier pour l'instant.
Vérifie en particulier : accessibilité TDAH/dyslexie (une question par écran, pas de chrono, retours immédiats, réglages, mode calme, pause), accessibilité clavier/ARIA, contrastes, textes français, fidélité au programme CE1, calcul des étoiles et des badges côté serveur, validation des entrées, confidentialité et absence de ressources externes.
Classe tes remarques par gravité (bloquant, important, mineur) avec le fichier et la ligne concernés. Signale aussi ce que tu n'as pas pu vérifier. Ne propose pas de refonte : des corrections ciblées.
```

### D — Vérifier la conformité au programme

```text
Relis specs/programme-ce1.md et les banques de public/js/data/francais.js et public/js/data/maths.js.
Pour chaque question statique et pour chaque générateur (en tirant 50 exemples et en les listant), dis si la notion est bien au programme du CE1 (cycle 2), si la réponse est unique et correcte, si l'explication et l'indice sont justes, et si le texte est adapté à un enfant de 7 ans (longueur, vocabulaire, ton).
Signale les erreurs factuelles ou les notions hors programme avec la ligne concernée. Si tu ne sais pas trancher sur une notion, dis-le explicitement. Ne modifie aucun fichier sans mon accord.
```

---

## Conseils pour de bons résultats

- Envoie **un prompt à la fois**. Lire le compte rendu avant de continuer évite d'empiler les erreurs.
- Exige de l'IA qu'elle distingue « vérifié » de « non vérifié ». L'application touche à l'accessibilité : une affirmation non testée ne suffit pas.
- Ne demande jamais à une IA un jeton GitHub dans le chat. Connecte le dépôt dans l'outil (ou utilise les secrets du dépôt), et vérifie que le dépôt cible est bien `superpawpatrol/school-ce1` avant tout push.
- Toute modification de comportement doit d'abord être écrite dans `specs/`, puis reportée dans ce fichier de prompts.
- Pour un usage en classe, fais relire les contenus par un enseignant de CE1 avant diffusion (voir `specs/programme-ce1.md` §3).
