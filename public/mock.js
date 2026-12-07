/*
 * Simulation complète : Reading, Listening, Writing, Speaking puis résultats.
 * Toutes les sections sont rendues une seule fois et masquées/affichées : les réponses
 * sont donc conservées quand on revient en arrière.
 */
'use strict';
(() => {
  const C = window.Coach;
  const { $, $$, esc } = C;
  const D = window.APP_DATA;

  const id = Number(new URLSearchParams(location.search).get('id')) || 1;
  const mock = window.MOCKS.find((item) => item.id === id) || window.MOCKS[0];
  const p = mock.picks;
  const exam = $('#exam');
  const STAGES = ['Reading', 'Listening', 'Writing', 'Speaking'];
  const DURATION = 70 * 60;

  let stage = -1; // -1 : présentation, 0 à 3 : sections, 4 : résultats
  let finished = false;
  let timerId = null;
  const recordings = {};

  /* ---------- Contenu de la simulation ---------- */
  const reading = { cloze: D.readingCloze[p.cloze], daily: D.readingDaily[p.daily], academic: D.reading[p.academic] };
  const short = p.short.map((index) => D.listening.short[index]);
  const listening = {
    conversation: D.listening.conversations[p.conversation],
    announcement: D.listening.announcements[p.announcement],
    talk: D.listening.talks[p.talk]
  };
  const builds = p.build.map((index) => ({ exercise: D.writing.build[index], placed: [] }));
  const email = D.writing.emails[p.email];
  const discussion = D.writing.discussions[p.discussion];
  const repeats = p.repeat.map((index) => D.speaking.repeat[index]);
  const interview = D.speaking.interviews[p.interview];
  const interviewQuestions = p.interviewQuestions.map((index) => interview.questions[index]);

  const GROUPS = {
    Reading: {
      rd: reading.daily.questions,
      ra: reading.academic.questions
    },
    Listening: {
      ls0: [['Choose the best response.', short[0][1], short[0][2], short[0][3]]],
      ls1: [['Choose the best response.', short[1][1], short[1][2], short[1][3]]],
      lc: listening.conversation.questions,
      la: listening.announcement.questions,
      lt: listening.talk.questions
    }
  };

  const AUDIO = {
    ls0: [{ text: short[0][0] }],
    ls1: [{ text: short[1][0] }],
    lc: listening.conversation.script.map(([speaker, text]) => ({ speaker, text })),
    la: [{ text: listening.announcement.text }],
    lt: [{ text: listening.talk.text }],
    sr0: [{ text: repeats[0] }],
    sr1: [{ text: repeats[1] }],
    si0: [{ text: interviewQuestions[0] }],
    si1: [{ text: interviewQuestions[1] }]
  };

  /* ---------- Gabarits ---------- */
  const part = (title, instructions, body) => `
    <section class="part">
      <h3 class="part-title">${esc(title)}</h3>
      <p class="instructions">${esc(instructions)}</p>
      ${body}
    </section>`;

  const stageNav = (index) => `
    <div class="stage-nav">
      ${index > 0 ? `<button type="button" class="btn" data-action="go" data-stage="${index - 1}">Section précédente</button>` : '<span></span>'}
      ${index < 3
        ? `<button type="button" class="btn btn-sec" data-action="go" data-stage="${index + 1}">Continuer : ${STAGES[index + 1]}</button>`
        : '<button type="button" class="btn btn-primary" data-action="finish">Terminer et voir mes résultats</button>'}
    </div>`;

  const stageShell = (index, body) => `
    <section class="stage" data-stage="${index}" data-section="${STAGES[index]}" hidden>
      <article class="sheet">
        <header class="sheet-head"><div><p class="kicker">Section ${index + 1} sur 4</p><h2>${STAGES[index]}</h2></div></header>
        ${body}
        ${stageNav(index)}
      </article>
    </section>`;

  const buildPart = (b, index) => `
    <div class="build" data-build="${index}">
      <div class="dialogue">
        <div class="bubble-row"><span class="avatar" aria-hidden="true">A</span><p class="bubble en">${esc(b.exercise.prompt)}</p></div>
        <div class="bubble-row"><span class="avatar alt" aria-hidden="true">B</span><div class="answer-line en" data-line="${index}">${b.exercise.starter ? `<span class="starter">${esc(b.exercise.starter)}</span>` : ''}</div></div>
      </div>
      <div class="tiles" role="group" aria-label="Groupes de mots">
        ${shuffledOrder(b.exercise.tiles.length).map((k) => `<button type="button" class="tile en" data-action="tile" data-b="${index}" data-k="${k}">${esc(b.exercise.tiles[k])}</button>`).join('')}
      </div>
    </div>`;

  function shuffledOrder(length) {
    let order = C.shuffle([...Array(length).keys()]);
    if (order.every((k, i) => k === i)) order = order.reverse();
    return order;
  }

  const textEditor = (key, min, placeholder) => `
    <textarea class="en" data-text="${key}" spellcheck="false" placeholder="${esc(placeholder)}" aria-label="Ta réponse"></textarea>
    <div class="editor-bar"><span data-count="${key}">0 mot, objectif ${min}</span></div>`;

  function renderStages() {
    const readingHTML = stageShell(0, `
      ${part('Complete the Words', 'Complète les lettres manquantes de chaque mot.', C.cloze(reading.cloze, 'mc'))}
      ${part('Read in Daily Life', 'Lis le document, puis réponds aux questions.', `
        <div class="split">
          <div class="passage-col"><div class="doc"><p class="doc-type">${esc(reading.daily.type)}</p><h4 class="en doc-title">${esc(reading.daily.heading)}</h4><p class="en">${esc(reading.daily.text)}</p></div></div>
          <div>${C.questionSet(GROUPS.Reading.rd, 'rd')}</div>
        </div>`)}
      ${part('Read an Academic Passage', 'Lis le passage, puis réponds aux questions.', `
        <div class="split">
          <div class="passage-col"><h4 class="en doc-title">${esc(reading.academic.title)}</h4><div class="passage en">${esc(reading.academic.text)}</div></div>
          <div>${C.questionSet(GROUPS.Reading.ra, 'ra')}</div>
        </div>`)}`);

    const listeningHTML = stageShell(1, `
      ${part('Choose a Response', 'Écoute chaque phrase, puis choisis la réponse la plus naturelle.', `
        ${C.listenBlock('ls0', 'Phrase 1')}${C.questionSet(GROUPS.Listening.ls0, 'ls0', { numbered: false })}
        ${C.listenBlock('ls1', 'Phrase 2')}${C.questionSet(GROUPS.Listening.ls1, 'ls1', { numbered: false })}`)}
      ${part('Conversation', 'Écoute la conversation, puis réponds aux questions.', `${C.listenBlock('lc', listening.conversation.title)}${C.questionSet(GROUPS.Listening.lc, 'lc')}`)}
      ${part('Announcement', 'Écoute l’annonce, puis réponds aux questions.', `${C.listenBlock('la', listening.announcement.title)}${C.questionSet(GROUPS.Listening.la, 'la')}`)}
      ${part('Academic Talk', 'Écoute le cours, puis réponds aux questions.', `${C.listenBlock('lt', listening.talk.title)}${C.questionSet(GROUPS.Listening.lt, 'lt')}`)}`);

    const writingHTML = stageShell(2, `
      ${part('Build a Sentence', 'Remets les groupes de mots dans l’ordre. Clique sur un groupe placé pour le retirer.', builds.map(buildPart).join(''))}
      ${part('Write an Email', 'Traite les trois points demandés. Vise au moins 100 mots.', `
        <div class="doc en"><p><b>To:</b> ${esc(email.to)}</p><p>${esc(email.context)}</p><p>In your email, do the following:</p><ul>${email.tasks.map((task) => `<li>${esc(task)}</li>`).join('')}</ul></div>
        ${textEditor('email', 100, `Dear ${email.to},`)}`)}
      ${part('Academic Discussion', 'Donne ton avis, justifie-le et réagis à au moins un étudiant. Vise au moins 100 mots.', `
        <div class="dialogue">
          <div class="bubble-row"><span class="avatar prof" aria-hidden="true">P</span><div><p class="speaker">Professeur</p><p class="bubble en">${esc(discussion.prompt)}</p></div></div>
          ${discussion.students.map(([name, text]) => `<div class="bubble-row"><span class="avatar" aria-hidden="true">${esc(name[0])}</span><div><p class="speaker">${esc(name)}</p><p class="bubble en">${esc(text)}</p></div></div>`).join('')}
        </div>
        ${textEditor('discussion', 100, 'I agree with ... because ...')}`)}`);

    const speakingHTML = stageShell(3, `
      ${part('Listen and Repeat', 'Écoute chaque phrase, puis enregistre-toi en la répétant.', repeats.map((_, i) => `
        <div class="speak-item">
          ${C.listenBlock(`sr${i}`, `Phrase ${i + 1}`)}
          ${C.recorderBlock(`sr${i}`, 15)}
        </div>`).join(''))}
      ${part(`Take an Interview : ${interview.topic}`, 'Écoute chaque question et réponds en 45 secondes maximum.', interviewQuestions.map((question, i) => `
        <div class="speak-item">
          <p class="question-text en">${esc(question)}</p>
          ${C.listenBlock(`si${i}`, `Question ${i + 1}`)}
          ${C.recorderBlock(`si${i}`, 45)}
        </div>`).join(''))}`);

    exam.innerHTML = `
      ${introHTML()}
      ${readingHTML}${listeningHTML}${writingHTML}${speakingHTML}
      <section class="stage" data-stage="4" hidden><div id="results"></div></section>`;
  }

  function introHTML() {
    return `
      <section class="stage" data-stage="-1">
        <article class="sheet intro">
          <p class="kicker">${esc(mock.title)}</p>
          <h2>Avant de commencer</h2>
          <p class="lead">Prévois 70 minutes au calme, avec un casque ou des écouteurs et un micro. Les réponses ne sont corrigées qu’à la fin, et tu peux revenir à une section précédente à tout moment.</p>
          <table class="table">
            <thead><tr><th scope="col">Section</th><th scope="col">Contenu</th></tr></thead>
            <tbody>
              <tr data-section="Reading"><th scope="row"><span class="dot" aria-hidden="true"></span>Reading</th><td>Mots à compléter, document de la vie courante, passage « ${esc(reading.academic.title)} »</td></tr>
              <tr data-section="Listening"><th scope="row"><span class="dot" aria-hidden="true"></span>Listening</th><td>Deux réponses courtes, une conversation, une annonce, le cours « ${esc(listening.talk.title)} »</td></tr>
              <tr data-section="Writing"><th scope="row"><span class="dot" aria-hidden="true"></span>Writing</th><td>Deux phrases à construire, un e-mail, une discussion académique</td></tr>
              <tr data-section="Speaking"><th scope="row"><span class="dot" aria-hidden="true"></span>Speaking</th><td>Deux répétitions, deux questions d’interview</td></tr>
            </tbody>
          </table>
          <p class="note">L’écrit et l’oral sont évalués par l’IA à la fin. Sans connexion à l’IA, seules les sections Reading et Listening reçoivent un score.</p>
          <div class="actions"><button type="button" class="btn btn-primary" data-action="start">Commencer la simulation</button></div>
        </article>
      </section>`;
  }

  /* ---------- Navigation ---------- */
  function renderStepper() {
    const labels = [...STAGES, 'Résultats'];
    $('#stepper').innerHTML = labels.map((label, index) => {
      const state = index === stage ? 'current' : (index < stage || finished) ? 'done' : 'upcoming';
      const clickable = finished || (stage >= 0 && index < 4 && index !== stage);
      const inner = `<span class="step-num" aria-hidden="true">${index + 1}</span><span class="step-label">${label}</span>`;
      return `<li class="step is-${state}" ${index < 4 ? `data-section="${STAGES[index]}"` : ''}>${clickable && (index < 4 || finished)
        ? `<button type="button" data-action="go" data-stage="${index}" ${index === stage ? 'aria-current="step"' : ''}>${inner}</button>`
        : `<span ${index === stage ? 'aria-current="step"' : ''}>${inner}</span>`}</li>`;
    }).join('');
  }

  function show(index) {
    C.stopSpeaking();
    C.cancelRecording();
    stage = index;
    $$('.stage', exam).forEach((section) => { section.hidden = Number(section.dataset.stage) !== index; });
    document.body.dataset.section = STAGES[index] || '';
    renderStepper();
    window.scrollTo(0, 0);
    exam.focus({ preventScroll: true });
  }

  function startTimer() {
    const end = Date.now() + DURATION * 1000;
    const timer = $('#timer');
    const tick = () => {
      const left = Math.round((end - Date.now()) / 1000);
      if (left <= 0) {
        timer.textContent = 'Temps écoulé';
        timer.classList.add('is-over');
        clearInterval(timerId);
        return;
      }
      timer.textContent = C.formatTime(left);
      timer.classList.toggle('is-low', left <= 5 * 60);
    };
    tick();
    timerId = setInterval(tick, 1000);
  }

  /* ---------- Actions ---------- */
  const ACTIONS = {
    start() {
      startTimer();
      show(0);
    },
    go(button) {
      show(Number(button.dataset.stage));
    },
    play(button) {
      try {
        C.togglePlay(button, AUDIO[button.dataset.audio]);
      } catch (error) {
        alert(error.message);
      }
    },
    tile(button) {
      const b = builds[Number(button.dataset.b)];
      b.placed.push(Number(button.dataset.k));
      button.disabled = true;
      updateBuild(Number(button.dataset.b));
    },
    untile(button) {
      const index = Number(button.dataset.b);
      const k = Number(button.dataset.k);
      builds[index].placed = builds[index].placed.filter((item) => item !== k);
      const tile = $(`.tile[data-b="${index}"][data-k="${k}"]`);
      if (tile) tile.disabled = false;
      updateBuild(index);
    },
    async record(button) {
      const box = button.closest('.rec');
      await C.toggleRecording(box, {
        onStop(blob) { recordings[box.dataset.rec] = blob; },
        onError(error) { alert(error.message); }
      });
    },
    finish() {
      const missing = countMissing();
      if (missing && !confirm(`Il reste ${missing} réponse${missing > 1 ? 's' : ''} vide${missing > 1 ? 's' : ''}. Terminer quand même ?`)) return;
      finishExam();
    }
  };

  function updateBuild(index) {
    const { exercise, placed } = builds[index];
    $(`[data-line="${index}"]`).innerHTML = `${exercise.starter ? `<span class="starter">${esc(exercise.starter)}</span>` : ''}${placed
      .map((k) => `<button type="button" class="placed" data-action="untile" data-b="${index}" data-k="${k}" aria-label="Retirer « ${esc(exercise.tiles[k])} »">${esc(exercise.tiles[k])}</button>`).join('')}`;
  }

  function countMissing() {
    let missing = $$('.word', exam).filter((word) => $$('.letter', word).some((input) => !input.value)).length;
    for (const [sectionId, groups] of Object.entries(GROUPS)) {
      const root = $(`.stage[data-section="${sectionId}"]`);
      for (const [key, questions] of Object.entries(groups)) missing += C.countUnanswered(root, questions, key);
    }
    missing += builds.filter((b) => b.placed.length < b.exercise.tiles.length).length;
    missing += $$('[data-text]').filter((area) => !area.value.trim()).length;
    missing += $$('.rec').filter((box) => !recordings[box.dataset.rec]).length;
    return missing;
  }

  /* ---------- Correction ---------- */
  async function finishExam() {
    finished = true;
    clearInterval(timerId);
    C.stopSpeaking();
    C.cancelRecording();
    $$('textarea, .tile, .placed, .rec-btn', exam).forEach((el) => { el.disabled = true; });
    $$('.stage-nav', exam).forEach((nav) => nav.remove());

    // Reading et Listening : correction automatique, explications visibles en revoyant la section.
    const readingRoot = $('.stage[data-section="Reading"]');
    const cloze = C.gradeCloze(readingRoot, reading.cloze);
    let rCorrect = cloze.correct;
    let rTotal = cloze.total;
    for (const [key, questions] of Object.entries(GROUPS.Reading)) {
      const result = C.gradeQuestions(readingRoot, questions, key);
      rCorrect += result.correct; rTotal += result.total;
    }
    const listeningRoot = $('.stage[data-section="Listening"]');
    let lCorrect = 0;
    let lTotal = 0;
    for (const [key, questions] of Object.entries(GROUPS.Listening)) {
      const result = C.gradeQuestions(listeningRoot, questions, key);
      lCorrect += result.correct; lTotal += result.total;
    }
    const buildCorrect = builds.filter((b) => C.norm([b.exercise.starter, ...b.placed.map((k) => b.exercise.tiles[k])].join(' ')) === C.norm(b.exercise.answer)).length;
    builds.forEach((b, index) => {
      $(`[data-build="${index}"]`).insertAdjacentHTML('beforeend', `<p class="build-answer"><b>Réponse attendue :</b> <span class="en">${esc(b.exercise.answer)}</span></p>`);
    });

    const good = (n, total) => `${n} bonne${n > 1 ? 's' : ''} réponse${n > 1 ? 's' : ''} sur ${total}`;
    const scores = {
      Reading: { score: C.to30(rCorrect, rTotal), detail: good(rCorrect, rTotal) },
      Listening: { score: C.to30(lCorrect, lTotal), detail: good(lCorrect, lTotal) },
      Writing: { score: null, detail: 'Analyse en cours…', pending: true },
      Speaking: { score: null, detail: 'Analyse en cours…', pending: true }
    };
    show(4);
    renderResults(scores);
    window.removeEventListener('beforeunload', guard);

    const ai = await C.checkAI();
    if (!ai.online) {
      scores.Writing = { score: null, detail: `Non évalué : ${ai.error}` };
      scores.Speaking = { score: null, detail: 'Non évalué : l’IA est indisponible.' };
      renderResults(scores, { buildCorrect });
      saveResult(scores);
      return;
    }

    const [writing, speaking] = await Promise.all([
      scoreWriting(buildCorrect).catch((error) => ({ score: null, detail: `Non évalué : ${error.message}` })),
      scoreSpeaking().catch((error) => ({ score: null, detail: `Non évalué : ${error.message}` }))
    ]);
    scores.Writing = writing;
    scores.Speaking = speaking;
    renderResults(scores, { buildCorrect });
    saveResult(scores);
  }

  async function scoreText(task, text, context) {
    if (C.wordCount(text) < 20) return { score: 0, note: 'réponse vide ou trop courte' };
    const { result } = await C.api.analyze({ task, text, context });
    return { score: result.score, result };
  }

  async function scoreWriting(buildCorrect) {
    const emailText = $('[data-text="email"]').value.trim();
    const discussionText = $('[data-text="discussion"]').value.trim();
    const [emailResult, discussionResult] = await Promise.all([
      scoreText('email', emailText, `Recipient: ${email.to}. Situation: ${email.context} Tasks: ${email.tasks.join('; ')}.`),
      scoreText('discussion', discussionText, `Professor's question: ${discussion.prompt} ${discussion.students.map(([name, text]) => `${name}: ${text}`).join(' ')}`)
    ]);
    const build30 = C.to30(buildCorrect, builds.length);
    const score = Math.round(build30 * 0.2 + emailResult.score * 0.4 + discussionResult.score * 0.4);
    return {
      score,
      detail: `Phrases ${buildCorrect}/${builds.length}, e-mail ${emailResult.score}/30, discussion ${discussionResult.score}/30`,
      feedback: [
        emailResult.result && { title: 'E-mail', result: emailResult.result },
        discussionResult.result && { title: 'Discussion académique', result: discussionResult.result }
      ].filter(Boolean)
    };
  }

  async function scoreSpeaking() {
    const items = [];
    for (let i = 0; i < repeats.length; i += 1) {
      const blob = recordings[`sr${i}`];
      if (!blob) { items.push({ label: `Répétition ${i + 1}`, score: 0, note: 'pas d’enregistrement' }); continue; }
      const { text } = await C.api.transcribe(blob);
      const result = C.compareRepeat(repeats[i], text || '');
      items.push({ label: `Répétition ${i + 1}`, score: result.score, transcript: text, marked: result.marked });
    }
    for (let i = 0; i < interviewQuestions.length; i += 1) {
      const blob = recordings[`si${i}`];
      if (!blob) { items.push({ label: `Interview ${i + 1}`, score: 0, note: 'pas d’enregistrement' }); continue; }
      const { text } = await C.api.transcribe(blob);
      const scored = await scoreText('interview', text || '', `Interview topic: ${interview.topic}. Question: ${interviewQuestions[i]}`);
      items.push({ label: `Interview ${i + 1}`, score: scored.score, transcript: text, result: scored.result });
    }
    const score = Math.round(items.reduce((sum, item) => sum + item.score, 0) / items.length);
    return { score, detail: items.map((item) => `${item.label} ${item.score}/30`).join(', '), items };
  }

  function saveResult(scores) {
    const evaluated = STAGES.filter((section) => typeof scores[section].score === 'number');
    const total = evaluated.reduce((sum, section) => sum + scores[section].score, 0);
    C.store.saveMock(mock.id, { total, max: evaluated.length * 30, sections: Object.fromEntries(evaluated.map((section) => [section, scores[section].score])) });
  }

  function renderResults(scores) {
    const evaluated = STAGES.filter((section) => typeof scores[section].score === 'number');
    const total = evaluated.reduce((sum, section) => sum + scores[section].score, 0);
    const pending = STAGES.some((section) => scores[section].pending);
    const writing = scores.Writing;
    const speaking = scores.Speaking;
    $('#results').innerHTML = `
      <article class="sheet results">
        <p class="kicker">${esc(mock.title)}</p>
        <h2>Tes résultats</h2>
        <div class="results-total">
          <strong>${total}<small>/${evaluated.length * 30}</small></strong>
          <span>${pending ? 'Écrit et oral en cours d’analyse…' : evaluated.length === 4 ? 'Score total estimé' : 'Score partiel : certaines sections n’ont pas pu être évaluées'}</span>
        </div>
        <div class="scoresheet">
          ${STAGES.map((section) => {
            const item = scores[section];
            return `
              <div class="ss-row" data-section="${section}">
                <span class="ss-name"><span class="dot" aria-hidden="true"></span>${section}</span>
                <span class="ss-detail">${item.pending ? '<span class="spinner" aria-hidden="true"></span>' : ''}${esc(item.detail)}</span>
                <span class="ss-val">${typeof item.score === 'number' ? `${item.score}<small>/30</small>` : '<span class="muted">—</span>'}</span>
              </div>`;
          }).join('')}
        </div>
        <p class="note">Estimation d’entraînement, pas un score officiel ETS. Clique sur une section dans la barre du haut pour revoir tes réponses corrigées.</p>
        ${writing.feedback?.length ? `<h3>Écrit</h3>${writing.feedback.map((item) => C.renderAI(item.result, { title: item.title })).join('')}` : ''}
        ${speaking.items?.length ? `<h3>Oral</h3>${speaking.items.map((item) => `
          <div class="speak-review">
            <h4>${esc(item.label)} : ${item.score}/30</h4>
            ${item.note ? `<p class="muted">${esc(item.note)}</p>` : ''}
            ${item.marked ? `<p><b>Phrase attendue</b> (mots manqués surlignés) :</p><p class="en">${item.marked}</p>` : ''}
            ${item.transcript ? `<p><b>Transcription :</b> <span class="en">${esc(item.transcript)}</span></p>` : ''}
            ${item.result ? C.renderAI(item.result, { title: 'Analyse' }) : ''}
          </div>`).join('')}` : ''}
        <div class="actions">
          <a class="btn btn-primary" href="index.html#/progress">Voir ma progression</a>
          <a class="btn" href="index.html#/mock">Autres simulations</a>
        </div>
      </article>`;
  }

  /* ---------- Écouteurs ---------- */
  exam.addEventListener('input', (event) => {
    const area = event.target.closest('[data-text]');
    if (!area) return;
    const count = C.wordCount(area.value);
    const counter = $(`[data-count="${area.dataset.text}"]`);
    counter.textContent = `${count} mot${count > 1 ? 's' : ''}${count < 100 ? ', objectif 100' : ''}`;
    counter.classList.toggle('is-good', count >= 100);
  });

  document.addEventListener('click', (event) => {
    const target = event.target.closest('[data-action]');
    if (!target || target.disabled) return;
    const handler = ACTIONS[target.dataset.action];
    if (handler) {
      event.preventDefault();
      handler(target);
    }
  });

  function guard(event) {
    if (stage >= 0 && !finished) {
      event.preventDefault();
      event.returnValue = '';
    }
  }
  window.addEventListener('beforeunload', guard);

  $('#mockTitle').textContent = mock.title;
  document.title = `${mock.title} – TOEFL Coach`;
  renderStages();
  renderStepper();
})();
