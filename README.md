# TOEFL Coach

Application d’entraînement non officielle au TOEFL 2026, hébergée gratuitement sur Cloudflare Workers.

## Contenu

- **Reading** : Complete the Words (cases lettre par lettre), Read in Daily Life, Read an Academic Passage
- **Listening** : Choose a Response, Conversation (deux voix), Announcement, Academic Talk
- **Writing** : Build a Sentence, Write an Email, Academic Discussion (analyse IA)
- **Speaking** : Listen and Repeat, Take an Interview (enregistrement, transcription Whisper, analyse IA)
- **Exercices générés par l’IA** : bouton « Générer avec l’IA » sur chaque type d’exercice, sujet tiré au hasard
- **Cours** : une méthode en trois étapes par type d’exercice
- **10 simulations** chronométrées avec relevé de scores estimé
- **Progression** enregistrée dans le navigateur (aucun compte, aucune donnée envoyée)

## Structure

```
worker.js            API Cloudflare : /api/status, /api/transcribe, /api/analyze, /api/generate
wrangler.jsonc       configuration du Worker (assets + Workers AI)
public/
  index.html         application principale
  mock.html          page de simulation
  style.css          styles (application + simulations)
  data.js            banque d'exercices (window.APP_DATA), données uniquement
  curriculum.js      modules de cours
  mock-data.js       composition des 10 simulations
  common.js          outils partagés (stockage, audio, micro, correction, API)
  web-app.js         application principale
  mock.js            logique des simulations
```

L’ordre des scripts dans les pages HTML compte : données, puis `common.js`, puis l’application.

## Lancer en local

```bash
npm install
npm run dev
```

Ouvre l’adresse indiquée par Wrangler (http://localhost:8787). Le micro exige HTTPS ou localhost.
La transcription et l’analyse IA utilisent ton compte Cloudflare : `npx wrangler login` est demandé la première fois.

Ouvrir `public/index.html` directement (double-clic) fonctionne pour les exercices corrigés automatiquement,
mais pas pour l’IA ni le micro.

## Déployer

```bash
npx wrangler login
npm run deploy
```

## Exercices générés par l’IA

`POST /api/generate` avec `{"type": "daily"}` (types : `cloze`, `daily`, `academic`, `short`, `conversation`,
`announcement`, `talk`, `build`, `email`, `discussion`, `repeat`, `interview`) renvoie un exercice inédit,
au même format que la banque de `data.js`.

Pour que les exercices restent fiables :

- le sujet est tiré au hasard côté serveur dans une liste de thèmes de campus ou académiques ;
- la réponse du modèle est validée champ par champ (longueurs, 4 choix distincts, bonne réponse valide) ;
- les choix sont mélangés par le code, pour que la bonne réponse ne soit pas toujours la première ;
- pour Complete the Words et Build a Sentence, c’est le code qui choisit les mots à compléter et découpe la phrase :
  la solution est toujours cohérente ;
- pour les QCM, le modèle répond lui-même aux questions : si sa réponse diffère du corrigé, l’exercice est rejeté
  et un nouveau sujet est tiré (2 essais au maximum).

Le dernier exercice généré de chaque type est gardé dans le navigateur. La banque de `data.js` reste disponible
(onglet « Banque ») et sert de secours sans connexion ; les simulations utilisent uniquement la banque.

## Choisir les modèles

Deux variables dans `wrangler.jsonc` :

- `ANALYSIS_MODEL` (correction de l’écrit et de l’oral). Par défaut `@cf/meta/llama-3.1-8b-instruct-fp8-fast`,
  rapide et économe. Pour des corrections plus fines : `@cf/meta/llama-3.3-70b-instruct-fp8-fast`.
- `GENERATION_MODEL` (création d’exercices). Par défaut `@cf/meta/llama-3.3-70b-instruct-fp8-fast` : un grand modèle
  écrit des questions bien plus justes. Il consomme davantage du quota gratuit quotidien de Workers AI ; pour l’économiser,
  remplace-le par `@cf/meta/llama-3.1-8b-instruct-fp8-fast` (plus d’exercices rejetés et de questions approximatives).

## Limites

- Les voix utilisent la synthèse vocale du navigateur ; la qualité dépend du navigateur et du système.
- Les scores sont des estimations d’entraînement, pas des scores ETS officiels.
- Le texte et l’audio sont envoyés à Cloudflare uniquement quand on demande une analyse.
- Un exercice généré par l’IA peut contenir une imprécision malgré les vérifications : en cas de doute, génère-en un autre.
- La limite de 60 requêtes IA par heure et par adresse IP est gardée en mémoire du Worker : c’est un garde-fou, pas une protection forte.
