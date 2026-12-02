#!/usr/bin/env node
'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const mix = require('../study/practice-round-mix.js');
const engineModule = require('../study/daily-focus-engine.js');
const root = path.resolve(__dirname,'..');
const moduleURL = name => pathToFileURL(path.join(root,'study',name)).href;
const levels = items => items.map(item => mix.levelFor(item));
const countLevel = (items,level) => levels(items).filter(value => value === level).length;
function shuffled(rows,seed) {
  const rank = id => {let hash=2166136261;for (const c of seed+'/'+id) hash=Math.imul(hash^c.charCodeAt(0),16777619);return hash>>>0;};
  return [...rows].sort((a,b)=>rank(a.id)-rank(b.id));
}
const fixtures = ['easy','standard','challenge'].flatMap(practiceLevel=>Array.from({length:60},(_,i)=>({
  id:practiceLevel+'-'+i,practiceLevel,practiceWord:practiceLevel+'-word-'+i,
  topicId:i%2?'verbs':'articles',topicTitle:i%2?'Verbs':'Articles',type:'question',
  task:'Recall the model.',stimulus:[],answer:'modello',answers:['modello'],answerLang:'it',
  ...(practiceLevel==='easy'?{choices:['modello','altra']}:{})
})));
const makeEngine = () => {
  const values=new Map();
  return engineModule.createEngine({listen:false,now:()=>Date.parse('2026-12-02T12:00:00Z'),
    storage:{getItem:key=>values.get(key)||null,setItem:(key,value)=>values.set(key,value)}});
};

async function main() {
  const before=JSON.stringify(fixtures);
  const balanced=mix.selectRound(shuffled(fixtures,'round'),8);
  assert.deepEqual(levels(balanced),['easy','easy','standard','challenge','easy','standard','challenge','standard']);
  assert.equal(new Set(balanced.map(q=>q.id)).size,8);
  assert.deepEqual(mix.selectRound(shuffled(fixtures,'round'),8),balanced,'A fixed candidate order has a stable round');
  assert.equal(JSON.stringify(fixtures),before,'Selection must not mutate the question bank');

  const oneLevel=fixtures.filter(q=>q.practiceLevel==='standard').slice(0,5);
  const narrow=mix.selectRound([...oneLevel,oneLevel[0]],8);
  assert.equal(narrow.length,5);
  assert.ok(narrow.every(q=>oneLevel.includes(q)),'A narrow filter must not pull questions from another pool');
  assert.equal(new Set(narrow.map(q=>q.id)).size,5);
  const oneWord=fixtures.slice(0,12).map(q=>({...q,practiceWord:'one-word'}));
  assert.equal(mix.selectRound(oneWord,8).length,8,'A single-word filter still fills the round');
  assert.equal(mix.levelFor({id:'verb-parlare-io-whole',skill:'whole'}),'standard','Basic typed recall is not automatically difficult');
  assert.equal(mix.levelFor({id:'verb-parlare-noi-whole',skill:'whole'}),'challenge');

  global.window={};
  for (const name of ['daily-verbs.js','daily-patterns.js','daily-phrases.js']) await import(moduleURL(name));
  const {dailyPracticeTopics,dailyPracticeExercises}=await import(moduleURL('practice-topic-catalogue.js'));
  const summaries=[];
  for (const topic of dailyPracticeTopics) {
    const rows=dailyPracticeExercises(topic.id);
    const available=new Set(levels(rows));
    assert.ok(available.size>=2,topic.id+' needs source-backed variation in task demand');
    for(let seed=0;seed<20;seed++) {
      const round=mix.selectRound(shuffled(rows,topic.id+seed),8);
      assert.equal(round.length,Math.min(rows.length,8));
      assert.equal(new Set(round.map(q=>q.id)).size,round.length,topic.id+' duplicates a question');
      assert.ok(round.every(q=>rows.includes(q)),topic.id+' escapes the selected topic');
      if(available.has('easy'))assert.ok(countLevel(round,'easy')>=1,topic.id+' lacks easier practice');
      if(available.has('challenge'))assert.ok(countLevel(round,'challenge')>=1,topic.id+' lacks application practice');
    }
    const round=mix.selectRound(shuffled(rows,topic.id),8);
    const words=round.map(q=>q.practiceWord||q.verbName||q.word||q.id);
    assert.equal(new Set(words).size,words.length,topic.id+' should vary vocabulary before repeating a word');
    summaries.push(topic.id+': '+[...available].join(', '));
  }
  const verbRows=dailyPracticeExercises('verbs');
  for(const skill of ['match','whole','ending','phrase']) {
    const selected=verbRows.filter(q=>q.verbName==='lavorare'&&q.skill===skill);
    const round=mix.selectRound(selected,8);
    assert.ok(round.every(q=>q.verbName==='lavorare'&&q.skill===skill));
    assert.equal(round.length,Math.min(8,selected.length));
  }

  const reading=Array.from({length:12},(_,i)=>({...fixtures[i],id:'reading-'+i,type:'reading',reading:'A short reminder.',practiceLevel:'easy'}));
  const flash=Array.from({length:20},(_,i)=>({...fixtures[60+i],id:'flash-'+i,type:'flashcard'}));
  const focusPool=[...fixtures,...reading,...flash];
  const engine=makeEngine();engine.setFlag('topic','articles',true,'Articles');
  const session=engine.createSession(focusPool,{duration:30,difficulty:'standard'});
  assert.equal(session.steps.length,40);
  assert.equal(new Set(session.steps.map(step=>step.item.id)).size,40);
  for(let start=0;start<40;start+=8) {
    const active=session.steps.slice(start,start+8).map(step=>step.item).filter(item=>item.type!=='reading');
    assert.ok(countLevel(active,'easy')>=1,'Every block includes supported recall');
    assert.ok(countLevel(active,'challenge')>=2,'Every block includes application');
  }
  assert.ok(session.steps.some(step=>step.reason==='You flagged articles'),'Flags still contribute to the selection');
  assert.ok(session.steps.filter(step=>step.item.type==='reading').length<=10);
  const gentle=makeEngine().createSession(fixtures,{duration:5,difficulty:'gentle'}).steps.map(step=>step.item);
  const challenge=makeEngine().createSession(fixtures,{duration:5,difficulty:'challenge'}).steps.map(step=>step.item);
  assert.ok(countLevel(gentle,'easy')>countLevel(challenge,'easy'),'Gentle keeps more supported questions');
  assert.ok(countLevel(challenge,'challenge')>countLevel(gentle,'challenge'),'Challenge keeps more application');
  const only=makeEngine().createSession(focusPool,{duration:5,focusMode:'only',focusTopics:['verbs']});
  assert.ok(only.steps.every(step=>step.item.topicId==='verbs'));
  const restored=makeEngine();restored.restore(engine.backup());
  assert.deepEqual(restored.getSession().steps,session.steps,'Difficulty metadata survives backup without reselecting the saved queue');

  console.log('PASS balanced rounds, filter boundaries, stable selection, vocabulary variety and Focus difficulty preferences');
  for(const summary of summaries)console.log('PASS '+summary);
}
main().catch(error=>{console.error(error);process.exitCode=1;});
