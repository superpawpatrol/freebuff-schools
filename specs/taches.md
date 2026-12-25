# Tâches — Héros du CE1 (V1)

Légende : `[x]` fait et vérifié pendant le développement ; `[ ]` à faire ou non vérifié.
Chaque tâche renvoie au fichier concerné et, pour les étapes de construction, au prompt correspondant de `PROMPTS.md`.

## Phase 0 — Cadrage (prompt 0)

- [x] T-01 Lire les deux annexes du programme (français cycle 2, mathématiques cycle 2) et en extraire les attendus de CE1. → `specs/programme-ce1.md`
- [x] T-02 Rédiger la constitution (règles non négociables). → `specs/constitution.md`
- [x] T-03 Rédiger la spécification fonctionnelle (FR-01 à FR-10, scénarios d'acceptation, limites). → `specs/specification.md`
- [x] T-04 Rédiger le plan technique (architecture, données, API, moteur de jeu, design, décisions). → `specs/plan.md`
- [x] T-05 Découper le travail en tâches vérifiables. → ce fichier

## Phase 1 — Socle serveur et données (prompt 1)

- [x] T-06 Créer `package.json` (scripts `start` / `dev`, `engines.node >= 22.5`, aucune dépendance) et `.gitignore` (`data/`, `node_modules/`, logs).
- [x] T-07 Créer `content/catalog.json` : 22 missions (10 français, 12 maths), 8 avatars, 7 badges d'étape, `questionsPerMission = 5`.
- [x] T-08 Implémenter le serveur statique (`public/`, `index.html` par défaut, repli monopage, protection contre la traversée de répertoire, types MIME). → `server.js`
- [x] T-09 Créer la base SQLite (`profiles`, `sessions`, `badges`, index, clés étrangères, WAL) dans `data/ce1.db`, chemin surchargeable par `CE1_DB_PATH`. → `server.js`
- [x] T-10 Implémenter `GET /api/health` et `GET /api/catalog`.
- [x] T-11 Implémenter les profils : `GET /api/profiles`, `POST /api/profiles` (validation nom 1–16, avatar en liste blanche, 12 profils max), `GET /api/profiles/:id`.
- [x] T-12 Implémenter `POST /api/profiles/:id/sessions` : validation, barème (`rating`, `stars`) côté serveur, badges de mission et d'étape, réponse `newBadges`.
- [x] T-13 Implémenter `GET /api/profiles/:id/progress` (totaux, statistiques par mission, badges, dernières sessions).
- [x] T-14 Implémenter `POST /api/profiles/:id/reset` et `DELETE /api/profiles/:id`.
- [x] T-15 Limiter le corps des requêtes (16 Ko), refuser JSON invalide / champs manquants (400) / entité inconnue (404).
- [x] T-16 Test de fumée API sur base temporaire (santé, catalogue, 400, session parfaite, progression, reset, suppression, statique, traversée). → plan.md §10

## Phase 2 — Contenu pédagogique (prompt 2)

- [x] T-17 Créer les utilitaires communs (`shuffle`, `randInt`, `pick`, `sample`, `qcm`, `escapeHtml`). → `public/js/core.js`
- [x] T-18 Rédiger la banque français : `fr-sons` (14), `fr-mots` (15), `fr-phrase` (14), `fr-accords` (16), `fr-ortho` (15), `fr-lire` (9), `fr-ecoute` (12), `fr-sujet-verbe` (16), `fr-pronoms` (16), `fr-c-s` (16). → `public/js/data/francais.js`
- [x] T-19 Rédiger la banque maths : `math-mesures` (16), `math-geo` (17), `math-temps` (15 + générateur d'horloge), `math-donnees` (6 + 4 générateurs). → `public/js/data/maths.js`
- [x] T-20 Écrire les générateurs : `math-nombres` (7 types), `math-calcul` (13 types), `math-tables` (4 types), `math-doubles` (6 types), `math-complements` (7 types), `math-operations` (6 types), `math-problemes` (6 types), `math-fractions` (7 types).
- [x] T-21 Vérifier chaque question : une seule bonne réponse, explication et indice présents, bornes CE1 (≤ 1000, dénominateurs 2/3/4/5/6/8/10, fractions ≤ 1), propositions distinctes.
- [x] T-22 Valider le contenu par script (400 tirages par générateur, rendu des visuels) : « VALIDATION CONTENU OK ».
- [ ] T-23 Relecture pédagogique par un enseignant de CE1 (non faite : à prévoir avant diffusion en classe).

## Phase 3 — Interface et design (prompt 3)

- [x] T-24 Intégrer les polices auto-hébergées (Fredoka, Nunito, OpenDyslexic) et leurs licences OFL. → `public/fonts/`
- [x] T-25 Créer le design system : jetons de couleurs, 8 teintes de mission, boutons, cartes, modales, interrupteurs, barres de progression, mascotte Pixel en SVG. → `public/css/styles.css`, `public/index.html`
- [x] T-26 Créer les écrans profils (liste, création) et carte (en-tête, mission du jour, deux mondes, cartes de mission). → `public/js/app.js`
- [x] T-27 Créer l'écran d'introduction de mission (règles positives, bouton « Commencer la mission »).
- [x] T-28 Assurer la mise en page responsive (une colonne sous 560 px, libellés masqués en icônes seules sous 760 px, libellés ARIA conservés).
- [x] T-29 Vérifier visuellement à 432, 500 et 1009 px de large ; corriger le chevauchement mascotte / introduction.

## Phase 4 — Moteur de jeu (prompt 4)

- [x] T-30 Créer les visuels SVG : mot en syllabes, fraction (camembert / barre), horloge, figures, opération posée, diagramme en barres, tableau à double entrée. → `public/js/visuals.js`
- [x] T-31 Construire les sessions : 5 questions, tirage aléatoire, générateurs, anti-doublon, propositions mélangées.
- [x] T-32 Implémenter le QCM : sélection, bonne réponse, mauvaise réponse barrée, deux essais puis révélation avec explication.
- [x] T-33 Implémenter le pavé numérique : saisie, effacement, validation, 4 chiffres max, même logique d'essais.
- [x] T-34 Implémenter le bouton « Un indice » et l'affichage de l'indice dans le retour d'essai (sans doublon).
- [x] T-35 Implémenter la pause calme (« Je reprends », « Arrêter la mission ») et le bouton « Quitter ».
- [x] T-36 Implémenter l'écran de résultat (maîtrise, étoiles gagnées, nouveaux badges, Rejouer, Carte, Collection).
- [x] T-37 Gérer les erreurs réseau : écran « Oups ! » avec « Réessayer » au démarrage, avertissement à l'enregistrement, garde anti-double envoi.
- [x] T-38 Vérifier en navigateur le parcours QCM et pavé (mauvais essai → indice → 2e essai → réponse révélée).

## Phase 5 — Récompenses et collection (prompt 5)

- [x] T-39 Calculer et afficher la maîtrise de chaque mission (0 à 3 étoiles) et la progression des mondes.
- [x] T-40 Débloquer et afficher le badge de mission et les 7 badges d'étape (29 badges au total).
- [x] T-41 Créer l'écran « Ma collection » (total d'étoiles, compteur, badges verrouillés / débloqués avec condition).
- [x] T-42 Choisir la « Mission du jour » (mission la moins jouée, stable pour un profil et un jour).
- [x] T-43 Ajouter les sons Web Audio (réussite, essai, fanfare) et les confettis, désactivés par le mode calme.
- [x] T-44 Vérifier que le total d'étoiles et les badges viennent bien du serveur après une session.

## Phase 6 — Accessibilité TDAH / dyslexie (prompt 6)

- [x] T-45 Créer la modale de réglages (police dyslexie, taille normal/grand/très grand, lecture à voix haute, mode calme, sons) avec sauvegarde locale.
- [x] T-46 Activer OpenDyslexic par défaut (espacement lettres/mots renforcé) et permettre le retour à Nunito.
- [x] T-47 Implémenter la synthèse vocale : lecture automatique, bouton « Écouter », voix `fr-FR`, arrêt à chaque changement d'écran.
- [x] T-48 Implémenter le mode calme et `prefers-reduced-motion` (aucune animation, aucun confetti).
- [x] T-49 Travailler le clavier et les lecteurs d'écran : lien d'évitement, `:focus-visible`, `role="dialog"`, `aria-modal`, Échap, `role="switch"`, libellés ARIA, `role="status"`.
- [x] T-50 Vérifier visuellement les réglages, la police standard et la taille mobile (captures 16 à 19).
- [ ] T-51 Audit formel d'accessibilité (RGAA / WCAG) et test avec un lecteur d'écran réel : non fait.
- [ ] T-52 Test de la qualité audio réelle de la synthèse vocale : non fait (seule l'absence d'erreur console a été vérifiée).

## Phase 7 — Espace adulte (prompt 7)

- [x] T-53 Créer la porte adulte (`6 × 7 = 42`) avec message d'erreur et fermeture par Échap.
- [x] T-54 Créer le tableau de bord adulte : synthèse par profil, temps de jeu, dernière partie, détail par mission.
- [x] T-55 Implémenter « Réinitialiser » et « Supprimer » avec confirmation.
- [x] T-56 Rédiger les mentions de confidentialité (stockage local SQLite, aucune donnée envoyée sur Internet).
- [x] T-57 Vérifier en navigateur : refus de 41, accès avec 42, détail dépliable, suppression du profil de test.

## Phase 8 — Livraison (prompt 8)

- [x] T-58 Rédiger le prompt pack SDD (prompt 0 à 8 + prompts de correction, d'ajout de mission, de revue). → `PROMPTS.md`
- [x] T-59 Rédiger le README (présentation, captures, démarrage, structure, API, confidentialité, GitHub). → `README.md`
- [x] T-60 Nettoyer les données de test : la base de démonstration est vide (aucun profil).
- [x] T-61 Vérifier `node --check` sur tous les fichiers JS après la dernière modification.
- [x] T-62 Commit et push de la version 1.0 sur la branche `v1.0` de `superpawpatrol/freebuff-schools` (dépôt connecté), à la demande du demandeur. Le dépôt `superpawpatrol/school-ce1` n'est pas connecté : rien n'y a été poussé.
- [ ] T-63 Mise en ligne (hébergement) : non prévue en V1.

## Ajouts après la version 1.0 (demande du demandeur)

- [x] T-64 Ajouter les missions de maths `math-tables` (tables d'addition de +1 à +10), `math-doubles` (doubles et moitiés) et `math-complements` (compléments à 10 et à 100). → `public/js/data/maths.js`, `content/catalog.json`
- [x] T-65 Ajouter les missions de français `fr-sujet-verbe` (le sujet et le verbe), `fr-pronoms` (les pronoms personnels) et `fr-c-s` (la lettre C et la lettre S). → `public/js/data/francais.js`, `content/catalog.json`
- [x] T-66 Mettre à jour les badges d'étape (`fr-explorer` : 10 missions, `math-explorer` : 12 missions), la spécification, le plan, le référentiel, le README et le prompt pack (22 missions, 29 badges).
- [x] T-67 Vérifier le contenu ajouté (22 banques, 400 tirages par générateur) et le parcours dans le navigateur des nouvelles missions.

## Pistes V2 (hors périmètre V1)

- [ ] Révision espacée et reprise ciblée des questions manquées.
- [ ] Mode 3 questions pour les séances très courtes ; minuteur visuel optionnel pour les adultes.
- [ ] Application installable (PWA) et fonctionnement hors-ligne.
- [ ] Export des résultats (PDF / CSV) pour l'enseignant.
- [ ] Tests automatisés (générateurs, API, parcours navigateur).
- [ ] Nouvelles missions et niveaux de lecture adaptés (masquage progressif des syllabes).
