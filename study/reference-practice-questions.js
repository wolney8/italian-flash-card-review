/* Daily recall drawn from the same checked records as the reference sheets.
 * Existing lesson questions and progress identifiers are never rewritten. */
import {nounPatterns, nounExceptions, unchangedNouns, nounSpelling, grammarSources}
  from './grammar-reference-data.js?v=20261129stable1';
import {spellingAlphabet, extraSpellingLetters}
  from './grammar-spelling-reference.js?v=20261129phonetics1';
import {escapeHTML, grammarLabel, grammarText, italian, nounForm, unchangedNoun}
  from './grammar-reference-format.js?v=20261129stable1';
import {pronunciationGuide} from './reference-pronunciation.js?v=20261129phonetics1';
import {ARTICLE_NOUNS, ARTICLE_RECALL_NOUN_FORMS}
  from './visual-article-review.js?v=20261130review1';

export const referencePracticeTopics = Object.freeze([
  Object.freeze({id:'noun-endings',title:'Noun endings',
    description:'Change singular and plural phrases. Practise common endings, spelling changes and nouns that stay the same.'}),
  Object.freeze({id:'spelling',title:'Italian alphabet and spelling',
    description:'Recall Italian letter names and Laura’s spelling code words. Check the pronunciation after each answer.'})
]);

const phrase = form => form.article + (form.article.endsWith('’') ? '' : ' ') + form.word;
const plainId = word => word.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const it = (text,label) => ({text,lang:'it',...(label ? {label} : {})});
const en = (text,label) => ({text,lang:'en',...(label ? {label} : {})});

const additionalNounKeys = Object.freeze([
  'telefono','fiore','albergo','stivale','nave','isola','ponte','zaino',
  'scuola','divano','letto','aereo','stadio','torre','aula'
]);
function checkedNounPair(key) {
  const noun = ARTICLE_NOUNS[key], forms = ARTICLE_RECALL_NOUN_FORMS[key];
  const singularArticle = noun.start === 'vowel' ? 'l’' : noun.gender === 'feminine' ? 'la' : noun.start === 'special' ? 'lo' : 'il';
  const pluralArticle = noun.gender === 'feminine' ? 'le' : noun.start === 'consonant' ? 'i' : 'gli';
  const rule = forms.plural.spelling
    ? 'For this noun, add h to keep the hard sound before the plural ending.'
    : 'For this noun, the singular ending -' + forms.singular.ending + ' becomes -' + forms.plural.ending + ' in the plural.';
  return {
    gender:noun.gender,meaning:noun.singularMeaning + ' / ' + noun.pluralMeaning,rule,
    singular:{...forms.singular,article:singularArticle,word:noun.singular},
    plural:{...forms.plural,article:pluralArticle,word:noun.plural},
    sourceFile:'visual-article-review.js'
  };
}

// The reference explicitly supplies each stem, ending, spelling letter and
// complete word. Unchanged nouns get no invented ending or stem.
const nounPairs = [
  ...nounPatterns,
  ...nounExceptions,
  ...unchangedNouns.map(row => ({gender:row.gender,meaning:row.meaning,rule:row.reason,unchanged:true,
    singular:{article:row.singularArticle,word:row.word},
    plural:{article:row.pluralArticle,word:row.word}})),
  ...nounSpelling,
  ...additionalNounKeys.map(checkedNounPair)
];

function colouredNounPhrase(pair,number) {
  const form = pair[number];
  return '<span class="grammar-noun-phrase">' +
    italian(form.article + (form.article.endsWith('’') ? '' : ' ')) +
    (pair.unchanged ? unchangedNoun(form.word,number) : nounForm({...form,number,word:form.word})) + '</span>';
}

function nounQuestions() {
  return nounPairs.flatMap(pair => ['plural','singular'].map(number => {
    const sourceNumber = number === 'plural' ? 'singular' : 'plural';
    const from = phrase(pair[sourceNumber]), answer = phrase(pair[number]);
    const rule = pair.rule || '';
    const meanings = pair.meaning.split(' / ');
    const nounMeaning = meanings[sourceNumber === 'singular' ? 0 : 1];
    const targetMeaning = meanings[number === 'singular' ? 0 : 1];
    const meaningChange = 'the ' + nounMeaning + ' → the ' + targetMeaning;
    // A bare unchanged word cannot show whether the learner chose one or many.
    const answers = pair.unchanged ? [] : [pair[number].word];
    if (answer.includes('’')) answers.push(answer.replaceAll('’',"'"));
    const instruction = pair.unchanged
      ? 'Write the whole ' + number + ' phrase. Include the article; the noun itself stays the same.'
      : 'Write the whole ' + number + ' phrase, including the article. The complete noun is also accepted.';
    const explanation = from + ' → ' + answer + ' (' + meaningChange + '). ' + rule + ' The noun remains ' + pair.gender + '.';
    return {
      id:'noun-endings-' + plainId(pair.singular.word) + '-to-' + number,
      practiceWord:pair.singular.word,
      type:'text',skill:'whole',answerLang:'it',task:instruction,
      practiceLevel:pair.unchanged || nounExceptions.includes(pair) || nounSpelling.includes(pair) || pair.plural.spelling ? 'challenge' : 'easy',
      stimulus:[it(from,sourceNumber === 'singular' ? 'Singular' : 'Plural'),en(nounMeaning,'Meaning')],
      answer,answers,
      hint:pair.unchanged ? 'Change the article to show ' + number + '. Keep every letter and accent in the noun.' :
        'The noun is ' + pair.gender + '. Change both its article and its ending; watch for a spelling-support h.',
      explanation,
      explanationHTML:'<div class="reference-practice-explanation"><p class="reference-practice-pair">' +
        colouredNounPhrase(pair,sourceNumber) + ' → ' + colouredNounPhrase(pair,number) + '</p>' +
        '<p><span class="learning-gloss" lang="en-GB">' + escapeHTML(meaningChange) + '</span></p><p>' +
        grammarLabel(pair.gender) + ' · ' + grammarLabel(sourceNumber) + ' → ' + grammarLabel(number) +
        ' · ' + grammarLabel('definite') + '</p><p>' + grammarText(rule) + '</p></div>',
      source:{kind:'reference',label:'Noun endings reference',file:pair.sourceFile || 'grammar-reference-data.js',
        url:pair.unchanged || !pair.plural.spelling ? grammarSources.plurals.url : grammarSources.spelling.url}
    };
  }));
}

// These variants are explicitly named in the spelling reference. Code-word
// questions keep Laura's chosen word; they do not guess alternative towns.
const letterAlternatives = Object.freeze({
  V:Object.freeze(['vi']), K:Object.freeze(['kappa']), Y:Object.freeze(['i greca'])
});

function spellingQuestions() {
  return [...spellingAlphabet,...extraSpellingLetters].flatMap(row => {
    const alternatives = letterAlternatives[row.letter] || [];
    const alternativeNote = alternatives.length ? 'Also accepted: ' + alternatives.join(' / ') + '.' : '';
    const common = {type:'text',skill:'whole',answerLang:'it',
      source:{kind:'reference',label:'Laura’s alphabet and spelling reference',
        file:'grammar-spelling-reference.js',pronunciation:row.source}};
    const nameQuestion = {
      ...common,id:'spelling-letter-' + row.letter.toLowerCase(),practiceLevel:'easy',
      task:'Write the Italian name of this letter. Say it aloud as you write.',
      stimulus:[it(row.letter,'Letter')],answer:row.name,answers:[...alternatives],
      hint:'Use the Italian letter name from the alphabet sheet. Keep any double consonants.',
      explanation:row.letter + ' is called ' + row.name + '. ' + alternativeNote,
      explanationHTML:'<div class="reference-practice-explanation"><p>' + italian(row.letter) +
        ' → ' + italian(row.name) + '</p>' + pronunciationGuide({guide:row.nameGuide,ipa:row.nameIpa,
          status:row.status,source:row.source}) +
        (alternativeNote ? '<p>' + escapeHTML(alternativeNote) + '</p>' : '') + '</div>'
    };
    const codeAlternatives = alternatives.map(name => name + ' di ' + row.word);
    const codeNote = codeAlternatives.length ? 'Also accepted: ' + codeAlternatives.join(' / ') + '.' : '';
    const codeQuestion = {
      ...common,id:'spelling-code-' + row.letter.toLowerCase(),practiceLevel:'challenge',
      task:'Write the full spelling phrase: the Italian letter name, di, and Laura’s code word.',
      stimulus:[it(row.letter,'Letter')],answer:row.phrase,answers:codeAlternatives,
      hint:'Say the letter name first. Recall Laura’s code word beginning with that letter, then join the two parts with di.',
      explanation:row.phrase + ' identifies ' + row.letter + '. Name the letter first, then add di and the code word. ' + codeNote,
      explanationHTML:'<div class="reference-practice-explanation"><p>' + italian(row.phrase) +
        '</p><p><span class="learning-gloss" lang="en-GB">' + escapeHTML(row.letter + ' as in ' + row.word + '.') +
        '</span></p>' + pronunciationGuide({guide:row.guide,ipa:row.ipa,status:row.status,source:row.source}) +
        (codeNote ? '<p>' + escapeHTML(codeNote) + '</p>' : '') + '</div>'
    };
    return [nameQuestion,codeQuestion];
  });
}

/** Return fresh questions, so caller-side grading never mutates source data. */
export function referencePracticeExercises(topic) {
  const id = typeof topic === 'string' ? topic : topic?.id;
  if (id === 'noun-endings') return nounQuestions();
  if (id === 'spelling') return spellingQuestions();
  return [];
}
