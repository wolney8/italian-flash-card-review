#!/usr/bin/env node
'use strict';
// Behavioural checks for daily assessment storage and the shared visual bank.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {spawnSync} = require('node:child_process');
const {pathToFileURL} = require('node:url');
const root = path.resolve(__dirname,'..');
const ledgerSource = fs.readFileSync(path.join(root,'study/practice-progress.js'),'utf8');
const plain = value => JSON.parse(JSON.stringify(value));
const key = 'italianPracticeProgress.v1';

function checkTugOfWar() {
  const {balance,render}=require(path.join(root,'study/practice-progress-view.js'));
  for(const [summary,expected] of [
    [{total:8,correct:0,wrong:0},[0,0]],
    [{total:8,correct:6,wrong:2},[75,25]],
    [{total:1000,correct:6,wrong:2},[75,25]],
    [{total:8,correct:1,wrong:0},[100,0]],
    [{total:8,correct:0,wrong:1},[0,100]],
    [{total:8,correct:2,wrong:2},[50,50]]
  ]) {
    const actual=balance(summary);
    assert.deepEqual([actual.green,actual.red],expected);
    assert.equal(actual.green+actual.red,actual.assessed ? 100 : 0,
      'Unstarted practice must be uncoloured; assessed answers must fill the bar');
  }
  assert.deepEqual(balance({total:8,correct:-1,wrong:99}),
    {total:8,correct:0,wrong:8,assessed:8,unattempted:0,green:0,red:100});
  const empty=render({total:8,correct:0,wrong:0},{scope:'round',label:'This round'});
  assert.match(empty,/No answers yet/);
  assert.match(empty,/data-progress-scope="round"/);
  assert.match(empty,/0 \/ 8 questions checked/);
  assert.match(empty,/--correct-width:0\.0000%;--wrong-width:0\.0000%/);
  assert.equal((empty.match(/<b>/g)||[]).length,2,'Scores should have only correct and retry columns');
  const topic=render({total:1000,correct:6,wrong:2});
  assert.match(topic,/6 correct \(75%\), 2 to retry \(25%\)/);
  assert.match(topic,/8 of 1000 questions checked in the full topic today/);
  assert.doesNotMatch(empty+topic,/practice-progress-(?:centre|knot)/,'A decorative middle line remains');
  const escaped=render({total:2,correct:1,wrong:1},{label:'<b>Unsafe</b>',unit:'<script>'});
  assert.ok(!escaped.includes('<script>')&&!escaped.includes('<b>Unsafe</b>'));
}

function fixture(shared = new Map(), initial = Date.parse('2026-12-01T12:00:00Z')) {
  const clock = {at:initial}, events = new Map(), timers = [], failures = {read:false,write:false};
  class ClockDate extends Date {
    constructor(...args) {super(...(args.length ? args : [clock.at]));}
    static now() {return clock.at;}
  }
  const on = (name,listener) => {if (!events.has(name)) events.set(name,new Set());events.get(name).add(listener);};
  const emit = event => {for (const listener of events.get(event.type) || []) listener(event);};
  const window = {
    localStorage:{
      getItem(id) {if (failures.read) throw new Error('Storage unavailable');return shared.get(id) ?? null;},
      setItem(id,value) {if (failures.write) throw new Error('Storage full');shared.set(id,String(value));}
    },
    addEventListener:on,dispatchEvent:emit,
    document:{addEventListener:on},
    CustomEvent:class {constructor(type,{detail}) {this.type=type;this.detail=detail;}},
    setInterval(callback,delay) {timers.push({callback,delay});return {unref(){}};}
  };
  const context = vm.createContext({window,Date:ClockDate,module:{exports:{}},console});
  vm.runInContext(ledgerSource,context);
  return {api:window.ItalianPracticeProgress,window,context,clock,events,timers,failures,shared,emit};
}

function timezoneFixture() {
  const cases = process.env.TZ === 'Pacific/Auckland'
    ? [['2026-12-01T10:59:59Z','2026-12-01'],['2026-12-01T11:00:01Z','2026-12-02']]
    : [['2026-10-25T00:30:00Z','2026-10-25'],['2026-10-25T01:30:00Z','2026-10-25'],
      ['2026-10-25T23:59:59Z','2026-10-25'],['2026-10-26T00:00:01Z','2026-10-26']];
  const f=fixture();
  for (const [at,expected] of cases) {
    f.clock.at=Date.parse(at);
    assert.equal(f.api.dayKey(),expected,'Local calendar date in '+process.env.TZ);
    f.api.record('daily:test',at,'correct');
    assert.ok(JSON.parse(f.shared.get(key)).days[expected]['daily:test'][at]);
  }
}

function checkLedger() {
  const f=fixture(),p=f.api,ids=['one','two','three'];
  assert.equal(p.storageKey,key);
  assert.deepEqual(plain(p.summary('daily:test',ids)),{total:3,correct:0,wrong:0,unattempted:3,attempted:0,wrongIds:[]});
  assert.equal(f.timers.length,1);
  assert.equal(f.timers[0].delay,30000);
  vm.runInContext(ledgerSource,f.context);
  assert.equal(f.window.ItalianPracticeProgress,p,'Classic and module evaluation replaced the singleton');
  assert.equal(f.timers.length,1,'Duplicate module evaluation installed another midnight timer');
  assert.equal(f.events.get('storage').size,1);

  const changes=[],stop=p.subscribe(change=>changes.push(change));
  p.record('daily:test','one','wrong',{roundId:'first'});
  p.record('daily:test','two','shown',{revealed:true});
  assert.deepEqual(plain(p.summary('daily:test',[...ids,'one'])),{total:3,correct:0,wrong:2,unattempted:1,attempted:2,wrongIds:['one','two']});
  assert.deepEqual(plain(p.wrongItems('daily:test',ids).map(row=>row.status)),['wrong','shown']);
  f.clock.at++;
  p.record('daily:test','one','correct');
  assert.deepEqual(plain(p.summary('daily:test',ids)),{total:3,correct:1,wrong:1,unattempted:1,attempted:2,wrongIds:['two']});
  p.record('daily:test','outside-this-scope','correct');
  assert.equal(p.summary('daily:test',ids).total,3,'An attempt changed the catalogue denominator');
  assert.equal(p.summary('daily:test',ids).correct,1,'An out-of-scope result changed these counts');
  assert.equal(p.record('daily:test','three','unrated'),null,'Unrated/revealed flashcard exposure became an assessment');
  assert.equal(p.summary('daily:test',ids).attempted,2);
  const copied=p.entries('daily:test');
  copied[0].status='wrong';copied[0].meta.changed=true;
  assert.ok(p.entries('daily:test').every(row=>!row.meta.changed),'A caller mutated stored metadata');
  p.recordMany('daily:test',[{id:'three',status:'wrong'},{id:'three',status:'correct'},{id:'',status:'wrong'}]);
  assert.equal(p.summary('daily:test',ids).correct,2,'A duplicate batch item counted twice or retained its older outcome');
  assert.equal(p.summary('daily:test',ids).attempted,3);
  assert.ok(changes.every(change=>change.topicId==='daily:test' && change.source==='record'));
  stop();const stopped=changes.length;p.record('daily:test','one','correct');assert.equal(changes.length,stopped);
  const abort=new AbortController();let delivered=0;
  p.subscribe(()=>delivered++,{signal:abort.signal});abort.abort();p.record('daily:test','one','correct');assert.equal(delivered,0);

  // Independent open tabs merge the latest storage, not a stale in-memory copy.
  const a=fixture(),b=fixture(a.shared);
  a.api.record('visual:numbers','a','wrong');
  b.api.record('visual:numbers','b','correct');
  a.api.record('visual:numbers','c','shown');
  assert.equal(b.api.entries('visual:numbers').length,3);
  assert.deepEqual(plain(a.api.summary('visual:numbers',['a','b','c'])),{total:3,correct:1,wrong:2,unattempted:0,attempted:3,wrongIds:['a','c']});
  let external;
  b.api.subscribe(change=>{external=change;});
  b.emit({type:'storage',key,newValue:a.shared.get(key)});
  assert.equal(external.source,'storage');
  assert.equal(external.topicId,null);

  // Old snapshots have no reliable assessment date and must not be backfilled.
  const old=fixture(new Map([
    ['italianDailyPractice.v1',JSON.stringify({sessions:{articles:{results:[{correct:true}]}}})],
    ['italianVisualExercises.v1',JSON.stringify({verbs:{first:3,finished:true}})],
    ['italianCourseSessionProgressV2',JSON.stringify({flashcards:{confidence:{card:'known'}}})]
  ]));
  assert.equal(old.api.entries('daily:articles').length,0);
  assert.equal(old.api.entries('visual:verbs').length,0);
  assert.equal(old.api.entries('cards:verbs').length,0);

  for (const raw of ['{bad json','null','[]','{"version":1,"days":[]}',
    '{"version":1,"days":{"2026-99-99":{"daily:test":{"one":{"status":"correct","at":1}}}}}}']) {
    const bad=fixture(new Map([[key,raw]]));
    assert.equal(bad.api.entries('daily:test').length,0);
    assert.doesNotThrow(()=>bad.api.record('daily:test','one','correct'));
    assert.equal(bad.api.summary('daily:test',['one']).correct,1);
  }
  assert.equal(p.record('__proto__','one','correct'),null);
  p.record('daily:test','safe','wrong',JSON.parse('{"__proto__":{"polluted":true},"constructor":{},"source":"checked"}'));
  assert.equal({}.polluted,undefined);
  assert.deepEqual(plain(p.entries('daily:test').find(item=>item.id==='safe').meta),{source:'checked'});

  const blocked=fixture();blocked.failures.write=true;
  blocked.api.record('photos:jobs','cuoco.jpg','wrong');
  assert.equal(blocked.api.summary('photos:jobs',['cuoco.jpg']).wrong,1,'Quota failure lost the current session result');
  const other=fixture(blocked.shared);other.api.record('photos:jobs','insegnante.jpg','correct');
  blocked.failures.write=false;
  blocked.api.record('photos:jobs','infermiere.jpg','correct');
  assert.equal(blocked.api.entries('photos:jobs').length,3,'Recovering storage lost another tab or pending assessments');
  blocked.failures.read=true;blocked.failures.write=true;
  assert.doesNotThrow(()=>blocked.api.record('photos:jobs','cuoco.jpg','correct'));
  assert.equal(blocked.api.summary('photos:jobs',['cuoco.jpg']).correct,1);

  // Every assessment and summary uses the current local day, including a view
  // left mounted overnight. Only explicit new answers populate the next day.
  const overnight=fixture(new Map(),new Date(2026,11,1,23,59,59).getTime());
  overnight.api.record('daily:test','one','correct');
  let rolled=0;
  overnight.api.subscribe(change=>{if(change.source==='day')rolled++;});
  overnight.clock.at+=2000;
  assert.equal(overnight.api.dayKey(),'2026-12-02');
  assert.equal(overnight.api.summary('daily:test',['one']).unattempted,1);
  overnight.timers[0].callback();overnight.timers[0].callback();
  assert.equal(rolled,1,'The shared timer missed or duplicated the new-day update');
  overnight.api.record('daily:test','one','wrong');
  assert.equal(overnight.api.summary('daily:test',['one']).wrong,1);
  const history=fixture();
  for(let day=1;day<=10;day++) {
    history.clock.at=new Date(2026,11,day,12).getTime();
    history.api.record('daily:test','one','correct');
  }
  assert.equal(Object.keys(JSON.parse(history.shared.get(key)).days).length,7,'History is not bounded');
  const large=fixture();
  large.api.recordMany('daily:bounded',Array.from({length:12005},(_,i)=>({id:'item-'+i,status:'correct'})));
  assert.equal(large.api.entries('daily:bounded').length,12000,'Record storage is not bounded');

  for (const timezone of ['Pacific/Auckland','Europe/London']) {
    const result=spawnSync(process.execPath,[__filename,'--timezone'],{env:{...process.env,TZ:timezone},encoding:'utf8'});
    assert.equal(result.status,0,timezone+' local date/DST fixture failed\n'+result.stdout+result.stderr);
  }
}

async function checkVisual() {
  global.window={};
  const bank=await import(pathToFileURL(path.join(root,'study/visual-exercise-bank.js')).href);
  const {createVisualActivities,visualItemId,getVisualItems,createVisualRetryQueue,visualAssessmentRecords}=bank;
  const expected={verbs:[12,36,36],forms:[28,84,84],articles:[11,57,213],numbers:[7,31,31],sounds:[9,47,47],sentence:[27,91,91]};
  const base=createVisualActivities();
  assert.deepEqual(Object.keys(base).sort(),Object.keys(expected).sort());
  for(const [activity,[rounds,tiles,unique]] of Object.entries(expected)) {
    assert.equal(base[activity].length,rounds,activity+' rounds');
    assert.equal(base[activity].reduce((sum,round)=>sum+round.tiles.length,0),tiles,activity+' original tiles');
    const catalogue=getVisualItems(activity);
    assert.equal(catalogue.length,unique,activity+' full-topic denominator');
    assert.equal(new Set(catalogue.map(item=>item.id)).size,unique);
    for(const item of catalogue) {
      const round=createVisualActivities(item.variant)[activity].find(round=>round.id===item.roundId);
      assert.equal(visualItemId(activity,round,item.tileIndex),item.id,'Catalogue item cannot be recovered for retry');
    }
  }
  assert.equal(Object.keys(expected).reduce((sum,activity)=>sum+getVisualItems(activity).length,0),502);
  assert.deepEqual(base.articles.map(round=>round.id),['definite','indefinite','plural-the','some-plural','singular-to-plural','some-food','di','in','su','da','from-a']);
  const version1=createVisualActivities(1),version2=createVisualActivities(2);
  for(const roundId of ['di','in','su','da']) {
    const originals=base.articles.find(round=>round.id===roundId);
    for(const variants of [version1,version2]) {
      const other=variants.articles.find(round=>round.id===roundId);
      assert.deepEqual(originals.tiles.map((_,i)=>visualItemId('articles',originals,i)),
        other.tiles.map((_,i)=>visualItemId('articles',other,i)),'Changed examples inflated identical question counts');
    }
  }
  const numbers=base.numbers.find(round=>round.id==='zero-ten');
  assert.deepEqual(numbers.tiles.map(tile=>[tile.text,numbers.boxes[tile.box]]),[['zero','0'],['tre','3'],['sei','6'],['otto','8'],['dieci','10']]);
  const moved={...numbers,tiles:[...numbers.tiles].reverse()};
  assert.equal(visualItemId('numbers',moved,4),visualItemId('numbers',numbers,0),'Display order changed a semantic item ID');
  const changed={...numbers,boxes:['999',...numbers.boxes.slice(1)]};
  assert.notEqual(visualItemId('numbers',changed,0),visualItemId('numbers',numbers,0),'Changed target silently reused an assessment');
  base.numbers[0].tiles[0].text='mutated';
  assert.equal(createVisualActivities().numbers[0].tiles[0].text,'zero','A round mutated the shared bank');

  // A wrong placement remains wrong; corrected retries are new unassisted
  // assessments, while Skip and assisted reset cannot manufacture green items.
  const round=createVisualActivities().numbers[0],day='2026-12-01';
  const ids=round.tiles.map((_,i)=>visualItemId('numbers',round,i));
  const attempt={assignments:[0,2,1,3,4],assisted:false,variant:0,checkedCorrect:[],progressDay:day};
  assert.equal(visualAssessmentRecords('numbers',round,{...attempt,assignments:[0,-1,-1,3,4]},{day}).length,0,
    'An incomplete board was assessed before Check could accept it');
  const first=visualAssessmentRecords('numbers',round,attempt,{day});
  assert.deepEqual(first.map(item=>item.status),['correct','wrong','wrong','correct','correct']);
  const f=fixture();f.api.recordMany('visual:numbers',first);
  attempt.checkedCorrect=[0,3,4];
  const skip=visualAssessmentRecords('numbers',round,attempt,{shown:true,entries:f.api.entries('visual:numbers'),day});
  assert.deepEqual(skip.map(item=>item.id),[ids[1],ids[2]],'Skip replaced genuinely checked correct matches');
  assert.ok(skip.every(item=>item.status==='shown'));
  f.api.recordMany('visual:numbers',skip);
  assert.equal(f.api.summary('visual:numbers',ids).correct,3);
  const assisted={...attempt,assignments:[0,1,2,3,4],assisted:true};
  const assistedRows=visualAssessmentRecords('numbers',round,assisted,{entries:f.api.entries('visual:numbers'),day});
  assert.deepEqual(assistedRows.map(item=>item.status),['shown','shown'],'Assisted reset awarded new correct matches');
  f.api.recordMany('visual:numbers',assistedRows);
  assert.equal(f.api.summary('visual:numbers',ids).correct,3);
  const retry=visualAssessmentRecords('numbers',round,{...assisted,assisted:false},{indices:[1,2],day});
  assert.deepEqual(retry.map(item=>item.id),[ids[1],ids[2]],'A retry re-assessed supplied context anchors');
  assert.ok(retry.every(item=>item.status==='correct'));
  f.api.recordMany('visual:numbers',retry);
  assert.equal(f.api.summary('visual:numbers',ids).correct,5);
  assert.equal(f.api.summary('visual:numbers',ids).wrong,0,'Corrected retry did not leave the wrong queue');
  const unchecked={...attempt,assignments:[0,1,2,3,4],checkedCorrect:[]};
  assert.equal(visualAssessmentRecords('numbers',round,unchecked,{shown:true,entries:f.api.entries('visual:numbers'),day}).length,5,
    'Unassessed placements became earned credit when shown');
  assert.equal(visualAssessmentRecords('numbers',round,attempt,{shown:true,entries:f.api.entries('visual:numbers'),day:'2026-12-02'}).length,5,
    'Yesterday’s checked placements were credited today');

  // Recover different noun sets, deduplicate fixed questions, and ignore stale
  // IDs instead of placing a learner in a question with different wording.
  const noun0=createVisualActivities(0).articles[0],noun2=createVisualActivities(2).articles[0];
  const contraction=version2.articles.find(round=>round.id==='su');
  const records=[
    {id:visualItemId('articles',noun0,0),status:'wrong',meta:{variant:0}},
    {id:visualItemId('articles',noun2,0),status:'shown',meta:{variant:2}},
    {id:visualItemId('articles',contraction,2),status:'wrong',meta:{variant:2}},
    {id:'deleted-question',status:'wrong',meta:{variant:0}}
  ];
  const queue=createVisualRetryQueue('articles',records);
  assert.equal(queue.length,3);
  assert.deepEqual(queue.map(item=>[item.roundId,item.variant]),[['definite',0],['definite',2],['su',2]]);
  for(const group of queue) {
    const original=createVisualActivities(group.variant).articles.find(round=>round.id===group.roundId);
    assert.deepEqual(group.tileIndices.map(index=>visualItemId('articles',original,index)),group.itemIds);
  }
  assert.equal(createVisualRetryQueue('articles',[...records,records[0]]).flatMap(item=>item.itemIds).length,3,'A duplicate event expanded the retry queue');
  assert.equal(createVisualRetryQueue('articles',records.map(item=>({...item,status:'correct'}))).length,0);
  assert.equal(createVisualRetryQueue('missing',records).length,0);
  const fallback=createVisualRetryQueue('articles',[{...records[0],meta:{variant:99}}]);
  assert.equal(fallback[0].variant,0,'Malformed metadata prevented a valid canonical retry');
}

async function main() {
  if(process.argv.includes('--timezone')) {timezoneFixture();return;}
  checkTugOfWar();
  checkLedger();
  await checkVisual();
  console.log('PASS Practice progress: full-width tug-of-war proportions; local calendar days and DST; latest unique assessments; shown versus earned results; safe explicit denominators; cross-tab writes; singleton updates; bounded/malformed/unavailable storage; 502 stable visual matches; preserved question identities; variant-aware wrong queues; retained correct anchors; assisted reset cannot earn credit.');
}
main().catch(error=>{console.error(error);process.exitCode=1;});
