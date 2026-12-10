import {worksheets} from './verb-worksheet-model.js?v=1';
import {loadCourseIndex} from './course-search-index.js?v=2';
import {quickMaterials,normalise,suggest} from './course-search-model.mjs?v=2';
import {searchHref} from './practice-targeting.js?v=1';

const tr=(en,it)=>window.ItalianUI?.language==='it'?it:en;
const type={
  flashcards:['Flashcard','Carta'],study:['Study Sheet','Scheda di studio'],
  reference:['Reference Sheet','Scheda di riferimento'],lessons:['Lesson','Lezione'],
  activities:['Visual Exercise','Esercizio visivo'],practice:['Practice','Esercizio']
};
const text=value=>String(value??'').replaceAll('—',',');
const escape=value=>text(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cap=3;
let loading;
export function preload(){
  return loading||(loading=loadCourseIndex().catch(error=>{loading=null;throw error;}));
}
const tickets=new WeakMap();
export async function update(slot){
  const counter=(tickets.get(slot)||0)+1;
  tickets.set(slot,counter);
  const field=slot.querySelector('.course-quick-input');
  const output=slot.querySelector('[data-search-results]');
  const query=field.value.trim();
  const results=searchHref({q:query});
  if(!normalise(query)){slot.removeAttribute('data-matches');output.replaceChildren();return;}
  let index;
  try{index=await preload();}catch{}
  if(!slot.isConnected||tickets.get(slot)!==counter||field.value.trim()!==query)return;
  const suggestions=index?suggest(query,index.suggestions).slice(0,cap):[];
  const top=suggestions[0];
  const materials=index?quickMaterials(query,top,index.records,index.verbs):[];
  const suggestionsHtml=suggestions.map(row=>{
    const form=row.exact;
    const title=form&&normalise(form.text)!==normalise(row.title)?form.text+' · '+row.title:row.title;
    const detail=[row.detail||row.aliases?.[0],row.tags?.includes('verbs')&&tr('Verb','Verbo'),
      row.tags?.includes('irregular')&&tr('Irregular','Irregolare')].filter(Boolean).join(' · ');
    const forms=form?row.forms.filter(item=>item!==form).map(item=>item.text).join(', '):'';
    return '<li><a data-search-item class="course-quick-hit" href="'+escape(searchHref({q:query,...row.scope}))+'"><strong>'+escape(title)+'</strong>'+
      (detail?'<small>'+escape(detail)+'</small>':'')+(forms?'<small lang="it">'+escape(forms)+'</small>':'')+'</a></li>';
  }).join('');
  const materialsHtml=materials.map(row=>'<li><a data-search-item class="course-quick-hit course-quick-material" href="'+escape(row.href)+'">'+
    '<strong>'+escape(tr(row.title,row.titleIt||row.title))+'</strong><small>'+tr(...type[row.kind])+'</small></a></li>').join('');
  const practice=worksheets(query).slice(0,3).map(row=>'<li><a data-search-item class="course-quick-hit" href="'+escape(row.href)+'"><strong>'+escape(row.title)+'</strong><small>'+tr('Verb Practice','Esercizi sui verbi')+' · '+escape(row.detail)+'</small></a></li>').join('');
  output.innerHTML=(practice?'<ul aria-label="Verb Practice">'+practice+'</ul>':'')+(suggestionsHtml?'<ul aria-label="'+tr('Suggestions','Suggerimenti')+'">'+suggestionsHtml+'</ul>':'')+
    (materialsHtml?'<ul aria-label="'+tr('Related Materials','Materiali correlati')+'" data-related-materials>'+materialsHtml+'</ul>':'')+
    '<a class="course-quick-all" data-search-item href="'+escape(results)+'">'+tr('View All Results','Vedi tutti i risultati')+' <span aria-hidden="true">→</span></a>';
  slot.setAttribute('data-matches','');
}
