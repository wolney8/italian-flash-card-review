/* Original supplementary practice based on skills from Lessons 5, 6 and 9.
   These examples do not reproduce, require or claim to verify textbook pages.
   Append only: existing worksheet/question identities and their order are retained. */
(function(root){
'use strict';
const version='self-contained-study-20261202';
const escape=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const clone=value=>JSON.parse(JSON.stringify(value));
const bilingual=(en,it)=>'<span class="editorial-label"><span class="editorial-label-main" lang="en">'+escape(en)+'</span><span class="editorial-label-sub" lang="it">'+escape(it)+'</span></span>';
const pronunciationNote='Approximate guide, not recorded audio. Capitals mark stress; hold doubled consonants slightly longer.';
const pronunciationNoteIt='Guida approssimativa, non audio registrato. Le maiuscole indicano l’accento; prolunga leggermente le consonanti doppie.';
// Retain the course’s checked reading guides for names, numbers and verb forms
// (question-support-v1.js and daily-verb-cards/pronunciation.json). New combinations
// keep every vowel; these are approximate reading aids, not IPA transcriptions.
// Stress checks: treccani.it/vocabolario/autobus/ and the lucìa entry at
// dizionario-italiano.it/dizionario-italiano.php?lemma=LUCIA100.
const answerPronunciations=Object.freeze({
  'Benissimo.':'beh-NEESS-see-moh',
  'Sto così così.':'STOH koh-ZEE koh-ZEE',
  'Marco sta bene.':'MAHR-koh STAH BEH-neh',
  'Marco ha ventidue anni.':'MAHR-koh AH vehn-tee-DOO-eh AHN-nee',
  'Lucia.':'loo-CHEE-ah',
  'Anna ha diciotto anni.':'AHN-nah AH dee-CHOHT-toh AHN-nee',
  'Ho ventidue anni.':'OH vehn-tee-DOO-eh AHN-nee',
  'Luca e Sara hanno sedici anni.':'LOO-kah eh SAH-rah AHN-noh SEH-dee-chee AHN-nee',
  'Giulia vive a Roma.':'JOO-lyah VEE-veh ah ROH-mah',
  'Luca e Anna prendono l’autobus.':'LOO-kah eh AHN-nah PREN-doh-noh l-OW-toh-boos',
  'Leggo il giornale.':'LEG-goh eel johr-NAH-leh',
  'Tu prendi un tè.':'too PREN-dee oon TEH',
  'Viviamo a Napoli.':'vee-VYAH-moh ah NAH-poh-lee',
  'Voi vedete un film.':'VOY veh-DEH-teh oon FEELM'
});
const translations={
  'Conversation And Reading':'Conversazione E Lettura',
  'Use short profiles and conversations to build complete replies.':'Usa brevi profili e conversazioni per costruire risposte complete.',
  'Wellbeing, Family Ages And Personal Profiles':'Benessere, Età Dei Familiari E Profili Personali',
  'Family profile':'Profilo della famiglia',
  'Profile':'Profilo',
  'Question':'Domanda',
  'Meaning':'Significato',
  'Subject':'Soggetto',
  'Conversation':'Conversazione',
  'Pronunciation':'Pronuncia',
  [pronunciationNote]:pronunciationNoteIt
};
const line=(label,text,lang='it')=>({label,text,lang});
const meaning=text=>line('Meaning',text,'en');

function question({id,lesson,task,taskIt,stimulus,answer,answers=[],choices=[],hint,hintIt,
  meaning:answerMeaning,meaningIt=answer,explanation,explanationIt,practiceLevel,conceptTags}){
  const sourceLabel='Original practice based on Lesson '+lesson+' skills';
  translations[sourceLabel]='Esercizi originali basati sulle competenze della lezione '+lesson;
  for(const [en,it] of [[task,taskIt],[hint,hintIt],[explanation,explanationIt],
    [answerMeaning+' '+explanation,meaningIt+' '+explanationIt]])translations[en]=it;
  const hintHTML=bilingual(hint,hintIt);
  const pronunciation=answerPronunciations[answer];
  const bus=answer.includes('l’autobus'), note=pronunciationNote+(bus?' OW rhymes with “now”.':''),
    noteIt=pronunciationNoteIt+(bus?' OW ha il suono di “ow” nella parola inglese “now”.':'');
  translations[note]=noteIt;
  return {
    id,type:choices.length?'choice':'text',kind:choices.length?'word':'sentence',
    task,taskIt,stimulus:clone(stimulus),
    prompt:bilingual(task,taskIt)+stimulus.map(row=>'<br><span lang="'+escape(row.lang)+'" data-ui-no-translate>'+escape(row.text)+'</span>').join(''),
    model:answer,answers:[...new Set([answer,...answers])],choices:[...choices],
    answerLang:'it',answer_mode:'accent',optional_subjects:[],
    hint:hintHTML,hintText:hint,hintIt,
    explanation:bilingual(explanation,explanationIt),explanationText:explanation,explanationIt,
    explanationAdditional:true,meaning:answerMeaning,meaningIt,
    pronunciation,pronunciationNote:note,pronunciationNoteIt:noteIt,
    support:{hint:{en:hint,it:hintIt,html:hintHTML},lines:[{it:answer,en:answerMeaning,pron:pronunciation}],
      source:'original practice',pronunciationStatus:note},
    practiceLevel,conceptTags:[...conceptTags],skill:choices.length?'meaning':'phrase',
    adapted:true,courseLesson:'L'+lesson,
    source:{kind:'original-practice',file:'study/self-contained-practice.js',label:sourceLabel,lesson:'L'+lesson},
    contentVersion:version
  };
}

const family=[
  line('Family profile','Anna: 18 anni. Marco, il fratello di Anna: 22 anni. Lucia, la madre di Anna: 45 anni.'),
  meaning('Anna is 18. Her brother Marco is 22. Her mother Lucia is 45.')
];
const giulia=[
  line('Profile','Giulia: vivere → Roma; leggere → il giornale; prendere → un tè.'),
  meaning('Giulia lives in Rome, reads the newspaper and has a tea.')
];
const friends=[
  line('Profile','Luca e Anna: vivere → Napoli; prendere → l’autobus; vedere → un film.'),
  meaning('Luca and Anna live in Naples, take the bus and watch a film.')
];

const additions={
  'l6-greetings':[
    question({
      id:'scp-l5-wellbeing-positive',lesson:5,
      task:'Choose the most positive reply.',taskIt:'Scegli la risposta più positiva.',
      stimulus:[line('Question','Come stai?'),meaning('How are you?')],
      answer:'Benissimo.',choices:['Bene.','Benissimo.','Male.'],
      hint:'Compare the strength of the positive expressions. Exclude the negative feeling.',
      hintIt:'Confronta l’intensità delle espressioni positive. Escludi la sensazione negativa.',
      meaning:'Very well.',
      explanation:'Benissimo is stronger than bene, which means “well”. Male describes feeling unwell.',
      explanationIt:'Benissimo è più intenso di bene. Male indica che non ti senti bene.',
      practiceLevel:'easy',conceptTags:['conversation','meaning']
    }),
    question({
      id:'scp-l5-wellbeing-middle',lesson:5,
      task:'Choose the reply that means you feel neither well nor unwell.',
      taskIt:'Scegli la risposta che indica che non ti senti né bene né male.',
      stimulus:[line('Question','Come stai oggi?'),meaning('How are you today?')],
      answer:'Sto così così.',choices:['Sto bene.','Sto così così.','Sto male.'],
      hint:'Find the middle position between the clearly positive and clearly negative replies.',
      hintIt:'Cerca la posizione intermedia fra la risposta chiaramente positiva e quella chiaramente negativa.',
      meaning:'I’m so-so.',
      explanation:'Così così describes an in-between feeling. Bene is positive; male is negative.',
      explanationIt:'Così così descrive una sensazione intermedia. Bene è positivo; male è negativo.',
      practiceLevel:'easy',conceptTags:['conversation','meaning']
    }),
    question({
      id:'scp-l5-wellbeing-report',lesson:5,
      task:'Choose the sentence that correctly reports how Marco feels.',
      taskIt:'Scegli la frase che descrive correttamente come si sente Marco.',
      stimulus:[line('Conversation','Anna: «Sto male.» Marco: «Sto bene.»'),
        meaning('Anna says, “I’m unwell.” Marco says, “I’m well.”')],
      answer:'Marco sta bene.',choices:['Marco sta bene.','Marco sto bene.','Marco sta male.'],
      hint:'Keep the speaker’s meaning, but change from speaking as him to speaking about him.',
      hintIt:'Mantieni il significato delle parole di chi parla, ma passa dal parlare in prima persona al parlare di lui.',
      meaning:'Marco is well.',
      explanation:'Marco says sto because he speaks about himself. When you talk about Marco, use the third-person form sta.',
      explanationIt:'Marco dice sto perché parla di sé. Quando parli di Marco, usa la terza persona sta.',
      practiceLevel:'standard',conceptTags:['conversation','verb','present','singular']
    })
  ],
  'l6-age-dialogue':[
    question({
      id:'scp-l6-age-marco',lesson:6,
      task:'Read the family profile and choose Marco’s age.',
      taskIt:'Leggi il profilo della famiglia e scegli l’età di Marco.',
      stimulus:[...family,line('Question','Quanti anni ha Marco?'),meaning('How old is Marco?')],
      answer:'Marco ha ventidue anni.',
      choices:['Marco ha diciotto anni.','Marco ha ventidue anni.','Marco ha quarantacinque anni.'],
      hint:'Find the number attached to the named person. Compare that number with the written quantities.',
      hintIt:'Trova il numero associato alla persona indicata. Confrontalo con i numeri scritti in lettere.',
      meaning:'Marco is twenty-two years old.',
      explanation:'The profile gives Marco’s age as 22. Italian expresses age with avere, followed by the number and anni.',
      explanationIt:'Il profilo indica che Marco ha 22 anni. In italiano l’età si esprime con avere, seguito dal numero e da anni.',
      practiceLevel:'easy',conceptTags:['numbers','verb','singular']
    }),
    question({
      id:'scp-l6-age-family-role',lesson:6,
      task:'Use the family relationships to choose the correct person.',
      taskIt:'Usa i rapporti di parentela per scegliere la persona corretta.',
      stimulus:[...family,line('Question','Chi è la madre di Anna?'),meaning('Who is Anna’s mother?')],
      answer:'Lucia.',choices:['Anna.','Marco.','Lucia.'],
      hint:'Read the relationship attached to each name. This asks about a family role, not an age.',
      hintIt:'Leggi il rapporto di parentela associato a ciascun nome. La domanda riguarda un ruolo nella famiglia, non un’età.',
      meaning:'Lucia is Anna’s mother.',meaningIt:'Lucia è la madre di Anna.',
      explanation:'Madre means “mother”; fratello means “brother”. The profile explicitly identifies both relationships.',
      explanationIt:'Madre significa “mother”; fratello significa “brother”. Il profilo indica esplicitamente entrambi i rapporti di parentela.',
      practiceLevel:'easy',conceptTags:['conversation','noun','meaning']
    }),
    question({
      id:'scp-l6-age-anna-sentence',lesson:6,
      task:'Answer about Anna in a complete Italian sentence. Write the number in words.',
      taskIt:'Rispondi su Anna con una frase completa in italiano. Scrivi il numero in lettere.',
      stimulus:[...family,line('Question','Quanti anni ha Anna?'),meaning('How old is Anna?')],
      answer:'Anna ha diciotto anni.',answers:['Lei ha diciotto anni.','Ha diciotto anni.'],
      hint:'Use the number belonging to Anna. Give an age with avere and include the word for years.',
      hintIt:'Usa il numero associato ad Anna. Esprimi l’età con avere e includi la parola che indica gli anni.',
      meaning:'Anna is eighteen years old.',
      explanation:'Anna is one person, so the verb is ha. Diciotto is written as one word. The subject may be omitted when the question makes it clear.',
      explanationIt:'Anna è una sola persona, quindi il verbo è ha. Diciotto si scrive come una sola parola. Il soggetto può essere omesso quando la domanda lo rende chiaro.',
      practiceLevel:'standard',conceptTags:['numbers','verb','singular']
    }),
    question({
      id:'scp-l6-age-answer-as-marco',lesson:6,
      task:'Answer as Marco in a complete Italian sentence. Write the number in words.',
      taskIt:'Rispondi come Marco con una frase completa in italiano. Scrivi il numero in lettere.',
      stimulus:[...family,line('Question','Quanti anni hai?'),meaning('How old are you?')],
      answer:'Ho ventidue anni.',answers:['Io ho ventidue anni.'],
      hint:'Use the age belonging to your role. A reply about yourself needs the first-person form of avere.',
      hintIt:'Usa l’età della persona che interpreti. Per parlare di te serve la prima persona di avere.',
      meaning:'I am twenty-two years old.',
      explanation:'The question uses hai to address you. Speaking as Marco, you reply with ho and his age, ventidue.',
      explanationIt:'La domanda usa hai per rivolgersi a te. Interpretando Marco, rispondi con ho e la sua età, ventidue.',
      practiceLevel:'challenge',conceptTags:['numbers','verb','singular','conversation']
    }),
    question({
      id:'scp-l6-age-plural-sentence',lesson:6,
      task:'Answer about both people in a complete Italian sentence. Write the number in words.',
      taskIt:'Rispondi su entrambe le persone con una frase completa in italiano. Scrivi il numero in lettere.',
      stimulus:[line('Family profile','Luca e Sara: 16 anni.'),meaning('Luca and Sara are both 16.'),
        line('Question','Quanti anni hanno Luca e Sara?'),meaning('How old are Luca and Sara?')],
      answer:'Luca e Sara hanno sedici anni.',answers:['Loro hanno sedici anni.','Hanno sedici anni.',
        'Luca e Sara hanno entrambi sedici anni.','Hanno entrambi sedici anni.'],
      hint:'There are two people. Recall the form of avere for they, then spell the age they share.',
      hintIt:'Ci sono due persone. Ricorda la forma di avere per loro, poi scrivi in lettere l’età che hanno entrambi.',
      meaning:'Luca and Sara are sixteen years old.',
      explanation:'Two people need hanno. Sedici means sixteen. Do not add the two ages together: each person is sixteen.',
      explanationIt:'Due persone richiedono hanno. Sedici significa sixteen. Non sommare le due età: ogni persona ha sedici anni.',
      practiceLevel:'challenge',conceptTags:['numbers','verb','plural']
    })
  ],
  'l9-ere-homework':[
    question({
      id:'scp-l9-profile-giulia-city',lesson:9,
      task:'Choose the complete reply using Giulia’s profile.',
      taskIt:'Scegli la risposta completa usando il profilo di Giulia.',
      stimulus:[...giulia,line('Question','Dove vive Giulia?'),meaning('Where does Giulia live?')],
      answer:'Giulia vive a Roma.',choices:['Giulia vive a Roma.','Giulia vive a Napoli.','Giulia vivono a Roma.'],
      hint:'Find the city in the profile and match the verb to one person.',
      hintIt:'Trova la città nel profilo e concorda il verbo con una sola persona.',
      meaning:'Giulia lives in Rome.',
      explanation:'Vivere becomes vive for Giulia. Use a before Roma when saying where she lives.',
      explanationIt:'Vivere diventa vive con Giulia. Usa a davanti a Roma per dire dove vive.',
      practiceLevel:'easy',conceptTags:['verb','present','ere','singular','prepositions']
    }),
    question({
      id:'scp-l9-profile-friends-transport',lesson:9,
      task:'Choose the reply that matches both the people and the information in the profile.',
      taskIt:'Scegli la risposta che corrisponde sia alle persone sia alle informazioni del profilo.',
      stimulus:[...friends,line('Question','Che cosa prendono Luca e Anna?'),meaning('What do Luca and Anna take?')],
      answer:'Luca e Anna prendono l’autobus.',
      choices:['Luca e Anna prendono l’autobus.','Luca e Anna prendiamo l’autobus.','Luca e Anna prendono un tè.'],
      hint:'You are talking about two other people. Keep their transport from the profile and choose the matching verb form.',
      hintIt:'Parli di altre due persone. Mantieni il mezzo di trasporto indicato nel profilo e scegli la forma verbale corrispondente.',
      meaning:'Luca and Anna take the bus.',
      explanation:'Luca and Anna correspond to loro, so prendere becomes prendono. Prendiamo would mean “we take”.',
      explanationIt:'Luca e Anna corrispondono a loro, quindi prendere diventa prendono. Prendiamo significa “we take”.',
      practiceLevel:'standard',conceptTags:['verb','present','ere','plural']
    }),
    question({
      id:'scp-l9-profile-io-read',lesson:9,
      task:'Answer as Giulia using leggere. Write a complete Italian sentence.',
      taskIt:'Rispondi come Giulia usando leggere. Scrivi una frase completa in italiano.',
      stimulus:[...giulia,line('Question','Che cosa leggi?'),meaning('What do you read?')],
      answer:'Leggo il giornale.',answers:['Io leggo il giornale.'],
      hint:'Speak as the person in the profile. Recall the present form for the speaker, then keep the object from the profile.',
      hintIt:'Parla come la persona del profilo. Ricorda la forma del presente per chi parla, poi mantieni il complemento oggetto del profilo.',
      meaning:'I read the newspaper.',
      explanation:'When Giulia answers about herself, leggere becomes leggo. Keep il before giornale. Io is optional.',
      explanationIt:'Quando Giulia risponde parlando di sé, leggere diventa leggo. Mantieni il davanti a giornale. Io è facoltativo.',
      practiceLevel:'standard',conceptTags:['verb','present','ere','singular']
    }),
    question({
      id:'scp-l9-profile-tu-drink',lesson:9,
      task:'Speak directly to Giulia using tu and prendere. Write a complete sentence about her drink.',
      taskIt:'Rivolgiti direttamente a Giulia usando tu e prendere. Scrivi una frase completa sulla sua bevanda.',
      stimulus:[...giulia,line('Subject','tu'),meaning('You, speaking to one person informally.')],
      answer:'Tu prendi un tè.',answers:['Prendi un tè.'],
      hint:'Address one person informally. Recall the corresponding present-tense form and keep the drink listed in the profile.',
      hintIt:'Ti rivolgi a una persona in modo informale. Ricorda la forma corrispondente del presente e mantieni la bevanda indicata nel profilo.',
      meaning:'You have a tea.',
      explanation:'Prendere becomes prendi for tu. The drink is un tè; keep the accent on tè. The subject pronoun can be omitted.',
      explanationIt:'Prendere diventa prendi con tu. La bevanda è un tè: mantieni l’accento su tè. Il pronome soggetto può essere omesso.',
      practiceLevel:'standard',conceptTags:['verb','present','ere','singular']
    }),
    question({
      id:'scp-l9-profile-noi-live',lesson:9,
      task:'You are Luca, speaking for yourself and Anna. Answer using vivere in a complete Italian sentence.',
      taskIt:'Sei Luca e parli per te e per Anna. Rispondi usando vivere in una frase completa in italiano.',
      stimulus:[...friends,line('Question','Dove vivete?'),meaning('Where do you both live?')],
      answer:'Viviamo a Napoli.',answers:['Noi viviamo a Napoli.','Anna e io viviamo a Napoli.','Io e Anna viviamo a Napoli.'],
      hint:'The reply includes you and another person. Choose the verb form for that group and use the city from the profile.',
      hintIt:'La risposta comprende te e un’altra persona. Scegli la forma verbale per quel gruppo e usa la città del profilo.',
      meaning:'We live in Naples.',
      explanation:'Luca speaks for himself and Anna, so vivere becomes viviamo. Use a before Napoli. Noi is optional.',
      explanationIt:'Luca parla per sé e per Anna, quindi vivere diventa viviamo. Usa a davanti a Napoli. Noi è facoltativo.',
      practiceLevel:'challenge',conceptTags:['verb','present','ere','plural','prepositions']
    }),
    question({
      id:'scp-l9-profile-voi-watch',lesson:9,
      task:'Speak directly to Luca and Anna using voi and vedere. Write a complete sentence about what they watch.',
      taskIt:'Rivolgiti direttamente a Luca e Anna usando voi e vedere. Scrivi una frase completa su ciò che guardano.',
      stimulus:[...friends,line('Subject','voi'),meaning('You, speaking directly to two people.')],
      answer:'Voi vedete un film.',answers:['Vedete un film.'],
      hint:'Speaking to the pair uses a different person from speaking about them. Choose the matching present form and keep the object.',
      hintIt:'Parlare direttamente alle due persone richiede una persona verbale diversa dal parlare di loro. Scegli il presente corrispondente e mantieni il complemento oggetto.',
      meaning:'You both watch a film.',
      explanation:'Use vedete when addressing Luca and Anna as voi. Vedono would describe them as loro. Voi may be omitted.',
      explanationIt:'Usa vedete quando ti rivolgi a Luca e Anna con voi. Vedono li descriverebbe come loro. Voi può essere omesso.',
      practiceLevel:'challenge',conceptTags:['verb','present','ere','plural']
    })
  ]
};

function enhance(sheets){
  return (Array.isArray(sheets)?sheets:[]).map(sheet=>{
    const extra=additions[sheet.slug];
    if(!extra?.length || !Array.isArray(sheet.questions))return sheet;
    const existing=new Set(sheet.questions.map(item=>item.id));
    const missing=extra.filter(item=>!existing.has(item.id));
    return missing.length?{...sheet,questions:[...sheet.questions,...missing.map(clone)]}:sheet;
  });
}

// Daily Practice consumes the same authored records and IDs as the worksheet
// append adapter. Focus consumes their worksheet versions, without a second pool.
function exercises(){
  return Object.entries(additions).flatMap(([sheetId,questions])=>questions.map(item=>({
    id:item.id,task:item.task,taskIt:item.taskIt,stimulus:clone(item.stimulus),
    answer:item.model,answers:[...item.answers],answerLang:item.answerLang,answer_mode:item.answer_mode,
    choices:[...item.choices],hint:item.hintText,hintIt:item.hintIt,
    explanation:item.meaning+' '+item.explanationText,
    explanationIt:item.meaningIt+' '+item.explanationIt,
    meaning:item.meaning,meaningIt:item.meaningIt,
    pronunciation:item.pronunciation,pronunciationNote:item.pronunciationNote,
    pronunciationNoteIt:item.pronunciationNoteIt,supportLines:clone(item.support.lines),
    skill:item.skill,practiceLevel:item.practiceLevel,conceptTags:[...item.conceptTags],
    source:clone(item.source),sheetId,contentVersion:version
  })));
}

const messages=Object.freeze({...translations});
const api=Object.freeze({enhance,additions,exercises,messages,version});
if(typeof module!=='undefined' && module.exports)module.exports=api;
if(root){
  Object.assign(root.ItalianUILibraryMessages||(root.ItalianUILibraryMessages={}),messages);
  root.ItalianSelfContainedPractice=api;
}
})(typeof window!=='undefined'?window:null);
