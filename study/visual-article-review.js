/* Authored vocabulary and pure presentation for article-exercise reviews.
 * Vocabulary comes from the existing visual rounds, Lesson 6 pluralRows,
 * Lesson 8 articleFamilies and grammar-reference-data.js. These helpers do
 * not change the source lessons, saved answers or progress.
 * Rules checked against Treccani's determinativi, indeterminativi,
 * articolo-partitivo and preposizioni-prontuario reference entries. */
import {escapeHTML, grammarLabel, italian, nounForm} from './grammar-reference-format.js?v=20261129stable1';

function freeze(value) {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

// Gender and beginning are authored, never guessed from a noun's last letter.
// A feminine special beginning still uses la / una: la scuola, una scuola.
const nounRows = [
  ['telefono','telefoni','masculine','consonant','phone','phones'],
  ['libro','libri','masculine','consonant','book','books'],
  ['stivale','stivali','masculine','special','boot','boots'],
  ['macchina','macchine','feminine','consonant','car','cars'],
  ['porta','porte','feminine','consonant','door','doors'],
  ['orologio','orologi','masculine','vowel','clock','clocks'],
  ['isola','isole','feminine','vowel','island','islands'],
  ['divano','divani','masculine','consonant','sofa','sofas'],
  ['aereo','aerei','masculine','vowel','aeroplane','aeroplanes'],
  ['specchio','specchi','masculine','special','mirror','mirrors'],
  ['stadio','stadi','masculine','special','stadium','stadiums'],
  ['sedia','sedie','feminine','consonant','chair','chairs'],
  ['cravatta','cravatte','feminine','consonant','tie','ties'],
  ['aula','aule','feminine','vowel','classroom','classrooms'],
  ['onda','onde','feminine','vowel','wave','waves'],
  ['fiore','fiori','masculine','consonant','flower','flowers'],
  ['ponte','ponti','masculine','consonant','bridge','bridges'],
  ['nave','navi','feminine','consonant','ship','ships'],
  ['albergo','alberghi','masculine','vowel','hotel','hotels'],
  ['pane',null,'masculine','consonant','bread',null],
  ['zucchero',null,'masculine','special','sugar',null],
  ['pasta',null,'feminine','consonant','pasta',null],
  ['olio',null,'masculine','vowel','oil',null],
  ['acqua',null,'feminine','vowel','water',null],
  ['scuola','scuole','feminine','special','school','schools'],
  ['amico','amici','masculine','vowel','male friend','male friends'],
  ['amica','amiche','feminine','vowel','female friend','female friends'],
  ['casa','case','feminine','consonant','house','houses'],
  ['zaino','zaini','masculine','special','backpack','backpacks'],
  ['studente','studenti','masculine','special','student','students'],
  ['parco','parchi','masculine','consonant','park','parks'],
  ['ufficio','uffici','masculine','vowel','office','offices'],
  ['notte','notti','feminine','consonant','night','nights'],
  ['sapone','saponi','masculine','consonant','soap','soaps'],
  ['letto','letti','masculine','consonant','bed','beds'],
  ['torre','torri','feminine','consonant','tower','towers'],
  ['albero','alberi','masculine','vowel','tree','trees'],
  ['tavolo','tavoli','masculine','consonant','table','tables'],
  ['negozio','negozi','masculine','consonant','shop','shops'],
  ['studio','studi','masculine','special','studio','studios'],
  ['banca','banche','feminine','consonant','bank','banks'],
  ['mela','mele','feminine','consonant','apple','apples']
];

export const ARTICLE_NOUNS = freeze(Object.fromEntries(nounRows.map(
  ([singular,plural,gender,start,singularMeaning,pluralMeaning]) => [singular,
    {singular,plural,gender,start,singularMeaning,pluralMeaning}]
)));

// Only the authored recall pairs have morphology here. Every part
// is checked against the complete word by nounForm; nothing is inferred from
// an arbitrary noun. The h in alberghi / amiche supports spelling, while
// amici changes the c sound without h. Stadio uses the -io → -i pattern.
export const ARTICLE_RECALL_NOUN_FORMS = freeze({
  telefono: {singular:{stem:'telefon',ending:'o'},plural:{stem:'telefon',ending:'i'}},
  fiore: {singular:{stem:'fior',ending:'e'},plural:{stem:'fior',ending:'i'}},
  albergo: {singular:{stem:'alberg',ending:'o'},plural:{stem:'alberg',spelling:'h',ending:'i'}},
  stivale: {singular:{stem:'stival',ending:'e'},plural:{stem:'stival',ending:'i'}},
  nave: {singular:{stem:'nav',ending:'e'},plural:{stem:'nav',ending:'i'}},
  isola: {singular:{stem:'isol',ending:'a'},plural:{stem:'isol',ending:'e'}},
  libro: {singular:{stem:'libr',ending:'o'},plural:{stem:'libr',ending:'i'}},
  ponte: {singular:{stem:'pont',ending:'e'},plural:{stem:'pont',ending:'i'}},
  amico: {singular:{stem:'amic',ending:'o'},plural:{stem:'amic',ending:'i'}},
  zaino: {singular:{stem:'zain',ending:'o'},plural:{stem:'zain',ending:'i'}},
  scuola: {singular:{stem:'scuol',ending:'a'},plural:{stem:'scuol',ending:'e'}},
  amica: {singular:{stem:'amic',ending:'a'},plural:{stem:'amic',spelling:'h',ending:'e'}},
  divano: {singular:{stem:'divan',ending:'o'},plural:{stem:'divan',ending:'i'}},
  letto: {singular:{stem:'lett',ending:'o'},plural:{stem:'lett',ending:'i'}},
  aereo: {singular:{stem:'aere',ending:'o'},plural:{stem:'aere',ending:'i'}},
  stadio: {singular:{stem:'stad',ending:'io'},plural:{stem:'stad',ending:'i'}},
  torre: {singular:{stem:'torr',ending:'e'},plural:{stem:'torr',ending:'i'}},
  aula: {singular:{stem:'aul',ending:'a'},plural:{stem:'aul',ending:'e'}},
  negozio: {singular:{stem:'negoz',ending:'io'},plural:{stem:'negoz',ending:'i'}},
  parco: {singular:{stem:'parc',ending:'o'},plural:{stem:'parc',spelling:'h',ending:'i'}},
  orologio: {singular:{stem:'orolog',ending:'io'},plural:{stem:'orolog',ending:'i'}},
  studente: {singular:{stem:'student',ending:'e'},plural:{stem:'student',ending:'i'}},
  sedia: {singular:{stem:'sedi',ending:'a'},plural:{stem:'sedi',ending:'e'}},
  casa: {singular:{stem:'cas',ending:'a'},plural:{stem:'cas',ending:'e'}},
  tavolo: {singular:{stem:'tavol',ending:'o'},plural:{stem:'tavol',ending:'i'}},
  sapone: {singular:{stem:'sapon',ending:'e'},plural:{stem:'sapon',ending:'i'}},
  ufficio: {singular:{stem:'uffic',ending:'io'},plural:{stem:'uffic',ending:'i'}},
  studio: {singular:{stem:'stud',ending:'io'},plural:{stem:'stud',ending:'i'}},
  macchina: {singular:{stem:'macchin',ending:'a'},plural:{stem:'macchin',ending:'e'}},
  notte: {singular:{stem:'nott',ending:'e'},plural:{stem:'nott',ending:'i'}},
  albero: {singular:{stem:'alber',ending:'o'},plural:{stem:'alber',ending:'i'}},
  specchio: {singular:{stem:'specch',ending:'io'},plural:{stem:'specch',ending:'i'}},
  porta: {singular:{stem:'port',ending:'a'},plural:{stem:'port',ending:'e'}},
  banca: {singular:{stem:'banc',ending:'a'},plural:{stem:'banc',spelling:'h',ending:'e'}}
});

const rule = (genders,number,starts,startDetail) =>
  ({genders,number,starts,...(startDetail ? {startDetail} : {})});

export const ARTICLE_RULES = freeze({
  il: rule(['masculine'],'singular',['consonant'],'Most consonants'),
  lo: rule(['masculine'],'singular',['special']),
  'l’': rule(['masculine','feminine'],'singular',['vowel']),
  la: rule(['feminine'],'singular',['consonant'],'Any consonant'),
  i: rule(['masculine'],'plural',['consonant'],'Most consonants'),
  gli: rule(['masculine'],'plural',['vowel','special']),
  le: rule(['feminine'],'plural',['any']),
  un: rule(['masculine'],'singular',['consonant','vowel']),
  uno: rule(['masculine'],'singular',['special']),
  una: rule(['feminine'],'singular',['consonant'],'Any consonant'),
  'un’': rule(['feminine'],'singular',['vowel'])
});

const START = freeze({
  vowel: {label:'Vowel',detail:'A vowel sound at the beginning of the noun.'},
  special: {label:'s + consonant, z, gn, ps…',detail:'Special beginnings include s + consonant, z, gn, ps, x and consonant-sound i or y. Masculine nouns use lo / uno / gli; feminine nouns keep la / una / le.'},
  consonant: {label:'Consonant',detail:'For masculine il / un / i, most consonants, including s + a vowel. Feminine la / una also work before s + consonant and z.'},
  any: {label:'Any beginning',detail:'Feminine plural le / delle / nelle apply before vowels and consonants, including special beginnings.'}
});

/** A known noun's tags, with an explicit output number for plural recall. */
export function articleNounReview(key, {number='singular',articleType='definite',sourceNumber} = {}) {
  const noun = ARTICLE_NOUNS[key];
  if (!noun) throw new TypeError('Unknown article-review noun: ' + key);
  if (!['singular','plural'].includes(number) || (number === 'plural' && !noun.plural)) {
    throw new TypeError('No authored noun form for ' + key + ': ' + number);
  }
  const word = noun[number];
  return {
    nounKey:key,
    noun:sourceNumber ? noun[sourceNumber] + ' → ' + word : word,
    genders:[noun.gender],number,articleType,starts:[noun.start],
    ...(sourceNumber ? {sourceNumber} : {})
  };
}

function startTag(kind, entry) {
  const start = START[kind];
  if (!start) return '';
  const label = entry.starts.length === 1 && entry.startDetail
    ? entry.startDetail
    : kind === 'consonant' && !entry.noun ? 'Most consonants' : start.label;
  return '<span class="visual-start" data-start="' + kind + '" title="' + escapeHTML(start.detail) + '">' + escapeHTML(label) + '</span>';
}

function reviewNoun(entry) {
  const parts = entry.sourceNumber && ARTICLE_RECALL_NOUN_FORMS[entry.nounKey];
  const noun = parts && ARTICLE_NOUNS[entry.nounKey];
  if (!parts?.[entry.sourceNumber] || !parts?.[entry.number] ||
      entry.noun !== noun[entry.sourceNumber] + ' → ' + noun[entry.number]) {
    return escapeHTML(entry.noun);
  }
  return nounForm({...parts[entry.sourceNumber],number:entry.sourceNumber,word:noun[entry.sourceNumber]}) +
    ' → ' + nounForm({...parts[entry.number],number:entry.number,word:noun[entry.number]});
}

/** The generated round supplies authored metadata; all text is escaped here. */
export function renderArticleRowReview(round, boxIndex) {
  if (!Number.isInteger(boxIndex) || boxIndex < 0) return '';
  const row = round?.articleReview?.rows?.[boxIndex];
  if (!row) return '';
  return row.entries.map(entry => {
    const genders = entry.genders.map(gender => grammarLabel(gender)).join(' or ');
    const number = entry.sourceNumber
      ? grammarLabel(entry.sourceNumber) + ' → ' + grammarLabel(entry.number)
      : grammarLabel(entry.number);
    return '<div class="visual-row-review-entry">' +
      (entry.noun ? '<span class="visual-row-review-noun learning-it" lang="it">' + reviewNoun(entry) + '</span>' : '') +
      '<span class="visual-row-review-tags">' + genders + ' ' + number + ' ' +
      grammarLabel(entry.articleType) + ' ' + entry.starts.map(kind => startTag(kind,entry)).join(' or ') +
      '</span></div>';
  }).join('');
}

/** Complete Italian phrases and their English meanings, never bare endings. */
export function renderArticleExamples(round) {
  const examples = round?.articleReview?.examples;
  if (!examples?.length) return '';
  return '<ul class="visual-example-list" role="list">' + examples.map(example =>
    '<li class="visual-example">' + italian(example.italian) +
    '<span class="learning-gloss" lang="en-GB">' + escapeHTML(example.english) + '</span></li>'
  ).join('') + '</ul>';
}
