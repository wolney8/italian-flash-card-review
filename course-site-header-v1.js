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
 const practice=['today','daily-focus','daily-practice','visual-exercises','jobs-in-photos','articles-guide'].includes(o.current)||(o.current==='card'&&o.lesson==='PRACTICE');
 const active=practice?'today':o.current==='card'?'lessons':o.current||'home';
 const items=[['home','Inizio','Home'],['today','Oggi','Today'],['lessons','Lezioni','Lessons'],['topics','Schede di studio','Study Sheets']];
 const nav=items.map(([key,it,en])=>'<a href="'+href(key)+'" data-guide-to="'+key+'"'+(active===key?(practice&&o.current!==key?' aria-current="location"':' aria-current="page"'):'')+'>'+pair(it,en,!!o.italianFirst)+'</a>').join('');
 const comment='<button type="button" class="course-site-comment" data-guide-comment data-study-editorial-comment aria-label="Comments" title="Comments"><svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.3 11.2a8.2 8.2 0 0 1-8.5 8.1 8.1 8.1 0 0 1-3.5-.9L3 20l1.7-5.1a8.2 8.2 0 0 1 7-12.2 8.2 8.2 0 0 1 8.6 8.5Z"/></svg></button>';
 const order='<button type="button" class="course-site-language" data-guide-label-order data-study-editorial-language aria-label="Change interface language"><span class="ui-language-choice" lang="it">ITA</span><span aria-hidden="true"> / </span><span class="ui-language-choice" lang="en">ENG</span></button>';
 const theme='<button type="button" class="course-site-theme" data-guide-theme data-study-editorial-theme title="Change colour theme" aria-label="Switch to '+(o.dark?'light':'dark')+' mode"><span aria-hidden="true">'+(o.dark?'☀':'☾')+'</span><span>'+(o.dark?'Light':'Dark')+'</span></button>';
 const searchLabel=root?.ItalianUI?.language==='it'?'Cerca nel corso':'Search the course';
 const search='<a class="course-site-search" href="/?page=search"'+(o.current==='search'?' aria-current="page"':'')+' aria-label="'+searchLabel+'" title="'+searchLabel+'"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.2 15.2 4.3 4.3"/></svg></a>';
 const menu='<button type="button" class="course-site-menu" data-guide-menu data-study-editorial-menu aria-controls="courseSiteNavigation" aria-expanded="'+!!o.menuOpen+'"><span aria-hidden="true">☰</span><span>Menu</span></button>';
 return '<header class="course-site-header"><a class="course-site-brand" href="'+href('home')+'" data-guide-to="home"><span class="course-site-brandmark" aria-hidden="true">it.</span><span class="course-site-brand-copy"><strong>Italian for Beginners</strong><small>BSE Course · Beginners</small></span></a><nav id="courseSiteNavigation" class="course-site-navigation'+(o.menuOpen?' is-open':'')+'" aria-label="Main navigation">'+nav+comment+'</nav><div class="course-site-tools">'+search+order+theme+menu+'</div></header>';
}
function footer(){
 return '<footer class="guided-footer course-site-footer"><span translate="no">© Laura Candice</span>'+pair('Italiano per principianti · Ultimo aggiornamento 25 novembre 2026','Italian for Beginners · Last updated 25 November 2026',false)+'</footer>';
}
function breadcrumb(o={}){
 const segments=Array.isArray(o.segments)?o.segments:[];
 return '<nav class="course-site-breadcrumb" aria-label="Breadcrumb"><a href="'+escapeHtml(o.homeHref||'?page=home')+'"'+(o.homeRoute?' data-guide-to="home"':'')+'>Home</a>'+
 segments.map(s=>'<span class="course-site-breadcrumb-separator" aria-hidden="true">›</span>'+(s.href?'<a href="'+escapeHtml(s.href)+'"'+(s.route?' data-guide-to="'+escapeHtml(s.route)+'"':'')+'>'+escapeHtml(s.label)+'</a>':'<span aria-current="page">'+escapeHtml(s.label)+'</span>')).join('')+'</nav>';
}
const api=Object.freeze({header,breadcrumb,footer});
if(typeof module!=='undefined'&&module.exports)module.exports=api;
if(root)root.ItalianCourseChrome=api;
})(typeof window!=='undefined'?window:undefined);
