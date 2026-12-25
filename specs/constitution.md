# Constitution du projet « Héros du CE1 »

Ce document fixe les règles non négociables. Toute personne ou IA qui fait évoluer le projet doit les respecter.
En cas de conflit entre une demande et cette constitution, signaler le conflit avant d'agir.

## 1. Mission

Aider les enfants de CE1 (7 ans) à progresser en français et en mathématiques, en s'appuyant sur les programmes du cycle 2 (annexes 3 et 4), sous forme de jeu avec des récompenses.
L'application est pensée en priorité pour les enfants TDAH (trouble du déficit de l'attention avec ou sans hyperactivité) et dyslexiques, sans exclure les autres.

L'application ne soigne pas et ne diagnostique pas. Elle propose un entraînement ludique et accessible. Ne jamais promettre d'effet thérapeutique ou de résultat scolaire.

## 2. Langue

- L'application, ses contenus, ses messages et sa documentation sont en **français**.
- Les textes destinés à l'enfant sont courts, simples, sans jargon. Une idée par phrase.
- Les termes techniques (« dénominateur », « groupe sujet ») sont expliqués par l'exemple et l'image.

## 3. Bienveillance et pédagogie

- Jamais de note négative, de classement, de chronomètre imposé, ni de sanction.
- Le mot « faux » n'est pas affiché. Un essai manqué devient : « Presque ! Tu peux réessayer » avec un indice.
- L'enfant peut réessayer sans perdre les étoiles déjà gagnées.
- Après deux essais manqués, la bonne réponse et son explication sont montrées : l'enfant ne reste jamais bloqué.
- Une seule question par écran. L'enfant garde la main sur son rythme (bouton « Continuer », pause calme).
- Les récompenses sont uniquement positives : étoiles, badges, collection, encouragements du mascotte Pixel.

## 4. Fidélité au programme CE1

- Chaque mission est rattachée à un sous-domaine du programme de français ou de mathématiques du cycle 2 (voir `programme-ce1.md`).
- Ne pas introduire de notion hors CE1 (par exemple : division posée, nombres supérieurs à 1000, nombres décimaux hors monnaie, compléments circonstanciels, passé simple).
- Les exemples et les bornes numériques viennent du programme : nombres entiers jusqu'à 1000, dénominateurs 2, 3, 4, 5, 6, 8 et 10, fluence et calcul mental du CE1.
- Les contenus sont des données déclaratives, relus et vérifiables. En cas de doute sur une notion, le dire explicitement au lieu d'inventer.

## 5. Accessibilité TDAH et dyslexie (intégrée, pas optionnelle)

- Police OpenDyslexic activée par défaut, avec espacement des lettres et des mots augmenté ; possibilité de revenir à une police standard.
- Taille du texte réglable sur trois niveaux ; textes agrandissables sans casser la mise en page.
- Lecture à voix haute (synthèse vocale du navigateur) : lecture automatique des questions si l'option est active, et bouton « Écouter » toujours présent. Le texte est toujours affiché : jamais d'exercice audio seul.
- Feedback immédiat et explicite (réponse juste, explication).
- Mode calme : supprime les animations. Respect de `prefers-reduced-motion`.
- Pause calme avec respiration guidée, sans limite de temps.
- Grandes cibles tactiles (au moins 44 px de haut), boutons avec texte et icône, focus clavier visible, contrastes suffisants (objectif WCAG AA), textes jamais justifiés, alignés à gauche.
- Pas de publicité, pas de notifications, pas de mécaniques addictives (pas de série à perdre, pas de classement).

## 6. Données et vie privée

- Aucun compte en ligne, aucun courriel, aucun nom de famille. L'enfant choisit un prénom ou un surnom (16 caractères maximum) et un avatar dans une liste fermée.
- Les données (profils, sessions, badges) restent dans une base SQLite locale, sur la machine qui exécute le serveur.
- Les réglages (police, taille, voix, mode calme, sons) restent dans le stockage local du navigateur.
- Aucune ressource externe chargée par l'application : polices, icônes et visuels sont locaux.
- Les données d'un enfant peuvent être réinitialisées ou supprimées depuis l'espace adulte.

## 7. Stack technique imposée

- Front : HTML, CSS et JavaScript natif (sans framework, sans build).
- Back : Node.js (version 22.5 minimum, pour `node:sqlite`), module `node:http`.
- Base : SQLite via `node:sqlite`.
- Zéro dépendance npm : `npm install` n'est pas nécessaire.
- Les visuels pédagogiques (fractions, horloges, figures, graphiques, tableaux) sont générés en SVG ou en HTML local.
- Les sons sont synthétisés avec Web Audio ; la voix utilise `SpeechSynthesis` du navigateur.

## 8. Sécurité et robustesse

- Toute entrée affichée est échappée (noms, contenus).
- Les avatars sont limités à la liste du catalogue ; les noms sont limités à 1–16 caractères ; 12 profils maximum.
- Toutes les requêtes SQL utilisent des paramètres liés.
- Les résultats envoyés par le client sont revalidés par le serveur : bornes, mission connue, barème (étoiles et maîtrise) recalculé côté serveur.
- Le corps des requêtes est limité à 16 Ko ; les fichiers statiques ne peuvent pas sortir de `public/`.
- Aucun secret, aucune clé, aucun mot de passe dans le dépôt.

## 9. Spec Driven Development

- La spécification précède le code. Toute évolution commence par une modification de `specs/` et, si le comportement change, du prompt correspondant dans `PROMPTS.md`.
- Le prompt pack de `PROMPTS.md` doit rester utilisable tel quel par une IA pour reconstruire ou faire évoluer l'application.
- Les prompts ne contiennent aucun secret et désignent le dépôt cible `superpawpatrol/school-ce1`.

## 10. Définition de « terminé »

Une tâche est terminée quand :

1. le code respecte la spécification et cette constitution ;
2. `node --check` passe sur tous les fichiers JavaScript ;
3. le serveur démarre (`npm start`) et `/api/health` répond ;
4. le parcours profil → mission → résultat → progression fonctionne sans erreur dans la console ;
5. les nouveaux contenus ont une réponse valide, une explication et (si utile) un indice ;
6. l'affichage reste lisible à 360 px de large et au clavier ;
7. ce qui a été vérifié — et ce qui ne l'a pas été — est dit clairement.
