/* Six deterministic vocabulary sets for the existing article exercises.
 * Variant 0 preserves the original rounds' box/tile order, except the former
 * singular/plural text-matching round now asks for recall of a plural article.
 * New examples reuse the course vocabulary; no source lesson is rewritten. */
import {
  ARTICLE_NOUNS, ARTICLE_RULES, articleNounReview,
  renderArticleRowReview, renderArticleExamples
} from './visual-article-review.js?v=20261130review1';

export const ARTICLE_VARIANT_COUNT = 6;

function join(article,noun) {
  return article + (article.endsWith('’') ? '' : ' ') + noun;
}

function nounExample(key,article,number='singular',meaning='the') {
  const noun = ARTICLE_NOUNS[key];
  const gloss = noun[number + 'Meaning'];
  const prefix = meaning === 'a' ? (/^[aeiou]/i.test(gloss) ? 'an' : 'a') : meaning;
  return {italian:join(article,noun[number]),english:prefix + ' ' + gloss};
}

function finish(round,rows,examples,note,variant,variesNouns) {
  round.variant = variant;
  round.variesNouns = variesNouns;
  round.articleReview = {rows,examples,note};
  round.rowReview = rows.map((_,index) => renderArticleRowReview(round,index));
  round.examplesHTML = renderArticleExamples(round);
  return round;
}

function sortRound(id,title,task,groups,hint,number,articleType,variant,note) {
  const meaning = articleType === 'indefinite' ? 'a' : articleType === 'partitive' ? 'some' : 'the';
  const examples = groups.flatMap(([article,keys]) => keys.map(key => nounExample(key,article,number,meaning)));
  const round = {
    id,title,task,hint,boxes:groups.map(([article]) => article),boxLang:'it',many:true,
    tiles:groups.flatMap(([,keys],box) => keys.map(key => ({text:ARTICLE_NOUNS[key][number],meaning:ARTICLE_NOUNS[key][number + 'Meaning'],box}))),
    model:examples.map(example => example.italian).join(' · '),modelLang:'it'
  };
  const rows = groups.map(([,keys]) => ({entries:keys.map(key => articleNounReview(key,{number,articleType}))}));
  return finish(round,rows,examples,note,variant,true);
}

function matchingRound(id,title,task,pairs,hint,boxLang='it') {
  return {id,title,task,hint,boxLang,boxes:pairs.map(([box]) => box),
    tiles:pairs.map(([,text],box) => ({text,box})),
    model:pairs.map(([cue,text]) => cue + ' → ' + text).join(' · '),modelLang:boxLang};
}

function joinedRound(id,title,task,pairs,hint,articles,examples,note,variant,articleType='definite') {
  const round = matchingRound(id,title,task,pairs,hint);
  const rows = articles.map(article => ({entries:[{...ARTICLE_RULES[article],articleType}]}));
  return finish(round,rows,examples,note,variant,false);
}

const singularSets = [
  [['il',['telefono','libro']],['lo',['stivale']],['la',['macchina','porta']],['l’',['orologio','isola']]],
  [['il',['letto','tavolo']],['lo',['zaino']],['la',['sedia','scuola']],['l’',['albero','amica']]],
  [['il',['ponte','sapone']],['lo',['specchio']],['la',['casa','notte']],['l’',['amico','aula']]],
  [['il',['divano','fiore']],['lo',['studente']],['la',['nave','torre']],['l’',['albergo','onda']]],
  [['il',['parco','negozio']],['lo',['studio']],['la',['banca','cravatta']],['l’',['ufficio','acqua']]],
  [['il',['tavolo','sapone']],['lo',['stadio']],['la',['pasta','mela']],['l’',['aereo','aula']]]
];
const indefiniteSets = [
  [['un',['divano','aereo']],['uno',['specchio','stadio']],['una',['sedia','cravatta']],['un’',['aula','onda']]],
  [['un',['libro','albero']],['uno',['zaino','studente']],['una',['scuola','torre']],['un’',['amica','isola']]],
  [['un',['letto','amico']],['uno',['stivale','specchio']],['una',['casa','notte']],['un’',['aula','onda']]],
  [['un',['telefono','orologio']],['uno',['studio','stivale']],['una',['macchina','porta']],['un’',['isola','amica']]],
  [['un',['fiore','albergo']],['uno',['studente','stadio']],['una',['nave','torre']],['un’',['aula','onda']]],
  [['un',['parco','ufficio']],['uno',['zaino','studio']],['una',['banca','mela']],['un’',['amica','isola']]]
];
const pluralSets = [
  [['i',['telefono','fiore']],['gli',['orologio','stivale']],['le',['macchina','isola']]],
  [['i',['libro','letto']],['gli',['amico','zaino']],['le',['scuola','amica']]],
  [['i',['ponte','tavolo']],['gli',['albero','specchio']],['le',['notte','aula']]],
  [['i',['divano','negozio']],['gli',['aereo','studente']],['le',['porta','onda']]],
  [['i',['parco','sapone']],['gli',['albergo','studio']],['le',['nave','banca']]],
  [['i',['fiore','tavolo']],['gli',['ufficio','stadio']],['le',['sedia','mela']]]
];
const someSets = [
  [['dei',['divano','ponte']],['degli',['aereo','specchio']],['delle',['cravatta','aula']]],
  [['dei',['libro','tavolo']],['degli',['amico','zaino']],['delle',['scuola','amica']]],
  [['dei',['letto','telefono']],['degli',['albero','studente']],['delle',['torre','onda']]],
  [['dei',['telefono','fiore']],['degli',['orologio','stivale']],['delle',['macchina','isola']]],
  [['dei',['parco','negozio']],['degli',['albergo','studio']],['delle',['porta','banca']]],
  [['dei',['sapone','ponte']],['degli',['ufficio','stadio']],['delle',['sedia','notte']]]
];
const recallSets = [
  [['i',['telefono','fiore']],['gli',['albergo','stivale']],['le',['nave','isola']]],
  [['i',['libro','ponte']],['gli',['amico','zaino']],['le',['scuola','amica']]],
  [['i',['divano','letto']],['gli',['aereo','stadio']],['le',['torre','aula']]],
  [['i',['negozio','parco']],['gli',['orologio','studente']],['le',['sedia','casa']]],
  [['i',['tavolo','sapone']],['gli',['ufficio','studio']],['le',['macchina','notte']]],
  [['i',['telefono','fiore']],['gli',['albero','specchio']],['le',['porta','banca']]]
];
const foodSets = [
  [['del',['pane']],['dello',['zucchero']],['della',['pasta']],['dell’',['olio']]],
  [['del',['pane']],['dello',['zucchero']],['della',['pasta']],['dell’',['acqua']]],
  [['del',['pane']],['dello',['zucchero']],['della',['pasta']],['dell’',['olio','acqua']]]
];

function pluralRecallRound(variant) {
  const groups = recallSets[variant];
  const examples = groups.flatMap(([article,keys]) => keys.map(key => {
    const noun = ARTICLE_NOUNS[key];
    return {italian:noun.singular + ' → ' + join(article,noun.plural),
      english:noun.singularMeaning + ' → the ' + noun.pluralMeaning};
  }));
  const round = {
    id:'singular-to-plural',title:'Recall the plural article',
    task:'Each tile names one thing. Place it under the article for “the” that its plural needs.',
    hint:'Work out the gender, change the noun to plural in your head, then check its first sound before choosing the article.',
    boxes:groups.map(([article]) => article),boxLang:'it',many:true,
    tiles:groups.flatMap(([,keys],box) => keys.map(key => ({
      text:ARTICLE_NOUNS[key].singular,meaning:ARTICLE_NOUNS[key].singularMeaning,answerText:ARTICLE_NOUNS[key].plural,box
    }))),
    model:examples.map(example => example.italian).join(' · '),modelLang:'it'
  };
  const rows = groups.map(([,keys]) => ({entries:keys.map(key => articleNounReview(key,
    {number:'plural',sourceNumber:'singular',articleType:'definite'}))}));
  return finish(round,rows,examples,
    'The question tiles are singular. The completed phrases are plural: change the article and the noun together. An -e ending alone does not tell you the noun’s gender.',variant,true);
}

function fromARound(variant) {
  const sourcePairs = [['negozio','scuola'],['parco','banca'],['ufficio','aula'],
    ['albergo','isola'],['studio','scuola'],['ufficio','banca']];
  const [masculine,feminine] = sourcePairs[variant];
  const m = ARTICLE_NOUNS[masculine], f = ARTICLE_NOUNS[feminine];
  const indefiniteF = f.start === 'vowel' ? 'un’' : 'una';
  const indefiniteM = m.start === 'special' ? 'uno' : 'un';
  const definiteM = m.start === 'vowel' ? 'dall’' : m.start === 'special' ? 'dallo' : 'dal';
  const definiteF = f.start === 'vowel' ? 'dall’' : 'dalla';
  const aM = /^[aeiou]/i.test(m.singularMeaning) ? 'an' : 'a';
  const aF = /^[aeiou]/i.test(f.singularMeaning) ? 'an' : 'a';
  const pairs = [
    ['from ' + aM + ' ' + m.singularMeaning,'da ' + join(indefiniteM,m.singular)],
    ['from the ' + m.singularMeaning,join(definiteM,m.singular)],
    ['from ' + aF + ' ' + f.singularMeaning,'da ' + join(indefiniteF,f.singular)],
    ['from the ' + f.singularMeaning,join(definiteF,f.singular)]
  ];
  const round = matchingRound('from-a','Choose “from a” or “from the”',
    'Match each English phrase to the Italian phrase that gives the same source.',pairs,
    'Keep da separate before un or una. Da combines with the definite article in “from the”.','en');
  const rows = [masculine,masculine,feminine,feminine].map((key,index) =>
    ({entries:[articleNounReview(key,{articleType:index % 2 ? 'definite' : 'indefinite'})]}));
  return finish(round,rows,pairs.map(([english,italian]) => ({italian,english})),
    'Da stays separate from a/an: da un, da uno, da una, da un’. It joins the article for “the”: dal, dallo, dalla, dall’. Masculine un has no apostrophe, even before a vowel.',variant,true);
}

/** Whole phrase examples vary even when the contraction itself stays fixed. */
function contractionRounds(variant) {
  const diExamples = [
    [['pasta','della','singular'],['libro','dei','plural'],['studente','degli','plural'],['amico','degli','plural'],['mela','delle','plural']],
    [['pasta','della','singular'],['tavolo','dei','plural'],['aereo','degli','plural'],['zaino','degli','plural'],['amica','delle','plural']],
    [['pasta','della','singular'],['letto','dei','plural'],['specchio','degli','plural'],['albero','degli','plural'],['aula','delle','plural']],
    [['pasta','della','singular'],['fiore','dei','plural'],['orologio','degli','plural'],['stivale','degli','plural'],['isola','delle','plural']],
    [['pasta','della','singular'],['negozio','dei','plural'],['albergo','degli','plural'],['studio','degli','plural'],['banca','delle','plural']],
    [['pasta','della','singular'],['sapone','dei','plural'],['ufficio','degli','plural'],['stadio','degli','plural'],['notte','delle','plural']]
  ][variant].map(([key,article,number]) => nounExample(key,article,number,'some'));
  diExamples.push({italian:'Il prezzo della pasta.',english:'The price of the pasta. Here della means “of the”, not “some”.'});
  const inExamples = [
    [['parco','nel','singular'],['casa','nella','singular'],['ufficio','negli','plural'],['zaino','negli','plural'],['casa','nelle','plural']],
    [['negozio','nel','singular'],['scuola','nella','singular'],['albergo','negli','plural'],['studio','negli','plural'],['aula','nelle','plural']],
    [['libro','nel','singular'],['banca','nella','singular'],['aereo','negli','plural'],['stadio','negli','plural'],['scuola','nelle','plural']],
    [['negozio','nel','singular'],['casa','nella','singular'],['ufficio','negli','plural'],['studio','negli','plural'],['banca','nelle','plural']],
    [['parco','nel','singular'],['scuola','nella','singular'],['albergo','negli','plural'],['stadio','negli','plural'],['casa','nelle','plural']],
    [['libro','nel','singular'],['banca','nella','singular'],['aereo','negli','plural'],['zaino','negli','plural'],['aula','nelle','plural']]
  ][variant].map(([key,article,number]) => nounExample(key,article,number,'in the'));
  const suExamples = [
    [['libro','sul','singular'],['sedia','sulla','singular'],['albero','sull’','singular'],['isola','sull’','singular'],['libro','sui','plural']],
    [['tavolo','sul','singular'],['porta','sulla','singular'],['aereo','sull’','singular'],['onda','sull’','singular'],['letto','sui','plural']],
    [['letto','sul','singular'],['macchina','sulla','singular'],['albero','sull’','singular'],['isola','sull’','singular'],['tavolo','sui','plural']],
    [['ponte','sul','singular'],['nave','sulla','singular'],['aereo','sull’','singular'],['onda','sull’','singular'],['tavolo','sui','plural']],
    [['tavolo','sul','singular'],['sedia','sulla','singular'],['albero','sull’','singular'],['isola','sull’','singular'],['libro','sui','plural']],
    [['libro','sul','singular'],['porta','sulla','singular'],['aereo','sull’','singular'],['onda','sull’','singular'],['ponte','sui','plural']]
  ][variant].map(([key,article,number]) => nounExample(key,article,number,'on the'));
  const daExamples = [
    [['negozio','dal','singular'],['stadio','dallo','singular'],['scuola','dalla','singular'],['ufficio','dagli','plural'],['studio','dagli','plural']],
    [['parco','dal','singular'],['studio','dallo','singular'],['banca','dalla','singular'],['albergo','dagli','plural'],['stadio','dagli','plural']],
    [['ponte','dal','singular'],['zaino','dallo','singular'],['casa','dalla','singular'],['ufficio','dagli','plural'],['studio','dagli','plural']],
    [['negozio','dal','singular'],['studio','dallo','singular'],['banca','dalla','singular'],['albergo','dagli','plural'],['stadio','dagli','plural']],
    [['parco','dal','singular'],['stadio','dallo','singular'],['casa','dalla','singular'],['ufficio','dagli','plural'],['studio','dagli','plural']],
    [['ponte','dal','singular'],['studio','dallo','singular'],['scuola','dalla','singular'],['albergo','dagli','plural'],['stadio','dagli','plural']]
  ][variant].map(([key,article,number]) => nounExample(key,article,number,'from the'));
  return [
    joinedRound('di','Form the partitive with di','Match di and each definite article to the combined Italian form.',
      [['di + la','della'],['di + i','dei'],['di + gli','degli'],['di + le','delle']],
      'These forms can express “some”. With another meaning, the same spelling can mean “of the”.',
      ['la','i','gli','le'],diExamples,
      'For “some”, combine di with the matching article. Degli covers masculine vowels and special beginnings; delle covers every feminine plural. The same spelling can mean “of the” in another sentence.',variant,'partitive'),
    joinedRound('in','Build “in the”','Match in and each article to their combined form.',
      [['in + il','nel'],['in + la','nella'],['in + gli','negli'],['in + le','nelle']],
      'Use the definite article of the noun. The forms start with ne-.',
      ['il','la','gli','le'],inExamples,
      'Choose the article first, then join it to in. The start changes to ne-: il → nel, la → nella, gli → negli, le → nelle. Feminine nouns still use nella before s + consonant, as in nella scuola.',variant),
    joinedRound('su','Build “on the”','Match su and each article to their combined form.',
      [['su + il','sul'],['su + la','sulla'],['su + l’','sull’'],['su + i','sui']],
      'Keep the article for gender and number. The apostrophe stays in the form used before a singular vowel.',
      ['il','la','l’','i'],suExamples,
      'The noun still decides the article. Sull’ is singular and can be masculine or feminine: sull’albero and sull’isola. The apostrophe does not identify gender. Sui is masculine plural.',variant),
    joinedRound('da','Build “from the”','Match da and each definite article to the form meaning “from the”.',
      [['da + il','dal'],['da + lo','dallo'],['da + la','dalla'],['da + gli','dagli']],
      'The starting preposition is da. The article tells you whether to use the l, ll or gli form.',
      ['il','lo','la','gli'],daExamples,
      'Here da marks the source. Keep the noun’s gender and number when joining it to “the”. Dagli covers masculine plurals with a vowel or a special beginning, including s + consonant, z, gn and ps.',variant)
  ];
}

/** A fresh deterministic set. A stored integer variant can restore a draft. */
export function createArticleRounds(variant=0) {
  variant = Number.isFinite(Number(variant)) ? Math.trunc(Number(variant)) : 0;
  variant = ((variant % ARTICLE_VARIANT_COUNT) + ARTICLE_VARIANT_COUNT) % ARTICLE_VARIANT_COUNT;
  return [
    sortRound('definite','Choose the singular article for “the”',
      'Put each noun under its singular article meaning “the”.',singularSets[variant],
      'Look at gender first. A vowel and a start like st- can change the article.','singular','definite',variant,
      'Choose the gender first, then the first sound. Lo is masculine before special beginnings; feminine nouns use la before consonants, including s + consonant. L’ can be masculine or feminine.'),
    sortRound('indefinite','Choose the article for “a” or “an”',
      'Put each noun under the article that makes it mean “a” or “an”.',indefiniteSets[variant],
      variant === 0 ? 'Check gender before looking at the first sound. A vowel at the start does not always mean the article needs an apostrophe.' :
        'Check gender before looking at the first sound. A vowel at the start does not always mean the article needs an apostrophe.',
      'singular','indefinite',variant,
      'Un is masculine and has no apostrophe, including before a vowel. Uno goes before masculine special beginnings. Feminine nouns use una before consonants, including s + consonant, and can use un’ before a vowel.'),
    sortRound('plural-the','Choose the plural article for “the”','Sort the plural nouns under i, gli or le.',pluralSets[variant],
      'Start from the noun’s gender and singular article. Recall the corresponding plural article, checking vowels and special beginnings.','plural','definite',variant,
      'Masculine plurals use i before most consonants, and gli before vowels or special beginnings. Feminine plurals use le before every beginning. A feminine vowel does not change le to gli.'),
    sortRound('some-plural','Choose the plural article for “some”',
      'Use Laura’s group exercise. Put each plural noun under the article meaning “some”.',someSets[variant],
      'First decide which plural article would mean “the”. Then recall how it combines with the preposition used to express an unspecified quantity.','plural','partitive',variant,
      'For an unspecified number, i becomes dei, gli becomes degli, and le becomes delle. These partitive forms mean “some” here. They are useful when changing an a/an phrase to the plural.'),
    pluralRecallRound(variant),
    sortRound('some-food','Ask for some food','Put each food under the article that means an unspecified amount of it.',foodSets[variant % foodSets.length],
      variant === 0 ? 'Imagine ordering some bread, sugar, pasta or oil. Use the form that matches each noun.' :
        'Imagine ordering an unspecified amount. Choose the form using the food’s gender and first sound.',
      'singular','partitive',variant,
      'These are singular amounts, not plural items: del pane means some bread. Zucchero needs dello because it begins with z. Dell’ works with masculine olio and feminine acqua; the noun decides the gender.'),
    ...contractionRounds(variant),
    fromARound(variant)
  ];
}
