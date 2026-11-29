#!/usr/bin/env node
'use strict';
// Source fidelity, pronunciation coverage and name parsing contracts.
// Expected course data comes from the pre-existing source audit and Lesson 6.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {pathToFileURL} = require('node:url');
const root = path.resolve(__dirname, '..');
const plain = html => String(html).replace(/<[^>]*>/g, '').replace(/&amp;/g, '&')
  .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

function findObject(value, predicate) {
  if (!value || typeof value !== 'object') return null;
  if (predicate(value)) return value;
  for (const child of Object.values(value)) {
    const found = findObject(child, predicate);
    if (found) return found;
  }
  return null;
}

function soundRecord(record, label) {
  assert.ok(record && typeof record.guide === 'string' && record.guide.trim(), label + ': missing English guide');
  assert.ok(typeof record.ipa === 'string' && record.ipa.trim(), label + ': missing IPA');
  assert.doesNotMatch(record.ipa, /[<>/]|undefined|NaN/, label + ': malformed IPA');
  assert.equal(record.status, 'derived', label + ': assembled guides must be labelled honestly');
  assert.ok(typeof record.source === 'string' && record.source.trim(), label + ': missing provenance');
}

function collapsed(html, selector) {
  const tag = html.match(new RegExp('<details\\b[^>]*class="' + selector + '"[^>]*>'))?.[0];
  assert.ok(tag, 'Missing disclosure: ' + selector);
  assert.doesNotMatch(tag, /(?:^|\s)open(?:[\s=>]|$)/, selector + ' must begin collapsed');
}

async function main() {
  const saved = new Map([['italianDailyPractice.v1','{"attempts":["preserve"],"draft":"letto"}']]);
  const storage = {getItem:key => saved.get(key) ?? null,
    setItem:(key,value) => saved.set(key,String(value)),removeItem:key => saved.delete(key),clear:() => saved.clear()};
  global.window = {localStorage:storage,sessionStorage:storage};
  global.localStorage = global.sessionStorage = storage;
  const moduleURL = name => pathToFileURL(path.join(root, 'study', name)).href;
  const [numbers, spelling, phrases, sounds, helper, library] = await Promise.all([
    import(moduleURL('grammar-numbers-reference.js')),
    import(moduleURL('grammar-spelling-reference.js')),
    import(moduleURL('grammar-phrases-reference.js')),
    import(moduleURL('phrases-pronunciation-data.js')),
    import(moduleURL('reference-pronunciation.js')),
    import(moduleURL('practice-reference-library.js'))
  ]);
  const snapshot = () => JSON.stringify({saved:[...saved],numbers:numbers.numberReferenceRows,
    pronunciations:numbers.numberPronunciations,ages:numbers.numberAgeExamples,
    alphabet:spelling.spellingAlphabet,extra:spelling.extraSpellingLetters,
    phrases:sounds.phrasePronunciations,come:phrases.comeUses});
  const before = snapshot();
  const numberHTML = numbers.renderNumbersReference();
  const spellingHTML = spelling.renderSpellingReference();
  const phraseHTML = phrases.renderPhrasesReference();

  // Independently compare every position with the source table already in Lesson 6.
  const lessonSource = fs.readFileSync(path.join(root,'lesson6/content.js'),'utf8');
  const numberLiteral = lessonSource.match(/const numberRows\s*=\s*(\[[\s\S]*?\n\]);/)?.[1];
  assert.ok(numberLiteral, 'Existing Lesson 6 number table was not found');
  const expectedRows = JSON.parse(JSON.stringify(vm.runInNewContext('(' + numberLiteral + ')')));
  assert.equal(expectedRows.length,10);
  assert.deepEqual(numbers.numberReferenceRows, expectedRows, 'Laura’s table values or column order changed');
  const expectedCells = expectedRows.flatMap(row => [0,2,4,6].map(i => [row[i],row[i+1]]));
  const cells = [...numberHTML.matchAll(/<td data-reference-number="(\d+)">([\s\S]*?)<\/td>/g)];
  assert.equal(cells.length,40);
  const uniqueNumbers = new Map(expectedCells);
  assert.equal(uniqueNumbers.size,37);
  assert.deepEqual(Object.keys(numbers.numberPronunciations).map(Number).sort((a,b)=>a-b), [...uniqueNumbers.keys()].sort((a,b)=>a-b));
  expectedCells.forEach(([value,word],index) => {
    const record = numbers.numberPronunciations[value];
    soundRecord(record,word);
    assert.equal(record.word,word);
    assert.equal(Number(cells[index][1]),value);
    assert.ok(plain(cells[index][2]).includes(word), 'Number missing from its source cell: ' + word);
    assert.ok(cells[index][2].includes(helper.pronunciationGuide(record)), 'Missing matching pronunciation: ' + word);
  });
  assert.deepEqual([...numberHTML.matchAll(/<th scope="col"><span lang="it">([^<]+)<\/span>/g)].map(match=>match[1]),
    ['UNITÀ','DECINE','CENTINAIA','MIGLIAIA']);
  for (const [value,ipa] of [[23,'ˌventiˈtre'],[26,'ˌventiˈsɛi'],[28,'venˈtɔtto'],[30,'ˈtrenta'],[100,'ˈtʃɛnto'],
    [1000,'ˈmille'],[3000,'treˈmila'],[7000,'ˌsɛtteˈmila'],[10000,'ˌdjɛtʃiˈmila']]) {
    assert.equal(numbers.numberPronunciations[value].ipa,ipa,'Dictionary stress/vowel/double-consonant regression: ' + value);
  }
  assert.equal(numbers.numberPronunciations[26].guide,'ven-tee-SEH-ee');
  for (const [word,part,colour] of [['ventuno','uno','join'],['ventotto','otto','join'],['ventitré','tré','accent'],
    ['duecento','cento','hundred'],['mille','mille','thousand'],['duemila','mila','thousand']]) {
    assert.ok(numbers.numberWord(word).includes('<span class="number-' + colour + '">' + part + '</span>'));
  }
  assert.deepEqual(numbers.numberAgeExamples.map(row=>row.italian),
    ['Quanti anni hai?','Quanti anni ha?','Io ho trentaquattro (34) anni.']);
  assert.equal(numbers.numberAgeExamples[2].spoken,'Io ho trentaquattro anni.');
  assert.equal((numberHTML.match(/data-age-model=/g)||[]).length,3);
  for (const row of numbers.numberAgeExamples) {
    soundRecord(row,row.italian);
    assert.ok(numberHTML.includes(helper.pronunciationGuide(row)));
    assert.ok(plain(numberHTML).includes(row.english) && plain(numberHTML).includes(row.literal));
  }

  // Laura’s printed code words, including the less usual H, O and Z examples.
  const audit = JSON.parse(fs.readFileSync(path.join(root,'docs/source-audit-20261125.json'),'utf8'));
  const source = findObject(audit, value => value.source?.source_filename === 'Spelling with towns.pdf' && value.alphabet_examples);
  assert.ok(source && source.visual_checked, 'Visually checked spelling source is missing');
  assert.equal(spelling.spellingAlphabet.length,21);
  assert.deepEqual(Object.fromEntries(spelling.spellingAlphabet.map(row=>[row.letter,row.word])),source.alphabet_examples);
  assert.equal(spelling.extraSpellingLetters.length,5);
  assert.deepEqual(spelling.extraSpellingLetters.map(row=>row.letter),['J','K','W','X','Y']);
  assert.deepEqual(spelling.extraSpellingLetters.map(row=>row.word).sort(),source.handwritten_foreign_letter_examples.slice().sort());
  const alphabet = [...spelling.spellingAlphabet,...spelling.extraSpellingLetters];
  assert.equal(new Set(alphabet.map(row=>row.letter)).size,26);
  for (const row of alphabet) {
    soundRecord(row,row.letter + ' code');
    soundRecord({...row,guide:row.nameGuide,ipa:row.nameIpa},row.letter + ' letter name');
    soundRecord({...row,guide:row.wordGuide,ipa:row.wordIpa},row.word);
    assert.ok(plain(spellingHTML).includes(row.phrase));
    assert.ok(spellingHTML.includes('/' + row.ipa + '/'));
    assert.ok(spellingHTML.includes('/' + row.nameIpa + '/'));
  }
  const letter = name => alphabet.find(row=>row.letter===name);
  assert.deepEqual(['H','O','Z'].map(name=>letter(name).word),['Hotel','Orvieto','Zebra']);
  assert.equal(letter('R').phrase,'Erre di Roma');
  assert.equal(letter('R').ipa,'ˈɛrre di ˈroma');
  assert.equal(letter('B').wordIpa,'boˈloɲɲa');
  assert.equal(letter('H').wordIpa,'oˈtɛl');
  assert.equal(letter('C').wordIpa,'ˈkɔmo');

  const spellingCases = [
    ['Will','WILL',['letter','letter','letter','letter']],
    ['Anna','ANNA',['letter','letter','letter','letter']],
    ['D’Angelo','D’ANGELO',['letter','mark','letter','letter','letter','letter','letter','letter']],
    ["D'Angelo","D'ANGELO",['letter','mark','letter','letter','letter','letter','letter','letter']],
    ['Anna-Maria','ANNA-MARIA',['letter','letter','letter','letter','mark','letter','letter','letter','letter','letter']],
    ['A  B','A  B',['letter','mark','mark','letter']],
    ['caffe\u0300','CAFFÈ',['letter','letter','letter','letter','accent']],
    ['àèéìòù','ÀÈÉÌÒÙ',['accent','accent','accent','accent','accent','accent']]
  ];
  for (const [input,name,kinds] of spellingCases) {
    const model=spelling.getNameSpelling(input);
    assert.equal(model.valid,true,input);
    assert.equal(model.name,name,input);
    assert.equal(model.tokens.map(token=>token.character).join(''),name,'A name character was lost: ' + input);
    assert.deepEqual(model.tokens.map(token=>token.kind),kinds,input);
    model.tokens.forEach(token=>soundRecord(token,input + ':' + token.character));
  }
  assert.deepEqual(spelling.getNameSpelling('Will').tokens.map(token=>token.name),['doppia vu','i','elle','elle']);
  assert.deepEqual(spelling.getNameSpelling('Anna').tokens.map(token=>token.name),['a','enne','enne','a']);
  const accented=spelling.getNameSpelling('èé').tokens;
  assert.equal(accented[0].name,'e con accento grave');
  assert.equal(accented[1].name,'e con accento acuto');
  accented.forEach(token=>assert.match(token.ipa,/atˈtʃɛnto/,'Keep the double affricate in accento'));
  for (const input of ['', '   ', "--'", 'Zoë', 'Straße', 'ı', 'A🙂', '<svg onload=alert(1)>']) {
    const model=spelling.getNameSpelling(input);
    assert.equal(model.valid,false,'Unsupported input was silently changed: ' + input);
    assert.equal(model.tokens.length,0,'Invalid input produced a partial spelling: ' + input);
    assert.ok(model.error);
  }
  assert.ok(spelling.getNameSpelling('Straße').unsupported.includes('ß'));
  assert.ok(spelling.getNameSpelling('ı').unsupported.includes('ı'));
  assert.equal(spelling.getNameSpelling('A'.repeat(30)).tokens.length,30);
  for (const input of ['A'.repeat(31),'W'.repeat(1000)]) {
    const model=spelling.getNameSpelling(input);
    assert.equal(model.valid,false);
    assert.equal(model.error,'Use up to 30 characters.');
    assert.deepEqual(model.tokens,[]);
  }

  // Every authored meaning and request needs its own correct question/reply sound model.
  assert.equal(phrases.comeUses.length,6);
  for (const use of phrases.comeUses) {
    for (const text of [use.before+use.focus+use.after,use.reply].filter(Boolean)) {
      const row=sounds.phrasePronunciations[text];
      soundRecord(row,text);
      assert.ok(phraseHTML.includes(helper.pronunciationGuide(row)), 'Unrendered phrase pronunciation: ' + text);
    }
  }
  for (const [text,row] of Object.entries(sounds.phrasePronunciations)) soundRecord(row,text);
  let requestCount=0;
  for (const mode of ['say','meaning','spell']) for (const word of ['bed','house','coffee']) {
    const model=sounds.requestPronunciation(mode,word);
    for (const side of ['question','answer']) {
      soundRecord(model[side],mode+'-'+word+':'+side);
      assert.ok(phraseHTML.includes(helper.pronunciationGuide(model[side])),'Missing request phonetics: ' + mode+'-'+word+':'+side);
    }
    if (mode==='say') {
      assert.match(model.question.ipa,/…/);
      assert.match(model.question.note,/English word/);
    }
    if (mode==='meaning') {
      assert.match(model.answer.ipa,/…/);
      assert.match(model.answer.note,/English word/);
    }
    requestCount++;
  }
  assert.equal(requestCount,9);
  assert.equal(sounds.requestPronunciation('say','unsupported'),null);
  assert.equal(sounds.requestPronunciation('unsupported','bed'),null);
  assert.equal(sounds.phrasePronunciations['Quanti anni hai?'].guide,numbers.numberAgeExamples[0].guide);
  assert.equal(sounds.phrasePronunciations['Quanti anni hai?'].ipa,numbers.numberAgeExamples[0].ipa);
  assert.match(sounds.requestPronunciation('spell','coffee').answer.ipa,/atˈtʃɛnto/);
  assert.equal(sounds.phrasePronunciations['Puoi ripetere, per favore?'].ipa,'pwɔi riˈpɛtere per faˈvore');

  const malicious=helper.pronunciationGuide({guide:'<svg onload=alert(1)>',ipa:'<img src=x>',note:'<script>alert(1)</script>',source:'" onmouseover="x'});
  assert.doesNotMatch(malicious,/<(?:svg|img|script)\b| data-pronunciation-source="" onmouseover=/);
  assert.match(malicious,/&lt;svg/);
  assert.match(malicious,/&quot; onmouseover=&quot;/);
  for (const html of [numberHTML,spellingHTML,phraseHTML]) {
    collapsed(html,'grammar-colour-key');
    collapsed(html,'reference-pronunciation-key');
    assert.doesNotMatch(html,/\b(?:undefined|NaN)\b|<script\b/);
    assert.match(html,/lang="it-fonipa" translate="no"/);
    assert.match(plain(html),/approximat/);
  }
  collapsed(numberHTML,'grammar-sources');
  collapsed(spellingHTML,'grammar-sources');
  assert.equal(library.referenceSheets.length,10);
  for (const id of ['numbers','spelling']) {
    assert.ok(library.renderReference('all').includes('data-reference="'+id+'"'));
    assert.equal(new URL(library.referenceHref(id),'https://example.invalid').searchParams.get('reference'),id);
    assert.ok(library.renderReference(id).includes('data-pronunciation-key'));
  }
  assert.equal(snapshot(),before,'Rendering a reference or parsing a name changed saved progress or course data');
  console.log('PASS Reference pronunciation: exact 40 source number cells; 37 complete number pronunciations and 3 age models; 21 + 5 original spelling codes; accents, repeated letters, supported punctuation, invalid-character and length handling; 6 come meanings and 9 request phonetics; escaped text; collapsed keys; unchanged study state.');
}

main().catch(error=>{console.error(error);process.exitCode=1;});
