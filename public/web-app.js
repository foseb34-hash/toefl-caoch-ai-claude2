/*
 * Application principale TOEFL Coach.
 * Navigation par hash (#/training/Reading/cloze/2) : le bouton Retour du navigateur fonctionne
 * et un rechargement garde la page courante.
 */
'use strict';
(() => {
  const C = window.Coach;
  const { $, $$, esc } = C;
  const view = $('#view');
  const titleEl = $('#pageTitle');

  const TITLES = {
    dashboard: 'Accueil', courses: 'Cours', course: 'Cours', training: 'Entraînement',
    mock: 'Simulations', progress: 'Progression', settings: 'Paramètres'
  };
  const NAV_FOR = { course: 'courses' };

  let current = null; // exercice affiché
  let audios = {}; // textes à lire, par identifiant
  let timers = [];

  /* ---------- Routage ---------- */
  function parseRoute() {
    const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
    return { page: parts[0] || 'dashboard', args: parts.slice(1) };
  }

  function cleanup() {
    C.stopSpeaking();
    C.cancelRecording();
    timers.forEach(clearInterval);
    timers = [];
    current = null;
    audios = {};
  }

  function render() {
    cleanup();
    const { page, args } = parseRoute();
    const key = Object.hasOwn(PAGES, page) ? page : 'dashboard';
    const nav = NAV_FOR[key] || key;
    $$('[data-nav]').forEach((link) => {
      if (link.dataset.nav === nav) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    titleEl.textContent = TITLES[key];
    document.title = `${TITLES[key]} – TOEFL Coach`;
    window.scrollTo(0, 0);
    try {
      view.innerHTML = PAGES[key](...args);
      AFTER[key]?.();
    } catch (error) {
      console.error(error);
      view.innerHTML = `<div class="panel">${C.message('bad', `<h3>Cette page n’a pas pu s’afficher</h3><p>${esc(error.message)}</p><p><a class="btn" href="#/">Revenir à l’accueil</a></p>`)}</div>`;
    }
  }

  /* ---------- Composants ---------- */
  function scoreSheet(stats) {
    const rows = C.SECTIONS.map((section) => {
      const value = stats[section.id].estimate;
      return `
        <div class="ss-row" data-section="${section.id}">
          <span class="ss-name"><span class="dot" aria-hidden="true"></span>${section.id}</span>
          <span class="meter" aria-hidden="true"><i style="width:${value === null ? 0 : (value / 30) * 100}%"></i></span>
          <span class="ss-val">${value === null ? '<span class="muted">—</span>' : `${value}<small>/30</small>`}</span>
        </div>`;
    }).join('');
    const values = C.SECTIONS.map((section) => stats[section.id].estimate);
    const complete = values.every((value) => value !== null);
    const total = values.reduce((sum, value) => sum + (value || 0), 0);
    return `
      <div class="scoresheet">
        ${rows}
        <div class="ss-total">
          <span>${complete ? 'Total estimé' : 'Total partiel'}</span>
          <strong>${complete ? total : values.some((value) => value !== null) ? total : '—'}<small>/120</small></strong>
        </div>
      </div>`;
  }

  const listenBlock = C.listenBlock;
  const recorderBlock = (maxSeconds) => C.recorderBlock('main', maxSeconds);

  function nextLink(label = 'Exercice suivant') {
    if (current?.ai) return '<button type="button" class="btn btn-sec" data-action="generate">Générer un autre exercice</button>';
    return current?.nextHref ? `<a class="btn btn-sec" href="${current.nextHref}">${label}</a>` : '';
  }

  /* ---------- Rendu des exercices ---------- */
  const RENDER = {
    cloze(exercise) {
      current.exercise = exercise;
      return {
        title: exercise.title,
        instructions: 'Complète les lettres manquantes de chaque mot. Chaque case correspond à une lettre ; les flèches et la touche Retour arrière permettent de se déplacer.',
        body: `${C.cloze(exercise)}
          <div class="actions"><button type="button" class="btn btn-sec" data-action="check-cloze">Vérifier mes réponses</button></div>`
      };
    },
    daily(exercise) {
      current.questions = exercise.questions;
      return {
        title: exercise.title,
        instructions: 'Lis le document, puis réponds aux questions.',
        body: `<div class="split">
            <div class="passage-col"><div class="doc"><p class="doc-type">${esc(exercise.type)}</p><h3 class="en doc-title">${esc(exercise.heading)}</h3><p class="en">${esc(exercise.text)}</p></div></div>
            <div>${C.questionSet(exercise.questions)}
              <div class="actions"><button type="button" class="btn btn-sec" data-action="check-questions">Vérifier mes réponses</button></div></div>
          </div>`
      };
    },
    academic(exercise) {
      current.questions = exercise.questions;
      return {
        title: exercise.title,
        instructions: 'Lis le passage, puis réponds aux questions. Le texte reste visible pendant que tu fais défiler les questions.',
        body: `<div class="split">
            <div class="passage-col"><div class="passage en">${esc(exercise.text)}</div></div>
            <div>${C.questionSet(exercise.questions)}
              <div class="actions"><button type="button" class="btn btn-sec" data-action="check-questions">Vérifier mes réponses</button></div></div>
          </div>`
      };
    },
    short(item) {
      audios.main = [{ text: item[0] }];
      current.questions = [['Choose the best response.', item[1], item[2], item[3]]];
      current.transcript = esc(item[0]);
      return {
        title: 'Choose a response',
        instructions: 'Écoute la phrase, puis choisis la réponse la plus naturelle.',
        body: `${listenBlock('main', 'Écouter la phrase')}
          ${C.questionSet(current.questions)}
          <details class="transcript" hidden><summary>Afficher la transcription</summary><p class="en">${current.transcript}</p></details>
          <div class="actions"><button type="button" class="btn btn-sec" data-action="check-questions">Vérifier ma réponse</button></div>`
      };
    },
    conversation(exercise) {
      audios.main = exercise.script.map(([speaker, text]) => ({ speaker, text }));
      current.questions = exercise.questions;
      return {
        title: exercise.title,
        instructions: 'Écoute la conversation, prends quelques notes, puis réponds aux questions. Deux voix différentes jouent les personnages quand ton navigateur en propose plusieurs.',
        body: `${listenBlock('main', 'Écouter la conversation')}
          ${C.questionSet(exercise.questions)}
          <details class="transcript" hidden><summary>Afficher la transcription</summary>${exercise.script.map(([speaker, text]) => `<p class="en"><b>${esc(speaker)} :</b> ${esc(text)}</p>`).join('')}</details>
          <div class="actions"><button type="button" class="btn btn-sec" data-action="check-questions">Vérifier mes réponses</button></div>`
      };
    },
    announcement(exercise) { return RENDER.monologue(exercise, 'Écouter l’annonce', 'Écoute l’annonce, puis réponds aux questions.'); },
    talk(exercise) { return RENDER.monologue(exercise, 'Écouter le cours', 'Écoute l’extrait de cours, prends des notes sur le plan et les exemples, puis réponds aux questions.'); },
    monologue(exercise, label, instructions) {
      audios.main = [{ text: exercise.text }];
      current.questions = exercise.questions;
      return {
        title: exercise.title,
        instructions,
        body: `${listenBlock('main', label)}
          ${C.questionSet(exercise.questions)}
          <details class="transcript" hidden><summary>Afficher la transcription</summary><p class="en">${esc(exercise.text)}</p></details>
          <div class="actions"><button type="button" class="btn btn-sec" data-action="check-questions">Vérifier mes réponses</button></div>`
      };
    },
    build(exercise) {
      let order = C.shuffle(exercise.tiles.map((_, k) => k));
      if (order.every((k, index) => k === index)) order = order.reverse();
      current.exercise = exercise;
      current.placed = [];
      return {
        title: 'Construis la réponse',
        instructions: 'Remets les groupes de mots dans l’ordre pour répondre à la personne A. Clique sur un groupe placé pour le retirer.',
        body: `
          <div class="dialogue">
            <div class="bubble-row"><span class="avatar" aria-hidden="true">A</span><p class="bubble en">${esc(exercise.prompt)}</p></div>
            <div class="bubble-row"><span class="avatar alt" aria-hidden="true">B</span><div class="answer-line en" id="answerLine" aria-live="polite"></div></div>
          </div>
          <div class="tiles" role="group" aria-label="Groupes de mots disponibles">
            ${order.map((k) => `<button type="button" class="tile en" data-action="tile" data-k="${k}">${esc(exercise.tiles[k])}</button>`).join('')}
          </div>
          <div class="actions">
            <button type="button" class="btn" data-action="tile-reset">Recommencer</button>
            <button type="button" class="btn btn-sec" data-action="check-build">Vérifier ma phrase</button>
          </div>`
      };
    },
    email(exercise) {
      current.task = 'email';
      current.minWords = 100;
      current.seconds = 7 * 60;
      current.context = `Recipient: ${exercise.to}. Situation: ${exercise.context} Tasks: ${exercise.tasks.join('; ')}.`;
      return {
        title: `E-mail : ${exercise.to}`,
        instructions: 'Écris un e-mail qui traite les trois points demandés. Vise au moins 100 mots en 7 minutes. Le chronomètre démarre à ta première frappe.',
        body: `
          <div class="doc en"><p>${esc(exercise.context)}</p><p>In your email, do the following:</p><ul>${exercise.tasks.map((task) => `<li>${esc(task)}</li>`).join('')}</ul></div>
          ${editor('Ton e-mail', `Dear ${exercise.to},`)}`
      };
    },
    discussion(exercise) {
      current.task = 'discussion';
      current.minWords = 100;
      current.seconds = 10 * 60;
      current.context = `Professor's question: ${exercise.prompt} ${exercise.students.map(([name, text]) => `${name}: ${text}`).join(' ')}`;
      return {
        title: 'Discussion de cours',
        instructions: 'Le professeur pose une question et deux étudiants répondent. Ajoute ta contribution : donne ton avis, justifie-le et réagis à au moins un étudiant. Vise au moins 100 mots en 10 minutes.',
        body: `
          <div class="dialogue">
            <div class="bubble-row"><span class="avatar prof" aria-hidden="true">P</span><div><p class="speaker">Professeur</p><p class="bubble en">${esc(exercise.prompt)}</p></div></div>
            ${exercise.students.map(([name, text]) => `<div class="bubble-row"><span class="avatar" aria-hidden="true">${esc(name[0])}</span><div><p class="speaker">${esc(name)}</p><p class="bubble en">${esc(text)}</p></div></div>`).join('')}
          </div>
          ${editor('Ta contribution', 'I agree with ... because ...')}`
      };
    },
    repeat(sentence) {
      audios.main = [{ text: sentence }];
      current.target = sentence;
      return {
        title: current.ai ? 'Nouvelle phrase' : `Phrase ${current.index + 1}`,
        instructions: 'Écoute la phrase, puis enregistre-toi en la répétant le plus fidèlement possible. La phrase reste masquée, comme à l’examen.',
        body: `${listenBlock('main', 'Écouter la phrase')}
          <details class="transcript"><summary>Afficher la phrase</summary><p class="en">${esc(sentence)}</p></details>
          ${recorderBlock(15)}
          <div class="actions"><button type="button" class="btn btn-sec" data-action="analyze-speech" disabled>Transcrire et comparer</button></div>`
      };
    },
    interview(exercise) {
      current.exercise = exercise;
      current.step = 0;
      audios.main = [{ text: exercise.questions[0] }];
      return {
        title: exercise.topic,
        instructions: 'Écoute chaque question et réponds à l’oral pendant 45 secondes maximum. Structure ta réponse : avis, raison, exemple, conclusion.',
        body: `
          <p class="step-count" id="stepCount">Question 1 sur ${exercise.questions.length}</p>
          <p class="question-text en" id="questionText">${esc(exercise.questions[0])}</p>
          ${listenBlock('main', 'Écouter la question')}
          ${recorderBlock(45)}
          <div class="actions">
            <button type="button" class="btn btn-sec" data-action="analyze-speech" disabled>Analyser ma réponse</button>
            <button type="button" class="btn" data-action="next-question">Question suivante</button>
          </div>`
      };
    }
  };

  function editor(label, placeholder) {
    return `
      <label class="field-label" for="response">${esc(label)}</label>
      <textarea id="response" class="en" spellcheck="false" placeholder="${esc(placeholder)}"></textarea>
      <div class="editor-bar">
        <span id="wordCount">0 mot</span>
        <span id="clock" class="clock">${C.formatTime(current.seconds)}</span>
      </div>
      <div class="actions">
        <button type="button" class="btn btn-sec" data-action="analyze-text">Analyser avec l’IA</button>
        <span class="kbd-hint">ou Ctrl + Entrée</span>
      </div>`;
  }

  /* ---------- Pages ---------- */
  const PAGES = {
    dashboard() {
      const data = C.store.load();
      const stats = C.stats();
      const last = data.history[data.history.length - 1];
      const resume = C.prefs().lastTraining;
      const resumeSub = resume && C.subById(resume.sub);
      const untouched = C.SECTIONS.find((section) => !stats[section.id].count);
      const weakest = untouched || [...C.SECTIONS]
        .filter((section) => stats[section.id].estimate !== null)
        .sort((a, b) => stats[a.id].estimate - stats[b.id].estimate)[0];
      // Si le dernier exercice ouvert a été fait, on propose le suivant ; sinon on y revient.
      const doneLast = resume && last && last.sub === resume.sub && last.i === resume.i;
      const resumeHref = resume ? `#/training/${resume.section}/${resume.sub}/${resume.i + (doneLast ? 2 : 1)}` : '#/training/Reading/cloze/1';

      return `
        <section class="welcome">
          <div class="panel hero">
            ${last
              ? `<h2>Reprends là où tu t’es arrêté.</h2>
                 <p>Dernier exercice : ${esc(last.section)}, ${esc(C.subById(last.sub)?.label || '')} (${C.when(last.t)}).</p>
                 <div class="btn-row">
                   <a class="btn btn-primary" href="${resumeHref}">Continuer${resumeSub ? ` : ${esc(resumeSub.label)}` : ''}</a>
                   <a class="btn" href="#/mock">Passer une simulation</a>
                 </div>`
              : `<h2>Prépare le TOEFL 2026, une tâche à la fois.</h2>
                 <p>Choisis une section, fais un exercice court et lis la correction détaillée. Ton relevé de scores estimé se remplit au fil des séances.</p>
                 <div class="btn-row">
                   <a class="btn btn-primary" href="#/training/Reading/cloze/1">Faire mon premier exercice</a>
                   <a class="btn" href="#/courses">Voir les cours</a>
                 </div>`}
          </div>
          <div class="panel">
            <h3>Relevé estimé</h3>
            ${scoreSheet(stats)}
            <p class="note">Moyenne de tes cinq derniers scores dans chaque section.</p>
          </div>
        </section>

        <section class="section-links" aria-label="Commencer une section">
          ${C.SECTIONS.map((section) => `
            <a class="section-link" data-section="${section.id}" href="#/training/${section.id}">
              <strong>${section.id}</strong>
              <span>${esc(section.name)}</span>
              <small>${section.subs.reduce((n, sub) => n + C.bank(sub.id).length, 0)} exercices</small>
            </a>`).join('')}
        </section>

        <section class="grid grid-2">
          <div class="panel">
            <h3>À travailler ensuite</h3>
            ${weakest
              ? `<p>${stats[weakest.id].count
                  ? `${weakest.id} est ta section la plus faible pour l’instant (${stats[weakest.id].estimate}/30).`
                  : `Tu n’as encore fait aucun exercice de ${weakest.id}.`}</p>
                 <a class="btn" href="#/training/${weakest.id}">S’entraîner en ${weakest.id}</a>`
              : '<p>Fais quelques exercices pour recevoir une suggestion.</p>'}
          </div>
          <div class="panel">
            <h3>Activité récente</h3>
            ${historyList(data.history.slice(-5).reverse(), 'Aucun exercice pour l’instant.')}
          </div>
        </section>`;
    },

    courses() {
      return `
        <p class="lead">Chaque module résume une méthode en trois étapes, puis t’envoie sur l’exercice correspondant.</p>
        ${C.SECTIONS.map((section) => `
          <section class="course-group" data-section="${section.id}">
            <h2><span class="dot" aria-hidden="true"></span>${section.id} <span class="muted">${esc(section.name)}</span></h2>
            <div class="course-list">
              ${(window.CURRICULUM || []).filter((module) => module.section === section.id).map((module) => `
                <a class="course" href="#/course/${esc(module.id)}">
                  <strong>${esc(module.title)}</strong>
                  <span>${esc(module.desc)}</span>
                  <small>${module.minutes} min</small>
                </a>`).join('')}
            </div>
          </section>`).join('')}`;
    },

    course(id) {
      const module = (window.CURRICULUM || []).find((item) => item.id === id);
      if (!module) return `<div class="empty"><p>Ce cours n’existe pas.</p><a class="btn" href="#/courses">Voir tous les cours</a></div>`;
      return `
        <article class="panel course-detail" data-section="${module.section}">
          <a class="back" href="#/courses">‹ Tous les cours</a>
          <p class="kicker">${module.section}, ${module.minutes} min</p>
          <h2>${esc(module.title)}</h2>
          <p class="lead">${esc(module.desc)}</p>
          <ol class="steps">
            ${module.lessons.map(([title, text]) => `<li><h3>${esc(title)}</h3><p>${esc(text)}</p></li>`).join('')}
          </ol>
          <a class="btn btn-sec" href="#/training/${module.section}/${module.sub}/1">S’entraîner : ${esc(C.subById(module.sub)?.label || module.title)}</a>
        </article>`;
    },

    training(sectionId, subId, indexArg) {
      const last = C.prefs().lastTraining;
      const section = C.section(sectionId) || C.section(last?.section) || C.SECTIONS[0];
      const sub = section.subs.find((item) => item.id === subId)
        || (last?.section === section.id && section.subs.find((item) => item.id === last.sub))
        || section.subs[0];
      const bank = C.bank(sub.id);
      const n = bank.length;
      const aiMode = indexArg === 'ai';
      const generated = aiMode ? C.loadGenerated(sub.id) : null;
      let index = Number.parseInt(indexArg, 10);
      index = Number.isFinite(index) ? index - 1 : (last?.sub === sub.id && last.i >= 0 ? last.i : 0);
      index = ((index % n) + n) % n;
      if (!aiMode) C.setPref('lastTraining', { section: section.id, sub: sub.id, i: index });

      const href = (i) => `#/training/${section.id}/${sub.id}/${(((i % n) + n) % n) + 1}`;
      const generateButton = (label, primary = false) => `<button type="button" class="btn${primary ? ' btn-sec' : ''}" data-action="generate">${label}</button>`;
      current = aiMode
        ? { section: section.id, sub: sub.id, index: -1, ai: true, nextHref: null }
        : { section: section.id, sub: sub.id, index, nextHref: href(index + 1) };

      const nav = `
        <nav class="switch" aria-label="Section">
          ${C.SECTIONS.map((item) => `<a href="#/training/${item.id}" data-section="${item.id}" ${item.id === section.id ? 'aria-current="true"' : ''}><span class="dot" aria-hidden="true"></span>${item.id}</a>`).join('')}
        </nav>
        <nav class="subswitch" aria-label="Type d’exercice">
          ${section.subs.map((item) => `<a href="#/training/${section.id}/${item.id}${aiMode ? '/ai' : ''}" ${item.id === sub.id ? 'aria-current="true"' : ''}>${esc(item.label)}</a>`).join('')}
        </nav>`;

      // Mode IA sans exercice déjà généré : on propose d'en créer un.
      if (aiMode && !generated) {
        return `
          <div class="training" data-section="${section.id}">
            ${nav}
            <article class="sheet">
              <header class="sheet-head">
                <div><p class="kicker">${esc(sub.label)}</p><h2>Exercice généré par l’IA</h2></div>
                <div class="sheet-tools"><a class="btn" href="${href(0)}">Exercices de la banque</a></div>
              </header>
              <p class="instructions">L’IA crée un exercice inédit sur un sujet tiré au hasard. Chaque exercice est vérifié avant d’être affiché ; la création prend en général 10 à 40 secondes.</p>
              <div class="actions">${generateButton('Générer un exercice', true)}</div>
              <div id="genStatus" class="gen-status" aria-live="polite"></div>
              <div id="analysis" class="analysis" aria-live="polite"></div>
            </article>
          </div>`;
      }

      const exercise = RENDER[sub.id](aiMode ? generated.exercise : bank[index]);
      const tools = aiMode
        ? `<span class="ai-badge">Généré par l’IA</span>
           <a class="btn" href="${href(0)}">Banque</a>
           ${generateButton('Générer un autre')}`
        : `<div class="pager">
             <a href="${href(index - 1)}" aria-label="Exercice précédent">‹</a>
             <span>${index + 1} / ${n}</span>
             <a href="${href(index + 1)}" aria-label="Exercice suivant">›</a>
           </div>
           ${generateButton('Générer avec l’IA')}`;

      return `
        <div class="training" data-section="${section.id}">
          ${nav}
          <article class="sheet" aria-labelledby="exerciseTitle">
            <header class="sheet-head">
              <div>
                <p class="kicker">${esc(sub.label)}</p>
                <h2 id="exerciseTitle">${esc(exercise.title)}</h2>
              </div>
              <div class="sheet-tools">${tools}</div>
            </header>
            <div id="genStatus" class="gen-status" aria-live="polite"></div>
            <p class="instructions">${esc(exercise.instructions)}</p>
            ${exercise.body}
            <div id="analysis" class="analysis" aria-live="polite"></div>
          </article>
        </div>`;
    },

    mock() {
      const results = C.store.load().mocks || {};
      return `
        <p class="lead">Chaque simulation enchaîne les quatre sections dans l’ordre de l’examen, avec un chronomètre de 70 minutes. Les réponses objectives sont corrigées automatiquement ; l’écrit et l’oral sont analysés par l’IA si elle est disponible.</p>
        <ol class="mock-list">
          ${(window.MOCKS || []).map((mock) => {
            const result = results[mock.id];
            return `
              <li class="mock-row">
                <span class="mock-num" aria-hidden="true">${mock.id}</span>
                <div>
                  <strong>${esc(mock.title)}</strong>
                  <span class="muted">${esc(mock.themes.join(', '))}</span>
                </div>
                <div class="mock-side">
                  ${result ? `<span class="mock-score">${result.total}<small>/${result.max}</small></span>` : ''}
                  <a class="btn${result ? '' : ' btn-primary'}" href="mock.html?id=${mock.id}">${result ? 'Recommencer' : 'Commencer'}</a>
                </div>
              </li>`;
          }).join('')}
        </ol>`;
    },

    progress() {
      const data = C.store.load();
      const stats = C.stats();
      const mocks = Object.entries(data.mocks || {});
      return `
        <section class="grid grid-2">
          <div class="panel"><h2>Relevé estimé</h2>${scoreSheet(stats)}</div>
          <div class="panel">
            <h2>Par section</h2>
            <table class="table">
              <thead><tr><th scope="col">Section</th><th scope="col" class="num">Exercices</th><th scope="col" class="num">Réussite</th><th scope="col" class="num">Dernier</th></tr></thead>
              <tbody>
                ${C.SECTIONS.map((section) => {
                  const s = stats[section.id];
                  return `<tr data-section="${section.id}"><th scope="row"><span class="dot" aria-hidden="true"></span>${section.id}</th><td class="num">${s.count}</td><td class="num">${s.accuracy === null ? '—' : `${s.accuracy} %`}</td><td class="num">${s.last === null ? '—' : `${s.last}/30`}</td></tr>`;
                }).join('')}
              </tbody>
            </table>
            <p class="note">La réussite compte les questions à correction automatique (Reading, Listening, Build a Sentence).</p>
          </div>
        </section>
        ${mocks.length ? `
          <section class="panel">
            <h2>Simulations terminées</h2>
            <ul class="history">${mocks.sort((a, b) => b[1].t - a[1].t).map(([id, result]) => `
              <li><span>Simulation ${esc(id)}</span><span class="muted">${C.when(result.t)}</span><strong>${result.total}/${result.max}</strong></li>`).join('')}</ul>
          </section>` : ''}
        <section class="panel">
          <h2>Historique</h2>
          ${historyList(data.history.slice(-30).reverse(), 'Ton historique apparaîtra ici après ton premier exercice.')}
        </section>
        <p><button type="button" class="btn btn-danger" data-action="reset-progress">Effacer ma progression</button></p>`;
    },

    settings() {
      const prefs = C.prefs();
      const rate = Number(prefs.rate) || 0.95;
      return `
        <section class="grid grid-2">
          <div class="panel">
            <h2>Voix de lecture</h2>
            <p>Les audios sont lus par la synthèse vocale de ton navigateur. Choisis une voix anglaise et une vitesse.</p>
            <label class="field-label" for="voiceSelect">Voix</label>
            <select id="voiceSelect" data-pref="voice"><option value="">Automatique</option></select>
            <label class="field-label" for="rateInput">Vitesse : <output id="rateOut">${rate.toFixed(2).replace('.', ',')}×</output></label>
            <input type="range" id="rateInput" data-pref="rate" min="0.7" max="1.2" step="0.05" value="${rate}">
            <div class="actions"><button type="button" class="btn" data-action="test-voice">Écouter un exemple</button></div>
          </div>
          <div class="panel">
            <h2>Analyse IA</h2>
            <p>La création d’exercices, la transcription (Whisper) et la correction des textes passent par Cloudflare Workers AI. Ton texte et ton audio ne sont envoyés que lorsque tu demandes une analyse.</p>
            <div class="actions"><button type="button" class="btn btn-primary" data-action="test-ai">Tester la connexion</button></div>
            <div id="aiResult" class="analysis" aria-live="polite"></div>
          </div>
        </section>
        <section class="panel">
          <h2>Données</h2>
          <p>Ta progression est enregistrée uniquement dans ce navigateur (stockage local). Elle n’est envoyée nulle part.</p>
          <button type="button" class="btn btn-danger" data-action="reset-progress">Effacer ma progression</button>
        </section>`;
    }
  };

  const AFTER = {
    settings() {
      const fill = () => {
        const select = $('#voiceSelect');
        if (!select) return;
        const chosen = C.prefs().voice || '';
        select.innerHTML = '<option value="">Automatique</option>' + C.englishVoices()
          .map((voice) => `<option value="${esc(voice.voiceURI)}" ${voice.voiceURI === chosen ? 'selected' : ''}>${esc(voice.name)} (${esc(voice.lang)})</option>`).join('');
      };
      fill();
      if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = fill;
    }
  };

  function historyList(items, emptyText) {
    if (!items.length) return `<p class="empty">${esc(emptyText)}</p>`;
    return `<ul class="history">${items.map((item) => `
      <li data-section="${esc(item.section)}">
        <span><span class="dot" aria-hidden="true"></span>${esc(item.section)}, ${esc(C.subById(item.sub)?.label || item.sub)}${item.ai ? ' (IA)' : ''}</span>
        <span class="muted">${C.when(item.t)}</span>
        <strong>${typeof item.score === 'number' ? `${item.score}/30` : '—'}</strong>
      </li>`).join('')}</ul>`;
  }

  /* ---------- Actions ---------- */
  const analysis = () => $('#analysis');
  const record = (entry) => C.store.record({
    section: current.section, sub: current.sub, i: current.index, ...(current.ai ? { ai: true } : {}), ...entry
  });

  const ACTIONS = {
    async generate() {
      const ctx = current;
      const status = $('#genStatus');
      const buttons = $$('[data-action="generate"]');
      buttons.forEach((button) => { button.disabled = true; });
      C.stopSpeaking();
      C.cancelRecording();
      status.innerHTML = C.loading('L’IA prépare un nouvel exercice et le vérifie… (10 à 40 secondes)');
      status.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      try {
        const { exercise } = await C.api.generate(ctx.sub);
        C.saveGenerated(ctx.sub, exercise);
        try { sessionStorage.removeItem(`toeflCoach.draft.${ctx.sub}.ai`); } catch { /* ignoré */ }
        if (current !== ctx) return; // l'utilisateur a changé de page entre-temps
        const target = `#/training/${ctx.section}/${ctx.sub}/ai`;
        if (location.hash === target) render();
        else location.hash = target;
      } catch (error) {
        if (current !== ctx) return;
        status.innerHTML = C.message('bad', `<h3>Génération impossible</h3><p>${esc(error.message)}</p><p>Les exercices de la banque restent disponibles.</p>`);
        buttons.forEach((button) => { button.disabled = false; });
      }
    },

    play(button) {
      const lines = audios[button.dataset.audio];
      if (!lines) return;
      try {
        if (!C.togglePlay(button, lines)) return;
        current.plays = (current.plays || 0) + 1;
        const counter = $(`[data-plays="${button.dataset.audio}"]`);
        if (counter) counter.textContent = current.plays === 1 ? 'Écouté 1 fois' : `Écouté ${current.plays} fois`;
      } catch (error) {
        analysis().innerHTML = C.message('warn', `<p>${esc(error.message)}</p>`);
      }
    },

    'check-cloze'() {
      const sheet = $('.sheet');
      const empty = C.countEmptyCloze(sheet);
      if (empty && !current.confirmEmpty) {
        current.confirmEmpty = true;
        analysis().innerHTML = C.message('warn', `<p>Il reste ${empty} case${empty > 1 ? 's' : ''} vide${empty > 1 ? 's' : ''}. Clique de nouveau sur « Vérifier mes réponses » pour corriger quand même.</p>`);
        return;
      }
      const { correct, total, rows } = C.gradeCloze(sheet, current.exercise);
      const score = C.to30(correct, total);
      record({ score, correct, total });
      $('[data-action="check-cloze"]').disabled = true;
      analysis().innerHTML = `
        <div class="result ${score >= 20 ? 'good' : 'bad'}">
          <div class="result-head"><h3>${correct} mot${correct > 1 ? 's' : ''} correct${correct > 1 ? 's' : ''} sur ${total}</h3><p class="score-big">${score}<small>/30 estimé</small></p></div>
          <ul class="word-review">${rows.map(({ blank, given, ok }) => `
            <li class="${ok ? 'is-ok' : 'is-bad'}"><span class="en">${esc(blank.prefix)}<b>${esc(blank.missing)}</b></span>${ok ? '' : `<span class="given">${given ? `tu as écrit « ${esc(given)} »` : 'laissé vide'}</span>`}<small>${esc(blank.explanation)}</small></li>`).join('')}</ul>
          <p class="tip">Méthode : lis toute la phrase, identifie la catégorie du mot (nom, verbe, adjectif…), puis vérifie que le nombre de lettres correspond.</p>
        </div>
        <div class="next-bar">${nextLink()}</div>`;
    },

    'check-questions'() {
      const sheet = $('.sheet');
      const missing = C.countUnanswered(sheet, current.questions);
      if (missing) {
        analysis().innerHTML = C.message('warn', `<p>Réponds à ${missing > 1 ? `toutes les questions (il en manque ${missing})` : 'la question'} avant de vérifier.</p>`);
        return;
      }
      const { correct, total } = C.gradeQuestions(sheet, current.questions);
      const score = C.to30(correct, total);
      record({ score, correct, total });
      $('[data-action="check-questions"]').disabled = true;
      $('.transcript[hidden]')?.removeAttribute('hidden');
      const advice = current.section === 'Listening'
        ? 'Pendant l’écoute, note le but, les changements et la prochaine action. Méfie-toi des choix qui répètent un mot entendu sans répondre à la question.'
        : 'Reviens à la phrase précise qui justifie la réponse. Pour une inférence, choisis la conclusion nécessaire, pas seulement possible.';
      analysis().innerHTML = `
        <div class="result ${correct === total ? 'good' : correct ? 'info' : 'bad'}">
          <div class="result-head"><h3>${correct} bonne${correct > 1 ? 's' : ''} réponse${correct > 1 ? 's' : ''} sur ${total}</h3><p class="score-big">${score}<small>/30 estimé</small></p></div>
          <p>Les explications sont affichées sous chaque question.</p>
          <p class="tip">${esc(advice)}</p>
        </div>
        <div class="next-bar">${nextLink()}</div>`;
    },

    tile(button) {
      current.placed.push(Number(button.dataset.k));
      button.disabled = true;
      updateAnswerLine();
    },
    untile(button) {
      const k = Number(button.dataset.k);
      current.placed = current.placed.filter((item) => item !== k);
      const tile = $(`.tile[data-k="${k}"]`);
      if (tile) tile.disabled = false;
      updateAnswerLine();
    },
    'tile-reset'() {
      current.placed = [];
      $$('.tile').forEach((tile) => { tile.disabled = false; });
      updateAnswerLine();
      analysis().innerHTML = '';
    },
    'check-build'() {
      const { exercise, placed } = current;
      if (placed.length < exercise.tiles.length) {
        analysis().innerHTML = C.message('warn', `<p>Place tous les groupes de mots avant de vérifier (il en reste ${exercise.tiles.length - placed.length}).</p>`);
        return;
      }
      const given = builtSentence();
      const ok = C.norm(given) === C.norm(exercise.answer);
      const wellPlaced = placed.filter((k, index) => k === index).length;
      const score = ok ? 30 : Math.round((wellPlaced / exercise.tiles.length) * 20);
      record({ score, correct: ok ? 1 : 0, total: 1 });
      $$('.tile, [data-action="untile"], [data-action="tile-reset"], [data-action="check-build"]').forEach((el) => { el.disabled = true; });
      analysis().innerHTML = `
        <div class="result ${ok ? 'good' : 'bad'}">
          <div class="result-head"><h3>${ok ? 'Phrase correcte' : 'Phrase à corriger'}</h3><p class="score-big">${score}<small>/30 estimé</small></p></div>
          ${ok ? '' : `<p><b>Ta phrase :</b> <span class="en">${esc(given)}</span></p>`}
          <p><b>Réponse attendue :</b> <span class="en">${esc(exercise.answer)}</span></p>
          <h4>Structure</h4><p>${esc(exercise.analysis?.structure || 'Ordre des mots et cohérence grammaticale.')}</p>
          <h4>Point de grammaire</h4><p>${esc(exercise.analysis?.focus || 'Construis d’abord le noyau sujet + verbe, puis ajoute les compléments.')}</p>
        </div>
        <div class="next-bar">${nextLink()}</div>`;
    },

    async 'analyze-text'(button) {
      const textarea = $('#response');
      const text = textarea.value.trim();
      const count = C.wordCount(text);
      if (count < 30) {
        analysis().innerHTML = C.message('warn', `<p>Écris au moins 30 mots pour obtenir une analyse utile (tu en as ${count}).</p>`);
        textarea.focus();
        return;
      }
      button.disabled = true;
      analysis().innerHTML = C.loading('Analyse de ton texte en cours… (10 à 30 secondes)');
      try {
        const { result } = await C.api.analyze({ task: current.task, text, context: current.context });
        record({ score: result.score });
        analysis().innerHTML = `${C.renderAI(result, { title: `Analyse de ton texte (${count} mots)` })}<div class="next-bar">${nextLink()}</div>`;
      } catch (error) {
        analysis().innerHTML = C.message('bad', `<h3>Analyse impossible</h3><p>${esc(error.message)}</p><p>Ton texte est conservé : tu peux réessayer.</p>`);
      } finally {
        button.disabled = false;
      }
    },

    async record(button) {
      const box = button.closest('.rec');
      const analyzeButton = $('[data-action="analyze-speech"]');
      const ctx = current;
      await C.toggleRecording(box, {
        onStart() {
          ctx.recording = null;
          analyzeButton.disabled = true;
          analysis().innerHTML = '';
        },
        onStop(blob) {
          if (current !== ctx) return;
          ctx.recording = blob;
          analyzeButton.disabled = !blob;
          if (blob) {
            box.querySelector('.rec-label').textContent = 'Enregistré. Réécoute-toi ou lance l’analyse.';
            analyzeButton.focus();
          }
        },
        onError(error) {
          analysis().innerHTML = C.message('bad', `<p>${esc(error.message)}</p>`);
        }
      });
    },

    async 'analyze-speech'(button) {
      if (!current.recording) {
        analysis().innerHTML = C.message('warn', '<p>Enregistre d’abord ta réponse.</p>');
        return;
      }
      button.disabled = true;
      analysis().innerHTML = C.loading('Transcription de ton enregistrement…');
      try {
        const { text } = await C.api.transcribe(current.recording);
        if (!text) throw new Error('Aucune parole détectée. Parle plus près du micro et réessaie.');
        if (current.sub === 'repeat') {
          const result = C.compareRepeat(current.target, text);
          record({ score: result.score });
          analysis().innerHTML = `
            <div class="result ${result.score >= 20 ? 'good' : 'bad'}">
              <div class="result-head"><h3>${result.hits} mot${result.hits > 1 ? 's' : ''} reconnu${result.hits > 1 ? 's' : ''} sur ${result.total}</h3><p class="score-big">${result.score}<small>/30 estimé</small></p></div>
              <p><b>Phrase attendue</b> (mots manqués surlignés) :</p><p class="en">${result.marked}</p>
              <p><b>Ce que la transcription a entendu :</b></p><p class="en">${esc(text)}</p>
              <p class="tip">${result.score >= 25
                ? 'Très fidèle. Travaille maintenant le rythme et l’accentuation des mots importants.'
                : result.score >= 18
                  ? 'Plusieurs mots manquent. Réécoute par groupes de 3 à 5 mots et garde les noms et les verbes.'
                  : 'Commence par répéter un groupe de sens à la fois, puis enchaîne-les sans recommencer depuis le début.'}</p>
              <p class="note">Mesure de fidélité basée sur la transcription automatique, pas une évaluation de la prononciation.</p>
            </div>
            <div class="next-bar">${nextLink('Phrase suivante')}</div>`;
        } else {
          analysis().innerHTML = `${C.message('info', `<p><b>Transcription :</b> <span class="en">${esc(text)}</span></p>`)}${C.loading('Analyse de ta réponse…')}`;
          const question = current.exercise.questions[current.step];
          const { result } = await C.api.analyze({ task: 'interview', text, context: `Interview topic: ${current.exercise.topic}. Question: ${question}` });
          record({ score: result.score });
          analysis().innerHTML = `
            ${C.message('info', `<p><b>Transcription :</b> <span class="en">${esc(text)}</span></p>`)}
            ${C.renderAI(result, { title: 'Analyse de ta réponse' })}`;
        }
      } catch (error) {
        analysis().innerHTML = C.message('bad', `<h3>Analyse impossible</h3><p>${esc(error.message)}</p>`);
      } finally {
        button.disabled = false;
      }
    },

    'next-question'() {
      const { exercise } = current;
      if (current.step >= exercise.questions.length - 1) {
        if (current.ai) ACTIONS.generate();
        else location.hash = current.nextHref;
        return;
      }
      C.stopSpeaking();
      C.resetRecorder($('.rec'));
      current.step += 1;
      current.recording = null;
      current.plays = 0;
      const question = exercise.questions[current.step];
      audios.main = [{ text: question }];
      $('#questionText').textContent = question;
      $('#stepCount').textContent = `Question ${current.step + 1} sur ${exercise.questions.length}`;
      $('[data-plays="main"]').textContent = 'Tu peux réécouter autant de fois que nécessaire.';
      $('[data-action="analyze-speech"]').disabled = true;
      $$('.play').forEach((button) => C.setPlaying(button, false));
      if (current.step === exercise.questions.length - 1) $('[data-action="next-question"]').textContent = 'Interview suivante';
      analysis().innerHTML = '';
      ACTIONS.play($('.play[data-audio="main"]'));
    },

    async 'test-ai'(button) {
      const box = $('#aiResult');
      button.disabled = true;
      box.innerHTML = C.loading('Test de la connexion…');
      const state = await C.checkAI(true);
      updateAIPill(state);
      box.innerHTML = state.online
        ? C.message('good', '<p>Le serveur IA répond : la transcription et l’analyse sont disponibles.</p>')
        : C.message('bad', `<p>${esc(state.error)}</p>`);
      button.disabled = false;
    },

    'test-voice'() {
      try {
        C.speak('Welcome to your TOEFL practice session. Listen carefully and take notes.');
      } catch (error) {
        alert(error.message);
      }
    },

    'reset-progress'() {
      if (!confirm('Effacer toute ta progression et ton historique ? Cette action est définitive.')) return;
      C.store.reset();
      render();
    }
  };

  function builtSentence() {
    const { exercise, placed } = current;
    const ending = /[.?!]$/.test(exercise.answer) ? exercise.answer.slice(-1) : '.';
    const body = [exercise.starter, ...placed.map((k) => exercise.tiles[k])].filter(Boolean).join(' ');
    return `${body}${ending}`;
  }

  function updateAnswerLine() {
    const { exercise, placed } = current;
    const line = $('#answerLine');
    line.innerHTML = `${exercise.starter ? `<span class="starter">${esc(exercise.starter)}</span>` : ''}${placed
      .map((k) => `<button type="button" class="placed" data-action="untile" data-k="${k}" aria-label="Retirer « ${esc(exercise.tiles[k])} »">${esc(exercise.tiles[k])}</button>`)
      .join('')}${placed.length === exercise.tiles.length ? '<span class="starter">.</span>' : ''}`;
  }

  /* ---------- Écouteurs globaux ---------- */
  document.addEventListener('click', (event) => {
    const target = event.target.closest('[data-action]');
    if (!target || !view.contains(target) || target.disabled) return;
    const handler = ACTIONS[target.dataset.action];
    if (handler) {
      event.preventDefault();
      handler(target);
    }
  });

  view.addEventListener('input', (event) => {
    if (event.target.id === 'response') {
      const textarea = event.target;
      const count = C.wordCount(textarea.value);
      const counter = $('#wordCount');
      counter.textContent = `${count} mot${count > 1 ? 's' : ''}${count < current.minWords ? `, objectif ${current.minWords}` : ''}`;
      counter.classList.toggle('is-good', count >= current.minWords);
      try { sessionStorage.setItem(draftKey(), textarea.value); } catch { /* ignoré */ }
      if (!current.clockStarted) startClock();
    }
    if (event.target.id === 'rateInput') {
      const rate = Number(event.target.value);
      $('#rateOut').textContent = `${rate.toFixed(2).replace('.', ',')}×`;
      C.setPref('rate', rate);
    }
  });

  view.addEventListener('change', (event) => {
    if (event.target.id === 'voiceSelect') C.setPref('voice', event.target.value);
  });

  view.addEventListener('keydown', (event) => {
    if (event.target.id === 'response' && event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      $('[data-action="analyze-text"]')?.click();
    }
  });

  function draftKey() { return `toeflCoach.draft.${current.sub}.${current.ai ? 'ai' : current.index}`; }

  function startClock() {
    current.clockStarted = true;
    const clock = $('#clock');
    const end = Date.now() + current.seconds * 1000;
    const tick = setInterval(() => {
      const left = (end - Date.now()) / 1000;
      if (!clock.isConnected) { clearInterval(tick); return; }
      if (left <= 0) {
        clock.textContent = 'Temps écoulé';
        clock.classList.add('is-over');
        clearInterval(tick);
        return;
      }
      clock.textContent = C.formatTime(left);
      clock.classList.toggle('is-low', left <= 60);
    }, 500);
    timers.push(tick);
  }

  // Restaure un brouillon d'écriture après un rechargement.
  const restoreDraft = () => {
    const textarea = $('#response');
    if (!textarea || !current) return;
    try {
      const draft = sessionStorage.getItem(draftKey());
      if (draft) {
        textarea.value = draft;
        textarea.dispatchEvent(new Event('input', { bubbles: true }));
      }
    } catch { /* ignoré */ }
  };
  AFTER.training = restoreDraft;

  /* ---------- Statut IA ---------- */
  function updateAIPill(state) {
    const pill = $('#aiStatus');
    if (!pill) return;
    pill.dataset.state = state.online ? 'online' : 'offline';
    pill.textContent = state.online ? 'IA disponible' : 'IA indisponible';
    pill.title = state.online ? 'Transcription et analyse disponibles' : state.error;
  }

  window.addEventListener('hashchange', render);
  render();
  C.checkAI().then(updateAIPill);
})();
