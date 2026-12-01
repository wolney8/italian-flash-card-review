/* A shared tug of war for a round's answers and today's overall topic results. */
(function (root) {
  'use strict';
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[char]);
  const count = value => Number.isFinite(Number(value)) ? Math.max(0, Math.floor(Number(value))) : 0;
  function balance(summary) {
    const total = count(summary?.total);
    const correct = Math.min(total, count(summary?.correct));
    const wrong = Math.min(total - correct, count(summary?.wrong));
    const assessed = correct + wrong;
    const green = assessed ? correct / assessed * 100 : 50;
    return {total, correct, wrong, assessed, unattempted:total - assessed, green, red:100 - green};
  }
  function render(summary, {unit = 'questions', label = 'Today · overall', id = '', selfAssessed = false, scope = 'topic'} = {}) {
    const {total, correct, wrong, assessed, green, red} = balance(summary);
    const round = scope === 'round';
    const correctLabel = selfAssessed ? 'recalled' : 'correct';
    const assessedLabel = selfAssessed ? 'rated' : 'checked';
    const greenShare = Math.round(green), redShare = 100 - greenShare;
    const accessible = label + ': ' + (assessed ? correct + ' ' + correctLabel + ' (' + greenShare + '%), ' + wrong + ' to retry (' + redShare + '%).' : 'No answers yet. The tug of war starts evenly balanced.') +
      ' ' + assessed + ' of ' + total + ' ' + unit + ' ' + assessedLabel + (round ? ' in this round.' : ' in the full topic today.');
    const result = !assessed ? 'No answers yet. Start with an even balance.' :
      correct === wrong ? 'Even balance' : correct > wrong ? (selfAssessed ? 'Recall is ahead' : 'Correct answers are ahead') : 'More answers to practise';
    return '<div class="practice-topic-progress" data-progress-scope="' + (round ? 'round' : 'topic') + '" data-assessed="' + assessed + '" data-total="' + total + '"' + (id ? ' id="' + escape(id) + '"' : '') + '>' +
      '<p class="practice-progress-caption"><strong>' + escape(label) + '</strong><span>' + assessed + ' / ' + total + ' ' + escape(unit) + ' ' + assessedLabel + '</span></p>' +
      '<div class="practice-progress-track" role="img" aria-label="' + escape(accessible) + '" style="--correct-width:' + green.toFixed(4) + '%;--wrong-width:' + red.toFixed(4) + '%">' +
      '<span class="practice-progress-correct" aria-hidden="true"></span><span class="practice-progress-wrong" aria-hidden="true"></span><span class="practice-progress-centre" aria-hidden="true"></span><span class="practice-progress-knot" aria-hidden="true"></span></div>' +
      '<div class="practice-progress-counts"><span><i class="practice-score-dot correct" aria-hidden="true"></i><b>' + correct + '</b> ' + correctLabel + '<small class="practice-score-share"' + (!assessed ? ' aria-hidden="true"' : '') + '>' + (assessed ? greenShare + '%' : '') + '</small></span><span><i class="practice-score-dot wrong" aria-hidden="true"></i><b>' + wrong + '</b> to retry<small class="practice-score-share"' + (!assessed ? ' aria-hidden="true"' : '') + '>' + (assessed ? redShare + '%' : '') + '</small></span></div>' +
      '<p class="practice-progress-balance">' + result + '</p></div>';
  }
  root.ItalianPracticeProgressView = Object.freeze({render, balance});
  if (typeof module === 'object' && module.exports) module.exports = {render, balance};
})(typeof window === 'undefined' ? globalThis : window);
