# Version 7.1 : exercices générés par l’IA

- Nouvelle route `POST /api/generate` dans `worker.js` : crée un exercice inédit pour chacun des 12 types,
  sur un sujet tiré au hasard, avec le modèle `GENERATION_MODEL` (Llama 3.3 70B par défaut).
- Validation côté serveur, choix mélangés, mots à compléter et découpage des phrases faits par le code,
  vérification des QCM par une seconde lecture du modèle (exercice rejeté si sa réponse diffère du corrigé).
- Interface : bouton « Générer avec l’IA » sur chaque exercice, badge « Généré par l’IA », bouton « Générer un autre »,
  retour à la banque en un clic. Adresse dédiée : `#/training/Reading/daily/ai`.
- Le dernier exercice généré de chaque type est conservé dans le navigateur ; la progression note les exercices IA.
- Fichiers modifiés : `worker.js`, `wrangler.jsonc`, `public/common.js`, `public/web-app.js`, `public/style.css`,
  `README.md`, `CHANGELOG.md`.

# Version 7 : corrections et refonte

## Pourquoi le site ne fonctionnait pas

1. **`public/data.js` ne contenait pas les données.** C’était une ancienne copie du code de l’application
   (il déclarait `let page`, `const $`, etc.). Comme `web-app.js` redéclare les mêmes variables,
   le navigateur levait `SyntaxError: Identifier 'page' has already been declared` et **web-app.js ne s’exécutait jamais**.
   C’est l’ancienne version (celle de data.js) qui s’affichait à la place.
2. **`APP_DATA` n’existait nulle part.** Dès qu’on cliquait sur « Entraînement » : `ReferenceError: APP_DATA is not defined`,
   la page ne changeait pas.
3. **Des banques d’exercices manquaient** : `readingCloze`, `readingDaily`, `writing.fillWords`, et `writing.build`
   n’avait pas le bon format (`parts` au lieu de `prompt`/`starter`/`tiles`). `data/content.json` n’était chargé par aucun fichier.
4. **La page de simulation était cassée de la même façon** (`const $` déclaré deux fois) et affichait l’ancien tableau de bord.
5. **Boutons cassés par les apostrophes** : les textes étaient injectés dans des `onclick='...'`. Une phrase comme
   « two o'clock » ou un choix contenant « ' » fermait l’attribut et le bouton ne répondait plus.
6. **Mise en page décalée** : la grille du `body` et un `margin-left: 250px` sur `main` s’additionnaient, créant un grand vide
   à gauche, y compris sur la page de simulation qui n’a pas de menu.
7. **Barèmes de simulation codés en dur** (`answers.r1 === 1`, `% 8`…) au lieu d’utiliser les bonnes réponses des données.
8. **Transcription peu fiable** : l’audio WebM du navigateur était envoyé tel quel à Whisper.

## Corrections

- `data.js` contient désormais uniquement `window.APP_DATA`, avec toutes les banques (66 exercices) et une explication
  en français pour chaque réponse. `data/content.json` (inutilisé) est supprimé.
- Plus aucun `onclick` dans le HTML généré : les actions passent par `data-action` et un écouteur unique.
- Code commun extrait dans `common.js` (stockage, synthèse vocale, micro, correction) et réutilisé par la simulation.
- L’enregistrement est converti en WAV 16 kHz mono avant l’envoi : format accepté de façon fiable par Whisper.
- Simulations corrigées à partir des données, avec analyse IA de l’écrit et de l’oral à la fin.

## Worker (`worker.js`)

- Le prompt est construit **côté serveur** : avant, n’importe qui pouvait envoyer un prompt libre à l’API (proxy LLM gratuit).
- Whisper Large v3 Turbo (anglais) avec repli sur l’ancien modèle.
- Réponse IA validée et nettoyée côté serveur (score borné 0 à 30, listes limitées, corrections), avec un second essai si le JSON est illisible.
- Messages d’erreur clairs (binding AI manquant, audio trop long, limite horaire), codes HTTP corrects.
- Modèle d’analyse réglable via `ANALYSIS_MODEL` dans `wrangler.jsonc`.

## Interface et expérience

- Nouveau design : une couleur par section, interface en sans-serif, contenu d’examen en serif comme une copie.
- Navigation par adresse (`#/training/Reading/cloze/2`) : le bouton Retour et le rechargement fonctionnent.
- Choix direct du type d’exercice et pagination précédent/suivant (avant, il fallait faire défiler un cycle).
- Toutes les questions d’un passage ou d’un audio sont posées (avant, seulement la première).
- Explication sous chaque question après correction, transcription révélée après la réponse en Listening.
- Complete the Words : cases lettre par lettre, avance automatique, Retour arrière et flèches.
- Build a Sentence : clic sur un groupe placé pour le retirer.
- Écriture : compteur de mots, chronomètre, brouillon conservé au rechargement, Ctrl + Entrée pour analyser.
- Oral : minuteur d’enregistrement avec arrêt automatique, réécoute, mots manqués surlignés, analyse IA de l’interview.
- Tableau de bord : reprise du dernier exercice, relevé de scores estimé sur 120, suggestion de la section la plus faible.
- Paramètres : choix de la voix anglaise et de la vitesse de lecture.
- Mobile : barre d’onglets en bas ; accessibilité : focus visible, lien d’évitement, mouvement réduit respecté.
