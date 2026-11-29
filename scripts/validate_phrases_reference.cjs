#!/usr/bin/env node
'use strict';
// Independent language and rendering contracts for the useful-phrases preview.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const root = path.resolve(__dirname, '..');
const plain = html => String(html).replace(/<[^>]*>/g, '').replace(/&amp;/g, '&')
  .replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const comeCases = [
  ['how','Come stai?','How are you?'],
  ['name','Come ti chiami?','What is your name?'],
  ['description','Com’è il caffè?','What is the coffee like?'],
  ['role','Lavoro come insegnante.','I work as a teacher.'],
  ['comparison','Sei come un fratello per me.','You are like a brother to me.'],
  ['pardon','Come, scusa? Puoi ripetere, per favore?','Sorry, what did you say?']
];
const wordCases = [
  ['bed','letto','ELLE – E – TI – TI – O'],
  ['house','casa','CI – A – ESSE – A'],
  ['coffee','caffè','CI – A – EFFE – EFFE – E con accento grave']
];

function panelContract(html, className, attribute, keys, defaultKey) {
  const tags = [...html.matchAll(new RegExp('<div\\b[^>]*class="' + className + '"[^>]*>', 'g'))].map(match => match[0]);
  assert.equal(tags.length, keys.length, 'All states must exist before a switch: ' + className);
  assert.deepEqual(new Set(tags.map(tag => tag.match(new RegExp(attribute + '="([^"]+)"'))?.[1])), new Set(keys));
  assert.equal(tags.filter(tag => tag.includes('data-active="true"')).length, 1);
  for (const tag of tags) {
    const key = tag.match(new RegExp(attribute + '="([^"]+)"'))[1];
    const active = key === defaultKey;
    assert.ok(tag.includes('data-active="' + active + '"'));
    assert.ok(tag.includes('aria-hidden="' + !active + '"'));
    assert.equal(/(?:^|\s)inert(?:[\s=>]|$)/.test(tag), !active);
    assert.doesNotMatch(tag, /(?:^|\s)hidden(?:[\s=>]|$)/, 'Inactive panels must retain their layout space');
  }
}

async function main() {
  const saved = new Map([['italianDailyPractice.v1','{"attempts":["keep"],"draft":"letto"}']]);
  const storage = {getItem:key => saved.get(key) ?? null, setItem:(key,value) => saved.set(key,String(value)),
    removeItem:key => saved.delete(key), clear:() => saved.clear()};
  global.window = {localStorage:storage,sessionStorage:storage};
  global.localStorage = storage;
  global.sessionStorage = storage;
  const moduleURL = name => pathToFileURL(path.join(root,'study',name)).href;
  const phrases = await import(moduleURL('grammar-phrases-reference.js'));
  const library = await import(moduleURL('practice-reference-library.js'));
  const snapshot = () => JSON.stringify({saved:[...saved],articles:window.ItalianArticleGuide,
    come:phrases.comeUses,modes:phrases.phraseModes,words:phrases.phraseWords});
  const before = snapshot();
  const html = phrases.renderPhrasesReference();
  const text = plain(html);

  assert.equal(phrases.comeUses.length, 6);
  for (const [id, italian, english] of comeCases) {
    const use = phrases.comeUses.find(item => item.id === id);
    assert.ok(use, 'Missing use of come: ' + id);
    assert.equal(use.before + use.focus + use.after, italian);
    assert.ok(use.english.includes(english));
    assert.ok(text.includes(italian));
  }
  assert.ok(text.includes('come + è'));
  assert.ok(text.includes('Come sta?'));
  assert.ok(text.includes('does not conjugate'));
  assert.doesNotMatch(html, /data-venire-table|id="from-venire"/);
  panelContract(html, 'come-example', 'data-come-state', comeCases.map(([id]) => id), 'how');

  const expectedKeys = [];
  const expectedQuestions = [];
  const expectedAnswers = [];
  for (const mode of ['say','meaning','spell']) {
    for (const [word,italian,letters] of wordCases) {
      const model = phrases.getPhraseExample(mode,word);
      const start = {say:'Come si dice',meaning:'Che cosa significa',spell:'Come si scrive'}[mode];
      const quote = mode === 'say' ? word : italian;
      const question = start + ' “' + quote + '”' + (mode === 'meaning' ? '?' : ' in italiano?');
      const answer = mode === 'say' ? 'Si dice “' + italian + '”.' : mode === 'meaning' ?
        '“' + italian[0].toUpperCase() + italian.slice(1) + '” significa “' + word + '”.' : 'Si scrive ' + letters + '.';
      const state = mode + '-' + word;
      expectedKeys.push(state);
      expectedQuestions.push(question);
      expectedAnswers.push(answer);
      assert.deepEqual([model.mode,model.word,model.state,model.start,model.quote,model.quoteLanguage,model.question,model.answer],
        [mode,word,state,start,quote,mode === 'say' ? 'en' : 'it',question,answer], state);
      assert.ok(text.includes(question), 'Rendered full question missing: ' + state);
      assert.ok(text.includes(answer), 'Rendered matching answer missing: ' + state);
      assert.doesNotMatch(model.question + model.answer, /\b(?:undefined|NaN|null)\b/);
    }
  }
  assert.equal(expectedKeys.length, 9);
  assert.deepEqual(phrases.getPhraseExample(), phrases.getPhraseExample('say','bed'));
  assert.deepEqual(phrases.getPhraseExample('unknown','unknown'), phrases.getPhraseExample());
  assert.equal(phrases.getPhraseExample('spell','coffee').answerMeaning, 'C – A – F – F – È · the final E has a grave accent');
  panelContract(html, 'phrase-example', 'data-phrase-state', expectedKeys, 'say-bed');
  panelContract(html, 'phrase-guide-panel', 'data-phrase-state', expectedKeys, 'say-bed');

  const questions = [...html.matchAll(/<p class="phrase-question"[^>]*>([\s\S]*?)<\/p>/g)].map(match => match[1]);
  const answers = [...html.matchAll(/<p class="phrase-answer"[^>]*>([\s\S]*?)<\/p>/g)].map(match => match[1]);
  assert.deepEqual(questions.map(plain), expectedQuestions);
  assert.deepEqual(answers.map(plain), expectedAnswers);
  wordCases.forEach(([word], index) => {
    assert.match(questions[index], new RegExp('<span[^>]*lang="en(?:-GB)?"[^>]*>“' + word + '”</span>'), 'Quoted English needs its own language');
    assert.match(answers[index+3], new RegExp('<span[^>]*lang="en(?:-GB)?"[^>]*>“' + word + '”</span>'), 'English meaning needs its own language');
  });
  for (const selector of ['grammar-colour-key','reference-pronunciation-key','phrase-guide']) {
    const opening = html.match(new RegExp('<details\\b[^>]*class="' + selector + '"[^>]*>'))?.[0];
    assert.ok(opening, 'Missing disclosure: ' + selector);
    assert.doesNotMatch(opening, /(?:^|\s)open(?:[\s=>]|$)/, 'Reference disclosures should begin collapsed');
  }
  assert.equal((html.match(/data-come-announcement/g) || []).length, 1);
  assert.equal((html.match(/data-phrase-announcement/g) || []).length, 1);
  assert.doesNotMatch(html, /<(?:input|form|textarea)\b/, 'Reference examples must not introduce scored answers');

  const questionTable = html.match(/<table\b[^>]*data-question-words[^>]*>([\s\S]*?)<\/table>/)?.[1];
  assert.ok(questionTable);
  assert.deepEqual([...questionTable.matchAll(/data-question-word="([^"]+)"/g)].map(match => match[1]),
    ['who','what','where','origin','when','why','how','which','quantity']);
  for (const example of ['Chi è?','Che cosa mangi?','Dove abiti?','Di dove sei?','Quando parti?',
    'Perché studi italiano?','Perché mi piace.','Come stai?','Quale caffè preferisci?','Quanto costa il caffè?']) {
    assert.ok(plain(questionTable).includes(example), 'Missing complete question or answer: ' + example);
  }
  for (const example of ['Qual è il tuo nome?','Quanti anni hai?','Puoi ripetere, per favore?',
    'Può ripetere, per favore?','Puoi parlare più lentamente, per favore?',
    'Può parlare più lentamente, per favore?','Non ho capito.','Non capisco.']) assert.ok(text.includes(example));
  for (const [word,ending,noun] of [['Quanto','o','pane'],['Quanta','a','acqua'],['Quanti','i','libri'],['Quante','e','case']]) {
    assert.ok(text.includes(word + ' ' + noun));
    assert.ok(html.includes('<span class="noun-stem">Quant</span><span class="noun-ending">' + ending + '</span>'));
  }
  assert.ok(text.includes('accento grave') && text.includes('caffè'));
  assert.doesNotMatch(plain(questionTable), /[Qq]ual[’']\s*è/);
  assert.doesNotMatch(html, /—/);

  for (const slug of ['l6-useful-questions','l6-greetings']) {
    assert.ok(html.includes('/study/study-sheets.html?mode=learn&amp;sheet=' + slug));
    assert.ok(fs.readFileSync(path.join(root,'lesson6/content.js'),'utf8').includes(slug));
  }
  assert.match(html, /data-grammar-source/);
  assert.equal(library.referenceSheets.length, 10);
  assert.ok(library.renderReference('all').includes('data-reference="useful-phrases"'));
  assert.ok(library.renderReference('useful-phrases').includes('data-phrase-builder'));
  assert.equal(new URL(library.referenceHref('useful-phrases'),'https://example.invalid').searchParams.get('reference'),'useful-phrases');
  assert.equal(snapshot(), before, 'Reference rendering changed the course, examples or saved study progress');
  console.log('PASS Useful phrases: six come meanings; nine exact say/meaning/spelling models; accented caffè; quoted English language; nine question-word families; formal/informal help; quantity agreement; persistent accessible panels; collapsed disclosures; preserved source and study state.');
}

main().catch(error => { console.error(error); process.exitCode = 1; });
