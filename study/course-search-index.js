import './daily-focus-content.js?v=20261204coursesearch1';
import {referenceSheets,renderReference,referenceHref} from './practice-reference-library.js?v=20261201topics1';
import {dailyPracticeTopics,practiceCatalogue} from './practice-topic-catalogue.js?v=20261202selfcontained2';
import {courseLessons,exerciseRecords,verbEntries} from './practice-targeting.js?v=1';
import {libraryTopicTags} from './library-catalogue-model.js?v=20261202selfcontained2';
import {topicMetadata} from './study-topic-tags.js?v=20261202selfcontained2';
import {lessonId,tagKey,unique} from './course-search-model.mjs?v=1';


const textOf = value => {
  const html=String(value ?? '');
  if(!/[<&]/.test(html))return html.replaceAll('—',',');
  const doc=new DOMParser().parseFromString(html.replace(/<\/(?:p|td|li|div|h[1-6])>/gi,'$& '),'text/html');
  doc.querySelectorAll('script,style,svg').forEach(el=>el.remove());
  return doc.body.textContent.replace(/\s+/g,' ').replaceAll('—',',').trim();
};
const strings = (value,depth=0) => depth>9?[]:typeof value==='string'?[textOf(value)]:value&&typeof value==='object'?
  Object.values(value).flatMap(item=>strings(item,depth+1)):[];
const route=(path,params)=>path+'?'+new URLSearchParams(params);
const linkedLessons = topic => (topicMetadata[topic]?.courses||[]).flatMap(course=>course.lessons.map(String));
const resultKinds = new Set(['flashcards','study','practice','lessons','reference','activities']);
const worksheetMeta = () => {
  const map=window.ItalianLibraryMap;
  const byId=new Map();
  const sheetId=id=>map.subsets?.[id]?.sheet||id;
  for(const topic of map.topics) {
    const matching=map.lessons.filter(lesson=>lesson.topics.includes(topic.id));
    const scoped=matching.length?matching.map(lesson=>lessonId(lesson.id)):[lessonId(topic.flashcards?.lesson)];
    for(const id of topic.sets.map(sheetId)){
      const prev=byId.get(id)||{tags:[],lessons:[]};
      byId.set(id,{tags:unique([...prev.tags,...(libraryTopicTags[topic.id]||[])]),lessons:unique([...prev.lessons,...scoped])});
    }
  }
  return byId;
};
const lessons = () => {
  const known=new Map(window.ItalianLibraryMap.lessons.map(lesson=>[lesson.id,lesson]));
  for(const lesson of window.ItalianFlashcards?.courseLessons()||[])if(!known.has(lesson.id))known.set(lesson.id,lesson);
  return [...known.values()].map(lesson=>{
    const number=lessonId(lesson.id);
    return {id:lesson.id,kind:'lessons',title:lesson.title,titleIt:lesson.it,
      detail:lesson.description,fields:[lesson.it,lesson.description,'Lesson '+number,'Lezione '+number],
      href:route('/study/study-sheets.html',{mode:'learn',lesson:lesson.id}),lessons:[number],tags:[]};
  });
};
async function worksheetRecords() {
  const meta=worksheetMeta();
  return (await window.ItalianDailyFocusContent.loadCourseWorksheets()).map(sheet=>{
    const known=meta.get(sheet.slug) || {tags:[],lessons:[]};
    const prefix=sheet.slug.match(/^(?:class|l)(\d+)-/i)?.[1];
    const sections=strings(sheet.study_sections);
    const questions=(sheet.questions||[]).flatMap(q=>[q.task,q.taskIt,q.model,...strings(q.stimulus),...strings(q.support?.lines)]);
    const fields=[sheet.titleIt,sheet.description,sheet.goal,...sections,...questions].filter(Boolean);
    return {id:sheet.slug,kind:'study',title:sheet.title,titleIt:sheet.titleIt,detail:textOf(sheet.description||sheet.goal),
      fields,tags:known.tags,lessons:courseLessons(sheet,unique([prefix,...known.lessons])),
      href:route('/study/study-sheets.html',{mode:'learn',sheet:sheet.slug})};
  });
}
async function flashcardRecords() {
  let cards;
  if(window.ItalianFlashcards){
    await window.ItalianDailyFocusContent.waitForCards();
    cards=window.ItalianFlashcards.searchCards();
  } else {
    const {loadStudyPageCards}=await import('./search-card-source.js?v=1');
    cards=await loadStudyPageCards();
  }
  return cards.map(card=>{
    const course=courseLessons(card,sourceLessonsFromCard(card));
    const answer=textOf(card.primaryAnswer || card.answer);
    const meaning=textOf(card.meaning);
    const title=answer || meaning || textOf(card.deck);
    return {id:card.key,kind:'flashcards',title,snippet:meaning,detail:textOf(card.deck),
      fields:[textOf(card.prompt),answer,meaning,textOf(card.usage),textOf(card.literal),textOf(card.recall)],
      tags:strings(card.tags),lessons:course,
      href:route('/',{page:'card',lesson:card.lesson,cardKey:card.key})};
  });
}
function sourceLessonsFromCard(card){return courseLessons({source:textOf(card.reference)});}
function referenceRecords(verbs) {
  const lessonMap=Object.fromEntries(referenceSheets.map(sheet=>[sheet.id,linkedLessons(sheet.id)]));
  return [...referenceSheets.filter(sheet=>sheet.id!=='verb-forms').map(sheet=>({
    id:sheet.id,topic:({ 'verb-endings':'verbs','in-the':'prepositions','from-the':'prepositions','useful-phrases':'questions' }[sheet.id]||sheet.id),kind:'reference',title:sheet.title,detail:sheet.description,href:'/'+referenceHref(sheet.id),
    tags:topicMetadata[sheet.id]?.tags||[],lessons:lessonMap[sheet.id],
    fields:[sheet.description,textOf(renderReference(sheet.id))]
  })),...verbs.map(verb=>({
    id:'reference:'+verb.title,topic:'verbs',kind:'reference',title:verb.title,detail:verb.aliases[0],href:'/'+referenceHref('verb-forms',verb.title),
    lemma:verb.title,lessons:verb.lessons,tags:verb.tags,
    fields:[...verb.aliases,...verb.forms.map(form=>form.text)]
  }))];
}
async function supplemental() {
  const response=await fetch(new URL('course-search-extra.json?v=1',import.meta.url));
  if(!response.ok)throw Error('Supplemental index could not load.');
  const data=await response.json();
  if(data.version!==1 || !Array.isArray(data.entries))throw Error('Invalid supplemental index.');
  const seen=new Set();
  return data.entries.flatMap(item=>{
    if(!item||typeof item.id!=='string'||seen.has(item.id)||!resultKinds.has(item.kind)||!item.title||!item.href)return [];
    let url;
    try{url=new URL(item.href,location.origin);}catch{return [];}
    if(url.origin!==location.origin || !['http:','https:'].includes(url.protocol))return [];
    seen.add(item.id);
    // Indexed links are discoverable but are not automatically gradable question records.
    return [{id:'extra:'+item.id,kind:item.kind,title:textOf(item.title),titleIt:textOf(item.titleIt),
      detail:textOf(item.detail),fields:strings(item.aliases),tags:strings(item.tags).map(tagKey),lessons:courseLessons(item),
      href:url.pathname+url.search+url.hash}];
  });
}
let pending;
export function loadCourseIndex(){
  if(pending)return pending;
  pending=(async()=>{
    const verbs=verbEntries().map(verb=>({...verb,
      examples:(window.ItalianDailyVerbs.verbs.find(row=>row.name===verb.title)?.uses||[]),
      scope:{lemma:verb.title}}));
    const topics=dailyPracticeTopics.map(topic=>({
      title:topic.title,aliases:[topic.id,topic.description,...(topicMetadata[topic.id]?.tags||[])],
      tags:topicMetadata[topic.id]?.tags||[],lessons:linkedLessons(topic.id),scope:{topic:topic.id}
    }));
    const lessonRows=lessons();
    const suggestions=[...verbs,...topics,...lessonRows.map(row=>({
      title:'Lesson '+row.lessons[0],aliases:row.fields,scope:{lesson:row.lessons[0]},detail:row.title
    })),{title:'Irregular Verbs',aliases:['irregular','verbi irregolari','irregolare'],tags:['irregular'],scope:{tag:'irregular'}}];
    const parts=await Promise.allSettled([
      flashcardRecords(),worksheetRecords(),Promise.resolve().then(()=>referenceRecords(verbs)),supplemental()
    ]);
    const activities=practiceCatalogue().find(group=>group.id==='visual').topics.map(topic=>({
      id:topic.id, kind:'activities',title:topic.title,detail:topic.description,fields:[topic.description],
      tags:topicMetadata[topic.id]?.tags||[],lessons:linkedLessons(topic.id),href:topic.href
    }));
    const records=[...lessonRows,...exerciseRecords(),...activities,...parts.flatMap(part=>part.status==='fulfilled'?part.value:[])];
    return {verbs,suggestions,records,incomplete:parts.some(part=>part.status==='rejected')};
  })().then(data=>{if(data.incomplete)pending=null;return data;},error=>{pending=null;throw error;});
  return pending;
}
