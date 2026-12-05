import {lessonId,matchRecord,modes,scopeOf,sourceLessons,tagKey,unique} from './course-search-model.mjs?v=1';
import {dailyPracticeTopics,dailyPracticeExercises} from './practice-topic-catalogue.js?v=20261202selfcontained2';
import {topicMetadata,verbTagOptions} from './study-topic-tags.js?v=20261202selfcontained2';
import {questionTagKeys} from './question-topic-tags.js?v=20261202filters1';
import './practice-smart-shuffle.js?v=20261204coursesearch1';
const people=['io','tu','lui / lei','noi','voi','loro'];
export function courseLessons(item, fallback=[]){
  const explicit=Array.isArray(item?.courses)?item.courses.flatMap(course=>Array.isArray(course?.lessons)?course.lessons:[]):[];
  const direct=unique([...explicit,...(Array.isArray(item?.lessons)?item.lessons:[]),item?.lesson,item?.lessonId].map(lessonId));
  const sourced=sourceLessons(item?.source);
  return direct.length?direct:sourced.length?sourced:fallback;
}
const linkedLessons = topic => (topicMetadata[topic]?.courses||[]).flatMap(course=>course.lessons.map(String));
export function verbEntries(){
  return window.ItalianDailyVerbs.verbs.map(verb=>({
    title:verb.name,aliases:[verb.meaning,...verb.meaning.split(/\s+or\s+/).map(word=>/^to /.test(word)?word:'to '+word)],
    forms:(verb.tenses?.presente?.forms || verb.forms || []).map((text,i)=>({text,person:people[i]})),
    tags:unique(['verbs',verb.kind,verb.courseGroup]),lessons:courseLessons(verb,verbTagOptions(verb).lessons?.map(String))
  }));
}
let indexed;
export function exerciseRecords(){
  if(indexed)return indexed;
  const verbs=new Map(window.ItalianDailyVerbs.verbs.map(verb=>[verb.name,verb]));
  indexed=dailyPracticeTopics.flatMap(topic=>dailyPracticeExercises(topic.id).map(q=>{
    const verb=verbs.get(q.verbName);
    const tags=unique([...questionTagKeys(q,{topicId:topic.id,verb}).map(tagKey),...(topicMetadata[topic.id]?.tags||[]).slice(0,1),verb?.kind,verb?.courseGroup]);
    return {
      id:q.id,kind:'practice',topic:topic.id,topicTitle:topic.title,title:q.task,titleIt:q.taskIt,lemma:q.verbName,
      lessons:courseLessons(q,verb?courseLessons(verb):linkedLessons(topic.id)),
      tags,fields:[topic.title,q.verbName,q.practiceWord,q.word,q.answer,q.meaning,verb?.meaning,...(q.answers||[]),...(q.stimulus||[]).map(item=>item.text)],
      snippet:(q.stimulus||[]).filter(item=>item.text).slice(0,2).map(item=>item.text).join(' · '),question:q
    };
  }));
  return indexed;
}
export function matchesFor(scope){
  const lemmas=verbEntries();
  return exerciseRecords().map(row=>({row,score:matchRecord(row,scope,lemmas)})).filter(x=>x.score>0)
    .sort((a,b)=>b.score-a.score).map(x=>x.row);
}
export function eligibleForMode(records,mode){
  if(!['unseen','mistakes'].includes(mode))return records;
  const topics=new Map();
  for(const row of records){
    if(topics.has(row.topic))continue;
    const history=window.ItalianPracticeSmartShuffle.history(row.topic);
    for(const entry of (window.ItalianPracticeProgress?.recentEntries || window.ItalianPracticeProgress?.entries)?.('daily:'+row.topic)||[]) {
      if(!history[entry.id]||history[entry.id].last<=entry.at)history[entry.id]={last:entry.at,status:entry.status};
    }
    topics.set(row.topic,history);
  }
  return records.filter(row=>{
    const status=topics.get(row.topic)[row.id]?.status;
    return mode==='unseen'?!status:!!status&&status!=='correct';
  });
}
export function searchHref(scope={},mode='',kind=''){
  const params=new URLSearchParams({page:'search'});
  for(const [key,value] of Object.entries(scopeOf(scope)))if(value)params.set(key==='topic'?'bank':key,value);
  if(modes.includes(mode))params.set('mode',mode);
  if(kind)params.set('kind',kind);
  return '/?'+params;
}
export function targetedHref(scope,topic,mode){
  const params=new URLSearchParams({page:'today',tab:'practice',topic,targetMode:mode});
  for(const [key,value] of Object.entries(scopeOf(scope)))if(value)params.set('target'+key[0].toUpperCase()+key.slice(1),value);
  return '/?'+params;
}
export function targetedConfig(config){
  if(!['shuffle','all','unseen','mistakes'].includes(config.targetMode))return null;
  const scope=scopeOf({q:config.targetQ,lemma:config.targetLemma,tag:config.targetTag,lesson:config.targetLesson,topic:config.targetTopic});
  return {scope,mode:config.targetMode,key:JSON.stringify([config.topic,config.targetMode,scope])};
}
