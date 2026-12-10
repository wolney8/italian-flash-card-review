(function(root){
'use strict';
const lesson={id:'L10',date:'2026-12-01',title:'Regular -IRE Verbs, Christmas and Tombola',it:'Verbi regolari in -IRE, Natale e tombola',description:'Compare three verb families, talk about Christmas and revise Semester 1.',topics:[],extra:[]};
const sheets=[],cards=[],src=['Session 10 - 01.12.2026 - Tables.pdf','Esercizi verbi - IRE (Class).pdf','Homework verbi -IRE.pdf','Session 10 - 01.12.2026.pptx','Christmas homework.pdf'];
let s,file,page;
function start(id,title,it,sub,subIt,category,f,p){
 file=src[f];page=p;
 const slug='l10-'+id;
 s={slug,title,titleIt:it,subtitle:sub,subtitleIt:subIt,intro:sub,scope:'Lesson 10 · 1 December 2026',lesson:'L10',courseLesson:'L10',sourceKind:f===2||f===4?'Homework':'Class practice',study_sections:[],questions:[],category,deck:String(sheets.length+1).padStart(2,'0')+' '+title};
 sheets.push(s);lesson.topics.push(slug);
}
function guide(title,titleIt,...items){s.study_sections.push({stage:'learn',type:'bullets',title,titleIt,items});}
function table(title,titleIt,headers,rows){s.study_sections.push({stage:'examples',type:'table',title,titleIt,headers,headersIt:headers,rows});}
const rows=t=>t.trim().split('\n').map(line=>line.split('|'));
function ask(task,cue,answer,meaning='',hint='',alt=[],choices=[],pron='',include=true,html=answer){
 const id=s.slug+'-'+(s.questions.length+1);
 const lang=/complete|plural|negative|workplace/i.test(task)||/[àèìòù]|___|·|\b(io|noi|tu|voi|loro)\b/i.test(cue)?'it':'en';
 const instruction='<span lang="en" data-ui-no-translate>'+task+'</span>';
 s.questions.push({id,type:choices.length?'choice':'text',kind:'word',task,stimulus:[{text:cue,label:'',lang}],prompt:instruction+'<br><span lang="'+lang+'">'+cue+'</span>',model:answer,answers:[answer,...alt],choices,optional_subjects:[],answer_mode:'accent',hint,explanation:meaning,source:file,sourcePage:page,sourceActivity:s.title,sourceItem:s.questions.length+1,support:{hint:{en:hint,it:'',html:''},lines:[]}});
 if(include)cards.push({key:id,lesson:'L10',deck:s.deck,panel:'<div class="panel-head"><div class="panel-title">'+s.title+'</div></div>',prompt:'<p class="instruction" lang="en" data-ui-no-translate>'+task.replace('Choose the typical','Name the typical')+'</p><div class="recall-cue"><span class="recall-cue-label">Cue</span><span lang="'+lang+'">'+cue+'</span></div>'+(choices.length&&task==='Complete the gap.'?'<p>'+choices.join(' · ')+'</p>':''),answer:html,meaning,pattern:hint,reference:file+' · '+page,usage:'',literal:'',pron,clarification:''});
}
const who=['io','tu','lui / lei','noi','voi','loro'];
const forms={lavorare:'lavoro lavori lavora lavoriamo lavorate lavorano',prendere:'prendo prendi prende prendiamo prendete prendono',leggere:'leggo leggi legge leggiamo leggete leggono',partire:'parto parti parte partiamo partite partono',dormire:'dormo dormi dorme dormiamo dormite dormono',aprire:'apro apri apre apriamo aprite aprono',sentire:'sento senti sente sentiamo sentite sentono'};
const sounds={partire:'PAR-toh PAR-tee PAR-teh par-TYAH-moh par-TEE-teh PAR-toh-noh',dormire:'DOR-moh DOR-mee DOR-meh dor-MYAH-moh dor-MEE-teh DOR-moh-noh',aprire:'AH-proh AH-pree AH-preh ah-PRYAH-moh ah-PREE-teh AH-proh-noh',sentire:'SEN-toh SEN-tee SEN-teh sen-TYAH-moh sen-TEE-teh SEN-toh-noh'};
function split(v,i){const a=forms[v].split(' ')[i],k=v.length-3;return '<span class="verb-stem">'+a.slice(0,k)+'</span><strong class="verb-ending">'+a.slice(k)+'</strong>';}
function grid(...verbs){table('Present tense','Presente indicativo',['',...verbs],who.map((x,i)=>[x,...verbs.map(v=>split(v,i))]));}
function drill(...verbs){for(const v of verbs)forms[v].split(' ').forEach((a,i)=>ask('Give the present tense form.',v+' · '+who[i],a,who[i]+' '+a,'Keep '+v.slice(0,-3)+' and add the ending for '+who[i]+'.',who[i].split(' / ').map(x=>x+' '+a),[],sounds[v]?.split(' ')[i],true,split(v,i)));}
start('verb-families','Three Verb Families','Le tre coniugazioni','Spot the difference in the voi row.','Confronta le forme di voi.','verbs',0,2);
guide('Find the stem','Trova la radice','<b>Partire</b> (to leave) → part- + <b>iamo</b> → partiamo (we leave). The ending often lets you leave out the pronoun.','Io, tu and noi share -o, -i and -iamo across these three patterns. Voi distinguishes all three.','Some -ire verbs add -isc- for io, tu, lui/lei and loro. Compare finisco, finisci, finisce, finiamo, finite, finiscono.');
grid('lavorare','prendere','partire');
table('Infinitives','Infiniti',['-are','-ere','-ire'],[['lavorare','vivere','dormire'],['mangiare','leggere','aprire'],['parlare','scrivere','finire']]);
for(const [q,a] of rows(`Stem of partire|part
Voi · lavorare|lavorate
Voi · prendere|prendete
Io · finire|finisco
Which pronoun is understood in partiamo?|noi`))ask('Give the missing part or form.',q,a,'','Look at the infinitive and the person.',a==='part'?['part-']:[]);
start('verb-class','Regular -IRE Verbs','Verbi regolari in -IRE','Practise all six forms, then fill the gaps.','Esercitati con le sei forme e completa le frasi.','verbs',1,1);
guide('Who is speaking?','Chi parla?','<b>Parti</b> means you leave (one person). <b>Partite</b> means you leave (more than one).','Read down each column. Cover the forms and try again using -o, -i, -e, -iamo, -ite, -ono.');
grid('partire','sentire');grid('aprire','dormire');
drill('partire','sentire');page=2;drill('aprire');file=src[0];drill('dormire');file=src[1];
function gaps(t){for(const [cue,a,en,options] of rows(t))ask('Complete the gap.',cue,a,en,options&&options.includes('/')&&options.split('/').some(x=>['il','una','uno','gli','lo'].includes(x))?'Check gender, number and the first sound.':'Find the subject first.',[],options?options.split('/'):[]);}
gaps(`Io ___ sette ore. (dormire)|dormo|I sleep seven hours.
Tu ___ il cancello. (aprire)|apri|You open the gate.
Maria ___ stasera. (partire)|parte|Maria leaves this evening.
Noi ___ la musica jazz. (sentire)|sentiamo|We listen to jazz.
Voi ___ alle nove. (partire)|partite|You all leave at nine.
Tu ___ per Londra.|parti|You leave for London.|partono/parti/parto
Anna ___ la porta.|apre|Anna opens the door.|apri/aprono/apre
Noi ___ una canzone.|sentiamo|We hear a song.|sentono/sentiamo/senti
I bambini ___ molto.|dormono|The children sleep a lot.|dormiamo/dormite/dormono
I miei amici ___ in treno.|partono|My friends leave by train.|parti/parte/partono`);
start('verb-sentences','Everyday -IRE Sentences','Frasi quotidiane in -IRE','Say the full sentence before revealing it.','Di’ la frase prima di leggere la risposta.','verbs',0,3);
const models=rows(`I sleep eight hours.|Io dormo otto ore.
Marco sleeps a lot.|Marco dorme molto.
We sleep very little.|Noi dormiamo poco.
They sleep together.|Loro dormono insieme.
I leave today.|Io parto oggi.
Lorenzo leaves tomorrow.|Lorenzo parte domani.
Maria leaves for Rome.|Maria parte per Roma.
They leave at eight in the morning.|Loro partono alle otto.
You open the door (singular).|Tu apri la porta.
Marta opens the book.|Marta apre il libro.
Luca opens the window.|Luca apre la finestra.
We open the gate.|Apriamo il cancello.
I feel cold.|Io sento freddo.
We listen to the TV news.|Noi sentiamo il telegiornale.
Anna hears a noise.|Anna sente un rumore.
We listen to the music.|Noi sentiamo la musica.`);
guide('Listen for the context','Osserva il contesto','Sentire + un rumore means to hear a noise. Sentire + caldo or freddo describes a sensation. Ascoltare emphasises deliberate listening.','Use <b>per</b> for a destination and <b>alle</b> for a time. Parto per Roma alle otto.');
table('Class examples','Esempi in classe',['English','Italiano'],models);
function translate(t){for(const [en,it,other] of t){const short=it.replace(/^(Io|Tu|Noi|Loro|Voi) /,'');const alt=[short,other].filter(Boolean);if(it.startsWith('Apriamo'))alt.push('Noi apriamo il cancello.');if(it.includes('partono alle'))alt.push('Partono alle 08:00.','Loro partono alle 08:00.');if(it.includes('sentono'))alt.push('Loro ascoltano la musica.','Ascoltano la musica.','Loro ascoltano musica.','Sentono musica.','Loro sentono musica.');if(it.includes('sentiamo'))alt.push(short.replace('sentiamo','ascoltiamo'),it.replace('sentiamo','ascoltiamo'));ask('Translate using a lesson verb.',en,it,en,'The subject pronoun is often optional.',alt);}}
translate(models);
start('verb-homework','-IRE Homework','Compiti in -IRE','Complete A–D with ten verbs.','Completa le parti A–D con dieci verbi.','verbs',2,1);
const vocab=rows(`dormire|to sleep|dor-MEE-reh
partire|to leave|par-TEE-reh
scoprire|to discover|skoh-PREE-reh
aprire|to open|ah-PREE-reh
seguire|to follow|seh-GWEE-reh
sentire|to hear or feel|sen-TEE-reh
fuggire|to flee|food-JEE-reh
bollire|to boil|bol-LEE-reh
coprire|to cover|koh-PREE-reh
offrire|to offer|of-FREE-reh`);
guide('A–D','A–D','Fill the gaps, choose between two forms, translate six sentences and recall the ten infinitives.','Copri = you cover. Scopri = you uncover or discover. Listen for the extra s.');
table('Ten verbs','Dieci verbi',['Italiano','English'],vocab.map(x=>x.slice(0,2)));
gaps(`Io ___ sei ore. (dormire)|dormo|I sleep six hours.
Tu ___ domani? (partire)|parti|Are you leaving tomorrow?
Noi ___ la porta. (aprire)|apriamo|We open the door.
Loro ___ musica italiana. (sentire)|sentono|They listen to Italian music.
Voi ___ alle 9:00? (partire)|partite|Are you all leaving at nine?
Lei ___ un libro interessante. (aprire)|apre|She opens an interesting book.
Io ___ molto.|dormo|I sleep a lot.|dormo/dormi
Tu ___ domani.|parti|You leave tomorrow.|partono/parti
Noi ___ la finestra.|apriamo|We open the window.|apriamo/aprite
Loro ___ la musica.|sentono|They hear the music.|sento/sentono
Voi ___ bene.|dormite|You all sleep well.|dormite/dormono
Lei ___ caldo.|sente|She feels hot.|sentite/sente`);
page=1;
translate(rows(`I sleep eight hours.|Dormo otto ore.|Io dormo otto ore.
We leave tomorrow.|Noi partiamo domani.
They listen to music.|Loro sentono la musica.|Ascoltano musica.
You open the door (singular).|Apri la porta.|Tu apri la porta.
They feel cold.|Loro sentono freddo.|Hanno freddo.
You all leave early.|Voi partite presto.`));
for(const [a,q,p] of vocab)ask('Give the Italian infinitive.',q,a,q,'',[],[],p);
start('natale','Christmas in Naples','Natale a Napoli','Learn the festive words and greetings.','Impara le parole e gli auguri delle feste.','conversation',0,4);
const xmas=rows(`Christmas|Natale|nah-TAH-leh
Christmas tree|l’albero di Natale|LAL-beh-roh dee nah-TAH-leh
Father Christmas|Babbo Natale|BAB-boh nah-TAH-leh
Presents|i regali|ee reh-GAH-lee
Nativity scene|il presepe|eel preh-ZEH-peh
Christmas cake with raisins and candied fruit|il panettone|eel pah-net-TOH-neh
Star-shaped golden Christmas cake|il pandoro|eel pan-DOH-roh
Star of Bethlehem|la stella cometa|lah STEL-lah koh-MEH-tah
Christmas Eve|la vigilia di Natale|lah vee-JEE-lyah dee nah-TAH-leh
St Stephen’s Day (26 December)|Santo Stefano|SAN-toh STEH-fah-noh
New Year’s Day|Capodanno|kah-poh-DAN-noh
Big festive dinner|il cenone|eel cheh-NOH-neh
Fireworks|i fuochi d’artificio|ee FWOH-kee dar-tee-FEE-choh
Happy holidays!|Buone feste!|BWOH-neh FEH-steh
Merry Christmas!|Buon Natale!|bwon nah-TAH-leh
Happy New Year!|Felice anno nuovo!|feh-LEE-cheh AN-noh NWOH-voh`);
guide('The family presepe','Il presepe in famiglia','Families build a nativity scene with figures. The Neapolitan version often places the scene in 18th-century Naples. Via San Gregorio Armeno is famous for its workshops.','24 December · la vigilia di Natale. 25 · Natale. 26 · Santo Stefano. 31 · la notte di San Silvestro. 1 January · Capodanno.','Il cenone di Capodanno is the big dinner on New Year’s Eve. Panettone usually contains raisins. Pandoro looks like a star when sliced across.');
table('Festive words','Parole delle feste',['English','Italiano'],xmas.map(r=>r.slice(0,2)));
for(const [q,a,p] of xmas)ask('Say it in Italian.',q,a,q,'',[a.replace(/^(?:il |la |i |l’)/,'').replace('’',"'"),a.replace('’',"'")],[],p);
file=src[3];page=11;
ask('Name the street in Naples.','Where are the nativity workshops?','Via San Gregorio Armeno','The street of nativity scenes','Look for the workshops making figures.');
start('tombola','Playing Tombola','La tombola di Natale','Follow a game and learn the calls.','Segui una partita e impara le espressioni.','conversation',3,16);
const wins=rows(`Two in one row|ambo
Three in one row|terno
Four in one row|quaterna
Five in one row|cinquina
All 15 on one card|tombola`);
const calls=rows(`The number drawn is …|È uscito il numero
I’ve got two in a row!|Ho fatto ambo!
I’ve got three in a row!|Ho fatto terno!
I won!|Ho vinto!
Bingo!|Tombola!
Good luck!|Buona fortuna!`);
guide('How to play','Come si gioca','The story told in class traces the game to Naples around 1734. When the lottery paused at Christmas, families played at home using a wicker basket, ’o panariello.','The caller draws numbers from 1 to 90. Mark the matches on your cartella. It has three rows, nine columns and five numbers per row.','Two marks on different rows do not make ambo. Count across a single row until you go for the whole card.');
table('Winning combinations','Combinazioni vincenti',['English','Italiano'],wins);table('Calls','Espressioni',['English','Italiano'],calls);
for(const [q,a] of wins)ask('Name the combination.',q,a,q);
page=17;for(const [q,a] of calls)ask('Say it in Italian.',q,a,q);
start('numbers','Tombola Numbers','Numeri della tombola','Practise 1–90 and the eight folklore examples.','Ripassa i numeri da 1 a 90 e gli otto esempi della Smorfia.','numbers',3,15);
const lore=rows(`1|L’Italia|L’Italia|Italy
8|’A Maronna|La Madonna|The Madonna
17|’A disgrazia|La disgrazia|Bad luck
25|Natale|Natale|Christmas
33|L’anne ’e Cristo|Gli anni di Cristo|The years of Christ
48|’O muorto che parla|Il morto che parla|The dead man speaking
77|’E riavulille|I diavoletti|Little devils
90|’A paura|La paura|Fear`);
const ones='zero uno due tre quattro cinque sei sette otto nove dieci undici dodici tredici quattordici quindici sedici diciassette diciotto diciannove'.split(' ');
function number(n){if(n<20)return ones[n];const u=n%10,t='zero dieci venti trenta quaranta cinquanta sessanta settanta ottanta novanta'.split(' ')[Math.floor(n/10)];return (u===1||u===8?t.slice(0,-1):t)+(u===3?'tré':u?ones[u]:'');}
guide('Catch the sound','Ascolta il suono','Before uno or otto drop the last vowel of the tens word. Venti + otto becomes ventotto. In compounds ending in tre, stress the final é as in trentatré.','La Smorfia links numbers to images. The second column is Neapolitan. Use the third for standard Italian.');
table('La Smorfia','La Smorfia',['N.','Napoli','Italiano','English'],lore);
for(const [n,,a,en] of lore)ask('Which number? Answer in Italian words.',a+' · '+en,number(+n),n+' · '+en,'Recall the image from La Smorfia.',[]);
page=14;
for(let i=1;i<=90;i+=10)table(i+'–'+(i+9),i+'–'+(i+9),['N.','Italiano','N.','Italiano'],Array.from({length:5},(_,j)=>[i+j,number(i+j),i+j+5,number(i+j+5)].map(String)));
for(let i=1;i<=90;i++)ask('Write the number in Italian.',String(i),number(i),String(i),'Count the tens first.',[],[],'',false);
start('revision','Holiday Revision','Ripasso delle vacanze','Review introductions, articles, family and work.','Ripassa presentazioni, articoli, famiglia e lavoro.','reference',4,1);
guide('Introduce yourself','Presentati','Come ti chiami? Mi chiamo … · Di dove sei? Sono di … · Dove abiti? Abito a …','Quanti anni hai? Ho … anni. · Che lavoro fai? Faccio …','Use un’amica for a female friend and un amico for a male friend. In the plural, l’amico becomes gli amici.');
table('From one to many','Dal singolare al plurale',['Singolare','Plurale'],[['la ragazza','le ragazze'],['il libro','i libri'],['l’amico','gli amici'],['la lezione','le lezioni'],['lo studente','gli studenti']]);
gaps(`Mi ___ James.|chiamo|My name is James.
Io ___ inglese.|sono|I’m English.
___ a Cambridge. (abitare, io)|abito|I live in Cambridge.
Io ___ 30 anni.|ho|I am thirty.
Di dove ___? (tu)|sei|Where are you from?
___ libro|il|the book|il/la/lo
___amica|un’|a female friend|un’/una/uno
___ studenti|gli|the students|i/gli/le
___ casa|una|a house|un/una/uno
___ zaino|lo|the rucksack|il/lo/la`);
for(const [a,b] of s.study_sections[1].rows)ask('Make the whole phrase plural.',a,b);
page=2;
gaps(`Io ___ una sorella. (avere)|ho|I have a sister.
Tu ___ 25 anni. (avere)|hai|You are 25.
Marco ___ due fratelli. (avere)|ha|Marco has two brothers.
Noi ___ una famiglia grande. (avere)|abbiamo|We have a large family.
Loro ___ tre figli. (avere)|hanno|They have three children.`);
for(const n of [18,27,46,100,325])ask('Write the number in Italian.',String(n),n===325?'trecentoventicinque':n===100?'cento':number(n));
const jobs=rows(`insegnante|scuola
medico|ospedale
cuoco / cuoca|ristorante
impiegato / impiegata|ufficio
commesso / commessa|negozio`);
table('Jobs and workplaces','Professioni e luoghi di lavoro',['Professione','Luogo'],jobs);
for(const [j,a] of jobs)ask('Choose the typical workplace.',j,a,'','',[],jobs.map(r=>r[1]));
gaps(`Mia sorella ___ l’insegnante.|fa|My sister is a teacher.
Io ___ in un ufficio.|lavoro|I work in an office.
Che lavoro ___ tu?|fai|What do you do?
Marco ___ il cuoco.|fa|Marco is a cook.
Noi ___ in una scuola.|lavoriamo|We work in a school.`);
page=3;
for(const [q,a] of rows(`Sono inglese.|Non sono inglese.
Abbiamo una macchina.|Non abbiamo una macchina.
Lui lavora in un ristorante.|Lui non lavora in un ristorante.
Marco parla l’italiano.|Marco non parla l’italiano.
Jane abita a Liverpool.|Jane non abita a Liverpool.`))ask('Make this sentence negative.',q,a,'','Put non immediately before the verb.',[a.replace('’',"'")]);
start('verb-revision','Mixed Verbs and Writing','Verbi e scrittura','Finish with a short personal introduction.','Concludi con una breve presentazione.','verbs',4,3);
guide('Write, then speak','Scrivi, poi parla','Write two sentences about your family. Try Ho … or Mia sorella … .','Build a 6–8 sentence introduction. Include name, nationality, home, age, work or studies and family. Read it aloud, then repeat without looking.','Example · Mi chiamo Anna. Sono inglese. Abito a Londra. Ho trent’anni. Faccio l’insegnante. Ho un fratello. Si chiama Luca.','Check your own answer. Use essere for nationality, avere for age and non before a verb. Your details will differ from the example.');
grid('lavorare','leggere','partire');
gaps(`Io ___ italiano. (parlare)|parlo|I speak Italian.
Tu ___ un caffè. (prendere)|prendi|You have a coffee.
Noi ___ a Londra. (abitare)|abitiamo|We live in London.
Loro ___ in Italia. (vivere)|vivono|They live in Italy.
Voi ___ presto. (partire)|partite|You all leave early.
Lei ___ otto ore. (dormire)|dorme|She sleeps eight hours.`);
page=4;drill('lavorare','leggere','partire');
for(const x of sheets)x.sourceItemCount=x.responseCount=x.questions.length;
const revision=sheets.find(x=>x.slug==='l10-revision');
const writing=sheets.at(-1);
const selfCheck=rows(`Come ti chiami?|Mi chiamo Anna.|What’s your name?
Di dove sei?|Sono di Cambridge.|Where are you from?
Dove abiti?|Abito a Londra.|Where do you live?
Quanti anni hai?|Ho trent’anni.|How old are you?
Che lavoro fai?|Faccio l’insegnante.|What do you do for work?
Say two sentences about your family.|Ho un fratello. Si chiama Luca.|I have a brother. His name is Luca.
Introduce yourself in 6–8 sentences.|Mi chiamo Anna. Sono inglese. Abito a Londra. Ho trent’anni. Faccio l’insegnante. Ho un fratello. Si chiama Luca.|Check your name, nationality, home, age, job and family.`);
selfCheck.forEach(([cue,a,en],i)=>{
 const target=i<5?revision:writing;
 cards.push({key:'l10-speaking-'+i,lesson:'L10',deck:target.deck,panel:target.title,prompt:'<p class="instruction">Answer aloud with your own details. The back shows one example.</p><div class="recall-cue"><span class="recall-cue-label">Speaking</span><span lang="'+(i<5?'it':'en')+'">'+cue+'</span></div>',answer:a,meaning:en,usage:'Self-check · Your own details will vary.',reference:src[4]+' · '+(i<5?1:i===5?2:3),pattern:'',literal:'',pron:'',clarification:''});
});
const seen=new Set();
root.ItalianLesson10={lesson,sheets,cards:cards.filter(c=>{if(seen.has(c.prompt))return false;seen.add(c.prompt);return true;})};
})(globalThis);
