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
    const green = assessed ? correct / assessed * 100 : 0;
    return {total, correct, wrong, assessed, unattempted:total - assessed, green, red:assessed ? 100 - green : 0};
  }
  function render(summary, {unit = 'questions', label = 'Today · overall', id = '', selfAssessed = false, scope = 'topic'} = {}) {
    const {total, correct, wrong, assessed, green, red} = balance(summary);
    const round = scope === 'round';
    const lang = root.ItalianUI?.language || 'en', sourceLabel=label;
    const it=lang==='it';
    const translatedLabels={'Today · overall':'Oggi · Totale','This round':'Questo Turno','This retry round':'Questo Turno Di Ripasso'};
    label=it?(translatedLabels[label] || root.ItalianUI?.translate(label,'it') || label):label;
    const unitText=it?({questions:'domande',matches:'abbinamenti',photographs:'fotografie',cards:'carte'}[unit] || unit):unit;
    const correctLabel = it ? (selfAssessed?'ricordate':unit==='matches'?'corretti':'corrette') : selfAssessed ? 'recalled' : 'correct';
    const assessedLabel = it ? (selfAssessed?'valutate':unit==='matches'?'verificati':'verificate') : selfAssessed ? 'rated' : 'checked';
    const retryLabel=it?'da riprovare':'to retry';
    const greenShare = Math.round(green), redShare = assessed ? 100 - greenShare : 0;
    const accessible = label + ': ' + (assessed ? correct + ' ' + correctLabel + ' (' + greenShare + '%), ' + wrong + ' '+retryLabel+' (' + redShare + '%).' : (it?'Nessuna risposta. La barra è vuota.':'No answers yet. The bar is empty.')) +
      ' ' + assessed + (it?' su ':' of ') + total + ' ' + unitText + ' ' + assessedLabel + (it?(round?' in questo turno.':' nell’intero argomento oggi.'):(round?' in this round.':' in the full topic today.'));
    const result = !assessed ? 'No answers yet.' :
      correct === wrong ? 'Even balance' : correct > wrong ? (selfAssessed ? 'Recall is ahead' : 'Correct answers are ahead') : 'More answers to practise';
    const resultText=it?({'No answers yet.':'Nessuna risposta.','Even balance':'In equilibrio','Recall is ahead':'Prevalgono le risposte ricordate','Correct answers are ahead':'Prevalgono le risposte corrette','More answers to practise':'Più risposte da ripassare'}[result] || result):result;
    return '<div data-ui-managed-locale lang="'+lang+'" data-progress-unit="'+escape(unit)+'" data-progress-label="'+escape(sourceLabel)+'" data-progress-correct="'+correct+'" data-progress-wrong="'+wrong+'" data-progress-self-assessed="'+selfAssessed+'" class="practice-topic-progress" data-progress-scope="' + (round ? 'round' : 'topic') + '" data-assessed="' + assessed + '" data-total="' + total + '"' + (id ? ' id="' + escape(id) + '"' : '') + '>' +
      '<p class="practice-progress-caption"><strong>' + escape(root.ItalianUI?.titleCase?.(label) || label) + '</strong><span>' + assessed + ' / ' + total + ' ' + escape(unitText) + ' ' + assessedLabel + '</span></p>' +
      '<div class="practice-progress-track" role="img" aria-label="' + escape(accessible) + '" style="--correct-width:' + green.toFixed(4) + '%;--wrong-width:' + red.toFixed(4) + '%">' +
      '<span class="practice-progress-correct" aria-hidden="true"></span><span class="practice-progress-wrong" aria-hidden="true"></span></div>' +
      '<div class="practice-progress-counts"><span><i class="practice-score-dot correct" aria-hidden="true"></i><b>' + correct + '</b> ' + correctLabel + '<small class="practice-score-share"' + (!assessed ? ' aria-hidden="true"' : '') + '>' + (assessed ? greenShare + '%' : '') + '</small></span><span><i class="practice-score-dot wrong" aria-hidden="true"></i><b>' + wrong + '</b> '+retryLabel+'<small class="practice-score-share"' + (!assessed ? ' aria-hidden="true"' : '') + '>' + (assessed ? redShare + '%' : '') + '</small></span></div>' +
      '<p class="practice-progress-balance">' + resultText + '</p></div>';
  }
  if(root.document && !root.__practiceProgressLocaleListener){
    root.__practiceProgressLocaleListener=true;
    root.addEventListener('italian-interface-language-changed',()=>{
      for(const node of document.querySelectorAll('[data-progress-unit]')){
        node.outerHTML=root.ItalianPracticeProgressView.render({total:node.dataset.total,correct:node.dataset.progressCorrect,wrong:node.dataset.progressWrong},
          {unit:node.dataset.progressUnit,label:node.dataset.progressLabel,id:node.id,selfAssessed:node.dataset.progressSelfAssessed==='true',scope:node.dataset.progressScope});
      }
    });
  }
  root.ItalianPracticeProgressView = Object.freeze({render, balance});
  if (typeof module === 'object' && module.exports) module.exports = {render, balance};
})(typeof window === 'undefined' ? globalThis : window);
