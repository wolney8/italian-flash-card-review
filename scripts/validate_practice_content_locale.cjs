#!/usr/bin/env node
/* Source coverage for generated teaching instructions; no browser or learner state. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..');
global.window={addEventListener(){},dispatchEvent(){}};
function load(file){vm.runInThisContext(fs.readFileSync(path.join(root,file),'utf8'),{filename:file});}
(async()=>{
  for(const file of ['course-ui-italian-v1.js','course-ui-guidance-v1.js','study/daily-verbs.js','study/daily-phrases.js','study/typed-answer-policy.js','study/practice-content-locale.js','study/daily-focus-ui-locale.js','lesson9/content.js'])load(file);
  await import(pathToFileURL(path.join(root,'study/daily-patterns.js')));
  const reference=await import(pathToFileURL(path.join(root,'study/reference-practice-questions.js')));
  const rows=[
    ...window.ItalianDailyVerbs.verbs.flatMap(verb=>window.ItalianDailyVerbs.exercises(verb.name)),
    ...window.ItalianDailyPatterns.topics.flatMap(topic=>window.ItalianDailyPatterns.exercises(topic.id)),
    ...['questions','objects'].flatMap(topic=>window.ItalianDailyPhrases.exercises(topic)),
    ...['noun-endings','spelling'].flatMap(topic=>reference.referencePracticeExercises(topic)),
    ...window.ItalianLesson9.sheets.flatMap(sheet=>sheet.questions||[])
  ];
  const before=JSON.stringify(rows);
  const translate=window.ItalianPracticeContentLocale.translate;
  for(const field of ['task','hint']){
    const values=[...new Set(rows.map(row=>row[field]).filter(Boolean))];
    const missing=values.filter(source=>translate(source,'it')===source);
    assert.deepEqual(missing,[],'Missing Italian '+field+' translations');
    console.log('PASS '+values.length+' unique '+field+' strings translated');
  }
  for(const row of rows){
    const policy=window.ItalianTypedAnswers.describe(row);
    assert.notEqual(translate(policy.task,'it'),policy.task,'Missing revised whole-word instruction: '+policy.task);
    if(policy.guidance)assert.notEqual(translate(policy.guidance,'it'),policy.guidance);
    assert.equal(translate(row.task,'en'),row.task);
  }
  assert.equal(JSON.stringify(rows),before,'Localisation changed canonical questions or answers');
  for(const target of ['lavoro','finiamo','il libro','I work.','the bread','K as in key'])assert.equal(translate(target,'it'),target,'Recall target changed');
  assert.equal(window.ItalianPracticeContentLocale.isInstructionCue('What remains after removing -ERE from prendere?'),true);
  assert.equal(window.ItalianPracticeContentLocale.isInstructionCue('How are you?'),false,'English translation cue treated as an instruction');
  assert.equal(translate('Write the whole present-tense form of lavorare.','it'),'Scrivi la forma completa del presente di lavorare.');
  assert.equal(translate('il libro = the book. The noun is masculine, singular, and starts with l.','it'),'il libro = the book. Il nome è maschile, singolare e inizia con l.');
  assert.equal(translate('Io lavoro. Noi lavoriamo. I work. We work. With regular lavorare the stem stays lavor-.','it'),'Io lavoro. Noi lavoriamo. Con il verbo regolare lavorare, il tema resta lavor-.');
  assert.equal(translate('Read the word aloud. Choose the sound of the first c.','it'),'Leggi la parola ad alta voce. Scegli il suono della prima c.');
  assert.notEqual(translate('venti+tre→ventitré · The sheet marks the accented ending in ventitré.','it'),'venti+tre→ventitré · The sheet marks the accented ending in ventitré.');
  const locale=window.ItalianDailyFocusLocale;
  assert.equal(locale.translate('8 short steps. Approximate time, including breaks.'),'8 brevi attività. Tempo indicativo, pause incluse.');
  assert.equal(locale.translate('Saved drill · 5 minutes'),'Esercizio salvato · 5 minuti');
  const engine=fs.readFileSync(path.join(root,'study/daily-focus-engine.js'),'utf8');
  const errors=[...engine.matchAll(/throw (?:new )?Error\('([^']+)'\)/g)].map(match=>match[1]);
  assert.deepEqual([...new Set(errors)].filter(source=>locale.translate(source)===source),[],'Untranslated Focus validation message');
  console.log('PASS whole-word guidance, English recall targets, canonical-data integrity and all Focus validation messages');
})().catch(error=>{console.error(error);process.exitCode=1;});
