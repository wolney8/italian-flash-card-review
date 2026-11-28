/* A worked example and optional guided practice. This view owns no lesson
 * records, scores or saved progress. Only the example's number changes. */
import {escapeHTML as esc, grammarHTML, grammarLabel, italian, nounForm} from './grammar-reference-format.js?v=20261128learning1';

export const inExamples = Object.freeze({
  singular: Object.freeze({article:'la', joined:'nella', noun:'borsa', ending:'a', english:'in the bag', situation:'The keys are in the bag.', label:'One bag'}),
  plural: Object.freeze({article:'le', joined:'nelle', noun:'borse', ending:'e', english:'in the bags', situation:'The keys are in the bags.', label:'Several bags'})
});

function bagDrawing(plural) {
  const bag = '<path class="in-bag-outline" d="M31 44h82l9 79a8 8 0 0 1-8 9H30a8 8 0 0 1-8-9z"/><path d="M50 47V31a22 22 0 0 1 44 0v16"/>' +
    '<rect class="in-bag-pocket" x="44" y="68" width="57" height="43" rx="9"/><g class="in-bag-key"><circle cx="65" cy="85" r="7"/><path d="m70 90 16 16m-6-6 5-5m-1 9 5-5"/></g>';
  return '<svg class="in-builder-drawing" viewBox="0 0 220 150" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' +
    (plural ? '<g transform="translate(4 11) scale(.88)">' + bag + '</g><g transform="translate(85 11) scale(.88)">' + bag + '</g>' : '<g transform="translate(38 0)">' + bag + '</g>') + '</g></svg>';
}

function bagNoun(number) {
  const example = inExamples[number];
  return nounForm({stem:'bors', ending:example.ending, number, word:example.noun});
}

function bagPhrase(number, joined = false) {
  const example = inExamples[number];
  return '<span class="in-builder-phrase" lang="it"><span class="' + (joined ? 'formation-result' : 'formation-article') + '">' +
    esc(joined ? example.joined : example.article) + '</span> ' + bagNoun(number) + '</span>';
}

export function renderInExample(number = 'singular') {
  if (!Object.hasOwn(inExamples, number)) number = 'singular';
  const example = inExamples[number];
  return grammarHTML('<div class="in-builder-scene">' + bagDrawing(number === 'plural') +
    '<div><p class="in-builder-eyebrow">Where are the keys?</p><p class="in-builder-situation">' + esc(example.situation) + '</p>' +
    '<p class="in-builder-target">Build the phrase <strong>“' + esc(example.english) + '”</strong>.</p></div></div>' +
    '<div class="in-builder-blocks" aria-label="Three parts of the joined phrase">' +
    '<article class="in-builder-block in-builder-place"><h4>The place word</h4><p class="in-builder-word formation-base" lang="it">in</p><p>A <strong>preposition</strong>.<br>Here, it means “in”.</p></article>' +
    '<span class="in-builder-operator" aria-label="plus">+</span>' +
    '<article class="in-builder-block in-builder-article"><h4>The article</h4><p class="in-builder-word formation-article" lang="it">' + esc(example.article) + '</p><p>' +
    grammarLabel('feminine') + ' · ' + grammarLabel(number) + '</p><p>' + bagPhrase(number) + '<br>' + (number === 'singular' ? 'Use ' + italian('la') + ' before the ' + italian('b') + ' in ' + italian('borsa') + '.' : 'Use ' + italian('le') + ' for feminine plural nouns.') + '</p></article>' +
    '<span class="in-builder-operator" aria-label="equals">=</span>' +
    '<article class="in-builder-block in-builder-joined"><h4>The joined form</h4><p class="in-builder-word formation-result" lang="it">' + esc(example.joined) + '</p><p><strong>One written form.</strong><br>' +
    italian('in + ' + example.article + ' = ' + example.joined) + '</p></article></div>' +
    '<div class="in-builder-result"><div><p class="in-builder-eyebrow">Use it together</p><p class="in-builder-whole">' + bagPhrase(number, true) + '</p>' +
    '<p class="learning-gloss" lang="en-GB">' + esc(example.english) + '</p></div><p class="in-builder-sentence"><span lang="it" class="learning-it">Le chiavi sono </span>' + bagPhrase(number, true) + '<span lang="it" class="learning-it">.</span></p></div>' +
    '<p class="in-builder-pattern-note">' + (number === 'singular' ? 'Keep the noun: ' + bagPhrase(number) + ' becomes ' + bagPhrase(number, true) + '. Try “Several bags” to see the plural pattern.' :
    'Only the number changes: ' + bagPhrase('singular') + ' → ' + bagPhrase('plural') + ', so ' + italian('nella') + ' becomes ' + italian('nelle') + '.') + '</p>');
}

export function renderInBuilder() {
  return '<section class="reference-section in-builder-section" aria-labelledby="in-builder-title"><h3 id="in-builder-title">Three building blocks</h3>' +
    '<p>See a complete example, change one thing, then try the pattern.</p>' +
    '<div class="in-builder" data-in-builder><div class="in-builder-toolbar"><p class="in-builder-eyebrow">Worked example</p>' +
    '<div class="in-builder-switch" role="group" aria-label="Compare singular and plural"><button type="button" data-in-number="singular" aria-pressed="true">One bag</button><button type="button" data-in-number="plural" aria-pressed="false">Several bags</button></div></div>' +
    '<div data-in-example>' + renderInExample() + '</div><p class="sr" data-in-announcement role="status" aria-live="polite"></p>' +
    '<details class="in-builder-practice"><summary><span><strong>Your turn</strong><span>Try the pattern with a new noun</span></span></summary>' +
    '<div class="in-builder-practice-body"><p class="in-builder-practice-prompt">Build <strong>“in the house”</strong>.</p><p>For this exercise, combine ' + italian('in') + ' with ' + italian('la casa') + ' (“the house”). Keep the definite article.</p>' +
    '<form data-in-practice novalidate><label for="in-builder-answer">Type the whole Italian phrase</label><p class="in-builder-answer-help" id="in-builder-answer-help">Use the joined form and the noun. The joined form on its own is also accepted.</p>' +
    '<div class="in-builder-answer-row"><input id="in-builder-answer" name="phrase" type="text" lang="it" autocomplete="off" autocapitalize="none" spellcheck="false" aria-describedby="in-builder-answer-help"><button type="submit" class="primary">Check answer</button></div>' +
    '<div class="in-builder-feedback" data-in-feedback role="status" aria-live="polite" aria-atomic="true" hidden></div></form></div></details></div>' +
    '<p class="in-builder-caution"><strong>Check the Italian phrase first.</strong> When it uses ' + italian('in') + ' and a definite article, join them. English “the” does not always need an Italian article: ' + italian('in cucina') + ' already means “in the kitchen”.</p></section>';
}

export function checkInAnswer(value) {
  const answer = String(value ?? '').normalize('NFC').trim().toLocaleLowerCase('it').replace(/\s+/g, ' ').replace(/[.!?]+$/, '').trim();
  if (!answer) return {kind:'empty', correct:false, title:'Add your answer first.', explanation:'Try the whole phrase for “in the house”.'};
  if (answer === 'nella casa') return {kind:'correct', correct:true, title:'Yes, the whole phrase is correct.', explanation:'You joined the preposition and article, then kept the noun.', model:'nella casa'};
  if (answer === 'nella') return {kind:'fragment', correct:true, title:'Correct. Now say the whole phrase.', explanation:'You have the joined form. Add the noun to practise the complete phrase.', model:'nella casa'};
  if (answer === 'in casa') return {kind:'alternative', correct:false, title:'That is a valid Italian phrase.', explanation:'In everyday Italian, the article can be left out here. This exercise practises joining the preposition with the definite article.', model:'nella casa'};
  if (answer === 'in la casa' || answer === 'in la') return {kind:'join', correct:false, title:'You chose the right article.', explanation:'Join the preposition and article into one written form, then keep the noun.', model:'nella casa'};
  if (answer === 'nelle case' || answer === 'nelle casa' || answer === 'nelle') return {kind:'number', correct:false, title:'This time, there is one house.', explanation:'The noun is feminine and singular, so use its singular article.', model:'nella casa'};
  return {kind:'retry', correct:false, title:'Start with the article you were given.', explanation:'The noun is feminine and singular. Join the preposition and article, then keep the noun.', model:'nella casa'};
}

export function bindInBuilder(root, signal) {
  root.addEventListener('click', event => {
    const button = event.target.closest('[data-in-number]');
    if (!button || !root.contains(button) || !Object.hasOwn(inExamples, button.dataset.inNumber)) return;
    const widget = button.closest('[data-in-builder]');
    const number = button.dataset.inNumber;
    if (button.getAttribute('aria-pressed') === 'true') return;
    widget.querySelector('[data-in-example]').innerHTML = renderInExample(number);
    for (const choice of widget.querySelectorAll('[data-in-number]')) choice.setAttribute('aria-pressed', String(choice === button));
    const example = inExamples[number];
    widget.querySelector('[data-in-announcement]').textContent = example.label + ': in + ' + example.article + ' = ' + example.joined + '. ' + example.joined + ' ' + example.noun + '.';
  }, {signal});
  root.addEventListener('submit', event => {
    const form = event.target.closest('[data-in-practice]');
    if (!form || !root.contains(form)) return;
    event.preventDefault();
    const input = form.querySelector('input[name="phrase"]');
    const result = checkInAnswer(input.value);
    const feedback = form.querySelector('[data-in-feedback]');
    feedback.dataset.result = result.correct ? 'correct' : result.kind === 'empty' ? 'empty' : 'retry';
    feedback.innerHTML = grammarHTML('<strong>' + esc(result.title) + '</strong><p>' + esc(result.explanation) + '</p>' +
      (result.model ? '<p class="learning-it" lang="it">in + la = nella</p><p class="learning-it in-builder-answer-model" lang="it">' + esc(result.model) + '</p>' : ''));
    feedback.hidden = false;
    input.setAttribute('aria-invalid', String(!result.correct && result.kind !== 'alternative'));
  }, {signal});
  root.addEventListener('input', event => {
    const form = event.target.closest('[data-in-practice]');
    if (!form || !root.contains(form)) return;
    form.querySelector('[data-in-feedback]').hidden = true;
    event.target.removeAttribute('aria-invalid');
  }, {signal});
}
