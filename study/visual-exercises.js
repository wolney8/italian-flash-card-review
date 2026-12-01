import './daily-verbs.js';
import {createArticleRounds, ARTICLE_VARIANT_COUNT} from './visual-article-rounds.js?v=20261130review1';
import {createSkipDeadline, normaliseSkipDeadline, remainingSkipSeconds, canSkip} from './visual-skip-policy.js?v=20261130review1';
import {renderRoundExamples, renderResultDetail} from './visual-result-review.js?v=20261130review1';
import {escapeHTML as esc} from './grammar-reference-format.js?v=20261129stable1';

export function mountPractice(main, signal) {

  const get = id => main.querySelector('#visual-' + id);
  const subjects = ['io','tu','lui / lei','noi','voi','loro'];
  const verbs = window.ItalianDailyVerbs.verbs;
  const verbRounds = [
    ['parlare',[0,1,3], 'Start with who is speaking. Io means “I”, tu means “you” and noi means “we”.'],
    ['lavorare',[2,4,5], 'Lui or lei is one person. Voi addresses a group. Loro means “they”.'],
    ['leggere',[0,2,4], 'Leggere belongs to the -ere family. Look for the endings for I, he or she, and you all.'],
    ['dormire',[1,3,5], 'Dormire is an -ire verb. The three subjects mean you, we and they.'],
    ['studiare',[0,1,3], 'Study the stem in each box. Tu and noi share the stem’s final i with the ending.'],
    ['finire',[2,4,5], 'The spelling before the gap already includes isc where it is needed. Add just the ending.'],
    ['abitare',[0,2,5], 'Io is the speaker, lui or lei is a single person, and loro means they.'],
    ['mangiare',[1,3,4], 'Use a single written i where the stem and ending meet. Voi addresses several people.'],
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
      tiles:groups.flatMap((words,box) => words.map(text => ({text,box})))};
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
      ['1. Negative','2. Helping verb','3. Main verb'],'Start with non and keep ho capito together.'),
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
    formRound('fare','fare',singular,'In Che lavoro fai? the speaker is talking to one friend. Formal Lei takes the third-person form.'),
    formRound('fare-plural','fare',plural,'The first person plural means we. Use voi when speaking to several people.'),
    formRound('stare','stare',singular,'Compare how you ask a friend and how you ask someone politely about their wellbeing.'),
    formRound('stare-plural','stare',plural,'State and stanno sound similar. Decide whether you are talking to the group or about them.'),
    formRound('andare','andare',singular,'Think of the greeting Come va? and the example Vado a Roma from the avere homework.')
  ];

  const articleRounds = createArticleRounds(0);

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
      'Venti loses its final i before uno and otto. The final syllable in ventitré takes a written accent.'),
    numberRound('tens','Count in tens',[['30','trenta'],['40','quaranta'],['60','sessanta'],['70','settanta'],['90','novanta']],
      'Watch the difference between sessanta and settanta. Say the first syllable slowly.'),
    numberRound('hundreds','Count in hundreds',[['100','cento'],['200','duecento'],['500','cinquecento'],['900','novecento']],
      'Start from cento. For several hundreds, the number comes before cento.'),
    numberRound('thousands','Count in thousands',[['1000','mille'],['2000','duemila'],['5000','cinquemila'],['10000','diecimila']],
      'One thousand uses mille. Several thousand use -mila.'),
    matchingRound('ages','Read someone’s age','Match each sentence to the age it gives in years.',
      [['19','Ho diciannove anni.'],['20','Ho vent’anni.'],['25','Ho venticinque anni.'],['34','Ho trentaquattro anni.']],
      'Every sentence begins with “I have”. Read the number before anni.')
  ];
  const activities = {verbs:verbRounds,sounds:soundRounds,sentence:sentenceRounds,
    forms:formRounds,articles:articleRounds,numbers:numberRounds};
  const storeKey = 'italianVisualExercises.v1';
  let saved = {};
  try {
    const json = JSON.parse(sessionStorage.getItem(storeKey));
    if (json && typeof json === 'object' && !Array.isArray(json)) saved = json;
  } catch {}
  let activity;
  let stateKey;
  let scoped;
  let round;
  let state;
  let activeVariant = 0;
  let selected = null;
  let dragging = null;
  let tiles = [];
  let targets = [];
  let skipTimer = null;
  let readyAnnouncement = '';
  let helpKey = '';
  const save = () => {try {sessionStorage.setItem(storeKey,JSON.stringify(saved));} catch {}};
  const correctCount = () => round.tiles.filter((tile,i) => state.assignments[i] === tile.box).length;
  const questionKey = item => JSON.stringify([item.id,item.boxes,item.tiles.map(tile => [tile.text,tile.box,tile.answerText || ''])]);
  const validVariant = value => Number.isInteger(value) && value >= 0 && value < ARTICLE_VARIANT_COUNT;

  function useArticleVariant(variant) {
    activeVariant = validVariant(variant) ? variant : 0;
    activities.articles = createArticleRounds(activeVariant);
    saved.articleVariant = activeVariant;
  }
  function blank(index) {
    const item = activities[activity][index];
    return {index,assignments:item.tiles.map(() => -1),first:null,marked:false,finished:false,
      revealed:false,skipped:false,assisted:false,skipReadyAt:createSkipDeadline(),
      variant:activity === 'articles' ? activeVariant : 0,questionKey:questionKey(item),schema:2};
  }
  function notify(message,style) {
    const feedback = get('feedback');
    feedback.textContent = message;
    feedback.dataset.state = style || '';
  }
  function completionMessage() {
    if (state.skipped) return 'Skipped. All answers are shown for review.';
    if (state.revealed) return 'Solution shown for review.';
    return state.assisted ? 'Correct after practising with the solution.' : 'Correct. All answers are in place.';
  }
  function showCompletion() {
    notify(completionMessage(),state.revealed || state.assisted ? 'review' : 'success');
  }
  function button(className) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = className;
    return el;
  }
  function stopSkipTimer() {
    if (skipTimer !== null) clearInterval(skipTimer);
    skipTimer = null;
  }
  function refreshSkip() {
    if (signal.aborted || !main.isConnected) {stopSkipTimer();return;}
    const seconds = remainingSkipSeconds(state.skipReadyAt);
    const available = canSkip(state);
    get('skip').disabled = !available;
    get('skip-control').hidden = state.finished;
    get('skip-help').hidden = state.finished;
    get('skip-countdown').textContent = available ? 'Ready to show all answers' :
      'Available in 0:' + String(seconds).padStart(2,'0');
    const announcement = stateKey + ':' + state.skipReadyAt;
    if (available && readyAnnouncement !== announcement) {
      get('skip-ready').textContent = 'Skip is now available. It shows every answer for review.';
      readyAnnouncement = announcement;
    }
    if (!available) get('skip-ready').textContent = '';
    if (state.finished || available) stopSkipTimer();
  }
  function startSkipTimer() {
    stopSkipTimer();
    refreshSkip();
    if (!signal.aborted && !state.finished && !canSkip(state)) skipTimer = setInterval(refreshSkip,250);
  }
  function updateHelp() {
    const key = state.questionKey + ':' + state.finished;
    if (helpKey !== key) {
      get('hint').querySelector('summary').textContent = state.finished ? 'Examples' : 'Hint';
      get('hint-content').innerHTML = state.finished ? renderRoundExamples(round,activity,verbs) : '<p>' + esc(round.hint) + '</p>';
      helpKey = key;
    }
    const detail = get('result-detail');
    detail.innerHTML = renderResultDetail(round,activity,state,verbs);
    detail.hidden = !detail.innerHTML;
    detail.dataset.state = !state.finished ? 'retry' : state.revealed || state.assisted ? 'review' : 'success';
  }
  function update() {
    round.tiles.forEach((tile,i) => {
      const item = tiles[i], box = state.assignments[i];
      item.el.draggable = !state.finished;
      item.el.disabled = state.finished;
      item.el.setAttribute('aria-pressed',String(selected === i));
      item.el.dataset.placed = String(box >= 0);
      const result = state.revealed ? 'shown' : state.marked && box >= 0 ? (tile.box === box ? 'right' : 'wrong') : '';
      item.el.dataset.result = result;
      item.status.textContent = result === 'shown' ? 'Shown' : box < 0 ? '' :
        result === 'wrong' ? 'Check' : result === 'right' ? 'Correct' : 'Placed';
      item.el.setAttribute('aria-label',tile.text + (box < 0 ? ', unplaced' : ', placed in ' + round.boxes[box]) +
        (result ? ', ' + item.status.textContent : ''));
    });
    targets.forEach(({el,value,review},i) => {
      const words = round.tiles.filter((_,j) => state.assignments[j] === i)
        .map(tile => state.finished ? tile.answerText || tile.text : tile.text);
      value.textContent = words.length ? words.join(' · ') : 'Empty';
      value.lang = words.length ? 'it' : 'en';
      el.dataset.empty = String(!words.length);
      el.disabled = state.finished;
      if (review) {
        review.hidden = !state.finished;
        review.innerHTML = state.finished ? round.rowReview[i] : '';
      }
    });
    get('score').hidden = state.first === null;
    get('score').textContent = state.first === null ? '' : 'First check · ' + state.first + ' of ' + round.tiles.length + ' correct.';
    get('check').hidden = state.finished;
    get('next').hidden = !state.finished;
    get('next').textContent = state.index + 1 === activities[activity].length ? 'Play again' : 'Next round';
    get('new-nouns').hidden = activity !== 'articles' || !round.variesNouns || !state.finished;
    updateHelp();refreshSkip();
  }
  function select(i,keyboard) {
    if (state.finished) return;
    selected = selected === i ? null : i;
    update();
    notify(selected === null ? 'Selection cleared.' : 'Selected ' + round.tiles[i].text + '. Choose a box.');
    if (keyboard && selected !== null) targets[0].el.focus({preventScroll:true});
  }
  function place(box) {
    if (state.finished) return;
    if (selected === null) {notify('Choose a tile first.');return;}
    const index = selected;
    let displaced = -1;
    if (!round.many) {
      displaced = state.assignments.findIndex((slot,i) => i !== index && slot === box);
      if (displaced >= 0) state.assignments[displaced] = -1;
    }
    state.assignments[index] = box;
    selected = null;
    state.marked = false;
    update();save();
    const remaining = displaced < 0 ? '' : ' ' + round.tiles[displaced].text + ' is available again.';
    notify(round.tiles[index].text + ' placed in ' + round.boxes[box] + '.' + remaining);
  }
  function render() {
    stopSkipTimer();
    const rounds = activities[activity];
    round = rounds[state.index];
    selected = null;
    dragging = null;
    helpKey = '';
    get('activity').value = activity;
    get('count').textContent = 'Round ' + (state.index + 1) + ' of ' + rounds.length;
    get('title').textContent = round.title;
    get('instruction').textContent = round.task;
    get('hint').open = false;
    get('tiles').replaceChildren();get('boxes').replaceChildren();
    tiles = round.tiles.map((tile,i) => {
      const el = button('visual-tile');
      const word = document.createElement('span');
      word.lang = 'it';word.textContent = tile.text;
      const status = document.createElement('small');
      el.append(word,status);
      el.addEventListener('click',event => select(i,event.detail === 0));
      el.addEventListener('dragstart',event => {
        if (state.finished) {event.preventDefault();return;}
        selected = i;dragging = i;update();
        event.dataTransfer.setData('text/plain',tile.text);
        event.dataTransfer.effectAllowed = 'move';
      });
      el.addEventListener('dragend',() => {dragging=null;targets.forEach(t => t.el.classList.remove('hover'));});
      return {el,status};
    });
    // Vary the visible order without changing stable saved tile identities.
    const displayed = tiles.map((_,i) => i).reverse();
    const shift = (state.index + 1 + (state.variant || 0)) % displayed.length;
    get('tiles').append(...displayed.slice(shift).concat(displayed.slice(0,shift)).map(i => tiles[i].el));
    targets = round.boxes.map((name,i) => {
      const row = document.createElement('div');
      row.className = 'visual-answer-row';
      const el = button('visual-target');
      const label = document.createElement('strong');
      label.lang = round.boxLang || 'en';label.textContent = name;
      const value = document.createElement('span');
      el.append(label,value);row.append(el);
      let review = null;
      if (round.rowReview?.[i]) {
        review = document.createElement('aside');
        review.className = 'visual-row-review';review.hidden = true;
        review.setAttribute('aria-label','Grammar for ' + name);
        row.append(review);
      }
      el.addEventListener('click',event => {
        const before = selected;
        place(i);
        if (before !== null && event.detail === 0) {
          const next = state.assignments.indexOf(-1);
          (next < 0 ? get('check') : tiles[next].el).focus({preventScroll:true});
        }
      });
      function acceptDrag(event) {
        if (dragging === null || state.finished) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
        el.classList.add('hover');
      }
      el.addEventListener('dragenter',acceptDrag);
      el.addEventListener('dragover',acceptDrag);
      el.addEventListener('dragleave',() => el.classList.remove('hover'));
      el.addEventListener('drop',event => {
        if (dragging === null || state.finished) return;
        event.preventDefault();el.classList.remove('hover');selected=dragging;dragging=null;place(i);
      });
      get('boxes').append(row);
      return {el,value,review};
    });
    update();startSkipTimer();
    if (state.finished) showCompletion();
    else if (state.marked) notify(correctCount() + ' of ' + round.tiles.length + ' correct. Move a tile marked “Check” and try again.','retry');
    else notify('');
  }
  function activate(id,roundId) {
    activity = Object.hasOwn(activities,id) ? id : 'verbs';
    const requested = activities[activity].findIndex(item => item.id === roundId);
    scoped = requested >= 0;
    stateKey = scoped ? activity + ':' + roundId : activity;
    const previous = saved[stateKey];
    if (activity === 'articles') useArticleVariant(validVariant(previous?.variant) ? previous.variant :
      previous ? 0 : validVariant(saved.articleVariant) ? saved.articleVariant : 0);
    const existing = previous && activities[activity][previous.index];
    const sameQuestion = existing && (previous.questionKey ? previous.questionKey === questionKey(existing) :
      !(activity === 'articles' && existing.id === 'singular-to-plural'));
    if (sameQuestion && (!scoped || previous.index === requested) && Array.isArray(previous.assignments) &&
        previous.assignments.length === existing.tiles.length && previous.assignments.every(i => Number.isInteger(i) && i >= -1 && i < existing.boxes.length)) {
      state = saved[stateKey] = {...previous,questionKey:questionKey(existing),schema:2,
        first:Number.isInteger(previous.first) && previous.first >= 0 && previous.first <= existing.tiles.length ? previous.first : null,
        skipped:Boolean(previous.skipped),assisted:Boolean(previous.assisted || previous.revealed),
        variant:activity === 'articles' ? activeVariant : 0,
        skipReadyAt:normaliseSkipDeadline(previous.skipReadyAt)};
    } else {
      // If one task has changed, retain its position while starting its new wording cleanly.
      const index = scoped ? requested : existing ? previous.index : 0;
      state = saved[stateKey] = blank(index);
    }
    render();save();
  }
  get('activity').addEventListener('change',event => {
    const url = new URL(location.href);
    url.searchParams.set('activity',event.target.value);
    url.searchParams.delete('round');
    history.pushState(null,'',url);
    activate(event.target.value);
  },{signal});
  function openFromAddress() {
    const query = new URL(location.href).searchParams;
    activate(query.get('activity'),query.get('round'));
  }
  window.addEventListener('popstate',() => {
    if (new URL(location.href).searchParams.get('page') === 'visual-exercises') openFromAddress();
  },{signal});
  document.addEventListener('visibilitychange',refreshSkip,{signal});
  signal.addEventListener('abort',stopSkipTimer,{once:true});
  document.addEventListener('keydown',event => {
    if (event.key === 'Escape' && selected !== null) {
      const i = selected;selected=null;update();notify('Selection cleared.');tiles[i].el.focus({preventScroll:true});
    }
  },{signal});
  get('check').addEventListener('click',() => {
    if (state.finished) return;
    const left = state.assignments.filter(box => box < 0).length;
    if (left) {notify('Place ' + (left === 1 ? 'the last tile' : 'the remaining ' + left + ' tiles') + ' before checking.');return;}
    const right = correctCount(), total = round.tiles.length;
    if (state.first === null && !state.assisted) state.first = right;
    state.marked = true;
    state.finished = right === total;
    selected = null;update();save();
    if (state.finished) {showCompletion();get('next').focus({preventScroll:true});}
    else notify(right + ' of ' + total + ' correct. Use the pattern below, then try the matches marked “Check”.','retry');
  },{signal});
  get('skip').addEventListener('click',() => {
    // The state check also guards keyboard/programmatic events while disabled.
    if (!canSkip(state)) return;
    state.assignments = round.tiles.map(tile => tile.box);
    state.marked = false;state.finished = true;state.revealed = true;state.skipped = true;state.assisted = true;
    selected = null;dragging = null;
    update();save();showCompletion();get('next').focus({preventScroll:true});
  },{signal});
  get('reset').addEventListener('click',() => {
    const previous = state;
    state = saved[stateKey] = blank(previous.index);
    state.first = previous.first;
    state.assisted = Boolean(previous.assisted || previous.revealed);
    if (!previous.finished) state.skipReadyAt = previous.skipReadyAt;
    render();save();notify('Tiles reset.');tiles[0].el.focus({preventScroll:true});
  },{signal});
  get('new-nouns').addEventListener('click',() => {
    if (activity !== 'articles' || !round.variesNouns || !state.finished) return;
    const index = state.index;
    useArticleVariant((activeVariant + 1) % ARTICLE_VARIANT_COUNT);
    state = saved[stateKey] = blank(index);
    render();save();notify('New nouns. Use the same pattern with these examples.');get('title').focus({preventScroll:true});
  },{signal});
  get('next').addEventListener('click',() => {
    if (!state.finished) return;
    const next = (state.index + 1) % activities[activity].length;
    if (activity === 'articles' && next === 0) useArticleVariant((activeVariant + 1) % ARTICLE_VARIANT_COUNT);
    if (scoped) {
      const url = new URL(location.href);
      const nextId = activities[activity][next].id;
      url.searchParams.set('round',nextId);
      history.replaceState(null,'',url);
      const nextKey = activity + ':' + nextId;
      // A completed destination starts afresh on replay; an unfinished draft
      // still keeps its own nouns, placements and original skip deadline.
      if (saved[nextKey]?.finished) delete saved[nextKey];
      activate(activity,nextId);
    } else {
      state = saved[stateKey] = blank(next);
      render();
    }
    save();get('title').focus();
  },{signal});
  openFromAddress();
}
