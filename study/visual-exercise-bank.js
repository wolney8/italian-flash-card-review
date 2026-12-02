import './daily-verbs.js?v=20261202practicequality1';
import {createArticleRounds, ARTICLE_VARIANT_COUNT} from './visual-article-rounds.js?v=20261202practicequality1';

// The pronunciation words come from the course's sound columns. These glosses
// explain the vocabulary without giving away its hard/soft sound category.
export const VISUAL_SOUND_MEANINGS = Object.freeze({
  ghiro:'dormouse',chiave:'key',cena:'dinner',giro:'turn / round',casa:'house',cubo:'cube',chilo:'kilo',cibo:'food',
  gatto:'cat',gufo:'owl',ghepardo:'cheetah',gelato:'ice cream',corso:'course',amiche:'female friends',barche:'boats',
  amici:'friends',funghi:'mushrooms',pagine:'pages',chela:'pincer',bruschetta:'bruschetta / toasted bread',
  perché:'why / because',certo:'certain / sure',pace:'peace',aceto:'vinegar',chiodo:'nail',parchi:'parks',
  chiamarsi:'to be called',cipolla:'onion',cinema:'cinema',noci:'walnuts',streghe:'witches',margherita:'daisy',
  alghe:'seaweed / algae',gennaio:'January',piogge:'rains',agenda:'diary / planner',ghiaccio:'ice',preghiera:'prayer',
  maghi:'magicians',rifugi:'shelters',regina:'queen',orologi:'clocks'
});
const numberMeanings = Object.freeze({
  zero:'zero',tre:'three',sei:'six',otto:'eight',dieci:'ten',undici:'eleven',quattordici:'fourteen',sedici:'sixteen',
  diciotto:'eighteen',venti:'twenty',ventuno:'twenty-one',ventidue:'twenty-two',ventitré:'twenty-three',ventotto:'twenty-eight',
  trenta:'thirty',quaranta:'forty',sessanta:'sixty',settanta:'seventy',novanta:'ninety',cento:'one hundred',
  duecento:'two hundred',cinquecento:'five hundred',novecento:'nine hundred',mille:'one thousand',duemila:'two thousand',
  cinquemila:'five thousand',diecimila:'ten thousand',
  'Ho diciannove anni.':'I am nineteen years old.','Ho vent’anni.':'I am twenty years old.',
  'Ho venticinque anni.':'I am twenty-five years old.','Ho trentaquattro anni.':'I am thirty-four years old.'
});

// The same authored questions feed the activity and the full-topic denominator.
export function createVisualActivities(articleVariant = 0) {
  const subjects = ['io','tu','lui / lei','noi','voi','loro'];
  const verbs = window.ItalianDailyVerbs.verbs;
  const verbRounds = [
    ['parlare',[0,1,3], 'Start with who is speaking. Io means “I”, tu means “you” and noi means “we”.'],
    ['lavorare',[2,4,5], 'Lui or lei is one person. Voi addresses a group. Loro means “they”.'],
    ['leggere',[0,2,4], 'Leggere belongs to the -ere family. Look for the endings for I, he or she, and you all.'],
    ['dormire',[1,3,5], 'Dormire is an -ire verb. The three subjects mean you, we and they.'],
    ['studiare',[0,1,3], 'Compare the stem with the ending you recall. If the same vowel meets itself, check whether it should be written only once.'],
    ['finire',[2,4,5], 'The spelling before the gap already includes isc where it is needed. Add just the ending.'],
    ['abitare',[0,2,5], 'Io is the speaker, lui or lei is a single person, and loro means they.'],
    ['mangiare',[1,3,4], 'Identify the person first. Then check the spelling where the stem and ending meet; do not automatically write a shared vowel twice.'],
    ['vivere',[0,3,5], 'Look for the endings for I, we and they in the -ere family.'],
    ['vedere',[1,2,4], 'You are looking for informal you, he or she, and plural you.'],
    ['scrivere',[0,3,4], 'Noi includes the speaker. Voi is the group the speaker addresses.'],
    ['aprire',[0,3,5], 'Aprire uses the ordinary -ire endings, including for io and loro.']
  ].map(([name,indices,hint]) => {
    const verb = verbs.find(v => v.name === name);
    const boxes = indices.map(i => subjects[i] + ' ' + verb.parts[i].stem + '…');
    return {
      id:name, title:'Match the endings of ' + name, task:'Complete each present-tense form of ' + name + ' (' + verb.meaning + ').',
      boxes,boxLang:'it',tiles:indices.map((i,box) => ({text:'-' + verb.parts[i].ending,box})),
      hint,model:indices.map(i => subjects[i] + ' ' + verb.forms[i]).join(' · '),modelLang:'it',verbName:name,people:indices
    };
  });

  const hardSoft = ['Hard sound','Soft sound'];
  const allSounds = ['K as in key','Ch as in chip','G as in go','J as in jam'];
  function soundRound(id,title,task,boxes,groups,hint,model) {
    return {id,title,task,boxes,many:true,hint,model,modelLang:'en',
      tiles:groups.flatMap((words,box) => words.map(text => ({text,box,meaning:VISUAL_SOUND_MEANINGS[text]})))};
  }
  // Words used in the pronunciation practice and the Lesson 8 sound cards.
  const soundRounds = [
    soundRound('hard-soft','Hard or soft?', 'Sort each word by its first consonant sound.',hardSoft,
      [['ghiro','chiave'],['cena','giro']],
      'Say the word aloud. An h before e or i keeps c or g hard.',
      'Chiave starts like key and ghiro like go. Cena starts like chip and giro like jam.'),
    soundRound('first-c','Read the first C','Sort each word by the sound of its first c.',hardSoft,
      [['casa','cubo','chilo'],['cena','cibo']],
      'Before a, o or u, c sounds like k. Before e or i, look for h.',
      'Casa, cubo and chilo start like key. Cena and cibo start like chip.'),
    soundRound('first-g','Read the first G','Sort each word by the sound of its first g.',hardSoft,
      [['gatto','gufo','ghepardo'],['gelato','giro']],
      'Compare ga with ge. A silent h keeps g hard before e.',
      'Gatto, gufo and ghepardo start like go. Gelato and giro start like jam.'),
    soundRound('four-sounds','Match four starting sounds','Match the first consonant of each Italian word to an English sound.',allSounds,
      [['corso'],['cibo'],['ghiro'],['gelato']],
      'Say the Italian word, then the English example. Listen only to the starting consonant.',
      'Corso starts like key, cibo like chip, ghiro like go and gelato like jam.'),
    soundRound('inside','Hear the sound inside the word','Sort by the sound of the c or g inside each Italian word.',allSounds,
      [['amiche','barche'],['amici'],['funghi'],['pagine']],
      'Look at the letters next to c or g. Each word here has just one c or g.',
      'Amiche and barche have the k sound. Amici has ch, funghi has hard g and pagine has j.'),
    // Session 2 minutes give four word banks. Session 5 revisits the same sound columns.
    soundRound('ce-che','Read ce and che','Sort the words by the sound of c before e.',hardSoft,
      [['chela','bruschetta','perché'],['certo','pace','aceto']],
      'Find the c before e. A silent h keeps it hard, like k in key.',
      'Chela, bruschetta and perché have the hard k. Certo, pace and aceto have the ch sound in chip.'),
    soundRound('ci-chi','Read ci and chi','Sort the words by the sound of c before i.',hardSoft,
      [['chiodo','parchi','chiamarsi'],['cipolla','cinema','noci']],
      'Ci usually sounds like ch in chip. Look for a silent h in hard words.',
      'Chiodo, parchi and chiamarsi have the k sound. Cipolla, cinema and noci have the ch sound.'),
    soundRound('ge-ghe','Read ge and ghe','Sort the words by the sound of g before e.',hardSoft,
      [['streghe','margherita','alghe'],['gennaio','piogge','agenda']],
      'Say the g like the g in go for ghe, or like the j in jam for ge.',
      'Streghe, margherita and alghe have hard g. Gennaio, piogge and agenda have the j sound.'),
    soundRound('gi-ghi','Read gi and ghi','Sort the words by the sound of g before i.',hardSoft,
      [['ghiaccio','preghiera','maghi'],['rifugi','regina','orologi']],
      'Read just the g and the letters beside it. Ghi keeps a hard g before i.',
      'Ghiaccio, preghiera and maghi have hard g. Rifugi, regina and orologi have the j sound.')
  ];

  function sentenceRound(id,english,parts,boxes,hint,punctuation = '.') {
    return {id,title:'Build the Italian sentence',task:'Build “' + english + '” in Italian. Follow the order shown in the boxes.',
      boxes,tiles:parts.map((text,box) => ({text,box})),hint,model:parts.join(' ') + punctuation,modelLang:'it',english};
  }
  // Session 6 classroom expressions, Session 7 model sentences and the Session 8 workplace reminder.
  const sentenceRounds = [
    sentenceRound('school','We work in a school',['Noi','lavoriamo','in una scuola'],
      ['1. Subject','2. Verb','3. Place'],'Start with the people who work. Put the workplace last.'),
    sentenceRound('languages','Lorenzo speaks two languages',['Lorenzo','parla','due lingue'],
      ['1. Subject','2. Verb','3. What he speaks'],'Name the speaker first. The last tile answers “speaks what?”'),
    sentenceRound('history','I study history',['Io','studio','storia'],
      ['1. Subject','2. Verb','3. What I study'],'Use the subject tile even though spoken Italian can leave io out.'),
    sentenceRound('chocolate','Maria eats a lot of chocolate',['Maria','mangia','tanta cioccolata'],
      ['1. Subject','2. Verb','3. What she eats'],'Start with the person. The food is the direct object.'),
    sentenceRound('chef','Marco works as a chef',['Marco','lavora','come cuoco'],
      ['1. Subject','2. Verb','3. Job role'],'Come introduces Marco’s role. Put it after the verb.'),
    sentenceRound('teacher','I am a teacher and I work in a school',['Faccio','l’insegnante','e','lavoro','in una scuola'],
      ['1. First verb','2. Job title','3. And','4. Second verb','5. Workplace'],
      'Give the job with fare first. Join it to the workplace with e.'),
    sentenceRound('spell','How do you spell “letto” in Italian?',['Come','si scrive','“letto”','in italiano'],
      ['1. How','2. Spelling phrase','3. Word','4. Language'],
      'Use the spelling question from the handout. Put the word before the language.','?'),
    sentenceRound('understand','I didn’t understand',['Non','ho','capito'],
      ['1. Negative','2. Helping verb','3. Main verb'],'Find the negative word, then the helping verb and the main verb. Keep that sequence when describing something you did not understand.'),
    // Names (L1), origins and residence (L3), age (L4/L6) and classroom requests (L6).
    sentenceRound('name','My name is Laura',['Mi','chiamo','Laura'],
      ['1. Short pronoun','2. Verb','3. Name'],'Chiamarsi needs a short pronoun before the verb.'),
    sentenceRound('formal-name','What is your name? (polite)',['Come','si','chiama'],
      ['1. Question word','2. Short pronoun','3. Verb'],'Speak politely to one person. Use the short pronoun that goes with Lei.','?'),
    sentenceRound('origin','I am from Naples',['Io','sono','di Napoli'],
      ['1. Subject','2. Verb','3. Origin'],'Essere uses di for the city someone comes from.'),
    sentenceRound('come-from','I come from Naples',['Io','vengo','da Napoli'],
      ['1. Subject','2. Verb','3. Origin'],'Venire uses da for the city someone comes from.'),
    sentenceRound('residence','I live in England',['Io','abito','in Inghilterra'],
      ['1. Subject','2. Verb','3. Country'],'Abitare means to live somewhere. Put the country last.'),
    sentenceRound('age-question','How old are you? (one friend)',['Quanti','anni','hai'],
      ['1. How many','2. What you count','3. Verb'],'Italian asks how many years you have. Use the tu form of avere.','?'),
    sentenceRound('age-answer','I am twenty-five years old',['Io','ho','venticinque','anni'],
      ['1. Subject','2. Verb','3. Number','4. Years'],'Give your age with avere. The number comes before anni.'),
    sentenceRound('negative','We are not at school',['Noi','non','siamo','a scuola'],
      ['1. Subject','2. Negative word','3. Verb','4. Place'],'Put non immediately before the verb. This sentence comes from the essere homework.'),
    sentenceRound('repeat','Can you repeat, please? (polite)',['Può','ripetere,','per favore'],
      ['1. Can you','2. Action','3. Polite ending'],'Use the form of potere for formal Lei. The following verb stays in the infinitive.','?'),
    sentenceRound('mean','What does “letto” mean?',['Che cosa','significa','“letto”'],
      ['1. What','2. Verb','3. Word you are asking about'],'Begin with the two-word question phrase for “what”.','?'),
    sentenceRound('work-question','What do you do for a living? (one friend)',['Che','lavoro','fai'],
      ['1. Which or what','2. Noun','3. Verb'],'Lavoro means job here. Choose the tu form of fare for the verb.','?')
  ];
  // Reuse Laura's checked wording from the same catalogue as the verb tables.
  // Existing round identities stay unchanged so saved attempts still match.
  const coursePhraseRounds = [
    ['fare','laura-use-26-2',['Verb','Plural article','Homework'],'Keep fare in the infinitive. Compiti is masculine and plural.'],
    ['fare','laura-use-25-1',['Verb','Article','Cake'],'Use fare for making something. Torta is feminine and singular.'],
    ['fare','laura-use-25-2',['Verb','Article','Drawing'],'Use fare for creating something. Disegno is masculine and singular.'],
    ['lavorare','hospital',['Article','Subject','Verb','Preposition','Workplace'],'The doctors are several people. Use the loro form of lavorare.'],
    ['parlare','slowly',['Article','Subject','Verb','How she speaks'],'La nonna is one person. Lentamente tells you how she speaks.'],
    ['mangiare','together',['Subject','Verb','Preposition','With whom'],'Voi addresses several people. Keep con noi together at the end.'],
    ['studiare','italian',['Subject','Verb','What we study'],'Noi includes the speaker. The language is what we study.'],
    ['stare','laura-use-31-1',['Verb','Preposition','Place','When'],'Use the io form of stare. This model places stasera at the end.']
  ].map(([name,useId,labels,hint]) => {
    const use = verbs.find(verb => verb.name === name)?.uses.find(item => item.id === useId);
    if (!use) throw new Error('Missing checked course phrase: ' + name + '/' + useId);
    const punctuation = use.italian.match(/[.!?]$/)?.[0] || '';
    const words = use.italian.replace(/[.!?]$/, '').split(/\s+/);
    if (words.length !== labels.length) throw new Error('Course phrase labels do not match its words: ' + useId);
    const round = sentenceRound('course-' + name + '-' + useId, use.english, words,
      labels.map((label,index) => (index + 1) + '. ' + label), hint, punctuation);
    round.title = 'Build a phrase from Laura’s lesson';
    return round;
  });
  sentenceRounds.push(...coursePhraseRounds);
  function matchingRound(id,title,task,pairs,hint,boxLang = 'en') {
    return {id,title,task,hint,boxLang,boxes:pairs.map(([box]) => box),
      tiles:pairs.map(([,text],box) => ({text,box})),
      model:pairs.map(([cue,text]) => cue + ' → ' + text).join(' · '),modelLang:boxLang};
  }

  // Reuse the checked reference forms. Do not ask a learner to choose between
  // io and loro for sono: both are correct and share a single box in that round.
  function formRound(id,name,people,hint) {
    const verb = verbs.find(v => v.name === name);
    const pairs = people.map(([subject,index]) => [subject,verb.forms[index]]);
    return {...matchingRound(id,'Match the forms of ' + name,
      'Match each whole form of ' + name + ' (' + verb.meaning + ') to its subject.',pairs,hint,'it'),verbName:name,people:people.map(([,index]) => index)};
  }
  const singular = [['io',0],['tu',1],['lui / lei / Lei',2]];
  const plural = [['noi',3],['voi',4],['loro',5]];
  const formRounds = [
    formRound('essere','essere',[['io / loro',0],['tu',1],['lui / lei / Lei',2]],
      'One form works for both “I am” and “they are”. Lei addresses one person politely.'),
    formRound('chiamarsi','chiamarsi',singular,'Keep the two words together. The first word changes with the person.'),
    formRound('venire','venire',singular,'The origin dialogues ask where one person comes from. Tu is informal and Lei is polite.'),
    formRound('avere','avere',singular,'The h in these three forms is silent. It still matters in writing.'),
    formRound('essere-plural','essere',plural,'Noi includes the speaker. Voi addresses a group. Loro means they.'),
    formRound('avere-plural','avere',plural,'Think about we have, you all have and they have. One form starts with a silent h.'),
    formRound('fare','fare',singular,'Distinguish the speaker, one friend and a person addressed politely. This verb is irregular, so recall each whole form.'),
    formRound('fare-plural','fare',plural,'The first person plural means we. Use voi when speaking to several people.'),
    formRound('stare','stare',singular,'Compare how you ask a friend and how you ask someone politely about their wellbeing.'),
    formRound('stare-plural','stare',plural,'Decide whether the speaker belongs to the group, addresses the group or talks about another group. Check the whole verb form.'),
    formRound('andare','andare',singular,'Think of familiar sentences about going somewhere. Match the person before choosing among the irregular forms.'),
    formRound('chiamarsi-plural','chiamarsi',plural,'Use ci with noi, vi with voi and si with loro. Keep the short pronoun with the whole verb.'),
    formRound('venire-plural','venire',plural,'The three rows refer to groups. Separate we, you all and they; the third-person form also changes the stem.'),
    formRound('andare-plural','andare',plural,'Noi and voi use and-. The loro form starts with v-.'),
    formRound('potere','potere',singular,'Think of a polite request for help. Identify the person addressed, then recall the appropriate irregular form.'),
    formRound('potere-plural','potere',plural,'Match we can, you all can and they can. Read the whole form; the stem changes.'),
    formRound('volere','volere',singular,'This verb means to want. Compare what I want, you want and he or she wants.'),
    formRound('volere-plural','volere',plural,'Use noi for what we want, voi for what you all want and loro for what they want.'),
    formRound('capire','capire',singular,'The singular forms add isc before the ending. Read the subject before choosing the last letter.'),
    formRound('capire-plural','capire',plural,'Recall which persons use the extra sound in this verb family. Then choose the person ending separately.'),
    formRound('finire','finire',singular,'Keep finisc- and choose the ending for io, tu or lui / lei / Lei.'),
    formRound('finire-plural','finire',plural,'Noi and voi use fin-. Loro uses finisc-. All three endings mark plural people.'),
    formRound('leggere','leggere',singular,'Identify the person in each row, then recall the regular second-conjugation pattern. Compare the final letters of the choices.'),
    formRound('leggere-plural','leggere',plural,'Use the plural part of the second-conjugation pattern. Distinguish the group including the speaker from the group addressed and the group discussed.'),
    formRound('dormire','dormire',singular,'Dormire is an ordinary -ire verb. It does not add isc.'),
    formRound('dormire-plural','dormire',plural,'Use the ordinary third-conjugation plural pattern. Work out whether each subject includes the speaker, addresses others or talks about others.'),
    formRound('prendere','prendere',singular,'Prendere uses the regular -ere endings. Its meaning depends on the phrase: take, get or have.'),
    formRound('prendere-plural','prendere',plural,'Keep prend- and choose the -ere ending for we, you all or they.')
  ];

  const articleRounds = createArticleRounds(articleVariant);

  // Lesson 4 counts from zero to twenty. The Numeri 20+ handout introduces
  // the twenties, tens, hundreds, thousands and an age example with 34.
  function numberRound(id,title,values,hint) {
    return matchingRound(id,title,'Match each Italian number to its digits.',values,hint,'it');
  }
  const numberRounds = [
    numberRound('zero-ten','Numbers from zero to ten',[['0','zero'],['3','tre'],['6','sei'],['8','otto'],['10','dieci']],
      'Say each number aloud once before placing it.'),
    numberRound('teens','Numbers from eleven to twenty',[['11','undici'],['14','quattordici'],['16','sedici'],['18','diciotto'],['20','venti']],
      'Italian forms most of the numbers up to sixteen differently from seventeen, eighteen and nineteen.'),
    numberRound('twenties','The twenties',[['21','ventuno'],['22','ventidue'],['23','ventitré'],['28','ventotto']],
      'Separate the tens from the units. Check for a vowel change at the join and a written accent on a stressed final syllable.'),
    numberRound('tens','Count in tens',[['30','trenta'],['40','quaranta'],['60','sessanta'],['70','settanta'],['90','novanta']],
      'Compare the similar-looking tens carefully. Say each slowly and connect it to the counting sequence before placing it.'),
    numberRound('hundreds','Count in hundreds',[['100','cento'],['200','duecento'],['500','cinquecento'],['900','novecento']],
      'Find the word shared by the hundreds. A prefix tells you how many hundreds there are.'),
    numberRound('thousands','Count in thousands',[['1000','mille'],['2000','duemila'],['5000','cinquemila'],['10000','diecimila']],
      'Distinguish one thousand from several thousand. The thousand-word changes in the plural, and the prefix tells you how many.'),
    matchingRound('ages','Read someone’s age','Match each sentence to the age it gives in years.',
      [['19','Ho diciannove anni.'],['20','Ho vent’anni.'],['25','Ho venticinque anni.'],['34','Ho trentaquattro anni.']],
      'Every sentence begins with “I have”. Read the number before anni.')
  ];
  // The English number is an answer, so show it in feedback and Examples only.
  numberRounds.forEach(round => round.tiles.forEach(tile => {tile.answerMeaning = numberMeanings[tile.text];}));
  const activities = {verbs:verbRounds,sounds:soundRounds,sentence:sentenceRounds,
    forms:formRounds,articles:articleRounds,numbers:numberRounds};
  return activities;
}

// Identity follows the question and its answer, never shuffled display order or
// the example's vocabulary-set number. Identical questions share one daily item.
export function visualItemId(activity, round, tileIndex) {
  const tile = round?.tiles?.[tileIndex];
  if (!tile || typeof activity !== 'string' || !round.id || !round.boxes?.[tile.box]) return '';
  return 'visual:' + activity + ':' + round.id + ':' +
    encodeURIComponent(JSON.stringify([tile.text, round.boxes[tile.box], tile.answerText || '']));
}

let itemCatalogue;
export function getVisualItems(activity) {
  if (!itemCatalogue) {
    itemCatalogue = new Map();
    for (let variant = 0; variant < ARTICLE_VARIANT_COUNT; variant++) {
      const activities = createVisualActivities(variant);
      for (const [name, rounds] of Object.entries(activities)) {
        if (!itemCatalogue.has(name)) itemCatalogue.set(name, new Map());
        const records = itemCatalogue.get(name);
        for (const round of rounds) round.tiles.forEach((tile, tileIndex) => {
          const id = visualItemId(name, round, tileIndex);
          if (!records.has(id)) records.set(id, Object.freeze({id, roundId: round.id, variant: name === 'articles' ? variant : 0, tileIndex}));
        });
      }
    }
  }
  return [...(itemCatalogue.get(activity)?.values() || [])].map(item => ({...item}));
}

// A retry keeps each original matching context intact. Only queued tiles are
// assessed; the others are supplied as locked context without earning credit.
export function createVisualRetryQueue(activity, entries) {
  const catalogue = new Map(getVisualItems(activity).map(item => [item.id, item]));
  const groups = new Map();
  const banks = new Map();
  for (const entry of Array.isArray(entries) ? entries : []) {
    if (!entry || !['wrong', 'shown'].includes(entry.status)) continue;
    const canonical = catalogue.get(entry.id);
    if (!canonical) continue;
    let variant = Number.isInteger(entry.meta?.variant) && entry.meta.variant >= 0 && entry.meta.variant < ARTICLE_VARIANT_COUNT
      ? entry.meta.variant : canonical.variant;
    if (activity !== 'articles') variant = 0;
    if (!banks.has(variant)) banks.set(variant, createVisualActivities(variant)[activity]);
    let round = banks.get(variant).find(item => item.id === canonical.roundId);
    let tileIndex = round?.tiles.findIndex((_, index) => visualItemId(activity, round, index) === entry.id) ?? -1;
    if (tileIndex < 0) {
      variant = canonical.variant;
      if (!banks.has(variant)) banks.set(variant, createVisualActivities(variant)[activity]);
      round = banks.get(variant).find(item => item.id === canonical.roundId);
      tileIndex = canonical.tileIndex;
    }
    const key = round.id + ':' + variant;
    if (!groups.has(key)) groups.set(key, {roundId: round.id, variant, itemIds: [], tileIndices: []});
    const group = groups.get(key);
    if (!group.itemIds.includes(entry.id)) {group.itemIds.push(entry.id);group.tileIndices.push(tileIndex);}
  }
  const order = new Map((createVisualActivities(0)[activity] || []).map((round, index) => [round.id, index]));
  return [...groups.values()].sort((a, b) => order.get(a.roundId) - order.get(b.roundId) || a.variant - b.variant);
}

// Explicit assessment policy, shared with the UI and independently exercised in
// Node. Revealed placements and supplied retry context never earn fresh credit.
export function visualAssessmentRecords(activity, round, state, {indices, shown = false, entries = [], day = ''} = {}) {
  if (!Array.isArray(state?.assignments)) return [];
  if (!shown && round.tiles.some((_,index) => !Number.isInteger(state.assignments[index]) || state.assignments[index] < 0)) return [];
  const current = new Map(entries.map(entry => [entry.id,entry]));
  const checked = state.progressDay === day ? new Set(state.checkedCorrect || []) : new Set();
  const selected = new Set(indices === undefined ? round.tiles.map((_,index) => index) : indices);
  const records = [];
  for (const index of selected) {
    const tile = Number.isInteger(index) && round.tiles[index];
    if (!tile) continue;
    const id = visualItemId(activity,round,index), correct = state.assignments[index] === tile.box;
    if (shown && correct && checked.has(index) && current.get(id)?.status === 'correct') continue;
    if (!shown && state.assisted && correct && current.get(id)?.status === 'correct') continue;
    records.push({id,status:shown || correct && state.assisted ? 'shown' : correct ? 'correct' : 'wrong',
      meta:{roundId:round.id,variant:state.variant || 0,tileIndex:index,assisted:Boolean(shown || state.assisted)}});
  }
  return records;
}

// A round has its own assessed outcomes. Moving tiles is not a new check;
// supplied retry context and previous rounds do not pull this round's balance.
export function visualRoundOutcomes(activity, round, state, {indices} = {}) {
  const selected = new Set(indices === undefined ? round.tiles.map((_,index) => index) : indices);
  const results = {};
  const existing = state?.roundResults;
  const legacyShown = Boolean(state?.revealed || state?.skipped || state?.assisted);
  const legacyChecked = !legacyShown && Boolean(state?.marked || state?.finished);
  const checked = new Set(state?.checkedCorrect || []);
  for (const index of selected) {
    if (!Number.isInteger(index) || !round.tiles[index]) continue;
    const id = visualItemId(activity,round,index);
    if (existing && typeof existing === 'object' && !Array.isArray(existing)) {
      if (['correct','wrong','shown'].includes(existing[id])) results[id] = existing[id];
    } else if (Array.isArray(state?.assignments) && (legacyChecked || legacyShown)) {
      // Restore only an old draft's known check or reveal. Unchecked placement
      // and its original first-check count cannot identify the latest outcome.
      const correct = state.assignments[index] === round.tiles[index].box;
      results[id] = legacyShown ? correct && checked.has(index) ? 'correct' : 'shown' : correct ? 'correct' : 'wrong';
    }
  }
  return results;
}

export function visualRoundSummary(activity, round, state, {indices} = {}) {
  const selected = new Set(indices === undefined ? round.tiles.map((_,index) => index) : indices);
  const ids = [...selected].filter(index => Number.isInteger(index) && round.tiles[index])
    .map(index => visualItemId(activity,round,index));
  const results = visualRoundOutcomes(activity,round,state,{indices});
  const correct = ids.filter(id => results[id] === 'correct').length;
  const wrong = ids.filter(id => ['wrong','shown'].includes(results[id])).length;
  return {total:ids.length,correct,wrong,attempted:correct + wrong,unattempted:ids.length - correct - wrong};
}
