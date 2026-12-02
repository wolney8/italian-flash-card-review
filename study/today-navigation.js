import {renderTagKey} from './study-topic-tags.js?v=20261202filters1';
import {catalogueFiltersFromUrl,withCatalogueFilters} from './catalogue-filters.js?v=20261202filters1';

// Use one navigation pane for Today and its separate practice activities.
export function mountTodayNavigation(main, signal) {
  const panel=main.querySelector('#todayPanel');
  const links=[...main.querySelectorAll('[data-today-nav]')];
  const hrefs=new Map(links.map(link=>[link,link.getAttribute('href')]));
  main.querySelector('#today-tag-key').innerHTML=renderTagKey();
  function paint() {
    const url=new URL(location.href);
    const separateActivity=['visual-exercises','jobs-in-photos'].includes(url.searchParams.get('page'))||
      (url.searchParams.get('page')==='card'&&url.searchParams.get('lesson')==='PRACTICE');
    const route=separateActivity?'topics':url.searchParams.get('tab')==='practice'
      ?url.searchParams.has('reference')?'references':'topics':'focus';
    for(const link of links) {
      link.href=withCatalogueFilters(hrefs.get(link),catalogueFiltersFromUrl(url.href));
      if(link.dataset.todayNav===route)link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    }
    panel.setAttribute('aria-labelledby',links.find(link=>link.dataset.todayNav===route).id);
  }
  main.addEventListener('click',event=>{
    const link=event.target.closest('[data-today-nav]');
    if(!link||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    if(new URL(link.href).href===location.href)return;
    history.pushState({},'',link.getAttribute('href'));
    window.dispatchEvent(new PopStateEvent('popstate'));
  },{signal});
  main.addEventListener('italian-practice-location-changed',paint,{signal});
  window.addEventListener('popstate',paint,{signal});
  paint();
  return {paint};
}

export function practiceActivityBreadcrumb(title) {
  const filters=catalogueFiltersFromUrl(location.href);
  return window.ItalianCourseChrome.breadcrumb({homeHref:'?page=home',homeRoute:true,segments:[
    {label:'Today',href:withCatalogueFilters('/?page=today',filters)},
    {label:'Practice Topics',href:withCatalogueFilters('/?page=today&tab=practice',filters)},
    {label:title}
  ]});
}
