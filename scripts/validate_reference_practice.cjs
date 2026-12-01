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
  for (const name of ['daily-verbs.js','verb-reference-view.js','verb-reference-v1.js','typed-answer-policy.js']) {
    await import(moduleURL(name));
  }
  const [bank,library,source,spelling] = await Promise.all([
    import(moduleURL('reference-practice-questions.js')),
    import(moduleURL('practice-reference-library.js')),
    import(moduleURL('grammar-reference-data.js')),
    import(moduleURL('grammar-spelling-reference.js'))
  ]);
  const sourceSnapshot = () => JSON.stringify({patterns:source.nounPatterns,exceptions:source.nounExceptions,
    unchanged:source.unchangedNouns,spelling:source.nounSpelling,letters:spelling.spellingAlphabet,extra:spelling.extraSpellingLetters});
  const before = sourceSnapshot();
  const nounRows = bank.referencePracticeExercises('noun-endings');
  const spellingRows = bank.referencePracticeExercises('spelling');
  const accepts = (question,value) => window.ItalianTypedAnswers.describe(question).answers.some(answer => normal(answer) === normal(value));
  assert.deepEqual(bank.referencePracticeTopics.map(topic => topic.id),['noun-endings','spelling']);
  assert.equal(nounRows.length,26);
  assert.equal(spellingRows.length,52);
  assert.equal(new Set([...nounRows,...spellingRows].map(question => question.id)).size,78);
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
  console.log('Reference practice passed: 26 noun + 52 spelling recalls, grading boundaries, source colours/pronunciation, 10 CTAs and no-repeat verb selection.');
}
main().catch(error => {console.error(error);process.exitCode=1;});
