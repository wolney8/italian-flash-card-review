#!/usr/bin/env node
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
global.window={};
const hints=require('../study/practice-hints.js');
vm.runInThisContext(fs.readFileSync(path.join(__dirname,'../study/practice-content-locale.js'),'utf8'));
const item=(answer,hint,extra={})=>({id:'legacy-verb',topicId:'verbs',task:'Write the present form of lavorare.',answer,hint,...extra});

for(const [answer,hint] of [
  ['lavoro','The io ending is -o.'],
  ['finiamo','Noi takes -iamo.'],
  ['lavoro','Add “o” to the stem.'],
  ['finiamo','The ending is ‘iamo’.'],
  ['lavoro','Aggiungi “o” alla radice.'],
  ['può','Polite Lei uses può. Keep the accent.'],
  ['dice','The useful expression is come si dice.'],
  ['lavoro','Use <strong>lavoro</strong> here.']
]){
  const q=item(answer,hint);
  assert.equal(hints.revealsAnswer(hint,q),true,'Missed legacy answer leak: '+hint);
  const safe=hints.hintFor(q);
  assert.notEqual(safe,hint,'Unsafe hint was retained');
  assert.equal(hints.revealsAnswer(safe,q),false,'Fallback still supplies the answer');
  const italian=hints.translate(safe,'it');
  assert.ok(italian && italian!==safe,'Fallback has no Italian version');
  assert.equal(window.ItalianPracticeContentLocale.translate(safe,'it'),italian,'Locale hook missed the fallback');
  assert.equal(hints.revealsAnswer(italian,q),false,'Italian fallback supplies the answer');
}

const ending=item('o','',{skill:'ending'});
for(const hint of ['Use “o”.',"Use 'o'.",'Add -o.','o'])assert.equal(hints.revealsAnswer(hint,ending),true,hint);
assert.equal(hints.revealsAnswer('Look at the person doing the action.',ending),false,'A letter inside prose is not an answer');
assert.equal(hints.revealsAnswer('Match a verb to the subject.',item('a','')),false,'English article is not an explicit ending');

for(const hint of [
  'Start from lavorare, then recall the form for this person.',
  'The infinitive ends in -are. Recall the ending for this person.',
  'Picture the action “to work”, then identify the speaker.'
]){
  const q=item('lavora',hint);
  assert.equal(hints.revealsAnswer(hint,q),false,'Matched lavora inside lavorare or unrelated prose');
  assert.equal(hints.hintFor(q),hint,'Safe authored hint changed');
}
assert.equal(hints.revealsAnswer('Recall lavorare.',item('lavorare','')),true,'Exact infinitive answer should still be protected');

const stale=item('lavoro','The answer is lavoro.');
const current={...stale,hint:'Find the speaker, then recall the present form.'};
const before=JSON.stringify([stale,current]);
assert.equal(hints.hintFor(stale,current),current.hint,'Saved snapshot did not use the current authored hint');
assert.equal(JSON.stringify([stale,current]),before,'Hint guard mutated a saved question or source row');
assert.equal(hints.hintFor(stale,{...current,hint:''}),'','Removed current hint resurrected stale content');
assert.notEqual(hints.hintFor(stale,{...current,hint:'Add -o.'}),'Add -o.','Current source bypassed the same protection');

const matching={type:'match',task:'Match phrases.',model:'["0","1"]',answers:['["0","1"]'],pairs:[{right:'Io sono a casa'},{right:'Tu sei a casa'}],hint:'Pair I am at home with Io sono a casa.'};
assert.equal(hints.revealsAnswer(matching.hint,matching),true,'Matching IDs hid the actual answer text');
assert.notEqual(hints.hintFor(matching),matching.hint);

const code={id:'spelling-code-h',task:'Write the full spelling phrase.',answer:'Acca di Hotel',hint:'The answer is Acca di Hotel.'};
const spelling=hints.hintFor(code);
assert.ok(!/town|city/.test(spelling),'Code words are not all towns');
assert.ok(!/città/.test(hints.translate(spelling,'it')),'Italian fallback wrongly requires a town');
const html=hints.hintHTML(code);
assert.match(html,/lang="en"/);
assert.match(html,/lang="it"/);
assert.ok(!html.includes(code.answer),'Bilingual rendering reveals the answer');
const safeHTML='<span lang="en">Recall the speaker.</span><span lang="it">Ricorda chi parla.</span>';
assert.equal(hints.hintHTML(item('lavoro',safeHTML)),safeHTML,'Safe authored bilingual markup was lost');

console.log('PASS legacy models, explicit/quoted suffixes, whole-token boundaries, bilingual fallbacks and matching answers');
console.log('PASS current hint replaces stale snapshots without mutation; code-word and existing-markup rendering');
