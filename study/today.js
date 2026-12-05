import {mountTodayNavigation} from './today-navigation.js?v=20261202flashcards1';
/* Today is an accessible shell around the existing Focus and Practice experiences.
 * Their individual storage keys, canonical IDs and Anki data are unchanged. */
export function mountPractice(main, signal) {
  const panel=main.querySelector('#todayPanel');
  const navigation=mountTodayNavigation(main,signal);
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
      const response=await fetch(new URL('study/'+page+'.html?v=20261202practicequality1',ROOT));
      if(!response.ok)throw Error('Cannot load this practice view.');
      const doc=new DOMParser().parseFromString(await response.text(),'text/html');
      const node=doc.querySelector('main.course-practice');
      if(!node)throw Error('The practice view is missing.');
      templates.set(tab,node);
    }
    if(!modules.has(tab)){
      const page=tab==='focus'?'daily-focus':'daily-practice';
      modules.set(tab,import(new URL('study/'+page+'.js?v='+(tab==='practice'?'20261204coursesearch1':'20261202selfcontained2'),ROOT).href));
    }
    return {node:document.importNode(templates.get(tab),true),module:await modules.get(tab)};
  }
  async function show(tab,push=true){
    if(signal.aborted)return;
    if(tab!== 'focus' && tab!=='practice')tab='focus';
    navigation.paint();
    if(activeTab===tab)return;
    if(innerAbort)innerAbort.abort(); // Focus autosaves unfinished work on abort.
    innerAbort=new AbortController();
    const current=++request;activeTab=tab;navigation.paint();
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
  window.addEventListener('popstate',()=>show(selected(),false),{signal});
  signal.addEventListener('abort',()=>{++request;innerAbort?.abort();},{once:true});
  show(selected(),false);
}
