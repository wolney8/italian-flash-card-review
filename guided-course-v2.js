(function () {
  'use strict';
  const params = new URLSearchParams(location.search);
  if (params.get('audit') === '1') return; // Keep the established detailed audit unchanged.

  const practiceRoutes=window.ItalianPracticeRoutes;
  const defaultTitle=document.title;
  let previousPracticeHeader='';
  const THEME_KEY = 'italianCourseThemeV1';
  const PROGRESS_KEY = 'italianCourseSessionProgressV2';
  const PRACTICE_RETRY_KEY = 'italianPracticeCardRetry.v1';
  const RESUME_KEY = 'italianGuidedResumeV1';
  const REVIEW_MODE_KEY = 'italianFlashCardSiteModeV1';
  const LABEL_KEY = 'italianCourseLabelOrderV1';
  const FOCUS_KEY = 'italianFocusModeV1';
  const EDITORIAL_VERSION = '2026-11-04-editorial-v1';
  const TRANSLATIONS = {
    'Home':['Inizio','Home'], 'Lessons':['Lezioni','Lessons'],
    'Study sheets':['Schede di studio','Study sheets'], 'Give feedback':['Commenti','Comments'],
    'Course pathway':['Percorso del corso','Course pathway'],
    'Beginners · Semester 1':['Principianti · Semestre 1','Beginners · Semester 1'],
    'Choose a lesson':['Scegli una lezione','Choose a lesson'],
    'Choose a topic':['Scegli un argomento','Choose a topic'],
    'Flashcards':['Carte didattiche','Flashcards']
  };
  const LESSON_ITALIAN = {
    L1:'Presentazioni', L2:'Alfabeto, suoni e articoli',
    L3:'Origini, nazionalità e residenza', L4:'Avere, numeri, plurali e famiglia',
    L5:'Ripasso', L6:'Numeri, essere e domande'
  };
  const STUDY_ITALIAN = {
    'Conversation and context':'Conversazione e contesto',
    'Verbs and pronouns':'Verbi e pronomi',
    'Grammar and sentence building':'Grammatica e frasi',
    'Sounds and spelling':'Suoni e ortografia',
    'Mixed practice':'Esercizi misti',
    'Conversation foundations':'Conversazione di base',
    'Di, da, dove and pronouns':'Di, da, dove e pronomi',
    'Subject pronouns and present tense':'Pronomi personali e presente',
    'Known verbs and their forms':'Verbi conosciuti e coniugazioni',
    'Avere, numbers and family':'Avere, numeri e famiglia',
    'Word jobs and sentence building':'Funzioni delle parole e frasi',
    'Plurals and articles':'Plurali e articoli',
    'C/G sounds and spelling with towns':'Suoni C/G e spelling con le città',
    'Mixed review challenge':'Ripasso misto'
  };
  const LESSONS = [
    ['L1', 'Introductions', 'Greetings, names and polite introductions'],
    ['L2', 'Sounds and articles', 'Alphabet, pronunciation and articles'],
    ['L3', 'Origins and residence', 'Where you are from and where you live'],
    ['L4', 'Avere and plurals', 'To have, family, numbers and plural forms'],
    ['L5', 'Consolidation review', 'Mixed practice from previous lessons'],
    ['L6', 'Numbers, Essere and Questions', 'Number patterns, negatives, intonation and useful expressions']
  ];
  const TOPICS = [
    ['Conversation and context', [['conversation-foundations', 'Conversation foundations'], ['di-da-dove-pronouns', 'Di, da, dove and pronouns']]],
    ['Verbs and pronouns', [['subject-pronouns-present-tense', 'Subject pronouns and present tense'], ['known-verbs-and-forms', 'Known verbs and their forms'], ['avere-numbers-family', 'Avere, numbers and family']]],
    ['Grammar and sentence building', [['word-jobs-sentence-building', 'Word jobs and sentence building'], ['plural-articles', 'Plurals and articles']]],
    ['Sounds and spelling', [['c-g-sounds-and-spelling', 'C/G sounds and spelling with towns']]],
    ['Mixed practice', [['mixed-review-challenge', 'Mixed review challenge']]]
  ];
  if(window.ITALIAN_L6){
    TOPICS.push(...window.ITALIAN_L6.categories.map(c=>[c.title,c.slugs.map(slug=>{const s=window.ITALIAN_L6.sheets.find(x=>x.slug===slug);return [slug,s.title];})]));
  }
  if(window.ITALIAN_L7){
    const lesson=window.ITALIAN_L7.libraryLesson||{};
    LESSONS.push(['L7',lesson.title||'Regular -ARE verbs',lesson.description||'Regular verb endings, stress and everyday sentences']);
    LESSON_ITALIAN.L7=lesson.it||'Verbi regolari in -ARE';
    for(const topic of window.ITALIAN_L7.libraryTopics||[])STUDY_ITALIAN[topic.title]=topic.it;
    for(const sheet of window.ITALIAN_L7.sheets||[])if(sheet.titleIt)STUDY_ITALIAN[sheet.title]=sheet.titleIt;
  }
  if (window.ItalianLesson8) {
    const {lesson, topics} = window.ItalianLesson8;
    LESSONS.push([lesson.id, lesson.title, lesson.description]);
    LESSON_ITALIAN[lesson.id] = lesson.it;
    for (const topic of topics) STUDY_ITALIAN[topic.title] = topic.it;
  }
  if(window.ItalianLesson9){const lesson=window.ItalianLesson9.lesson;LESSONS.push([lesson.id,lesson.title,lesson.description]);LESSON_ITALIAN.L9=lesson.it;}
  if(window.ItalianLesson10){const lesson=window.ItalianLesson10.lesson;LESSONS.push([lesson.id,lesson.title,lesson.description]);LESSON_ITALIAN.L10=lesson.it;}
   const PRACTICE_COLLECTION = window.ItalianDailyVerbCards?.collection;
  const knownCollection = id => LESSONS.some(lesson => lesson[0] === id) || id === PRACTICE_COLLECTION?.id ||
    (/^L[1-9]\d*$/.test(id||'') && new URL(location.href).searchParams.has('cardKey'));
  const isReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let state = {page: 'home', lesson: null, deck: '', index: 0, finished: false};
  let ready = false;
  let dark = true;
  let menuOpen = false;
  let italianFirst = true;
  let commentContext = null;
  let root;

  function safeGet(key, fallback) { try { return localStorage.getItem(key) || fallback; } catch (_e) { return fallback; } }
  function safeSet(key, value) { try { localStorage.setItem(key, value); } catch (_e) {} }
  function sessionRead(key, fallback) { try { return JSON.parse(sessionStorage.getItem(key) || 'null') || fallback; } catch (_e) { return fallback; } }
  function sessionWrite(key, value) { try { sessionStorage.setItem(key, JSON.stringify(value)); } catch (_e) {} }
  function esc(value) { return String(value ?? '').replace(/\s*\u2014\s*/g,': ').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#039;'}[c])); }
  function labelPair(italian,english,extraClass='') {
    const first=italianFirst?italian:english,second=italianFirst?english:italian;
    return `<span class="editorial-label ${extraClass}"><span class="editorial-label-main" lang="${italianFirst?'it':'en'}">${esc(first)}</span><span class="editorial-label-sub" lang="${italianFirst?'en':'it'}">${esc(second)}</span></span>`;
  }
  function translated(label) {return TRANSLATIONS[label]||[label,label];}
  function uiLabel(label) {const [it,en]=translated(label);return it===en?esc(en):labelPair(it,en);}
  function lessonLabel(id) {return id === PRACTICE_COLLECTION?.id ? labelPair(PRACTICE_COLLECTION.it,PRACTICE_COLLECTION.title) : labelPair(LESSON_ITALIAN[id]||'Lezione '+id.slice(1),lessonInfo(id)[1]);}
  function topicLabel(label) {return STUDY_ITALIAN[label]?labelPair(STUDY_ITALIAN[label],label):esc(label);}
  function toggleLabelOrder(){italianFirst=!italianFirst;safeSet(LABEL_KEY,italianFirst?'it':'en');document.getElementById('editorialCommentModal')?.remove();renderKeepingCardFace();}
  function topicSequence(lesson){return [...new Set(cardList(lesson).map(c=>c.deck))];}
  function confidenceData(){
    return sessionRead(PROGRESS_KEY,{}).flashcards?.confidence||{};
  }
  function practiceRoundScope(next=state){
    return next.lesson+'::'+next.deck+'::'+(next.practiceRetry?'retry:'+next.retryRun:next.reviewOnly?'review':'all::'+next.roundSize);
  }
  function selectedPracticeRound(next=state, reset=false){
    return window.ItalianFlashcardRounds.selectRound(cardList(next.lesson,next.deck),{
      collection:next.lesson,deck:next.deck,size:next.roundSize,reset
    });
  }
  function practiceRound(selected, reset=false){
    const day=window.ItalianPracticeProgress.dayKey();
    if(!ready||state.lesson!==PRACTICE_COLLECTION?.id)return {day,results:{},seen:[],complete:false};
    const saved=sessionRead(PROGRESS_KEY,{});
    saved.flashcards=saved.flashcards||{viewed:{}};
    const rounds=saved.flashcards.practiceRounds=saved.flashcards.practiceRounds||{};
    const scope=practiceRoundScope();
    let round=rounds[scope];
    if(reset||!round||round.day!==day||!round.results||typeof round.results!=='object'||Array.isArray(round.results)||(round.complete&&!state.finished)){
      round={day,results:{},seen:[],complete:false};
      rounds[scope]=round;
      for(const key of Object.keys(rounds).slice(0,-24))delete rounds[key];
      sessionWrite(PROGRESS_KEY,saved);
    }
    if(!round.id){round.id=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);sessionWrite(PROGRESS_KEY,saved);}
    if(state.finished&&!round.complete){round.complete=true;sessionWrite(PROGRESS_KEY,saved);}
    const valid=new Set(selected.map(card=>card.key));
    return {...round,seen:Array.isArray(round.seen)?round.seen.filter(key=>valid.has(key)):[],results:Object.fromEntries(Object.entries(round.results).filter(([key,rating])=>valid.has(key)&&['again','unsure','known'].includes(rating)))};
  }
  function practiceRoundId(){
    if(!ready||state.page!=='card'||state.finished||state.lesson!==PRACTICE_COLLECTION?.id)return '';
    const selected=activeCardList();
    return selected.length?practiceRound(selected).id:'';
  }
  function resetPracticeRound(next=state){
    if(next.lesson!==PRACTICE_COLLECTION?.id)return;
    const saved=sessionRead(PROGRESS_KEY,{});
    if(saved.flashcards?.practiceRounds){delete saved.flashcards.practiceRounds[practiceRoundScope(next)];sessionWrite(PROGRESS_KEY,saved);}
  }
  function recordPracticeRound(card,rating){
    if(state.lesson!==PRACTICE_COLLECTION?.id)return;
    const round=practiceRound(activeCardList());
    if(rating)round.results[card.key]=rating;
    else if(!round.seen.includes(card.key))round.seen.push(card.key);
    const saved=sessionRead(PROGRESS_KEY,{});
    saved.flashcards=saved.flashcards||{viewed:{}};
    saved.flashcards.practiceRounds=saved.flashcards.practiceRounds||{};
    saved.flashcards.practiceRounds[practiceRoundScope()]=round;
    sessionWrite(PROGRESS_KEY,saved);
  }
  function reviewQueueKey(){return state.lesson+'::'+state.deck;}
  function dailyCardQueue(){
    // Shared controls can ask for the current card during the initial loading
    // render. Wait for the complete collection before freezing a retry queue.
    if(!ready)return [];
    const available=cardList(PRACTICE_COLLECTION.id);
    if(!available.length)return [];
    const progress=window.ItalianPracticeProgress;
    const today=progress.dayKey();
    let saved=sessionRead(PRACTICE_RETRY_KEY,{});
    if(saved.day!==today||!saved.queues||typeof saved.queues!=='object'||Array.isArray(saved.queues))saved={day:today,queues:{}};
    let queue=state.retryRun&&saved.queues[state.retryRun];
    const wrongIds=progress.summary('cards:verbs',available.map(card=>card.key)).wrongIds;
    // Recover an empty snapshot saved while the collection was still loading.
    if(!Array.isArray(queue)||(!queue.length&&wrongIds.length)){
      queue=wrongIds;
      state.index=0;state.finished=false;
      state.retryRun=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
      saved.queues[state.retryRun]=queue;
      for(const token of Object.keys(saved.queues).slice(0,-6))delete saved.queues[token];
      sessionWrite(PRACTICE_RETRY_KEY,saved);
      history.replaceState(null,'',urlFor(state));
    }
    return queue;
  }
  function activeCardList(lesson=state.lesson,deck=state.deck){
    const all=cardList(lesson,deck);
    if(state.practiceRetry&&lesson===PRACTICE_COLLECTION?.id){
      const keys=new Set(dailyCardQueue());
      return all.filter(card=>keys.has(card.key));
    }
    if(!state.reviewOnly)return lesson===PRACTICE_COLLECTION?.id
      ?window.ItalianFlashcardRounds.selectRound(all,{collection:lesson,deck,size:state.roundSize}).cards:all;
    const queue=sessionRead(PROGRESS_KEY,{}).flashcards?.reviewQueues?.[reviewQueueKey()]||[];
    const keys=new Set(queue);
    return all.filter(card=>keys.has(card.key));
  }
  function focusActive(){
    const pref=safeGet(FOCUS_KEY,'auto');
    return pref==='on'||(pref==='auto'&&matchMedia('(max-width:740px)').matches);
  }
  function toggleFocus(){
    safeSet(FOCUS_KEY,focusActive()?'off':'on');
    renderKeepingCardFace();
  }
  function recordConfidence(rating){
    if(state.page!=='card'||state.finished||!['again','unsure','known'].includes(rating))return;
    const current=root?.querySelector('.guided-card-host .review-card');
    if(!current?.classList.contains('show-answer'))return;
    const card=currentCard();if(!card)return;
    const progress=sessionRead(PROGRESS_KEY,{});
    progress.flashcards=progress.flashcards||{viewed:{}};
    progress.flashcards.confidence=progress.flashcards.confidence||{};
    progress.flashcards.confidence[card.key]=rating;
    sessionWrite(PROGRESS_KEY,progress);
    recordPracticeRound(card,rating);
    if(cardList(PRACTICE_COLLECTION?.id).some(row=>row.key===card.key)){
      window.ItalianPracticeProgress.record('cards:verbs',card.key,rating==='known'?'correct':'wrong',{rating,deck:card.deck});
    }
    window.dispatchEvent(new CustomEvent('italian-flashcard-assessed',{detail:{card,rating,at:Date.now()}}));
    if(!window.ItalianFlashFlow?.graded(card,rating))moveCard(1);
  }
  function startReviewAgain(){
    if(state.practiceRetry){navigate({...state,retryRun:'',index:0,finished:false});return;}
    const confidence=state.lesson===PRACTICE_COLLECTION?.id?practiceRound(activeCardList()).results:confidenceData();
    const keys=window.ItalianLearningSession.reviewKeys(cardList(state.lesson,state.deck),confidence);
    if(!keys.length)return;
    const progress=sessionRead(PROGRESS_KEY,{});
    progress.flashcards=progress.flashcards||{viewed:{}};
    progress.flashcards.reviewQueues=progress.flashcards.reviewQueues||{};
    progress.flashcards.reviewQueues[reviewQueueKey()]=keys;
    sessionWrite(PROGRESS_KEY,progress);
    resetPracticeRound({...state,reviewOnly:true});
    navigate({...state,reviewOnly:true,index:0,finished:false});
  }
  function nextDestination(){
    const sequence=topicSequence(state.lesson);
    const idx=sequence.indexOf(state.deck);
    if(idx>=0&&idx<sequence.length-1)return {page:'card',lesson:state.lesson,deck:sequence[idx+1],roundSize:state.roundSize,index:0,finished:false,type:'topic',name:sequence[idx+1]};
    const lessonIndex=LESSONS.findIndex(x=>x[0]===state.lesson);
    if(lessonIndex>=0&&lessonIndex<LESSONS.length-1)return {page:'card',lesson:LESSONS[lessonIndex+1][0],deck:'',index:0,finished:false,type:'lesson',name:LESSONS[lessonIndex+1][1]};
    return null;
  }
  function markTopicCompleted(){
    if(state.reviewOnly)return; // A targeted review is not a new full-topic completion.
    if(state.lesson===PRACTICE_COLLECTION?.id&&activeCardList().length<cardList(state.lesson,state.deck).length)return;
    const progress=sessionRead(PROGRESS_KEY,{});
    if(!progress.flashcards)progress.flashcards={viewed:{}};
    if(!progress.flashcards.completed)progress.flashcards.completed={};
    const key=state.lesson+'::'+(state.deck||'all');
    const viewed=progress.flashcards.viewed||{};
    const subset=cardList(state.lesson,state.deck);
    progress.flashcards.completed[key]={at:Date.now(),viewed:subset.filter(c=>viewed[c.key]).length,total:subset.length};
    sessionWrite(PROGRESS_KEY,progress);
  }
  function completeTopic(andNext=false){
    markTopicCompleted();
    const next=nextDestination();
    if(andNext&&next){navigate(next);return;}
    navigate({...state,finished:true});
  }
  function cardList(lesson, deck = '') {
    // Practice cards join records from several lesson files. Early readers must
    // wait for all sources, otherwise a valid reference looks like a missing card.
    if(lesson===PRACTICE_COLLECTION?.id&&!ready)return [];
    const all=Array.isArray(cards)?cards:[];
    const rows=lesson===PRACTICE_COLLECTION?.id ? window.ItalianDailyVerbCards.collectionCards(all) : all.filter(card=>card.lesson===lesson);
    return deck?rows.filter(card=>card.deck===deck):rows;
  }
  function lessonInfo(id) { return id === PRACTICE_COLLECTION?.id ? [id,PRACTICE_COLLECTION.title,PRACTICE_COLLECTION.description] : LESSONS.find(l => l[0] === id) || LESSONS[0]; }
  function totalViewed(lesson) { const viewed = sessionRead(PROGRESS_KEY, {}).flashcards?.viewed || {}; return cardList(lesson).filter(c => !!viewed[c.key]).length; }
  function resume() { return sessionRead(RESUME_KEY, {lesson: null, deck: '', index: 0}); }

  function stateFromUrl() {
    const url = new URL(location.href);
    const practiceRetry=url.searchParams.get('retry')==='wrong'&&url.searchParams.get('lesson')===PRACTICE_COLLECTION?.id;
    const reviewOnly=url.searchParams.get('review')==='again'||practiceRetry;
    const page = url.searchParams.get('page');
    if (practiceRoutes?.has(page)) return {page,lesson:null,deck:'',index:0,finished:false};
    const legacy = url.hash.match(/^#lesson-(L\d+)$/i)?.[1]?.toUpperCase();
    const lesson = url.searchParams.get('lesson') || legacy;
    if (lesson && knownCollection(lesson)) return {page:'card',lesson,deck:practiceRetry?'':url.searchParams.get('topic') || '',index:Math.max(0,Number(url.searchParams.get('card') || 0)),finished:url.searchParams.get('done')==='1',reviewOnly,practiceRetry,retryRun:practiceRetry?url.searchParams.get('retryRun')||'':'',roundSize:window.ItalianFlashcardRounds.normaliseSize(url.searchParams.get('roundSize'),window.ItalianFlashcardRounds.preferredSize())};
    if (page === 'lessons' || page === 'topics' || page === 'feedback' || page === 'course') return {page,lesson:null,deck:'',index:0,finished:false};
    if (url.searchParams.get('view') === 'study') return {page:'topics',lesson:null,deck:'',index:0,finished:false};
    if (url.searchParams.get('view') === 'flashcards') return {page:'lessons',lesson:null,deck:'',index:0,finished:false};
    return {page:'home',lesson:null,deck:'',index:0,finished:false};
  }
  function urlFor(next) {
    const u = new URL(location.href);
    for (const key of ['view','page','lesson','topic','card','done','review','activity','round','sheetReturn','tab','reference','verb','family','group','focus','retry','retryRun','roundSize','cardKey','q','lemma','kind','mode','tag','bank','targetMode','targetQ','targetLemma','targetTag','targetLesson','targetTopic']) u.searchParams.delete(key);
    u.hash = '';
    if (next.page !== 'home') u.searchParams.set('page',next.page);
    if (next.page === 'card' && next.lesson) {
      u.searchParams.set('lesson',next.lesson);
      if (next.deck) u.searchParams.set('topic',next.deck);
      if (next.index) u.searchParams.set('card',String(next.index));
      if (next.finished) u.searchParams.set('done','1');
      if(next.lesson===PRACTICE_COLLECTION?.id&&!next.practiceRetry&&!next.reviewOnly)u.searchParams.set('roundSize',String(window.ItalianFlashcardRounds.normaliseSize(next.roundSize,window.ItalianFlashcardRounds.preferredSize())));
      if(next.practiceRetry){u.searchParams.set('retry','wrong');if(next.retryRun)u.searchParams.set('retryRun',next.retryRun);}
      else if (next.reviewOnly) u.searchParams.set('review','again');
    }
    return u.pathname + u.search;
  }
  function navigate(next, push = true, preserveCardPosition = false) {
    if(next.page==='topics'){location.href='study/study-sheets.html?mode=learn';return;}
    const previousCardKey=root?.querySelector('.guided-card-host .review-card')?.dataset.key;
    const previousTop=preserveCardPosition
      ? root?.querySelector('.guided-card-host')?.getBoundingClientRect().top
      : null;
    state = {page:next.page || 'home',lesson:next.lesson || null,deck:next.deck || '',
      index:next.index || 0,finished:!!next.finished,reviewOnly:!!next.reviewOnly,practiceRetry:!!next.practiceRetry,retryRun:next.retryRun||'',roundSize:window.ItalianFlashcardRounds.normaliseSize(next.roundSize,window.ItalianFlashcardRounds.preferredSize())};
    if(state.page==='card'&&state.lesson===PRACTICE_COLLECTION?.id&&(!state.reviewOnly||state.finished))sessionWrite(RESUME_KEY,{...state});
    if (push) history.pushState(null,'',urlFor(state));
    menuOpen = false;
    render();
    const nextCard=root?.querySelector('.guided-card-host .review-card');
    // Animate card changes, including a repeated card, without moving the
    // surrounding navigation or the anchor used to preserve scroll position.
    if(nextCard&&!isReducedMotion()&&(preserveCardPosition||nextCard.dataset.key!==previousCardKey)){
      nextCard.classList.add('flashcard-entering');
    }
    if(preserveCardPosition&&state.page==='card'&&!state.finished&&typeof previousTop==='number'){
      window.ItalianLearningSession.restoreAnchor(root.querySelector('.guided-card-host'),previousTop);
      requestAnimationFrame(()=>{
        root.querySelector('.guided-card-heading .guided-title')?.focus({preventScroll:true});
      });
    } else {
      window.scrollTo({top:0,behavior:isReducedMotion()?'auto':'instant'});
      root.querySelector('.guided-title')?.focus({preventScroll:true});
    }
  }
  function themeApply() {
    dark = safeGet(THEME_KEY,'light') !== 'light';
    document.body.classList.toggle('nightMode',dark);
    document.body.classList.toggle('night_mode',dark);
    document.documentElement.style.colorScheme = dark?'dark':'light';
    document.documentElement.dataset.italianTheme=dark?'dark':'light';
    document.documentElement.style.backgroundColor=getComputedStyle(document.body).getPropertyValue('--bg').trim();
  }
  function themeToggle() { safeSet(THEME_KEY,dark?'light':'dark'); themeApply(); renderKeepingCardFace(); }
  function ensure() {
    if (root) return;
    document.body.classList.add('guided-enabled');
    themeApply();
    italianFirst=safeGet(LABEL_KEY,'it')!=='en';
    root = document.createElement('div');
    root.id = 'guidedExperience';
    root.className = 'guided-experience';
    document.querySelector('.site-shell')?.prepend(root);
  }
  function header(){
    return window.ItalianCourseChrome.header({
      context:'guided',current:state.page,lesson:state.lesson,dark,italianFirst,menuOpen
    });
  }
  function crumbs(segments){
    return window.ItalianCourseChrome.breadcrumb({
      homeHref:'?page=home',homeRoute:true,
      segments:segments.map(s=>({
        label:s.label,
        href:s.href||(s.to?'?page='+encodeURIComponent(s.to):undefined),
        route:s.href?undefined:s.to||undefined
      }))
    });
  }
  const starterLesson='study/study-sheets.html?mode=learn&amp;browse=lesson&amp;lesson=L1&amp;topic=greetings&amp;sheet=class1-greetings&amp;set=class1-greetings&amp;stage=learn';
  function availability(){
    const range=LESSONS[0][0].slice(1)+'–'+LESSONS.at(-1)[0].slice(1);
    return labelPair('Semestre 1 · Lezioni '+range,'Semester 1 · Lessons '+range);
  }
  function home() {
    const last=resume();
    const validResume=ready&&knownCollection(last.lesson);
    return `<main id="guidedMain" class="guided-main">
      <h1 tabindex="-1" class="guided-title editorial-hero-title">${labelPair('Italiano Per Principianti','Italian For Beginners')}</h1>
      <div class="guided-home-overview"><p id="homeCourseAvailability" class="guided-muted">${availability()}</p>${window.ItalianCourseChrome.feedbackButton()}</div>
      <div class="df-home guided-home-start">
        <p>${labelPair('Lezione 1 · Saluti','Lesson 1 · Greetings')}</p>
        <a href="${starterLesson}" class="guided-primary">${labelPair('Inizia qui','Start Here')}</a>
      </div>
      <p class="guided-home-return">${labelPair('Conosci già un po’ d’italiano? Scegli qui sotto o usa la ricerca.','Know a little? Pick below or use Search.')}</p>
      <section class="df-home" aria-labelledby="homeFocusTitle"><div><h2 id="homeFocusTitle">Daily Focus</h2><p>Timed drills from your lessons.</p></div><a href="?page=today" class="guided-primary">Open Daily Focus</a></section>
      <div class="guided-choices">
        <a href="?page=lessons" data-guide-to="lessons" class="guided-choice"><span class="guided-choice-icon" aria-hidden="true">▣</span><strong>${labelPair('Lezioni','Lesson flashcards')}</strong><b>${labelPair('Scegli una lezione','Choose a lesson')}</b></a>
        <a href="study/study-sheets.html?mode=learn" data-guide-to="topics" class="guided-choice"><span class="guided-choice-icon" aria-hidden="true">▤</span><strong>${labelPair('Schede di studio','Study sheets')}</strong><b>${labelPair('Scegli un argomento','Choose a topic')}</b></a>
      </div>
      ${validResume?`<section class="guided-resume"><div><strong>${labelPair('Continua','Continue')}</strong><span>${last.lesson === PRACTICE_COLLECTION?.id ? 'Daily Practice' : 'Lesson '+last.lesson.slice(1)} · ${esc(lessonInfo(last.lesson)[1])} · ${totalViewed(last.lesson)} answers viewed</span></div><a href="${esc(urlFor({page:'card',...last}))}" data-guide-resume class="guided-primary">${labelPair('Riprendi','Resume')} →</a></section>`:''}
      <div class="editorial-context-link"><a href="?page=course" data-guide-to="course">${labelPair('Percorso del corso','Course pathway')} →</a></div>
    </main>`;
  }
  function lessons() {
    const content=ready?LESSONS.map(([id,title,description])=>{
      const total=cardList(id).length, viewed=totalViewed(id),pct=total?100*viewed/total:0;
      return `<div><a class="guided-lesson" href="${esc(urlFor({page:'card',lesson:id}))}" data-guide-lesson="${id}"><span class="guided-lesson-number">${id.slice(1)}</span><span class="guided-lesson-copy"><strong>${lessonLabel(id)}</strong><small>${total} cards · ${viewed} answers viewed</small><span class="guided-track"><span style="width:${pct}%"></span></span></span><span class="guided-chevron" aria-hidden="true">›</span></a><a class="search-browser-link" href="/?page=search&amp;lesson=${encodeURIComponent(id.slice(1))}">${labelPair('Esplora la lezione','Explore Lesson '+id.slice(1))}</a></div>`;
    }).join(''):'<p class="guided-muted" role="status">Loading lessons…</p>';
    const practice = ready && PRACTICE_COLLECTION ? '<section class="guided-topic-group"><h2>Daily Practice</h2><a class="guided-topic" href="'+esc(urlFor({page:'card',lesson:PRACTICE_COLLECTION.id}))+'" data-guide-lesson="'+PRACTICE_COLLECTION.id+'"><strong>'+lessonLabel(PRACTICE_COLLECTION.id)+'</strong><span>'+cardList(PRACTICE_COLLECTION.id).length+' cards across the course</span></a></section>' : '';
    return `<main class="guided-main" id="guidedMain">${crumbs([{label:'Beginners · Semester 1',to:'course'},{label:'Lessons'}])}<h1 class="guided-title" tabindex="-1">${uiLabel('Choose a lesson')}</h1><div class="guided-lessons">${content}</div>${practice}</main>`;
  }
  function topics() {
    return `<main class="guided-main" id="guidedMain">${crumbs([{label:'Study sheets'}])}<h1 class="guided-title" tabindex="-1">${uiLabel('Choose a topic')}</h1>${TOPICS.map(([name,entries])=>`<section class="guided-topic-group"><h2>${topicLabel(name)}</h2><div class="guided-topic-grid">${entries.map(([slug,title])=>`<a class="guided-topic" href="study/study-sheets.html?mode=learn&sheet=${encodeURIComponent(slug)}"><strong>${topicLabel(title)}</strong><span>${labelPair('Apri la scheda','Open guide')} →</span></a>`).join('')}</div></section>`).join('')}</main>`;
  }
  function course() {
    return `<main class="guided-main" id="guidedMain">
      ${crumbs([{label:'Course pathway'}])}
      <h1 class="guided-title" tabindex="-1">${labelPair('Percorso del corso','Course pathway')}</h1>
      <div class="guided-course-path">
        <section class="guided-course-stage" aria-labelledby="coursePathBeginners">
          <h2 id="coursePathBeginners">${labelPair('Principianti','Beginners')}</h2>
          <p class="guided-muted" id="coursePathAvailability">${availability()}</p>
          <div class="guided-actions">
            <a class="guided-primary" href="${starterLesson}">${labelPair('Inizia qui','Start Here')}</a>
            <a class="guided-secondary" href="?page=lessons" data-guide-to="lessons">${labelPair('Sfoglia le lezioni','Browse Lessons')}</a>
          </div>
        </section>
        <section class="guided-course-stage" aria-labelledby="coursePathLater">
          <h2 id="coursePathLater">${labelPair('Non ancora disponibili sul sito','Not on this site yet')}</h2>
          <div class="guided-semesters">
            <span class="guided-semester">${labelPair('Principianti · Semestri 2–3','Beginners · Semesters 2–3')}</span>
            <span class="guided-semester">${labelPair('Intermedio','Intermediate')}</span>
            <span class="guided-semester">${labelPair('Avanzato','Advanced')}</span>
          </div>
        </section>
      </div>
    </main>`;
  }
  function feedback() {
    return `<main class="guided-main" id="guidedMain">${crumbs([{label:'Give feedback'}])}<h1 class="guided-title" tabindex="-1">Suggest a correction</h1><p class="guided-lede">Report a correction for a card, study sheet or the site.</p><section class="guided-info"><strong>Include:</strong><p>The lesson or card, the issue and your suggested correction.</p></section><div class="guided-actions"><button type="button" class="guided-primary" data-guide-general-feedback>Leave general feedback</button><a class="guided-secondary" href="?page=lessons" data-guide-to="lessons">Find a flashcard</a><a class="guided-secondary" href="study/study-sheets.html?mode=review">Browse study sheets to review</a></div></main>`;
  }
  function flashcardFrame(content, segments, isPractice){
    const navigation=isPractice
      ? '<aside id="flashcard-navigation" class="today-navigation-pane" aria-label="Today Navigation"></aside>'
      : '<aside class="today-navigation-pane"><nav class="today-navigation" aria-label="Flashcard Navigation">'+
        '<a href="?page=lessons" data-guide-to="lessons"><span><strong>'+labelPair('Lezioni','Lessons')+'</strong></span></a>'+
        '<a href="study/study-sheets.html?mode=learn"><span><strong>'+labelPair('Schede Di Studio','Study Sheets')+'</strong></span></a></nav></aside>';
    return '<main class="guided-main course-practice today-page flashcard-workspace" id="guidedMain">'+crumbs(segments)+
      '<div class="today-layout"><div class="flashcard-sidebar">'+navigation+
      '<div id="flashcard-controls-mount"></div></div><section class="guided-card-layout" id="todayPanel">'+
      content+'</section></div></main>';
  }
  function practiceCardRoundProgress(selected=activeCardList()){
    const round=practiceRound(selected);
    const ratings=Object.values(round.results);
    const correct=ratings.filter(rating=>rating==='known').length;
    const wrong=ratings.length-correct;
    return '<section id="practice-card-round-progress" class="practice-round-progress practice-flashcard-round" aria-label="This flashcard round">'+
      window.ItalianPracticeProgressView.render({total:selected.length,correct,wrong},{unit:'cards',label:'This round',scope:'round',selfAssessed:true})+'</section>';
  }
  function practiceCardMeaning(card){
    if(!card.meaning)return '';
    const prompt=String(card.prompt||'').replace(/<[^>]+>/g,' ');
    const production=card.answerLang==='it'||(/say[\s\S]*in italian|use[\s\S]*to say|introduce yourself in italian/i.test(prompt)&&card.answerLang!=='en');
    const content='<div class="learning-gloss" lang="en-GB" data-ui-no-translate>'+card.meaning+'</div>';
    return production?'<aside class="practice-word-meaning"><strong>English meaning</strong>'+content+'</aside>':
      '<details class="practice-word-meaning"><summary>English meaning</summary>'+content+'</details>';
  }
  function refreshCardProgress(){
    const roundPanel=root?.querySelector('#practice-card-round-progress');
    if(roundPanel&&state.page==='card'&&state.lesson===PRACTICE_COLLECTION?.id)roundPanel.outerHTML=practiceCardRoundProgress();
  }
  function cardPage() {
    const lesson=state.lesson;
    const isPractice=lesson===PRACTICE_COLLECTION?.id;
    const collectionCrumbs=isPractice ? [
      {label:'Today',href:'/?page=today'},
      {label:'Practice Topics',href:'/?page=today&tab=practice'},
      {label:'Verb Flashcards'}
    ] : [{label:'Lessons',to:'lessons'},{label:'Lesson '+lesson.slice(1)}];
    if(!ready)return flashcardFrame('<p role="status">Loading flashcards…</p>',collectionCrumbs,isPractice);
    const [id]=lessonInfo(lesson);
    const all=cardList(lesson),decks=topicSequence(lesson);
    const findKey=new URLSearchParams(location.search).get('cardKey');
    if(findKey){
      const match=all.find(card=>card.key===findKey);
      if(!match)return flashcardFrame('<p>'+uiLabel('This flashcard is not available.')+'</p><a href="/?page=search">Search the course</a>',collectionCrumbs,isPractice);
      state.deck=match.deck;
      state.index=cardList(lesson,match.deck).findIndex(card=>card.key===match.key);
      history.replaceState(history.state,'',urlFor(state));
    }
    if(state.deck&&!decks.includes(state.deck)){
      const keys=window.ITALIAN_L6?.legacyTopics?.[state.deck];
      const previous=keys&&all.find(c=>c.key===keys[state.index]);
      if(previous){state.deck=previous.deck;state.index=cardList(lesson,previous.deck).findIndex(c=>c.key===previous.key);history.replaceState(null,'',urlFor(state));}
      else state.deck='';
    }
    if(!state.deck&&decks.length&&!state.practiceRetry){
      const previous=all[Math.min(state.index,Math.max(0,all.length-1))];
      state.deck=previous?.deck||decks[0];
      const idx=cardList(lesson,state.deck).findIndex(c=>c.key===previous?.key);
      state.index=Math.max(0,idx);
      if(!state.finished)history.replaceState(null,'',urlFor(state));
    }
    // Starting a completed selection creates a fresh short round. Reloads and
    // unfinished sessions retain their exact selected cards and ratings.
    if(isPractice&&!state.reviewOnly&&!state.finished&&state.index===0){
      const previous=sessionRead(PROGRESS_KEY,{}).flashcards?.practiceRounds?.[practiceRoundScope()];
      if(previous?.complete){selectedPracticeRound(state,true);resetPracticeRound();}
    }
    const selected=activeCardList(lesson,state.deck);
    const total=selected.length;
    if(state.index>=total)state.index=Math.max(0,total-1);
    const current=selected[state.index];
    if(!current)return flashcardFrame(
      '<section class="guided-info"><h1 class="guided-title">'+labelPair('Nessuna Carta Da Ripassare','No Cards To Review')+'</h1>'+
      '<button class="guided-secondary" data-guide-all-cards>'+labelPair('Torna Alle Carte','Return To Cards')+'</button></section>',
      collectionCrumbs,isPractice);
    const next=nextDestination();
    const viewed=sessionRead(PROGRESS_KEY,{}).flashcards?.viewed||{};
    const round=isPractice?practiceRound(selected):null;
    const confidence=round?round.results:confidenceData();
    const shown=round?round.seen.length:selected.filter(c=>!!viewed[c.key]).length;
    const confidenceSummary=window.ItalianLearningSession.confidenceSummary(selected,confidence);
    const {known,again,unsure=0,rated}=confidenceSummary;
    if(state.finished){
      return flashcardFrame('<section class="guided-complete editorial-complete">'+
        (isPractice?practiceCardRoundProgress(selected):'')+
        '<h1 class="guided-title" tabindex="-1">'+
        labelPair(state.reviewOnly?'Ripasso Completato':isPractice?'Turno Completato':'Argomento Completato',
          state.reviewOnly?'Review Complete':isPractice?'Round Complete':'Topic Complete')+'</h1>'+
        '<p>'+labelPair(shown+' risposte mostrate su '+total+' · '+rated+' valutate.',shown+' / '+total+' answers revealed · '+rated+' rated.')+'</p>'+
        '<div class="guided-result-stats">'+
        '<span><strong>'+known+'</strong>'+labelPair('Lo So','Got It')+'</span>'+
        '<span><strong>'+again+'</strong>'+labelPair('Ancora','Again')+'</span><span><strong>'+unsure+'</strong>'+labelPair('Non Sono Sicuro','Not Sure')+'</span>'+
        '<span><strong>'+(total-rated)+'</strong>'+labelPair('Non Valutate','Unrated')+'</span></div>'+
        '<div class="guided-actions">'+
        (again+unsure?'<button class="guided-primary" data-guide-review-again>'+labelPair('Ripassa Le Carte Segnate ('+(again+unsure)+')','Review Marked Cards ('+(again+unsure)+')')+'</button>':'')+
        (isPractice?'<button class="guided-primary" data-guide-new-round>'+labelPair('Nuovo Turno','New Round')+'</button>':'')+
        (next?'<button class="guided-secondary" data-guide-next-topic>'+labelPair(next.type==='topic'?'Prossimo Argomento':'Prossima Lezione',next.type==='topic'?'Next Topic':'Next Lesson')+'</button>':'')+
        (!isPractice?'<button class="guided-secondary" data-guide-restart>'+labelPair('Ripeti','Repeat Topic')+'</button>':'')+
        (isPractice?'<a class="guided-secondary" href="/?page=today&tab=practice">'+labelPair('Argomenti Di Esercitazione','Practice Topics')+'</a>':
          '<button class="guided-secondary" data-guide-to="lessons">'+labelPair('Tutte Le Lezioni','All Lessons')+'</button>')+
        '</div></section>',collectionCrumbs,isPractice);
    }
    const cardMarkup=typeof renderCard==='function'
      ?renderCard(current,state.index+1,total):'<p>Loading card template…</p>';
    const progress=isPractice?practiceCardRoundProgress(selected):window.ItalianLearningSession.progressMarkup({
      label:'This round',completed:state.reviewOnly?state.index+1:shown,total,prefix:'guided-review-progress'
    });
    const last=state.index===total-1;
    const roundOptions=isPractice&&!state.reviewOnly?
      '<div class="flashcard-size-field"><label for="guidedRoundSize">'+labelPair('Carte Per Turno','Cards Per Round')+'</label>'+
      '<select id="guidedRoundSize" data-ui-managed-locale>'+window.ItalianFlashcardRounds.sizes.map(size=>
        '<option value="'+size+'" '+(state.roundSize===size?'selected':'')+'>'+(size==='all'?(window.ItalianUI?.language==='it'?'Tutte':'All'):size)+'</option>').join('')+'</select></div>':'';
    return flashcardFrame(
      '<div class="guided-card-heading"><div><p class="guided-eyebrow">'+
      (isPractice?labelPair('Carte Sui Verbi','Verb Flashcards'):labelPair('Lezione '+id.slice(1),'Lesson '+id.slice(1)))+'</p>'+
      '<h1 class="guided-title" tabindex="-1">'+esc(current.deck.replace(/^\d{2}\s+/,''))+'</h1></div>'+
      '<span class="guided-card-count">'+labelPair('Carta '+(state.index+1)+' di '+total,'Card '+(state.index+1)+' of '+total)+'</span></div>'+
      '<div id="flashcard-topic-tags" data-card-key="'+esc(current.key)+'"></div>'+
      '<div class="guided-card-options"><div class="flashcard-topic-field">'+
      '<label for="guidedSubdeckSelect">'+labelPair('Argomento','Topic')+'</label>'+
      '<select id="guidedSubdeckSelect" aria-label="Choose a topic">'+(state.practiceRetry?'<option value="" selected>Today’s retry cards · all topics</option>':'')+decks.map(d=>
        '<option value="'+esc(d)+'" '+(state.deck===d?'selected':'')+'>'+esc(d.replace(/^\d{2}\s+/,''))+'</option>').join('')+
      '</select></div>'+roundOptions+'</div>'+progress+
      '<section class="guided-card-host" aria-label="Current flashcard">'+(isPractice?practiceCardMeaning(current):'')+
      '<div class="subdeck-accordion is-open"><div class="card-list">'+cardMarkup+'</div></div></section>'+
      '<div class="guided-flashcard-actions">'+
      '<button class="guided-primary guided-reveal" data-guide-flip>'+labelPair('Mostra La Risposta','Reveal Answer')+'</button>'+
      '<div class="guided-confidence" hidden aria-label="Recall confidence">'+
      '<div class="guided-confidence-actions learning-session-controls">'+
      '<button type="button" class="guided-secondary" data-guide-rate="again">Again</button>'+
      '<button type="button" class="guided-secondary" data-guide-rate="unsure">Not sure</button>'+
      '<button type="button" class="guided-primary" data-guide-rate="known">Got it</button></div>'+worksheetLink(current)+'</div>'+
      '<div class="guided-review-navigation learning-session-controls">'+
      '<button class="guided-secondary" data-guide-prev '+(state.index===0?'disabled':'')+'>Previous</button>'+
      '<button class="guided-secondary" data-guide-next>'+(last?'Finish Round':'Next')+'</button></div>'+
      '<button class="guided-feedback guided-card-comment" data-guide-card-feedback>'+labelPair('Commenta Questa Carta','Comment On This Card')+'</button>'+
      '</div>',collectionCrumbs,isPractice);
  }
  function worksheetLink(card){
    const answer=String(card.primaryAnswer||card.answer||'').replace(/<[^>]+>/g,'').trim().toLowerCase();
    const verb=card.verb||window.ItalianDailyVerbs?.verbs.find(v=>v.name===answer||(v.tenses?.presente?.forms||v.forms||[]).includes(answer))?.name;
    if(!verb&&!/^l10-verb-|^l9-sentence-/.test(card.key))return '';
    const name=verb||card.key.match(/^l9-sentence-([a-z]+)-/)?.[1]||card.prompt.match(/(partire|sentire|aprire|dormire|leggere|lavorare|prendere) ·/)?.[1];
    if(!name)return '';
    return '<a class="guided-secondary" href="/?page=verb-practice&amp;verb='+encodeURIComponent(name)+'">'+labelPair('Esercitati con '+name,'Practise '+name)+'</a>';
  }
  function currentCard() { return activeCardList()[state.index] || null; }
  function markViewed() {
    const card=currentCard(); if(!card)return;
    const progress=sessionRead(PROGRESS_KEY,{flashcards:{viewed:{}}});
    if(!progress.flashcards)progress.flashcards={viewed:{}};
    if(!progress.flashcards.viewed)progress.flashcards.viewed={};
    progress.flashcards.viewed[card.key]=Date.now();
    progress.flashcards.lastLesson=state.lesson;
    sessionWrite(PROGRESS_KEY,progress);
    recordPracticeRound(card);
    if(!state.reviewOnly)sessionWrite(RESUME_KEY,{...state});
  }
  function flip() {
    const current=root.querySelector('.guided-card-host .review-card');
    if(!current)return;
    const willAnswer=!current.classList.contains('show-answer');
    if(typeof setCardSide==='function')setCardSide(current,willAnswer);
    else current.classList.toggle('show-answer',willAnswer);
    if(willAnswer)markViewed();
    const b=root.querySelector('[data-guide-flip]');
    if(b)b.innerHTML=willAnswer?labelPair('Mostra la domanda','Show question'):labelPair('Mostra la risposta','Reveal answer');
    const confidence=root.querySelector('.guided-confidence');
    if(confidence)confidence.hidden=!willAnswer;
  }
  function syncCardHeight() { const current=root.querySelector('.guided-card-host .review-card'); if(current && typeof setFlipHeight==='function') requestAnimationFrame(()=>setFlipHeight(current,false,true)); }
  function moveCard(delta) {
    const total=activeCardList().length;
    if(delta>0 && state.index>=total-1){completeTopic(false);return;}
    state.index=Math.max(0,Math.min(total-1,state.index+delta));
    if(!state.reviewOnly)sessionWrite(RESUME_KEY,{lesson:state.lesson,deck:state.deck,index:state.index,roundSize:state.roundSize});
    navigate(state,true,true);
  }
  function feedbackLocation(preferredCard=null) {
    const parts=['Italian for Beginners'];
    let scope='general', itemId='page:'+state.page, lesson='', deck='', cardKey='';
    if(state.page==='card'){
      const c=preferredCard||currentCard();
      lesson=state.lesson||'';deck=state.deck||'';
      parts.push('Lesson '+lesson.slice(1),deck);
      if(c&&!state.finished){scope='card';cardKey=c.key;itemId='card:'+c.key;parts.push('Card '+(state.index+1)+' of '+cardList(lesson,deck).length);}
      else{scope='deck';itemId='deck:'+lesson+':'+(typeof slugify==='function'?slugify(deck):deck);parts.push('Topic completion');}
    } else if(practiceRoutes?.has(state.page)){
      parts.push(practiceRoutes.title(state.page));
      const activeTitle=[...(root?.querySelectorAll('#topic-title,#practice-reference-title')||[])]
        .find(element=>element.getClientRects().length&&element.textContent.trim());
      if(activeTitle)parts.push(activeTitle.textContent.trim());
      else if(state.page==='today'){
        const route=new URLSearchParams(location.search);
        if(route.get('reference'))parts.push('Reference Sheets');
        else if(route.get('tab')==='practice')parts.push('Practice Topics');
        else parts.push('Focus');
      }
    }
    else if(state.page==='lessons'){parts.push('Lesson library');}
    else if(state.page==='topics'){parts.push('Study sheet library');}
    else if(state.page==='course'){parts.push('Course pathway');}
    else if(state.page==='feedback'){parts.push('Feedback page');}
    else{parts.push('Homepage');}
    return {scope,itemId,lesson,deck,cardKey,summary:parts.join(' › ')};
  }
  function ensureFeedbackModal() {
    let modal=document.getElementById('editorialCommentModal');
    if(modal)return modal;
    modal=document.createElement('div');modal.id='editorialCommentModal';modal.className='editorial-comment-modal';modal.hidden=true;
    modal.innerHTML=`<div class="editorial-comment-backdrop" data-editorial-comment-close></div><section class="editorial-comment-dialog" role="dialog" aria-modal="true" aria-labelledby="editorialCommentTitle"><p class="guided-eyebrow">${labelPair('Commenti','Comments')}</p><h2 id="editorialCommentTitle">${labelPair('Invia un commento','Send feedback')}</h2><p class="editorial-comment-location" id="editorialCommentLocation"></p><form id="editorialCommentForm"><label for="editorialCommentReviewer">${labelPair('Nome o iniziali','Name or initials')}</label><input id="editorialCommentReviewer" name="reviewer" maxlength="80" autocomplete="name" required><label for="editorialCommentText">${labelPair('Commento','Comment')}</label><textarea id="editorialCommentText" name="comment" maxlength="4000" required></textarea><div class="editorial-comment-actions"><button type="button" class="guided-secondary" data-editorial-comment-close>${labelPair('Annulla','Cancel')}</button><button type="submit" class="guided-primary">${labelPair('Invia','Send')}</button></div><p class="editorial-comment-status" aria-live="polite"></p></form></section>`;
    document.body.appendChild(modal);
    return modal;
  }
  function openFeedback(card=null) {
    commentContext=feedbackLocation(card);
    const modal=ensureFeedbackModal();
    modal.querySelector('#editorialCommentLocation').textContent=commentContext.summary;
    modal.querySelector('.editorial-comment-status').textContent='';
    const savedReviewer=document.getElementById('reviewer')?.value?.trim();
    if(savedReviewer&&!modal.querySelector('#editorialCommentReviewer').value)modal.querySelector('#editorialCommentReviewer').value=savedReviewer;
    modal.hidden=false;
    setTimeout(()=>modal.querySelector('#editorialCommentReviewer')?.focus(),0);
  }
  function closeFeedback(){const modal=document.getElementById('editorialCommentModal');if(modal)modal.hidden=true;}
  function submitFeedback(event){
    event.preventDefault();
    const form=document.getElementById('editorialCommentForm');
    const name=form?.querySelector('#editorialCommentReviewer')?.value.trim()||'';
    const message=form?.querySelector('#editorialCommentText')?.value.trim()||'';
    if(!name||!message||!commentContext)return;
    const existing=document.getElementById('reviewForm');
    const endpoint=existing?.action;
    const target=existing?.target||'googleReviewSink';
    const status=form.querySelector('.editorial-comment-status');
    if(!endpoint){status.textContent='Comment submission is unavailable.';return;}
    const payload={scope:commentContext.scope,item_id:commentContext.itemId,lesson:commentContext.lesson,deck:commentContext.deck,card_key:commentContext.cardKey,card_summary:commentContext.summary,site_version:EDITORIAL_VERSION,reviewer:name,comment:message};
    const post=document.createElement('form');post.method='POST';post.action=endpoint;post.target=target;post.hidden=true;
    Object.entries(payload).forEach(([key,value])=>{const field=document.createElement('input');field.type='hidden';field.name=key;field.value=String(value??'');post.appendChild(field);});
    document.body.appendChild(post);HTMLFormElement.prototype.submit.call(post);setTimeout(()=>post.remove(),2000);
    status.textContent='Submitted for processing. Please check the review spreadsheet to confirm receipt.';
    form.querySelector('#editorialCommentText').value='';
  }
  function renderKeepingCardFace(){
    const wasAnswer=state.page==='card'&&!!root?.querySelector('.guided-card-host .review-card.show-answer');
    render();
    if(wasAnswer){
      const card=root?.querySelector('.guided-card-host .review-card');
      if(card){card.classList.add('show-answer');if(typeof updateCardSideControls==='function')updateCardSideControls(card,true);if(typeof setFlipHeight==='function')requestAnimationFrame(()=>setFlipHeight(card,true,true));}
      const button=root?.querySelector('[data-guide-flip]');
      if(button)button.innerHTML=labelPair('Mostra la domanda','Show question');
      const confidence=root?.querySelector('.guided-confidence');
      if(confidence)confidence.hidden=false;
    }
  }
  function renderPractice() {
    const page=state.page;
    const chrome=header();
    const existing=root.querySelector('[data-practice-host]');
    if (existing?.dataset.practiceHost===page) {
      if (chrome!==previousPracticeHeader) {
        const currentHeader=root.querySelector('.course-site-header');
        const active=document.activeElement;
        const focusClass=currentHeader.contains(active) && active.classList[0];
        currentHeader.outerHTML=chrome;
        if (focusClass) root.querySelector('.course-site-header .'+CSS.escape(focusClass))?.focus({preventScroll:true});
        previousPracticeHeader=chrome;
      }
      return;
    }
    const title=practiceRoutes.title(page);
    const segments=['today','daily-practice','daily-focus','search'].includes(page)?[]:[{label:'Daily Practice',to:'daily-practice'}];
    segments.push({label:title});
    previousPracticeHeader=chrome;
    document.title=title+' | Italian for Beginners';
    root.innerHTML=chrome+'<div data-practice-host="'+page+'" aria-live="off"><p role="status">Loading exercise…</p></div>'+window.ItalianCourseChrome.footer();
    practiceRoutes.mount(root.querySelector('[data-practice-host]'),page,crumbs(segments));
  }
  let previousGuidedHeader="";
  function render() {
    if(state.page==='topics'){location.replace('study/study-sheets.html?mode=learn');return;}
    ensure();
    document.body.classList.toggle('guided-focus-active',state.page==='card'&&focusActive());
    if (practiceRoutes?.has(state.page)) {
      previousGuidedHeader='';
      renderPractice();
      window.dispatchEvent(new CustomEvent('italian-flashcard-rendered'));
      window.ItalianCourseBoot?.ready();
      return;
    }
    practiceRoutes?.unmount();
    previousPracticeHeader='';
    document.title=defaultTitle;
    const chrome=header();
    const body=(state.page==='lessons'?lessons():state.page==='card'?cardPage():state.page==='topics'?topics():state.page==='feedback'?feedback():state.page==='course'?course():home())+window.ItalianCourseChrome.footer();
    const currentHeader=root.firstElementChild;
    // The card data may trigger another render during typing. Keep the live
    // header in the DOM if its route, language and tools have not changed.
    if(chrome===previousGuidedHeader&&currentHeader?.matches('.course-site-header')){
      while(currentHeader.nextSibling)currentHeader.nextSibling.remove();
      currentHeader.insertAdjacentHTML('afterend',body);
    }else root.innerHTML=chrome+body;
    previousGuidedHeader=chrome;
    if(state.page==='card')practiceRoutes?.mountFlashcardNavigation(root.querySelector('.flashcard-workspace'),currentCard());
    window.ItalianStudyLinks?.decorate();
    syncCardHeight();
    if(ready)window.ItalianCourseBoot?.ready();
    window.dispatchEvent(new CustomEvent('italian-flashcard-rendered'));
  }
  function activate() {
    ensure();
    state=stateFromUrl();
    ready=Boolean(window.__COURSE_DATA_READY__) && Array.isArray(cards) && cards.length>0;
    render();
  }
  document.addEventListener('click',event=>{
    const nav=event.target.closest('[data-guide-to]');
    if(nav && (event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0))return;
    if(nav){event.preventDefault();navigate({page:nav.dataset.guideTo});return;}
    const l=event.target.closest('[data-guide-lesson]');
    if(l){event.preventDefault();navigate({page:'card',lesson:l.dataset.guideLesson});return;}
    if(event.target.closest('[data-guide-resume]')){event.preventDefault();navigate({page:'card',...resume()});return;}
    if(event.target.closest('[data-guide-theme]')){themeToggle();return;}
    if(event.target.closest('[data-guide-label-order]')){toggleLabelOrder();return;}
    if(event.target.closest('[data-guide-comment]')){openFeedback(state.page==='card'&&!state.finished?currentCard():null);return;}
    if(event.target.closest('[data-editorial-comment-close]')){closeFeedback();return;}
    if(event.target.closest('[data-guide-complete]')){completeTopic(false);return;}
    if(event.target.closest('[data-guide-focus]')){toggleFocus();return;}
    if(event.target.closest('[data-guide-review-again]')){startReviewAgain();return;}
    if(event.target.closest('[data-guide-all-cards]')){navigate({...state,reviewOnly:false,practiceRetry:false,retryRun:'',index:0,finished:false});return;}
    const rating=event.target.closest('[data-guide-rate]');
    if(rating){recordConfidence(rating.dataset.guideRate);return;}
    if(event.target.closest('[data-guide-next-topic]')){completeTopic(true);return;}
    if(event.target.closest('[data-guide-menu]')){menuOpen=!menuOpen;renderKeepingCardFace();return;}
    if(event.target.closest('[data-guide-next]')){moveCard(1);return;}
    if(event.target.closest('[data-guide-prev]')){moveCard(-1);return;}
    if(event.target.closest('[data-guide-new-round],[data-guide-restart]')){
      const next={...state,index:0,finished:false,reviewOnly:false,practiceRetry:false,retryRun:''};
      if(next.lesson===PRACTICE_COLLECTION?.id){selectedPracticeRound(next,true);resetPracticeRound(next);}
      navigate(next);return;
    }
    if(event.target.closest('[data-guide-card-feedback]')){openFeedback(currentCard());return;}
    if(event.target.closest('[data-guide-general-feedback]')){openFeedback(null);return;}
    if(event.target.closest('[data-guide-flip]')){flip();return;}
    if(event.target.closest('.guided-card-host .flip-shell')&&!event.target.closest('button,a,input,summary,details,select,textarea')){flip();return;}
    // The existing delegated reveal controls remain operative. Reflect their state in the simplified button and progress.
    if(event.target.closest('.guided-card-host .reveal-button')){
      const card=root?.querySelector('.guided-card-host .review-card');
      if(card && !card.classList.contains('show-answer'))markViewed();
      setTimeout(()=>{const b=root?.querySelector('[data-guide-flip]');const c=root?.querySelector('.guided-card-host .review-card');const revealed=!!c?.classList.contains('show-answer');if(b&&c)b.innerHTML=revealed?labelPair('Mostra la domanda','Show question'):labelPair('Mostra la risposta','Reveal answer');const rating=root?.querySelector('.guided-confidence');if(rating)rating.hidden=!revealed;},90);
    }
  });
  document.addEventListener('submit',event=>{if(event.target.id==='editorialCommentForm')submitFeedback(event);});
  document.addEventListener('keydown',event=>{if(event.key==='Escape')closeFeedback();});
  document.addEventListener('change',event=>{
    if(event.target.id==='guidedRoundSize'){
      const roundSize=window.ItalianFlashcardRounds.setPreferredSize(event.target.value);
      navigate({...state,roundSize,index:0,finished:false,reviewOnly:false,practiceRetry:false,retryRun:''});
      return;
    }
    if(event.target.id==='guidedSubdeckSelect')navigate({...state,deck:event.target.value,index:0,finished:false,reviewOnly:false,practiceRetry:false,retryRun:''});
  });
  window.addEventListener('italian-interface-language-changed',()=>{
    const all=root?.querySelector('#guidedRoundSize option[value="all"]');
    if(all)all.textContent=window.ItalianUI?.language==='it'?'Tutte':'All';
  });
  window.addEventListener('popstate',()=>{menuOpen=false;state=stateFromUrl();render();});
  window.addEventListener('hashchange',()=>{if(location.hash.match(/^#lesson-L\d+$/i)){state=stateFromUrl();render();}});
  window.addEventListener('italian-course-data-ready',()=>{ready=true;renderKeepingCardFace();});
  window.addEventListener('pageshow',()=>{ready=Boolean(window.__COURSE_DATA_READY__);renderKeepingCardFace();});
  window.ItalianPracticeProgress.subscribe(refreshCardProgress);
  document.addEventListener('visibilitychange',refreshCardProgress);
  window.ItalianFlashcards={
    courseLessons:()=>LESSONS.map(([id,title,description])=>({id,title,it:LESSON_ITALIAN[id],description})),
    searchCards:()=>ready&&Array.isArray(cards)?cards.filter(card=>/^L[1-9]\d*$/.test(card.lesson)):[],
    getState:()=>({...state}),currentCard,cardList,activeCardList,practiceRoundId,navigate,moveCard,flip,recordConfidence,toggleFocus,renderKeepingCardFace};
  activate();
})();
