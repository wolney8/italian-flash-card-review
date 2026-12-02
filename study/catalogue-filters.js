import {filterItems, filterOptions, normaliseFilters} from './catalogue-filter-model.js?v=20261202filters1';

const parameters = {query:'search',semester:'semester',lesson:'courseLesson',tag:'tag'};
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const copy = {
  filters:['Catalogue Filters','Filtri Del Catalogo'], semester:['Semester','Semestre'],
  lesson:['Lesson','Lezione'], search:['Search Topics And Tags','Cerca Argomenti E Tag'],
  tag:['Topic Or Tag','Argomento O Tag'], allSemesters:['All Semesters','Tutti I Semestri'],
  allLessons:['All Lessons','Tutte Le Lezioni'], allTags:['All Topics And Tags','Tutti Gli Argomenti E Tag'],
  placeholder:['e.g. articles, plural, L4','es. articoli, plurale, L4'],
  clear:['Clear Filters','Cancella I Filtri'], noTopics:['No Matching Topics','Nessun Argomento Corrispondente'],
  noReferences:['No Matching Reference Sheets','Nessuna Scheda Corrispondente'],
  noLessons:['No Matching Lessons','Nessuna Lezione Corrispondente'],
  noSheets:['No Matching Worksheets','Nessuna Scheda Corrispondente'],
  tryAgain:['Try another search or clear the filters.','Prova un’altra ricerca o cancella i filtri.']
};

export function catalogueFiltersFromUrl(href) {
  const query = new URL(href,'https://italian.invalid').searchParams;
  return normaliseFilters(Object.fromEntries(Object.entries(parameters).map(([key,param])=>[key,query.get(param)])));
}

export function withCatalogueFilters(href, filters) {
  const url = new URL(href,'https://italian.invalid');
  const selection = normaliseFilters(filters);
  for (const [key,param] of Object.entries(parameters)) {
    if (selection[key]) url.searchParams.set(param,selection[key]);
    else url.searchParams.delete(param);
  }
  return url.pathname+url.search+url.hash;
}

/** Shared, stable controls for topic and reference catalogues. */
export function mountCatalogueFilters(host, {kind='topics',items=[],filters={},onChange,signal,showCourses=true}={}) {
  let records=items, selection=normaliseFilters(filters);
  const language=()=>window.ItalianUI?.language==='it'?'it':'en';
  const t=key=>copy[key][language()==='it'?1:0];
  const translate=(source,locale)=>window.ItalianUI?.translate(source,locale) || source;
  const prefix=host.id;
  host.classList.add('catalogue-filters');
  host.setAttribute('data-ui-managed-locale','');
  host.innerHTML='<div class="catalogue-filter-controls">'+
    '<div class="catalogue-course-controls"'+(showCourses?'':' hidden')+'>'+
      '<label for="'+prefix+'-semester"><span data-filter-copy="semester"></span><select id="'+prefix+'-semester" data-catalogue-filter="semester"></select></label>'+
      '<label for="'+prefix+'-lesson"><span data-filter-copy="lesson"></span><select id="'+prefix+'-lesson" data-catalogue-filter="lesson"></select></label>'+
    '</div><div class="catalogue-search-controls">'+
      '<label for="'+prefix+'-query"><span data-filter-copy="search"></span><span class="catalogue-search-input"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg><input id="'+prefix+'-query" type="search" data-catalogue-filter="query" autocomplete="off" spellcheck="false"></span></label>'+
      '<label for="'+prefix+'-tag"><span data-filter-copy="tag"></span><select id="'+prefix+'-tag" data-catalogue-filter="tag"></select></label>'+
    '</div></div><div class="catalogue-filter-summary"><p data-filter-count role="status" aria-live="polite" aria-atomic="true"></p><button type="button" data-clear-catalogue data-filter-copy="clear" hidden></button></div>'+
    '<div class="catalogue-empty" data-filter-empty hidden><h3 data-filter-copy="'+({references:'noReferences',lessons:'noLessons',sheets:'noSheets'}[kind]||'noTopics')+'"></h3><p data-filter-copy="tryAgain"></p><button type="button" data-clear-catalogue data-filter-copy="clear"></button></div>';

  const field=name=>host.querySelector('[data-catalogue-filter="'+name+'"]');
  function setOptions(name, options, allLabel, fallback) {
    const select=field(name);
    const values=options.map(([value,label])=>[String(value),label]);
    if(selection[name]&&!values.some(([value])=>value===selection[name]))values.push([selection[name],fallback(selection[name])]);
    const html='<option value="">'+esc(allLabel)+'</option>'+values.map(([value,label])=>'<option value="'+esc(value)+'">'+esc(label)+'</option>').join('');
    if(select.innerHTML!==html)select.innerHTML=html;
    select.value=selection[name];
  }
  function update(next={}) {
    if(next.items)records=next.items;
    if(next.filters)selection=normaliseFilters(next.filters);
    host.setAttribute('aria-label',t('filters'));
    host.lang=language();
    for(const node of host.querySelectorAll('[data-filter-copy]'))node.textContent=t(node.dataset.filterCopy);
    const query=field('query');
    // Keep the actual input node, focus and caret while typing or changing language.
    if(query.value.trim()!==selection.query)query.value=selection.query;
    query.placeholder=t('placeholder');
    const options=filterOptions(records,selection);
    setOptions('semester',options.semesters.map(n=>[n,t('semester')+' '+n]),t('allSemesters'),n=>t('semester')+' '+n);
    setOptions('lesson',options.lessons.map(n=>[n,t('lesson')+' '+n]),t('allLessons'),n=>t('lesson')+' '+n);
    const tags=[...options.tags].sort((a,b)=>a[language()].localeCompare(b[language()],language()));
    setOptions('tag',tags.map(tag=>[tag.id,tag[language()]]),t('allTags'),tag=>tag);
    const matches=filterItems(records,selection,{translate});
    const units={references:['Reference Sheets','Schede Di Riferimento'],lessons:['Lessons','Lezioni'],sheets:['Worksheets','Schede Di Studio'],topics:['Topics','Argomenti']};
    const unit=(units[kind]||units.topics)[language()==='it'?1:0];
    host.querySelector('[data-filter-count]').textContent=matches.length+' '+(language()==='it'?'di':'of')+' '+records.length+' '+unit;
    host.querySelector('.catalogue-filter-summary [data-clear-catalogue]').hidden=!Object.values(selection).some(Boolean);
    host.querySelector('[data-filter-empty]').hidden=matches.length>0;
    return matches;
  }
  function change(key,value) {
    selection=normaliseFilters({...selection,[key]:value});
    if(key==='semester') {
      const options=filterOptions(records,selection);
      if(selection.lesson&&!options.lessons.includes(Number(selection.lesson)))selection.lesson='';
    }
    if(key==='semester'||key==='lesson') {
      const options=filterOptions(records,selection);
      if(selection.tag&&!options.tags.some(tag=>tag.id===selection.tag))selection.tag='';
    }
    onChange?.({...selection});
  }
  host.addEventListener('input',event=>{
    if(event.target.dataset.catalogueFilter==='query')change('query',event.target.value);
  },{signal});
  host.addEventListener('change',event=>{
    const key=event.target.dataset.catalogueFilter;
    if(key&&key!=='query')change(key,event.target.value);
  },{signal});
  host.addEventListener('click',event=>{
    if(!event.target.closest('[data-clear-catalogue]'))return;
    selection=normaliseFilters();
    onChange?.({...selection});
    field('query').focus({preventScroll:true});
  },{signal});
  window.addEventListener('italian-interface-language-changed',()=>update(),{signal});
  update();
  return {update};
}
