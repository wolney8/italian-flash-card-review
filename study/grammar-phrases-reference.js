/* Authored reference examples. Switching panels never changes course answers,
 * saved practice, or the lesson catalogue. */
import {escapeHTML as esc, grammarHTML, grammarLabel, grammarLegend,
  italian, nounForm} from './grammar-reference-format.js?v=20261129stable1';
import {pronunciationGuide, referencePronunciationKey} from './reference-pronunciation.js?v=20261129phonetics1';
import {phrasePronunciations, requestPronunciation, phrasePronunciationSources} from './phrases-pronunciation-data.js?v=20261129phonetics1';

const records = rows => Object.freeze(rows.map(row => Object.freeze(row)));

export const comeUses = records([
  {id:'how', label:'How?', title:'Ask how someone is', before:'', focus:'Come', after:' stai?',
    english:'How are you?', reply:'Sto bene.', replyEnglish:'I am well.',
    note:'Use this with one person informally. The formal question is Come sta? The verb changes; come stays the same.'},
  {id:'name', label:'Name', title:'Ask someone’s name', before:'', focus:'Come', after:' ti chiami?',
    english:'What is your name?', reply:'Mi chiamo Marco.', replyEnglish:'My name is Marco.',
    note:'The Italian wording asks how someone is called. Natural English uses “what” here. This does not make come a general replacement for “what”.'},
  {id:'description', label:'What is it like?', title:'Ask for a description or opinion', before:'', focus:'Com’è', after:' il caffè?',
    english:'What is the coffee like? / How is the coffee?', reply:'È buono.', replyEnglish:'It is good.',
    note:'Com’è is come + è. The apostrophe marks the omitted e in come; the accent belongs to è. This is a spelling change, not a verb form of come.'},
  {id:'role', label:'As a role', title:'Say what role someone has', before:'Lavoro ', focus:'come', after:' insegnante.',
    english:'I work as a teacher.', usage:'This names your actual professional role.',
    note:'Here come means “as”, in the role of. Use the whole pattern lavoro come + profession.'},
  {id:'comparison', label:'Like', title:'Make a comparison', before:'Sei ', focus:'come', after:' un fratello per me.',
    english:'You are like a brother to me.', usage:'This compares a relationship with a family relationship.',
    note:'Here come means “like” or “similar to”. It makes a comparison; it does not name a professional role.'},
  {id:'pardon', label:'Pardon?', title:'Ask someone to repeat', before:'', focus:'Come', after:', scusa? Puoi ripetere, per favore?',
    english:'Sorry, what did you say? Can you repeat, please?', usage:'Use this informal version with one person you address as tu.',
    note:'Come? can mean “Pardon?” when you did not hear. Adding scusa and a polite request makes the intention clearer. Use scusi and può for formal Lei.'}
]);

export const phraseModes = records([
  {id:'say', label:'Say it in Italian', start:'Come si dice', finish:'in italiano?',
    explanation:'Start with a word you know in English. Ask for its Italian equivalent. The reply gives the complete Italian word.'},
  {id:'meaning', label:'Ask the meaning', start:'Che cosa significa', finish:'?',
    explanation:'Start with an Italian word you have heard or read. Ask what it means. The reply below gives its English meaning.'},
  {id:'spell', label:'Ask the spelling', start:'Come si scrive', finish:'in italiano?',
    explanation:'Start with the Italian word. Ask how it is written. The reply uses Italian letter names, including any accent.'}
]);

export const phraseWords = records([
  {id:'bed', english:'bed', italian:'letto', spelling:'ELLE – E – TI – TI – O', letters:'L – E – T – T – O'},
  {id:'house', english:'house', italian:'casa', spelling:'CI – A – ESSE – A', letters:'C – A – S – A'},
  {id:'coffee', english:'coffee', italian:'caffè', spelling:'CI – A – EFFE – EFFE – E con accento grave', letters:'C – A – F – F – È'}
]);

export function getPhraseExample(mode = 'say', word = 'bed') {
  const chosenMode = phraseModes.find(row => row.id === mode) || phraseModes[0];
  const chosenWord = phraseWords.find(row => row.id === word) || phraseWords[0];
  const quote = chosenMode.id === 'say' ? chosenWord.english : chosenWord.italian;
  const question = chosenMode.start + ' “' + quote + '”' + (chosenMode.id === 'meaning' ? '?' : ' ' + chosenMode.finish);
  const answer = chosenMode.id === 'say' ? 'Si dice “' + chosenWord.italian + '”.' : chosenMode.id === 'meaning' ?
    '“' + chosenWord.italian[0].toUpperCase() + chosenWord.italian.slice(1) + '” significa “' + chosenWord.english + '”.' : 'Si scrive ' + chosenWord.spelling + '.';
  return Object.freeze({mode:chosenMode.id, word:chosenWord.id, state:chosenMode.id + '-' + chosenWord.id,
    start:chosenMode.start, finish:chosenMode.finish, quote, quoteLanguage:chosenMode.id === 'say' ? 'en' : 'it',
    italian:chosenWord.italian, english:chosenWord.english, question, answer,
    questionMeaning:chosenMode.id === 'say' ? 'How do you say “' + chosenWord.english + '” in Italian?' : chosenMode.id === 'meaning' ?
      'What does “' + chosenWord.italian + '” mean?' : 'How is “' + chosenWord.italian + '” spelt in Italian?',
    answerMeaning:chosenMode.id === 'say' ? 'You say “' + chosenWord.italian + '”.' : chosenMode.id === 'meaning' ?
      '“' + chosenWord.italian + '” means “' + chosenWord.english + '”.' : chosenWord.letters + (chosenWord.id === 'coffee' ? ' · the final E has a grave accent' : ''),
    explanation:chosenMode.explanation});
}

const questionWords = records([
  {id:'who', word:'Chi?', meaning:'Who?', question:'Chi è?', questionMeaning:'Who is it?', answer:'È Laura.', answerMeaning:'It is Laura.'},
  {id:'what', word:'Che cosa? / Cosa? / Che?', meaning:'What?', question:'Che cosa mangi?', questionMeaning:'What are you eating?', answer:'Mangio un panino.', answerMeaning:'I am eating a sandwich.'},
  {id:'where', word:'Dove?', meaning:'Where?', question:'Dove abiti?', questionMeaning:'Where do you live?', answer:'Abito a Napoli.', answerMeaning:'I live in Naples.'},
  {id:'origin', word:'Di dove? / Da dove?', meaning:'Where from?', question:'Di dove sei?', questionMeaning:'Where are you from?', answer:'Sono di Napoli.', answerMeaning:'I am from Naples.',
    extraQuestion:'Da dove vieni?', extraQuestionMeaning:'Where do you come from?', extraAnswer:'Vengo da Napoli.', extraAnswerMeaning:'I come from Naples.'},
  {id:'when', word:'Quando?', meaning:'When?', question:'Quando parti?', questionMeaning:'When are you leaving?', answer:'Parto domani.', answerMeaning:'I am leaving tomorrow.'},
  {id:'why', word:'Perché?', meaning:'Why?', question:'Perché studi italiano?', questionMeaning:'Why are you studying Italian?', answer:'Perché mi piace.', answerMeaning:'Because I like it.'},
  {id:'how', word:'Come?', meaning:'How?', question:'Come stai?', questionMeaning:'How are you?', answer:'Sto bene.', answerMeaning:'I am well.'},
  {id:'which', word:'Quale? / Quali?', meaning:'Which?', question:'Quale caffè preferisci?', questionMeaning:'Which coffee do you prefer?', answer:'Preferisco un espresso.', answerMeaning:'I prefer an espresso.'},
  {id:'quantity', word:'Quanto? / Quanta? / Quanti? / Quante?', meaning:'How much? / How many?', question:'Quanto costa il caffè?', questionMeaning:'How much does the coffee cost?', answer:'Costa due euro.', answerMeaning:'It costs two euros.'}
]);

const sources = records([
  {title:'Treccani: come and its different uses', url:'https://www.treccani.it/vocabolario/come/'},
  {title:'Treccani: question adverbs', url:'https://www.treccani.it/enciclopedia/avverbi-interrogativi_(La-grammatica-italiana)/'},
  {title:'Treccani: question adjectives', url:'https://www.treccani.it/enciclopedia/aggettivi-interrogativi_(La-grammatica-italiana)/'},
  {title:'Accademia della Crusca: qual è without an apostrophe', url:'https://accademiadellacrusca.it/it/consulenza/l-esatta-grafia-di-emqual-em/6'},
  {title:'Accademia della Crusca: written accents', url:'https://accademiadellacrusca.it/it/consulenza/vademecum-sull-accento-quando-indicarlo-e-dove-pronunciarlo/34'}
]);

const gloss = text => '<span class="learning-gloss" lang="en-GB">' + esc(text) + '</span>';
const pron = text => phrasePronunciations[text] ? pronunciationGuide(phrasePronunciations[text]) : '';
const focus = (text, language = 'it') => '<span class="phrase-focus" lang="' + language + '">' + esc(text) + '</span>';
const stateAttributes = (kind, state, active) => ' data-' + kind + '-state="' + state + '" data-active="' + active +
  '" aria-hidden="' + !active + '"' + (active ? '' : ' inert');

function phraseKey() {
  return grammarLegend().replace('</div></details>', '<p class="phrase-colour-note"><span class="phrase-focus">Focus word or phrase</span> is highlighted in terracotta. ' +
    'A dotted underline marks the <span class="phrase-slot">word you can replace</span>. Amber remains reserved for grammar endings.</p></div></details>');
}

function comeNote(row) {
  const notes = {
    how:'Use this with one person informally. The formal question is ' + italian('Come sta?') + '. The verb changes; ' + italian('come') + ' stays the same.',
    name:'The Italian wording asks how someone is called. Natural English uses “what” here. This does not make ' + italian('come') + ' a general replacement for “what”.',
    description:italian('Com’è') + ' is ' + italian('come + è') + '. The apostrophe marks the omitted ' + italian('e') + ' in ' + italian('come') + '; the accent belongs to ' + italian('è') + '. This is a spelling change, not a verb form of ' + italian('come') + '.',
    role:'Here ' + italian('come') + ' means “as”, in the role of. Use the whole pattern ' + italian('lavoro come') + ' + profession.',
    comparison:'Here ' + italian('come') + ' means “like” or “similar to”. It makes a comparison; it does not name a professional role.',
    pardon:italian('Come?') + ' can mean “Pardon?” when you did not hear. Adding ' + italian('scusa') + ' and a polite request makes the intention clearer. Use ' + italian('scusi') + ' and ' + italian('può') + ' for formal ' + italian('Lei') + '.'
  };
  return notes[row.id];
}

function comePanel(row) {
  return '<div class="come-example"' + stateAttributes('come', row.id, row.id === 'how') + '>' +
    '<div class="come-context"><p class="phrase-eyebrow">What you mean</p><h4>' + esc(row.title) + '</h4></div>' +
    '<div class="come-model"><div><p class="phrase-eyebrow">Italian example</p><p class="come-sentence" lang="it" translate="no" data-ui-preserve-case>' +
      esc(row.before) + focus(row.focus) + esc(row.after) + '</p>' + gloss(row.english) + pron(row.before + row.focus + row.after) + '</div><div><p class="phrase-eyebrow">' +
      (row.reply ? 'A possible reply' : 'In this situation') + '</p><p class="come-response">' + (row.reply ? italian(row.reply) : esc(row.usage)) + '</p>' +
      (row.reply ? gloss(row.replyEnglish) + pron(row.reply) : '') + '</div></div>' +
    '<div class="come-explanation"><p>' + comeNote(row) + '</p>' + (row.id === 'how' ? pron('Come sta?') : '') + '</div></div>';
}

function comeExplorer() {
  return '<section class="reference-section phrases-section" aria-labelledby="phrases-come"><h3 id="phrases-come">Uses of ' + italian('come') + '</h3>' +
    '<p>The sentence tells you what ' + italian('come') + ' means. Switch the situation and compare the Italian with natural English.</p>' +
    '<div class="phrase-widget" data-come-explorer><div class="phrase-toolbar"><p class="phrase-eyebrow">Choose the meaning</p><button type="button" class="phrase-reset" data-come-reset>Reset example</button></div>' +
    '<div class="phrase-switch come-switch" role="group" aria-label="Choose a use of come">' + comeUses.map(row => '<button type="button" data-come-use="' + row.id + '" aria-pressed="' +
      (row.id === 'how') + '">' + esc(row.label) + '</button>').join('') + '</div><div data-come-stage>' + comeUses.map(comePanel).join('') + '</div>' +
    '<p class="sr" role="status" aria-live="polite" aria-atomic="true" data-come-announcement></p></div>' +
    '<p class="grammar-reference-note">' + italian('Come') + ' does not conjugate. In ' + italian('Come stai?') + ' and ' + italian('Come sta?') + ', it is the verb that changes.</p></section>';
}

function quotedWord(example) {
  return '<span class="phrase-slot" data-ui-no-translate data-ui-preserve-case lang="' + example.quoteLanguage + '">“' + esc(example.quote) + '”</span>';
}

function questionMarkup(example) {
  return '<span lang="it" translate="no" data-ui-preserve-case>' + focus(example.start) + ' ' + quotedWord(example) + (example.mode === 'meaning' ? '?' : ' ' + esc(example.finish)) + '</span>';
}

function answerMarkup(example) {
  if (example.mode === 'meaning') return '<span lang="it" translate="no" data-ui-preserve-case>“' + esc(example.italian[0].toUpperCase() + example.italian.slice(1)) + '” significa ' +
    '<span class="phrase-english-word" lang="en" data-ui-no-translate data-ui-preserve-case>“' + esc(example.english) + '”</span>.</span>';
  return italian(example.answer);
}

function phrasePanel(example) {
  const sounds = requestPronunciation(example.mode,example.word);
  return '<div class="phrase-example"' + stateAttributes('phrase',example.state,example.state === 'say-bed') + '><div class="phrase-construction" role="group" aria-label="Question building blocks">' +
    '<article class="phrase-tile"><h4>Start</h4><p class="phrase-tile-word" lang="it" translate="no" data-ui-preserve-case>' + focus(example.start) + '</p><p class="phrase-tile-help">The question frame</p></article>' +
    '<article class="phrase-tile"><h4>Your word</h4><p class="phrase-tile-word">' + quotedWord(example) + '</p><p class="phrase-tile-help">' + (example.quoteLanguage === 'en' ? 'An English word' : 'An Italian word') + '</p></article>' +
    '<article class="phrase-tile"><h4>Finish</h4><p class="phrase-tile-word" lang="it" translate="no" data-ui-preserve-case>' + esc(example.finish) + '</p><p class="phrase-tile-help">' + (example.mode === 'meaning' ? 'End the question' : 'In Italian') + '</p></article></div>' +
    '<div class="phrase-result"><div><p class="phrase-eyebrow">Full question</p><p class="phrase-question">' + questionMarkup(example) + '</p>' + gloss(example.questionMeaning) + pronunciationGuide(sounds.question) +
    '</div><div><p class="phrase-eyebrow">A possible answer</p><p class="phrase-answer">' + answerMarkup(example) + '</p>' + gloss(example.answerMeaning) + pronunciationGuide(sounds.answer) + '</div></div></div>';
}

function requestBuilder() {
  const states = phraseModes.flatMap(mode => phraseWords.map(word => getPhraseExample(mode.id,word.id)));
  return '<section class="reference-section phrases-section" aria-labelledby="phrases-builder"><h3 id="phrases-builder">Build a useful request</h3>' +
    '<p>Choose what you need, then change the example word. Read the whole question and answer aloud.</p><div class="phrase-widget" data-phrase-builder>' +
    '<div class="phrase-toolbar"><p class="phrase-eyebrow">Three building blocks</p><button type="button" class="phrase-reset" data-phrase-reset>Reset example</button></div>' +
    '<fieldset class="phrase-control"><legend>What do you need?</legend><div class="phrase-switch" role="group" aria-label="Choose a useful request">' + phraseModes.map(row =>
      '<button type="button" data-phrase-mode="' + row.id + '" aria-pressed="' + (row.id === 'say') + '">' + esc(row.label) + '</button>').join('') + '</div></fieldset>' +
    '<fieldset class="phrase-control"><legend>Example word</legend><div class="phrase-switch" role="group" aria-label="Choose an example word">' + phraseWords.map(row =>
      '<button type="button" data-phrase-word="' + row.id + '" aria-pressed="' + (row.id === 'bed') + '"><span lang="en-GB">' + esc(row.english) + '</span>' + italian(row.italian) + '</button>').join('') + '</div></fieldset>' +
    '<div data-phrase-stage>' + states.map(phrasePanel).join('') + '</div><p class="sr" role="status" aria-live="polite" aria-atomic="true" data-phrase-announcement></p>' +
    '<details class="phrase-guide"><summary>Why this question?</summary><div data-phrase-guides>' + states.map(example => '<div class="phrase-guide-panel"' +
      stateAttributes('phrase',example.state,example.state === 'say-bed') + '><p>' + esc(example.explanation) + '</p><p>' +
      (example.mode === 'meaning' ? italian('Significa') + ' asks for meaning. ' + italian('Si scrive') + ' asks for spelling.' :
        example.mode === 'say' ? italian('Come si dice') + ' asks how a word is said in the other language.' :
        italian('Si scrive') + ' means “it is written” or “it is spelt”. ' + (example.word === 'coffee' ? 'Keep the final accent in ' + italian('caffè') + '.' : 'Say each Italian letter name in order.')) +
      '</p><p class="phrase-guide-note">These are three example words. Use the same frame for another word when speaking to someone.</p></div>').join('') + '</div></details></div></section>';
}

function questionTable() {
  return '<div class="table-wrap reference-table-scroll phrase-table-scroll" role="region" tabindex="0" aria-label="Question words and complete replies"><table class="reference-rule-table phrase-question-table" data-question-words>' +
    '<caption class="grammar-table-caption">Choose the information you need</caption><thead><tr><th scope="col">Question word</th><th scope="col">Ask</th><th scope="col">A possible reply</th></tr></thead><tbody>' +
    questionWords.map(row => '<tr data-question-word="' + row.id + '"><th scope="row">' + focus(row.word) + gloss(row.meaning) + pron(row.word) + '</th><td>' + italian(row.question) + gloss(row.questionMeaning) + pron(row.question) +
      (row.extraQuestion ? '<p class="phrase-extra-example">' + italian(row.extraQuestion) + '</p>' + gloss(row.extraQuestionMeaning) + pron(row.extraQuestion) : '') + '</td><td>' + italian(row.answer) + gloss(row.answerMeaning) + pron(row.answer) +
      (row.extraAnswer ? '<p class="phrase-extra-example">' + italian(row.extraAnswer) + '</p>' + gloss(row.extraAnswerMeaning) + pron(row.extraAnswer) : '') + '</td></tr>').join('') + '</tbody></table></div>';
}

function quantityForms() {
  const rows = [
    {word:'Quanto', ending:'o', gender:'masculine', number:'singular', noun:'pane', stem:'pan', nounEnding:'e', question:'pane c’è?', meaning:'How much bread is there?', answer:'C’è un chilo di pane.', answerMeaning:'There is a kilo of bread.'},
    {word:'Quanta', ending:'a', gender:'feminine', number:'singular', noun:'acqua', stem:'acqu', nounEnding:'a', question:'acqua c’è?', meaning:'How much water is there?', answer:'C’è un litro d’acqua.', answerMeaning:'There is a litre of water.'},
    {word:'Quanti', ending:'i', gender:'masculine', number:'plural', noun:'libri', stem:'libr', nounEnding:'i', question:'libri ci sono?', meaning:'How many books are there?', answer:'Ci sono tre libri.', answerMeaning:'There are three books.'},
    {word:'Quante', ending:'e', gender:'feminine', number:'plural', noun:'case', stem:'cas', nounEnding:'e', question:'case ci sono?', meaning:'How many houses are there?', answer:'Ci sono due case.', answerMeaning:'There are two houses.'}
  ];
  return '<div class="reference-note-grid phrase-quantity-grid">' + rows.map(row => '<article><h4>' + grammarLabel(row.gender) + ' · ' + grammarLabel(row.number) + '</h4>' +
    '<p class="phrase-model"><span class="phrase-inflected" lang="it" translate="no" data-ui-preserve-case><span class="noun-stem">Quant</span><span class="noun-ending">' + row.ending + '</span></span> ' +
      nounForm({stem:row.stem,ending:row.nounEnding,number:row.number,word:row.noun}) + italian(row.number === 'singular' ? ' c’è?' : ' ci sono?') + gloss(row.meaning) + '</p>' + pron(row.word + ' ' + row.question) +
    '<p>' + italian(row.answer) + gloss(row.answerMeaning) + '</p>' + pron(row.answer) + '</article>').join('') + '</div>';
}

function helpPhrases() {
  const pairs = [
    ['Get someone’s attention or apologise','Scusa.','Scusi.','Excuse me. / Sorry.'],
    ['Ask for repetition','Puoi ripetere, per favore?','Può ripetere, per favore?','Can you repeat, please?'],
    ['Ask for slower speech','Puoi parlare più lentamente, per favore?','Può parlare più lentamente, per favore?','Can you speak more slowly, please?']
  ];
  return '<section class="reference-section phrases-section" aria-labelledby="phrases-help"><h3 id="phrases-help">Keep the conversation going</h3><p>Choose the version for the person you are speaking to.</p>' +
    '<div class="table-wrap reference-table-scroll phrase-table-scroll" role="region" tabindex="0" aria-label="Informal and formal requests"><table class="reference-rule-table phrase-help-table"><caption class="grammar-table-caption">Useful requests with ' + italian('tu') + ' and formal ' + italian('Lei') + '</caption>' +
    '<thead><tr><th scope="col">You need to…</th><th scope="col">' + italian('Tu') + ' · ' + grammarLabel('informal') + '</th><th scope="col">' + italian('Lei') + ' · ' + grammarLabel('formal') + '</th></tr></thead><tbody>' +
    pairs.map(([purpose,tu,lei,meaning]) => '<tr><th scope="row">' + esc(purpose) + gloss(meaning) + '</th><td>' + italian(tu) + pron(tu) + '</td><td>' + italian(lei) + pron(lei) + '</td></tr>').join('') + '</tbody></table></div>' +
    '<div class="reference-note-grid"><article><h4>Something was unclear</h4><p>' + italian('Non ho capito.') + gloss('I did not understand.') + '</p>' + pron('Non ho capito.') + '</article>' +
    '<article><h4>You do not understand now</h4><p>' + italian('Non capisco.') + gloss('I do not understand.') + '</p>' + pron('Non capisco.') + '</article></div></section>';
}

export function renderPhrasesReference() {
  return grammarHTML('<div class="phrases-reference">' + phraseKey() + referencePronunciationKey() + '<p class="phrases-intro">' + italian('Come') +
    ' can ask “how”, describe a role or make a comparison. Question words tell the listener what information you need.</p>' + comeExplorer() + requestBuilder() +
    '<section class="reference-section phrases-section" aria-labelledby="phrases-questions"><h3 id="phrases-questions">Who, what, where, when, why and how</h3>' + questionTable() +
    '<div class="reference-note-grid phrase-pattern-notes"><article><h4>' + italian('Perché') + ': question and answer</h4><p>It asks “why” in a question and often introduces “because” in an answer. Keep the accent on ' + italian('é') + '.</p></article>' +
    '<article><h4>' + italian('Qual è?') + ': no apostrophe</h4><p>' + italian('Qual è il tuo nome?') + gloss('What is your name?') + '</p>' + pron('Qual è il tuo nome?') + '<p>Write ' + italian('qual è') +
    ' without an apostrophe. Compare ' + italian('com’è') + ', which has one.</p><p>' + italian('Quale') + ' is singular; ' + italian('quali') + ' is plural. These forms work with either gender: ' +
    italian('quale ') + nounForm({stem:'libr',ending:'o',number:'singular',word:'libro'}) + ' / ' + italian('quali ') + nounForm({stem:'libr',ending:'i',number:'plural',word:'libri'}) + '.</p>' + pron('quale libro / quali libri') + '</article></div></section>' +
    '<section class="reference-section phrases-section" aria-labelledby="phrases-quantity"><h3 id="phrases-quantity">How much or how many?</h3><p>Before a noun, ' + italian('quanto') +
    ' matches its gender and number. The endings help you see the link.</p>' + quantityForms() + '<p class="grammar-reference-note">For age, the Italian wording asks “How many years do you have?”</p>' +
    '<div class="reference-note-grid"><article><h4>Ask someone’s age</h4><p>' + italian('Quanti anni hai?') + gloss('How old are you?') + '</p>' + pron('Quanti anni hai?') + '</article>' +
    '<article><h4>A complete reply</h4><p>' + italian('Ho venticinque anni.') + gloss('I am twenty-five.') + '</p>' + pron('Ho venticinque anni.') + '</article></div></section>' + helpPhrases() +
    '<nav class="phrase-related-links" aria-label="Related lesson reference sheets"><a href="/study/study-sheets.html?mode=learn&amp;sheet=l6-useful-questions">Lesson 6: question words and useful phrases</a>' +
    '<a href="/study/study-sheets.html?mode=learn&amp;sheet=l6-greetings">Lesson 6: greetings and responses</a><a href="/study/study-sheets.html?mode=learn&amp;sheet=l8-wellbeing">Lesson 8: wellbeing and come</a>' +
    '<a href="/study/study-sheets.html?mode=learn&amp;sheet=l8-grammar-in-context">Lesson 8: come in context</a></nav>' +
    '<details class="reference-extra grammar-sources" data-grammar-source><summary>Course links and grammar sources</summary><p>The bed / letto requests and informal/formal repetition phrases come from the Lesson 6 material. ' +
    'The Lesson 8 sheets compare come for questions, roles and similarity. The other word choices and model replies here are added reference practice, not quotations from Laura’s documents.</p><ul>' +
    sources.map(row => '<li><a href="' + esc(row.url) + '" target="_blank" rel="noreferrer">' + esc(row.title) + '</a></li>').join('') + '</ul>' +
    '<h4>Pronunciation</h4><p>These are broad, careful-speech models assembled from dictionary forms. The English-friendly line is approximate; IPA retains vowel distinctions and consonant length. ' +
    'Natural speech may join words or strengthen a following consonant. The guide keeps word boundaries clear. Modern standard voiced s is shown in casa, cosa and scusa; unvoiced regional or traditional variants also occur. These are added learning guides, not Laura’s recorded pronunciation.</p><ul>' +
    phrasePronunciationSources.map(row => '<li><a href="' + esc(row.url) + '" target="_blank" rel="noreferrer">' + esc(row.title) + '</a></li>').join('') + '</ul></details></div>');
}

function activatePanels(widget, kind, state) {
  for (const panel of widget.querySelectorAll('[data-' + kind + '-state]')) {
    const active = panel.getAttribute('data-' + kind + '-state') === state;
    panel.dataset.active = String(active);
    panel.setAttribute('aria-hidden',String(!active));
    panel.toggleAttribute('inert',!active);
  }
}

export function bindPhrasesReference(root, signal) {
  root.addEventListener('click', event => {
    const button = event.target.closest('[data-come-use], [data-come-reset], [data-phrase-mode], [data-phrase-word], [data-phrase-reset]');
    if (!button || !root.contains(button)) return;
    const comeWidget = button.closest('[data-come-explorer]');
    if (comeWidget) {
      const id = button.hasAttribute('data-come-reset') ? 'how' : button.getAttribute('data-come-use');
      const row = comeUses.find(item => item.id === id);
      if (!row) return;
      for (const control of comeWidget.querySelectorAll('[data-come-use]')) control.setAttribute('aria-pressed',String(control.getAttribute('data-come-use') === id));
      activatePanels(comeWidget,'come',id);
      comeWidget.querySelector('[data-come-announcement]').textContent = (window.ItalianReferenceLocale?.text(row.title)||row.title) + '. ' + row.before + row.focus + row.after + ' ' + (window.ItalianReferenceLocale?.text(row.english)||row.english);
      return;
    }
    const widget = button.closest('[data-phrase-builder]');
    if (!widget) return;
    const reset = button.hasAttribute('data-phrase-reset');
    const mode = reset ? 'say' : button.getAttribute('data-phrase-mode') || widget.querySelector('[data-phrase-mode][aria-pressed="true"]')?.getAttribute('data-phrase-mode');
    const word = reset ? 'bed' : button.getAttribute('data-phrase-word') || widget.querySelector('[data-phrase-word][aria-pressed="true"]')?.getAttribute('data-phrase-word');
    const example = getPhraseExample(mode,word);
    for (const dimension of ['mode','word']) {
      for (const control of widget.querySelectorAll('[data-phrase-' + dimension + ']')) control.setAttribute('aria-pressed',String(control.getAttribute('data-phrase-' + dimension) === example[dimension]));
    }
    activatePanels(widget,'phrase',example.state);
    widget.querySelector('[data-phrase-announcement]').textContent = example.question + ' ' + example.answer;
  },{signal});
}
