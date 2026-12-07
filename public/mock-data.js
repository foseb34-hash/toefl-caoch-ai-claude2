/*
 * Composition des 10 simulations à partir de la banque d'exercices (data.js doit être chargé avant).
 * Chaque simulation prend une combinaison différente d'exercices.
 */
window.MOCKS = (() => {
  const D = window.APP_DATA;
  const at = (list, i) => i % list.length;
  return Array.from({ length: 10 }, (_, i) => {
    const picks = {
      cloze: at(D.readingCloze, i),
      daily: at(D.readingDaily, i + 1),
      academic: at(D.reading, i),
      short: [at(D.listening.short, i * 2), at(D.listening.short, i * 2 + 1)],
      conversation: at(D.listening.conversations, i),
      announcement: at(D.listening.announcements, i + 1),
      talk: at(D.listening.talks, i + (i >= 5 ? 1 : 0)),
      build: [at(D.writing.build, i), at(D.writing.build, i + 3)],
      email: at(D.writing.emails, i),
      discussion: at(D.writing.discussions, i + (i >= 4 ? 1 : 0)),
      repeat: [at(D.speaking.repeat, i * 2), at(D.speaking.repeat, i * 2 + 1)],
      interview: at(D.speaking.interviews, i),
      interviewQuestions: i % 2 === 0 ? [0, 1] : [2, 3]
    };
    return {
      id: i + 1,
      title: `Simulation ${i + 1}`,
      themes: [D.reading[picks.academic].title, D.listening.talks[picks.talk].title],
      picks
    };
  });
})();
