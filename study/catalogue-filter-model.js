import {metadataFor, topicTagDefinitions} from './study-topic-tags.js?v=20261202selfcontained2';

/* Pure catalogue filtering. The caller supplies authored translations for search. */
export function normaliseSearch(value) {
  return String(value ?? '').normalize('NFKD').replace(/\p{M}/gu,'')
    .toLocaleLowerCase('en-GB').replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/\s+/g,' ');
}

function numberFilter(value, prefix) {
  const match=String(value ?? '').trim().match(new RegExp('^(?:(?:'+prefix+')\\s*)?(\\d+)$','i'));
  const number=match?Number(match[1]):0;
  return Number.isSafeInteger(number)&&number>0?String(number):'';
}

export function normaliseFilters(filters = {}) {
  return {
    query:String(filters.query ?? '').trim(),
    semester:numberFilter(filters.semester,'S|Semester|Semestre'),
    lesson:numberFilter(filters.lesson,'L|Lesson|Lezione'),
    tag:filters.tag&&filters.tag!=='all'?String(filters.tag):''
  };
}

function itemMetadata(item) {
  const supplied={...(item.metadata || {}),...item};
  const metadata=metadataFor(item.id,supplied);
  return {...metadata,tags:[...new Set(Array.isArray(supplied.tags)?supplied.tags.map(String):metadata.tags)]};
}

function courseMatches(courses, filters) {
  if(!filters.semester&&!filters.lesson)return true;
  return courses.some(course=>(!filters.semester||course.semester===Number(filters.semester))&&
    (!filters.lesson||course.lessons.includes(Number(filters.lesson))));
}

function textValues(value) {
  if(Array.isArray(value))return value.flatMap(textValues);
  if(value&&typeof value==='object')return [value.en,value.it].flatMap(textValues);
  return value==null?[]:[String(value)];
}

export function catalogueSearchText(item, {translate} = {}) {
  const {courses,tags}=itemMetadata(item);
  const source=[item.title,item.description,item.titleEn,item.descriptionEn,item.titleIt,item.descriptionIt,
    item.keywords,item.searchText].flatMap(textValues);
  const translated=typeof translate==='function'?source.map(text=>translate(text,'it')):[];
  const tagText=tags.flatMap(id=>[id,...(topicTagDefinitions[id] || []).slice(0,2)]);
  const courseText=courses.flatMap(({semester,lessons})=>[
    'S'+semester,'Semester '+semester,'Semestre '+semester,
    ...lessons.flatMap(lesson=>['L'+lesson,'Lesson '+lesson,'Lezione '+lesson])
  ]);
  return normaliseSearch([item.id,...source,...translated,...tagText,...courseText].join(' '));
}

export function filterItems(items, filters = {}, options = {}) {
  const selection=normaliseFilters(filters), terms=normaliseSearch(selection.query).split(' ').filter(Boolean);
  return (Array.isArray(items)?items:[]).filter(item=>{
    const {courses,tags}=itemMetadata(item);
    if(!courseMatches(courses,selection)||selection.tag&&!tags.includes(selection.tag))return false;
    if(!terms.length)return true;
    const haystack=catalogueSearchText(item,options);
    return terms.every(term=>haystack.includes(term));
  });
}

export function filterOptions(items, filters = {}) {
  const selection=normaliseFilters(filters), metadata=(Array.isArray(items)?items:[]).map(itemMetadata);
  const semesters=[...new Set(metadata.flatMap(item=>item.courses.map(course=>course.semester)))].sort((a,b)=>a-b);
  // Navigation remains available when search has no results. Lessons belong to the selected semester.
  const lessons=[...new Set(metadata.flatMap(item=>item.courses
    .filter(course=>!selection.semester||course.semester===Number(selection.semester))
    .flatMap(course=>course.lessons)))].sort((a,b)=>a-b);
  const tags=[...new Set(metadata.filter(item=>courseMatches(item.courses,selection)).flatMap(item=>item.tags))]
    .map(id=>{
      const [en,it,colour]=topicTagDefinitions[id] || [id,id,''];
      return {id,en,it,colour};
    }).sort((a,b)=>a.en.localeCompare(b.en,'en-GB')||a.id.localeCompare(b.id));
  return {semesters,lessons,tags};
}
