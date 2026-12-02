#!/usr/bin/env node
'use strict';
// Independent grammar expectations and exact timer boundaries for visual review.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {pathToFileURL} = require('node:url');
const root = path.resolve(__dirname,'..');
const plain = html => String(html).replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&#39;/g,"'")
  .replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
const ids = ['definite','indefinite','plural-the','some-plural','singular-to-plural','some-food','di','in','su','da','from-a'];
const masculine = new Set('telefono libro stivale orologio divano aereo specchio stadio fiore ponte albergo pane zucchero olio amico zaino studente parco ufficio sapone letto albero tavolo negozio studio'.split(' '));
const feminine = new Set('macchina porta isola sedia cravatta aula onda nave pasta acqua scuola amica casa notte torre banca mela'.split(' '));
const special = new Set('stivale specchio stadio zucchero scuola zaino studente studio'.split(' '));

// Plurals with a spelling change are explicit; this is not a general suffix guesser.
const nounForms = {
  telefono:'telefoni',libro:'libri',stivale:'stivali',macchina:'macchine',porta:'porte',orologio:'orologi',isola:'isole',
  divano:'divani',aereo:'aerei',specchio:'specchi',stadio:'stadi',sedia:'sedie',cravatta:'cravatte',aula:'aule',onda:'onde',
  fiore:'fiori',ponte:'ponti',nave:'navi',albergo:'alberghi',pane:null,zucchero:null,pasta:null,olio:null,acqua:null,
  scuola:'scuole',amico:'amici',amica:'amiche',casa:'case',zaino:'zaini',studente:'studenti',parco:'parchi',ufficio:'uffici',
  notte:'notti',sapone:'saponi',letto:'letti',torre:'torri',albero:'alberi',tavolo:'tavoli',negozio:'negozi',studio:'studi',banca:'banche',mela:'mele'
};

const joinedCases = {
  di:[['di + la','della','feminine','singular',['consonant']],['di + i','dei','masculine','plural',['consonant']],
    ['di + gli','degli','masculine','plural',['vowel','special']],['di + le','delle','feminine','plural',['any']]],
  in:[['in + il','nel','masculine','singular',['consonant']],['in + la','nella','feminine','singular',['consonant']],
    ['in + gli','negli','masculine','plural',['vowel','special']],['in + le','nelle','feminine','plural',['any']]],
  su:[['su + il','sul','masculine','singular',['consonant']],['su + la','sulla','feminine','singular',['consonant']],
    ['su + l’','sull’','masculine or feminine','singular',['vowel']],['su + i','sui','masculine','plural',['consonant']]],
  da:[['da + il','dal','masculine','singular',['consonant']],['da + lo','dallo','masculine','singular',['special']],
    ['da + la','dalla','feminine','singular',['consonant']],['da + gli','dagli','masculine','plural',['vowel','special']]]
};

const fromCases = [
  [['from a shop','da un negozio','negozio','indefinite'],['from the shop','dal negozio','negozio','definite'],
    ['from a school','da una scuola','scuola','indefinite'],['from the school','dalla scuola','scuola','definite']],
  [['from a park','da un parco','parco','indefinite'],['from the park','dal parco','parco','definite'],
    ['from a bank','da una banca','banca','indefinite'],['from the bank','dalla banca','banca','definite']],
  [['from an office','da un ufficio','ufficio','indefinite'],['from the office','dall’ufficio','ufficio','definite'],
    ['from a classroom','da un’aula','aula','indefinite'],['from the classroom','dall’aula','aula','definite']],
  [['from a hotel','da un albergo','albergo','indefinite'],['from the hotel','dall’albergo','albergo','definite'],
    ['from an island','da un’isola','isola','indefinite'],['from the island','dall’isola','isola','definite']],
  [['from a studio','da uno studio','studio','indefinite'],['from the studio','dallo studio','studio','definite'],
    ['from a school','da una scuola','scuola','indefinite'],['from the school','dalla scuola','scuola','definite']],
  [['from an office','da un ufficio','ufficio','indefinite'],['from the office','dall’ufficio','ufficio','definite'],
    ['from a bank','da una banca','banca','indefinite'],['from the bank','dalla banca','banca','definite']]
];

const typeFor = id => ['some-plural','some-food','di'].includes(id) ? 'partitive' : id==='indefinite' ? 'indefinite' : 'definite';
const numberFor = id => ['plural-the','some-plural','singular-to-plural'].includes(id) ? 'plural' : 'singular';
const genderFor = noun => masculine.has(noun) ? 'masculine' : feminine.has(noun) ? 'feminine' : null;
const startFor = noun => special.has(noun) ? 'special' : /^[aeiou]/.test(noun) ? 'vowel' : 'consonant';

// This grammatical decision is independent of the implementation's authored tile groups.
function expectedArticle(noun,number,type) {
  const gender=genderFor(noun),beginning=startFor(noun);
  assert.ok(gender,'Missing independently checked noun: '+noun);
  if(type==='indefinite') {
    assert.equal(number,'singular');
    return gender==='feminine' ? beginning==='vowel'?'un’':'una' : beginning==='special'?'uno':'un';
  }
  const article=number==='plural' ? gender==='feminine'?'le':beginning==='consonant'?'i':'gli' :
    beginning==='vowel'?'l’':gender==='feminine'?'la':beginning==='special'?'lo':'il';
  return type==='partitive'?{il:'del',lo:'dello','l’':'dell’',la:'della',i:'dei',gli:'degli',le:'delle'}[article]:article;
}

function checkEntry(entry,noun,number,type,sourceNumber) {
  assert.equal(entry.nounKey,noun);
  assert.deepEqual(entry.genders,[genderFor(noun)]);
  assert.equal(entry.number,number);
  assert.equal(entry.articleType,type);
  assert.deepEqual(entry.starts,[startFor(noun)]);
  assert.equal(entry.sourceNumber,sourceNumber);
  assert.equal(entry.noun,sourceNumber?noun+' → '+nounForms[noun]:number==='plural'?nounForms[noun]:noun);
}

async function main() {
  global.window={};
  const url=name=>pathToFileURL(path.join(root,'study',name)).href;
  const [policy,review,factory,reference,results,bank]=await Promise.all([
    import(url('visual-skip-policy.js')),import(url('visual-article-review.js')),
    import(url('visual-article-rounds.js')),import(url('grammar-reference-data.js')),
    import(url('visual-result-review.js')),import(url('visual-exercise-bank.js'))
  ]);
  await import(url('daily-verbs.js'));
  const now=1806537600000,deadline=now+30000;
  assert.equal(policy.SKIP_DELAY_MS,30000);
  assert.equal(policy.createSkipDeadline(now),deadline);
  for(const [at,seconds,allowed] of [[now,30,false],[now+1,30,false],[now+1000,29,false],
    [deadline-1000,1,false],[deadline-1,1,false],[deadline,0,true],[deadline+60000,0,true]]) {
    assert.equal(policy.remainingSkipSeconds(deadline,at),seconds,'Countdown boundary '+at);
    assert.equal(policy.canSkip({skipReadyAt:deadline,finished:false},at),allowed,'Skip boundary '+at);
    assert.equal(policy.canSkip({skipReadyAt:deadline,finished:true},at),false,'Finished rounds cannot be skipped');
  }
  assert.equal(policy.normaliseSkipDeadline(now+12000,now),now+12000,'Valid restored countdown was reset');
  assert.equal(policy.normaliseSkipDeadline(now-4000,now),now-4000,'An expired saved wait was extended');
  for(const value of [undefined,null,NaN,Infinity,-1,'0',{},now+30001]) {
    assert.equal(policy.normaliseSkipDeadline(value,now),deadline,'Bad or implausibly distant deadline must start a full wait');
    assert.equal(policy.canSkip({skipReadyAt:value,finished:false},now),false,'Invalid deadline bypassed the wait');
  }
  assert.equal(policy.canSkip(null,now),false);
  assert.equal(policy.canSkip(undefined,now),false);
  const unchanged={skipReadyAt:deadline,finished:false,first:2,assignments:[0,-1]};
  const before=JSON.stringify(unchanged);
  policy.canSkip(unchanged,now);policy.remainingSkipSeconds(unchanged.skipReadyAt,now);
  assert.equal(JSON.stringify(unchanged),before,'Timer inspection mutated the saved attempt');

  assert.equal(factory.ARTICLE_VARIANT_COUNT,6);
  assert.deepEqual(Object.keys(review.ARTICLE_NOUNS).sort(),Object.keys(nounForms).sort());
  assert.ok(Object.isFrozen(review.ARTICLE_NOUNS) && Object.isFrozen(review.ARTICLE_RULES));
  for(const [noun,plural] of Object.entries(nounForms)) {
    const record=review.ARTICLE_NOUNS[noun];
    assert.equal(record.singular,noun);
    assert.equal(record.plural,plural,noun+' plural');
    assert.equal(record.gender,genderFor(noun),noun+' gender');
    assert.equal(record.start,startFor(noun),noun+' beginning');
    assert.ok(Object.isFrozen(record));
  }
  // Cross-check reused spelling/gender against the existing canonical reference examples.
  for(const row of [...reference.nounPatterns,...reference.nounSpelling]) {
    const record=review.ARTICLE_NOUNS[row.singular.word];
    if(!record)continue;
    assert.equal(record.plural,row.plural.word);
    assert.equal(record.gender,row.gender);
  }
  const source=fs.readFileSync(path.join(root,'lesson6/content.js'),'utf8');
  const literal=source.match(/const pluralRows\s*=\s*(\[[\s\S]*?\n\]);/)?.[1];
  assert.ok(literal,'Original Lesson 6 plural sheet is missing');
  const pluralRows=vm.runInNewContext('('+literal+')');
  for(const [singular,plural,note] of pluralRows) {
    const key=singular.replace(/^(?:un’|una |uno |un )/,'');
    const record=review.ARTICLE_NOUNS[key];
    assert.ok(record,'Missing noun from Laura’s plural sheet: '+key);
    assert.equal(record.plural,plural.replace(/^(?:dei |degli |delle )/,''));
    assert.equal(record.gender,note.startsWith('Feminine')?'feminine':'masculine');
  }

  const variants=Array.from({length:6},(_,index)=>factory.createArticleRounds(index));
  for(const [variant,rounds] of variants.entries()) {
    assert.deepEqual(rounds.map(round=>round.id),ids,'Stable article round IDs/order changed');
    for(const round of rounds) {
      assert.equal(round.variant,variant);
      assert.ok(round.title && round.task && round.hint && round.model);
      assert.ok(round.articleReview.note.length>40,'Review needs a useful explanation: '+round.id);
      assert.equal(round.rowReview.length,round.boxes.length);
      assert.equal(round.articleReview.rows.length,round.boxes.length);
      assert.ok(round.articleReview.examples.length>=round.boxes.length,'Missing whole phrase examples: '+round.id);
      assert.equal(new Set(round.tiles.map(tile=>tile.text)).size,round.tiles.length,'Ambiguous duplicate tile text: '+round.id);
      for(const tile of round.tiles) {
        assert.ok(Number.isInteger(tile.box) && tile.box>=0 && tile.box<round.boxes.length,'Invalid target mapping');
      }
      round.boxes.forEach((box,index)=>{
        assert.ok(round.tiles.some(tile=>tile.box===index),'An answer box has no correct tile: '+box);
        assert.ok(round.rowReview[index].includes('class="gram '),'Grammar labels are missing: '+round.id+'/'+box);
        assert.equal(round.rowReview[index],review.renderArticleRowReview(round,index));
      });
      assert.equal(round.examplesHTML,review.renderArticleExamples(round));
      for(const example of round.articleReview.examples) {
        assert.ok(example.italian && example.english,'Both sides of the worked example are required');
        assert.ok(plain(round.examplesHTML).includes(example.italian));
        assert.ok(plain(round.examplesHTML).includes(example.english));
        assert.doesNotMatch(example.italian,/\b(?:undefined|null|NaN)\b/);
      }
      if(joinedCases[round.id]) {
        const cases=joinedCases[round.id];
        assert.equal(round.variesNouns,false);
        assert.deepEqual(round.boxes,cases.map(row=>row[0]));
        assert.deepEqual(round.tiles.map(tile=>[tile.text,tile.box]),cases.map((row,index)=>[row[1],index]));
        cases.forEach(([,answer,gender,number,starts],index)=>{
          const entries=round.articleReview.rows[index].entries;
          assert.equal(entries.length,1);
          assert.deepEqual(entries[0].genders,gender.split(' or '),answer+' gender');
          assert.equal(entries[0].number,number,answer+' number');
          assert.equal(entries[0].articleType,typeFor(round.id),answer+' type');
          assert.deepEqual(new Set(entries[0].starts),new Set(starts),answer+' starting sounds');
        });
      } else if(round.id==='from-a') {
        assert.equal(round.variesNouns,true);
        assert.deepEqual(round.boxes,fromCases[variant].map(row=>row[0]));
        assert.deepEqual(round.tiles.map(tile=>tile.text),fromCases[variant].map(row=>row[1]));
        fromCases[variant].forEach(([,phrase,noun,type],index)=>{
          checkEntry(round.articleReview.rows[index].entries[0],noun,'singular',type);
          assert.ok(round.model.includes(phrase));
        });
      } else {
        assert.equal(round.variesNouns,true);
        assert.equal(round.many,true);
        const number=numberFor(round.id),type=typeFor(round.id),recall=round.id==='singular-to-plural';
        if(recall)assert.deepEqual(round.boxes,['i','gli','le'],'Plural recall must not provide a matching noun cue');
        round.boxes.forEach((article,index)=>{
          const tiles=round.tiles.filter(tile=>tile.box===index);
          const entries=round.articleReview.rows[index].entries;
          assert.equal(entries.length,tiles.length);
          tiles.forEach((tile,position)=>{
            const noun=recall || number==='singular'?tile.text:Object.keys(nounForms).find(key=>nounForms[key]===tile.text);
            assert.ok(noun,'Unknown authored noun form: '+tile.text);
            assert.equal(tile.meaning,review.ARTICLE_NOUNS[noun][(recall?'singular':number)+'Meaning'],
              'Each noun needs its English meaning before placement');
            assert.equal(article,expectedArticle(noun,number,type),'Incorrect placement: '+tile.text+' → '+article);
            checkEntry(entries[position],noun,number,type,recall?'singular':undefined);
            if(recall) {
              assert.equal(tile.answerText,nounForms[noun]);
              assert.notEqual(tile.text,tile.answerText,'Singular/plural recall became direct text matching');
              assert.ok(round.model.includes(tile.text+' → '+article+' '+tile.answerText));
              assert.ok(!round.boxes.some(box=>box.includes(tile.text)),'The target gives away the identical noun');
            }
          });
        });
      }
    }
    const definite=rounds.find(round=>round.id==='definite');
    const lReview=definite.rowReview[definite.boxes.indexOf('l’')];
    assert.match(lReview,/class="gram masc"/);
    assert.match(lReview,/class="gram fem"/);
    const su=rounds.find(round=>round.id==='su');
    assert.match(su.rowReview[2],/masculine<\/span> or <span class="gram fem">feminine/);
    assert.match(plain(su.examplesHTML),/sull’/);
    assert.match(plain(rounds.find(round=>round.id==='di').examplesHTML),/of the/,'The same di spelling can have another meaning');
  }
  for(const id of ids) {
    const rounds=variants.map(rows=>rows.find(row=>row.id===id));
    if(rounds[0].variesNouns) {
      assert.equal(new Set(rounds.map(round=>JSON.stringify(round.tiles.map(tile=>tile.text)))).size,
        id==='some-food'?3:6,'Each noun set should differ within its checked vocabulary: '+id);
    } else {
      assert.equal(new Set(rounds.map(round=>JSON.stringify(round.articleReview.examples))).size,6,'Fixed contractions need varied full phrase examples: '+id);
    }
  }
  assert.equal(Object.keys(review.ARTICLE_RECALL_NOUN_FORMS).length,34,'Each plural-recall noun needs authored coloured parts');
  for(const rounds of variants) {
    const recall=rounds.find(round=>round.id==='singular-to-plural');
    const html=recall.rowReview.join('');
    assert.equal((html.match(/class="noun-stem"/g)||[]).length,12);
    assert.equal((html.match(/class="noun-ending"/g)||[]).length,12,'Both singular and plural endings should remain visible');
    for(const tile of recall.tiles)assert.ok(plain(html).includes(tile.text+' → '+tile.answerText));
  }
  const recallNoun=noun=>review.renderArticleRowReview({articleReview:{rows:[{entries:[
    review.articleNounReview(noun,{number:'plural',sourceNumber:'singular',articleType:'definite'})
  ]}]}},0);
  assert.match(recallNoun('albergo'),/<span class="noun-stem">alberg<\/span><span class="noun-spelling">h<\/span><span class="noun-ending">i<\/span>/);
  assert.match(recallNoun('amica'),/<span class="noun-stem">amic<\/span><span class="noun-spelling">h<\/span><span class="noun-ending">e<\/span>/);
  assert.doesNotMatch(recallNoun('amico'),/class="noun-spelling"/,'Amici must not acquire a spelling-support h');
  assert.deepEqual(factory.createArticleRounds(),variants[0]);
  assert.deepEqual(factory.createArticleRounds(6),variants[0]);
  const isolated=factory.createArticleRounds(0);
  isolated[0].tiles[0].text='changed in test';
  assert.notEqual(factory.createArticleRounds(0)[0].tiles[0].text,'changed in test','A practice draft mutated the shared question bank');
  assert.throws(()=>review.articleNounReview('unknown'),/Unknown/);
  assert.throws(()=>review.articleNounReview('olio',{number:'plural'}),/No authored/);
  assert.equal(review.renderArticleRowReview(null,0),'');
  assert.equal(review.renderArticleRowReview(variants[0][0],-1),'');
  assert.equal(review.renderArticleExamples(null),'');
  const unsafe={articleReview:{rows:[{entries:[{noun:'<img src=x onerror=alert(1)>',genders:['feminine'],number:'singular',articleType:'definite',starts:['vowel']}]}],
    examples:[{italian:'<script>alert(1)</script>',english:'<img src=x>'}]}};
  const escaped=review.renderArticleRowReview(unsafe,0)+review.renderArticleExamples(unsafe);
  assert.doesNotMatch(escaped,/<(?:img|script)\b/);
  assert.match(escaped,/&lt;img/);
  assert.match(escaped,/&lt;script/);

  // A retry works through an actual mistake, while the full key remains in completed Examples.
  const articleRound=variants[0][0];
  const retryAssignments=articleRound.tiles.map(tile=>tile.box);
  retryAssignments[2]=0; // The boot was put under il; the first two answers were already correct.
  assert.equal(results.renderResultDetail(articleRound,'articles',{finished:false,marked:false,assignments:retryAssignments}), '');
  const retry=results.renderResultDetail(articleRound,'articles',{finished:false,marked:true,assignments:retryAssignments});
  assert.equal((retry.match(/class="visual-example"/g)||[]).length,1);
  assert.ok(plain(retry).includes('lo stivale') && plain(retry).includes('the boot'),'Retry did not target the misplaced noun');
  assert.ok(!plain(retry).includes('il telefono'),'Retry repeated an already-correct first tile');
  assert.match(plain(retry),/A pattern to try/);
  const full=results.renderRoundExamples(articleRound,'articles');
  assert.equal((full.match(/class="visual-example"/g)||[]).length,7);
  for(const example of articleRound.articleReview.examples) {
    assert.ok(plain(full).includes(example.italian) && plain(full).includes(example.english));
  }
  const finished=results.renderResultDetail(articleRound,'articles',{finished:true,marked:true,assignments:articleRound.tiles.map(tile=>tile.box)});
  assert.equal((finished.match(/class="visual-example"/g)||[]).length,2);
  assert.match(plain(finished),/Why these answers work/);
  const numbersRound={id:'three-numbers',hint:'Read the number.',boxes:['0','3','6'],tiles:[{text:'zero',box:0},{text:'tre',box:1},{text:'sei',box:2}]};
  const numberRetry=results.renderResultDetail(numbersRound,'numbers',{finished:false,marked:true,assignments:[0,2,1]});
  assert.match(numberRetry,/lang="it"[^>]*>tre<\/span>/);
  assert.match(numberRetry,/lang="en-GB">3<\/span>/);
  assert.doesNotMatch(numberRetry,/lang="it">zero<\/span>/);
  const verbs=window.ItalianDailyVerbs.verbs;
  const verbRound={id:'finire',verbName:'finire',people:[2,4,5],hint:'Use the whole verb.',
    boxes:['lui / lei finisc…','voi fin…','loro finisc…'],tiles:[{text:'-e',box:0},{text:'-ite',box:1},{text:'-ono',box:2}]};
  const verbExamples=results.renderRoundExamples(verbRound,'verbs',verbs);
  for(const phrase of ['io finisco','tu finisci','lui / lei / Lei finisce','noi finiamo','voi finite','loro finiscono']) {
    assert.ok(plain(verbExamples).includes(phrase),'Verb Examples omitted a whole form: '+phrase);
  }
  assert.match(verbExamples,/class="verb-ending"[^>]*>iamo<\/span>/);
  assert.ok((verbExamples.match(/class="verb-ending"/g)||[]).length>=6,'Verb endings lost their shared highlighting');
  const verbRetry=results.renderResultDetail(verbRound,'verbs',{finished:false,marked:true,assignments:[0,2,1]},verbs);
  assert.ok(plain(verbRetry).includes('voi finite'),'Verb retry did not target the wrong person');
  assert.ok(!plain(verbRetry).includes('lui / lei / Lei finisce'),'Verb retry repeated the already-correct person');
  assert.ok(plain(verbRetry).includes('you finish (plural)'),'The full verb needs its English meaning');
  const sentenceRound={id:'work',hint:'Start with the subject.',model:'Noi lavoriamo in una scuola.',english:'We work in a school.',
    boxes:['1. Subject','2. Verb','3. Place'],tiles:[{text:'Noi',box:0},{text:'lavoriamo',box:1},{text:'in una scuola',box:2}]};
  const sentenceExamples=results.renderRoundExamples(sentenceRound,'sentence');
  assert.ok(plain(sentenceExamples).includes(sentenceRound.model));
  assert.ok(plain(sentenceExamples).includes(sentenceRound.english));

  const activities=bank.createVisualActivities();
  for(const activity of ['verbs','forms'])for(const round of activities[activity]) {
    const verb=verbs.find(item=>item.name===round.verbName);
    assert.ok(verb && round.task.includes(verb.meaning),'The question must explain its verb before an answer');
    const examples=plain(results.renderRoundExamples(round,activity,verbs));
    for(const form of verb.forms)assert.ok(examples.includes(form),'Missing present form: '+verb.name+'/'+form);
    assert.ok(examples.includes('we ') && examples.includes('they '),'Plural English forms are missing');
  }
  for(const name of ['chiamarsi','venire','andare','potere','volere','capire','finire','leggere','dormire','prendere']) {
    assert.deepEqual(activities.forms.find(round=>round.id===name+'-plural').people,[3,4,5]);
  }
  for(const round of activities.sounds) {
    const examples=plain(results.renderRoundExamples(round,'sounds'));
    for(const tile of round.tiles) {
      assert.ok(tile.meaning && tile.meaning===bank.VISUAL_SOUND_MEANINGS[tile.text]);
      assert.ok(examples.includes(tile.text) && examples.includes(tile.meaning),'A pronunciation result lost its vocabulary meaning');
    }
  }
  for(const round of activities.numbers) {
    const examples=plain(results.renderRoundExamples(round,'numbers'));
    for(const tile of round.tiles) {
      assert.equal(tile.meaning,undefined,'The English number would give away its matching answer');
      assert.ok(tile.answerMeaning && examples.includes(tile.answerMeaning),'Number feedback needs the English meaning');
    }
  }

  // Only checked outcomes pull a round's balance; it survives movement and reset.
  const current=activities.forms.find(round=>round.id==='chiamarsi');
  const currentIds=current.tiles.map((_,index)=>bank.visualItemId('forms',current,index));
  const draft={assignments:[0,2,1],roundResults:{},first:1,checkedCorrect:[0],progressDay:'2026-12-01'};
  const summary=options=>bank.visualRoundSummary('forms',current,draft,options);
  const apply=records=>{for(const record of records)draft.roundResults[record.id]=record.status;};
  assert.deepEqual(summary(),{total:3,correct:0,wrong:0,attempted:0,unattempted:3});
  const firstRecords=bank.visualAssessmentRecords('forms',current,draft,{day:draft.progressDay});
  apply(firstRecords);
  assert.deepEqual(summary(),{total:3,correct:1,wrong:2,attempted:3,unattempted:0});
  draft.assignments=[0,1,2];
  assert.equal(summary().correct,1,'Moving a tile awarded unassessed credit');
  const shown=bank.visualAssessmentRecords('forms',current,draft,
    {shown:true,entries:firstRecords,day:draft.progressDay});
  apply(shown);
  assert.equal(draft.roundResults[currentIds[0]],'correct','Skip erased a genuinely checked correct answer');
  assert.equal(summary().wrong,2,'Showing an answer must pull the red side');
  draft.assisted=true;
  apply(bank.visualAssessmentRecords('forms',current,draft,
    {entries:firstRecords,day:draft.progressDay}));
  assert.equal(summary().correct,1,'Reset after reveal awarded new green credit');
  assert.equal(draft.first,1,'Later outcomes rewrote the first check');
  assert.deepEqual(summary({indices:[1,2]}),{total:2,correct:0,wrong:2,attempted:2,unattempted:0},
    'Supplied anchors must not enter the retry-round balance');
  assert.equal(bank.visualRoundSummary('forms',current,{...draft,roundResults:{}}).attempted,0,'A new round inherited old results');
  assert.equal(bank.visualRoundSummary('forms',current,{marked:true,assignments:[0,2,1]}).correct,1,'A checked older draft lost its result');
  assert.equal(bank.visualRoundSummary('forms',current,{finished:true,revealed:true,assignments:[0,1,2]}).wrong,3,'An older reveal became earned credit');
  assert.equal(bank.visualRoundSummary('forms',current,{first:1,assignments:[0,1,2]}).attempted,0,'Unassessed older placements became a fabricated result');

  const html=fs.readFileSync(path.join(root,'study/visual-exercises.html'),'utf8');
  assert.match(html,/id="visual-skip"[^>]*disabled/);
  assert.match(html,/id="visual-skip-countdown"/);
  assert.match(html,/id="visual-result-detail"/);
  assert.doesNotMatch(html,/id="visual-reveal"|Show solution/,'The old reveal button bypasses the timed Skip policy');
  console.log('PASS Visual review: exact 30-second timing; six article vocabulary sets with three checked food sets; independent grammar and coloured plural forms; complete English meanings; singular/plural verb variation; checked round balances and retry anchors; assisted-answer policy; isolated drafts and escaped text.');
}

main().catch(error=>{console.error(error);process.exitCode=1;});
