#!/usr/bin/env node
import assert from 'node:assert/strict';
import {questionTagKeys, renderQuestionTags} from '../study/question-topic-tags.js';

// Exercise the authored banks without a browser or a DOM implementation.
globalThis.window = {};
await Promise.all([
  import('../study/daily-verbs.js'),
  import('../study/daily-patterns.js'),
  import('../study/daily-phrases.js')
]);
const {referencePracticeExercises} = await import('../study/reference-practice-questions.js');
const cases = [];
function addTopic(topicId, questions) {
  assert(questions.length, 'Missing source questions for '+topicId);
  cases.push(...questions.map(question => [question,{topicId}]));
}
for (const topicId of ['articles','prepositions','sounds']) {
  addTopic(topicId,window.ItalianDailyPatterns.exercises(topicId));
}
for (const topicId of ['questions','objects']) {
  addTopic(topicId,window.ItalianDailyPhrases.exercises(topicId));
}
for (const topicId of ['noun-endings','spelling']) {
  addTopic(topicId,referencePracticeExercises(topicId));
}
for (const verb of window.ItalianDailyVerbs.verbs) {
  cases.push(...window.ItalianDailyVerbs.exercises(verb.name)
    .map(question => [question,{topicId:'verbs',verb}]));
}

// Pre-answer tags must never depend on revealed material or course metadata.
const forbidden = new Set([
  'answer','answers','model','choices','hint','explanation','explanationHTML',
  'tags','semester','lessons','courses'
]);
function guard(question) {
  return new Proxy(question,{get(target,key,receiver) {
    assert(!forbidden.has(key), question.id+': read hidden/course field '+String(key));
    return Reflect.get(target,key,receiver);
  }});
}
for (const [question,context] of cases) {
  const protectedQuestion = guard(question);
  const keys = questionTagKeys(protectedQuestion,context);
  assert(keys.length, question.id+': missing concepts');
  assert.equal(keys.length,new Set(keys).size,question.id+': duplicate concepts');
  assert(!keys.some(key => /^(?:S\d|L\d|semester|lesson)/i.test(key)));
  const markup = renderQuestionTags(protectedQuestion,context);
  assert.match(markup,/class="study-topic-tags question-topic-tags"/);
  assert.match(markup,/class="editorial-label-main" lang="en"/);
  assert.match(markup,/class="editorial-label-sub" lang="it"/);
  assert.doesNotMatch(markup,/study-tag-(?:semester|lesson)|\bSemester\b|\bLesson\b/);
  assert.deepEqual(questionTagKeys({...question,type:'question',id:'daily:'+question.id,
    sourceId:question.id,topicId:context.topicId},context),keys,'Focus adapter: '+question.id);
  if (question.id.includes('-subject-')) {
    assert(!keys.includes('plural') && !keys.includes('singular'),question.id+': disclosed answer number');
  }
  if (question.id.startsWith('articles-amount-')) {
    assert.deepEqual(keys,['partitive','article'],'Mass nouns must not be labelled plural');
  }
}

function sourceQuestion(id) {
  const found = cases.find(([question]) => question.id === id);
  assert(found,'Missing source question '+id);
  return found[0];
}
assert.deepEqual(questionTagKeys(sourceQuestion('noun-endings-stivale-to-plural')),
  ['plural','article','noun']);
assert.deepEqual(questionTagKeys(sourceQuestion('noun-endings-stivale-to-singular')),
  ['singular','article','noun']);
const nounMarkup = renderQuestionTags(sourceQuestion('noun-endings-stivale-to-plural'));
for (const label of ['Plural','Plurale','Article','Articolo','Noun','Sostantivo']) {
  assert(nounMarkup.includes('>'+label+'<'),'Missing bilingual noun label '+label);
}
assert.deepEqual(questionTagKeys({task:'Write the future form of andare.',topicId:'verbs'}),['verb']);
assert.deepEqual(questionTagKeys({task:'Try this one.',topicId:'unknown'}),[]);
assert.equal(renderQuestionTags({type:'reading',task:'Read this short reminder.',topicId:'verbs'}),'');
assert.equal(renderQuestionTags({task:'Try this one.',conceptTags:['S1','L9','<script>']}),'');
console.log('PASS: Question concepts checked against '+cases.length+' source questions; noun direction, protected answers, Focus parity and bilingual pills verified.');
