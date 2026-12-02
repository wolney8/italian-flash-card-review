import {renderTopicTags} from './study-topic-tags.js?v=20261202nav1';
/* Permanent reference sheets share the course's existing catalogues and views.
 * Add a sheet here to expose it in both the sidebar and the reference catalogue. */
import {renderComparison} from './present-conjugation-comparison.js?v=20261126references1';
import './articles-guide-data.js';
import {escapeHTML as esc, grammarText, grammarLabel, grammarHTML, italian, nounForm,
  unchangedNoun, formation, grammarLegend} from './grammar-reference-format.js?v=20261129stable1';
import {articleMeanings, articleCombinations, inUsage, nounPatterns, nounExceptions,
  unchangedNouns, nounSpelling, articleNouns, grammarSources} from './grammar-reference-data.js?v=20261129stable1';
import {renderInBuilder} from './grammar-in-builder.js?v=20261129stable1';
import {renderFromReference} from './grammar-from-reference.js?v=20261129phrases1';
import {renderPhrasesReference} from './grammar-phrases-reference.js?v=20261129phonetics1';
import {renderNumbersReference} from './grammar-numbers-reference.js?v=20261129phonetics1';
import {renderSpellingReference, spellingAlphabet} from './grammar-spelling-reference.js?v=20261129phonetics1';

function table(headings, records, italianColumns = [], caption = 'Quick reference') {
  return '<div class="table-wrap reference-table-scroll" tabindex="0" role="region" aria-label="' + esc(caption) + '"><table class="reference-rule-table"><caption class="grammar-table-caption">' + esc(caption) + '</caption><thead><tr>' +
    headings.map(value => '<th scope="col">' + grammarText(value) + '</th>').join('') + '</tr></thead><tbody>' +
    records.map(row => '<tr>' + row.map((value, index) => {
      const tag = index ? 'td' : 'th';
      return '<' + tag + (index ? '' : ' scope="row"') + '>' + (italianColumns.includes(index) ? italian(value) : grammarText(value)) + '</' + tag + '>';
    }).join('') + '</tr>').join('') + '</tbody></table></div>';
}

function nounPhrase(phrase) {
  // All examples here are exact article + noun phrases from the reviewed data.
  // Only known final nouns are split; other source wording remains whole.
  const word = Object.keys(articleNouns).find(noun => phrase.endsWith(noun) &&
    (!phrase.slice(0, -noun.length) || /[ ’']$/.test(phrase.slice(0, -noun.length))));
  if (!word) return italian(phrase);
  const prefix = phrase.slice(0, -word.length);
  return '<span class="grammar-noun-phrase">' + italian(prefix) + nounForm({...articleNouns[word], word}) + '</span>';
}

function sourceNotes(keys) {
  return '<details class="reference-extra grammar-sources" data-grammar-source><summary>Grammar references</summary>' +
    '<p>Further explanations of the grammar patterns used in this sheet.</p><ul>' +
    keys.map(key => '<li><a href="' + esc(grammarSources[key].url) + '" target="_blank" rel="noreferrer">' + esc(grammarSources[key].title) + '</a></li>').join('') + '</ul></details>';
}

function articleTable(partitive = false) {
  const data = window.ItalianArticleGuide;
  const keys = partitive ? ['partitiveSingular', 'partitivePlural'] : ['definiteSingular', 'definitePlural', 'indefinite'];
  const headings = partitive ? ['Gender and beginning', 'Some: singular amount', 'Some: plural things'] : ['Gender and beginning', 'The: singular', 'The: plural', 'A / an: singular'];
  const caption = partitive ? 'Partitive articles: an amount or several things' : 'Definite and indefinite articles';
  return '<div class="table-wrap reference-table-scroll" tabindex="0" role="region" aria-label="' + caption + '"><table class="reference-rule-table"><caption class="grammar-table-caption">' + grammarText(caption) + '</caption><thead><tr>' +
    headings.map(heading => '<th scope="col">' + grammarText(heading) + '</th>').join('') + '</tr></thead><tbody>' +
    data.cases.map(row => '<tr><th scope="row">' + grammarText(row.gender) + '<small>' + esc(row.start) + '</small></th>' +
      keys.map(key => '<td><strong>' + italian(row[key]) + '</strong><small>' + nounPhrase(row.examples[key]) + '</small></td>').join('') + '</tr>').join('') +
    '</tbody></table></div>';
}

function formationTable(base) {
  const partitive = base === 'di';
  const caption = partitive ? 'How to form some: di + definite article' : 'How to form in the: in + definite article';
  return '<div class="table-wrap reference-table-scroll" tabindex="0" role="region" aria-label="' + esc(caption) + '">' +
    '<table class="reference-rule-table grammar-formation-table" data-formation-base="' + base + '"><caption class="grammar-table-caption">' + grammarText(caption) + '</caption>' +
    '<thead><tr><th scope="col">Choose the article</th><th scope="col">Join the words</th><th scope="col">Use the result</th></tr></thead><tbody>' +
    articleCombinations.map(row => {
      const result = partitive ? row.partitive : row.inside;
      const example = partitive ? row.partitiveExample : row.insideExample;
      const meaning = partitive ? row.partitiveMeaning : row.insideMeaning;
      return '<tr data-article="' + esc(row.article) + '"><th scope="row">' + italian(row.article) + '<small>' + grammarText(row.gender + ', ' + row.number) + '</small><small>' + esc(row.beginning) + '</small></th>' +
        '<td>' + formation({base, article:row.article, result, kind:partitive ? 'partitive' : 'preposition'}) + '</td>' +
        '<td>' + nounPhrase(example) + '<small class="learning-gloss" lang="en">' + esc(meaning) + '</small></td></tr>';
    }).join('') + '</tbody></table></div>';
}

function nounPhraseForm(record, number) {
  return '<span class="grammar-noun-phrase">' + italian(record.article + (record.article.endsWith('’') ? '' : ' ')) + nounForm({...record, number}) + '</span>';
}

function nounChanges(rows, caption) {
  return '<div class="table-wrap reference-table-scroll" tabindex="0" role="region" aria-label="' + esc(caption) + '"><table class="reference-rule-table grammar-noun-table"><caption class="grammar-table-caption">' + esc(caption) + '</caption>' +
    '<thead><tr><th scope="col">Gender and pattern</th><th scope="col">' + grammarText('Singular') + '</th><th scope="col">' + grammarText('Plural') + '</th></tr></thead><tbody>' +
    rows.map(row => '<tr><th scope="row">' + grammarText(row.gender) + '<small>' + grammarText(row.rule) + '</small></th>' +
      '<td>' + nounPhraseForm(row.singular, 'singular') + '</td><td>' + nounPhraseForm(row.plural, 'plural') + '<small class="learning-gloss" lang="en">' + esc(row.meaning) + '</small></td></tr>').join('') + '</tbody></table></div>';
}

function articleReference() {
  const data = window.ItalianArticleGuide;
  return grammarLegend() + '<section class="reference-section"><h3>Choose the meaning first</h3><div class="reference-note-grid">' +
    articleMeanings.map(row => '<article><h4>' + grammarLabel(row.type) + ': ' + esc(row.title) + '</h4><p>' + grammarText(row.explanation) + '</p><p>' + italian(row.example) + '<br><span class="learning-gloss" lang="en">' + esc(row.meaning) + '</span></p></article>').join('') + '</div></section>' +
    '<section class="reference-section"><h3>The, a and an</h3><p>Choose the noun’s gender and number, then check the starting sound of the word immediately after the article. In these examples that word is the noun. These article forms are selected from the table; they are not built by adding a noun ending.</p>' + articleTable() + '<p>Compare ' + italian('lo studente') + ' with ' + italian('il bravo studente') + ': the noun is still masculine and singular, but the next word starts differently.</p></section>' +
    '<section class="reference-section"><h3>Build “some” step by step</h3><ol class="grammar-steps"><li>Choose the definite article that would mean “the”.</li><li>Join ' + italian('di') + ' and that article using the exact spelling below.</li><li>Keep the noun singular for an amount, or use its plural for several countable things.</li></ol>' + formationTable('di') +
    '<p class="grammar-reference-note">The joined spelling changes: ' + italian('di + il = del') + ', not ' + italian('diil') + '. Learn each complete result.</p></section>' +
    '<section class="reference-section"><h3>Some: an amount or several things</h3>' + articleTable(true) + '</section>' +
    '<section class="reference-section"><h3>The same form can mean “of the”</h3><div class="reference-note-grid"><article><h4>' + grammarLabel('partitive') + ': some</h4><p>' + italian('Compro del pane.') + '<br><span class="learning-gloss" lang="en">I’m buying some bread.</span></p></article><article><h4>Preposition + article: of the</h4><p>' + italian('Il prezzo del pane.') + '<br><span class="learning-gloss" lang="en">The price of the bread.</span></p></article></div><p>The sentence tells you the job of ' + italian('del') + '. Its spelling alone does not tell you whether it means “some” or “of the”.</p></section>' +
    '<div class="reference-note-grid">' + data.notes.filter(note => !['Choose the meaning first','How partitives are formed','The sentence gives the meaning'].includes(note.title)).map(note => '<article><h3>' + esc(note.title) + '</h3><p>' + grammarText(note.text) + '</p></article>').join('') + '</div>' +
    '<p class="grammar-reference-note">See <a data-reference="noun-endings" href="' + referenceHref('noun-endings') + '">Noun endings</a> for ' + nounPhrase('il libro') + ' and ' + nounPhrase('i libri') + '. See <a data-reference="in-the" href="' + referenceHref('in-the') + '">In, the and in the</a> for ' + italian('in + il = nel') + '.</p>' +
    '<details class="reference-extra"><summary>Starting sounds and useful exceptions</summary>' +
      table(['Beginning', 'Example', 'Reminder'], data.specialStarts.map(row => [row.start, row.example, row.note]), [1], 'Article choices for starting sounds') + '</details>' + sourceNotes(['definite','indefinite','partitive','joined']);
}

function inTheReference() {
  return grammarLegend() + renderInBuilder() +
    '<section class="reference-section"><h3>All seven joined forms</h3><p>These are called ' + italian('preposizioni articolate') + ': a preposition joined to a definite article. Choose the article to match the noun’s gender and number, then check the starting sound of the next word.</p>' + formationTable('in') +
    '<p class="grammar-reference-note">Before a vowel, keep the apostrophe attached: ' + italian('nell’ufficio') + '. In the plural, use the complete forms ' + italian('negli uffici') + ' and ' + italian('nelle aule') + '.</p></section>' +
    '<section class="reference-section"><h3>When to use each pattern</h3><div class="reference-note-grid">' +
    inUsage.map(row => '<article><h4>' + grammarText(row.title) + '</h4><p>' + grammarText(row.rule) + '</p>' + row.examples.map(example => '<p>' + italian(example.italian) + '<br><span class="learning-gloss" lang="en">' + esc(example.english) + '</span></p>').join('') + '</article>').join('') + '</div></section>' +
    '<section class="reference-section"><h3>Learn place expressions as a phrase</h3><p>' + italian('In cucina') + ' already means “in the kitchen”. Do not add an article just because English uses “the”. Familiar expressions, the place name and the surrounding words all affect the Italian choice.</p>' +
    table(['Italian', 'English', 'Pattern'], [['in Italia','in Italy','in without an article'],['nel Regno Unito','in the United Kingdom','in + il'],['negli Stati Uniti','in the United States','in + gli']], [0], 'Country names do not all follow one article rule') + '</section>' +
    '<section class="reference-section"><h3>“In the” and “in some” are different</h3><p>' + italian('Nei libri') + ' is ' + italian('in + i libri') + ': “in the books”. It is not formed from ' + italian('in + dei') + '.</p><p>For a clear way to say “in some books”, use ' + italian('in alcuni libri') + '. Compare ' + italian('dei libri') + ' (“some books”) with ' + italian('nei libri') + ' (“in the books”).</p></section>' +
    '<p class="grammar-reference-note">Review <a data-reference="articles" href="' + referenceHref('articles') + '">Articles</a> if you are unsure which form of “the” to choose.</p>' + sourceNotes(['in','joined','definite','indefinite','partitive','placeExpressions','countryNames']);
}

function nounReference() {
  return grammarLegend() + '<section class="reference-section"><h3>Change the noun and its article</h3><p>Singular means one; plural means more than one. The nouns in these examples keep their gender. Learn each noun with its article, because the final letter alone does not reliably tell you the gender.</p><p>The green letters show the word stem. Amber marks the grammatical ending in these examples. The singular and plural column labels tell you which form you are reading.</p>' + nounChanges(nounPatterns, 'Common noun ending patterns') + '</section>' +
    '<section class="reference-section"><h3>Useful gender exceptions</h3><p>The common endings are patterns, not a test that proves a noun’s gender.</p>' + nounChanges(nounExceptions, 'Learn these nouns with their articles') + '</section>' +
    '<section class="reference-section"><h3>Sometimes the noun does not change</h3><p>The article shows the number even when the noun is unchanged. There is no added plural ending to colour in these examples.</p>' +
    '<div class="table-wrap reference-table-scroll" tabindex="0" role="region" aria-label="Nouns with an unchanged plural"><table class="reference-rule-table grammar-noun-table"><caption class="grammar-table-caption">Unchanged noun forms</caption><thead><tr><th scope="col">Why it stays the same</th><th scope="col">' + grammarText('Singular') + '</th><th scope="col">' + grammarText('Plural') + '</th></tr></thead><tbody>' +
    unchangedNouns.map(row => '<tr><th scope="row">' + grammarText(row.gender) + '<small>' + esc(row.reason) + '</small></th><td><span class="grammar-noun-phrase">' + italian(row.singularArticle + (row.singularArticle.endsWith('’') ? '' : ' ')) + unchangedNoun(row.word,'singular') + '</span></td><td><span class="grammar-noun-phrase">' + italian(row.pluralArticle + ' ') + unchangedNoun(row.word,'plural') + '</span><small class="learning-gloss" lang="en">' + esc(row.meaning) + '</small></td></tr>').join('') + '</tbody></table></div></section>' +
    '<section class="reference-section"><h3>Watch the spelling as well as the ending</h3><p>In ' + italian('amiche') + ', ' + italian('h') + ' keeps the hard c sound and ' + italian('e') + ' is the plural ending. A spelling-support letter is shown separately from the grammatical ending.</p>' + nounChanges(nounSpelling, 'Spelling changes and word-specific plurals') + '</section>' +
    '<p class="grammar-reference-note">Use these patterns alongside <a data-reference="articles" href="' + referenceHref('articles') + '">Articles</a>. An unfamiliar noun may have an irregular plural: learn the complete word rather than guessing from its last letter.</p>' + sourceNotes(['plurals','spelling']);
}

// These are the same quick-reference explanations already used in Practice.
const quickReferences = {
  articles: () => articleTable() + '<p>' + esc(window.ItalianArticleGuide.notes.find(note => note.title === 'An amount of something').text) + '</p>',
  'noun-endings': () => '<p>Change the article and the noun together: ' + nounPhrase('il libro') + ' → ' + nounPhrase('i libri') +
    '. A noun’s final letter does not always tell you its gender.</p><p>Some nouns stay the same: ' + italian('il caffè → i caffè') +
    '. The article shows whether you mean one or several.</p><p><a data-reference="noun-endings" href="' + referenceHref('noun-endings') +
    '">Open the noun endings reference</a></p>',
  spelling: () => {
    const example = spellingAlphabet.find(row => row.letter === 'R');
    return '<p>Use the Italian letter name: ' + italian(example.letter) + ' → ' + italian(example.name) +
      '. To make the letter clear, add Laura’s code word: ' + italian(example.phrase) +
      '.</p><p>Keep double consonants in letter names such as ' + italian('elle') + ' and ' + italian('erre') +
      '.</p><p><a data-reference="spelling" href="' + referenceHref('spelling') + '">Open the alphabet and spelling reference</a></p>';
  },
  sounds: () => table(['Spelling', 'First sound', 'Try saying'], [
    ['ce, ci', 'ch in chip', 'cena, cinema'], ['che, chi', 'k in key', 'che, chi'],
    ['ge, gi', 'j in jam', 'gelato, giro'], ['ghe, ghi', 'g in go', 'ghepardo, ghisa']
  ], [0, 2]) + '<p>Before <b>e</b> or <b>i</b>, an <b>h</b> keeps c and g hard. Before <b>a, o, u</b>, c and g are normally hard already.</p>',
  prepositions: () => table(['Base', 'il', 'lo', 'la', 'l’', 'i', 'gli', 'le'], [
    ['in', 'nel', 'nello', 'nella', 'nell’', 'nei', 'negli', 'nelle'],
    ['su', 'sul', 'sullo', 'sulla', 'sull’', 'sui', 'sugli', 'sulle'],
    ['da', 'dal', 'dallo', 'dalla', 'dall’', 'dai', 'dagli', 'dalle']
  ], [0, 1, 2, 3, 4, 5, 6, 7]) + '<p>These joined forms are called <i lang="it">preposizioni articolate</i>. For “from a”, keep <i lang="it">da</i> separate, as in <i lang="it">da una scuola</i>.</p><p><a data-reference="in-the" href="' + referenceHref('in-the') + '">How to form and use in the</a> · <a data-reference="from-the" href="' + referenceHref('from-the') + '">How to form and use from a / from the</a></p>',
  questions: () => table(['English', 'Italian'], [
    ['Who?', 'Chi?'], ['What?', 'Che cosa? / Cosa?'], ['Where?', 'Dove?'],
    ['When?', 'Quando?'], ['Why?', 'Perché?'], ['How?', 'Come?']
  ], [1]) + '<p><i lang="it">Come si dice … in italiano?</i> means “How do you say … in Italian?” <i lang="it">Che cosa significa …?</i> means “What does … mean?”</p>',
  objects: () => '<p><b>Anna mangia una mela.</b> Anna eats what? An apple. <i lang="it">Una mela</i> is the direct object. This use of <i lang="it">mangiare</i> is transitive.</p><p><b>Anna dorme in cucina.</b> Anna is sleeping. Where? In the kitchen. <i lang="it">In cucina</i> gives a place. <i lang="it">Dormire</i> is intransitive.</p><p><b>Anna mangia.</b> You can leave the food unspoken. <i lang="it">Mangiare</i> can still take an object.</p>'
};

/** Randomness belongs to the controller, so rerenders and history stay stable. */
export function chooseReferenceVerb(verbs,current='',random=Math.random) {
  const names = [...new Set((Array.isArray(verbs) ? verbs : []).map(verb =>
    typeof verb === 'string' ? verb : verb?.name).filter(name => typeof name === 'string' && name.length))];
  if (!names.length) return '';
  const alternatives = names.filter(name => name !== current);
  const candidates = alternatives.length ? alternatives : names;
  const draw = Number(random());
  const index = Number.isFinite(draw) ? Math.max(0,Math.min(candidates.length - 1,Math.floor(draw * candidates.length))) : 0;
  return candidates[index];
}

function referenceVerbs() {
  const records = typeof window === 'undefined' ? [] : window.ItalianVerbReference?.verbs || window.ItalianDailyVerbs?.verbs || [];
  for (const verb of records) window.ItalianReferenceLocale?.registerVerb(verb);
  return [...records].sort((a,b) => a.name.localeCompare(b.name,'it'));
}

function verbReference(name) {
  const verbs = referenceVerbs();
  const selected = verbs.find(verb => verb.name === name) || verbs[0];
  return '<div class="reference-verb-controls"><label class="reference-verb-picker" for="practice-reference-verb">Choose a verb' +
    '<select id="practice-reference-verb">' + verbs.map(verb => '<option data-ui-preserve-case value="' + esc(verb.name) + '"' + (verb.name === selected.name ? ' selected' : '') + '>' + esc(verb.name) + ' (' + esc(verb.meaning) + ')</option>').join('') + '</select></label>' +
    '<button type="button" class="secondary reference-random-verb" data-reference-random>Choose a random verb</button></div>' +
    '<div id="practice-reference-verb-body">' + window.ItalianVerbReferenceView.render(selected) + '</div>';
}

export const referenceSheets = Object.freeze([
  {id: 'verb-endings', title: 'Regular verb endings', description: 'Compare -ARE, -ERE and -IRE across all six present-tense forms.', render: () => renderComparison(window.ItalianDailyVerbs.verbs)},
  {id: 'verb-forms', title: 'Verb forms and uses', description: 'Choose any course verb for its full present-tense table and examples.', render: ({verb}) => verbReference(verb)},
  {id: 'articles', title: 'Articles', description: 'Choose the, a or an, and build some from di + a definite article.', render: articleReference},
  {id: 'in-the', title: 'In, the and in the', description: 'Build nel, nello, nell’, nella, nei, negli and nelle, then choose when to use them.', render: inTheReference},
  {id: 'from-the', title: 'From a, from the', description: 'Build da + articles and compare where you are from, where you live and where you work.', render: renderFromReference},
  {id: 'noun-endings', title: 'Noun endings', description: 'See singular and plural endings, article changes, spelling support and useful exceptions.', render: nounReference},
  {id: 'sounds', title: 'C and G sounds', description: 'Compare ce, ci, che, chi, ge, gi, ghe and ghi.', render: () => quickReferences.sounds()},
  {id: 'spelling', title: 'Italian alphabet and spelling', description: 'Say the letter names, use Laura’s town code words and spell a name with pronunciation support.', render: renderSpellingReference},
  {id: 'useful-phrases', title: 'Useful phrases and questions', description: 'Ask for help, choose a question word and explore how come changes meaning in a sentence.', render: renderPhrasesReference},
  {id: 'numbers', title: 'Numbers', description: 'Keep Laura’s four-column number sheet to hand, with coloured patterns, age phrases and pronunciation.', render: renderNumbersReference}
].map(Object.freeze));

export const referenceFor = id => referenceSheets.find(sheet => sheet.id === id);
export const referenceHref = (id, verb = '') => '?page=today&tab=practice&reference=' + encodeURIComponent(id) + (id === 'verb-forms' && verb ? '&verb=' + encodeURIComponent(verb) : '');
export const renderQuickReference = topic => grammarHTML(quickReferences[topic]?.() || '');

const referencePracticeTargets = Object.freeze({
  'verb-endings': {topic:'verbs',group:'regular',focus:'ending',description:'Practise all six forms of regular -ARE, -ERE and -IRE verbs.'},
  'verb-forms': {topic:'verbs',description:'Practise the displayed verb across all six forms and its uses.'},
  articles: {topic:'articles',description:'Recall the, a/an and some in singular and plural phrases.'},
  'in-the': {topic:'prepositions',focus:'in',description:'Build all seven joined forms of in + the.'},
  'from-the': {topic:'prepositions',focus:'from',description:'Practise from a/an and all seven joined forms of from the.'},
  'noun-endings': {topic:'noun-endings',description:'Change complete noun phrases between singular and plural.'},
  sounds: {topic:'sounds',description:'Choose the sound and spelling of C and G.'},
  spelling: {topic:'spelling',description:'Recall Italian letter names and Laura’s spelling code words.'},
  'useful-phrases': {topic:'questions',description:'Recall question words and useful classroom requests.'},
  numbers: {href:'?page=visual-exercises&activity=numbers',description:'Match Italian numbers to digits and practise ages.'}
});

export function referencePracticeLink(id,{verb=''}={}) {
  const target = Object.hasOwn(referencePracticeTargets,id) ? referencePracticeTargets[id] : null;
  if (!target) return null;
  const label = 'Practise this topic';
  if (target.href) return {href:target.href,label,description:target.description};
  const selected = id === 'verb-forms' ? referenceVerbs().find(item => item.name === verb) : null;
  const query = new URLSearchParams({page:'today',tab:'practice',topic:target.topic,
    focus:target.focus || 'all',family:'all',group:target.group || 'all',verb:selected?.name || 'all'});
  return {href:'?' + query.toString(),label,description:selected
    ? 'Practise ' + selected.name + ' across all six forms and its uses.' : target.description};
}

export function renderPracticeCTA(id,options={}) {
  const link = referencePracticeLink(id,options);
  if (!link) return '';
  return '<nav class="reference-practice-cta" aria-label="Practise this reference">' +
    '<a class="reference-practice-button primary" data-reference-practice="' + esc(id) + '" href="' + esc(link.href) +
    '" aria-label="Practise ' + esc(referenceFor(id).title) + '">' + esc(link.label) + '</a>' +
    '<p>' + esc(link.description) + '</p></nav>';
}

export function renderReference(id, options = {}) {
  if (id === 'all') return '<div class="practice-reference-catalogue">' + referenceSheets.map(sheet =>
    '<a class="practice-reference-card" data-reference="' + sheet.id + '" href="' + esc(referenceHref(sheet.id)) + '"><strong>' + esc(sheet.title) + '</strong><span>' + esc(sheet.description) + '</span>' + renderTopicTags(sheet.id) + '<span class="reference-card-action">Open reference</span></a>'
  ).join('') + '</div>';
  const sheet = referenceFor(id);
  if (!sheet) return '';
  if (id === 'verb-forms') {
    const verbs = referenceVerbs();
    const selected = verbs.find(verb => verb.name === options.verb) || verbs[0];
    options = {...options,verb:selected?.name || ''};
  }
  return grammarHTML(renderPracticeCTA(id,options) + sheet.render(options));
}
