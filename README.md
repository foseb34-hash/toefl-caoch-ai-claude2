# TOEFL Coach

Application d’entraînement non officielle au TOEFL 2026, hébergée gratuitement sur Cloudflare Workers.

## Contenu

- **Reading** : Complete the Words (cases lettre par lettre), Read in Daily Life, Read an Academic Passage
- **Listening** : Choose a Response, Conversation (deux voix), Announcement, Academic Talk
- **Writing** : Build a Sentence, Write an Email, Academic Discussion (analyse IA)
- **Speaking** : Listen and Repeat, Take an Interview (enregistrement, transcription Whisper, analyse IA)
- **Cours** : une méthode en trois étapes par type d’exercice
- **10 simulations** chronométrées avec relevé de scores estimé
- **Progression** enregistrée dans le navigateur (aucun compte, aucune donnée envoyée)

## Structure

```
worker.js            API Cloudflare : /api/status, /api/transcribe, /api/analyze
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

## Choisir le modèle d’analyse

Le modèle est réglé par la variable `ANALYSIS_MODEL` dans `wrangler.jsonc`.
Par défaut : `@cf/meta/llama-3.1-8b-instruct-fp8-fast` (rapide, économe en quota gratuit).
Pour des corrections plus fines : `@cf/meta/llama-3.3-70b-instruct-fp8-fast` (consomme davantage de quota).

## Limites

- Les voix utilisent la synthèse vocale du navigateur ; la qualité dépend du navigateur et du système.
- Les scores sont des estimations d’entraînement, pas des scores ETS officiels.
- Le texte et l’audio sont envoyés à Cloudflare uniquement quand on demande une analyse.
- La limite de 60 requêtes IA par heure et par adresse IP est gardée en mémoire du Worker : c’est un garde-fou, pas une protection forte.
