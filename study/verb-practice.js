import {infinitiveGuide,pronunciation} from './verb-pronunciation.js?v=20261211';
import {usesBe,data,origins,all,people,shuffle,isc,group,type,norm,titles,context,parts as getParts,describe as description,english as translation,assess as evaluateAnswer,tenseKeys} from './verb-worksheet-model.js?v=1';
export function mountPractice(main,signal){
 const host=main.querySelector('[data-worksheet]');
 const root=host.attachShadow({mode:'open'});
 const $=id=>root.getElementById(id);
 const params=new URLSearchParams(location.search);
 let tense=Math.max(0,tenseKeys.indexOf(params.get('tense')));
 const parts=(i,j)=>getParts(i,j,tense), english=(i,j)=>translation(i,j,tense), describe=i=>description(i,tense), assess=(i,j,x,m)=>evaluateAnswer(i,j,x,m,tense);
 const storageKey='italianVerbWorksheetMissedV1';
 const miss=new Map();
 try{for(const [i,j,t] of JSON.parse(localStorage.getItem(storageKey)||'[]')){
 if([i,j,t].every(Number.isInteger)&&t>=0&&t<=2&&j>=0&&(i===99?j<origins.length:data[i]&&j<6))miss.set([i,j,t].join('-'),[i,j,t]);
 }}catch{}
 if(signal){
   window.addEventListener('italian-interface-language-changed',localise,{signal});
 }
 const labels={'Verb Practice':'Esercizi sui verbi','Verb Forms':'Forme verbali','Endings':'Desinenze','Participles':'Participi','Sentences':'Frasi','Origins':'Origini','Show Reference':'Mostra la scheda','Person':'Persona','Verb form':'Forma verbale','Missing part':'Parte mancante','Sentence':'Frase','Check Answers':'Controlla le risposte','Clear':'Cancella','All Six':'Tutte le persone','Practise':'Esercitati','Tense':'Tempo','Group':'Gruppo','Verb':'Verbo','All Verbs':'Tutti i verbi','Regular':'Regolari','Irregular':'Irregolari','Random · Present':'Casuale · Presente','Present · Presente':'Presente · Present','Past · Passato prossimo':'Passato prossimo · Past','Future · Futuro semplice':'Futuro semplice · Future','Write the verb in each row. The pronoun is optional.':'Scrivi il verbo in ogni riga. Il pronome è facoltativo.','Fill each gap with the verb. The pronoun is optional.':'Completa ogni frase con il verbo. Il pronome è facoltativo.'};
 Object.assign(labels,{
   'Next Random Verb':'Prossimo verbo casuale','Retry':'Riprova','Shuffle Questions':'Mescola le domande',
   'Capitals mark stress. The English sounds are approximate.':'Le maiuscole indicano l’accento tonico. La pronuncia resa in inglese è approssimativa.',

   'Match the Person':'Trova la persona',
   'Singular':'Singolare','Plural':'Plurale',
   'Shuffle':'Mescola',
   'Type the Italian pronoun for each form. For the third person singular, either lui or lei counts.':'Scrivi il pronome italiano per ogni forma. Per la terza persona singolare puoi usare lui o lei.',
   'Type only the ending. The stem is already shown.':'Scrivi solo la desinenza. La radice è già indicata.',
   'Type only the missing letters. Include -isc- where needed.':'Scrivi solo le lettere mancanti. Aggiungi -isc- dove serve.',
   'Learn these irregular forms as whole words.':'Impara queste forme irregolari per intero.',

   'Di dove, da dove or dove?':'Di dove, da dove o dove?',
   'Complete each question or answer.':'Completa ogni domanda o risposta.',
   'Try Again':'Riprova',
   'Enter at least one answer.':'Inserisci almeno una risposta.',
   'Missed forms appear here for this session.':'Qui trovi le forme da ripassare.',
   'The ending is in bold and -isc- is in italics. Learn unmarked forms as a whole.':'La desinenza è in grassetto e -isc- in corsivo. Impara per intero le forme senza evidenziazione.',
   'Veng- for io and loro, vien- for tu and lui/lei, ven- for noi and voi.':'Veng- per io e loro, vien- per tu e lui/lei, ven- per noi e voi.',
   'Leave out -isc- for noi and voi.':'Non usare -isc- con noi e voi.',
   'Add the ending in bold to the future stem. Remember the accents on -ò and -à.':'Aggiungi la desinenza in grassetto alla radice del futuro. Ricorda gli accenti su -ò e -à.',
   'With essere, the participle agrees with the person. Both masculine and feminine forms count.':'Con essere, il participio concorda con il soggetto. Sono accettate sia le forme maschili sia quelle femminili.',
   'Use avere and the past participle for this example.':'In questo esempio usa avere e il participio passato.',
   ' Vivere can also take essere.':' Con vivere si può usare anche essere.',
   'The helping verb is shown. Type the past participle.':'L’ausiliare è già indicato. Scrivi il participio passato.',
   'Write both words, including the helping verb.':'Scrivi sia l’ausiliare sia il participio passato.',
   ' Masculine and feminine forms both count.':' Sono accettate sia le forme maschili sia quelle femminili.',
   '✓ Correct':'✓ Risposta corretta'
 });
 const original=new WeakMap();
 function italian(en){
   if(Object.hasOwn(labels,en))return labels[en];
   for(const extra of [' Masculine and feminine forms both count.',' Vivere can also take essere.']){
     if(en.endsWith(extra))return labels[en.slice(0,-extra.length)]+labels[extra];
   }
   const score=en.match(/^(\d+) of (\d+) correct(?: · (\d+) blank)?$/);
   if(score)return 'Risposte corrette · '+score[1]+' su '+score[2]+(score[3]?' · Senza risposta · '+score[3]:'');
   if(/^\d[a-z]+ conjugation/.test(en))return en.replace(/^(\d)[a-z]+ conjugation/,'$1ª coniugazione')
     .replace('Irregular future stem','Radice del futuro irregolare').replace('Regular future stem','Radice del futuro regolare')
     .replace('Regular with -isc-','Regolare con -isc-').replace('Irregular','Irregolare').replace('Regular','Regolare').replace('+ participle','+ participio passato');
   return en.replace(/^✓ Accepted · Write /,'✓ Risposta accettata · Si scrive ').replace(/^Try /,'Prova con ')
     .replace(/(Present · Presente|Future · Futuro semplice|Past · Passato prossimo|Verb form|Missing part|Person)$/,s=>labels[s]);
 }
 function localise(){
   if(!root.querySelectorAll)return;
   const it=window.ItalianUI?.language==='it';
   host.lang=it?'it':'en';
   // Keep the original string on the text node so toggling preserves typed answers and focus.
   for(const node of root.querySelectorAll('h1,h2,h3,label,option,th,button,summary,p,small,.tag,.hint,#score')){
     const t=node.firstChild;
     if(t?.nodeType!==3||node.lang==='en')continue;
     const en=original.get(t)??t.textContent;
     original.set(t,en);
     t.textContent=it?italian(en):en;
   }
   for(const node of root.querySelectorAll('[aria-label]')){
     const en=original.get(node)??node.getAttribute('aria-label');
     original.set(node,en);
     node.setAttribute('aria-label',it?italian(en):en);
   }
   $('count').textContent=(it?'Forme da ripassare':'Forms To Revisit')+' · '+miss.size;
 }

 root.innerHTML=`<style>
:host{display:block;container-type:inline-size;color:var(--ink);font:inherit;line-height:1.45;text-align:left}
*{box-sizing:border-box}
.sound{display:block;color:var(--green);font-weight:600;font-size:.94rem;line-height:1.45;margin-top:3px;overflow-wrap:anywhere}
.sound span{color:var(--muted);font-weight:400;font-size:.88rem}
#soundKey{margin-top:10px}
#soundKey[hidden]{display:none}
main{margin:auto;max-width:850px}
h1,h2,h3{font-family:'Iowan Old Style',Georgia,serif;line-height:1.15;margin:0 0 12px}
h1{font-size:2rem}h2{font-size:1.8rem}h3{margin-top:12px}
h2 span.sound{font-family:system-ui,sans-serif}h2 span:not(.sound){color:var(--muted);font-size:.76em;font-weight:400}
p{margin:12px 0}
small,label,thead th,p{color:var(--muted)}
small{display:block;font-size:.89rem;font-weight:400}
button,select,input{font:inherit;font-size:1rem;min-width:0;min-height:44px;padding:9px 12px;color:var(--ink);background:var(--paper);border:1px solid var(--practice-control-border,var(--line));border-radius:10px}
button,summary,select{cursor:pointer}
button,summary,label{font-weight:650}
button:hover,select:hover,input:hover{border-color:var(--green)}
:focus-visible{outline:2px solid var(--editorial-focus,var(--accent));outline-offset:2px}
nav,#settings{display:grid;gap:9px;margin-bottom:16px}
nav{grid-template-columns:repeat(4,minmax(0,1fr))}
nav button.on,tr:focus-within{background:var(--practice-selected,color-mix(in srgb,var(--green) 12%,var(--paper)))}
nav button.on{border-color:var(--green);color:var(--green)}
#settings{grid-template-columns:1.55fr 1fr 1.65fr}
#settings[hidden]{display:none}
label{min-width:0;font-size:.9rem}
select,input{width:100%}
select{display:block;margin-top:5px;text-overflow:ellipsis}
section{background:var(--paper);border:1px solid var(--line);border-radius:16px;padding:20px}
.bar,.actions,.cell{display:flex;align-items:center;gap:10px}
.bar,.actions{flex-wrap:wrap}
.bar{justify-content:space-between;margin-bottom:10px}
.bar h2{margin:0}
.tag,.hint{background:var(--paper2);border-radius:10px;padding:10px 12px}
.tag{display:inline-block;color:var(--green);font-weight:650;padding:5px 11px;font-size:.9rem;border-radius:18px}
table{width:100%;border-collapse:collapse;table-layout:fixed}
th,td{text-align:left;border-bottom:1px solid var(--line);padding:9px 6px;overflow-wrap:anywhere}
th:first-child{width:38%}
thead th{font-size:.9rem}tbody th{font-size:1.06rem}
.cell b{white-space:nowrap;flex:none;overflow-wrap:normal}
.cell input{flex:1 1 0;width:0}
.cell b,em,.ref b,summary{color:var(--green)}
.ref i{color:var(--accent);font-weight:600}
.ok{color:var(--correct,var(--green))}
.err{color:var(--wrong,var(--accent))}
input:is(.ok,.err){border-color:currentColor}
.accent{color:var(--hint,var(--accent))}
.actions{margin-top:16px}
.actions .on{background:var(--primary,var(--green));color:var(--primary-ink,var(--paper));border-color:transparent}
#score:not(:empty){margin-top:12px;font-weight:650}
#support{margin-top:16px;border:1px solid var(--line);border-radius:12px}
details{padding:0 14px}
details+details,.row+.row{border-top:1px solid var(--line)}
summary{padding:13px 0}
details[open]{padding-bottom:12px}
.hint{margin:8px 0}
.row{display:grid;grid-template-columns:2fr 3fr;gap:10px;padding:10px 0;align-items:center;overflow-wrap:anywhere}
.row>*{min-width:0}
#weak .row{grid-template-columns:1fr auto}
@container(max-width:650px){
 nav{grid-template-columns:1fr 1fr}
 #settings{grid-template-columns:1fr 1.4fr}
 #settings label:first-child{grid-column:1/-1}
 section{padding:12px}
 th,td{padding:8px 3px}
 button,input,select{padding:8px}
 .cell{gap:4px}
 .bar{gap:4px}
 .row{grid-template-columns:1fr 1fr}
}
@container(max-width:390px){

 #weak .row{grid-template-columns:1fr}
 nav button{padding-inline:3px}
}
</style><main><h1>Verb Practice</h1><nav id=tabs></nav><div id=settings><label>Tense<select id=tenseSelect><option value=0>Present · Presente</option><option value=1>Past · Passato prossimo</option><option value=2>Future · Futuro semplice</option></select></label><label>Group<select id=f><option>All Verbs<option>Irregular<option>Regular<option>-ARE<option>-ERE<option>-IRE<option>-ISC-</select></label><label>Verb<select id=target></select></label></div>
<section id=exercise></section></main>
`;
 root.addEventListener('change',({target})=>{
 if(target.id==='target')choose(target.value);
 if(target.id==='tenseSelect')updateTense(target.value);
 if(target.id==='f')filter();
 });
 root.addEventListener('click',event=>{
 const b=event.target.closest('button');if(!b)return;
 if(b.dataset.mode!==undefined)mode(Number(b.dataset.mode));
 if(b.dataset.retry)retry(...b.dataset.retry.split(',').map(Number));
 if(b.dataset.action==='mark')return mark();
 if(b.dataset.action==='next'){
   if(m===3){ids=shuffle(origins.map((_,j)=>j));render()}
   else choose(shuffle(pool.filter(i=>i!==k))[0]??k)
   $('exercise').scrollIntoView?.({block:'start'})
 }
 if(b.dataset.action==='retry'){render(true);$('a'+ids[0]).focus?.()}
 if(b.dataset.action==='clear')render();
 if(b.dataset.action==='all')mode(m);
 });
 root.addEventListener('input',e=>{if(/^a[0-9]+$/.test(e.target.id))clearRow(Number(e.target.id.slice(1)))});
 root.addEventListener('keydown',e=>{if(/^a[0-9]+$/.test(e.target.id))advance(e,Number(e.target.id.slice(1)))});
function reverse(){return tense===0&&k<10&&m===1}
function cue(j){
 const word=parts(k,j).word
 const hint=k===1&&word==='sono'?(j===0?'Singular':'Plural'):''
 return word+(hint?'<small>'+hint+'</small>':'')
}
function drillCheck(j,value){
 const x=norm(value),p=parts(k,j)
 if(reverse()){
   const right=j===2?['lui','lei','lui/lei','lei/lui'].includes(x.replaceAll(' ','')):x===people[j]
   return right?{ok:true}:null
 }
 const answer=x.replace(/^[-–]\s*/,'')
 const choices=tense===1&&usesBe(k)?p.forms:[p.piece]
 if(choices.includes(answer))return {ok:true}
 if(choices.some(a=>a.normalize('NFD').replace(/\p{M}/gu,'')===answer))return {ok:true,accent:p.word}
 return null
}
function drillFeedback(j,result){
 const p=parts(k,j)
 const phrase=reverse()?people[j]+' '+p.word:tense===1?p.base+(usesBe(k)?p.forms.join(' / '):p.piece):p.base+' + '+p.piece+' = '+p.word
 return (result?.accent?'✓ Accepted · Write ':result?'✓ ':'Try ')+phrase+' · '+english(k,j)
}
const keyText='Capitals mark stress. The English sounds are approximate.'
const originForms=[[1,1],[0,1],[10,1],[1,0],[0,0],[10,0],[10,0],[0,0],[0,0],[11,1]]
function sound(i,j,t,words,ipa=false){
 return words.map(word=>{
   const [guide,phon]=pronunciation(data[i][0],j,t,word)
   return '<span class="sound" lang="en">'+guide+(ipa?' <span>/'+phon+'/</span>':'')+'</span>'
 }).join('')
}
function refSound(i,j){
 const p=parts(i,j)
 return sound(i,j,tense,tense===1&&usesBe(i)?p.words:[p.word],true)
}
function answerSound(j,value,result){
 if(m===3){
   const [i,n]=originForms[j]
   return sound(i,n,0,[getParts(i,n,0).word])
 }
 const p=parts(k,j)
 let word=p.word
 if(tense===1&&result){
   const input=norm(value).replace(/^-/,'')
   word=p.words.find(w=>input===w||input.endsWith(' '+w)||(' '+input).endsWith(' '+w.replace('è ','e '))||m===1&&w.endsWith(' '+input))||word
 }
 return sound(k,j,tense,[word])
}
function presentRef(i){
 return '<details class=ref><summary>Show Reference</summary><small>'+keyText+'</small><h3>'+data[i][0]+' · to '+data[i][1]+'</h3><div class=hint>'+type(i)+'</div><small>'+(i<10?'Learn these irregular forms as whole words.':'The ending is in bold and -isc- is in italics. Learn unmarked forms as a whole.')+'</small>'+all.map(j=>{let p=parts(i,j);return '<div class=row>'+people[j]+'<div>'+(i<10?p.word:p.base+'<i>'+p.insert+'</i><b>'+p.tail+'</b>')+'<small>'+english(i,j)+'</small>'+refSound(i,j)+'</div></div>'}).join('')+(i===0?'<p>Veng- for io and loro, vien- for tu and lui/lei, ven- for noi and voi.</p>':isc(i)?'<p>Leave out -isc- for noi and voi.</p>':'')+'</details>'
}
function sheet(){
 const origin=m===3
 $('exercise').innerHTML=(origin?'<h2>Di dove, da dove or dove?</h2><small>Present · Presente</small><p>Complete each question or answer.</p>':'<h2>'+data[k][0]+' · to '+data[k][1]+'</h2><p>'+type(k)+'</p><small>Type just the conjugated verb.</small>')+ids.map(j=>'<div class=row><div><b>'+(origin?origins[j][0]:people[j]+(m===2?' ___ '+data[k][4]+'.':''))+'</b><small>'+(origin?origins[j][1]:english(k,j)+(m===2?' '+data[k][5]+'.':''))+'</small></div><div><input aria-label="'+(origin?origins[j][0]:people[j])+'" id=a'+j+' autocomplete=off spellcheck=false autocapitalize=none><small id=c'+j+'></small><div id=g'+j+'></div></div></div>').join('')+'<div class="actions flex"><button class=on data-action="mark">Check Answers</button><button data-action="clear">Try Again</button></div><div id=score aria-live=polite></div><small hidden id=soundKey>'+keyText+'</small>'+(origin?'<details><summary>Show Reference</summary>'+[[1,'Di dove sei?','Where are you from?','Sono di Roma.','I’m from Rome.'],[0,'Da dove vieni?','Where do you come from?','Vengo da Roma.','I come from Rome.'],[10,'Dove vivi?','Where do you live?','Vivo a Roma.','I live in Rome.'],[11,'Dove abiti?','Where do you live?','Abito in Italia.','I live in Italy.']].map(([i,q,t,a,b])=>'<div class=hint><b>'+data[i][0]+'</b><small>'+type(i)+'</small><p><em>'+q+'</em><br>'+t+'</p>'+a+'<small>'+b+'</small>'+sound(i,0,0,[getParts(i,0,0).word],true)+'</div>').join('')+'<p>Da + l’Italia → dall’Italia · from Italy<br>Da + il Regno Unito → dal Regno Unito · from the UK</p></details>':tenseRef(k))
}
/* Shared search and targeted-practice matching. No query leaves the browser. */
function tenseRef(i){
 if(!tense)return presentRef(i)
 const note=tense===2?'Add the ending in bold to the future stem. Remember the accents on -ò and -à.':usesBe(i)?'With essere, the participle agrees with the person. Both masculine and feminine forms count.':'Use avere and the past participle for this example.'+(i===10?' Vivere can also take essere.':'')
 return '<details class=ref><summary>Show Reference</summary><small>'+keyText+'</small><h3>'+data[i][0]+' · '+titles[tense]+'</h3><div class=hint>'+describe(i)+'</div><small>'+note+'</small>'+all.map(j=>{const p=parts(i,j);return '<div class=row>'+people[j]+'<div>'+p.base+'<b>'+(tense===1?p.forms.slice(0,i===10?1:2).join(' / '):p.tail)+'</b><small>'+english(i,j)+'</small>'+refSound(i,j)+'</div></div>'}).join('')+'</details>'
}
function updateTense(t){tense=Number(t);filter()}
let k=data.findIndex(v=>v[0]===params.get('verb')),m=['forms','endings','sentences','origins'].indexOf(params.get('exercise'));
if(k<0&&window.ItalianDailyVerbs?.verbs.some(v=>v.name===params.get('verb'))){
 location.replace('/?page=today&tab=practice&topic=verbs&verb='+encodeURIComponent(params.get('verb')));
 return;
}
if(k<0)k=1;
if(m<0)m=0;
let pool=[],ids=all
function filter(){
 $('tenseSelect').value=String(tense);const n=$('f').selectedIndex
 pool=data.map((_,i)=>i).filter(i=>!n||n===1&&i<10||n===2&&i>=10||n===6&&isc(i)||n>=3&&n<=5&&group(i)===n-2).sort((a,b)=>data[a][0].localeCompare(data[b][0],'it'))
 $('target').innerHTML=(tense===0?'<option value="random">Random · Present</option>':'')+pool.map(i=>'<option value="'+i+'">'+data[i][0]+' · to '+data[i][1]+'</option>').join('')
 choose(pool.includes(k)?k:pool[0])
}
function choose(value){
 if(value==='random'&&tense!==0)return; k=value==='random'?shuffle(pool.filter(i=>i!==k))[0]??pool[0]:Number(value)
 $('target').value=String(k)
 mode(m)
}
function mode(n){m=n;ids=m===3?origins.map((_,j)=>j):all;render()}
let checked=false
function setActions(done){
 checked=done
 const primary=$('exercise').querySelector('[data-action="mark"],[data-action="next"]')
 const secondary=$('exercise').querySelector('[data-action="clear"],[data-action="retry"]')
 if(!primary?.dataset)return
 primary.dataset.action=done?'next':'mark'
 primary.textContent=done?(m===3?'Shuffle Questions':'Next Random Verb'):'Check Answers'
 secondary.dataset.action=done?'retry':'clear'
 secondary.textContent=done?'Retry':m===3?'Try Again':reverse()&&ids.length>1?'Shuffle':'Clear'
}
function render(preserve=false){
 checked=false
 const url=new URL(location.href);
 url.searchParams.set('verb',data[k][0]);
 url.searchParams.set('tense',tenseKeys[tense]);
 if(m)url.searchParams.set('exercise',['forms','endings','sentences','origins'][m]);else url.searchParams.delete('exercise');
 history.replaceState(history.state,'',url);

 renderWorksheet(preserve)
 const ref=$('exercise').querySelector('details')
 const support=document.createElement('div')
 support.id='support'
 support.innerHTML='<details><summary id=count></summary><div id=weak></div></details>'
 support.prepend(ref)
 $('exercise').append(support)
 review();localise()
}
function renderWorksheet(preserve){
 if(!preserve&&reverse())ids=shuffle(ids)

 $('tabs').innerHTML=['Verb Forms',tense===1&&m!==3?'Participles':!tense&&k<10&&m!==3?'Match the Person':'Endings','Sentences','Origins'].map((t,i)=>'<button aria-pressed="'+(m===i)+'" class="'+(m===i?'on':'')+'" data-mode="'+i+'">'+t+'</button>').join('')
 $('settings').hidden=m===3
 if(m===3)return sheet()
 const verb=data[k][0],[it,eng]=context(k,tense)
 const title=reverse()?'Person':['Verb form','Missing part','Verb form'][m]
 const help=reverse()?'Type the Italian pronoun for each form. For the third person singular, either lui or lei counts.':tense===1?(m===1?'The helping verb is shown. Type the past participle.':'Write both words, including the helping verb.')+(usesBe(k)?' Masculine and feminine forms both count.':''):['Write the verb in each row. The pronoun is optional.',!tense&&isc(k)?'Type only the missing letters. Include -isc- where needed.':'Type only the ending. The stem is already shown.','Fill each gap with the verb. The pronoun is optional.'][m]
 $('exercise').innerHTML='<div class=bar><h2>'+verb+' <span>· to '+data[k][1]+'</span><span class=sound lang=en>'+infinitiveGuide(verb)+'</span></h2><small>'+titles[tense]+'</small></div><span class=tag>'+describe(k)+'</span><p>'+help+'</p>'+
 '<table aria-label="'+verb+' '+titles[tense]+'"><thead><tr><th scope=col>'+(reverse()?'Verb form':m===2?'Sentence':'Person')+'</th><th scope=col>'+title+'</th></tr></thead><tbody>'+
 ids.map(j=>{
 const p=parts(k,j),stem=m===1&&!reverse()?p.base:''
 return '<tr><th scope=row lang=it>'+(reverse()?cue(j):people[j]+(m===2?' ___ '+it+'.':'')+'<small lang=en>'+english(k,j)+(m===2?' '+eng+'.':'')+'</small>')+'</th><td><div class=cell>'+(stem?'<b>'+stem+(tense===1?'':' +')+'</b>':'')+'<input aria-label="'+(reverse()?p.word+(k===1&&p.word==='sono'?(j===0?' (sing.)':' (pl.)'):''):people[j])+' '+title+'" id=a'+j+' lang=it autocapitalize=none autocomplete=off spellcheck=false aria-describedby=c'+j+'></div><small id=c'+j+'></small><div id=g'+j+'></div></td></tr>'
 }).join('')+'</tbody></table><div class="actions flex"><button class=on data-action="mark">Check Answers</button><button data-action="clear">'+(reverse()&&ids.length>1?'Shuffle':'Clear')+'</button>'+(ids.length<6?'<button data-action="all">All Six</button>':'')+'</div><div id=score aria-live=polite></div><small hidden id=soundKey>'+keyText+'</small>'+tenseRef(k)
}
function clearRow(j){
 if(checked){setActions(false);localise()}
 $('g'+j).innerHTML=''
 $('a'+j).className='';$('c'+j).textContent='';$('score').textContent=''}
function advance(e,j){if(e.key!=='Enter')return;e.preventDefault();let next=ids[ids.indexOf(j)+1];if(next===undefined)mark();else $('a'+next).focus()}
function mark(){
 if(checked)setActions(false)
 let n=0,total=0
 for(const j of ids){
 const field=$('a'+j),msg=$('c'+j)
 if(!norm(field.value)){clearRow(j);continue}
 total++
 const result=m===1?drillCheck(j,field.value):assess(k,j,field.value,m),i=m===3?99:k,t=m===3?0:tense,key=[i,j,t].join('-')
 if(result){n++;miss.delete(key)}else miss.set(key,[i,j,t])
 $('g'+j).innerHTML=answerSound(j,field.value,result)
 field.className=result?'ok':'err'
 msg.className=result?.accent?'accent':field.className
 msg.textContent=m===1?drillFeedback(j,result):result?.accent?'✓ Accepted · Write '+result.accent:result?'✓ Correct':m===3?origins[j][0].replace('___',origins[j][2]):'Try '+(parts(k,j).words||[parts(k,j).word]).join(' / ')
 }
 $('soundKey').hidden=!total
 if(total)setActions(true)
 $('score').textContent=total?n+' of '+total+' correct'+(total<ids.length?' · '+(ids.length-total)+' blank':''):'Enter at least one answer.'
 review();localise()
}
function review(){
 try{localStorage.setItem(storageKey,JSON.stringify([...miss.values()]))}catch{}

 $('count').textContent='Forms To Revisit · '+miss.size
 $('weak').innerHTML=[...miss.values()].map(([i,j,t])=>'<div class=row><div><b>'+(i===99?origins[j][0]:data[i][0]+' · '+people[j])+'</b><small>'+titles[t]+'</small></div><button data-retry="'+i+','+t+'">Practise</button></div>').join('')||'<p>Missed forms appear here for this session.</p>'
}
function retry(i,t){
 m=i===99?3:m===1?1:0
 if(i!==99){k=i;tense=t;$('f').selectedIndex=0;filter()}
 ids=[...miss.values()].filter(x=>x[0]===i&&x[2]===t).map(x=>x[1]).sort((a,b)=>a-b)
 render();$('tabs').scrollIntoView()
}
filter()
}
