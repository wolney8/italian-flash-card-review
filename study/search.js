import {worksheets} from './verb-worksheet-model.js?v=1';
import {loadCourseIndex} from './course-search-index.js?v=2';
import {matchRecord,modes,normalise,scopeOf,suggest} from './course-search-model.mjs?v=2';
import {eligibleForMode,searchHref,targetedHref} from './practice-targeting.js?v=1';
import {topicTagDefinitions} from './study-topic-tags.js?v=20261202selfcontained2';
import './practice-progress.js?v=20261204coursesearch1';

const esc=value=>String(value??'').replaceAll('—',',').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const kinds={
  flashcards:['Flashcards','Carte'],study:['Study Sheets','Schede di studio'],practice:['Practice','Esercizi'],
  reference:['Reference Sheets','Schede di riferimento'],lessons:['Lessons','Lezioni'],activities:['Visual Exercises','Esercizi visivi']
};
const modeNames={
  shuffle:['Smart Shuffle','Selezione intelligente'],all:['Practise All','Esercitati su tutto'],unseen:['Unseen','Mai tentate'],
  mistakes:['Mistakes','Da riprovare'],reference:kinds.reference
};
const tr=(en,it)=>window.ItalianUI?.language==='it'?it:en;
const label=pair=>tr(...pair);
const kindValue=value=>Object.hasOwn(kinds,value)?value:'';
const modeValue=value=>modes.includes(value)?value:'';
function tagName(key){
  return key==='verbs'?tr('Verb','Verbo'):topicTagDefinitions[key]?label(topicTagDefinitions[key]):key;
}
function fromUrl(){
  const p=new URLSearchParams(location.search);
  return {scope:scopeOf({q:p.get('q'),lemma:p.get('lemma'),tag:p.get('tag'),lesson:p.get('lesson'),topic:p.get('bank')}),
    mode:modeValue(p.get('mode')),kind:kindValue(p.get('kind'))};
}
export async function mountPractice(main,signal){
  const host=main.querySelector('#courseSearch');
  let {scope,mode,kind}=fromUrl();
  let index, expanded=true, previewSize=12;
  const by=id=>host.querySelector('#'+id);
  function frame(){
    const searchLabel=tr('Search the course','Cerca nel corso');
    const clearLabel=tr('Clear search','Cancella ricerca');
    host.innerHTML='<form id="course-search-form" class="search-form" role="search"><div class="course-quick-bar">'+
      '<button class="course-quick-submit" type="submit" aria-label="'+searchLabel+'"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.2 15.2 4.3 4.3"/></svg></button>'+
      '<input type="search" class="course-quick-input" id="course-search-input" name="q" aria-label="'+searchLabel+'" value="'+esc(scope.q)+'" placeholder="'+searchLabel+'…" maxlength="100" enterkeyhint="search" autocomplete="off" autocapitalize="none" spellcheck="false" aria-controls="course-suggestions">'+
      '<button class="course-quick-clear" type="button" id="course-search-clear" aria-label="'+clearLabel+'" title="'+clearLabel+' (Esc)" aria-keyshortcuts="Escape"'+(!scope.q?' hidden':'')+'><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="m7 7 10 10m0-10L7 17"/></svg><kbd aria-hidden="true">Esc</kbd></button></div>'+
      '<ul id="course-suggestions" class="search-suggestions" aria-label="'+tr('Suggestions','Suggerimenti')+'" hidden></ul></form>'+
      '<div class="search-filters" id="course-search-filters"></div><p id="course-search-status" class="search-muted" aria-live="polite"></p><div class="search-result-layout" id="course-search-results"></div>';
  }
  function chips(tags,lessons,current=scope){
    return '<div class="search-tags">'+[...(tags||[]).slice(0,6).map(tag=>
      '<a class="search-chip search-tag-'+esc(tag)+'" href="'+esc(searchHref({...current,tag:current.tag===tag?'':tag},mode,kind))+'"'+(current.tag===tag?' aria-current="true"':'')+'>'+esc(tagName(tag))+'</a>'),
      ...(lessons||[]).slice(0,6).map(lesson=>'<a class="search-chip" href="'+esc(searchHref({...current,lesson:current.lesson===lesson?'':lesson},mode,kind))+'"'+(current.lesson===lesson?' aria-current="true"':'')+'>'+tr('Lesson','Lezione')+' '+esc(lesson)+'</a>')].join('')+'</div>';
  }
  function modePicker(nextScope){
    const links=modes.map(id=>'<option value="'+id+'"'+(id===mode?' selected':'')+'>'+label(modeNames[id])+'</option>').join('');
    return '<form class="search-mode-form" data-study-scope="'+esc(JSON.stringify(nextScope))+'"><span>'+tr('Study mode','Modalità di studio')+'</span>'+
      ' <div class="search-actions"><select name="mode" aria-label="'+tr('Study mode','Modalità di studio')+'">'+links+'</select>'+
      '<button type="submit" class="search-button">'+tr('View Results','Vedi i risultati')+'</button></div></form>';
  }
  function readInput(){return by('course-search-input').value.trim();}
  function liveSuggestions(){
    const query=readInput(), out=by('course-suggestions');
    by('course-search-clear').hidden=!by('course-search-input').value;
    const rows=index?suggest(query,index.suggestions).slice(0,6):[];
    out.hidden=!rows.length || query===scope.q&&(scope.lemma||scope.topic||scope.lesson);
    out.innerHTML=out.hidden?'':rows.map((row,i)=>{
      const form=row.exact;
      const title=form&&normalise(form.text)!==normalise(row.title)?form.text+' · '+row.title:row.title;
      const detail=[form?.person,row.detail||row.aliases?.[0],...(row.tags||[]).filter(tag=>['verbs','irregular','regular'].includes(tag)).map(tagName)].filter(Boolean).join(' · ');
      const otherForms=form?row.forms.filter(item=>item!==form).map(item=>item.text).join(', '):'';
      return '<li><button type="button" class="search-button" data-suggestion="'+i+'"><span>'+esc(title)+'</span><small>'+esc(detail)+'</small>'+
        (otherForms?'<small class="search-suggest-forms" lang="it">'+esc(otherForms)+'</small>':'')+'</button></li>';
    }).join('');
    return out.hidden?[]:rows;
  }
  function shownRows(){
    return index.records.map(row=>({row,score:matchRecord(row,scope,index.verbs)})).filter(item=>item.score>0)
      .sort((a,b)=>b.score-a.score).map(item=>item.row);
  }
  function lemmaCard(verb,exact){
    const selected={...scope,lemma:verb.title,topic:''};
    const forms=[...verb.forms].sort((a,b)=>Number(b===exact)-Number(a===exact));
    const examples=verb.examples.filter(item=>matchRecord({title:item.italian}, {q:exact?.text||verb.title}, [])>=65);
    const first=examples.find(item=>item.id?.endsWith('28-1')) || examples[0] || verb.examples[0];
    return '<article class="search-result-card"><p class="search-kicker">'+tr('Word family','Famiglia di parole')+'</p><h2 lang="it">'+esc(verb.title)+'</h2>'+
      '<p>'+esc(verb.aliases[0])+'</p>'+chips(verb.tags,verb.lessons,selected)+
      (exact?'<p><strong lang="it">'+esc(exact.text)+'</strong> · '+esc(exact.person)+' · '+tr('present tense','presente')+'</p>':'')+
      (first?'<p><span lang="it">'+esc(first.italian)+'</span> · <span lang="en">'+esc(first.english)+'</span></p>':'')+
      '<details'+(expanded?' open':'')+' data-word-family><summary>'+tr('Conjugations and study modes','Coniugazioni e modalità di studio')+'</summary>'+ 
      '<div class="search-forms">'+forms.map(form=>'<a class="search-chip'+(form===exact?' search-form-exact':'')+'" href="'+esc(searchHref({...selected,q:form.text},mode,kind))+'"><small lang="it">'+esc(form.person)+'</small> <b lang="it">'+esc(form.text)+'</b></a>').join('')+'</div>'+modePicker(selected)+'</details></article>';
  }
  function practiceSection(rows,isMode=false){
    const byTopic=new Map();
    for(const row of rows.filter(item=>item.question)){
      const group=byTopic.get(row.topic)||[];group.push(row);byTopic.set(row.topic,group);
    }
    if(!byTopic.size)return '';
    return [...byTopic].map(([topic,questions])=>{
      const next={...scope,topic};
      const action=isMode?'<a class="search-button primary" href="'+esc(targetedHref(scope,topic,mode))+'">'+tr('Start Session','Inizia la sessione')+'</a>':modePicker(next);
      return '<section class="search-result-section"><h2>'+esc(questions[0].topicTitle)+'</h2><p class="search-muted">'+questions.length+' '+tr(questions.length===1?'question':'questions',questions.length===1?'domanda':'domande')+'</p>'+
        '<ol class="search-list">'+questions.slice(0,previewSize).map(row=>'<li><strong>'+esc((tr('',row.titleIt)||row.title))+'</strong><p>'+esc(row.snippet)+'</p></li>').join('')+
        '</ol>'+(questions.length>previewSize?more(): '')+action+'</section>';
    }).join('');
  }
  function more(){return '<button class="search-button" type="button" data-more>'+tr('Show More','Mostra altri')+'</button>';}
  function linkSection(type,rows){
    if(!rows.length)return '';
    return '<section class="search-result-section"><h2>'+label(kinds[type])+' <small class="search-muted">('+rows.length+')</small></h2>'+
      '<ul class="search-list">'+rows.slice(0,previewSize).map(row=>
        '<li><a href="'+esc(row.href)+'">'+esc(tr('',row.titleIt)||row.title)+'</a>'+
        (row.detail||row.snippet?'<p class="search-muted">'+esc([row.detail,row.snippet].filter(Boolean).join(' · ').slice(0,220))+'</p>':'')+
        (type==='lessons'?'<a class="search-browser-link" href="'+esc(searchHref({lesson:row.lessons[0]},'all'))+'">'+tr('Practise This Lesson','Esercitati su questa lezione')+'</a>':'')+'</li>').join('')+'</ul>'+
        (rows.length>previewSize?more():'')+'</section>';
  }
  function render(){
    const filters=by('course-search-filters'), output=by('course-search-results'), status=by('course-search-status');
    if(!index){
      status.textContent=tr('Loading the course index…','Caricamento dell’indice…');
      return;
    }
    const hasScope=Object.values(scope).some(Boolean);
    const qualifier=[scope.lemma||scope.q,scope.tag&&tagName(scope.tag),scope.lesson&&tr('Lesson ','Lezione ')+scope.lesson,
      scope.topic&&index.suggestions.find(row=>row.scope.topic===scope.topic)?.title].filter(Boolean).join(' · ');
    filters.innerHTML=mode?'<a class="search-chip" href="'+esc(searchHref(scope))+'">'+tr('All Search Results','Tutti i risultati')+'</a><span class="search-muted">'+label(modeNames[mode])+'</span>':
      [['',tr('Everything','Tutto')],...Object.entries(kinds).map(([id,n])=>[id,label(n)])].map(([id,name])=>
        '<a class="search-chip" href="'+esc(searchHref(scope,'',id))+'"'+(id===kind?' aria-current="page"':'')+'>'+name+'</a>').join('');
    if(!hasScope&&!mode&&!kind){
      status.textContent=index.incomplete?tr('Some course material is temporarily unavailable.','Parte del materiale non è disponibile.'):'';
      const browse=key=>index.suggestions.filter(item=>item.scope[key]).map(item=>'<a class="search-chip" href="'+esc(searchHref(item.scope))+'">'+
        esc(key==='lesson'?tr('Lesson ','Lezione ')+item.scope.lesson:item.title)+'</a>').join('');
      output.innerHTML='<section class="search-result-card"><h2>'+tr('Browse by Lesson','Sfoglia per lezione')+'</h2><div class="search-tags">'+browse('lesson')+
        '</div></section><section class="search-result-card"><h2>'+tr('Browse Practice Topics','Sfoglia gli argomenti')+'</h2><div class="search-tags">'+browse('topic')+'</div></section>';
      return;
    }
    const rows=shownRows();
    const suggestions=suggest(scope.q,index.suggestions);
    const verb=scope.lemma?index.verbs.find(item=>item.title===scope.lemma):suggestions.find(item=>item.scope.lemma&&item.score>=65);
    const exact=verb?.forms?.find(item=>normalise(item.text)===normalise(scope.q));
    const drills=!mode&&(!kind||kind==='practice')&&!scope.lesson&&!scope.tag&&!scope.topic?worksheets(scope.q||scope.lemma):[];
    const drillList=drills.length?'<section class="search-result-card"><h2>'+tr('Verb Practice','Esercizi sui verbi')+'</h2><div class="search-forms">'+drills.map(item=>'<a class="search-chip" href="'+esc(item.href)+'">'+esc(item.title)+' · '+esc(item.detail)+'</a>').join('')+'</div></section>':'';
    const visible=mode==='reference'?rows.filter(row=>row.kind==='reference'):mode?eligibleForMode(rows.filter(row=>row.kind==='practice'&&row.question),mode):
      kind?rows.filter(row=>row.kind===kind):rows;
    status.textContent=(qualifier?qualifier+' · ':'')+(visible.length+drills.length?(visible.length+drills.length)+' '+tr('matches','risultati'):tr('No matching course material in this view.','Nessun materiale corrispondente in questa vista.'))+
      (index.incomplete?' '+tr('Some course material is temporarily unavailable.','Parte del materiale non è disponibile.'):'');
    const picker=mode?'<section class="search-result-card"><h2>'+label(modeNames[mode])+'</h2>'+
      (mode!=='reference'?'<p class="search-muted">'+(mode==='all'?tr('Work through every listed written question in this topic. Resume where you left off.','Completa tutte le domande scritte elencate e riprendi da dove eri.'):
        mode==='shuffle'?tr('Eight questions per round where the bank allows.','Otto domande per turno se disponibili.'):
        tr('Uses your saved written practice history in this browser.','Usa la cronologia salvata in questo browser.'))+'</p>':'')+modePicker(scope)+'</section>':'';
    const empty=!visible.length&&!drills.length&&!mode?'<p class="search-muted">'+tr('Try a shorter form, a different meaning or remove a filter.','Prova una forma più breve, un altro significato o rimuovi un filtro.')+'</p>':'';
    const clear=hasScope?'<a class="search-browser-link" href="'+esc(searchHref())+'">'+tr('Clear Search and Filters','Cancella ricerca e filtri')+'</a>':'';
    output.innerHTML=picker+drillList+(!mode&&verb&&(kind===''||kind==='reference')?lemmaCard(verb,exact):'')+
      (!mode&&hasScope&&!verb?'<section class="search-result-card">'+modePicker(scope)+'</section>':'')+
      empty+(mode&&mode!=='reference'?practiceSection(visible,true):
        Object.keys(kinds).map(type=>type==='practice'?practiceSection(visible):linkSection(type,visible.filter(row=>row.kind===type))).join(''))+clear;
  }
  function navigate(next,nextMode='',nextKind=''){
    history.pushState(null,'',searchHref(next,nextMode,nextKind));
    ({scope,mode,kind}=fromUrl());
    previewSize=12;
    by('course-search-input').value=scope.q;
    by('course-search-clear').hidden=!scope.q;
    by('course-suggestions').hidden=true;
    render();
  }
  host.addEventListener('input',event=>{if(event.target.id==='course-search-input')liveSuggestions();},{signal});
  host.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&(event.target.closest('#course-search-form'))&&!event.isComposing){
      event.preventDefault();navigate({});by('course-search-input').focus({preventScroll:true});return;
    }
    if(!['ArrowDown','ArrowUp'].includes(event.key)||by('course-suggestions').hidden)return;
    if(event.target.id!=='course-search-input'&&!event.target.closest('[data-suggestion]'))return;
    const buttons=[...host.querySelectorAll('[data-suggestion]')];
    const i=buttons.indexOf(document.activeElement)+(event.key==='ArrowDown'?1:-1);
    event.preventDefault();(buttons[i]||by('course-search-input')).focus();
  },{signal});
  host.addEventListener('click',event=>{
    if(event.target.closest('#course-search-clear')){navigate({});by('course-search-input').focus({preventScroll:true});return;}
    const suggestion=event.target.closest('[data-suggestion]');
    if(suggestion){
      const q=readInput(),chosen=suggest(q,index.suggestions)[Number(suggestion.dataset.suggestion)];
      if(chosen){navigate({q,...chosen.scope});by('course-search-input').focus();}
    }
    if(event.target.closest('[data-more]')){previewSize+=12;render();host.querySelector('[data-more]')?.focus();}
  },{signal});
  host.addEventListener('toggle',event=>{if(event.target.matches('[data-word-family]'))expanded=event.target.open;},{capture:true,signal});
  host.addEventListener('submit',event=>{
    event.preventDefault();
    if(event.target.id==='course-search-form'){
      const q=readInput(), lesson=normalise(q).match(/^(?:lesson|lezione) (\d+)$/)?.[1];
      navigate(lesson?{lesson}:{q});return;
    }
    if(event.target.matches('[data-study-scope]')){
      const selected=new FormData(event.target).get('mode');
      const url=searchHref(JSON.parse(event.target.dataset.studyScope),selected);
      location.assign(url);
    }
  },{signal});
  window.addEventListener('popstate',()=>{
    if(new URLSearchParams(location.search).get('page')!=='search')return;
    ({scope,mode,kind}=fromUrl());by('course-search-input').value=scope.q;by('course-search-clear').hidden=!scope.q;by('course-suggestions').hidden=true;render();
  },{signal});
  window.addEventListener('italian-interface-language-changed',()=>{frame();render();},{signal});
  frame();render();
  try{index=await loadCourseIndex();if(!signal.aborted){render();liveSuggestions();}}
  catch(error){if(!signal.aborted)by('course-search-status').textContent=tr('Search could not load. Reload to try again.','Impossibile caricare la ricerca. Ricarica la pagina.');console.error(error);}
}
