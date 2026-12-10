import './daily-verbs.js?v=20261202practicequality1';
import './practice-hints.js?v=20261202practicequality1';
import './verb-reference-view.js?v=20261126references1';
import './verb-reference-v1.js?v=20261202disclosures1';
import './daily-patterns.js?v=20261202practicequality1';
import './daily-phrases.js?v=20261202practicequality1';
import './typed-answer-policy.js?v=20261126words1';
import {renderComparison} from './present-conjugation-comparison.js?v=20261126references1';
import {data as worksheetVerbs,worksheetHref} from './verb-worksheet-model.js?v=1';
import {referenceSheets, referenceFor, referenceHref, renderReference, renderQuickReference, chooseReferenceVerb} from './practice-reference-library.js?v=20261201topics1';
import './practice-progress.js?v=20261204coursesearch1';
import './practice-progress-view.js?v=20261201topics1';
import './practice-round-mix.js?v=20261202practicequality1';
import {matchesFor,eligibleForMode,searchHref,targetedConfig,targetedHref} from './practice-targeting.js?v=1';
import './flashcard-rounds.js?v=20261202flashcards1';
import {dailyPracticeTopics, dailyPracticeExercises, dailyTopicHref, practiceTopicsHref, practiceCatalogue} from './practice-topic-catalogue.js?v=20261202selfcontained2';
import {grammarHTML} from './grammar-reference-format.js?v=20261129stable1';
import {bindInBuilder} from './grammar-in-builder.js?v=20261129stable1';
import {bindFromBuilder} from './grammar-from-builder.js?v=20261129from1';
import {bindPhrasesReference} from './grammar-phrases-reference.js?v=20261129phonetics1';
import {bindSpellingReference} from './grammar-spelling-reference.js?v=20261129phonetics1';
import {renderTopicTags,renderSemesterLabel,verbTagOptions} from './study-topic-tags.js?v=20261202selfcontained2';
import {renderQuestionTags} from './question-topic-tags.js?v=20261202filters1';
import {mountCatalogueFilters,catalogueFiltersFromUrl,withCatalogueFilters} from './catalogue-filters.js?v=20261202filters1';
import './practice-content-locale.js?v=20261202selfcontained2';

export function mountPractice(main, signal) {
  const byId = id => main.querySelector('#'+id);
  const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
  const normal = value => String(value).toLocaleLowerCase('it').normalize('NFC').replace(/[‘’]/g, "'").replace(/[.!?]+$/g, '').trim().replace(/\s+/g, ' ');
  const day = new Date();
  const dayNumber = Math.floor(Date.UTC(day.getFullYear(), day.getMonth(), day.getDate()) / 86400000);
  const key = 'italianDailyPractice.v1';
  const size = 8;
  const topics = dailyPracticeTopics;
  const progress = window.ItalianPracticeProgress;
  const progressView = window.ItalianPracticeProgressView;
  const verbs = window.ItalianDailyVerbs.verbs;
  const language = window.ItalianVerbReferenceView;
  const explain = (text, name) => '<span class="practice-teaching" data-ui-managed-locale data-practice-source="'+esc(text || '')+'" data-practice-verb="'+esc(name || '')+'">'+language.formatExplanation(window.ItalianPracticeContentLocale.translate(text,window.ItalianUI?.language || 'en'), verbs.find(verb => verb.name === name))+'</span>';
  const familyKeys = ['are','ere','ire','auxiliary'];
  const regularity = verb => verb.tenses?.presente?.regularity || verb.kind;
  let state = {day:dayNumber, topic:'verbs', family:'all', group:'all', verb:'all', focus:{}, sessions:{}};
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && topics.some(t => t.id === saved.topic)) {
      state.topic = saved.topic;
      state.group = ['regular','irregular'].includes(saved.group) ? saved.group : 'all';
      state.family = familyKeys.includes(saved.family) ? saved.family : 'all';
      state.verb = saved.verb || 'all';
      if (saved.focus && typeof saved.focus === 'object') state.focus = saved.focus;
      if (saved.day === dayNumber && saved.sessions && typeof saved.sessions === 'object') state.sessions = saved.sessions;
    }
  } catch {}
  const save = () => {
    if(target && target.mode!=='shuffle' && session){targetSave();return;}
    try { localStorage.setItem(key, JSON.stringify(state)); } catch {}
  };
  let rows = new Map();
  let pool = [];
  let session;
  let refVerb = '';
  let referenceKey = null;
  let activeReference = '';
  let referenceViewKey = '';
  let activeView = 'topics';
  let referenceVerb = '';
  let retryMode = false;
  let target = null;
  let targetRecords = [];
  const targetKey='italianTargetedPractice.v1';
  const readTargets=()=>{try{return JSON.parse(localStorage.getItem(targetKey))||{};}catch{return {};}};
  const targetBack=()=>searchHref(target.scope,target.mode);
  const locale=(en,it)=>window.ItalianUI?.language==='it'?it:en;
  const targetLabels={
    shuffle:['Smart Shuffle','Selezione intelligente'],all:['Practise All','Esercitati su tutto'],
    unseen:['Unseen','Mai tentate'],mistakes:['Mistakes','Da riprovare']
  };
  function targetSave(){
    if(!target || target.mode==='shuffle')return;
    try{
      const all=readTargets();
      all[target.key]={session,updated:Date.now()};
      const latest=Object.entries(all).sort((a,b)=>b[1].updated-a[1].updated).slice(0,40);
      localStorage.setItem(targetKey,JSON.stringify(Object.fromEntries(latest)));
    }catch{}
  }

  let lastDrillUrl = '';
  let browseScroll = 0;
  let browseFocus = '';
  let photoIds = null;
  let photoLoadFailed = false;
  let catalogue = [];
  let catalogueSelection = catalogueFiltersFromUrl(location.href);
  const topicFilters = mountCatalogueFilters(byId('practice-topic-filters'),{filters:catalogueSelection,onChange:filterCatalogue,signal});
  const referenceFilters = mountCatalogueFilters(byId('practice-reference-filters'),{kind:'references',items:referenceSheets,filters:catalogueSelection,onChange:filterCatalogue,signal});
  byId('reference-links').innerHTML = referenceSheets.map(sheet =>
    '<a class="practice-nav-row" data-reference="'+sheet.id+'" href="'+esc(referenceHref(sheet.id))+'">'+esc(sheet.title)+'</a>'
  ).join('');
  function idForSession() {
    if(target)return 'target:'+target.key;
    const base = state.topic === 'verbs' ? ['verbs',state.group,state.verb].join(':') : state.topic;
    const focus = state.focus[state.topic] || 'all';
    const existing = focus === 'all' ? base : base + ':' + focus;
    const filtered = state.topic === 'verbs' && state.family !== 'all' ? existing + ':family:' + state.family : existing;
    return filtered + (retryMode ? ':retry:' + progress.dayKey() : '');
  }
  function italianVoice() {
    if (!('speechSynthesis' in window)) return undefined;
    return speechSynthesis.getVoices().find(v => /^it(?:[-_]|$)/i.test(v.lang));
  }

  function orderFor(list, salt) {
    function rank(value) {
      let hash = 2166136261;
      for (const letter of salt + '/' + value) hash = Math.imul(hash ^ letter.charCodeAt(0), 16777619);
      hash ^= hash >>> 16;
      hash = Math.imul(hash, 0x45d9f3b);
      return (hash ^ (hash >>> 16)) >>> 0;
    }
    return [...list].sort((a,b) => rank(a.id)-rank(b.id) || a.id.localeCompare(b.id));
  }

  function start(round = 0, ids) {
    const count = Math.min(size, pool.length);
    const current = ids || (target && target.mode!=='shuffle'
      ? eligibleForMode(targetRecords,target.mode).map(row=>row.id)
      : window.ItalianPracticeSmartShuffle.select({
      topic:state.topic,pool,count,round,day:progress.dayKey(),
      today:progress.entries('daily:'+state.topic).map(item=>item.id),
      levelFor:window.ItalianPracticeRoundMix.levelFor,
      targetLevel:window.ItalianPracticeRoundMix.targetLevel
    }).map(question=>question.id));
    session = {round, ids:current, results:[], index:0, retry:retryMode,draft:''};
    if(!target || target.mode==='shuffle')state.sessions[idForSession()] = session;
    save();
  }

  function loadTopic({freshRetry=false} = {}) {
    const topic = topics.find(t => t.id === state.topic);
    byId('topic-title').textContent = topic.title;
    const title=target?targetLabels[target.mode]:null;
    byId('topic-intro').textContent = target?locale(...title)+' · '+(target.scope.lemma||target.scope.q||topic.title):topic.description;
    const back=byId('practice-drill').querySelector(':scope > .practice-topic-back');
    back.href=target?targetBack():practiceTopicsHref;
    back.textContent=target?locale('Back to Search Results','Torna ai risultati'):locale('All Practice Topics','Tutti gli argomenti');
    back.toggleAttribute('data-practice-browse',!target);
    byId('filters').hidden = !!target || retryMode || !['verbs','articles','prepositions'].includes(state.topic);
    for (const field of ['family','group','verb']) byId(field).parentElement.hidden = state.topic !== 'verbs';
    byId('verb-scope').hidden = state.topic !== 'verbs';
    byId('family').value = state.family;
    const familyVerbs = verbs.filter(v => state.family === 'all' || v.courseGroup === state.family);
    for (const option of byId('group').options) option.disabled = option.value !== 'all' && !familyVerbs.some(v => regularity(v) === option.value);
    if (state.group !== 'all' && !familyVerbs.some(v => regularity(v) === state.group)) state.group = 'all';
    byId('group').value = state.group;
    const options = familyVerbs.filter(v => state.group === 'all' || regularity(v) === state.group).sort((a,b) => a.name.localeCompare(b.name,'it'));
    if (!options.some(v => v.name === state.verb)) state.verb = 'all';
    byId('verb').innerHTML = '<option value="all">Mix all '+options.length+' verbs</option>' + options.map(v => '<option value="'+esc(v.name)+'">'+esc(v.name)+' ('+esc(v.meaning)+')</option>').join('');
    byId('verb').value = state.verb;
    const regularSelection = options.some(v => regularity(v) === 'regular' && (state.verb === 'all' || state.verb === v.name));
    const selectedVerbs = new Set(options.filter(v => state.verb === 'all' || v.name === state.verb).map(verb => verb.name));
    const allRows = dailyPracticeExercises(state.topic).filter(question => state.topic !== 'verbs' || selectedVerbs.has(question.verbName));
    const focusOptions = state.topic === 'articles' ? [['all','All articles'],['definite','Definite (the)'],['indefinite','Indefinite (a or an)'],['partitive','Partitive (some)']]
      : state.topic === 'prepositions' ? [['all','All joined forms'],['in','In the'],['from','From a and from the']]
      : state.topic === 'verbs' ? [['all','All tasks'],['match','Match forms and subjects'],['whole','Write whole forms'],...(regularSelection ? [['ending','Write endings']] : []),...(allRows.some(q => q.skill === 'phrase') ? [['phrase','Use verbs in phrases']] : [])]
      : [['all','All questions']];
    if (!focusOptions.some(([id]) => id === state.focus[state.topic])) state.focus[state.topic]='all';
    byId('focus').innerHTML=focusOptions.map(([id,label]) => '<option value="'+id+'">'+esc(label)+'</option>').join('');
    byId('focus').value=state.focus[state.topic];
    byId('practice-topic-tags').innerHTML=renderTopicTags(state.topic,{
      ...(state.topic==='verbs'?{family:state.family,group:state.group,...verbTagOptions(verbs.find(verb=>verb.name===state.verb))}:{}),
      focus:state.focus[state.topic]
    });
    const skill = state.focus[state.topic];
    const data = skill === 'all' ? allRows : allRows.filter(q => state.topic === 'prepositions' ?
      skill === 'in' ? q.id.startsWith('prepositions-in-') : q.id.startsWith('prepositions-da-') || q.id.startsWith('prepositions-from-one-') : q.skill === skill);
    targetRecords=target?matchesFor({...target.scope,topic:state.topic}):[];
    const bank=target?targetRecords.map(row=>row.question):data;
    rows = new Map(bank.map(q => [q.id,q]));
    pool = target?bank:orderFor(bank,idForSession());
    session = target&&target.mode!=='shuffle'?readTargets()[target.key]?.session:state.sessions[idForSession()];
    if(target&&target.mode!=='shuffle'&&target.mode!=='all'&&session?.index===session?.ids?.length){
      // A finished unseen or mistakes run can pick up newly eligible questions.
      const previous=new Set(session?.ids||[]);
      if(eligibleForMode(targetRecords,target.mode).some(row=>!previous.has(row.id)))session=null;
    }
    const validSession = session && Array.isArray(session.ids) && session.ids.length && session.ids.every(id => rows.has(id)) &&
      Array.isArray(session.results) && Number.isInteger(session.index) && session.index >= 0 && session.index <= session.ids.length;
    if (retryMode && (freshRetry || !validSession || session.index === session.ids.length)) {
      start(0, progress.summary('daily:' + state.topic, [...rows.keys()]).wrongIds);
    } else if (!validSession) start();
    byId('practice-retry-notice').hidden = !retryMode;
    updateOverview();
    save();
    render();
  }

  function updateOverview() {
    const panel=byId('overview');
    const visible=state.topic==='verbs';
    panel.hidden=!visible;
    if(!visible)return;
    if(!panel.dataset.loaded){
      byId('overview-body').innerHTML=grammarHTML(renderComparison(verbs));
      panel.dataset.loaded='true';
    }
  }

  function reference(q) {
    const verb = verbs.find(v => v.name === (q && q.verbName || refVerb || state.verb)) || verbs[0];
    refVerb = verb.name;
    byId('ref-title').textContent = state.topic === 'verbs' ? 'See all six forms and uses of '+verb.name : 'Quick reference';
    const key=state.topic==='verbs' ? 'verb:'+verb.name : 'topic:'+state.topic;
    // Leave the expanded reference in place while checking and advancing.
    if(key===referenceKey)return;
    referenceKey=key;
    byId('reference').hidden = false;
    if(state.topic !== 'verbs'){
      const html = renderQuickReference(state.topic);
      byId('ref-body').innerHTML=html;
      byId('reference').hidden=!html;
      return;
    }
    byId('ref-body').innerHTML=grammarHTML(window.ItalianVerbReferenceView.render(window.ItalianVerbReference.find(verb.name)));
  }

  function render(focus = false) {
    renderDailyProgress();
    const box=byId('exercise');
    const oldTop=box.getBoundingClientRect().top;
    const q=rows.get(session.ids[session.index]);
    reference(q);
    if (!q) {
      const correct = session.results.filter(r => r.correct).length;
      const missed = session.ids.filter((id,i) => !session.results[i]?.correct);
      if(target&&(!retryMode&&target.mode!=='shuffle'||!session.ids.length)){
        const heading=session.ids.length?locale('Session Complete','Sessione completata'):locale('No matching questions','Nessuna domanda corrispondente');
        const score=session.ids.length?'<p>'+correct+' / '+session.ids.length+' '+locale('correct','corrette')+'</p>':'';
        const retryAgain=target.mode==='mistakes'&&session.ids.length&&eligibleForMode(targetRecords,'mistakes').length;
        box.innerHTML='<div class="panel finished">'+renderRoundProgress()+'<h3 tabindex="-1" class="question-title">'+heading+'</h3>'+score+
          '<div class="controls">'+(retryAgain?'<button class="primary" data-action="target-more">'+locale('Practise Remaining Mistakes','Riprova gli errori rimasti')+'</button>':'')+
          '<a class="practice-topic-back" href="'+esc(targetBack())+'">'+locale('Back to Search Results','Torna ai risultati')+'</a></div></div>';
        if(focus)focusCurrent(box,oldTop,'h3');
        return;
      }
      const heading = retryMode ? session.ids.length ? 'Retry round complete' : 'Nothing to retry today' : 'Round complete';
      const score = session.ids.length ? '<p>'+correct+' of '+session.ids.length+' correct '+(retryMode ? 'on this retry.' : 'on the first attempt.')+'</p>' : '<p>There are no answers to retry in this topic today.</p>';
      box.innerHTML = '<div class="panel finished">'+renderRoundProgress()+'<h3 tabindex="-1" class="question-title">'+heading+'</h3>'+score+'<div class="controls">'+(missed.length ? '<button class="primary" data-action="retry">Practise these '+missed.length+' again</button>' : '')+'<button class="'+(missed.length?'secondary':'primary')+'" data-action="more">'+(retryMode?'Practise the full topic':'Another round')+'</button><a class="practice-topic-back" data-practice-browse href="'+practiceTopicsHref+'">All practice topics</a></div></div>';
      if(focus)focusCurrent(box,oldTop,'h3');
      return;
    }
    const result = session.results[session.index];
    const answerPolicy = window.ItalianTypedAnswers.describe(q);
    const stim = q.stimulus.map(s => {
      const teaching = s.lang !== 'it' && s.label && !/meaning|english|translation/i.test(s.label);
      const content = teaching ? explain(s.text,q.verbName) : '<span'+(s.lang==='it'?' class="learning-it"':['Meaning','In English'].includes(s.label)?' class="learning-gloss"':'')+' lang="'+(s.lang==='it'?'it':'en')+'">'+esc(s.text)+'</span>';
      return '<p>'+(s.label ? '<strong>'+esc(s.label)+'</strong> ' : '')+content+'</p>';
    }).join('');
    const verb = verbs.find(row => row.name === q.verbName);
    const verbMeaning = verb ? '<p class="practice-word-meaning"><strong>Verb meaning</strong> <span class="learning-it" lang="it">'+esc(verb.name)+'</span> <span class="learning-gloss" lang="en-GB">'+esc(verb.meaning)+'</span></p>' : '';
    const meaningParts = q.skill === 'phrase' ? (q.explanation || '').split(' = ') : [];
    const explanation = q.explanationHTML || '<p>'+(meaningParts.length === 2 ? language.formatItalian(meaningParts[0])+' = '+language.formatMeaning(meaningParts[1]) : explain(q.explanation,q.verbName))+'</p>';
    const pronunciation = q.pronunciation ? '<p class="practice-answer-pronunciation">'+explain('Pronunciation (approx.)')+' <span data-ui-no-translate data-ui-preserve-case lang="en-GB">'+esc(q.pronunciation).replace(/[A-ZÀ-Ý]+/g,'<strong>$&</strong>')+'</span></p>' : '';
    const audioWord = state.topic === 'sounds' && (result || q.id.startsWith('sounds-read-')) ? q.word : '';
    const answerLang = q.answerLang === 'en' ? 'en' : 'it';
    const modelMarkup = answerLang === 'it' ? language.formatVerbText(answerPolicy.model, verbs.find(verb => verb.name === q.verbName)) : esc(answerPolicy.model);
    const choices = q.choices && q.choices.length;
    const entryValue = result?.value ?? session.draft ?? '';
    const inputs = choices ? '<fieldset class="choice-list"><legend class="sr">Choose one answer</legend>'+q.choices.map(c => '<label data-ui-no-translate lang="'+answerLang+'"><input type="radio" required name="answer" value="'+esc(c)+'"'+(entryValue===c?' checked':'')+'>'+esc(c)+'</label>').join('')+'</fieldset>'
      : '<label class="entry">Your answer<input type="text" name="answer" lang="'+answerLang+'"'+(answerPolicy.guidance?' aria-describedby="practiceAnswerGuidance"':'')+' required autocomplete="off" autocapitalize="none" spellcheck="false" value="'+esc(entryValue)+'"></label>'+(answerPolicy.guidance?'<p id="practiceAnswerGuidance" class="typed-answer-guidance">'+explain(answerPolicy.guidance,q.verbName)+'</p>':'');
    box.innerHTML = '<article class="panel">'+renderRoundProgress()+'<div class="meter">Question '+(session.index+1)+' of '+session.ids.length+'</div>'+renderQuestionTags(q,{topicId:state.topic,verb})+'<h3 class="question-title" tabindex="-1">'+explain(answerPolicy.task,q.verbName)+'</h3><div class="stimulus">'+stim+(q.answerLang !== 'en' ? verbMeaning : '')+'</div>'+(audioWord ? '<button type="button" class="listen" data-action="listen" data-word="'+esc(audioWord)+'"'+(italianVoice()?'':' hidden')+'>Hear the Italian</button>' : '')+
      '<form>'+inputs+(result ? '' : '<details><summary>Hint</summary><p>'+explain(window.ItalianPracticeHints.hintFor(q),q.verbName)+'</p></details><div class="controls"><button class="primary" type="submit">Check answer</button><button type="button" class="secondary" data-action="reveal">Show answer</button></div>')+'</form>'+
      (result ? '<div role="status" class="feedback '+(result.correct?'':'review')+'"><p><b>'+explain(result.correct?'Correct.':result.revealed?'Answer':'The answer is')+'</b> <span data-ui-no-translate class="'+(answerLang==='it'?'learning-it':'learning-gloss')+'" lang="'+answerLang+'">'+modelMarkup+'</span></p>'+pronunciation+explanation+verbMeaning+'</div><div class="controls"><button class="primary" data-action="next">'+(session.index+1===session.ids.length?'Finish round':'Next question')+'</button></div>' : '')+'</article>';
    if (result) box.querySelectorAll('input').forEach(el => {el.disabled=true;});
    if(focus)focusCurrent(box,oldTop,result?'[data-action="next"]':'h3');
  }

  function focusCurrent(box,previousTop,selector){
    const target=box.querySelector(selector);
    target?.focus({preventScroll:true});
    const rect=box.getBoundingClientRect();
    // Only the current question is re-rendered; keep it anchored under open references.
    const shift=rect.top-previousTop;
    if(Number.isFinite(previousTop)&&Math.abs(shift)>1)window.scrollBy({top:shift,behavior:'instant'});
    const after=box.getBoundingClientRect();
    if(after.top<6||after.top>window.innerHeight-130){
      const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      box.scrollIntoView({block:'start',behavior:reduce?'instant':'smooth'});
    }
  }

  function grade(value, revealed) {
    if (session.results[session.index]) return;
    const q = rows.get(session.ids[session.index]);
    const accepted = window.ItalianTypedAnswers.describe(q).answers;
    if (q.skill === 'ending') accepted.push('-'+q.answer);
    if (q.skill === 'whole') {
      const subject = q.stimulus.find(s => s.label === 'Subject' && s.lang === 'it');
      if (subject) accepted.push(subject.text+' '+q.answer);
    }
    const correct = !revealed && accepted.some(answer => normal(answer)===normal(value));
    session.results[session.index] = {correct, value, revealed, at:Date.now()};
    session.draft='';
    progress.record('daily:' + state.topic, q.id, revealed ? 'shown' : correct ? 'correct' : 'wrong', {verb:q.verbName || '',topic:state.topic});
    window.ItalianPracticeSmartShuffle.record(state.topic,q.id,correct?'correct':'wrong');
    save();
    render(true);
  }

  function renderDailyProgress() {
    const summary = progress.summary('daily:' + state.topic, dailyPracticeExercises(state.topic).map(q => q.id));
    byId('practice-daily-progress').innerHTML = progressView.render(summary,{unit:'questions',label:'Today · overall',scope:'topic'}) +
      '<div class="practice-progress-actions">'+(summary.wrong ? '<a class="practice-topic-retry" data-daily-practice href="'+esc(dailyTopicHref(state.topic,{retry:'wrong'}))+'">Redo wrong ('+summary.wrong+')</a>' : '<span>No answers need another try today.</span>')+'</div>';
  }

  function renderRoundProgress() {
    const results = session.ids.map((_,index) => session.results[index]).filter(Boolean);
    const correct = results.filter(result => result.correct && !result.revealed).length;
    return progressView.render({total:session.ids.length,correct,wrong:results.length-correct},
      {unit:'questions',label:retryMode?'This retry round':'This round',scope:'round',id:'practice-round-progress'});
  }

  function cardIds() {
    if (!window.__COURSE_DATA_READY__) return null;
    return window.ItalianFlashcards?.cardList('PRACTICE').map(card => card.key) || null;
  }

  function catalogueHref(href) { return withCatalogueFilters(href,catalogueSelection); }

  function updateCatalogueLinks() {
    for(const link of main.querySelectorAll('a[data-practice-browse], a[data-reference], a[data-reference-practice], a[data-daily-practice], a[data-topic-start], a[data-topic-retry]')) {
      link.href=catalogueHref(link.getAttribute('href'));
    }
  }

  function applyCatalogueFilters() {
    const topics=topicFilters.update({items:catalogue.flatMap(group=>group.topics),filters:catalogueSelection});
    const visibleTopics=new Set(topics.map(topic=>topic.id));
    const holder=byId('practice-topic-catalogue');
    for(const card of holder.querySelectorAll('[data-practice-topic]'))card.hidden=!visibleTopics.has(card.dataset.practiceTopic);
    for(const group of holder.querySelectorAll('.practice-topics-group'))group.hidden=!group.querySelector('[data-practice-topic]:not([hidden])');
    const sheets=referenceFilters.update({items:referenceSheets,filters:catalogueSelection});
    if(activeReference==='all') {
      const visibleSheets=new Set(sheets.map(sheet=>sheet.id));
      for(const card of byId('practice-reference-body').querySelectorAll('.practice-reference-card'))card.hidden=!visibleSheets.has(card.dataset.reference);
    }
    updateCatalogueLinks();
  }

  function filterCatalogue(selection) {
    catalogueSelection=selection;
    applyCatalogueFilters();
    history.replaceState({},'',catalogueHref(location.href));
    main.dispatchEvent(new CustomEvent('italian-practice-location-changed',{bubbles:true}));
  }

  function renderCatalogue() {
    catalogue = practiceCatalogue({photoIds,cardIds:cardIds()});
    const holder = byId('practice-topic-catalogue');
    if (!holder.children.length) {
      holder.innerHTML = catalogue.map(group => '<section class="practice-topics-group" aria-labelledby="practice-group-'+group.id+'">'+
        '<h3 id="practice-group-'+group.id+'">'+esc(group.title)+'</h3><div class="practice-topics-grid">'+group.topics.map(topic =>
          '<article class="practice-topic-card" data-practice-topic="'+topic.id+'"><header class="practice-topic-heading"><div class="practice-topic-title-row"><h4 class="practice-topic-title">'+esc(topic.title)+'</h4>'+renderSemesterLabel(topic.id)+'</div>'+
          renderTopicTags(topic.id,{showSemester:false})+'</header><div data-topic-progress></div>'+
          (topic.selfAssessed ? '<p class="practice-topic-unit">Self-rated recall. Revealing a card alone does not count as correct.</p>' : '')+
          '<div class="practice-topic-actions">'+(topic.selfAssessed ? '<label class="practice-card-round-choice" data-ui-managed-locale><span data-card-round-label>Cards Per Round</span><select data-card-round-size>'+window.ItalianFlashcardRounds.sizes.map(size=>'<option value="'+size+'">'+size+'</option>').join('')+'</select></label>' : '')+'<a class="button primary" data-topic-start'+(topic.dailyId?' data-daily-practice':'')+' href="'+esc(topic.href)+'">Start</a>'+
          (topic.dailyId?'<a class="button secondary" href="'+esc(searchHref({topic:topic.dailyId},'all'))+'">'+locale('Practise All','Esercitati su tutto')+'</a>':'')+
          (topic.dailyId==='verbs'?'<a class="button secondary" href="/?page=verb-practice">'+locale('Verb Practice','Esercizi sui verbi')+'</a>':'')+
          '<a class="button secondary" data-topic-retry'+(topic.dailyId?' data-daily-practice':'')+' href="'+esc(topic.retryHref)+'" hidden>Redo wrong answers</a></div></article>'
        ).join('')+'</div></section>').join('');
    }
    for (const topic of catalogue.flatMap(group => group.topics)) {
      const card = [...holder.querySelectorAll('[data-practice-topic]')].find(node => node.dataset.practiceTopic === topic.id);
      const summary = topic.ids ? progress.summary(topic.id,topic.ids) : null;
      card.querySelector('[data-topic-progress]').innerHTML = summary ? progressView.render(summary,{unit:topic.unit,selfAssessed:topic.selfAssessed}) :
        '<p class="practice-progress-empty">'+(topic.id === 'photos:jobs' && photoLoadFailed ? 'Photograph totals could not be loaded. Open the activity to try again.' : 'Loading today’s progress…')+'</p>';
      const start = card.querySelector('[data-topic-start]');
      start.textContent = summary?.attempted ? 'Continue' : 'Start';
      start.setAttribute('aria-label',start.textContent+' '+topic.title);
      const retry = card.querySelector('[data-topic-retry]');
      retry.hidden = !summary?.wrong;
      retry.textContent = 'Redo wrong ('+(summary?.wrong || 0)+')';
      retry.setAttribute('aria-label','Redo '+(summary?.wrong || 0)+' '+(summary?.wrong===1?'answer':'answers')+' in '+topic.title);
    }
    refreshCardRoundChoices();
    applyCatalogueFilters();
  }

  function refreshCardRoundChoices() {
    const rounds=window.ItalianFlashcardRounds;
    const italian=window.ItalianUI?.language==='it';
    for(const select of main.querySelectorAll('[data-card-round-size]')) {
      const card=select.closest('[data-practice-topic]');
      card.querySelector('[data-card-round-label]').textContent=italian?'Carte Per Turno':'Cards Per Round';
      select.closest('label').lang=italian?'it':'en';
      for(const option of select.options)option.textContent=option.value==='all'?(italian?'Tutte Le Carte':'All Cards'):option.value+' '+(italian?'Carte':'Cards');
      select.value=String(rounds.preferredSize());
      const start=card.querySelector('[data-topic-start]');
      const url=new URL(start.getAttribute('href'),location.href);
      url.searchParams.set('roundSize',select.value);
      start.setAttribute('href',url.pathname+url.search+url.hash);
    }
  }

  main.addEventListener('change',event=>{
    if(!event.target.matches('[data-card-round-size]'))return;
    window.ItalianFlashcardRounds.setPreferredSize(event.target.value);
    refreshCardRoundChoices();
  },{signal});

  function setView(view) {
    activeView = view;
    byId('practice-topics-view').hidden = view !== 'topics';
    byId('practice-drill').hidden = view !== 'drill';
    byId('practice-reference-view').hidden = view !== 'reference';
    for (const link of main.querySelectorAll('.practice-primary-nav a')) {
      const on = link.hasAttribute('data-practice-browse') ? view !== 'reference' : view === 'reference';
      if (on) link.setAttribute('aria-current','page'); else link.removeAttribute('aria-current');
    }
    for (const link of byId('reference-links').querySelectorAll('[data-reference]')) {
      if (view === 'reference' && link.dataset.reference === activeReference) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    }
  }

  function showTopics({push=false,focus=false} = {}) {
    activeReference = '';
    setView('topics');
    if (push) history.pushState({},'',catalogueHref(practiceTopicsHref));
    renderCatalogue();
    main.dispatchEvent(new CustomEvent('italian-practice-location-changed',{bubbles:true}));
    if (focus) {
      const card = [...main.querySelectorAll('[data-practice-topic]')].find(node => node.dataset.practiceTopic === browseFocus);
      const target = card?.querySelector('[data-topic-start]') || byId('practice-topics-title');
      target.focus({preventScroll:true});
      if (card) window.scrollTo({top:browseScroll,behavior:'instant'}); else focusView(target);
    }
  }

  function currentDrillHref() {
    if(target)return targetedHref(target.scope,state.topic,target.mode);
    return catalogueHref(dailyTopicHref(state.topic,{family:state.family,group:state.group,verb:state.verb,focus:state.focus[state.topic] || 'all',...(retryMode?{retry:'wrong'}:{})}));
  }

  function showDrill(config, {push=false,focus=false,freshRetry=false} = {}) {
    if (!topics.some(topic => topic.id === config.topic)) {showTopics({push,focus});return;}
    const nextTarget=targetedConfig(config);
    const sameDrill = session && !freshRetry && target?.key===nextTarget?.key && state.topic === config.topic &&
      state.family === (config.family || 'all') && state.group === (config.group || 'all') &&
      state.verb === (config.verb || 'all') && (state.focus[state.topic] || 'all') === (config.focus || 'all') &&
      retryMode === (config.retry === 'wrong');
    if (sameDrill) {
      activeReference='';setView('drill');renderDailyProgress();
      lastDrillUrl=catalogueHref(lastDrillUrl);
      updateCatalogueLinks();
      if(push&&!retryMode&&(!target||target.mode==='shuffle')&&session.index===session.ids.length){start(session.round+1);render();}
      if(push)history.pushState({},'',lastDrillUrl);
      main.dispatchEvent(new CustomEvent('italian-practice-location-changed',{bubbles:true}));
      if(focus)focusView(byId('exercise').querySelector('input[name=answer]:not(:disabled), [data-action=next], .question-title') || byId('topic-title'));
      return;
    }
    activeReference = '';
    target=nextTarget;
    state.topic = config.topic;
    state.family = familyKeys.includes(config.family) ? config.family : 'all';
    state.group = ['regular','irregular'].includes(config.group) ? config.group : 'all';
    state.verb = verbs.some(verb => verb.name === config.verb) ? config.verb : 'all';
    state.focus[state.topic] = config.focus || 'all';
    retryMode = !target && config.retry === 'wrong';
    // A topic's retry queue always includes its full bank, independent of old filters.
    if (retryMode) {state.family='all';state.group='all';state.verb='all';state.focus[state.topic]='all';}
    setView('drill');
    loadTopic({freshRetry});
    if(push&&!retryMode&&(!target||target.mode==='shuffle')&&session.index===session.ids.length){start(session.round+1);render();}
    lastDrillUrl = currentDrillHref();
    updateCatalogueLinks();
    if (push) history.pushState({},'',lastDrillUrl);
    main.dispatchEvent(new CustomEvent('italian-practice-location-changed',{bubbles:true}));
    if (focus) focusView(byId('topic-title'));
  }

  function referenceUrl(id, verb = '') {
    const query = new URLSearchParams({page:'today',tab:'practice',reference:id});
    if(id==='verb-forms'&&verb)query.set('verb',verb);
    return catalogueHref('/?'+query);
  }

  function focusView(target) {
    if(!target)return;
    target.focus({preventScroll:true});
    const bounds=target.getBoundingClientRect();
    if(bounds.top<8||bounds.top>window.innerHeight-100){
      target.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    }
  }

  function showReference(id, {push=false,focus=false,verb=''} = {}) {
    if(signal.aborted||!main.isConnected)return;
    activeReference=id==='all'||referenceFor(id)?id:'all';
    if (activeReference === 'verb-forms') {
      referenceVerb = verbs.some(row => row.name === verb) ? verb : chooseReferenceVerb(verbs);
      verb = referenceVerb;
    }
    const url = referenceUrl(activeReference,verb);
    if(push)history.pushState({},'',url);
    else if (activeReference === 'verb-forms' && new URL(location.href).searchParams.get('verb') !== verb) history.replaceState({},'',url);
    setView('reference');
    const sheet=referenceFor(activeReference);
    const nextKey=activeReference+':'+verb;
    if(nextKey!==referenceViewKey){
      byId('practice-reference-title').textContent=sheet?.title||'Reference sheets';
      byId('practice-reference-intro').textContent=sheet?.description||'Rules, Tables And Worked Examples';
      byId('practice-reference-tags').innerHTML=sheet?renderTopicTags(activeReference,activeReference==='verb-forms'?verbTagOptions(verbs.find(row=>row.name===verb)):{}):'';
      byId('practice-reference-body').innerHTML=renderReference(activeReference,{verb});
      if(activeReference==='verb-forms'){
        const supported=worksheetVerbs.some(row=>row[0]===verb);
        const url=supported?worksheetHref(verb):dailyTopicHref('verbs',{verb});
        byId('practice-reference-body').insertAdjacentHTML('afterbegin','<p><a class="button primary" href="'+esc(url)+'">'+locale('Practise','Esercitati con')+' '+esc(verb)+'</a> <a class="button secondary" href="/?page=verb-practice">'+locale('Verb Practice','Esercizi sui verbi')+'</a></p>');
      }
      referenceViewKey=nextKey;
    }
    byId('practice-reference-view').querySelector('.practice-reference-toolbar').hidden=activeReference==='all';
    byId('practice-reference-view').querySelector('.reference-back').hidden=activeReference==='all';
    byId('practice-reference-view').querySelector('[data-reference-return]').hidden=!lastDrillUrl;
    byId('practice-reference-view').querySelector('[data-reference-return]').textContent = lastDrillUrl ? 'Return to practice' : 'Browse practice topics';
    byId('practice-reference-filters').hidden=activeReference!=='all';
    applyCatalogueFilters();
    main.dispatchEvent(new CustomEvent('italian-practice-location-changed',{bubbles:true}));
    if(focus)focusView(byId('practice-reference-title'));
  }

  function restoreRoute() {
    const url=new URL(location.href);
    if(url.searchParams.get('page')!=='today'||url.searchParams.get('tab')!=='practice')return;
    catalogueSelection=catalogueFiltersFromUrl(url.href);
    if (url.searchParams.has('reference')) showReference(url.searchParams.get('reference'),{verb:url.searchParams.get('verb')||''});
    else if (url.searchParams.has('topic')) showDrill(Object.fromEntries(url.searchParams));
    else showTopics();
  }

  main.addEventListener('click', e => {
    const plainClick = e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
    const anchor = e.target.closest('a');
    if (anchor && plainClick && main.contains(anchor)) {
      const card = anchor.closest('[data-practice-topic]');
      if (card) {browseScroll=window.scrollY;browseFocus=card.dataset.practiceTopic;}
      if (anchor.hasAttribute('data-practice-browse')) {e.preventDefault();showTopics({push:true,focus:true});return;}
      if (anchor.hasAttribute('data-reference')) {
        e.preventDefault();
        const target = new URL(anchor.href,location.href);
        showReference(anchor.dataset.reference,{push:true,focus:true,verb:target.searchParams.get('verb')||''});
        return;
      }
      if (anchor.hasAttribute('data-daily-practice') || anchor.hasAttribute('data-reference-practice')) {
        const target = new URL(anchor.href,location.href);
        if (target.searchParams.get('page') === 'today' && target.searchParams.get('tab') === 'practice') {
          e.preventDefault();showDrill(Object.fromEntries(target.searchParams),{push:true,focus:true,freshRetry:target.searchParams.get('retry')==='wrong'});return;
        }
      }
    }
    if(e.target.closest('[data-reference-return]')) {
      if(lastDrillUrl)showDrill(Object.fromEntries(new URL(lastDrillUrl,location.href).searchParams),{push:true,focus:true});
      else showTopics({push:true,focus:true});
    }
    if(e.target.closest('[data-reference-random]')) {
      const top = byId('practice-reference-body').getBoundingClientRect().top;
      showReference('verb-forms',{push:true,verb:chooseReferenceVerb(verbs,referenceVerb)});
      byId('practice-reference-view').querySelector('[data-reference-random]')?.focus({preventScroll:true});
      const shift=byId('practice-reference-body').getBoundingClientRect().top-top;
      if(Math.abs(shift)>1)window.scrollBy({top:shift,behavior:'instant'});
    }
  },{signal});
  byId('practice-reference-view').addEventListener('change',e=>{
    if(e.target.id==='practice-reference-verb'){
      showReference('verb-forms',{push:true,verb:e.target.value});
      byId('practice-reference-verb')?.focus({preventScroll:true});
    }
  },{signal});
  bindInBuilder(byId('practice-reference-view'), signal);
  bindFromBuilder(byId('practice-reference-view'), signal);
  bindPhrasesReference(byId('practice-reference-view'), signal);
  bindSpellingReference(byId('practice-reference-view'), signal);
  window.addEventListener('popstate',restoreRoute,{signal});

  function filterChanged() {
    loadTopic();
    lastDrillUrl = currentDrillHref();
    history.replaceState({},'',lastDrillUrl);
  }
  byId('group').addEventListener('change', e => {state.group=e.target.value;state.verb='all';filterChanged();},{signal});
  byId('family').addEventListener('change', e => {state.family=e.target.value;state.verb='all';filterChanged();},{signal});
  byId('verb').addEventListener('change', e => {state.verb=e.target.value;filterChanged();},{signal});
  byId('focus').addEventListener('change', e => {state.focus[state.topic]=e.target.value;filterChanged();},{signal});
  if ('speechSynthesis' in window) speechSynthesis.addEventListener('voiceschanged', () => {
    const button = main.querySelector('[data-action="listen"]');
    if (button) button.hidden=!italianVoice();
  },{signal});
  byId('exercise').addEventListener('submit', e => {
    e.preventDefault();
    const value = String(new FormData(e.target).get('answer') || '').trim();
    if (value) grade(value,false);
  },{signal});
  byId('exercise').addEventListener('input', e => {
    if(e.target.name==='answer'&&session&&!session.results[session.index]){session.draft=e.target.value;save();}
  },{signal});
  byId('exercise').addEventListener('click', e => {
    const button = e.target.closest('[data-action]');
    if (!button) return;
    switch (button.dataset.action) {
      case 'listen': {
        const speech = new SpeechSynthesisUtterance(button.dataset.word);
        speech.lang='it-IT'; speech.rate=.85;
        const voice = italianVoice();
        if (!voice) break;
        speech.voice=voice;
        speechSynthesis.cancel(); speechSynthesis.speak(speech);
        break;
      }
      case 'reveal': grade('',true); break;
      case 'next': session.index++;session.draft='';save();render(true);break;
      case 'more':
        if (retryMode) showDrill({topic:state.topic},{push:true,focus:true});
        else {start(session.round+1);render(true);}
        break;
      case 'target-more': start(session.round+1);render(true);break;
      case 'retry': start(session.round, session.ids.filter((_,i) => !session.results[i]?.correct)); render(true); break;
    }
  },{signal});
  function refreshProgress() {
    if (signal.aborted || !main.isConnected) return;
    if (activeView === 'topics') renderCatalogue();
    else if (activeView === 'drill' && session) renderDailyProgress();
  }
  progress.subscribe(refreshProgress,{signal});
  window.addEventListener('italian-interface-language-changed',()=>{
    refreshCardRoundChoices();
    for(const node of main.querySelectorAll('[data-practice-source]')){
      node.innerHTML=language.formatExplanation(window.ItalianPracticeContentLocale.translate(node.dataset.practiceSource,window.ItalianUI?.language || 'en'),verbs.find(verb=>verb.name===node.dataset.practiceVerb));
      node.lang=window.ItalianUI?.language || 'en';
    }
  },{signal});
  window.addEventListener('italian-course-data-ready',refreshProgress,{signal});
  document.addEventListener('visibilitychange',refreshProgress,{signal});
  fetch(new URL('job-photos/sources.json',import.meta.url),{signal})
    .then(response => {if(!response.ok)throw Error('Photographs unavailable');return response.json();})
    .then(photos => {photoIds=photos.map(photo=>photo.file);refreshProgress();})
    .catch(() => {if(!signal.aborted){photoLoadFailed=true;refreshProgress();}});
  restoreRoute();
}
