# Spécification fonctionnelle — Héros du CE1 (V1)

Statut : V1 implémentée dans ce dépôt.
Sources pédagogiques : « Annexe 3 – Programme de français du cycle 2 » et « Annexe 4 – Programme de mathématiques du cycle 2 » (documents fournis par le demandeur).

## 1. Contexte et objectif

« Héros du CE1 » est une application web éducative pour les enfants de CE1 (7 ans). L'enfant choisit un avatar, avance sur une carte à deux mondes (Français, Mathématiques), termine des missions courtes et gagne des étoiles et des badges.

Objectifs :
- réviser les apprentissages clés du CE1 en français et en mathématiques, en lien avec le programme ;
- rendre l'apprentissage ludique et valorisant ;
- être utilisable sans frustration par un enfant TDAH ou dyslexique (consignes courtes, une chose à la fois, lecture à voix haute, police adaptée, pas de chrono, pauses, erreurs accueillies).

## 2. Utilisateurs et besoins

| Utilisateur | Besoins |
|---|---|
| Enfant de 7 ans (CE1), avec ou sans TDAH / dyslexie | Comprendre vite quoi faire, lire sans effort, réussir souvent, être encouragé, pouvoir s'arrêter et reprendre. |
| Parent ou enseignant | Voir ce qui a été travaillé, les réussites et les missions terminées, pouvoir réinitialiser ou supprimer les données. |
| Contributeur / IA de développement | Une spécification claire, des prompts réutilisables, un code simple sans dépendance. |

## 3. Périmètre de la V1

Dans le périmètre :
- profils locaux (prénom/surnom + avatar), carte des missions, 22 missions (10 en français, 12 en mathématiques) ;
- deux formats de réponse : choix multiples (2 à 4 propositions) et pavé numérique ;
- indices, explications, réessai, correction montrée après deux erreurs ;
- étoiles, maîtrise par mission (1 à 3 étoiles), 29 badges, collection, mission du jour ;
- réglages d'accessibilité (police dyslexie, taille, lecture à voix haute, mode calme, sons) ;
- pause calme avec respiration ;
- espace adulte avec suivi, réinitialisation et suppression ;
- stockage SQLite local et API JSON.

Hors périmètre V1 (à ne pas ajouter sans nouvelle spécification) :
- comptes en ligne, synchronisation multi-appareils, courriel, mot de passe ;
- reconnaissance vocale, dictée micro, évaluation de la fluence de lecture ;
- mode enseignant multi-classes, export de résultats, impression ;
- contenus pilotés par une IA en direct ;
- application mobile native, mode hors-ligne (PWA), notifications ;
- publicité, achats, classement entre enfants.

## 4. Exigences fonctionnelles

### FR-01 — Profils

- Au démarrage, l'écran « Qui joue aujourd'hui ? » liste les profils existants et propose « Nouveau joueur ».
- Création : prénom ou surnom (1 à 16 caractères, espaces normalisés), avatar choisi parmi la liste du catalogue (8 emojis animaux).
- 12 profils maximum. Aucun mot de passe, aucun nom de famille.
- Chaque profil affiche son total d'étoiles.
- Un profil supprimé depuis l'espace adulte disparaît de la liste ; ses sessions et badges sont supprimés avec lui.
- Critère d'acceptation : créer « Lina » avec 🦊 ouvre la carte avec 0 étoile ; un prénom vide ou un avatar inconnu est refusé avec un message en français.

### FR-02 — Carte et progression

- La carte présente deux mondes : Français (10 missions) et Mathématiques (12 missions).
- Chaque mission affiche : icône, titre, sous-domaine du programme, meilleure maîtrise (0 à 3 étoiles).
- Chaque monde affiche le nombre de missions terminées et une barre de progression.
- Une mission est « terminée » dès qu'elle a été jouée jusqu'au bout au moins une fois.
- Une « Mission du jour » est mise en avant : mission la moins jouée, choisie de façon stable pour un profil et un jour donnés.
- Aucune mission n'est verrouillée : l'enfant choisit librement.
- Critère d'acceptation : après une première mission terminée, la carte affiche 1 mission terminée, la barre avance et les étoiles du profil augmentent.

### FR-03 — Déroulement d'une mission

- Avant de commencer, un écran d'introduction affiche le titre, le sous-domaine, la description, le nombre de questions, et les règles positives (pas de chrono, réessai possible, barème).
- Une mission comporte 5 questions (valeur `questionsPerMission` du catalogue), posées une par une, dans un ordre aléatoire.
- Compteur visible : « Question X sur 5 » + 5 points de progression.
- Aucun chronomètre n'est affiché ni utilisé pour le score. La durée est seulement enregistrée pour les statistiques adultes.
- Boutons toujours accessibles : « Quitter » (ouvre la pause), « Pause », « Écouter » (si synthèse vocale disponible), « Un indice » (si la question a un indice).
- Quitter une mission en cours ne crée pas de session : aucune étoile n'est gagnée ni perdue.
- Critère d'acceptation : quitter en plein milieu puis revenir à la carte ne modifie ni les étoiles ni les statistiques.

### FR-04 — Réponses, indices et corrections

Deux formats :
1. **Choix multiples (QCM)** : 2 à 4 boutons ; les propositions sont mélangées à chaque session pour les questions statiques/générées.
2. **Pavé numérique** : affichage de la saisie, touches 1–9, 0, effacement, « Valider ». 4 chiffres maximum, pas de signe moins (toutes les réponses attendues sont des entiers positifs ou zéro).

Règles :
- Bonne réponse au **premier essai** : +1 étoile pour la question, message de réussite, explication, bouton « Continuer » (ou « Voir mes étoiles » à la dernière question).
- Mauvaise réponse (essai 1) : message « Presque ! Tu peux réessayer. 💪 », indice affiché, la proposition choisie est barrée et désactivée (pavé : la saisie reste modifiable). Aucune étoile perdue.
- Mauvaise réponse (essai 2) : la bonne réponse est révélée avec l'explication, bouton « Continuer » ; 0 étoile pour cette question.
- Bonne réponse après un ou deux essais manqués : message de réussite sans étoile, explication, bouton « Continuer ».
- Un indice peut être demandé avant de répondre ; il ne retire pas l'étoile.
- Le texte de la question est toujours affiché (aucune question audio seule).
- Critère d'acceptation : une question répondue juste du premier coup rapporte 1 étoile ; une question échouée deux fois montre la réponse et ne rapporte rien ; le total de l'enfant n'est jamais réduit.

### FR-05 — Barème et récompenses

Barème calculé **côté serveur** à partir du score (`score` = bonnes réponses du premier coup) et du total :

| Valeur | Règle |
|---|---|
| `stars` (étoiles gagnées pour la mission) | `score + 2` si `score = total`, sinon `score` |
| `rating` (maîtrise de la mission, 1 à 3 étoiles) | 3 si `score = total` ; 2 si `score / total ≥ 0,6` ; 1 sinon |
| Total d'étoiles du profil | somme des `stars` de toutes les sessions |
| Meilleure maîtrise d'une mission | maximum des `rating` de ses sessions |

Badges (29 au total) :
- **22 badges de mission** (`mission:<id>`) : débloqué à la première mission terminée.
- **7 badges d'étape** (`milestones` du catalogue) :
  - `first-mission` « Premier pas » : terminer une première mission ;
  - `perfect` « Sans faute » : réussir une mission sans aucune erreur ;
  - `stars-50` « Chasseur d'étoiles » : gagner 50 étoiles ;
  - `stars-100` « Légende des étoiles » : gagner 100 étoiles ;
  - `fr-explorer` « As des mots » : terminer les 10 missions de français ;
  - `math-explorer` « As des nombres » : terminer les 12 missions de mathématiques ;
  - `champion` « Grand champion CE1 » : terminer toutes les missions.

Écran de fin de mission :
- mascotte joyeuse, titre (« Mission réussie sans faute ! » ou « Mission terminée ! »), maîtrise sur 3 étoiles, phrase de score, étoiles gagnées et total ;
- liste des nouveaux badges ;
- confettis sauf si le mode calme est actif ;
- boutons « Rejouer », « Retour à la carte », « Ma collection ».
- En cas d'échec d'enregistrement réseau : l'écran de résultat s'affiche quand même avec un message d'avertissement ; aucune écriture en double n'est possible (garde côté client + validation serveur).

Collection : total d'étoiles, compteur de badges (`x / 29`), grille des badges de mission puis des badges d'étape ; un badge verrouillé est grisé avec un cadenas et sa condition.

### FR-06 — Contenu pédagogique

22 missions, détaillées dans `programme-ce1.md`. Résumé :

| Id | Matière | Titre | Sous-domaine |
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

Chaque question contient au minimum : `prompt`, `answer` (index pour un QCM, nombre pour le pavé), `explain` (explication affichée après la réponse). Champs facultatifs : `hint` (indice), `choices`, `passage` (texte à lire/écouter), `visual` (visuel SVG), `say`.

Visuels disponibles : mot découpé en syllabes colorées, fraction (camembert ou barre), horloge à aiguilles, figure géométrique, opération posée, diagramme en barres, tableau à double entrée.

Missions à questions générées (nouvelles questions à chaque partie) :
- `math-nombres` : générateur (7 types) + 2 questions tirées d'une banque de 4 ;
- `math-calcul` : générateur seul (13 types) ;
- `math-tables` : générateur seul (4 types : table, terme manquant, petit problème, plus grand résultat) ;
- `math-doubles` : générateur (6 types) + 2 questions statiques ;
- `math-complements` : générateur (7 types) + 2 questions statiques ;
- `math-operations` : générateur (6 types) + 2 questions statiques ;
- `math-problemes` : générateur (6 types) + 2 questions tirées d'une banque de 5 ;
- `math-fractions` : générateur (7 types) + 2 questions statiques ;
- `math-temps` : générateur d'horloge + 3 questions tirées d'une banque de 15 ;
- `math-donnees` : générateur (4 types) sur diagramme en barres + 3 questions tirées d'une banque de 6 (tableau).
Les 10 missions de français et `math-mesures`, `math-geo` sont des banques statiques (9 à 17 questions), dont 5 sont tirées au hasard par session.

Règles de contenu :
- nombres entiers ≤ 1000 pour les calculs et les problèmes ; dénominateurs de fractions ∈ {2, 3, 4, 5, 6, 8, 10} ; fractions ≤ 1 ;
- pas de division posée, pas de nombres décimaux hors monnaie, pas de notions de CE2 ou plus ;
- ton positif, univers d'enfant (animaux, école, jeux, gâteaux), aucun contenu anxiogène ;
- pour chaque générateur, la réponse correcte est unique et les propositions fausses sont distinctes et plausibles.

### FR-07 — Accessibilité et réglages

Réglages (stockés dans le navigateur, appliqués immédiatement) :

| Réglage | Valeur par défaut | Effet |
|---|---|---|
| `dyslexiaFont` | `true` | Police OpenDyslexic pour les textes, espacement des lettres et des mots augmenté. Désactivé : Nunito. |
| `fontScale` | `normal` | Taille du texte : `normal`, `grand` (+10 %), `tres-grand` (+21 %). |
| `readAloud` | `true` | Lecture automatique des questions et réponses proposées par la synthèse vocale (si disponible). |
| `calm` | `false` | Mode calme : supprime animations et confettis. |
| `sound` | `true` | Petits sons de réussite, d'essai et de fin de mission. |

Autres exigences :
- Bouton « 🔊 Écouter » sur chaque question (lu à la demande, même si la lecture automatique est désactivée) ; masqué si `SpeechSynthesis` n'est pas disponible.
- Voix française privilégiée (`fr-FR`).
- Pause calme : cercle qui respire + message + « Je reprends » / « Arrêter la mission ».
- Mode calme et `prefers-reduced-motion` désactivent toutes les animations.
- Focus clavier visible (`:focus-visible`), modales avec `role="dialog"`, `aria-modal`, titre associé, focus placé à l'ouverture, fermeture par Échap pour les réglages et la porte adulte.
- Boutons de choix : `disabled` après usage, marque ✓ / ✗ non exclusivement colorée.
- Contrastes : texte foncé sur fonds clairs (objectif AA) ; le sens n'est jamais porté par la couleur seule.

### FR-08 — Espace adulte

- Accès depuis la barre de la carte. Porte simple : « Combien font 6 × 7 ? » (réponse 42). Une mauvaise réponse affiche « Ce n'est pas la bonne réponse. Réessaie. »
- Contenu : rappel sur le stockage local et la lecture des résultats ; pour chaque profil : avatar, nom, étoiles, missions terminées, parties, temps de jeu total, date de dernière partie, tableau détaillé par mission (meilleure maîtrise, meilleur score, parties, dernière fois).
- Actions par profil : « Réinitialiser » (efface sessions et badges, garde le profil) et « Supprimer » (efface le profil et tout son contenu). Chaque action demande confirmation.
- La porte n'est pas une authentification de sécurité : c'est un garde-fou pour éviter les clics d'enfants. L'application est prévue pour un usage local.
- Critère d'acceptation : après suppression, le profil n'apparaît plus sur l'écran « Qui joue ? ».

### FR-09 — Persistance et API

- Les profils, sessions et badges sont stockés dans SQLite (`data/ce1.db`, chemin surchargeable avec `CE1_DB_PATH`).
- Le serveur recalcule étoiles, maîtrise et badges ; il refuse une mission inconnue, un score incohérent (hors bornes, non entier), un corps trop grand ou un JSON invalide.
- Endpoints : voir `plan.md` §5.
- En cas de panne du serveur : écran d'erreur avec « Réessayer » au démarrage ; message d'avertissement à l'enregistrement d'une session.

### FR-10 — Langue et tonalité

- Toute l'interface et tout le contenu sont en français.
- Messages d'encouragement : « Bravo ! », « Super ! », « Génial ! », « Tu progresses à chaque essai ! ». Aucun message culpabilisant.
- L'écran d'accueil rappelle : « Pas de chrono, pas de note ».

## 5. Contraintes non fonctionnelles

- **Compatibilité** : navigateurs modernes (Chrome, Edge, Firefox, Safari) sur ordinateur et tablette ; mise en page testée de 432 px à 1009 px de large (cible : à partir de 360 px).
- **Performance** : aucune dépendance externe, aucune compilation ; polices et scripts servis localement.
- **Sécurité** : échappement HTML systématique des contenus dynamiques ; liste blanche d'avatars ; requêtes SQL paramétrées ; corps limité à 16 Ko ; protection contre la traversée de répertoire dans les fichiers statiques.
- **Vie privée** : voir constitution §6. Aucune resource externe, aucun traceur.
- **Maintenabilité** : code commenté en français, modules courts, contenu séparé du moteur (`public/js/data/`), catalogue central (`content/catalog.json`).
- **Accessibilité** : voir FR-07 et constitution §5.

## 6. Scénarios d'acceptation du MVP

1. **Créer un profil** — Étant donné aucun profil, quand je saisis « Lina », choisis 🦊 et valide, alors la carte s'ouvre avec « Bonjour Lina ! », 0 étoile et 22 missions.
2. **Commencer une mission** — Quand je choisis « Sons et syllabes » puis « Commencer la mission », alors la question 1 sur 5 s'affiche, sans chrono, avec « Écouter », « Un indice » et les choix.
3. **Réussite immédiate** — Quand je choisis la bonne réponse du premier coup, alors le message « ⭐ Bravo ! +1 étoile » et l'explication s'affichent, et le bouton « Continuer » apparaît.
4. **Erreur puis réussite** — Quand je choisis une mauvaise réponse, alors elle est barrée, l'indice s'affiche, je peux choisir à nouveau ; si je trouve au 2e essai, j'obtiens « Bravo, c'est la bonne réponse ! » sans étoile.
5. **Deux erreurs** — Quand je me trompe deux fois, alors la bonne réponse et l'explication s'affichent avec « Continuer », sans étoile pour cette question.
6. **Fin de mission parfaite** — Quand je réponds juste du premier coup aux 5 questions, alors l'écran de résultat affiche 3 étoiles de maîtrise, « +7 étoiles », les badges « mission », « Premier pas » et « Sans faute », et la carte passe à 7 étoiles.
7. **Pause et abandon** — Quand j'ouvre « Pause » puis « Arrêter la mission », alors je reviens sur la carte sans nouvelle session.
8. **Réglages persistants** — Quand je désactive la police dyslexie, passe la taille en « Très grand » et active le mode calme, alors l'interface change immédiatement et ces choix sont conservés après rechargement.
9. **Espace adulte** — Quand j'entre 41, alors un message de refus s'affiche ; quand j'entre 42, alors la liste des profils avec statistiques s'affiche ; « Réinitialiser » remet les compteurs à zéro ; « Supprimer » retire le profil.
10. **Serveur indisponible** — Quand le serveur ne répond pas au chargement, alors un écran « Oups ! » avec « Réessayer » s'affiche (pas de page blanche).
11. **Sans synthèse vocale** — Quand le navigateur ne propose pas `SpeechSynthesis`, alors le bouton « Écouter » est masqué, le réglage l'indique, et toutes les questions restent utilisables par écrit.

## 7. Risques, limites et points de vigilance

- **Synthèse vocale** : dépend des voix installées sur l'appareil ; la qualité et la disponibilité varient (surtout sur Linux). L'application ne dépend jamais de l'audio (texte toujours affiché). Testé en navigateur sans erreur console, mais la qualité audio réelle n'a pas été écoutée.
- **Pas de test avec des enfants** : l'ergonomie est fondée sur les recommandations TDAH / dyslexie (consignes courtes, une question par écran, police, pas de chrono, pauses), pas sur une évaluation clinique ou une étude d'usage.
- **Contenus** : rédigés à partir des annexes 3 et 4 ; ils demandent une relecture par un enseignant de CE1 avant une diffusion en classe (voir `programme-ce1.md`, section « Limites »).
- **Accessibilité** : les contrastes, la taille des cibles, le focus et la structure ARIA ont été travaillés ; aucun audit formel (RGAA/WCAG) ni test avec lecteur d'écran n'a été mené.
- **Stockage local** : les données sont liées à la machine et au navigateur ; pas de sauvegarde ni de transfert prévus en V1. Supprimer `data/ce1.db` efface tout.
- **Porte adulte** : ce n'est pas une sécurité. Toute personne ayant accès au serveur ou au fichier SQLite peut lire ou modifier les données.
- **Confidentialité** : demander aux enfants un surnom plutôt qu'un nom de famille.

## 8. Définition de terminé (rappel)

Voir `constitution.md` §10. Une évolution n'est livrable que si la spécification, le plan, les tâches et les prompts ont été mis à jour quand le comportement change.
