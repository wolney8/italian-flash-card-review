/* Authored reference examples, separate from lesson records and saved progress.
 * The controls compare real grammatical choices, including unavailable forms. */
import {escapeHTML as esc, grammarHTML, grammarLabel, italian, nounForm} from './grammar-reference-format.js?v=20261129patterns1';

export const inBuilderDefaults = Object.freeze({gender:'feminine', number:'singular', type:'definite'});
const choices = Object.freeze({
  gender:Object.freeze(['feminine', 'masculine']),
  number:Object.freeze(['singular', 'plural']),
  type:Object.freeze(['definite', 'indefinite', 'partitive'])
});
const containers = Object.freeze({
  feminine:Object.freeze({stem:'bors', singular:'borsa', plural:'borse', singularEnding:'a', pluralEnding:'e', one:'bag', many:'bags', article:'la', pluralArticle:'le', indefinite:'una', joined:'nella', pluralJoined:'nelle', partitive:'della', pluralPartitive:'delle', drawing:'bag'}),
  masculine:Object.freeze({stem:'cestin', singular:'cestino', plural:'cestini', singularEnding:'o', pluralEnding:'i', one:'basket', many:'baskets', article:'il', pluralArticle:'i', indefinite:'un', joined:'nel', pluralJoined:'nei', partitive:'del', pluralPartitive:'dei', drawing:'basket'})
});
const amounts = Object.freeze({
  feminine:Object.freeze({stem:'past', noun:'pasta', ending:'a', meaning:'pasta', drawing:'pasta'}),
  masculine:Object.freeze({stem:'pan', noun:'pane', ending:'e', meaning:'bread', drawing:'bread'})
});

export function normaliseInSelection(value = {}) {
  const input = typeof value === 'string' ? {number:value} : value && typeof value === 'object' ? value : {};
  return Object.fromEntries(Object.entries(choices).map(([key, options]) => [key, options.includes(input[key]) ? input[key] : inBuilderDefaults[key]]));
}

export function getInExample(selection = {}) {
  const {gender, number, type} = normaliseInSelection(selection);
  const container = containers[gender];
  const plural = number === 'plural';
  const amount = type === 'partitive' && !plural;
  const food = amounts[gender];
  const noun = amount ? food.noun : container[number];
  const stem = amount ? food.stem : container.stem;
  const ending = amount ? food.ending : container[plural ? 'pluralEnding' : 'singularEnding'];
  const meaning = amount ? food.meaning : container[plural ? 'many' : 'one'];
  const common = {gender, number, type, noun, stem, ending, meaning, amount, drawing:amount ? food.drawing : container.drawing};
  if (type === 'indefinite' && plural) {
    return Object.freeze({...common, supported:false, base:null, article:null, result:null, joined:null, formula:null, english:'A/an has no plural form', situation:'For several things, choose a “some” expression.', sentence:''});
  }
  const base = type === 'partitive' ? 'di' : 'in';
  const article = type === 'indefinite' ? container.indefinite : container[plural ? 'pluralArticle' : 'article'];
  const result = type === 'partitive' ? container[plural ? 'pluralPartitive' : 'partitive'] : type === 'indefinite' ? 'in ' + article : container[plural ? 'pluralJoined' : 'joined'];
  const english = (type === 'partitive' ? 'some ' : type === 'indefinite' ? 'in a ' : 'in the ') + meaning;
  const situation = (type === 'partitive' ? 'I’m buying ' : 'The keys are ') + english + '.';
  const sentence = (type === 'partitive' ? 'Compro ' : 'Le chiavi sono ') + result + ' ' + noun + '.';
  return Object.freeze({...common, supported:true, base, article, result, joined:result, formula:base + ' + ' + article + ' = ' + result, english, situation, sentence});
}

// Retain the original two authored examples for consumers of the first preview.
export const inExamples = Object.freeze({singular:getInExample(), plural:getInExample({number:'plural'})});

function exampleDrawing(example) {
  const key = '<g class="in-bag-key"><circle cx="65" cy="85" r="7"/><path d="m70 90 16 16m-6-6 5-5m-1 9 5-5"/></g>';
  const drawings = {
    bag:'<path class="in-bag-outline" d="M31 44h82l9 79a8 8 0 0 1-8 9H30a8 8 0 0 1-8-9z"/><path d="M50 47V31a22 22 0 0 1 44 0v16"/><rect class="in-bag-pocket" x="44" y="68" width="57" height="43" rx="9"/>' + (example.type !== 'partitive' ? key : ''),
    basket:'<path class="in-bag-outline" d="M18 66h111l-14 62H32z"/><path d="M34 65c0-63 79-63 79 0M22 76h104M27 111h94M47 111l3 17m23-17v17m26-17-3 17"/>' + (example.type !== 'partitive' ? key : '<path d="M43 81v20m20-20v20m20-20v20m20-20v20"/>'),
    pasta:'<ellipse class="in-bag-outline" cx="74" cy="105" rx="63" ry="24"/><path d="M13 105c7 31 115 31 123 0"/><g class="in-bag-key"><path d="M40 88c-17-25 26-37 17-61M61 98c-17-25 26-37 17-61M84 98c-17-25 26-37 17-61M106 90c-17-25 26-37 17-61M32 80c18 19 58-18 83 3M32 95c18 19 58-18 83 3"/></g>',
    bread:'<path class="in-bag-outline" d="M15 96c-7-30 14-62 57-65 40-3 65 30 63 57l-7 30c-33 20-83 19-113-1z"/><path class="in-bag-key" d="m48 47-8 24m37-27-8 25m36-15-7 22"/><path d="M17 101c29 15 79 15 116-3"/>'
  };
  const picture = drawings[example.drawing];
  return '<svg class="in-builder-drawing" viewBox="0 0 220 150" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' +
    (example.number === 'plural' ? '<g transform="translate(4 11) scale(.88)">' + picture + '</g><g transform="translate(85 11) scale(.88)">' + picture + '</g>' : '<g transform="translate(38 0)">' + picture + '</g>') + '</g></svg>';
}

function exampleNoun(example) {
  return nounForm({stem:example.stem, ending:example.ending, number:example.number, word:example.noun});
}

function examplePhrase(example, result = true) {
  if (!example.supported) return '<span>A/an has no plural form</span>';
  const className = result ? 'formation-result' : 'formation-article';
  return '<span class="in-builder-phrase" data-article="' + example.type + '" lang="it"><span class="' + className + '">' + esc(result ? example.result : example.article) + '</span> ' + exampleNoun(example) + '</span>';
}

function nounNote(example) {
  if (example.amount) {
    return '<strong>Singular “some” means an amount.</strong> The example changes to ' + italian(example.noun) + ' (' + esc(example.meaning) + '), a ' + grammarLabel(example.gender) + ' noun. We are talking about an amount of food, not one bag or basket.';
  }
  return '<strong>The gender belongs to the noun.</strong> ' + italian('Borsa') + ' (bag) is feminine; ' + italian('cestino') + ' (basket) is masculine. Changing gender switches the object so both examples stay correct.';
}

function operationNote(example) {
  if (example.type === 'definite') return '<strong>Build “in the”.</strong> The definite article points to the particular ' + esc(example.meaning) + '. Join ' + italian('in') + ' and the article.';
  if (example.type === 'indefinite') return '<strong>Build “in a ' + esc(example.meaning) + '”.</strong> The indefinite article introduces one ' + esc(example.meaning) + ' without identifying which one. Keep ' + italian('in') + ' separate.';
  return '<strong>Build “some”.</strong> This example starts with ' + italian('di') + ', not ' + italian('in') + '. Join it to the definite article to form the partitive article.';
}

function renderUnavailable(example) {
  const alternative = getInExample({...example, type:'partitive'});
  const singular = getInExample({...example, number:'singular'});
  return '<div class="in-builder-example" data-article="indefinite"><div class="in-builder-scene">' + exampleDrawing(example) +
    '<div><p class="in-builder-eyebrow">One or several?</p><p class="in-builder-situation">A/an has no plural form.</p><p class="in-builder-target">Your selection: ' + grammarLabel(example.gender) + ' · ' + grammarLabel('plural') + ' · ' + grammarLabel('indefinite') + '</p></div></div>' +
    '<div class="in-builder-unavailable"><h4>Use a “some” expression for several things</h4><p>Italian ' + italian('un') + ' and ' + italian('una') + ' have no plural article form. A partitive article is one way to express “some” instead.</p>' +
    '<div class="in-builder-comparison"><div><strong>One, with a/an</strong><p>' + examplePhrase(singular, false) + '</p><p class="learning-gloss">a ' + esc(singular.meaning) + '</p></div><div><strong>Several, with some</strong><p class="in-builder-alternative">' + examplePhrase(alternative) + '</p><p class="learning-gloss">' + esc(alternative.english) + '</p></div></div>' +
    '<p>“Some” introduces a different article pattern. Open it to see how ' + italian(alternative.result) + ' is formed.</p><button type="button" data-in-show-partitive>Compare with some</button></div><p class="in-builder-noun-note">' + nounNote(example) + '</p></div>';
}

export function renderInExample(selection = {}) {
  const example = getInExample(selection);
  if (!example.supported) return grammarHTML(renderUnavailable(example));
  const partitive = example.type === 'partitive';
  const indefinite = example.type === 'indefinite';
  const articleType = indefinite ? 'indefinite' : 'definite';
  const articleExplanation = indefinite ? 'Use ' + italian(example.article) + ' for one ' + esc(example.meaning) + '.' : 'Choose ' + italian(example.article) + ' for this noun’s gender, number and starting sound.';
  const operation = indefinite ? '<strong>Keep two words.</strong>' : '<strong>One written form.</strong>';
  let pattern;
  if (partitive && example.amount) {
    pattern = 'Here, ' + italian(example.result) + ' means “some”, an unspecified amount. The noun stays singular. Switch to plural to compare “some” with several bags or baskets.';
  } else if (partitive) {
    const location = (example.gender === 'feminine' ? 'in alcune ' : 'in alcuni ') + example.noun;
    pattern = '<strong>Plural “some” means several objects.</strong> Singular “some” uses an amount of pasta or bread in these examples.<br><strong>Adding location?</strong> Another way to say “in some ' + esc(example.meaning) + '” is ' + italian(location) + '. ' + italian(example.result + ' ' + example.noun) + ' means “some ' + esc(example.meaning) + '”, without “in”.';
  } else if (indefinite) {
    pattern = 'Keep the space: ' + italian(example.result) + '. To compare several things, select plural and follow the “some” pattern.';
  } else {
    const singular = getInExample({...example, number:'singular'});
    const plural = getInExample({...example, number:'plural'});
    pattern = '<strong>Compare number:</strong> ' + examplePhrase(singular) + ' → ' + examplePhrase(plural) + '. The article and noun ending change together.';
  }
  return grammarHTML('<div class="in-builder-example" data-article="' + example.type + '"><p class="in-builder-mode-note">' + operationNote(example) + '</p>' +
    '<div class="in-builder-scene">' + exampleDrawing(example) + '<div><p class="in-builder-eyebrow">' + (partitive ? 'At the shops' : 'Where are the keys?') + '</p><p class="in-builder-situation">' + esc(example.situation) + '</p>' +
    '<p class="in-builder-target">Build the phrase <strong>“' + esc(example.english) + '”</strong>.</p></div></div>' +
    '<div class="in-builder-blocks" aria-label="Three parts of the phrase pattern"><article class="in-builder-block in-builder-place"><h4>' + (partitive ? 'The starting word' : 'The place word') + '</h4><p class="in-builder-word formation-base" lang="it">' + example.base + '</p><p>' + (partitive ? 'Start with ' + italian('di') + ' to build “some”.' : 'A <strong>preposition</strong>.<br>Here, it means “in”.') + '</p></article>' +
    '<span class="in-builder-operator" aria-label="plus">+</span><article class="in-builder-block in-builder-article"><h4>' + (partitive ? 'The starting article' : 'The article') + '</h4><p class="in-builder-word formation-article" lang="it">' + esc(example.article) + '</p><p>' + grammarLabel(articleType) + '<br>' + grammarLabel(example.gender) + ' · ' + grammarLabel(example.number) + '</p><p>' + examplePhrase(example, false) + '<br>' + articleExplanation + '</p></article>' +
    '<span class="in-builder-operator" aria-label="equals">=</span><article class="in-builder-block in-builder-joined"><h4>' + (partitive ? 'The partitive article' : indefinite ? 'Keep separate' : 'The joined form') + '</h4><p class="in-builder-word formation-result" lang="it">' + esc(example.result) + '</p><p>' + operation + '<br>' + italian(example.formula) + '</p></article></div>' +
    '<div class="in-builder-result"><div><p class="in-builder-eyebrow">Use it together</p><p class="in-builder-whole">' + examplePhrase(example) + '</p><p class="learning-gloss" lang="en-GB">' + esc(example.english) + '</p></div><p class="in-builder-sentence"><span lang="it" class="learning-it">' + (partitive ? 'Compro ' : 'Le chiavi sono ') + '</span>' + examplePhrase(example) + '<span lang="it" class="learning-it">.</span></p></div>' +
    '<p class="in-builder-pattern-note">' + pattern + '</p><p class="in-builder-noun-note">' + nounNote(example) + '</p></div>');
}

function controlGroup(key, title, label, options) {
  const attribute = 'data-in-' + key;
  return '<fieldset class="in-builder-control' + (key === 'type' ? ' in-builder-control-type' : '') + '"><legend>' + title + '</legend><div class="in-builder-switch" role="group" aria-label="' + label + '">' +
    options.map(([value, text, gloss]) => '<button type="button" ' + attribute + '="' + value + '" aria-pressed="' + (inBuilderDefaults[key] === value) + '">' + grammarLabel(value, text) + (gloss ? '<span class="in-builder-choice-gloss">' + gloss + '</span>' : '') + '</button>').join('') + '</div></fieldset>';
}

export function renderInBuilder() {
  return '<section class="reference-section in-builder-section" aria-labelledby="in-builder-title"><h3 id="in-builder-title">Three building blocks</h3><p>Change one setting and compare the words, endings and meaning.</p>' +
    '<div class="in-builder" data-in-builder><div class="in-builder-toolbar"><p class="in-builder-eyebrow">Worked example</p><button type="button" class="in-builder-reset" data-in-reset>Reset example</button></div>' +
    '<div class="in-builder-controls">' + controlGroup('gender', 'Gender', 'Choose grammatical gender', [['feminine','Feminine'],['masculine','Masculine']]) + controlGroup('number', 'Number', 'Choose grammatical number', [['singular','Singular'],['plural','Plural']]) + controlGroup('type', 'Article type', 'Choose article type', [['definite','Definite','the'],['indefinite','Indefinite','a / an'],['partitive','Partitive','some']]) + '</div>' +
    '<div class="in-builder-change-note" data-in-change hidden></div><div data-in-example>' + renderInExample() + '</div><p class="sr" data-in-announcement role="status" aria-live="polite" aria-atomic="true"></p>' +
    '<details class="in-builder-practice"><summary><span><strong>Your turn</strong><span>Practise “in the” with a new noun</span></span></summary><div class="in-builder-practice-body"><p class="in-builder-practice-prompt">Build <strong>“in the house”</strong>.</p><p>For this exercise, combine ' + italian('in') + ' with ' + italian('la casa') + ' (“the house”). Keep the definite article.</p>' +
    '<form data-in-practice novalidate><label for="in-builder-answer">Type the whole Italian phrase</label><p class="in-builder-answer-help" id="in-builder-answer-help">Use the joined form and the noun. The joined form on its own is also accepted.</p><div class="in-builder-answer-row"><input id="in-builder-answer" name="phrase" type="text" lang="it" autocomplete="off" autocapitalize="none" spellcheck="false" aria-describedby="in-builder-answer-help"><button type="submit" class="primary">Check answer</button></div>' +
    '<div class="in-builder-feedback" data-in-feedback role="status" aria-live="polite" aria-atomic="true" hidden></div></form></div></details></div><p class="in-builder-caution"><strong>Check the Italian phrase first.</strong> When it uses ' + italian('in') + ' and a definite article, join them. English “the” does not always need an Italian article: ' + italian('in cucina') + ' already means “in the kitchen”.</p></section>';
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

function widgetSelection(widget) {
  return normaliseInSelection(Object.fromEntries(Object.keys(choices).map(key => [key, widget.querySelector('[data-in-' + key + '][aria-pressed="true"]')?.getAttribute('data-in-' + key)])));
}

function updateWidget(widget, selection, change, reset = false) {
  const previous = getInExample(widgetSelection(widget));
  const example = getInExample(selection);
  for (const key of Object.keys(choices)) {
    for (const button of widget.querySelectorAll('[data-in-' + key + ']')) button.setAttribute('aria-pressed', String(button.getAttribute('data-in-' + key) === example[key]));
  }
  widget.querySelector('[data-in-example]').innerHTML = renderInExample(example);
  const changeNote = widget.querySelector('[data-in-change]');
  changeNote.hidden = reset;
  changeNote.innerHTML = reset ? '' : grammarHTML('<strong>' + esc(change) + ' changed.</strong><div class="in-builder-change-pair"><div><span>Previous example</span><p>' + examplePhrase(previous) + '</p>' + (previous.supported ? '<small>' + esc(previous.english) + '</small>' : '') + '</div><div><span>Current example</span><p>' + examplePhrase(example) + '</p>' + (example.supported ? '<small>' + esc(example.english) + '</small>' : '') + '</div></div>');
  // Preserve the practice node and draft. Its explicit target stays in + la casa.
  const practice = widget.querySelector('.in-builder-practice');
  practice.hidden = !example.supported;
  widget.querySelector('[data-in-announcement]').textContent = (reset ? 'Example reset. ' : change + ' changed. ') + example.gender + ', ' + example.number + ', ' + example.type + '. ' + (example.supported ? example.formula + '. ' + example.result + ' ' + example.noun + '. ' + example.english + '.' : 'A/an has no plural form. Choose Compare with some for an alternative.') + (example.amount ? ' This example uses an amount of ' + example.meaning + '.' : '');
}

export function bindInBuilder(root, signal) {
  root.addEventListener('click', event => {
    const button = event.target.closest('[data-in-gender], [data-in-number], [data-in-type], [data-in-show-partitive], [data-in-reset]');
    if (!button || !root.contains(button)) return;
    const widget = button.closest('[data-in-builder]');
    if (!widget) return;
    if (button.hasAttribute('data-in-reset')) { updateWidget(widget, inBuilderDefaults, 'Example', true); return; }
    const selection = widgetSelection(widget);
    if (button.hasAttribute('data-in-show-partitive')) {
      updateWidget(widget, {...selection, type:'partitive'}, 'Article type');
      widget.querySelector('[data-in-type="partitive"]').focus();
      return;
    }
    const key = Object.keys(choices).find(option => button.hasAttribute('data-in-' + option));
    const value = button.getAttribute('data-in-' + key);
    if (!choices[key]?.includes(value) || selection[key] === value) return;
    updateWidget(widget, {...selection, [key]:value}, {gender:'Gender', number:'Number', type:'Article type'}[key]);
  }, {signal});
  root.addEventListener('submit', event => {
    const form = event.target.closest('[data-in-practice]');
    if (!form || !root.contains(form)) return;
    event.preventDefault();
    const input = form.querySelector('input[name="phrase"]');
    const result = checkInAnswer(input.value);
    const feedback = form.querySelector('[data-in-feedback]');
    feedback.dataset.result = result.correct ? 'correct' : result.kind === 'empty' ? 'empty' : 'retry';
    feedback.innerHTML = grammarHTML('<strong>' + esc(result.title) + '</strong><p>' + esc(result.explanation) + '</p>' + (result.model ? '<p class="learning-it" lang="it">in + la = nella</p><p class="learning-it in-builder-answer-model" lang="it">' + esc(result.model) + '</p>' : ''));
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
