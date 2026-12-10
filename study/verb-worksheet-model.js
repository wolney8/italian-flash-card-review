import {normalise,suggest} from './course-search-model.mjs?v=2';
const data=`venire|come|comes|vengo vieni viene veniamo venite vengono|da Londra|from London
essere|be|is|sono sei è siamo siete sono|di Roma|from Rome
avere|have|has|ho hai ha abbiamo avete hanno|un cane|a dog
fare|do|does|faccio fai fa facciamo fate fanno|i compiti|the homework
andare|go|goes|vado vai va andiamo andate vanno|a scuola|to school
stare|stay|stays|sto stai sta stiamo state stanno|a casa|at home
dire|say|says|dico dici dice diciamo dite dicono|la verità|the truth
potere|be able to|can|posso puoi può possiamo potete possono|partire|leave
volere|want|wants|voglio vuoi vuole vogliamo volete vogliono|un caffè|a coffee
dovere|have to|has to|devo devi deve dobbiamo dovete devono|studiare|study
vivere|live|lives|vivo vivi vive viviamo vivete vivono|a Roma|in Rome
abitare|reside|resides|abito abiti abita abitiamo abitate abitano|a Milano|in Milan
parlare|speak|speaks|parlo parli parla parliamo parlate parlano|italiano|Italian
prendere|take|takes|prendo prendi prende prendiamo prendete prendono|il treno|the train
partire|leave|leaves|parto parti parte partiamo partite partono|domani|tomorrow
dormire|sleep|sleeps|dormo dormi dorme dormiamo dormite dormono|bene|well
finire|finish|finishes|finisco finisci finisce finiamo finite finiscono|il lavoro|the work
capire|understand|understands|capisco capisci capisce capiamo capite capiscono|la domanda|the question
leggere|read|reads|leggo leggi legge leggiamo leggete leggono|un libro|a book
aprire|open|opens|apro apri apre apriamo aprite aprono|la porta|the door
sentire|hear|hears|sento senti sente sentiamo sentite sentono|un rumore|a noise`.split('\n').map(x=>x.split('|'))
const origins=`___ dove sei?|Where are you from? · essere|Di
___ dove vieni?|Where do you come from? · venire|Da
___ vivi?|Where do you live? · vivere|Dove
Sono ___ Cambridge.|I’m from Cambridge.|di
Vengo ___ Cambridge.|I come from Cambridge.|da
Vivo ___ Cambridge.|I live in Cambridge.|a
Vivo ___ Inghilterra.|I live in England.|in
Vengo ___Italia.|I come from Italy.|dall’
Vengo ___ Regno Unito.|I come from the United Kingdom.|dal
___ abiti?|Where do you live? · abitare|Dove`.split('\n').map(x=>x.split('|'))
const people=['io','tu','lui / lei','noi','voi','loro'],en=['I','You','He / She','We','You all','They'],all=[0,1,2,3,4,5]
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const isc=i=>[16,17].includes(i), family=i=>data[i][0].slice(-3),group=i=>family(i)==='are'?1:family(i)==='ere'?2:3
function type(i){return ['','1st','2nd','3rd'][group(i)]+' conjugation · -'+family(i).toUpperCase()+' · '+(i<10?'Irregular':isc(i)?'Regular with -isc-':'Regular')}
function present(i,j){
 const word=data[i][3].split(' ')[j],verb=data[i][0]
 const special={essere:['','','','iamo','ete',''],avere:['','','','iamo','ete',''],fare:['o','','','iamo','ate',''],andare:['o','','','iamo','ate',''],stare:['','','','iamo','ate',''],dire:['o','i','e','iamo','ite','ono']}
 let tail=special[verb]?.[j]??(['o','i',group(i)===1?'a':'e','iamo',family(i)[0]+'te',group(i)===1?'ano':'ono'][j])
 if(!word.endsWith(tail))tail=''
 const insert=isc(i)&&![3,4].includes(j)?'isc':''
 return {word,tail,insert,base:word.slice(0,word.length-tail.length-insert.length),piece:insert+tail||word}
}
const norm=x=>x.trim().toLowerCase().normalize('NFC').replaceAll("'",'’').replace(/\s+/g,' ')
function presentEnglish(i,j){return en[j]+' '+(i===1?['am','are','is','are','are','are'][j]:i===7?'can':j===2?data[i][2]:data[i][1])}
const titles=['Present · Presente','Past · Passato prossimo','Future · Futuro semplice']
const future='verr sar avr far andr star dir potr vorr dovr vivr abiter parler prender partir dormir finir capir legger aprir sentir'.split(' ')
const participles='venuto stato avuto fatto andato stato detto potuto voluto dovuto vissuto abitato parlato preso partito dormito finito capito letto aperto sentito'.split(' ')
const pastEnglish='came|was|had|did|went|stayed|said|was able to|wanted|had to|lived|resided|spoke|took|left|slept|finished|understood|read|opened|heard'.split('|')
const usesBe=i=>[0,1,4,5,14].includes(i)
function parts(i,j,t=0){
 if(!t)return present(i,j)
 if(t===2){
 const base=future[i],tail=['ò','ai','à','emo','ete','anno'][j]
 return {base,tail,word:base+tail,piece:tail,insert:''}
 }
 const be=usesBe(i),base=present(be?1:2,j).word+' ',root=participles[i].slice(0,-1)
 const choices=be?(j<3?['o','a']:['i','e']):['o']
 const forms=choices.map(c=>root+c)
 if(i===10)forms.push(...(j<3?['vissuto','vissuta']:['vissuti','vissute']))
 const words=forms.map((v,n)=>i===10&&n?present(1,j).word+' '+v:base+v)
 return {base,tail:forms[0],insert:'',piece:forms[0],word:words[0],words,pieces:forms,forms}
}
function english(i,j,t=0){
 if(!t)return presentEnglish(i,j)
 let form=t===2?'will '+data[i][1]:pastEnglish[i]
 if(t===1&&[1,7].includes(i)&&![0,2].includes(j))form=form.replace('was','were')
 return en[j]+' '+form
}
function context(i,t){
 if(t===1&&i===14)return ['ieri','yesterday']
 if(t===1&&i===7)return ['parlare','speak']
 if(t===1&&i===1)return ['a Roma','in Rome']
 if(t===2&&i===1)return ['a casa','at home']
 return data[i].slice(4)
}
function describe(i,t=0){
 if(!t)return type(i)
 return group(i)+['','st','nd','rd'][group(i)]+' conjugation · -'+family(i).toUpperCase()+' · '+(t===1?(usesBe(i)?'essere':'avere')+' + participle':([0,1,2,3,4,5,6,7,8,9,10].includes(i)?'Irregular future stem':'Regular future stem'))
}
function entries(){
 return data.flatMap(([verb,meaning],i)=>titles.map((title,t)=>({
 i,t,title:verb,aliases:[meaning,'to '+meaning,title,describe(i,t),verb+' '+title,'verb practice '+verb],
 forms:all.flatMap(j=>{const p=parts(i,j,t);return (p.words||[p.word]).flatMap(text=>[{text},...people[j].split(' / ').filter(person=>!(t===1&&(usesBe(i)||i===10&&text.startsWith('è '))&&((person==='lei'&&text.endsWith('o'))||(person==='lui'&&text.endsWith('a'))))).map(person=>({text:person+' '+text})),{text:english(i,j,t)}])})
 })))
}
const catalogue=entries()
function results(q){
 const typed=norm(q)
 if(!typed)return []
 const matches=suggest(q,catalogue);const ranked=matches.some(r=>r.score>5)?matches.filter(r=>r.score>5):matches
 const found=typed.length===1?catalogue.filter(e=>e.forms.some(f=>normalise(f.text)===normalise(typed))).map(e=>({...e,exact:e.forms.find(f=>normalise(f.text)===normalise(typed))})):ranked
 return found.sort((a,b)=>Number(norm(b.exact?.text||'')===typed)-Number(norm(a.exact?.text||'')===typed))
}
function assess(i,j,value,tab,t=0){
 const x=norm(value).normalize('NFC')
 if(tab===3)return x===norm(origins[j][2])?{ok:true}:null
 const p=parts(i,j,t),words=p.words||[p.word]
 const persons=j===2?['lui','lei','lui / lei','lui/lei']:[people[j]]
 const candidates=[]
 for(const w of words){
 candidates.push([w,w])
 for(const person of persons){
 if(t===1&&(usesBe(i)||i===10&&w.startsWith('è '))&&((person==='lei'&&w.endsWith('o'))||(person==='lui'&&w.endsWith('a'))))continue
 candidates.push([person+' '+w,person+' '+w])
 }
 }
 if(tab===1)(p.pieces||[p.piece]).forEach((a,n)=>candidates.push([a,words[n]],['-'+a,words[n]]))
 if(candidates.some(([a])=>x===a))return {ok:true}
 const found=candidates.find(([a])=>x===a.normalize('NFD').replace(/\p{M}/gu,''))
 return found?{ok:true,accent:found[1]}:null
}

export {usesBe,data,origins,all,people,shuffle,isc,group,type,norm,titles,context,parts,describe,english,assess};
export const tenseKeys=['presente','passato-prossimo','futuro-semplice'];
export function worksheetHref(verb='essere',t=0){
 return '/?page=verb-practice&verb='+encodeURIComponent(verb)+'&tense='+tenseKeys[t];
}
export function worksheets(query){
 const q=norm(query||'');
 if(!q)return [];
 if(['origins','di dove','da dove','dove','provenienza'].includes(q))return [{href:'/?page=verb-practice&exercise=origins',title:'Origins · Di dove? / Da dove?',detail:'Present · Presente'}];
 if(['verb practice','practise verbs','esercizi sui verbi'].includes(q))return [{href:worksheetHref(),title:'Verb Practice',detail:'Presente · Passato prossimo · Futuro semplice'}];
 return results(q).filter(r=>r.score!==5).map(r=>({href:worksheetHref(r.title,r.t),title:r.title+' · '+titles[r.t],detail:(r.exact?r.exact.text+' · ':'')+'to '+data[r.i][1]}));
}
