import {buildLibraryCatalogue} from './library-catalogue-model.js?v=20261202library1';
import {mountCatalogueFilters,catalogueFiltersFromUrl,withCatalogueFilters} from './catalogue-filters.js?v=20261202library1';
import {renderTopicTags,renderSemesterLabel} from './study-topic-tags.js?v=20261202library1';

/* Presentation only: canonical worksheets, saved rounds and homework keys stay in the library. */
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const locale=()=>window.ItalianUI?.language==='it'?'it':'en';
const words=(en,it)=>locale()==='it'?it:en;
const icons={
 lessons:'<path d="M4 4h16v16H4zM8 4v16M11 8h6M11 12h6M11 16h4"/>',
 topics:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 reference:'<path d="M12 5v15M12 5C9 3 5 3 2 4v15c3-1 7-1 10 1 3-2 7-2 10-1V4c-3-1-7-1-10 1Z"/>',
 practice:'<path d="m9 4 11 8-11 8V4Z"/>'
};
let controller;

function mount(){
 const library=window.ItalianStudyLibrary, context=window.ItalianStudyContext;
 const host=document.getElementById('studySheets');
 if(!library?.catalogue||!context?.libraryPage||!host||host.querySelector('[data-library-catalogue-ready]'))return;
 controller?.abort();controller=new AbortController();const {signal}=controller;
 const {pair}=library, api=library.catalogue, sets=library.sets();
 const catalogue=buildLibraryCatalogue(library.map,sets);
 const selectedLesson=catalogue.lessons.find(record=>record.id===context.lesson);
 const browse=context.browse==='topic'?'topic':'lesson';
 let filters=catalogueFiltersFromUrl(location.href);
 // The selected lesson is already an explicit scope. Do not apply a second lesson filter.
 if(selectedLesson){filters={...filters,semester:'',lesson:''};history.replaceState(history.state,'',withCatalogueFilters(location.href,filters));}
 let records=browse==='lesson'&&!selectedLesson?catalogue.lessons:
  selectedLesson?selectedLesson.topicIds.map(id=>catalogue.topics.find(topic=>topic.id===id)).filter(Boolean):catalogue.topics;
 if(selectedLesson)records=records.map(record=>({...record,courses:selectedLesson.courses,
  setIds:api.topicSets(record.topic,selectedLesson.id)}));
 if(selectedLesson)records.push(...selectedLesson.extraSetIds.filter(id=>sets[id]).map(id=>{
  const set=sets[id],related=catalogue.topics.filter(topic=>topic.setIds.includes(id));
  return {id:'extra:'+id,titleEn:set.title,titleIt:set.it,courses:selectedLesson.courses,
   tags:[...new Set(related.flatMap(topic=>topic.tags))],setIds:[id],extra:true,standaloneSet:id,
   searchText:[id,set.title,set.it,...related.flatMap(topic=>[topic.titleEn,topic.titleIt])].join(' ')};
 }));
 const linkForLesson=id=>api.libraryURL(id,'lesson');
 const title=record=>pair(record.titleEn,record.titleIt);
 const number=record=>record.courses[0]?.lessons[0]??record.id.replace(/^L/,'');
 const svg=id=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+icons[id]+'</svg>';
 const navLink=(id,en,it,url,current=false)=>'<a class="library-nav-link" data-library-view="'+id+'" href="'+esc(url)+'"'+(current?' aria-current="page"':'')+'>'+svg(id)+pair(en,it)+'</a>';
 const heading=(en,it)=>'<h2 class="library-section-heading">'+pair(en,it)+'</h2>';
 const lessonPicker=selectedLesson?'<label class="library-lesson-picker" for="libraryLessonPicker">'+pair('Lesson','Lezione')+'<select id="libraryLessonPicker" data-ui-managed-locale></select></label>':'';
 const sidebar='<aside class="library-catalogue-sidebar"><h2>'+pair('Study Sheets','Schede Di Studio')+'</h2><nav class="library-catalogue-nav" aria-label="'+esc(words('Study Sheets Navigation','Navigazione Delle Schede'))+'">'+
  navLink('lessons','By Lesson','Per Lezione',api.libraryURL(null,'lesson'),browse==='lesson')+
  navLink('topics','By Topic','Per Argomento',api.libraryURL(null,'topic'),browse==='topic')+'</nav>'+lessonPicker+
  '<hr><nav class="library-catalogue-nav" aria-label="'+esc(words('Related Study Tools','Strumenti Di Studio Collegati'))+'">'+
  navLink('reference','Reference Sheets','Schede Di Riferimento','../?page=today&tab=practice&reference=all')+
  navLink('practice','Practice Topics','Argomenti Di Esercizio','../?page=today&tab=practice')+'</nav></aside>';
 let lessonHeader='';
 if(selectedLesson){
  const first=records.find(record=>!record.standaloneSet&&record.setIds.some(id=>library.stats(id).done<library.stats(id).total))||records[0];
  lessonHeader='<header class="library-lesson-header"><p class="eyebrow">'+pair('Lesson '+number(selectedLesson),'Lezione '+number(selectedLesson))+'</p><h2>'+title(selectedLesson)+'</h2><div class="library-actions">'+
   (first?.topic?'<a class="library-primary" href="'+esc(library.href(api.chooseSet(first.topic,selectedLesson.id),selectedLesson.id,first.id,'lesson'))+'">'+pair('Continue Study','Continua Lo Studio')+'</a>':'')+
   '<a href="../?page=card&amp;lesson='+esc(selectedLesson.id)+'">'+pair('Lesson Flashcards','Carte Della Lezione')+'</a></div></header>';
 }
 host.innerHTML='<div class="library-view library-catalogue-shell" data-library-ready data-library-catalogue-ready>'+sidebar+
  '<section class="library-catalogue-main'+(selectedLesson?' library-lesson-detail':'')+'">'+lessonHeader+
  (selectedLesson?'<div id="libraryHomework"></div>':'')+
  '<div id="libraryCatalogueFilters"></div><div id="libraryCatalogueResults"></div></section></div>';
 document.body.classList.add('library-catalogue-enabled');
 const resultHost=host.querySelector('#libraryCatalogueResults');
 const filterHost=host.querySelector('#libraryCatalogueFilters');
 let filterControls;

 function metadata(record,ids,dated=false){
  const date=dated?'<time datetime="'+esc(record.lesson.date)+'" data-library-date="'+esc(record.lesson.date)+'"></time>':'';
  return '<div class="library-card-meta">'+date+'<p>'+pair(ids.length+' '+(ids.length===1?'Worksheet':'Worksheets'),ids.length+' '+(ids.length===1?'Scheda':'Schede'))+'</p><p>'+api.progress(ids)+'</p></div>';
 }
 function card(record,ids,target,attribute,actions,dated=false){
  return '<article class="library-catalogue-card" data-library-record="'+esc(record.id)+'"><div class="library-card-heading"><h3><a '+attribute+' href="'+esc(target)+'">'+title(record)+'</a></h3>'+renderSemesterLabel(record.id,record)+'</div><div class="library-card-tags">'+renderTopicTags(record.id,{...record,tags:record.displayTags||record.tags,showSemester:false})+'</div>'+metadata(record,ids,dated)+'<div class="library-card-actions">'+actions+'</div></article>';
 }
 function lessonCard(record){
  const target=linkForLesson(record.id);
  const ids=record.mainSetIds||record.topicIds.flatMap(id=>api.topicSets(catalogue.topics.find(topic=>topic.id===id).topic,record.id));
  return card(record,[...new Set(ids)],target,'data-library-lesson="'+esc(record.id)+'"',
   '<a class="library-card-primary" href="'+esc(target)+'">'+pair('Open Lesson','Apri La Lezione')+'</a>',true);
 }
 function topicLesson(record){
  if(selectedLesson)return selectedLesson.id;
  if(!filters.lesson)return null;
  const matches=catalogue.lessons.filter(lesson=>lesson.topicIds.includes(record.id)&&lesson.courses.some(course=>
   (!filters.semester||course.semester===Number(filters.semester))&&course.lessons.includes(Number(filters.lesson))));
  return matches.length===1?matches[0].id:null;
 }
 function worksheetChoices(record,ids,lessonId){
  if(ids.length<2)return '';
  return '<details class="library-worksheet-choices"><summary>'+pair('Choose A Worksheet','Scegli Una Scheda')+'</summary><ul>'+ids.map(id=>'<li><a href="'+esc(library.href(id,lessonId,record.id,browse))+'">'+pair(sets[id].title,sets[id].it)+'</a></li>').join('')+'</ul></details>';
 }
 function topicCard(record){
  const lessonId=topicLesson(record), ids=api.topicSets(record.topic,lessonId);
  const target=library.href(api.chooseSet(record.topic,lessonId),lessonId,record.id,browse);
  return card(record,ids,target,'data-library-topic="'+esc(record.id)+'"',
   '<a class="library-card-primary" href="'+esc(target)+'">'+pair('Open Worksheet','Apri La Scheda')+'</a>'+worksheetChoices(record,ids,lessonId));
 }
 function extraSetCard(id){
  const set=sets[id];if(!set)return '';
  const related=catalogue.topics.filter(topic=>topic.setIds.includes(id));
  const record={id,titleEn:set.title,titleIt:set.it,courses:selectedLesson.courses,tags:[...new Set(related.flatMap(topic=>topic.tags))]};
  const target=library.href(id,selectedLesson.id,null,browse);
  return card(record,[id],target,'', '<a class="library-card-primary" href="'+esc(target)+'">'+pair('Open Worksheet','Apri La Scheda')+'</a>');
 }
 function renderResults(matches){
  if(browse==='lesson'&&!selectedLesson){
   resultHost.innerHTML=(matches.length?heading('Choose A Lesson','Scegli Una Lezione'):'')+'<div class="library-catalogue-grid">'+matches.map(lessonCard).join('')+'</div>';
  }else if(selectedLesson){
   const main=matches.filter(record=>!record.extra),extra=matches.filter(record=>record.extra);
   resultHost.innerHTML=(main.length?heading('Study Sheets','Schede Di Studio'):'')+'<div class="library-catalogue-grid">'+main.map(topicCard).join('')+'</div>'+
    (extra.length?'<details class="library-extras"><summary>'+pair('Extra Practice','Esercizi Aggiuntivi')+' <span class="library-extra-count">('+extra.length+')</span></summary><div class="library-catalogue-grid">'+extra.map(record=>record.standaloneSet?extraSetCard(record.standaloneSet):topicCard(record)).join('')+'</div></details>':'');
  }else{
   resultHost.innerHTML=catalogue.categories.map(category=>{
    const group=matches.filter(record=>record.category===category.id);
    return '<section class="library-topic-section" id="topic-'+esc(category.id)+'"'+(group.length?'':' hidden')+'>'+heading(category.en,category.it)+'<div class="library-catalogue-grid">'+group.map(topicCard).join('')+'</div></section>';
   }).join('');
  }
  updateDates();updateViewLinks();window.ItalianUI?.refresh();
 }
 function updateViewLinks(){
  host.querySelector('[data-library-view="lessons"]').href=api.libraryURL(null,'lesson');
  host.querySelector('[data-library-view="topics"]').href=api.libraryURL(null,'topic');
 }
 function updateDates(){
  for(const time of host.querySelectorAll('[data-library-date]'))time.innerHTML=pair(
   new Date(time.dataset.libraryDate+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}),
   new Date(time.dataset.libraryDate+'T12:00:00Z').toLocaleDateString('it-IT',{day:'numeric',month:'short',year:'numeric'}));
 }
 function updatePicker(){
  const picker=host.querySelector('#libraryLessonPicker');if(!picker)return;
  picker.innerHTML=catalogue.lessons.map(record=>'<option data-library-lesson="'+esc(record.id)+'" value="'+esc(record.id)+'"'+(record.id===selectedLesson.id?' selected':'')+'>'+esc(words('Lesson ','Lezione ')+number(record)+' · '+(locale()==='it'?record.titleIt:record.titleEn))+'</option>').join('');
 }
 function updateHomeworkCount(){
  const wrapper=host.querySelector('.library-homework-disclosure');if(!wrapper)return;
  const items=[...wrapper.querySelectorAll('[data-homework-item]')];
  wrapper.querySelector('[data-homework-count]').innerHTML=pair(items.filter(item=>item.checked).length+' / '+items.length+' Done',items.filter(item=>item.checked).length+' / '+items.length+' Completati');
 }
 if(selectedLesson){
  const markup=api.homeworkMarkup(selectedLesson.id);
  host.querySelector('#libraryHomework').innerHTML=markup?'<details class="library-homework-disclosure"><summary>'+pair('Homework Checklist','Compiti Da Completare')+'<span class="library-homework-count" data-homework-count></span></summary>'+markup+'</details>':'';
  host.querySelector('#libraryHomework').addEventListener('change',event=>{
   const input=event.target.closest('[data-homework-item]');if(!input)return;
   try{const saved=JSON.parse(localStorage.getItem('italianHomeworkChecklist.v1')||'{}');saved[input.dataset.homeworkItem]=input.checked;localStorage.setItem('italianHomeworkChecklist.v1',JSON.stringify(saved));}catch(_){}
   updateHomeworkCount();
  },{signal});
  updateHomeworkCount();updatePicker();
  host.querySelector('#libraryLessonPicker').addEventListener('change',event=>{
   const target=new URL(linkForLesson(event.target.value),location.href);
   target.searchParams.delete('courseLesson');target.searchParams.delete('semester');
   location.assign(target.pathname+target.search);
  },{signal});
 }
 filterControls=mountCatalogueFilters(filterHost,{kind:browse==='lesson'&&!selectedLesson?'lessons':'topics',items:records,filters,signal,showCourses:!selectedLesson,onChange:next=>{
  filters=next;
  history.replaceState(history.state,'',withCatalogueFilters(location.href,filters));
  context.library=api.libraryURL(selectedLesson?.id,browse);
  renderResults(filterControls.update({filters}));
 }});
 renderResults(filterControls.update({filters}));
 window.addEventListener('italian-interface-language-changed',()=>{
  updatePicker();
  host.querySelector('.library-catalogue-nav').setAttribute('aria-label',words('Study Sheets Navigation','Navigazione Delle Schede'));
  host.querySelectorAll('.library-catalogue-nav')[1].setAttribute('aria-label',words('Related Study Tools','Strumenti Di Studio Collegati'));
 },{signal});
 window.addEventListener('popstate',()=>{filters=catalogueFiltersFromUrl(location.href);renderResults(filterControls.update({filters}));},{signal});
 window.ItalianCourseBoot?.ready();
}
window.addEventListener('italian-library-ready',mount);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
