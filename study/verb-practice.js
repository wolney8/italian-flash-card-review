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
 const theme=()=>host.toggleAttribute('light',document.documentElement.dataset.italianTheme!=='dark');
 theme();
 if(signal){
   const observer=new MutationObserver(theme);
   observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-italian-theme']});
   signal.addEventListener('abort',()=>observer.disconnect(),{once:true});
   window.addEventListener('italian-interface-language-changed',localise,{signal});
 }
 const labels={'Verb Practice':'Esercizi sui verbi','Verb Forms':'Forme verbali','Endings':'Desinenze','Participles':'Participi','Sentences':'Frasi','Origins':'Origini','Show Reference':'Mostra la scheda','Person':'Persona','Verb form':'Forma verbale','Missing part':'Parte mancante','Sentence':'Frase','Check Answers':'Controlla le risposte','Clear':'Cancella','All Six':'Tutte le persone','Practise':'Esercitati','Tense':'Tempo','Group':'Gruppo','Verb':'Verbo','All Verbs':'Tutti i verbi','Regular':'Regolari','Irregular':'Irregolari','Random · Present':'Casuale · Presente','Present · Presente':'Presente · Present','Past · Passato prossimo':'Passato prossimo · Past','Future · Futuro semplice':'Futuro semplice · Future','Write the verb in each row. The pronoun is optional.':'Scrivi il verbo in ogni riga. Il pronome è facoltativo.','Complete the stem shown. Where there’s no stem, write the whole verb.':'Completa la radice. Se manca, scrivi il verbo intero.','Fill each gap with the verb. The pronoun is optional.':'Completa ogni frase con il verbo. Il pronome è facoltativo.'};
 const original=new WeakMap();
 function localise(){
   if(!root.querySelectorAll)return;
   const it=window.ItalianUI?.language==='it';
   for(const node of root.querySelectorAll('h1,label,option,th,button,summary,p,small')){
     const t=node.firstChild;
     if(t?.nodeType!==3)continue;
     const en=original.get(t)||t.textContent;
     if(!Object.hasOwn(labels,en))continue;
     original.set(t,en); t.textContent=it?labels[en]:en;
   }
   $('count').textContent=(it?'Forme da ripassare':'Forms To Revisit')+' · '+miss.size;
 }

 root.innerHTML=`<style>*{box-sizing:border-box}:host{display:block;margin:0;background:#101b26;color:#edf3f7;font:16px/1.45 system-ui}main{margin:auto;max-width:820px;padding:0}header,nav,.flex,.row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}header{justify-content:space-between}header b:before{content:'';display:inline-block;width:23px;height:15px;margin-right:9px;border-radius:3px;background:linear-gradient(90deg,#299c70 33%,white 33% 67%,#e46363 67%)}small,p{color:#aec3d5}small{display:block;font-weight:400}h1{font-size:28px;letter-spacing:-1px;margin:12px 0}h2{margin:0}button,input,select{background:#1b2e40;color:inherit;border:1px solid #435a70;border-radius:10px;font:inherit;min-height:44px;padding:9px 13px;max-width:100%}button,select{cursor:pointer}button:hover,:focus-visible{border-color:#79dfc7;outline-color:#79dfc7}button:disabled{opacity:.35}nav{margin:16px 0}.on{background:#79dec2;color:#122824;font-weight:700;border-color:transparent}section,details{padding:20px;background:#172838;border:1px solid #304557;border-radius:16px;margin:14px 0}summary{cursor:pointer;color:#acdcf4;font-weight:600}.tag{font-size:13px;background:#473952;color:#efd0ff;padding:5px 12px;border-radius:20px;margin-left:auto}.row{display:grid;grid-template-columns:1fr 1.15fr;padding:9px 0;border-bottom:1px solid #304455}.row>*{min-width:0}.yes{color:#85e4bf;border-color:#85e4bf}.no{color:#ffb0a6;border-color:#ff978b}.actions{margin-top:18px}progress{width:100%;height:8px;accent-color:#79dec2}em{color:#79dec2;font-style:normal}#score{margin-top:10px} @media(max-width:520px){section,details{padding:12px}nav button{flex-basis:40%}button,select,input{padding:8px}:host{display:block;font-size:15px}}

select{min-width:0;flex:1}nav button{font-size:15px}label{font-weight:650;display:block;margin:15px 0 6px}input{width:100%;background:#10202e}input:disabled{opacity:.52}h2{font-size:30px}.hint{color:#b6c8d8;background:#20364a;padding:10px;border-radius:9px;margin:8px 0}.err{color:#ffbdad}.ok{color:#80dfc4}.tag{margin:0}.result{font-size:18px;font-weight:650}details{padding:14px}section details{background:#10202e}.ref b{color:#f6cc89}.ref i{font-style:normal;color:#c9b1ff}button:focus-visible{outline:2px solid #fff}#target{width:100%}#settings{margin-bottom:10px}.bar{display:flex;align-items:center;justify-content:space-between;gap:8px}.bar small{font-size:14px}button.on:disabled{opacity:.6}form{margin:0}

table{width:100%;border-collapse:collapse;table-layout:fixed}th,td{text-align:left;border-bottom:1px solid #35495b;padding:9px 6px}thead th{color:#b7cad9;font-size:14px;font-weight:550}thead th:first-child{width:38%}tbody th{font-size:18px}tbody th small{font-size:14px}.cell{display:flex;align-items:center;gap:5px}.cell input{min-width:0;flex:1}.cell b{color:#b5e1d7}td small:empty{display:none}input.ok{border-color:#73ddbf}input.err{border-color:#ffab98}h2{font-size:26px}h2 span{font-size:18px;color:#b7cad9;font-weight:400}p{margin:8px 0 14px}nav{gap:4px}nav button{flex:auto;padding:8px}#settings{display:grid;grid-template-columns:1fr 2fr;gap:12px}#settings[hidden]{display:none}#settings label{min-width:0;margin:0;color:#afc3d3;font-size:14px}#settings select{display:block;width:100%;margin-top:5px;font-size:16px;color:#fff}section{margin-top:10px}.tag{display:inline-block;margin:4px 0}.actions{margin-top:16px}.ref{margin-bottom:0}.bar small{white-space:nowrap}#score{color:#c7dce8}tr:focus-within{background:#203649}.row input{min-width:0}
@media(max-width:540px){#settings{grid-template-columns:1fr 1.75fr;gap:6px}nav{display:grid;grid-template-columns:1fr 1fr}th,td{padding:8px 3px}tbody th{font-size:16px}.bar{flex-wrap:wrap}.cell input{padding:7px}#settings select{padding:6px;font-size:15px}}
.accent{color:#f7ca85}#settings{grid-template-columns:1.5fr 1fr 1.7fr}#support{border:1px solid #395063;border-radius:12px;margin-top:15px;overflow:hidden}#support details{margin:0;border:0;border-radius:0;background:#10202e}#support details+details{border-top:1px solid #395063}.cell{flex-wrap:wrap}.cell input{min-width:7em}#support summary{font-size:16px}@media(max-width:620px){#settings{grid-template-columns:1fr 1.45fr}#settings label:first-child{grid-column:1/-1}.cell input{min-width:6em}}

:host{background:transparent;font-family:inherit;container-type:inline-size}
nav button,button,select,input{font-size:1rem}h1{margin-top:0}
:host([light]){color:#253343;color-scheme:light}
:host([light]) :is(section,details,button,select,input,#settings select,#support details,.hint){background:#fff;color:#223346;border-color:#bccbd2}
:host([light]) :is(p,small,summary,thead th,#settings label){color:#465d70}
:host([light]) button.on{color:white;background:#126856;border-color:#126856}
:host([light]) :is(.ok,em,.cell b){color:#09634e}
:host([light]) :is(.accent,.ref b){color:#905008}
:host([light]) :is(.ref i,.tag){color:#69408c;background:#f4edfb}
:host([light]) .err{color:#ad3030}
:host([light]) :is(td,th,#support){border-color:#cdd9df}
:host([light]) tr:focus-within{background:#eef8f5}
:host([light]) :focus-visible{outline:2px solid #137765}
@container (max-width:650px){#settings{grid-template-columns:1fr 1.4fr}#settings label:first-child{grid-column:1/-1}nav{display:grid;grid-template-columns:1fr 1fr}th,td{padding:8px 3px}section{padding:12px}}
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
 if(b.dataset.action==='mark')mark();
 if(b.dataset.action==='clear')render();
 if(b.dataset.action==='all')mode(m);
 });
 root.addEventListener('input',e=>{if(/^a[0-9]+$/.test(e.target.id))clearRow(Number(e.target.id.slice(1)))});
 root.addEventListener('keydown',e=>{if(/^a[0-9]+$/.test(e.target.id))advance(e,Number(e.target.id.slice(1)))});
function presentRef(i){
 return '<details class=ref><summary>Show Reference</summary><h3>'+data[i][0]+' · to '+data[i][1]+'</h3><div class=hint>'+type(i)+'</div><small>Gold marks the ending. Purple marks -isc-. Learn unmarked forms as a whole.</small>'+all.map(j=>{let p=parts(i,j);return '<div class=row>'+people[j]+'<div>'+p.base+'<i>'+p.insert+'</i><b>'+p.tail+'</b><small>'+english(i,j)+'</small></div></div>'}).join('')+(i===0?'<p>Veng- for io and loro, vien- for tu and lui/lei, ven- for noi and voi.</p>':isc(i)?'<p>Leave out -isc- for noi and voi.</p>':'')+'</details>'
}
function sheet(){
 const origin=m===3
 $('exercise').innerHTML=(origin?'<h2>Di dove, da dove or dove?</h2><small>Present · Presente</small><p>Complete each question or answer.</p>':'<h2>'+data[k][0]+' · to '+data[k][1]+'</h2><p>'+type(k)+'</p><small>Type just the conjugated verb.</small>')+ids.map(j=>'<div class=row><div><b>'+(origin?origins[j][0]:people[j]+(m===2?' ___ '+data[k][4]+'.':''))+'</b><small>'+(origin?origins[j][1]:english(k,j)+(m===2?' '+data[k][5]+'.':''))+'</small></div><div><input aria-label="'+(origin?origins[j][0]:people[j])+'" id=a'+j+' autocomplete=off spellcheck=false autocapitalize=none><small id=c'+j+'></small></div></div>').join('')+'<div class="actions flex"><button class=on data-action="mark">Check Answers</button><button data-action="clear">Try Again</button></div><div id=score aria-live=polite></div>'+(origin?'<details><summary>Show Reference</summary>'+[[1,'Di dove sei?','Where are you from?','Sono di Roma.','I’m from Rome.'],[0,'Da dove vieni?','Where do you come from?','Vengo da Roma.','I come from Rome.'],[10,'Dove vivi?','Where do you live?','Vivo a Roma.','I live in Rome.'],[11,'Dove abiti?','Where do you live?','Abito in Italia.','I live in Italy.']].map(([i,q,t,a,b])=>'<div class=hint><b>'+data[i][0]+'</b><small>'+type(i)+'</small><p><em>'+q+'</em><br>'+t+'</p>'+a+'<small>'+b+'</small></div>').join('')+'<p>Da + l’Italia → dall’Italia · from Italy<br>Da + il Regno Unito → dal Regno Unito · from the UK</p></details>':tenseRef(k))
}
/* Shared search and targeted-practice matching. No query leaves the browser. */
function tenseRef(i){
 if(!tense)return presentRef(i)
 const note=tense===2?'Add the gold ending to the future stem. Remember the accents on -ò and -à.':usesBe(i)?'With essere, the participle agrees with the person. Both masculine and feminine forms count.':'Use avere and the past participle for this example.'+(i===10?' Vivere can also take essere.':'')
 return '<details class=ref><summary>Show Reference</summary><h3>'+data[i][0]+' · '+titles[tense]+'</h3><div class=hint>'+describe(i)+'</div><small>'+note+'</small>'+all.map(j=>{const p=parts(i,j);return '<div class=row>'+people[j]+'<div>'+p.base+'<b>'+(tense===1?p.forms.slice(0,i===10?1:2).join(' / '):p.tail)+'</b><small>'+english(i,j)+'</small></div></div>'}).join('')+'</details>'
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
function render(){
 const url=new URL(location.href);
 url.searchParams.set('verb',data[k][0]);
 url.searchParams.set('tense',tenseKeys[tense]);
 if(m)url.searchParams.set('exercise',['forms','endings','sentences','origins'][m]);else url.searchParams.delete('exercise');
 history.replaceState(history.state,'',url);

 renderWorksheet()
 const ref=$('exercise').querySelector('details')
 const support=document.createElement('div')
 support.id='support'
 support.innerHTML='<details><summary id=count></summary><div id=weak></div></details>'
 support.prepend(ref)
 $('exercise').append(support)
 review();localise()
}
function renderWorksheet(){
 $('tabs').innerHTML=['Verb Forms',tense===1&&m!==3?'Participles':'Endings','Sentences','Origins'].map((t,i)=>'<button aria-pressed="'+(m===i)+'" class="'+(m===i?'on':'')+'" data-mode="'+i+'">'+t+'</button>').join('')
 $('settings').hidden=m===3
 if(m===3)return sheet()
 const verb=data[k][0],[it,eng]=context(k,tense)
 const title=['Verb form','Missing part','Verb form'][m]
 const help=tense===1?(m===1?'The helping verb is shown. Type the past participle.':'Write both words, including the helping verb.')+(usesBe(k)?' Masculine and feminine forms both count.':''):['Write the verb in each row. The pronoun is optional.','Complete the stem shown. Where there’s no stem, write the whole verb.','Fill each gap with the verb. The pronoun is optional.'][m]
 $('exercise').innerHTML='<div class=bar><h2>'+verb+' <span>· to '+data[k][1]+'</span></h2><small>'+titles[tense]+'</small></div><span class=tag>'+describe(k)+'</span><p>'+help+'</p>'+
 '<table aria-label="'+verb+' '+titles[tense]+'"><thead><tr><th scope=col>'+(m===2?'Sentence':'Person')+'</th><th scope=col>'+title+'</th></tr></thead><tbody>'+
 ids.map(j=>{
 const p=parts(k,j),stem=m===1&&p.tail?p.base:''
 return '<tr><th scope=row lang=it>'+people[j]+(m===2?' ___ '+it+'.':'')+'<small lang=en>'+english(k,j)+(m===2?' '+eng+'.':'')+'</small></th><td><div class=cell>'+(stem?'<b>'+stem+(tense===1?'':'–')+'</b>':'')+'<input aria-label="'+people[j]+' '+title+'" id=a'+j+' lang=it autocapitalize=none autocomplete=off spellcheck=false aria-describedby=c'+j+'></div><small id=c'+j+'></small></td></tr>'
 }).join('')+'</tbody></table><div class="actions flex"><button class=on data-action="mark">Check Answers</button><button data-action="clear">Clear</button>'+(ids.length<6?'<button data-action="all">All Six</button>':'')+'</div><div id=score aria-live=polite></div>'+tenseRef(k)
}
function clearRow(j){$('a'+j).className='';$('c'+j).textContent='';$('score').textContent=''}
function advance(e,j){if(e.key!=='Enter')return;e.preventDefault();let next=ids[ids.indexOf(j)+1];if(next===undefined)mark();else $('a'+next).focus()}
function mark(){
 let n=0,total=0
 for(const j of ids){
 const field=$('a'+j),msg=$('c'+j)
 if(!norm(field.value)){clearRow(j);continue}
 total++
 const result=assess(k,j,field.value,m),i=m===3?99:k,t=m===3?0:tense,key=[i,j,t].join('-')
 if(result){n++;miss.delete(key)}else miss.set(key,[i,j,t])
 field.className=result?'ok':'err'
 msg.className=result?.accent?'accent':field.className
 msg.textContent=result?.accent?'✓ Accepted · Write '+result.accent:result?'✓ Correct':m===3?origins[j][0].replace('___',origins[j][2]):'Try '+(parts(k,j).words||[parts(k,j).word]).join(' / ')
 }
 $('score').textContent=total?n+' of '+total+' correct'+(total<ids.length?' · '+(ids.length-total)+' blank':''):'Enter at least one answer.'
 review();localise()
}
function review(){
 try{localStorage.setItem(storageKey,JSON.stringify([...miss.values()]))}catch{}

 $('count').textContent='Forms To Revisit · '+miss.size
 $('weak').innerHTML=[...miss.values()].map(([i,j,t])=>'<div class=row><div><b>'+(i===99?origins[j][0]:data[i][0]+' · '+people[j])+'</b><small>'+titles[t]+'</small></div><button data-retry="'+i+','+t+'">Practise</button></div>').join('')||'<p>Missed forms appear here for this session.</p>'
}
function retry(i,t){
 m=i===99?3:0
 if(i!==99){k=i;tense=t;$('f').selectedIndex=0;filter()}
 ids=[...miss.values()].filter(x=>x[0]===i&&x[2]===t).map(x=>x[1]).sort((a,b)=>a-b)
 render();$('tabs').scrollIntoView()
}
filter()
}
