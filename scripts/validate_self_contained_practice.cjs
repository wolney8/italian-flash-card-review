#!/usr/bin/env node
'use strict';
const assert=require('node:assert/strict');
const supplement=require('../study/self-contained-practice.js');
const l6=require('../lesson6/content.js');
const l9=require('../lesson9/content.js');
const plain=value=>JSON.parse(JSON.stringify(value));
const text=value=>String(value||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
const normalise=value=>text(value).normalize('NFC').toLowerCase().replace(/[.,!?;:]+$/u,'').trim();
const expected={'l6-greetings':3,'l6-age-dialogue':5,'l9-ere-homework':6};
const source=[...l6.sheets,...l9.sheets],snapshot=JSON.stringify(source);
const enhanced=supplement.enhance(source);

assert.equal(l6.sheets.reduce((sum,sheet)=>sum+sheet.questions.length,0),120,'Keep the original Lesson 6 source');
assert.equal(l9.sheets.reduce((sum,sheet)=>sum+sheet.questions.length,0),86,'Keep the original Lesson 9 source');
assert.deepEqual(Object.keys(supplement.additions).sort(),Object.keys(expected).sort());
assert.deepEqual(enhanced.map(sheet=>sheet.slug),source.map(sheet=>sheet.slug),'Do not replace or reorder worksheet routes');
const originalIds=new Set(source.flatMap(sheet=>sheet.questions.map(question=>question.id)));
const additions=[];
for(const [index,sheet] of source.entries()){
 const updated=enhanced[index],extra=expected[sheet.slug]||0;
 assert.equal(updated.questions.length,sheet.questions.length+extra,sheet.slug+' addition count');
 sheet.questions.forEach((question,questionIndex)=>{
  assert.equal(updated.questions[questionIndex],question,sheet.slug+' must preserve every original question and progress position');
 });
 if(!extra)assert.equal(updated,sheet,'Unaffected worksheets must retain their original objects');
 const appended=updated.questions.slice(sheet.questions.length);
 if(extra)assert.deepEqual(appended,supplement.additions[sheet.slug]);
 additions.push(...appended);
}
assert.equal(additions.length,14);
assert.equal(new Set(additions.map(question=>question.id)).size,14,'Supplementary IDs must be unique');
assert.ok(additions.every(question=>question.id&&!originalIds.has(question.id)),'Never reuse an original question ID');
assert.equal(JSON.stringify(source),snapshot,'Enhancement must not mutate canonical source data');
assert.deepEqual(supplement.enhance(enhanced),enhanced,'Repeated loading must not duplicate supplementary questions');
assert.deepEqual(supplement.enhance(plain(enhanced)),plain(enhanced),'JSON-restored sheets must remain idempotent');
assert.deepEqual(supplement.enhance([]),[],'Do not invent sheets that are absent from a partial catalogue');

const projections=supplement.exercises();
assert.equal(projections.length,14);
assert.deepEqual(projections.map(question=>question.id),additions.map(question=>question.id),'Daily Practice must reuse the same question identities');
assert.ok(projections.some(question=>question.choices?.length)&&projections.some(question=>!question.choices?.length),'Include recognition and typed recall');
assert.ok(projections.some(question=>question.practiceLevel==='easy')&&projections.some(question=>question.practiceLevel==='challenge'),'Include easier questions and a harder recall step');
for(const question of additions){
 const id=question.id,projection=projections.find(row=>row.id===id);
 assert.ok(['choice','text'].includes(question.type),id+' needs an automatically checked task');
 assert.ok(question.task?.trim()&&question.taskIt?.trim()&&question.task!==question.taskIt,id+' needs bilingual task instructions');
 assert.ok(question.prompt?.trim()&&question.model?.trim()&&question.answers?.length,id+' needs its own prompt and answer');
 assert.ok(Array.isArray(question.stimulus)&&question.stimulus.length,id+' must supply its own question or profile');
 assert.ok(question.stimulus.every(cue=>cue.text?.trim()&&['en','it'].includes(cue.lang)),id+' has an incomplete cue');
 assert.ok(question.stimulus.some(cue=>cue.lang==='en')||question.meaning?.trim(),id+' needs an English meaning');
 assert.ok(question.support?.hint?.en?.trim()&&question.support?.hint?.it?.trim(),id+' needs a bilingual hint');
 assert.ok(question.support.lines?.some(line=>line.it?.trim()&&line.en?.trim()),id+' needs a translated model explanation');
 assert.ok(question.support.lines.every(line=>line.pron?.trim()),id+' needs an answer pronunciation guide');
 assert.ok(question.explanation?.trim()&&question.source,id+' needs feedback and source attribution');
 for(const value of [question.task,question.taskIt,...question.stimulus.map(cue=>cue.text),question.support.hint.en,question.support.hint.it]){
  assert.doesNotMatch(text(value),/\b(?:workbook|textbook|page\s+\d+|p\.\s*\d+|see the (?:book|worksheet)|ascolta l.audio)\b/i,id+' must be answerable without another resource');
 }
 for(const answer of question.answers){
  assert.equal(l6.checkAnswer(answer,question.answers,question.answer_mode),true,id+' rejects an authored answer');
  if(normalise(answer).length>=4){
   for(const hint of [question.support.hint.en,question.support.hint.it])
    assert.ok(!normalise(hint).includes(normalise(answer)),id+' hint gives the complete answer');
  }
 }
 assert.equal(l6.checkAnswer(question.model,question.answers,question.answer_mode),true,id+' model must be accepted');
 assert.equal(l6.checkAnswer('',question.answers,question.answer_mode),false,id+' must reject an empty answer');
 assert.equal(l6.checkAnswer('risposta sicuramente sbagliata',question.answers,question.answer_mode),false,id+' must reject an unrelated answer');
 if(question.type==='choice'){
  assert.ok(question.choices.length>=3,id+' needs plausible alternatives');
  assert.equal(new Set(question.choices).size,question.choices.length,id+' repeats an option');
  assert.equal(question.choices.filter(choice=>l6.checkAnswer(choice,question.answers,question.answer_mode)).length,1,id+' must have exactly one correct option');
 }
 assert.equal(projection.answer,question.model,id+' Daily Practice model differs');
 assert.deepEqual(projection.answers,question.answers,id+' Daily Practice accepted answers differ');
 assert.deepEqual(projection.stimulus,question.stimulus,id+' Daily Practice omitted supplied context');
 assert.equal(projection.hint,question.support.hint.en,id+' Daily Practice hint differs');
 assert.equal(projection.pronunciation,question.support.lines[0].pron,id+' Daily Practice pronunciation differs');
 assert.deepEqual(projection.supportLines,question.support.lines,id+' Daily Practice omitted translated pronunciation support');
 assert.equal(supplement.messages[question.task],question.taskIt,id+' task must be registered for ENG / ITA');
 assert.equal(supplement.messages[question.support.hint.en],question.support.hint.it,id+' hint must be registered for ENG / ITA');
}
assert.equal(JSON.stringify(source),snapshot,'Validation and projections must leave source questions unchanged');
console.log('PASS supplementary practice: 14 unique shared questions, preserved source identities, bilingual context, non-revealing hints, exact grading and idempotent loading.');
