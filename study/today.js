import {renderTagKey} from './study-topic-tags.js?v=20261202navigation';
import {catalogueFiltersFromUrl,withCatalogueFilters} from './catalogue-filters.js?v=20261202filters1';
/* Today is an accessible shell around the existing Focus and Practice experiences.
 * Their individual storage keys, canonical IDs and Anki data are unchanged. */
export function mountPractice(main, signal) {
  const panel=main.querySelector('#todayPanel');
  const buttons=[...main.querySelectorAll('[data-today-nav]')];
  const navHrefs=new Map(buttons.map(button=>[button,button.getAttribute('href')]));
  main.querySelector('#today-tag-key').innerHTML=renderTagKey();
  const ROOT=new URL('../',import.meta.url);
  const templates=new Map();
  const modules=new Map();
  let activeTab='',innerAbort=null,request=0;
  const selected=()=>{
    const value=new URL(location.href).searchParams.get('tab');
    return value==='practice'?'practice':'focus';
  };
  async function resource(tab){
    if(!templates.has(tab)){
      const page=tab==='focus'?'daily-focus':'daily-practice';
      const response=await fetch(new URL('study/'+page+'.html?v=20261202disclosures1',ROOT));
      if(!response.ok)throw Error('Cannot load this practice view.');
      const doc=new DOMParser().parseFromString(await response.text(),'text/html');
      const node=doc.querySelector('main.course-practice');
      if(!node)throw Error('The practice view is missing.');
      templates.set(tab,node);
    }
    if(!modules.has(tab)){
      const page=tab==='focus'?'daily-focus':'daily-practice';
      modules.set(tab,import(new URL('study/'+page+'.js?v=20261202disclosures1',ROOT).href));
    }
    return {node:document.importNode(templates.get(tab),true),module:await modules.get(tab)};
  }
  function paint(tab){
    const route=tab==='focus'?'focus':new URL(location.href).searchParams.has('reference')?'references':'topics';
    for(const button of buttons){
      button.href=withCatalogueFilters(navHrefs.get(button),catalogueFiltersFromUrl(location.href));
      const on=button.dataset.todayNav===route;
      if(on)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');
    }
    panel.setAttribute('aria-labelledby',buttons.find(button=>button.dataset.todayNav===route).id);
  }
  async function show(tab,push=true){
    if(signal.aborted)return;
    if(tab!== 'focus' && tab!=='practice')tab='focus';
    paint(tab);
    if(activeTab===tab)return;
    if(innerAbort)innerAbort.abort(); // Focus autosaves unfinished work on abort.
    innerAbort=new AbortController();
    const current=++request;activeTab=tab;paint(tab);
    panel.setAttribute('aria-busy','true');
    panel.innerHTML='<p role="status">Loading practice...</p>';
    try{
      const {node,module}=await resource(tab);
      if(signal.aborted || innerAbort.signal.aborted || current!==request)return;
      // Replace only the activity, never the Today header or the tab navigation.
      const body=document.createElement('div');
      body.className=node.className;
      body.lang=node.lang;
      for(const attribute of ['data-ui-managed-locale'])if(node.hasAttribute(attribute))body.setAttribute(attribute,node.getAttribute(attribute));
      body.innerHTML=node.innerHTML;
      panel.replaceChildren(body);
      panel.removeAttribute('aria-busy');
      const result=module.mountPractice(body,innerAbort.signal);
      if(result?.then)await result;
      if(signal.aborted || innerAbort.signal.aborted)return;
      window.ItalianUI?.refresh();
    }catch(error){
      if(signal.aborted || innerAbort.signal.aborted)return;
      panel.removeAttribute('aria-busy');
      console.error('Today tab failed',error);
      const message=document.createElement('p');message.textContent='This practice view could not be opened. Your saved work is unchanged.';
      const retry=document.createElement('button');retry.textContent='Try again';retry.type='button';
      retry.addEventListener('click',()=>{activeTab='';show(tab,false);},{once:true});
      panel.replaceChildren(message,retry);
    }
  }
  main.addEventListener('click',event=>{
    const button=event.target.closest('[data-today-nav]');
    if(!button||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    if(new URL(button.href).href===location.href)return;
    history.pushState({},'',button.getAttribute('href'));
    window.dispatchEvent(new PopStateEvent('popstate'));
  },{signal});
  main.addEventListener('italian-practice-location-changed',()=>paint(selected()),{signal});
  window.addEventListener('popstate',()=>show(selected(),false),{signal});
  signal.addEventListener('abort',()=>{++request;innerAbort?.abort();},{once:true});
  show(selected(),false);
}
