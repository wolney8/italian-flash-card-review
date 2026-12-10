/* The guided course owns navigation and theme. Practice activities supply the main content. */
(function () {
  'use strict';
  const base = new URL('.', document.currentScript.src);
  const pages = new Map([
    ['today','Today'],['verb-practice','Verb Practice'],
    ['search','Course Search'],
    ['daily-focus','Daily Focus'],
    ['daily-practice','Daily Practice'],
    ['visual-exercises','Visual exercises'],
    ['jobs-in-photos','Jobs in photographs'],
    ['articles-guide','Articles']
  ]);
  function articleDestination(source) {
    const url=new URL(source);
    const practice=url.searchParams.get('tab')==='practice'||/^#(?:ag-)?practice$/.test(url.hash);
    url.searchParams.set('page','today');url.searchParams.set('tab','practice');
    if(practice){url.searchParams.set('topic','articles');url.searchParams.delete('reference');}
    else{url.searchParams.set('reference','articles');url.searchParams.delete('topic');}
    if(/^#ag-/.test(url.hash)||url.hash==='#practice')url.hash='';
    return url;
  }
  const current = new URL(location.href);
  const alias = [...pages.keys()].find(page => {
    const path = new URL('study/'+page,base).pathname;
    return current.pathname === path || current.pathname === path+'.html' || current.pathname === path+'/';
  });
  if (alias) {
    const page = current.searchParams.get('page') || alias;
    const url = new URL(base);
    url.search = current.search;
    const old=page==='daily-focus'?'focus':page==='daily-practice'?'practice':null;
    url.searchParams.set('page',old?'today':page);
    if(old)url.searchParams.set('tab',old);
    if (page !== 'visual-exercises') {
      url.searchParams.delete('activity');
      url.searchParams.delete('round');
    }
    if (!pages.has(page)) url.searchParams.delete('sheetReturn');
    url.hash = current.hash;
    location.replace(page==='articles-guide'?articleDestination(url).href:url.href);
    return;
  }

  const previous=current.searchParams.get('page');
  if(previous==='articles-guide'){location.replace(articleDestination(current).href);return;}
  if(previous==='daily-focus'||previous==='daily-practice'){
    current.searchParams.set('page','today');
    current.searchParams.set('tab',previous==='daily-focus'?'focus':'practice');
    location.replace(current.href);
    return;
  }
  const templates = new Map();
  let controller;
  function unmount() {
    if (controller) controller.abort();
    controller = null;
  }
  function returnLink(main) {
    const link=main.querySelector('[data-back-to-sheet]');
    const value=new URL(location.href).searchParams.get('sheetReturn');
    if (!link || !value) return;
    let destination;
    try { destination=new URL(value,base); } catch { return; }
    const path=new URL('study/study-sheets',base).pathname;
    if (destination.origin !== base.origin || ![path,path+'.html'].includes(destination.pathname)) return;
    link.href=destination.href;
    link.textContent='Back to your study sheet';
    link.hidden=false;
  }
  async function template(page) {
    if (!templates.has(page)) {
      const revision=page==='today'?'?v=20261210verbs':['today','daily-practice','visual-exercises','jobs-in-photos'].includes(page)?'?v=20261202flashcards1':'';
      const response=await fetch(new URL('study/'+page+'.html'+revision,base));
      if (!response.ok) throw Error('Could not load practice page');
      const doc=new DOMParser().parseFromString(await response.text(),'text/html');
      const main=doc.querySelector('main.course-practice');
      if (!main) throw Error('Missing practice content');
      templates.set(page,main);
    }
    return document.importNode(templates.get(page),true);
  }
  async function mount(host,page,breadcrumb) {
    if(page==='articles-guide'){location.replace(articleDestination(location.href).href);return;}
    unmount();
    controller=new AbortController();
    const {signal}=controller;
    host.setAttribute('aria-busy','true');
    try {
      const revision=page==='verb-practice'?'20261210drills':['search','today','daily-practice'].includes(page)?'20261210verbs':['visual-exercises','jobs-in-photos'].includes(page)?'20261204smartshuffle1':'20261129phonetics1';
      const activity=['verb-practice','visual-exercises','jobs-in-photos'].includes(page);
      const [main,module,shell,navigation]=await Promise.all([
        template(page),import(new URL('study/'+page+'.js?v='+revision,base).href),
        activity?template('today'):null,
        activity?import(new URL('study/today-navigation.js?v=20261202flashcards1',base).href):null
      ]);
      if (signal.aborted || !host.isConnected) return;
      returnLink(main);
      let content=main;
      if(activity) {
        shell.classList.add('today-activity-page');
        shell.querySelector('.today-intro').remove();
        content=document.createElement('div');
        content.className=main.className;
        content.innerHTML=main.innerHTML;
        shell.querySelector('#todayPanel').replaceChildren(content);
        shell.insertAdjacentHTML('afterbegin',navigation.practiceActivityBreadcrumb(pages.get(page)));
        host.replaceChildren(shell);
        navigation.mountTodayNavigation(shell,signal);
      } else {
        main.insertAdjacentHTML('afterbegin',breadcrumb);
        host.replaceChildren(main);
      }
      if(page==='verb-practice'){
        shell.querySelectorAll('[data-today-nav]').forEach(a=>a.removeAttribute('aria-current'));
        shell.querySelector('#todayWorksheet')?.setAttribute('aria-current','page');
        shell.querySelector('#todayPanel').setAttribute('aria-labelledby','todayWorksheet');
      }
      module.mountPractice(content,signal);
      host.removeAttribute('aria-busy');
      window.ItalianUI?.refresh();
    } catch (error) {
      if (signal.aborted || !host.isConnected) return;
      console.error('Could not open practice activity',error);
      host.removeAttribute('aria-busy');
      const message=document.createElement('p');
      message.textContent='This exercise could not be loaded.';
      const retry=document.createElement('button');
      retry.type='button'; retry.textContent='Try again';
      retry.addEventListener('click',() => mount(host,page,breadcrumb),{once:true});
      host.replaceChildren(message,retry);
    }
  }
  async function mountFlashcardNavigation(main,card) {
    if(!main)return;
    controller=new AbortController();
    const {signal}=controller;
    try {
      const [shell,navigation,tags]=await Promise.all([
        template('today'),
        import(new URL('study/today-navigation.js?v=20261202flashcards1',base).href),
        import(new URL('study/question-topic-tags.js?v=20261202filters1',base).href)
      ]);
      if(signal.aborted||!main.isConnected)return;
      const slot=main.querySelector('#flashcard-navigation');
      if(slot){
        slot.replaceChildren(...shell.querySelector('.today-navigation-pane').childNodes);
        navigation.mountTodayNavigation(main,signal);
      }
      const tagSlot=main.querySelector('#flashcard-topic-tags');
      if(tagSlot&&card&&tagSlot.dataset.cardKey===card.key){
        const front=new DOMParser().parseFromString(window.ItalianCardFront?.render(card)||card.prompt||'','text/html');
        const authored=window.ItalianLesson8CardTasks?.get(card.key)||window.ItalianEarlyCardTasks?.get(card);
        const question={
          task:authored?.task||front.querySelector('.instruction')?.textContent||'',
          stimulus:authored?.stimulus||[...front.querySelectorAll('.recall-cue')].map(cue=>({
            label:cue.querySelector('.recall-cue-label')?.textContent||'',
            text:[...cue.children].find(el=>!el.classList.contains('recall-cue-label'))?.textContent||'',
            lang:[...cue.children].find(el=>!el.classList.contains('recall-cue-label'))?.lang||'en'
          }))
        };
        const topicId=window.ItalianDailyFocusContent?.topicForCard(card,question.task)||(/verb|forms|patterns/i.test(card.deck)?'verbs':'conversation');
        tagSlot.innerHTML=tags.renderQuestionTags(question,{topicId})||tags.renderQuestionTags({task:'',conceptTags:[topicId==='verbs'?'verb':'conversation']});
      }
      window.ItalianUI?.refresh();
    } catch(error) {
      if(!signal.aborted&&main.isConnected){
        const slot=main.querySelector('#flashcard-navigation');
        if(slot)slot.innerHTML='<nav class="today-navigation"><a href="/?page=today&tab=practice" aria-current="page">Practice Topics</a><a href="/?page=today&tab=practice&reference=all">Reference Sheets</a></nav>';
        console.error('Could not load flashcard navigation',error);
      }
    }
  }
  window.ItalianPracticeRoutes={has:page=>pages.has(page),title:page=>pages.get(page),mount,mountFlashcardNavigation,unmount};
})();
