#!/usr/bin/env node
/* Audit the live generated banks: hints guide recall; feedback keeps the model. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..');
global.window={addEventListener(){},dispatchEvent(){}};
const load=file=>vm.runInThisContext(fs.readFileSync(path.join(root,file),'utf8'),{filename:file});
const normal=value=>String(value).normalize('NFC').toLocaleLowerCase('it').replace(/[‘’]/g,"'").replace(/[^\p{L}\p{N}']/gu,' ').replace(/\s+/g,' ').trim();
const contains=(text,target)=>(' '+normal(text)+' ').includes(' '+normal(target)+' ');
(async()=>{
  for(const file of ['study/daily-verbs.js','study/daily-phrases.js','study/practice-content-locale.js'])load(file);
  await import(pathToFileURL(path.join(root,'study/daily-patterns.js')));
  const reference=await import(pathToFileURL(path.join(root,'study/reference-practice-questions.js')));
  const verbs=window.ItalianDailyVerbs.verbs.flatMap(verb=>window.ItalianDailyVerbs.exercises(verb.name));
  const patterns=window.ItalianDailyPatterns.topics.flatMap(topic=>window.ItalianDailyPatterns.exercises(topic.id));
  const references=['noun-endings','spelling'].flatMap(topic=>reference.referencePracticeExercises(topic));
  const phrases=['questions','objects'].flatMap(topic=>window.ItalianDailyPhrases.exercises(topic));
  const rows=[...verbs,...patterns,...references,...phrases];
  const translate=window.ItalianPracticeContentLocale.translate;
  // Grammatical function words can occur in normal teaching prose without
  // supplying a model (e.g. Italian "una consonante"). Check lexical targets.
  const functionWords=new Set(['a','e','i','o','in','per','come','di','da','con','un','una']);
  for(const row of rows){
    assert.ok(row.hint && row.hint.trim(),'Missing hint: '+row.id);
    if(row.answerLang==='en' || normal(row.answer).length<3 || functionWords.has(normal(row.answer)))continue;
    for(const locale of ['en','it'])assert.equal(contains(translate(row.hint,locale),row.answer),false,
      'Hint supplies the current target in '+locale+': '+row.id);
  }
  for(const row of patterns.filter(q=>q.id.endsWith('-one-to-some'))){
    const plural=row.answer.split(' ').at(-1);
    assert.equal(contains(row.hint,plural),false,'Partitive hint supplies the noun plural: '+row.id);
    assert.match(row.hint,/plural spelling/,'Missing noun-recall step');
    assert.match(row.hint,/definite article/,'Missing article-construction step');
  }
  for(const row of references.filter(q=>q.id.startsWith('spelling-code-'))){
    const codeWord=row.answer.split(' di ').at(-1);
    assert.equal(contains(row.hint,codeWord),false,'Spelling hint supplies the code word: '+row.id);
    assert.ok(row.explanation.includes(row.answer),'Feedback lost the full spelling model');
  }
  // Meaning questions must not reuse a gap hint that translates its target word.
  for(const row of verbs.filter(q=>q.id.endsWith('-meaning'))){
    const gap=verbs.find(q=>q.id===row.id.replace(/-meaning$/,'-gap'));
    assert.notEqual(row.hint,gap.hint,'Meaning question reused its gap hint: '+row.id);
    assert.equal(contains(row.hint,row.answer),false,'Meaning hint gives the chosen translation');
  }
  for(const id of ['verb-avere-phrase-laura-use-04-1-gap','verb-essere-phrase-laura-use-23-1-gap',
    'verb-potere-phrase-repeat-formal-gap','verb-dire-phrase-translation-question-gap']){
    const row=rows.find(q=>q.id===id);
    assert.ok(row && contains(row.explanation,row.answer),'Full answer must remain available in feedback: '+id);
  }
  console.log('PASS '+rows.length+' generated written questions: no direct lexical answer in hints; full feedback preserved');
  console.log('PASS partitive noun recall, code-word recall and separate phrase-meaning guidance');
})().catch(error=>{console.error(error);process.exitCode=1;});
