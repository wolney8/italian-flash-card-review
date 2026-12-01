#!/usr/bin/env node
'use strict';
// Grading boundaries and source fidelity for the two added daily recall banks.
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const root = path.resolve(__dirname,'..');
const moduleURL = name => pathToFileURL(path.join(root,'study',name)).href;
const normal = value => String(value).normalize('NFC').toLocaleLowerCase('it').replace(/[‘’]/g,"'")
  .replace(/[.!?]+$/g,'').trim().replace(/\s+/g,' ');
const plain = html => html.replace(/<[^>]*>/g,'').replace(/&#39;/g,"'").replace(/&amp;/g,'&');

async function main() {
  global.window = {};
  for (const name of ['daily-verbs.js','verb-reference-view.js','verb-reference-v1.js','typed-answer-policy.js','daily-phrases.js']) {
    await import(moduleURL(name));
  }
  const [bank,library,source,spelling,articleSource] = await Promise.all([
    import(moduleURL('reference-practice-questions.js')),
    import(moduleURL('practice-reference-library.js')),
    import(moduleURL('grammar-reference-data.js')),
    import(moduleURL('grammar-spelling-reference.js')),
    import(moduleURL('visual-article-review.js'))
  ]);
  await import(moduleURL('daily-patterns.js'));
  const sourceSnapshot = () => JSON.stringify({patterns:source.nounPatterns,exceptions:source.nounExceptions,
    unchanged:source.unchangedNouns,spelling:source.nounSpelling,letters:spelling.spellingAlphabet,extra:spelling.extraSpellingLetters,
    articleNouns:articleSource.ARTICLE_NOUNS,articleForms:articleSource.ARTICLE_RECALL_NOUN_FORMS});
  const before = sourceSnapshot();
  const nounRows = bank.referencePracticeExercises('noun-endings');
  const spellingRows = bank.referencePracticeExercises('spelling');
  const accepts = (question,value) => window.ItalianTypedAnswers.describe(question).answers.some(answer => normal(answer) === normal(value));
  assert.deepEqual(bank.referencePracticeTopics.map(topic => topic.id),['noun-endings','spelling']);
  assert.equal(nounRows.length,56);
  assert.equal(spellingRows.length,52);
  assert.equal(new Set([...nounRows,...spellingRows].map(question => question.id)).size,108);
  assert.deepEqual(bank.referencePracticeExercises('unknown'),[]);
  for (const question of [...nounRows,...spellingRows]) {
    assert.equal(question.type,'text');
    assert.equal(question.answerLang,'it');
    assert.ok(question.task && question.hint && question.explanation && question.explanationHTML);
    assert.ok(question.stimulus.length && question.stimulus.every(item => ['en','it'].includes(item.lang) && item.text));
    assert.ok(accepts(question,question.answer));
    assert.doesNotMatch(question.explanationHTML,/\b(?:undefined|NaN|null)\b/);
    assert.ok(plain(question.explanationHTML).includes(question.answer));
  }

  // All authored plurals keep their English gloss, including irregular English
  // forms such as city/cities. The result repeats both meanings after reveal.
  for (const question of nounRows) {
    const meaning = question.stimulus.find(item => item.label === 'Meaning');
    assert.ok(meaning?.text && meaning.lang === 'en');
    assert.match(question.explanationHTML,/class="learning-gloss" lang="en-GB"/);
    assert.ok(plain(question.explanationHTML).includes('the ' + meaning.text));
    assert.ok(question.practiceWord);
  }
  assert.match(nounRows.find(row => row.id === 'noun-endings-citta-to-plural').explanation,/the city → the cities/);

  const addedPairs = ['telefono','fiore','albergo','stivale','nave','isola','ponte','zaino',
    'scuola','divano','letto','aereo','stadio','torre','aula'];
  for (const key of addedPairs) {
    const noun = articleSource.ARTICLE_NOUNS[key];
    const parts = articleSource.ARTICLE_RECALL_NOUN_FORMS[key];
    for (const number of ['singular','plural']) {
      const question = nounRows.find(row => row.id === 'noun-endings-' + key + '-to-' + number);
      const previous = number === 'singular' ? 'plural' : 'singular';
      assert.ok(question,'Missing source-backed noun: ' + key + '/' + number);
      assert.ok(accepts(question,noun[number]));
      assert.ok(!accepts(question,noun[previous]),'Wrong-number noun accepted: ' + key);
      assert.ok(question.answer.endsWith(noun[number]));
      assert.equal(question.stimulus[1].text,noun[previous + 'Meaning']);
      assert.ok(question.explanation.includes(noun[number + 'Meaning']));
      assert.equal(question.source.file,'visual-article-review.js');
      assert.equal(question.explanationHTML.includes('class="noun-spelling"'),Boolean(parts.plural.spelling));
    }
  }
  assert.equal(nounRows.find(row => row.id === 'noun-endings-albergo-to-plural').answer,'gli alberghi');
  assert.equal(nounRows.find(row => row.id === 'noun-endings-stadio-to-plural').answer,'gli stadi');
  assert.equal(nounRows.find(row => row.id === 'noun-endings-scuola-to-singular').answer,'la scuola');

  const pairs = [
    ['libro','il libro','i libri'],['casa','la casa','le case'],
    ['studente','lo studente','gli studenti'],['notte','la notte','le notti'],
    ['problema','il problema','i problemi'],['mano','la mano','le mani'],
    ['foto','la foto','le foto',true],['caffe','il caffè','i caffè',true],
    ['citta','la città','le città',true],['hotel','l’hotel','gli hotel',true],
    ['amica','l’amica','le amiche'],['collega','il collega','i colleghi'],['amico','l’amico','gli amici']
  ];
  for (const [id,singular,plural,unchanged] of pairs) {
    for (const [number,target,previous] of [['plural',plural,singular],['singular',singular,plural]]) {
      const question = nounRows.find(row => row.id === 'noun-endings-' + id + '-to-' + number);
      assert.ok(question,'Missing noun pair: ' + id + '/' + number);
      assert.equal(question.answer,target);
      assert.equal(question.stimulus[0].text,previous);
      assert.ok(!accepts(question,previous),'Accepted the wrong number: ' + question.id);
      const noun = target.split(/[ ’]/).at(-1);
      assert.equal(accepts(question,noun),!unchanged,'Unexpected noun-only boundary: ' + question.id);
      if (unchanged) {
        assert.doesNotMatch(question.explanationHTML,/class="noun-ending"/);
        assert.equal((question.explanationHTML.match(/data-unchanged="true"/g)||[]).length,2);
      } else {
        assert.equal((question.explanationHTML.match(/class="noun-ending"/g)||[]).length,2);
      }
      assert.equal(question.explanationHTML.includes('class="noun-spelling"'),['amica','collega'].includes(id));
    }
  }
  for (const wrong of ['gli amiche','le amici','amichi','le mano','i mano','le problemi']) {
    assert.ok(!nounRows.some(question => accepts(question,wrong)),'Incorrect form accepted: ' + wrong);
  }
  assert.ok(accepts(nounRows.find(row => row.id === 'noun-endings-amica-to-singular'),"l'amica"));
  assert.ok(!accepts(nounRows.find(row => row.id === 'noun-endings-caffe-to-plural'),'i caffe'));

  const expectedLetters = [
    ['A','a','Ancona'],['B','bi','Bologna'],['C','ci','Como'],['D','di','Domodossola'],['E','e','Empoli'],
    ['F','effe','Firenze'],['G','gi','Genova'],['H','acca','Hotel'],['I','i','Imola'],['L','elle','Livorno'],
    ['M','emme','Milano'],['N','enne','Napoli'],['O','o','Orvieto'],['P','pi','Palermo'],['Q','cu','Quarto'],
    ['R','erre','Roma'],['S','esse','Siena'],['T','ti','Torino'],['U','u','Urbino'],['V','vu','Venezia'],
    ['Z','zeta','Zebra'],['J','i lunga','Jolly'],['K','cappa','Kilo'],['W','doppia vu','Wafer'],
    ['X','ics','Xilofono'],['Y','ipsilon','Yogurt']
  ];
  for (const [letter,name,word] of expectedLetters) {
    const letterQuestion = spellingRows.find(row => row.id === 'spelling-letter-' + letter.toLowerCase());
    const codeQuestion = spellingRows.find(row => row.id === 'spelling-code-' + letter.toLowerCase());
    assert.equal(letterQuestion.answer,name);
    assert.ok(accepts(codeQuestion,name + ' di ' + word));
    assert.ok(!accepts(codeQuestion,name),'Code-phrase task must require the complete phrase');
    const record = [...spelling.spellingAlphabet,...spelling.extraSpellingLetters].find(row => row.letter === letter);
    for (const [question,ipa,guide] of [[letterQuestion,record.nameIpa,record.nameGuide],[codeQuestion,record.ipa,record.guide]]) {
      assert.match(question.explanationHTML,/data-pronunciation-status="derived"/);
      assert.match(question.explanationHTML,/data-pronunciation-source=/);
      assert.ok(plain(question.explanationHTML).includes('/' + ipa + '/'));
      assert.ok(plain(question.explanationHTML).includes(guide));
    }
  }
  for (const [letter,alternative,word] of [['V','vi','Venezia'],['K','kappa','Kilo'],['Y','i greca','Yogurt']]) {
    assert.ok(accepts(spellingRows.find(row => row.id === 'spelling-letter-' + letter.toLowerCase()),alternative));
    assert.ok(accepts(spellingRows.find(row => row.id === 'spelling-code-' + letter.toLowerCase()),alternative + ' di ' + word));
  }
  assert.ok(!accepts(spellingRows.find(row => row.id === 'spelling-letter-h'),'aitch'));
  assert.ok(!accepts(spellingRows.find(row => row.id === 'spelling-code-r'),'Erre di Rimini'));

  const patterns = window.ItalianDailyPatterns;
  const articleRows = patterns.exercises('articles');
  const placeRows = patterns.exercises('prepositions');
  assert.equal(articleRows.length,205);
  assert.equal(placeRows.length,52);
  assert.equal(patterns.exercises('sounds').length,27);
  for (const questions of [articleRows,placeRows,patterns.exercises('sounds')]) {
    assert.equal(new Set(questions.map(row => row.id)).size,questions.length);
    for (const question of questions) {
      assert.ok(accepts(question,question.answer));
      assert.ok(question.stimulus.some(item => item.label === 'Meaning' && item.lang === 'en' && item.text));
      assert.doesNotMatch(JSON.stringify(question),/\b(?:undefined|NaN)\b/);
      assert.ok(question.explanation.includes(' = ') || question.explanation.includes(' means “'));
    }
  }
  assert.equal(new Set(articleRows.map(row => row.practiceWord)).size,45);
  for (const [id,answer,meaning] of [
    ['articles-amica-a','un’','female friend'],['articles-scuola-a','una','school'],
    ['articles-stivale-the-many','gli','boots'],['articles-albergo-the-many','gli','hotels'],
    ['articles-amica-some','delle','female friends'],['articles-panino-the-many','i','sandwiches']
  ]) {
    const question = articleRows.find(row => row.id === id);
    assert.equal(question.answer,answer);
    assert.equal(question.stimulus[1].text,meaning);
    assert.ok(question.explanation.includes(meaning));
  }
  for (const [id,answer,meaning] of [
    ['prepositions-in-casa','nella','in the house'],
    ['prepositions-su-alberi','sugli','on the trees'],
    ['prepositions-da-alberghi','dagli','from the hotels'],
    ['prepositions-from-one-isola','da un’','from an island']
  ]) {
    const question = placeRows.find(row => row.id === id);
    assert.equal(question.answer,answer);
    assert.equal(question.stimulus[0].text,meaning);
    assert.ok(question.explanation.includes(meaning));
  }
  const phraseQuestions = window.ItalianDailyPhrases.exercises('questions');
  const objectQuestions = window.ItalianDailyPhrases.exercises('objects');
  assert.equal(phraseQuestions.length,16);
  assert.equal(objectQuestions.length,18);
  for (const question of [...phraseQuestions,...objectQuestions]) {
    const translationQuestion = ['questions-meaning-reply','objects-burning'].includes(question.id);
    assert.equal(question.stimulus.some(item => item.lang === 'en'),!translationQuestion,
      'Grammar needs English context; translation answers stay hidden: ' + question.id);
    assert.ok(accepts(question,question.answer));
  }
  assert.match(objectQuestions.find(row => row.id === 'objects-teacher-place').explanation,/I work as a teacher in a school/);
  assert.match(phraseQuestions.find(row => row.id === 'questions-spelling').explanation,/Letto means “bed”/);
  nounRows[0].answers.push('mutation sentinel');
  assert.ok(!bank.referencePracticeExercises('noun-endings')[0].answers.includes('mutation sentinel'));
  assert.equal(sourceSnapshot(),before,'Generating questions changed reference source records');

  const expectedTopics = {'verb-endings':'verbs','verb-forms':'verbs',articles:'articles','in-the':'prepositions',
    'from-the':'prepositions','noun-endings':'noun-endings',sounds:'sounds',spelling:'spelling','useful-phrases':'questions'};
  for (const sheet of library.referenceSheets) {
    const link = library.referencePracticeLink(sheet.id,{verb:'finire'});
    assert.equal(link.label,'Practise this topic');
    const url = new URL(link.href,'https://example.test/');
    if (sheet.id === 'numbers') {
      assert.equal(url.searchParams.get('page'),'visual-exercises');
      assert.equal(url.searchParams.get('activity'),'numbers');
    } else {
      assert.equal(url.searchParams.get('topic'),expectedTopics[sheet.id]);
      assert.equal(url.searchParams.get('family'),'all');
      assert.equal(url.searchParams.get('group'),sheet.id === 'verb-endings' ? 'regular' : 'all');
      assert.equal(url.searchParams.get('verb'),sheet.id === 'verb-forms' ? 'finire' : 'all');
      const expectedFocus = {'verb-endings':'ending','in-the':'in','from-the':'from'}[sheet.id] || 'all';
      assert.equal(url.searchParams.get('focus'),expectedFocus);
    }
    const html = library.renderReference(sheet.id,{verb:'finire'});
    assert.ok(html.startsWith('<nav class="reference-practice-cta"'));
    assert.equal((html.match(/data-reference-practice=/g)||[]).length,1);
  }
  assert.equal(library.referencePracticeLink('all'),null);
  assert.equal(library.renderPracticeCTA('unknown'),'');
  assert.doesNotMatch(library.renderReference('all'),/data-reference-practice=/);
  for (const topic of ['noun-endings','spelling']) assert.match(library.renderQuickReference(topic),new RegExp('data-reference="' + topic + '"'));
  assert.match(library.renderReference('verb-forms',{verb:'finire'}),/data-reference-random>Choose a random verb/);
  assert.match(library.referenceHref('verb-forms','finire'),/verb=finire/);
  assert.equal(library.chooseReferenceVerb([]),'');
  assert.equal(library.chooseReferenceVerb([{name:'finire'}],'finire',() => 0),'finire');
  const verbs = [{name:'essere'},{name:'finire'},{name:'parlare'}];
  const verbSnapshot = JSON.stringify(verbs);
  assert.equal(library.chooseReferenceVerb(verbs,'finire',() => 0),'essere');
  assert.equal(library.chooseReferenceVerb(verbs,'finire',() => .999),'parlare');
  assert.equal(library.chooseReferenceVerb(verbs,'finire',() => 1),'parlare');
  assert.equal(JSON.stringify(verbs),verbSnapshot);
  console.log('Reference practice passed: 56 noun + 52 spelling recalls, 205 article + 52 preposition questions, English meanings, grading boundaries, source colours/pronunciation, 10 CTAs and no-repeat verb selection.');
}
main().catch(error => {console.error(error);process.exitCode=1;});
