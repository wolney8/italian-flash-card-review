/* One presentation for unique, assessed items in today's practice. */
(function (root) {
  'use strict';
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[char]);
  function render(summary, {unit = 'questions', label = 'Today', id = '', selfAssessed = false} = {}) {
    const total = Math.max(0, Number(summary?.total) || 0);
    const correct = Math.min(total, Math.max(0, Number(summary?.correct) || 0));
    const wrong = Math.min(total - correct, Math.max(0, Number(summary?.wrong) || 0));
    const unattempted = total - correct - wrong;
    const green = total ? correct / total * 100 : 0;
    const red = total ? wrong / total * 100 : 0;
    const correctLabel = selfAssessed ? 'recalled' : 'correct';
    const unattemptedLabel = selfAssessed ? 'not rated' : 'not tried';
    const accessible = label + ': ' + correct + ' ' + correctLabel + ', ' + wrong + ' to retry, ' + unattempted + ' ' + unattemptedLabel + '. ' + total + ' ' + unit + ' in the full topic.';
    return '<div class="practice-topic-progress"' + (id ? ' id="' + escape(id) + '"' : '') + '>' +
      '<p class="practice-progress-caption"><strong>' + escape(label) + '</strong><span>' + (correct + wrong) + ' / ' + total + ' ' + escape(unit) + ' ' + (selfAssessed ? 'rated' : 'tried') + '</span></p>' +
      '<div class="practice-progress-track" role="img" aria-label="' + escape(accessible) + '" style="--correct-width:' + green.toFixed(4) + '%;--wrong-width:' + red.toFixed(4) + '%">' +
      '<span class="practice-progress-correct" aria-hidden="true"></span><span class="practice-progress-wrong" aria-hidden="true"></span></div>' +
      '<div class="practice-progress-counts"><span><b>' + correct + '</b> ' + correctLabel + '</span><span><b>' + wrong + '</b> to retry</span><span><b>' + unattempted + '</b> ' + unattemptedLabel + '</span></div></div>';
  }
  root.ItalianPracticeProgressView = Object.freeze({render});
  if (typeof module === 'object' && module.exports) module.exports = {render};
})(typeof window === 'undefined' ? globalThis : window);
