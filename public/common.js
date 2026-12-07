/*
 * Outils partagés entre l'application (web-app.js) et les simulations (mock.js).
 * Expose window.Coach. Aucune dépendance externe.
 */
'use strict';
(() => {
  const C = {};

  /* ---------- DOM & texte ---------- */
  C.$ = (selector, root = document) => root.querySelector(selector);
  C.$$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  C.esc = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[ch]);
  C.norm = (value) => String(value ?? '')
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  C.words = (value) => C.norm(value).split(' ').filter(Boolean);
  C.wordCount = (value) => String(value ?? '').trim().split(/\s+/).filter(Boolean).length;
  C.to30 = (correct, total) => (total ? Math.round((correct / total) * 30) : 0);
  C.shuffle = (array) => {
    const copy = [...array];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };
  C.formatTime = (seconds) => {
    const s = Math.max(0, Math.round(seconds));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };
  C.when = (timestamp) => {
    const date = new Date(timestamp);
    const today = new Date();
    const time = date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    if (date.toDateString() === today.toDateString()) return `aujourd’hui, ${time}`;
    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  };

  /* ---------- Sections et banques d'exercices ---------- */
  C.SECTIONS = [
    { id: 'Reading', name: 'Compréhension écrite', subs: [
      { id: 'cloze', label: 'Complete the Words' },
      { id: 'daily', label: 'Read in Daily Life' },
      { id: 'academic', label: 'Read an Academic Passage' }
    ] },
    { id: 'Listening', name: 'Compréhension orale', subs: [
      { id: 'short', label: 'Choose a Response' },
      { id: 'conversation', label: 'Conversation' },
      { id: 'announcement', label: 'Announcement' },
      { id: 'talk', label: 'Academic Talk' }
    ] },
    { id: 'Writing', name: 'Expression écrite', subs: [
      { id: 'build', label: 'Build a Sentence' },
      { id: 'email', label: 'Write an Email' },
      { id: 'discussion', label: 'Academic Discussion' }
    ] },
    { id: 'Speaking', name: 'Expression orale', subs: [
      { id: 'repeat', label: 'Listen and Repeat' },
      { id: 'interview', label: 'Take an Interview' }
    ] }
  ];
  C.section = (id) => C.SECTIONS.find((section) => section.id === id) || null;
  C.subById = (id) => {
    for (const section of C.SECTIONS) {
      const sub = section.subs.find((item) => item.id === id);
      if (sub) return { ...sub, section: section.id };
    }
    return null;
  };
  C.bank = (subId) => {
    const D = window.APP_DATA;
    if (!D) throw new Error('Les données (data.js) ne sont pas chargées.');
    const banks = {
      cloze: D.readingCloze,
      daily: D.readingDaily,
      academic: D.reading,
      short: D.listening.short,
      conversation: D.listening.conversations,
      announcement: D.listening.announcements,
      talk: D.listening.talks,
      build: D.writing.build,
      email: D.writing.emails,
      discussion: D.writing.discussions,
      repeat: D.speaking.repeat,
      interview: D.speaking.interviews
    };
    return banks[subId] || [];
  };
  C.totalExercises = () => C.SECTIONS.reduce(
    (sum, section) => sum + section.subs.reduce((n, sub) => n + C.bank(sub.id).length, 0), 0
  );

  /* ---------- Stockage local ---------- */
  const KEY = 'toeflCoach.v7';
  const empty = () => ({ history: [], prefs: {}, mocks: {} });
  C.store = {
    load() {
      try {
        const value = JSON.parse(localStorage.getItem(KEY) || 'null');
        if (value && Array.isArray(value.history)) return { ...empty(), ...value };
      } catch { /* stockage illisible : on repart de zéro */ }
      return empty();
    },
    save(value) {
      try { localStorage.setItem(KEY, JSON.stringify(value)); } catch { /* quota ou mode privé */ }
    },
    record(entry) {
      const data = C.store.load();
      data.history.push({ t: Date.now(), ...entry });
      if (data.history.length > 500) data.history = data.history.slice(-500);
      C.store.save(data);
    },
    saveMock(id, result) {
      const data = C.store.load();
      data.mocks[id] = { ...result, t: Date.now() };
      C.store.save(data);
    },
    reset() {
      const data = C.store.load();
      C.store.save({ ...empty(), prefs: data.prefs });
      ['coachV5', 'coachV63'].forEach((old) => localStorage.removeItem(old));
    }
  };
  C.prefs = () => C.store.load().prefs || {};
  C.setPref = (key, value) => {
    const data = C.store.load();
    data.prefs = { ...data.prefs, [key]: value };
    C.store.save(data);
  };

  C.stats = () => {
    const { history } = C.store.load();
    const result = {};
    for (const section of C.SECTIONS) {
      const items = history.filter((item) => item.section === section.id);
      const scored = items.filter((item) => typeof item.score === 'number');
      const recent = scored.slice(-5);
      const objective = items.filter((item) => item.total);
      const correct = objective.reduce((n, item) => n + (item.correct || 0), 0);
      const total = objective.reduce((n, item) => n + item.total, 0);
      result[section.id] = {
        count: items.length,
        estimate: recent.length ? Math.round(recent.reduce((n, item) => n + item.score, 0) / recent.length) : null,
        last: scored.length ? scored[scored.length - 1].score : null,
        accuracy: total ? Math.round((correct / total) * 100) : null
      };
    }
    return result;
  };

  /* ---------- Synthèse vocale ---------- */
  let speakToken = 0;
  C.englishVoices = () => ('speechSynthesis' in window
    ? speechSynthesis.getVoices().filter((voice) => /^en[-_]/i.test(voice.lang) || voice.lang === 'en')
    : []);
  const pickVoices = () => {
    const voices = C.englishVoices();
    const preferred = voices.find((voice) => voice.voiceURI === C.prefs().voice);
    const first = preferred || voices.find((voice) => /en[-_]US/i.test(voice.lang)) || voices[0] || null;
    const second = voices.find((voice) => voice !== first && voice.lang === first?.lang)
      || voices.find((voice) => voice !== first) || first;
    return [first, second];
  };
  C.stopSpeaking = () => {
    speakToken += 1;
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  };
  /**
   * Lit un texte ou une suite de répliques [{ text, speaker }].
   * Les phrases sont découpées pour contourner la coupure des longues lectures dans Chrome.
   */
  C.speak = (lines, { onEnd } = {}) => {
    if (!('speechSynthesis' in window)) {
      throw new Error('La synthèse vocale n’est pas disponible dans ce navigateur. Essaie Chrome, Edge ou Safari.');
    }
    C.stopSpeaking();
    const token = speakToken;
    const list = (Array.isArray(lines) ? lines : [{ text: lines }]);
    const speakers = [...new Set(list.map((line) => line.speaker).filter(Boolean))];
    const voices = pickVoices();
    const rate = Number(C.prefs().rate) || 0.95;
    const queue = [];
    list.forEach((line) => {
      const voice = voices[Math.max(0, speakers.indexOf(line.speaker)) % 2] || null;
      String(line.text).split(/(?<=[.!?])\s+/).filter(Boolean).forEach((sentence) => {
        queue.push({ sentence, voice });
      });
    });
    let index = 0;
    const next = () => {
      if (token !== speakToken) return;
      if (index >= queue.length) { onEnd?.(); return; }
      const { sentence, voice } = queue[index];
      index += 1;
      const utterance = new SpeechSynthesisUtterance(sentence);
      utterance.lang = voice?.lang || 'en-US';
      if (voice) utterance.voice = voice;
      utterance.rate = rate;
      utterance.onend = next;
      utterance.onerror = next;
      speechSynthesis.speak(utterance);
    };
    next();
  };
  if ('speechSynthesis' in window) speechSynthesis.getVoices();

  /* ---------- Enregistrement audio ---------- */
  C.Recorder = class {
    constructor() { this.media = null; this.stream = null; this.chunks = []; this.startedAt = 0; }
    get recording() { return this.media?.state === 'recording'; }
    async start() {
      if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
        throw new Error('Le micro exige une connexion HTTPS ou localhost.');
      }
      if (typeof MediaRecorder === 'undefined') {
        throw new Error('Ce navigateur ne permet pas l’enregistrement audio.');
      }
      try {
        this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (error) {
        if (error?.name === 'NotAllowedError') throw new Error('Accès au micro refusé. Autorise le micro dans la barre d’adresse puis réessaie.');
        if (error?.name === 'NotFoundError') throw new Error('Aucun micro détecté sur cet appareil.');
        throw new Error(`Micro indisponible : ${error?.message || error}`);
      }
      const type = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg']
        .find((candidate) => MediaRecorder.isTypeSupported?.(candidate));
      this.chunks = [];
      this.media = new MediaRecorder(this.stream, type ? { mimeType: type } : undefined);
      this.media.ondataavailable = (event) => { if (event.data.size) this.chunks.push(event.data); };
      this.media.start();
      this.startedAt = Date.now();
    }
    stop() {
      return new Promise((resolve) => {
        if (!this.media || this.media.state !== 'recording') { resolve(null); return; }
        this.media.onstop = () => {
          this.stream?.getTracks().forEach((track) => track.stop());
          resolve(new Blob(this.chunks, { type: this.media.mimeType || 'audio/webm' }));
        };
        this.media.stop();
      });
    }
    cancel() {
      if (this.media?.state === 'recording') this.media.stop();
      this.stream?.getTracks().forEach((track) => track.stop());
    }
  };

  /* ---------- Composants audio (lecteur et enregistreur) ---------- */
  C.listenBlock = (id, label, hint = 'Tu peux réécouter autant de fois que nécessaire.') => `
    <div class="listen">
      <button type="button" class="play" data-action="play" data-audio="${C.esc(id)}" aria-pressed="false" aria-label="${C.esc(label)}">
        <svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>
        <svg class="i-stop" viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="1.5"/></svg>
      </button>
      <div class="listen-text">
        <strong>${C.esc(label)}</strong>
        <span class="muted" data-plays="${C.esc(id)}">${C.esc(hint)}</span>
      </div>
      <span class="eq" aria-hidden="true"><i></i><i></i><i></i></span>
    </div>`;

  C.recorderBlock = (id, maxSeconds) => `
    <div class="rec" data-rec="${C.esc(id)}" data-max="${maxSeconds}">
      <button type="button" class="rec-btn" data-action="record" aria-pressed="false" aria-label="Démarrer l’enregistrement">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
      </button>
      <div class="rec-info">
        <strong class="rec-label">Prêt à enregistrer</strong>
        <span class="rec-time">0:00 / ${C.formatTime(maxSeconds)}</span>
      </div>
      <audio controls hidden></audio>
    </div>`;

  C.setPlaying = (button, playing) => {
    if (!button) return;
    button.setAttribute('aria-pressed', String(playing));
    button.closest('.listen')?.classList.toggle('is-playing', playing);
  };

  /** Lecture / arrêt d'un audio. `lines` : texte ou répliques à lire. */
  C.togglePlay = (button, lines) => {
    if (button.getAttribute('aria-pressed') === 'true') {
      C.stopSpeaking();
      C.setPlaying(button, false);
      return false;
    }
    C.$$('.play[aria-pressed="true"]').forEach((other) => C.setPlaying(other, false));
    C.setPlaying(button, true);
    try {
      C.speak(lines, { onEnd: () => C.setPlaying(button, false) });
    } catch (error) {
      C.setPlaying(button, false);
      throw error;
    }
    return true;
  };

  let activeRecording = null;
  /** Démarre ou arrête l'enregistrement d'un bloc `.rec`. Un seul enregistrement actif à la fois. */
  C.toggleRecording = async (box, { onStart, onStop, onError } = {}) => {
    if (activeRecording?.box === box) { await activeRecording.stop(); return; }
    if (activeRecording) await activeRecording.stop();
    const max = Number(box.dataset.max) || 45;
    const button = box.querySelector('[data-action="record"]');
    const label = box.querySelector('.rec-label');
    const time = box.querySelector('.rec-time');
    const player = box.querySelector('audio');
    C.stopSpeaking();
    C.$$('.play[aria-pressed="true"]').forEach((other) => C.setPlaying(other, false));
    const recorder = new C.Recorder();
    try {
      await recorder.start();
    } catch (error) {
      onError?.(error);
      return;
    }
    onStart?.();
    button.setAttribute('aria-pressed', 'true');
    button.setAttribute('aria-label', 'Arrêter l’enregistrement');
    label.textContent = 'Enregistrement… clique pour arrêter';
    player.hidden = true;
    box.classList.add('is-recording');
    const started = Date.now();
    const state = { box, recorder, stopped: false };
    state.stop = async () => {
      if (state.stopped) return;
      state.stopped = true;
      clearInterval(state.tick);
      if (activeRecording === state) activeRecording = null;
      const blob = await recorder.stop();
      button.setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-label', 'Recommencer l’enregistrement');
      box.classList.remove('is-recording');
      if (!blob?.size) {
        label.textContent = 'Aucun son enregistré. Réessaie.';
        onStop?.(null);
        return;
      }
      label.textContent = 'Enregistré. Clique sur le micro pour recommencer.';
      player.src = URL.createObjectURL(blob);
      player.hidden = false;
      onStop?.(blob);
    };
    state.tick = setInterval(() => {
      const elapsed = (Date.now() - started) / 1000;
      time.textContent = `${C.formatTime(elapsed)} / ${C.formatTime(max)}`;
      if (elapsed >= max) state.stop();
    }, 250);
    activeRecording = state;
  };
  C.cancelRecording = () => {
    if (!activeRecording) return;
    clearInterval(activeRecording.tick);
    activeRecording.stopped = true;
    activeRecording.recorder.cancel();
    activeRecording.box.classList.remove('is-recording');
    activeRecording = null;
  };
  C.resetRecorder = (box) => {
    if (activeRecording?.box === box) C.cancelRecording();
    const max = Number(box.dataset.max) || 45;
    box.querySelector('[data-action="record"]').setAttribute('aria-pressed', 'false');
    box.querySelector('.rec-label').textContent = 'Prêt à enregistrer';
    box.querySelector('.rec-time').textContent = `0:00 / ${C.formatTime(max)}`;
    const player = box.querySelector('audio');
    player.hidden = true;
    player.removeAttribute('src');
  };

  /** Convertit un enregistrement en WAV 16 kHz mono : format accepté de façon fiable par Whisper. */
  C.toWav = async (blob) => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const context = new AudioCtx();
    try {
      const decoded = await context.decodeAudioData(await blob.arrayBuffer());
      const rate = 16000;
      const offline = new OfflineAudioContext(1, Math.max(1, Math.ceil(decoded.duration * rate)), rate);
      const source = offline.createBufferSource();
      source.buffer = decoded;
      source.connect(offline.destination);
      source.start();
      const samples = (await offline.startRendering()).getChannelData(0);
      const buffer = new ArrayBuffer(44 + samples.length * 2);
      const view = new DataView(buffer);
      const text = (offset, value) => [...value].forEach((ch, i) => view.setUint8(offset + i, ch.charCodeAt(0)));
      text(0, 'RIFF'); view.setUint32(4, 36 + samples.length * 2, true); text(8, 'WAVE');
      text(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
      view.setUint32(24, rate, true); view.setUint32(28, rate * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true);
      text(36, 'data'); view.setUint32(40, samples.length * 2, true);
      samples.forEach((sample, i) => {
        const s = Math.max(-1, Math.min(1, sample));
        view.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      });
      return new Blob([buffer], { type: 'audio/wav' });
    } finally {
      context.close?.();
    }
  };

  /* ---------- API du Worker ---------- */
  C.api = {
    async call(path, { timeout = 45000, ...options } = {}) {
      if (location.protocol === 'file:') {
        throw new Error('Les fonctions IA ont besoin du serveur. Lance « npm run dev » ou ouvre le site déployé, pas le fichier HTML directement.');
      }
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeout);
      try {
        const response = await fetch(path, { ...options, signal: controller.signal });
        let body = null;
        try { body = await response.json(); } catch { /* réponse non JSON */ }
        if (!response.ok || !body || body.ok === false) {
          if (response.status === 404 && !body) throw new Error('API introuvable : le Worker Cloudflare ne tourne pas sur cette adresse.');
          throw new Error(body?.error || `Le serveur a répondu avec le code ${response.status}.`);
        }
        return body;
      } catch (error) {
        if (error?.name === 'AbortError') throw new Error('Le serveur met trop de temps à répondre. Réessaie dans un instant.');
        if (error instanceof TypeError) throw new Error('Serveur injoignable. Vérifie ta connexion internet.');
        throw error;
      } finally {
        clearTimeout(timer);
      }
    },
    status() { return C.api.call('/api/status', { timeout: 8000 }); },
    async transcribe(blob) {
      let audio = blob;
      try { audio = await C.toWav(blob); } catch { /* on envoie l'original */ }
      if (audio.size > 8 * 1024 * 1024) throw new Error('Enregistrement trop long : fais une réponse plus courte.');
      return C.api.call('/api/transcribe', {
        method: 'POST',
        headers: { 'content-type': audio.type || 'application/octet-stream' },
        body: audio,
        timeout: 60000
      });
    },
    analyze(payload) {
      return C.api.call('/api/analyze', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
        timeout: 60000
      });
    },
    generate(type) {
      return C.api.call('/api/generate', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ type }),
        timeout: 120000
      });
    }
  };

  /* ---------- Exercices générés par l'IA (le dernier de chaque type est gardé) ---------- */
  const GEN_KEY = 'toeflCoach.generated';
  C.loadGenerated = (subId) => {
    try { return JSON.parse(localStorage.getItem(GEN_KEY) || '{}')[subId] || null; } catch { return null; }
  };
  C.saveGenerated = (subId, exercise) => {
    try {
      const all = JSON.parse(localStorage.getItem(GEN_KEY) || '{}');
      all[subId] = { exercise, t: Date.now() };
      localStorage.setItem(GEN_KEY, JSON.stringify(all));
    } catch { /* stockage indisponible */ }
  };
  let aiPromise = null;
  C.checkAI = (force = false) => {
    if (!aiPromise || force) {
      aiPromise = C.api.status()
        .then((status) => (status.online
          ? { online: true, status }
          : { online: false, error: 'Le Worker répond, mais le binding Workers AI n’est pas configuré.' }))
        .catch((error) => ({ online: false, error: error.message }));
    }
    return aiPromise;
  };

  /* ---------- Questions à choix multiple ---------- */
  C.questionSet = (questions, key = 'q', { numbered = questions.length > 1 } = {}) => questions.map((question, qi) => `
    <fieldset class="q" data-q="${qi}">
      <legend>${numbered ? `<span class="q-num">${qi + 1}</span>` : ''}<span>${C.esc(question[0])}</span></legend>
      <div class="choices">
        ${question[1].map((choice, ci) => `
          <label class="choice">
            <input type="radio" name="${C.esc(key)}-${qi}" value="${ci}">
            <span class="choice-letter" aria-hidden="true">${'ABCDE'[ci]}</span>
            <span class="choice-text">${C.esc(choice)}</span>
          </label>`).join('')}
      </div>
      <div class="q-feedback" hidden></div>
    </fieldset>`).join('');

  C.countUnanswered = (root, questions, key = 'q') => questions
    .filter((_, qi) => !root.querySelector(`input[name="${key}-${qi}"]:checked`)).length;

  /** Corrige un groupe de questions, colore les choix et affiche l'explication sous chaque question. */
  C.gradeQuestions = (root, questions, key = 'q', { feedback = true } = {}) => {
    let correct = 0;
    const review = [];
    questions.forEach((question, qi) => {
      const selected = root.querySelector(`input[name="${key}-${qi}"]:checked`);
      const picked = selected ? Number(selected.value) : null;
      const ok = picked === question[2];
      if (ok) correct += 1;
      root.querySelectorAll(`input[name="${key}-${qi}"]`).forEach((input) => {
        input.disabled = true;
        const label = input.closest('.choice');
        if (Number(input.value) === question[2]) label.classList.add('is-correct');
        else if (input.checked) label.classList.add('is-wrong');
      });
      review.push({ question, picked, ok });
      const box = root.querySelector(`.q[data-q="${qi}"] .q-feedback`);
      if (feedback && box) {
        const details = question[3] || {};
        const explanation = details.explanation || `La bonne réponse est « ${question[1][question[2]]} ».`;
        box.innerHTML = `<p><strong>${ok ? 'Correct.' : picked === null ? 'Sans réponse.' : 'Incorrect.'}</strong> ${C.esc(explanation)}</p>${details.skill ? `<p class="skill">Compétence : ${C.esc(details.skill)}</p>` : ''}`;
        box.className = `q-feedback ${ok ? 'is-ok' : 'is-bad'}`;
        box.hidden = false;
      }
    });
    return { correct, total: questions.length, review };
  };

  /* ---------- Mots à compléter (cases lettre par lettre) ---------- */
  C.cloze = (exercise, key = 'c') => {
    let html = C.esc(exercise.text);
    exercise.blanks.forEach((blank, bi) => {
      const boxes = [...blank.missing].map((_, li) => `<input class="letter" data-blank="${bi}" maxlength="1" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Mot ${bi + 1}, lettre ${li + 1} sur ${blank.missing.length}">`).join('');
      html = html.replace(`{{${bi}}}`, `<span class="word" data-word="${bi}"><span>${C.esc(blank.prefix)}</span><span class="letters">${boxes}</span></span>`);
    });
    return `<div class="cloze en" data-cloze="${C.esc(key)}">${html}</div>`;
  };
  C.countEmptyCloze = (root) => C.$$('.letter', root).filter((input) => !input.value).length;
  C.gradeCloze = (root, exercise) => {
    let correct = 0;
    const rows = exercise.blanks.map((blank, bi) => {
      const word = root.querySelector(`.word[data-word="${bi}"]`);
      const inputs = C.$$('.letter', word);
      const given = inputs.map((input) => input.value).join('').toLowerCase();
      const ok = given === blank.missing.toLowerCase();
      if (ok) correct += 1;
      inputs.forEach((input) => { input.disabled = true; });
      word.classList.add(ok ? 'is-correct' : 'is-wrong');
      if (!ok) word.setAttribute('title', `${blank.prefix}${blank.missing}`);
      return { blank, given, ok };
    });
    return { correct, total: exercise.blanks.length, rows };
  };
  // Navigation au clavier entre les cases.
  const letterSiblings = (input) => C.$$('.letter:not(:disabled)', input.closest('.cloze') || document);
  document.addEventListener('input', (event) => {
    const input = event.target;
    if (!input.classList?.contains('letter')) return;
    input.value = input.value.replace(/[^a-z]/gi, '').slice(-1).toLowerCase();
    if (input.value) {
      const all = letterSiblings(input);
      all[all.indexOf(input) + 1]?.focus();
    }
  });
  document.addEventListener('keydown', (event) => {
    const input = event.target;
    if (!input.classList?.contains('letter')) return;
    const all = letterSiblings(input);
    const index = all.indexOf(input);
    if (event.key === 'Backspace' && !input.value && index > 0) {
      event.preventDefault();
      all[index - 1].value = '';
      all[index - 1].focus();
    } else if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault(); all[index - 1].focus();
    } else if (event.key === 'ArrowRight' && index < all.length - 1) {
      event.preventDefault(); all[index + 1].focus();
    }
  });
  document.addEventListener('focusin', (event) => {
    if (event.target.classList?.contains('letter')) event.target.select();
  });

  /* ---------- Comparaison d'une répétition orale ---------- */
  /** Aligne les mots prononcés sur la phrase cible (plus longue sous-suite commune). */
  C.compareRepeat = (target, spoken) => {
    const t = C.words(target);
    const s = C.words(spoken);
    const table = Array.from({ length: t.length + 1 }, () => new Array(s.length + 1).fill(0));
    for (let i = t.length - 1; i >= 0; i -= 1) {
      for (let j = s.length - 1; j >= 0; j -= 1) {
        table[i][j] = t[i] === s[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
      }
    }
    const matched = new Array(t.length).fill(false);
    let i = 0; let j = 0;
    while (i < t.length && j < s.length) {
      if (t[i] === s[j]) { matched[i] = true; i += 1; j += 1; }
      else if (table[i + 1][j] >= table[i][j + 1]) i += 1;
      else j += 1;
    }
    const hits = matched.filter(Boolean).length;
    const extra = Math.max(0, s.length - hits);
    const ratio = t.length ? Math.max(0, (hits - extra * 0.25) / t.length) : 0;
    const displayWords = String(target).split(/\s+/);
    const marked = displayWords.length === t.length
      ? displayWords.map((word, index) => (matched[index] ? C.esc(word) : `<mark>${C.esc(word)}</mark>`)).join(' ')
      : C.esc(target);
    return { score: Math.round(Math.min(1, ratio) * 30), hits, total: t.length, marked };
  };

  /* ---------- Rendu d'une analyse IA ---------- */
  C.renderAI = (result, { title = 'Analyse' } = {}) => {
    const list = (items) => (items?.length ? `<ul>${items.map((item) => `<li>${C.esc(item)}</li>`).join('')}</ul>` : '<p class="muted">Rien de particulier.</p>');
    const corrections = (result.corrections || []).filter((item) => item.original || item.better);
    return `
      <div class="result info">
        <div class="result-head">
          <h3>${C.esc(title)}</h3>
          <p class="score-big">${result.score}<small>/30 estimé</small></p>
        </div>
        ${result.summary ? `<p>${C.esc(result.summary)}</p>` : ''}
        <h4>Points forts</h4>${list(result.strengths)}
        <h4>À travailler en priorité</h4>${list(result.improvements)}
        ${corrections.length ? `<h4>Corrections</h4><ul class="corrections">${corrections.map((item) => `
          <li><span class="en del">${C.esc(item.original)}</span><span class="arrow" aria-hidden="true">›</span><span class="en ins">${C.esc(item.better)}</span>${item.why ? `<small>${C.esc(item.why)}</small>` : ''}</li>`).join('')}</ul>` : ''}
        ${result.rewrite ? `<h4>Version améliorée</h4><blockquote class="en">${C.esc(result.rewrite)}</blockquote>` : ''}
        <p class="note">Estimation produite par une IA, pas un score officiel ETS.</p>
      </div>`;
  };

  C.loading = (label) => `<div class="result loading"><span class="spinner" aria-hidden="true"></span>${C.esc(label)}</div>`;
  C.message = (kind, html) => `<div class="result ${kind}">${html}</div>`;

  window.Coach = C;
})();
