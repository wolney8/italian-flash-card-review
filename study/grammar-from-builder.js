/* Reviewed, authored source phrases. This reference never changes practice data.
 * All states stay mounted so the reading positions survive every switch. */
import {escapeHTML as esc, grammarHTML, grammarLabel, italian, nounForm, referencePair} from './grammar-reference-format.js?v=20261129from1';

export const fromDefaults = Object.freeze({gender:'masculine', number:'singular', type:'definite', beginning:'consonant'});
const choices = Object.freeze({
  gender:['masculine','feminine'], number:['singular','plural'],
  type:['definite','indefinite'], beginning:['consonant','special','vowel']
});
export const daForms = Object.freeze({il:'dal',lo:'dallo','l’':'dall’',la:'dalla',i:'dai',gli:'dagli',le:'dalle'});
const nouns = Object.freeze({
  masculine:Object.freeze({
    consonant:Object.freeze({stem:'ristorant',singular:'e',plural:'i',english:['restaurant','restaurants']}),
    special:Object.freeze({stem:'student',singular:'e',plural:'i',english:['student','students']}),
    vowel:Object.freeze({stem:'ospedal',singular:'e',plural:'i',english:['hospital','hospitals']})
  }),
  feminine:Object.freeze({
    consonant:Object.freeze({stem:'scuol',singular:'a',plural:'e',english:['school','schools']}),
    special:Object.freeze({stem:'studentess',singular:'a',plural:'e',english:['student','students']}),
    vowel:Object.freeze({stem:'aziend',singular:'a',plural:'e',english:['company','companies']})
  })
});

export function normaliseFromSelection(value = {}) {
  const input = value && typeof value === 'object' ? value : {};
  return Object.fromEntries(Object.entries(choices).map(([key, values]) => [key, values.includes(input[key]) ? input[key] : fromDefaults[key]]));
}

export function getFromExample(value = {}) {
  const selection = normaliseFromSelection(value);
  const {gender, number, type, beginning} = selection;
  const entry = nouns[gender][beginning];
  const ending = entry[number];
  const noun = entry.stem + ending;
  const englishNoun = entry.english[number === 'singular' ? 0 : 1];
  const supported = type !== 'indefinite' || number === 'singular';
  let article = null, result = null;
  if (supported && type === 'indefinite') {
    article = gender === 'masculine' ? (beginning === 'special' ? 'uno' : 'un') : (beginning === 'vowel' ? 'un’' : 'una');
    result = 'da ' + article;
  } else if (supported) {
    article = number === 'plural' ? (gender === 'feminine' ? 'le' : beginning === 'consonant' ? 'i' : 'gli') :
      beginning === 'vowel' ? 'l’' : gender === 'feminine' ? 'la' : beginning === 'special' ? 'lo' : 'il';
    result = daForms[article];
  }
  const phrase = supported ? result + (result.endsWith('’') ? '' : ' ') + noun : null;
  const english = supported ? 'from ' + (type === 'definite' ? 'the ' : 'a ') + englishNoun : null;
  return Object.freeze({...selection, stem:entry.stem, ending, noun, englishNoun, supported, article, result, phrase,
    joined:supported && type === 'definite', formula:supported ? 'da + ' + article + ' = ' + result : null, english,
    sentence:supported ? 'Ricevo un messaggio ' + phrase + '.' : null,
    translation:supported ? 'I receive a message ' + english + '.' : null,
    some:'da ' + (gender === 'masculine' ? 'alcuni' : 'alcune') + ' ' + entry.stem + entry.plural});
}

function stateKey(value) {
  const selection = normaliseFromSelection(value);
  return Object.keys(choices).map(key => selection[key]).join('-');
}

function allSelections() {
  return choices.gender.flatMap(gender => choices.number.flatMap(number => choices.type.flatMap(type =>
    choices.beginning.map(beginning => ({gender,number,type,beginning})))));
}

function attributes(example, active) {
  return ' data-from-state="' + stateKey(example) + '" data-active="' + active + '" data-article="' + example.type +
    '" data-supported="' + example.supported + '" aria-hidden="' + !active + '"' + (active ? '' : ' inert');
}

function nounMarkup(example) {
  return nounForm({stem:example.stem,ending:example.ending,number:example.number,word:example.noun});
}

export function fromPhrase(example) {
  if (!example.supported) return '<span lang="en-GB">No plural a/an form</span>';
  return '<span class="in-builder-phrase" data-article="' + example.type + '" lang="it" translate="no" data-ui-preserve-case><span class="formation-result">' +
    esc(example.result) + '</span>' + (example.result.endsWith('’') ? '' : ' ') + nounMarkup(example) + '</span>';
}

function messageDrawing() {
  return '<svg class="in-builder-drawing from-message-drawing" viewBox="0 0 80 80" aria-hidden="true" focusable="false"><rect class="in-bag-outline" x="10" y="22" width="60" height="40" rx="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="m13 26 27 20 27-20M13 58l19-18m35 18L48 40" fill="none" stroke="currentColor" stroke-width="2"/><path class="in-bag-key" d="M18 12h20m-20 6h12" fill="none" stroke-width="2" stroke-linecap="round"/></svg>';
}

export function renderFromExample(value = {}, active = true) {
  const example = getFromExample(value), {supported} = example;
  const scene = '<div class="in-builder-scene">' + messageDrawing() + '<div><p class="in-builder-eyebrow">A message from someone or somewhere</p>' +
    '<p class="in-builder-situation">' + (supported ? nounMarkup(example) + ' <span class="from-noun-gloss">' + referencePair('('+example.englishNoun+')','('+example.noun+')') + '</span>' : 'A/an has no plural form.') +
    '</p><p class="in-builder-target">' + (supported ? grammarLabel(example.gender) + ' · ' + grammarLabel(example.number) + ' · ' + grammarLabel(example.type) :
      '<button type="button" class="from-builder-definite-action" data-from-show-definite>Compare with the</button>') + '</p></div></div>';
  const blocks = '<div class="in-builder-blocks" role="group" aria-label="' + esc(supported ? example.formula : 'A/an has no plural article form') + '">' +
    '<article class="in-builder-block in-builder-place"><h4>Start</h4><p class="in-builder-word formation-base" lang="it" translate="no" data-ui-preserve-case>da</p><p class="in-builder-block-help">From</p></article>' +
    '<span class="in-builder-operator" aria-hidden="true">+</span><article class="in-builder-block in-builder-article"><h4>Article</h4><p class="in-builder-word formation-article' + (supported ? '' : ' in-builder-word-message') +
    '" lang="' + (supported ? 'it' : 'en-GB') + '">' + esc(supported ? example.article : 'No form') + '</p><p class="in-builder-block-help">' +
    (supported ? grammarLabel(example.type) : 'No plural a/an') + '</p></article><span class="in-builder-operator" aria-hidden="true">=</span>' +
    '<article class="in-builder-block in-builder-joined"><h4>Result</h4><p class="in-builder-word formation-result' + (supported ? '' : ' in-builder-word-message') + '" lang="' +
    (supported ? 'it' : 'en-GB') + '">' + esc(supported ? example.result : 'No form') + '</p><p class="in-builder-block-help">' +
    (supported ? example.joined ? 'Joined form' : 'Keep separate' : 'Use “the” or “some”') + '</p></article></div>';
  const phrase = fromPhrase(example);
  const sentence = supported ? italian('Ricevo un messaggio ') + phrase + italian('.') : '<span lang="en-GB">Choose “the” or a “some” expression.</span>';
  const result = '<div class="in-builder-result"><div><p class="in-builder-eyebrow">Whole phrase</p><p class="in-builder-whole">' + phrase + '</p><p class="learning-gloss" lang="en-GB">' +
    (supported ? referencePair(example.english,example.phrase) : esc('A/an refers to one item.')) + '</p></div><div><p class="in-builder-eyebrow">Full sentence</p><p class="in-builder-sentence">' + sentence +
    '</p><p class="learning-gloss" lang="en-GB">' + (supported ? referencePair(example.translation,example.sentence) : esc('This selection has no sentence to build.')) + '</p></div></div>';
  return grammarHTML('<div class="in-builder-example"' + attributes(example, active) + '>' + scene + blocks + result + '</div>');
}

function articleReason(example) {
  const {gender, number, beginning, type} = example;
  if (number === 'plural') return gender === 'feminine' ? 'Use ' + italian('le') + ' with feminine plural nouns, including before a vowel.' :
    beginning === 'consonant' ? 'Use ' + italian('i') + ' with masculine plural nouns beginning with most consonants.' : 'Use ' + italian('gli') + ' with masculine plural nouns beginning with a vowel or a special sound, such as s + a consonant.';
  if (type === 'indefinite') return gender === 'masculine' ? beginning === 'special' ? 'Use ' + italian('uno') + ' before s + a consonant in ' + italian('studente') + '. This pattern also includes z, gn and ps.' :
    'Use ' + italian('un') + ' with this masculine noun. It has no apostrophe, even before a vowel.' : beginning === 'vowel' ?
      'Use ' + italian('un’') + ' with a feminine noun beginning with a vowel. The apostrophe joins the article to the noun: ' + italian('un’azienda') + '.' : 'Use ' + italian('una') + ' with this feminine noun beginning with a consonant.';
  return beginning === 'vowel' ? 'Use ' + italian('l’') + ' before a vowel in the singular, for both masculine and feminine nouns.' :
    gender === 'feminine' ? 'Use ' + italian('la') + ' with this feminine singular noun, including s + a consonant.' : beginning === 'special' ?
      'Use ' + italian('lo') + ' before s + a consonant in ' + italian('studente') + '. This pattern also includes z, gn and ps.' : 'Use ' + italian('il') + ' with this masculine singular noun beginning with an ordinary consonant.';
}

export function renderFromGuide(value = {}, active = true) {
  const example = getFromExample(value);
  const content = example.supported ? '<p class="in-builder-mode-note"><strong>' + (example.joined ? 'Join ' + italian('da') + ' and the definite article.' : 'Keep ' + italian('da') + ' and the indefinite article separate.') +
    '</strong> ' + (example.joined ? 'Learn the complete joined spelling.' : 'There is still a space after ' + italian('da') + '.') + '</p><p class="in-builder-guide-formula">' + italian(example.formula) +
    '</p><p>' + articleReason(example) + '</p>' + (example.result.endsWith('’') ? '<p>Attach the apostrophe directly to the noun: ' + fromPhrase(example) + '.</p>' : '') :
    '<p><strong>There is no plural form of a/an.</strong> To say “from some”, one useful alternative is ' + italian(example.some) +
    '. Keep ' + italian('da') + ' separate from ' + italian(example.gender === 'masculine' ? 'alcuni' : 'alcune') + '.</p>';
  return grammarHTML('<div class="in-builder-guide-panel"' + attributes(example, active) + '>' + content +
    '<p class="in-builder-noun-note">Gender belongs to the noun. Changing gender or the starting sound selects a different example noun. The highlighted ending shows its singular or plural form.</p>' +
    '<p class="in-builder-noun-note">Check the first sound of the word immediately after the article. These examples place the noun there; an adjective can change the article choice.</p></div>');
}

function controls(key, label, options) {
  return '<fieldset class="in-builder-control in-builder-control-' + key + '"><legend>' + label + '</legend><div class="in-builder-switch" role="group" aria-label="Choose ' + label.toLowerCase() + '">' +
    options.map(([value, title, gloss]) => '<button type="button" data-from-' + key + '="' + value + '" aria-pressed="' + (fromDefaults[key] === value) + '"><span>' +
      (key === 'beginning' ? esc(title) : grammarLabel(value, title)) + '</span>' + (gloss ? '<span class="in-builder-choice-gloss">' + referencePair(gloss,{definite:'il / la',indefinite:'un / una'}[value]) + '</span>' : '') + '</button>').join('') + '</div></fieldset>';
}

export function renderFromBuilder() {
  const selections = allSelections(), defaults = stateKey(fromDefaults);
  return '<section class="reference-section from-builder-section" aria-labelledby="from-builder-title"><h3 id="from-builder-title">Build “from the” or “from a”</h3>' +
    '<p>Change one setting. Watch the article, joined form and noun ending in the same positions.</p><div class="in-builder from-builder" data-from-builder>' +
    '<div class="in-builder-toolbar"><p class="in-builder-eyebrow">Worked example</p><button type="button" class="in-builder-reset" data-from-reset>Reset example</button></div>' +
    '<div class="in-builder-controls">' + controls('gender','Gender',[['masculine','Masculine'],['feminine','Feminine']]) +
    controls('number','Number',[['singular','Singular'],['plural','Plural']]) +
    controls('type','Article type',[['definite','Definite','the'],['indefinite','Indefinite','a / an']]) +
    controls('beginning','Noun beginning',[['consonant','Consonant'],['special','s + consonant'],['vowel','Vowel']]) + '</div>' +
    '<div class="in-builder-stage" data-from-example>' + selections.map(value => renderFromExample(value,stateKey(value) === defaults)).join('') + '</div>' +
    '<p class="sr" data-from-announcement data-ui-managed-locale role="status" aria-live="polite" aria-atomic="true"></p>' +
    '<details class="in-builder-guide"><summary>Why this form?</summary><div data-from-guides>' + selections.map(value => renderFromGuide(value,stateKey(value) === defaults)).join('') + '</div></details></div></section>';
}

function selectionIn(widget) {
  return normaliseFromSelection(Object.fromEntries(Object.keys(choices).map(key => [key,widget.querySelector('[data-from-' + key + '][aria-pressed="true"]')?.getAttribute('data-from-' + key)])));
}

function refreshAnnouncement(widget, {silent=false} = {}) {
  const announcement=widget.querySelector('[data-from-announcement]');
  const action=announcement?.dataset.action;
  if(!action)return;
  const example=getFromExample(selectionIn(widget));
  const text=value=>window.ItalianReferenceLocale?.text(value) || value;
  announcement.setAttribute('aria-live',silent?'off':'polite');
  announcement.lang=window.ItalianUI?.language || 'en';
  announcement.textContent=text(action)+'. '+text(example.gender)+', '+text(example.number)+', '+text(example.type)+'. '+
    (example.supported ? example.formula+'. '+example.phrase+'. '+(window.ItalianUI?.language==='it' ? example.phrase : example.english)+'.' : text('A/an has no plural form. Use a definite article or an expression with some.'));
  if(silent)requestAnimationFrame(()=>{if(announcement.isConnected)announcement.setAttribute('aria-live','polite');});
}

function update(widget, value, label) {
  const example = getFromExample(value), key = stateKey(example);
  for (const dimension of Object.keys(choices)) {
    for (const button of widget.querySelectorAll('[data-from-' + dimension + ']')) button.setAttribute('aria-pressed',String(button.getAttribute('data-from-' + dimension) === example[dimension]));
  }
  for (const panel of widget.querySelectorAll('[data-from-state]')) {
    const active = panel.dataset.fromState === key;
    panel.dataset.active = String(active);
    panel.setAttribute('aria-hidden',String(!active));
    panel.toggleAttribute('inert',!active);
  }
  widget.querySelector('[data-from-announcement]').dataset.action=label;
  refreshAnnouncement(widget);
}

export function bindFromBuilder(root, signal) {
  window.addEventListener('italian-interface-language-changed',()=>{
    for(const widget of root.querySelectorAll('[data-from-builder]'))refreshAnnouncement(widget,{silent:true});
  },{signal});
  root.addEventListener('click',event => {
    const button = event.target.closest('[data-from-gender], [data-from-number], [data-from-type], [data-from-beginning], [data-from-reset], [data-from-show-definite]');
    if (!button || !root.contains(button)) return;
    const widget = button.closest('[data-from-builder]');
    if (!widget) return;
    if (button.hasAttribute('data-from-reset')) { update(widget,fromDefaults,'Example reset'); return; }
    const selection = selectionIn(widget);
    if (button.hasAttribute('data-from-show-definite')) {
      update(widget,{...selection,type:'definite'},'Article type changed');
      widget.querySelector('[data-from-type="definite"]').focus({preventScroll:true});
      return;
    }
    const key = Object.keys(choices).find(dimension => button.hasAttribute('data-from-' + dimension));
    const value = button.getAttribute('data-from-' + key);
    if (choices[key]?.includes(value) && selection[key] !== value) update(widget,{...selection,[key]:value},
      {gender:'Gender changed',number:'Number changed',type:'Article type changed',beginning:'Noun beginning changed'}[key]);
  },{signal});
}
