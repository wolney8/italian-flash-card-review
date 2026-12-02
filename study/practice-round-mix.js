/* Mix task demands without changing question identities, answers or eligibility.
   These levels describe the amount of support/application, not learner ability. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.ItalianPracticeRoundMix = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';
  const levels = ['easy', 'standard', 'challenge'];
  const plans = {
    standard: ['easy', 'easy', 'standard', 'challenge', 'easy', 'standard', 'challenge', 'standard'],
    gentle: ['easy', 'easy', 'standard', 'easy', 'easy', 'standard', 'easy', 'challenge'],
    challenge: ['standard', 'easy', 'challenge', 'challenge', 'standard', 'challenge', 'challenge', 'challenge']
  };
  function levelFor(item) {
    if (levels.includes(item.practiceLevel)) return item.practiceLevel;
    const id = String(item.sourceId || item.id || '').replace(/^daily:/, '');
    if (item.type === 'reading') return 'easy';
    if (/^spelling-letter-/.test(id)) return 'easy';
    if (/^spelling-code-/.test(id)) return 'challenge';
    if (/^articles-.*-one-to-some$/.test(id)) return 'challenge';
    if (/^articles-.*-the-one$/.test(id)) return 'easy';
    if (/^articles-amount-/.test(id) || /^articles-.*-(?:some|the-many)$/.test(id)) return 'standard';
    if (/^prepositions-from-one-/.test(id)) return 'easy';
    if (/^prepositions-/.test(id)) return 'challenge';
    if (/^sounds-read-/.test(id)) return 'easy';
    if (/^sounds-spell-/.test(id)) return 'challenge';
    // Identifying an ordinary object is simpler than distinguishing the role of
    // a phrase or comparing transitive/intransitive uses, even with choices.
    if (/^objects-(?:compare-work|transitive|pizza-omitted|doctor|phone|teacher-role|teacher-place)$/.test(id)) return 'challenge';
    if (item.choices?.length || item.type === 'choice' || item.skill === 'match') return 'easy';
    if (item.skill === 'phrase' || /-sentence$/.test(id) || item.difficulty === 'challenge') return 'challenge';
    if (item.skill === 'ending') return 'standard';
    // Whole-form recall for plural people or a reflexive verb combines more
    // decisions than recognising a supplied form. Basic singular recall stays
    // in the middle band rather than labelling every typed answer difficult.
    if (/^verb-.*-(?:noi|voi|loro)-whole$/.test(id) || /^verb-chiamarsi-.*-whole$/.test(id)) return 'challenge';
    if (/^questions-(?:origin|spelling|understand|repeat-verb)$/.test(id)) return 'challenge';
    if (item.difficulty === 'gentle') return 'easy';
    return 'standard';
  }
  function targetLevel(difficulty = 'standard', index = 0) {
    const plan = plans[difficulty] || plans.standard;
    return plan[Math.max(0, index) % plan.length];
  }
  function selectRound(orderedPool, count = 8, options = {}) {
    const unique = new Map();
    for (const question of orderedPool || []) if (question?.id && !unique.has(question.id)) unique.set(question.id, question);
    let remaining = [...unique.values()];
    const selected = [], words = new Set();
    const wordFor = item => item.practiceWord || item.verbName || item.word || item.id;
    for (let index = 0; index < count && remaining.length; index++) {
      // Keep the existing vocabulary rotation: use different words before
      // repeating one with a different task, unless a word filter leaves one.
      const freshWords = remaining.filter(item => !words.has(wordFor(item)));
      const possible = freshWords.length ? freshWords : remaining;
      const desired = targetLevel(options.difficulty, index);
      const choice = possible.find(item => levelFor(item) === desired)
        || possible.find(item => levelFor(item) === 'standard') || possible[0];
      selected.push(choice);
      words.add(wordFor(choice));
      remaining = remaining.filter(item => item.id !== choice.id);
    }
    return selected;
  }
  return Object.freeze({levelFor, targetLevel, selectRound});
});
