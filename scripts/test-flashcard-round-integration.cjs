'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const plain=value=>JSON.parse(JSON.stringify(value));
function storage(initial={}) {
  const values=new Map(Object.entries(initial));
  return {get length(){return values.size;},key:index=>[...values.keys()][index] ?? null,getItem:key=>values.get(key) ?? null,setItem:(key,value)=>values.set(key,String(value)),removeItem:key=>values.delete(key),values};
}
function harness({session=storage(),local=storage(),url='https://course.test/?page=card&lesson=PRACTICE&roundSize=10',restore=false}={}) {
  const location={href:url,search:new URL(url).search,hash:new URL(url).hash};
  const setURL=value=>{const next=new URL(value,location.href);location.href=next.href;location.search=next.search;location.hash=next.hash;};
  const listeners={};
  const add=(name,fn)=>(listeners[name]??=[]).push(fn);
  const cards=Array.from({length:72},(_,i)=>({key:'a'+i,lesson:'PRACTICE',deck:'01 ARE',prompt:'Say the Italian form.'}))
    .concat(Array.from({length:30},(_,i)=>({key:'e'+i,lesson:'PRACTICE',deck:'02 ERE',prompt:'Say the Italian form.'})))
    .concat(Array.from({length:15},(_,i)=>({key:'l'+i,lesson:'L1',deck:'Greetings',prompt:'Say hello.'})));
  class FixedDate extends Date {constructor(...args){super(...(args.length?args:['2026-12-02T12:00:00Z']));}static now(){return 1796212800000;}}
  const window={localStorage:local,sessionStorage:session,addEventListener:add,dispatchEvent(){},scrollTo(){},scrollBy(){},
    ItalianPracticeRoutes:{has:page=>page==='today'},
    ItalianDailyVerbCards:{collection:{id:'PRACTICE',title:'Verb Flashcards',it:'Carte Sui Verbi'},collectionCards:rows=>rows.filter(card=>card.lesson==='PRACTICE')},
    ItalianPracticeProgress:{dayKey:()=> '2026-12-02',subscribe(){},summary:()=>({wrongIds:['a1','a2','a3','a4','a5','a6','e1']}),record(){}},
    ItalianPracticeProgressView:{render:()=>''},
    ItalianCourseChrome:{breadcrumb:()=>''},
    ItalianUI:{language:'en'}
  };
  const context={window,document:{title:'Cards',addEventListener:add,getElementById:()=>null,hidden:false},localStorage:local,sessionStorage:session,location,URL,URLSearchParams,cards,Date:FixedDate,
    matchMedia:()=>({matches:false}),history:{pushState:(_a,_b,value)=>setURL(value),replaceState:(_a,_b,value)=>setURL(value)},requestAnimationFrame:fn=>fn(),setTimeout:fn=>fn(),CustomEvent:class{},console};
  vm.createContext(context);
  if(restore)vm.runInContext(read('learning-resume-v2.js'),context);
  vm.runInContext(read('study/flashcard-rounds.js'),context);
  vm.runInContext(read('learning-session-v1.js'),context);
  let source=read('guided-course-v2.js');
  assert.ok(source.endsWith('  activate();\n})();\n'),'Player bootstrap changed; update test harness intentionally');
  source=source.replace(/  activate\(\);\n\}\)\(\);\n$/,
    `  ready=true;
  root={querySelector:()=>null};
  render=()=>{window.__lastCardHTML=state.page==='card'?cardPage():'';};
  window.__roundTest={
    setState(value){state={page:'card',lesson:'PRACTICE',deck:'01 ARE',index:0,finished:false,reviewOnly:false,practiceRetry:false,retryRun:'',roundSize:10,...value};},
    getState:()=>({...state}),activeCardList,cardPage,practiceRound,practiceRoundScope,selectedPracticeRound,resetPracticeRound,
    urlFor,stateFromUrl,startReviewAgain,completeTopic,nextDestination,markViewed,resume,moveCard,navigate,recordPracticeRound
  };
})();\n`);
  vm.runInContext(source,context);
  const api=window.__roundTest;
  api.setState(api.stateFromUrl());
  api.cardPage();
  return {api,window,context,session,local,location,setURL,listeners};
}
const h=harness();
let list=h.api.activeCardList();
assert.equal(list.length,10,'Ordinary PRACTICE defaults to a short round');
assert.ok(list.every(card=>card.deck==='01 ARE'));
const keys=list.map(card=>card.key);
h.api.markViewed();h.api.recordPracticeRound(list[0],'known');
h.api.moveCard(1);
assert.equal(h.api.resume().roundSize,10);
assert.equal(h.api.resume().index,1);
const reloaded=harness({session:h.session,local:h.local,url:h.location.href});
assert.equal(reloaded.api.getState().index,1);
assert.deepEqual(plain(reloaded.api.activeCardList().map(card=>card.key)),plain(keys));
assert.equal(reloaded.api.practiceRound(reloaded.api.activeCardList()).results[keys[0]],'known');
const oldScope=reloaded.api.practiceRoundScope();
reloaded.api.navigate({...reloaded.api.getState(),roundSize:5,index:0});
assert.equal(reloaded.api.activeCardList().length,5);
assert.notEqual(reloaded.api.practiceRoundScope(),oldScope);
assert.equal(Object.keys(reloaded.api.practiceRound(reloaded.api.activeCardList()).results).length,0);
reloaded.api.navigate({...reloaded.api.getState(),roundSize:10,index:0});
assert.deepEqual(plain(reloaded.api.activeCardList().map(card=>card.key)),plain(keys));
assert.equal(reloaded.api.practiceRound(reloaded.api.activeCardList()).results[keys[0]],'known');
reloaded.api.completeTopic();
assert.equal(reloaded.api.getState().finished,true);
assert.equal(reloaded.api.resume().finished,true,'Home Resume must reopen completed results without clearing their scores');
assert.equal(reloaded.api.practiceRound(reloaded.api.activeCardList()).complete,true);
assert.ok(!JSON.parse(reloaded.session.getItem('italianCourseSessionProgressV2')).flashcards.completed,'Ten cards cannot complete a 72-card topic');
const completed=harness({session:reloaded.session,local:reloaded.local,url:reloaded.location.href});
assert.equal(completed.api.getState().finished,true);
assert.deepEqual(plain(completed.api.activeCardList().map(card=>card.key)),plain(keys));
assert.equal(completed.api.practiceRound(completed.api.activeCardList()).results[keys[0]],'known');
completed.api.navigate({...completed.api.getState(),index:0,finished:false});
assert.equal(completed.api.activeCardList().length,10);
assert.equal(completed.api.resume().finished,false,'Starting the next round must replace the completed resume before a first flip');
assert.notDeepEqual(plain(completed.api.activeCardList().map(card=>card.key)),plain(keys),'Starting the completed selection advances to a fresh round');
assert.equal(Object.keys(completed.api.practiceRound(completed.api.activeCardList()).results).length,0);
const newKeys=completed.api.activeCardList().map(card=>card.key);
completed.api.recordPracticeRound(completed.api.activeCardList()[0],'again');
completed.api.recordPracticeRound(completed.api.activeCardList()[1],'unsure');
completed.api.startReviewAgain();
assert.equal(completed.api.getState().reviewOnly,true);
assert.deepEqual(new Set(completed.api.activeCardList().map(card=>card.key)),new Set(newKeys.slice(0,2)),'Round review includes only marked cards, without applying the size cap');
completed.api.setState({practiceRetry:true,reviewOnly:true,deck:'',roundSize:5});
assert.equal(completed.api.activeCardList().length,7,'Today retry includes all seven wrong cards even with a five-card preference');
const retryURL=completed.api.urlFor(completed.api.getState());
assert.ok(!new URL(retryURL,'https://course.test').searchParams.has('roundSize'));
completed.api.setState({lesson:'L1',deck:'Greetings',roundSize:5});
assert.equal(completed.api.activeCardList().length,15,'Lesson flashcards keep their full selected topic');
completed.api.setState({roundSize:20});
assert.equal(completed.api.nextDestination().roundSize,20);
completed.api.completeTopic(true);
assert.equal(completed.api.getState().deck,'02 ERE');
assert.equal(completed.api.activeCardList().length,20);

// The cross-visit resume mechanism must keep the actual selection, not only ratings.
vm.runInContext(read('learning-resume-v2.js'),completed.context);
completed.window.ItalianLearningResume.save();
const saved=JSON.parse(completed.local.getItem('italianLearningResumeV2'));
assert.ok(saved.entries['italianFlashcardSelections.v1'],'Persistent resume must include selected card keys and round generation');
const reopened=harness({local:completed.local,url:completed.location.href,restore:true});
assert.deepEqual(plain(reopened.api.activeCardList().map(card=>card.key)),plain(completed.api.activeCardList().map(card=>card.key)));
assert.equal(reopened.api.getState().roundSize,20);
console.log('Flashcard integration passed: short rounds, URL/reload/resume, size isolation, completion, new selection, exact reviews, uncapped retries, full lesson decks and cross-visit recovery.');
