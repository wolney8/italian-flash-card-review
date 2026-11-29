import './daily-verbs.js?v=20261125language';
import './verb-reference-view.js?v=20261126references1';
import './verb-reference-v1.js?v=20261125cards';
import './daily-patterns.js';
import './daily-phrases.js';
import './typed-answer-policy.js?v=20261126words1';
import {renderComparison} from './present-conjugation-comparison.js?v=20261126references1';
import {referenceSheets, referenceFor, referenceHref, renderReference, renderQuickReference} from './practice-reference-library.js?v=20261129phonetics1';
import {grammarHTML} from './grammar-reference-format.js?v=20261129stable1';
import {bindInBuilder} from './grammar-in-builder.js?v=20261129stable1';
import {bindFromBuilder} from './grammar-from-builder.js?v=20261129from1';
import {bindPhrasesReference} from './grammar-phrases-reference.js?v=20261129phonetics1';
import {bindSpellingReference} from './grammar-spelling-reference.js?v=20261129phonetics1';

export function mountPractice(main, signal) {
  const byId = id => main.querySelector('#'+id);
  const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
  const normal = value => String(value).toLocaleLowerCase('it').normalize('NFC').replace(/[‘’]/g, "'").replace(/[.!?]+$/g, '').trim().replace(/\s+/g, ' ');
  const day = new Date();
  const dayNumber = Math.floor(Date.UTC(day.getFullYear(), day.getMonth(), day.getDate()) / 86400000);
  const key = 'italianDailyPractice.v1';
  const size = 8;
  const topics = [
    {id:'verbs',title:'Verb forms',description:'Practise all six present forms, from io to loro. Choose a family, a verb or a type of question.'},
    ...window.ItalianDailyPatterns.topics,
    {id:'questions',title:'Questions and classroom phrases',description:'Ask who, what, where, when, why and how. Practise asking Laura for help.'},
    {id:'objects',title:'Direct objects',description:'Find who or what the verb acts on. Learn to spot phrases that tell you where or to whom.'}
  ];
  const verbs = window.ItalianDailyVerbs.verbs;
  const language = window.ItalianVerbReferenceView;
  const explain = (text, name) => language.formatExplanation(text, verbs.find(verb => verb.name === name));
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
  const save = () => {try { localStorage.setItem(key, JSON.stringify(state)); } catch {}};
  let rows = new Map();
  let pool = [];
  let session;
  let refVerb = '';
  let referenceKey = null;
  let overviewScope = null;
  let activeReference = '';
  let referenceViewKey = '';
  byId('reference-links').innerHTML = [{id:'all',title:'Browse all reference sheets'}, ...referenceSheets].map(sheet =>
    '<a class="practice-nav-row" data-reference="'+sheet.id+'" href="'+esc(referenceHref(sheet.id))+'">'+esc(sheet.title)+'</a>'
  ).join('');
  function idForSession() {
    const base = state.topic === 'verbs' ? ['verbs',state.group,state.verb].join(':') : state.topic;
    const focus = state.focus[state.topic] || 'all';
    const existing = focus === 'all' ? base : base + ':' + focus;
    return state.topic === 'verbs' && state.family !== 'all' ? existing + ':family:' + state.family : existing;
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
    const first = (dayNumber + round) * size;
    const current = ids || Array.from({length:count}, (_,i) => pool[(first+i) % pool.length].id);
    session = {round, ids:current, results:[], index:0};
    state.sessions[idForSession()] = session;
    save();
  }

  function loadTopic() {
    const topic = topics.find(t => t.id === state.topic);
    byId('topic-title').textContent = topic.title;
    byId('topic-intro').textContent = topic.description;
    byId('topic-buttons').innerHTML = [...topics].sort((a,b) => a.title.localeCompare(b.title,'en')).map(t => '<button type="button" class="practice-nav-row" data-topic="'+t.id+'" aria-pressed="'+(t.id===state.topic&&!activeReference)+'">'+esc(t.title)+'</button>').join('');
    byId('filters').hidden = !['verbs','articles'].includes(state.topic);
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
    const allRows = state.topic === 'verbs' ? options.filter(v => state.verb === 'all' || v.name === state.verb).flatMap(v => window.ItalianDailyVerbs.exercises(v.name).map(q => ({...q,verbName:v.name})))
      : ['questions','objects'].includes(state.topic) ? window.ItalianDailyPhrases.exercises(state.topic) : window.ItalianDailyPatterns.exercises(state.topic);
    const focusOptions = state.topic === 'articles' ? [['all','All articles'],['definite','Definite (the)'],['indefinite','Indefinite (a or an)'],['partitive','Partitive (some)']]
      : [['all','All tasks'],['match','Match forms and subjects'],['whole','Write whole forms'],...(regularSelection ? [['ending','Write endings']] : []),...(state.topic === 'verbs' && allRows.some(q => q.skill === 'phrase') ? [['phrase','Use verbs in phrases']] : [])];
    if (!focusOptions.some(([id]) => id === state.focus[state.topic])) state.focus[state.topic]='all';
    byId('focus').innerHTML=focusOptions.map(([id,label]) => '<option value="'+id+'">'+esc(label)+'</option>').join('');
    byId('focus').value=state.focus[state.topic];
    const skill = state.focus[state.topic];
    const data = skill === 'all' ? allRows : allRows.filter(q => q.skill === skill);
    rows = new Map(data.map(q => [q.id,q]));
    pool = orderFor(data,idForSession());
    session = state.sessions[idForSession()];
    if (!session || !Array.isArray(session.ids) || !session.ids.length || !session.ids.every(id => rows.has(id)) || !Array.isArray(session.results)) start();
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
    const all=state.family==='all'&&state.group==='all'&&state.verb==='all';
    const mode=all?'all':'filtered';
    if(overviewScope!==mode){
      if(all)panel.open=true;
      overviewScope=mode;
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
    if(state.topic !== 'verbs'){byId('ref-body').innerHTML=renderQuickReference(state.topic);return;}
    byId('ref-body').innerHTML=grammarHTML(window.ItalianVerbReferenceView.render(window.ItalianVerbReference.find(verb.name)));
  }

  function render(focus = false) {
    const box=byId('exercise');
    const oldTop=box.getBoundingClientRect().top;
    const q=rows.get(session.ids[session.index]);
    reference(q);
    if (!q) {
      const correct = session.results.filter(r => r.correct).length;
      const missed = session.ids.filter((id,i) => !session.results[i]?.correct);
      box.innerHTML = '<div class="panel finished"><h3 tabindex="-1" class="question-title">Round complete</h3><p>'+correct+' of '+session.ids.length+' correct on the first attempt.</p><div class="controls">'+(missed.length ? '<button class="primary" data-action="retry">Practise these '+missed.length+' again</button>' : '')+'<button class="'+(missed.length?'secondary':'primary')+'" data-action="more">Another round</button></div></div>';
      if(focus)focusCurrent(box,oldTop,'h3');
      return;
    }
    const result = session.results[session.index];
    const answerPolicy = window.ItalianTypedAnswers.describe(q);
    const stim = q.stimulus.map(s => '<p>'+(s.label ? '<strong>'+esc(s.label)+'</strong> ' : '')+'<span'+(s.lang==='it'?' class="learning-it"':['Meaning','In English'].includes(s.label)?' class="learning-gloss"':'')+' lang="'+(s.lang==='it'?'it':'en')+'">'+esc(s.text)+'</span></p>').join('');
    const meaningParts = q.skill === 'phrase' ? (q.explanation || '').split(' = ') : [];
    const explanation = meaningParts.length === 2 ? language.formatItalian(meaningParts[0])+' = '+language.formatMeaning(meaningParts[1]) : explain(q.explanation,q.verbName);
    const audioWord = state.topic === 'sounds' && (result || q.id.startsWith('sounds-read-')) ? q.word : '';
    const answerLang = q.answerLang === 'en' ? 'en' : 'it';
    const modelMarkup = answerLang === 'it' ? language.formatVerbText(answerPolicy.model, verbs.find(verb => verb.name === q.verbName)) : esc(answerPolicy.model);
    const choices = q.choices && q.choices.length;
    const inputs = choices ? '<fieldset class="choice-list"><legend class="sr">Choose one answer</legend>'+q.choices.map(c => '<label data-ui-no-translate lang="'+answerLang+'"><input type="radio" required name="answer" value="'+esc(c)+'"'+(result?.value===c?' checked':'')+'>'+esc(c)+'</label>').join('')+'</fieldset>'
      : '<label class="entry">Your answer<input type="text" name="answer" lang="'+answerLang+'"'+(answerPolicy.guidance?' aria-describedby="practiceAnswerGuidance"':'')+' required autocomplete="off" autocapitalize="none" spellcheck="false" value="'+esc(result?.value||'')+'"></label>'+(answerPolicy.guidance?'<p id="practiceAnswerGuidance" class="typed-answer-guidance" lang="en-GB" data-ui-no-translate>'+esc(answerPolicy.guidance)+'</p>':'');
    box.innerHTML = '<article class="panel"><div class="meter"><progress value="'+session.index+'" max="'+session.ids.length+'"></progress>Question '+(session.index+1)+' of '+session.ids.length+'</div><h3 class="question-title" tabindex="-1" lang="en-GB" data-ui-no-translate>'+explain(answerPolicy.task,q.verbName)+'</h3><div class="stimulus" lang="en-GB" data-ui-no-translate>'+stim+'</div>'+(audioWord ? '<button type="button" class="listen" data-action="listen" data-word="'+esc(audioWord)+'"'+(italianVoice()?'':' hidden')+'>Hear the Italian</button>' : '')+
      '<form>'+inputs+(result ? '' : '<details><summary>Hint</summary><p lang="en-GB" data-ui-no-translate>'+explain(q.hint,q.verbName)+'</p></details><div class="controls"><button class="primary" type="submit">Check answer</button><button type="button" class="secondary" data-action="reveal">Show answer</button></div>')+'</form>'+
      (result ? '<div role="status" lang="en-GB" data-ui-no-translate class="feedback '+(result.correct?'':'review')+'"><p><b>'+(result.correct?'Correct.':result.revealed?'Answer':'The answer is')+'</b> <span class="'+(answerLang==='it'?'learning-it':'learning-gloss')+'" lang="'+answerLang+'">'+modelMarkup+'</span></p><p>'+explanation+'</p></div><div class="controls"><button class="primary" data-action="next">'+(session.index+1===session.ids.length?'Finish round':'Next question')+'</button></div>' : '')+'</article>';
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
    session.results[session.index] = {correct, value, revealed};
    save();
    render(true);
  }

  function referenceUrl(id, verb = '') {
    const url = new URL(location.href);
    url.searchParams.set('page','today');
    url.searchParams.set('tab','practice');
    if(id)url.searchParams.set('reference',id);else url.searchParams.delete('reference');
    if(id==='verb-forms'&&verb)url.searchParams.set('verb',verb);else url.searchParams.delete('verb');
    url.hash='';
    return url.pathname+url.search;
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
    activeReference=id==='all'||referenceFor(id)?id:id?'all':'';
    if(push)history.pushState({},'',referenceUrl(activeReference,verb));
    byId('practice-drill').hidden=Boolean(activeReference);
    byId('practice-reference-view').hidden=!activeReference;
    for(const link of byId('reference-links').querySelectorAll('[data-reference]')){
      if(link.dataset.reference===activeReference)link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    }
    for(const button of byId('topic-buttons').querySelectorAll('[data-topic]'))button.setAttribute('aria-pressed',String(!activeReference&&button.dataset.topic===state.topic));
    if(activeReference){
      const sheet=referenceFor(activeReference);
      const nextKey=activeReference+':'+verb;
      if(nextKey!==referenceViewKey){
        byId('practice-reference-title').textContent=sheet?.title||'Reference sheets';
        byId('practice-reference-intro').textContent=sheet?.description||'Keep these tables and reminders to hand. You can open a sheet whenever you need it.';
        byId('practice-reference-body').innerHTML=renderReference(activeReference,{verb});
        referenceViewKey=nextKey;
      }
      byId('practice-reference-view').querySelector('.reference-back').hidden=activeReference==='all';
      if(focus)focusView(byId('practice-reference-title'));
    }else if(focus){
      focusView(byId('exercise').querySelector('input[name=answer]:not(:disabled), [data-action=next], .question-title'));
    }
  }

  function restoreReference() {
    const url=new URL(location.href);
    if(url.searchParams.get('page')!=='today'||url.searchParams.get('tab')!=='practice')return;
    showReference(url.searchParams.get('reference')||'',{verb:url.searchParams.get('verb')||''});
  }

  main.addEventListener('click', e => {
    const link=e.target.closest('a[data-reference]');
    if(link&&main.contains(link)&&e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){
      e.preventDefault();
      showReference(link.dataset.reference,{push:true,focus:true});
    }
    if(e.target.closest('[data-reference-return]'))showReference('',{push:true,focus:true});
  },{signal});
  byId('practice-reference-view').addEventListener('change',e=>{
    if(e.target.id==='practice-reference-verb'){
      const selected=e.target.value;
      showReference('verb-forms',{push:true,verb:selected});
      byId('practice-reference-verb')?.focus({preventScroll:true});
    }
  },{signal});
  bindInBuilder(byId('practice-reference-view'), signal);
  bindFromBuilder(byId('practice-reference-view'), signal);
  bindPhrasesReference(byId('practice-reference-view'), signal);
  bindSpellingReference(byId('practice-reference-view'), signal);
  window.addEventListener('popstate',restoreReference,{signal});

  byId('topic-buttons').addEventListener('click', e => {
    const button=e.target.closest('[data-topic]');
    if(!button)return;
    const changed=button.dataset.topic!==state.topic;
    if(activeReference)showReference('',{push:true});
    if(changed){state.topic=button.dataset.topic;loadTopic();}
    byId('topic-buttons').querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
  });
  byId('group').addEventListener('change', e => {state.group=e.target.value; state.verb='all'; loadTopic();});
  byId('family').addEventListener('change', e => {state.family=e.target.value; state.verb='all'; loadTopic();});
  byId('verb').addEventListener('change', e => {state.verb=e.target.value; loadTopic();});
  byId('focus').addEventListener('change', e => {state.focus[state.topic]=e.target.value; loadTopic();});
  if ('speechSynthesis' in window) speechSynthesis.addEventListener('voiceschanged', () => {
    const button = main.querySelector('[data-action="listen"]');
    if (button) button.hidden=!italianVoice();
  },{signal});
  byId('exercise').addEventListener('submit', e => {
    e.preventDefault();
    const value = String(new FormData(e.target).get('answer') || '').trim();
    if (value) grade(value,false);
  });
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
      case 'next': session.index++; save(); render(true); break;
      case 'more': start(session.round+1); render(true); break;
      case 'retry': start(session.round, session.ids.filter((_,i) => !session.results[i]?.correct)); render(true); break;
    }
  });
  loadTopic();
  restoreReference();
}
