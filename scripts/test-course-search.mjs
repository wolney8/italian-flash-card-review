import assert from 'node:assert/strict';

const stored = new Map();
globalThis.window = globalThis;
globalThis.localStorage = {getItem:key=>stored.get(key)??null,setItem:(key,value)=>stored.set(key,value)};

const {lessonId, matchRecord, normalise, queryScore, suggest} = await import('../study/course-search-model.mjs');
const {courseLessons, eligibleForMode, exerciseRecords, matchesFor, searchHref, targetedConfig, targetedHref, verbEntries} =
  await import('../study/practice-targeting.js');
await import('../study/practice-progress.js');

const verbs=verbEntries();
const [fare]=suggest('fa',verbs);
assert.equal(fare.title,'fare');
assert.equal(fare.exact.text,'fa');
assert.equal(fare.exact.person,'lui / lei');
assert.ok(fare.forms.some(form=>form.text==='faccio'));
assert.ok(fare.forms.some(form=>form.text==='fanno'));
assert.ok(fare.tags.includes('irregular'));
assert.equal(suggest('faccio',verbs)[0].title,'fare');
assert.equal(suggest('facico',verbs)[0].title,'fare');
assert.equal(suggest('to take',verbs)[0].title,'prendere');
assert.equal(normalise('Caffè!'),'caffe');
assert.equal(queryScore('caffe',['Un caffè']),65);
assert.equal(queryScore('fa',['unfamiliar']),0);

const records=exerciseRecords();
assert.ok(records.length>1000);
assert.equal(new Set(records.map(row=>row.topic+':'+row.id)).size,records.length);
const scope={q:'fa',lemma:'fare'};
const questions=matchesFor({...scope,topic:'verbs'});
assert.ok(questions.length>8);
assert.ok(questions.every(q=>q.lemma==='fare'));
assert.ok(matchesFor({tag:'irregular',topic:'verbs'}).every(q=>q.tags.includes('irregular')));
assert.ok(matchesFor({lesson:'9'}).length>0);
assert.equal(lessonId('L120'),'120');
const future={title:'Al binario',fields:['At the platform'],lessons:courseLessons({courses:[{semester:3,lessons:['L120']}]})};
assert.ok(matchRecord(future,{lesson:'120',q:'platform'},verbs)>0);
assert.equal(matchRecord(future,{lesson:'9',q:'platform'},verbs),0);

const targetUrl = new URL(targetedHref(scope,'verbs','all'),'https://example.com');
assert.deepEqual(targetedConfig(Object.fromEntries(targetUrl.searchParams)).scope,
  {q:'fa',lemma:'fare',tag:'',lesson:'',topic:''});
assert.equal(new URL(searchHref({topic:'verbs'},'reference'),'https://example.com').searchParams.get('bank'),'verbs');

const [known, missed, revealed]=questions;
ItalianPracticeSmartShuffle.record('verbs',known.id,'correct');
ItalianPracticeProgress.record('daily:verbs',missed.id,'wrong');
ItalianPracticeProgress.record('daily:verbs',revealed.id,'shown');
assert.deepEqual(eligibleForMode(questions,'unseen').map(q=>q.id),questions.slice(3).map(q=>q.id));
assert.deepEqual(eligibleForMode(questions,'mistakes').map(q=>q.id),[missed.id,revealed.id]);
ItalianPracticeProgress.record('daily:verbs',missed.id,'correct');
assert.deepEqual(eligibleForMode(questions,'mistakes').map(q=>q.id),[revealed.id]);
console.log('Course search passed: forms, typo tolerance, scope, future lessons, routes and shared practice history.');
