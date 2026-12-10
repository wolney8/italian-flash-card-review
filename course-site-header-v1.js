/* Shared header and breadcrumbs for the guided course and individual study sheets. */
(function(root){
'use strict';
const escapeHtml=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));
function pair(it,en,italianFirst){
 const first=italianFirst?it:en,second=italianFirst?en:it;
 return '<span class="editorial-label"><span class="editorial-label-main" lang="'+(italianFirst?'it':'en')+'">'+escapeHtml(first)+'</span><span class="editorial-label-sub" lang="'+(italianFirst?'en':'it')+'">'+escapeHtml(second)+'</span></span>';
}
function header(o={}){
 const study=o.context==='study',base=study?'../':'';
 const href=key=>key==='topics'?(study?'':'study/')+'study-sheets.html?mode='+(o.mode==='review'?'review':'learn'):base+'?page='+key;
 const practice=['verb-practice','today','daily-focus','daily-practice','visual-exercises','jobs-in-photos','articles-guide'].includes(o.current)||(o.current==='card'&&o.lesson==='PRACTICE');
 const active=practice?'today':o.current==='card'?'lessons':o.current||'home';
 const items=[['home','Inizio','Home'],['today','Oggi','Today'],['lessons','Lezioni','Lessons'],['topics','Schede di studio','Study Sheets']];
 const nav=items.map(([key,it,en])=>'<a href="'+href(key)+'" data-guide-to="'+key+'"'+(active===key?(practice&&o.current!==key?' aria-current="location"':' aria-current="page"'):'')+'>'+pair(it,en,!!o.italianFirst)+'</a>').join('');
 const comment='<button type="button" class="course-site-comment" id="courseSiteComments" data-guide-comment data-study-editorial-comment aria-label="Comments" title="Comments"><svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.3 11.2a8.2 8.2 0 0 1-8.5 8.1 8.1 8.1 0 0 1-3.5-.9L3 20l1.7-5.1a8.2 8.2 0 0 1 7-12.2 8.2 8.2 0 0 1 8.6 8.5Z"/></svg></button>';
 const order='<button type="button" class="course-site-language" data-guide-label-order data-study-editorial-language aria-label="Change interface language"><span class="ui-language-choice" lang="it">ITA</span><span aria-hidden="true"> / </span><span class="ui-language-choice" lang="en">ENG</span></button>';
 const theme='<button type="button" class="course-site-theme" data-guide-theme data-study-editorial-theme title="Change colour theme" aria-label="Switch to '+(o.dark?'light':'dark')+' mode"><span aria-hidden="true">'+(o.dark?'☀':'☾')+'</span><span>'+(o.dark?'Light':'Dark')+'</span></button>';
 const it=root?.ItalianUI?.language==='it';
 const searchLabel=it?'Cerca nel corso':'Search the course';
 const clearLabel=it?'Cancella ricerca':'Clear search';
 const glass='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.2 15.2 4.3 4.3"/></svg>';
 const clear='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="m7 7 10 10m0-10L7 17"/></svg>';
 const search='<div class="course-quick-search" data-quick-search data-ui-managed-locale data-ui-preserve-case>'+
   '<button class="course-site-search" type="button" data-search-open aria-expanded="false" aria-controls="courseHeaderSearch" aria-label="'+searchLabel+'" title="'+searchLabel+'">'+glass+'</button>'+
   '<form class="course-quick-form" id="courseHeaderSearch" role="search" action="/" method="get" inert>'+
   '<input type="hidden" name="page" value="search">'+
   '<div class="course-quick-bar"><button class="course-quick-submit" type="submit" aria-label="'+searchLabel+'">'+glass+'</button>'+
   '<input class="course-quick-input" type="search" name="q" aria-label="'+searchLabel+'" placeholder="'+searchLabel+'…" aria-controls="courseHeaderMatches" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search" maxlength="100">'+
   '<button class="course-quick-clear" type="button" data-search-clear aria-label="'+clearLabel+'" title="'+clearLabel+' (Esc)" aria-keyshortcuts="Escape" hidden>'+clear+'<kbd aria-hidden="true">Esc</kbd></button></div>'+
   '<div class="course-quick-results" id="courseHeaderMatches"><div class="course-quick-clip"><div class="course-quick-results-inner" data-search-results></div></div></div></form></div>';
 const menu='<button type="button" class="course-site-menu" data-guide-menu data-study-editorial-menu aria-controls="courseSiteNavigation courseSiteComments" aria-expanded="'+!!o.menuOpen+'"><span aria-hidden="true">☰</span><span>Menu</span></button>';
 return '<header class="course-site-header"><a class="course-site-brand" href="'+href('home')+'" data-guide-to="home"><span class="course-site-brandmark" aria-hidden="true">it.</span><span class="course-site-brand-copy"><strong>Italian for Beginners</strong><small>BSE Course · Beginners</small></span></a><nav id="courseSiteNavigation" class="course-site-navigation'+(o.menuOpen?' is-open':'')+'" aria-label="Main navigation">'+nav+'</nav><div class="course-site-tools">'+search+order+theme+menu+'</div>'+comment+'</header>';
}
function feedbackButton(){
 return '<button type="button" class="course-site-feedback-link" data-guide-comment data-study-editorial-comment>'+pair('Invia un commento','Give feedback',false)+'</button>';
}
function footer(){
 return '<footer class="guided-footer course-site-footer"><span translate="no">© Laura Candice</span>'+'<time datetime="2026-12-10">'+pair('Italiano per principianti · Ultimo aggiornamento 10 dicembre 2026','Italian for Beginners · Last updated 10 December 2026',false)+'</time>'+feedbackButton()+'</footer>';
}
function breadcrumb(o={}){
 const segments=Array.isArray(o.segments)?o.segments:[];
 return '<nav class="course-site-breadcrumb" aria-label="Breadcrumb"><a href="'+escapeHtml(o.homeHref||'?page=home')+'"'+(o.homeRoute?' data-guide-to="home"':'')+'>Home</a>'+
 segments.map(s=>'<span class="course-site-breadcrumb-separator" aria-hidden="true">›</span>'+(s.href?'<a href="'+escapeHtml(s.href)+'"'+(s.route?' data-guide-to="'+escapeHtml(s.route)+'"':'')+'>'+escapeHtml(s.label)+'</a>':'<span aria-current="page">'+escapeHtml(s.label)+'</span>')).join('')+'</nav>';
}
if(root?.document){
  const d=root.document, origin=d.currentScript?.src || root.location.href;
  let load;
  const lookup=()=>load||(load=import(new URL('study/header-search.js?v=20261210verbs',origin)).catch(error=>{load=null;throw error;}));
  const selector='[data-quick-search]';
  const input=slot=>slot.querySelector('.course-quick-input');
  let coverage;
  function watchCoverage(slot){
    coverage?.stop();
    const header=slot.closest('.course-site-header'), form=slot.querySelector('form');
    const controls=[...header.querySelectorAll('.course-site-brand,.course-site-navigation a,.course-site-tools > button,.course-site-comment')];
    const attribute='data-search-obscured';
    const sync=()=>{
      if(!slot.isConnected||(!slot.hasAttribute('data-open')&&root.getComputedStyle(form).visibility==='hidden')){
        stop();return;
      }
      const area=form.getBoundingClientRect();
      const overlap=controls.map(control=>{
        const box=control.getBoundingClientRect();
        return box.width>0&&box.height>0&&area.left<box.right&&box.left<area.right&&area.top<box.bottom&&box.top<area.bottom;
      });
      controls.forEach((control,i)=>control.toggleAttribute(attribute,overlap[i]));
    };
    const observer=new root.ResizeObserver(sync);
    const stop=()=>{
      observer.disconnect();
      form.removeEventListener('transitionend',sync);
      controls.forEach(control=>control.removeAttribute(attribute));
      if(coverage?.slot===slot)coverage=null;
    };
    coverage={slot,stop,sync};
    form.addEventListener('transitionend',sync);
    observer.observe(form);
    observer.observe(header);
    sync();
  }
  function close(slot,restore=false){
    if(!slot)return;
    slot.removeAttribute('data-open');
    slot.querySelector('[data-search-open]').setAttribute('aria-expanded','false');
    slot.querySelector('form').inert=true;
    if(coverage?.slot===slot)coverage.sync();
    if(restore)slot.querySelector('[data-search-open]').focus({preventScroll:true});
  }
  function refresh(slot){
    const hasText=Boolean(input(slot).value.trim());
    slot.toggleAttribute('data-query',hasText);
    slot.querySelector('[data-search-clear]').hidden=!input(slot).value;
    if(!hasText){slot.removeAttribute('data-matches');slot.querySelector('[data-search-results]').replaceChildren();return;}
    lookup().then(module=>{if(slot.isConnected)module.update(slot);}).catch(()=>{});
  }
  function clearQuery(slot){
    const field=input(slot);field.value='';refresh(slot);field.focus({preventScroll:true});
  }
  d.addEventListener('click',event=>{
    const open=event.target.closest('[data-search-open]');
    if(open){
      const slot=open.closest(selector);
      slot.setAttribute('data-open','');
      open.setAttribute('aria-expanded','true');
      slot.querySelector('form').inert=false;
      watchCoverage(slot);
      input(slot).focus({preventScroll:true});
      refresh(slot);
      lookup().then(module=>module.preload()).catch(()=>{});
      return;
    }
    const clear=event.target.closest('[data-search-clear]');
    if(clear)clearQuery(clear.closest(selector));
  });
  d.addEventListener('input',event=>{
    const slot=event.target.closest(selector);
    if(slot&&event.target.matches('.course-quick-input'))refresh(slot);
  });
  d.addEventListener('submit',event=>{
    const slot=event.target.closest(selector);
    if(slot&&!input(slot).value.trim()){event.preventDefault();close(slot,true);}
  });
  d.addEventListener('keydown',event=>{
    if(event.isComposing||event.defaultPrevented)return;
    const slot=event.target.closest(selector+'[data-open]');
    if(!slot)return;
    const field=input(slot);
    if(event.key==='Escape'){
      event.preventDefault();
      if(field.value)clearQuery(slot);else close(slot,true);
    } else if(['ArrowDown','ArrowUp'].includes(event.key) && (event.target===field||event.target.closest('[data-search-item]'))){
      const items=[...slot.querySelectorAll('[data-search-item]')];
      if(!items.length)return;
      const i=items.indexOf(d.activeElement);
      event.preventDefault();
      (event.key==='ArrowDown'?items[i+1]||field:i<0?items.at(-1):items[i-1]||field).focus();
    }
  });
  function dismiss(event){
    const slot=d.querySelector(selector+'[data-open]');
    if(slot&&!slot.contains(event.target))close(slot);
  }
  d.addEventListener('pointerdown',dismiss);
  d.addEventListener('focusin',dismiss);
}
const api=Object.freeze({header,breadcrumb,feedbackButton,footer});
if(typeof module!=='undefined'&&module.exports)module.exports=api;
if(root)root.ItalianCourseChrome=api;
})(typeof window!=='undefined'?window:undefined);
