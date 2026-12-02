/* Laura's Numeri 20+ table, with separately authored pronunciation support.
 * The source columns, values and age models remain intact. No study state is written. */
import {escapeHTML as esc, grammarLabel, italian} from './grammar-reference-format.js?v=20261129stable1';
import {pronunciationGuide, referencePronunciationKey} from './reference-pronunciation.js?v=20261129phonetics1';

const DIPIN = 'https://www.canipa.net/lib/exe/fetch.php?media=docs:dipin_2026-03-15.pdf';
const frozenRows = rows => Object.freeze(rows.map(row => Object.freeze(row)));

// Exact values and column order of Numeri 20+.pdf, page 1.
export const numberReferenceRows = frozenRows([
  [21,'ventuno',10,'dieci',100,'cento',1000,'mille'],
  [22,'ventidue',20,'venti',200,'duecento',2000,'duemila'],
  [23,'ventitré',30,'trenta',300,'trecento',3000,'tremila'],
  [24,'ventiquattro',40,'quaranta',400,'quattrocento',4000,'quattromila'],
  [25,'venticinque',50,'cinquanta',500,'cinquecento',5000,'cinquemila'],
  [26,'ventisei',60,'sessanta',600,'seicento',6000,'seimila'],
  [27,'ventisette',70,'settanta',700,'settecento',7000,'settemila'],
  [28,'ventotto',80,'ottanta',800,'ottocento',8000,'ottomila'],
  [29,'ventinove',90,'novanta',900,'novecento',9000,'novemila'],
  [30,'trenta',100,'cento',1000,'mille',10000,'diecimila']
]);

// DìPIn (Canepari, 2026), printed pp.174–176, lists these forms. Its symbols
// are rendered here in conventional broad IPA. Secondary stress and vowel
// quality are retained; guides are derived approximations, not teacher audio.
const pronunciationRows = [
  [21,'ventuno','ven-TOO-noh','venˈtuno',174],
  [22,'ventidue','ven-tee-DOO-eh','ˌventiˈdue',174],
  [23,'ventitré','ven-tee-TREH','ˌventiˈtre',174],
  [24,'ventiquattro','ven-tee-KWAT-troh','ˌventiˈkwattro',174],
  [25,'venticinque','ven-tee-CHEEN-kweh','ˌventiˈtʃinkwe',174],
  [26,'ventisei','ven-tee-SEH-ee','ˌventiˈsɛi',174],
  [27,'ventisette','ven-tee-SET-teh','ˌventiˈsɛtte',174],
  [28,'ventotto','ven-TOT-toh','venˈtɔtto',174],
  [29,'ventinove','ven-tee-NOH-veh','ˌventiˈnɔve',174],
  [30,'trenta','TREN-tah','ˈtrenta',174],
  [10,'dieci','DYEH-chee','ˈdjɛtʃi',174],
  [20,'venti','VEN-tee','ˈventi',174],
  [40,'quaranta','kwah-RAN-tah','kwaˈranta',174],
  [50,'cinquanta','cheen-KWAN-tah','tʃinˈkwanta',174],
  [60,'sessanta','ses-SAN-tah','sesˈsanta',175],
  [70,'settanta','set-TAN-tah','setˈtanta',175],
  [80,'ottanta','ot-TAN-tah','otˈtanta',175],
  [90,'novanta','noh-VAN-tah','noˈvanta',175],
  [100,'cento','CHEN-toh','ˈtʃɛnto',175],
  [200,'duecento','doo-eh-CHEN-toh','dueˈtʃɛnto',175],
  [300,'trecento','treh-CHEN-toh','treˈtʃɛnto',175],
  [400,'quattrocento','kwat-troh-CHEN-toh','ˌkwattroˈtʃɛnto',175],
  [500,'cinquecento','cheen-kweh-CHEN-toh','ˌtʃinkweˈtʃɛnto',175],
  [600,'seicento','seh-ee-CHEN-toh','sɛiˈtʃɛnto',175],
  [700,'settecento','set-teh-CHEN-toh','ˌsɛtteˈtʃɛnto',175],
  [800,'ottocento','ot-toh-CHEN-toh','ˌɔttoˈtʃɛnto',175],
  [900,'novecento','noh-veh-CHEN-toh','ˌnɔveˈtʃɛnto',175],
  [1000,'mille','MEEL-leh','ˈmille',175],
  [2000,'duemila','doo-eh-MEE-lah','dueˈmila',175],
  [3000,'tremila','treh-MEE-lah','treˈmila',175],
  [4000,'quattromila','kwat-troh-MEE-lah','ˌkwattroˈmila',175],
  [5000,'cinquemila','cheen-kweh-MEE-lah','ˌtʃinkweˈmila',175],
  [6000,'seimila','seh-ee-MEE-lah','sɛiˈmila',176],
  [7000,'settemila','set-teh-MEE-lah','ˌsɛtteˈmila',176],
  [8000,'ottomila','ot-toh-MEE-lah','ˌɔttoˈmila',176],
  [9000,'novemila','noh-veh-MEE-lah','ˌnɔveˈmila',176],
  [10000,'diecimila','dyeh-chee-MEE-lah','ˌdjɛtʃiˈmila',176]
];

export const numberPronunciations = Object.freeze(Object.fromEntries(pronunciationRows.map(
  ([value,word,guide,ipa,page]) => [value,Object.freeze({word,guide,ipa,page,status:'derived',source:DIPIN})]
)));

export const numberAgeExamples = frozenRows([
  {id:'informal',title:'Ask one person informally',register:'informal',italian:'Quanti anni hai?',
    english:'How old are you?',literal:'How many years do you have?',
    guide:'KWAN-tee AN-nee EYE',ipa:'ˈkwanti ˈanni ai',status:'derived',source:DIPIN},
  {id:'formal',title:'Ask one person formally',register:'formal',italian:'Quanti anni ha?',
    english:'How old are you?',literal:'How many years do you have?',
    guide:'KWAN-tee AN-nee ah',ipa:'ˈkwanti ˈanni a',status:'derived',source:DIPIN},
  {id:'answer',title:'The answer in Laura’s sheet',italian:'Io ho trentaquattro (34) anni.',
    spoken:'Io ho trentaquattro anni.',english:'I am 34 years old.',literal:'I have 34 years.',
    guide:'EE-oh oh tren-tah-KWAT-troh AN-nee',ipa:'ˈio ɔ ˌtrentaˈkwattro ˈanni',status:'derived',source:DIPIN}
]);

export function numberWord(word) {
  let parts = esc(word);
  if (word === 'ventuno') parts = 'vent<span class="number-join">uno</span>';
  else if (word === 'ventotto') parts = 'vent<span class="number-join">otto</span>';
  else if (word === 'ventitré') parts = 'venti<span class="number-accent">tré</span>';
  else if (word === 'mille') parts = '<span class="number-thousand">mille</span>';
  else if (word.endsWith('cento')) parts = esc(word.slice(0,-5)) + '<span class="number-hundred">cento</span>';
  else if (word.endsWith('mila')) parts = esc(word.slice(0,-4)) + '<span class="number-thousand">mila</span>';
  return '<span class="number-word" lang="it" translate="no" data-ui-preserve-case>' + parts + '</span>';
}

function numbersKey() {
  return '<details class="grammar-colour-key" aria-label="Numbers colour key"><summary>' +
    '<span class="grammar-key-summary-label"><strong>Colour key</strong><span class="grammar-key-hint">Number patterns and formality</span></span></summary>' +
    '<div class="grammar-key-content"><div class="number-key-grid">' +
    '<p><strong class="number-join">uno / otto</strong><span>The joining part after the final vowel drops.</span></p>' +
    '<p><strong class="number-accent">tré</strong><span>The stressed, accented ending.</span></p>' +
    '<p><strong class="number-hundred">cento</strong><span>The repeated hundred part.</span></p>' +
    '<p><strong class="number-thousand">mille / mila</strong><span>The thousand forms.</span></p></div>' +
    '<p class="number-key-formality">' + grammarLabel('informal') + ' and ' + grammarLabel('formal') + ' label who you are speaking to.</p></div></details>';
}

function numberCell(value, word) {
  const record = numberPronunciations[value];
  if (!record || record.word !== word) throw new Error('Missing authored number pronunciation: ' + value);
  return '<td data-reference-number="' + value + '"><span class="number-value">' +
    value.toLocaleString('en-GB') + '</span>' + numberWord(word) + pronunciationGuide(record) + '</td>';
}

function numbersTable() {
  const columns = [['UNITÀ','21–30'],['DECINE','Tens'],['CENTINAIA','Hundreds'],['MIGLIAIA','Thousands']];
  return '<div class="reference-table-scroll number-table-scroll" role="region" aria-label="Laura’s four-column number table" tabindex="0">' +
    '<table class="number-reference-table"><caption>Numeri 10, 100, 1000 <span lang="en-GB">Numbers 10, 100, 1000</span></caption>' +
    '<thead><tr>' + columns.map(([heading,meaning]) => '<th scope="col"><span lang="it">' + heading + '</span><small>' + meaning + '</small></th>').join('') +
    '</tr></thead><tbody>' + numberReferenceRows.map(row => '<tr>' + [0,2,4,6].map(i => numberCell(row[i],row[i+1])).join('') + '</tr>').join('') +
    '</tbody></table></div><p class="number-scroll-hint">Scroll the table sideways to compare all four columns.</p>';
}

function numberPatterns() {
  const join = ending => '<p class="number-equation" lang="it" translate="no" data-ui-preserve-case><span>vent<del>i</del></span><span class="number-operator"> + </span><span class="number-join">' + ending +
    '</span><span class="number-operator"> = </span>' + numberWord('vent' + ending) + '</p>';
  return '<section class="reference-section" aria-labelledby="numbers-patterns"><h3 id="numbers-patterns">Number formation</h3>' +
    '<p>Use the repeated parts to read the whole number.</p><div class="number-pattern-grid">' +
    '<article><h4>Before one and eight</h4>' + join('uno') + join('otto') +
      '<p>The final ' + italian('i') + ' of ' + italian('venti') + ' disappears before ' + italian('uno') + ' and ' + italian('otto') + '.</p></article>' +
    '<article><h4>Keep the accent</h4><p class="number-equation" lang="it" translate="no" data-ui-preserve-case>venti <span class="number-operator"> + </span> tre <span class="number-operator"> = </span>' + numberWord('ventitré') + '</p>' +
      '<p>Stress the final syllable. Write ' + italian('tre') + ' on its own, but ' + numberWord('ventitré') + ' when it ends this compound number.</p></article>' +
    '<article><h4>Hundreds repeat</h4><p class="number-equation" lang="it" translate="no" data-ui-preserve-case>due <span class="number-operator"> + </span><span class="number-hundred">cento</span><span class="number-operator"> = </span>' + numberWord('duecento') + '</p>' +
      '<p>The <span class="number-hundred" lang="it" translate="no" data-ui-preserve-case>cento</span> part stays visible in the hundreds column.</p></article>' +
    '<article><h4>One thousand, more thousands</h4><p class="number-equation" lang="it" translate="no" data-ui-preserve-case>' + numberWord('mille') + '<span class="number-operator"> · </span>' + numberWord('duemila') + '</p>' +
      '<p>Use ' + numberWord('mille') + ' for 1,000, then <span class="number-thousand" lang="it" translate="no" data-ui-preserve-case>mila</span> in ' + numberWord('duemila') + ', ' + numberWord('tremila') + ' and the other multiples.</p></article>' +
    '</div></section>';
}

function ageModels() {
  return '<section class="reference-section" aria-labelledby="numbers-age"><h3 id="numbers-age">Asking someone’s age</h3>' +
    '<div class="number-age-grid">' + numberAgeExamples.map(row => '<article data-age-model="' + row.id + '"><h4>' + esc(row.title) + '</h4>' +
      (row.register ? '<p class="number-age-register">' + grammarLabel(row.register) + '</p>' : '') +
      '<p class="number-age-italian">' + italian(row.italian) + '</p><p class="number-age-meaning">' + esc(row.english) + '</p>' +
      '<p class="number-age-literal"><strong>Literally:</strong> ' + esc(row.literal) + '</p>' + pronunciationGuide(row) + '</article>').join('') +
    '</div><p class="number-age-tip">The ' + italian('h') + ' in ' + italian('hai') + ', ' + italian('ha') + ' and ' + italian('ho') + ' is silent. Keep the double ' + italian('nn') + ' in ' + italian('anni') + ' long.</p></section>';
}

export function renderNumbersReference() {
  return '<div class="numbers-reference" data-numbers-reference>' + numbersKey() + referencePronunciationKey() +
    '<p class="numbers-intro">Laura’s four-column number sheet, with its original number order and age examples. Pronunciation has been added below each number.</p>' +
    numbersTable() + numberPatterns() + ageModels() +
    '<nav class="number-related-links" aria-label="Related number practice"><a href="/study/study-sheets.html?mode=learn&amp;sheet=l6-number-patterns">Lesson 6: number patterns and writing practice</a>' +
    '<a href="/?page=visual-exercises&amp;activity=numbers">Match Italian numbers</a></nav>' +
    '<details class="grammar-sources"><summary>Course sheet and pronunciation sources</summary><div>' +
    '<p>The table headings, all ten rows and the age examples follow <strong>Numeri 20+.pdf, page 1</strong>, supplied for Lesson 6. The source highlights ' +
      italian('uno / otto') + ', ' + italian('tré') + ', ' + italian('cento') + ' and ' + italian('mille / mila') + '; this page keeps those distinctions with colours suited to the site.</p>' +
    '<p>The pattern explanations and pronunciation lines are added learning support. Broad IPA is adapted from the dictionary forms below; English-friendly lines are approximations derived from it. The age sentences combine those dictionary forms in clear, careful speech. Connected speech and regional pronunciation can vary.</p>' +
    '<ul><li><a href="' + esc(DIPIN) + '" target="_blank" rel="noopener noreferrer">Luciano Canepari: DìPIn (2026), number forms on pages 174–176</a></li>' +
    '<li><a href="https://www.treccani.it/vocabolario/venti/" target="_blank" rel="noopener noreferrer">Treccani: venti and its compounds</a></li>' +
    '<li><a href="https://www.treccani.it/vocabolario/ventitre/" target="_blank" rel="noopener noreferrer">Treccani: the accent in ventitré</a></li>' +
    '<li><a href="https://www.treccani.it/vocabolario/cento/" target="_blank" rel="noopener noreferrer">Treccani: cento</a></li>' +
    '<li><a href="https://www.treccani.it/vocabolario/mila/" target="_blank" rel="noopener noreferrer">Treccani: mille and mila</a></li></ul></div></details></div>';
}
