/* Shared search and targeted-practice matching. No query leaves the browser. */
export const normalise = value => String(value ?? '').normalize('NFD').replace(/\p{M}/gu,'')
  .toLowerCase().replace(/<[^>]*>/g,' ').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export const unique = values => [...new Set(values.filter(Boolean))];
export const lessonId = value => String(value ?? '').match(/^(?:L|Lezione\s+|Lesson\s+)?([1-9]\d*)$/i)?.[1] || '';
export const sourceLessons = source => unique(
  (typeof source === 'string' ? source : [source?.label,source?.file].filter(Boolean).join(' '))
    .match(/\b(?:lesson|session|lezione)\s+\d+\b/gi)?.map(value=>value.match(/\d+/)[0]) || []
);
export const tagKey = value => ({verb:'verbs',noun:'nouns',article:'articles',partitives:'partitive'}[value] || value);
export const modes = ['shuffle','all','unseen','mistakes','reference'];
export const scopeOf = config => ({
  q:String(config.q || '').trim().slice(0,100),
  lemma:/^[\p{L}]+$/u.test(config.lemma || '')?config.lemma:'',
  tag:/^[a-z-]+$/.test(config.tag || '')?tagKey(config.tag):'',
  lesson:lessonId(config.lesson),
  topic:/^[a-z-]+$/.test(config.topic || '')?config.topic:''
});
function includesPhrase(text, phrase) {
  return (' '+text+' ').includes(' '+phrase+' ');
}
export function queryScore(query, fields, {prefix=true}={}) {
  const q=normalise(query);
  if(!q)return 1;
  const words=q.split(' ');
  let best=0;
  const all=fields.map(normalise).filter(Boolean);
  for(const text of all){
    if(text===q)best=Math.max(best,100);
    else if(includesPhrase(text,q))best=Math.max(best,65);
    else if(prefix && q.length>=2 && (text.startsWith(q) || (q.length>=3&&text.includes(' '+q))))best=Math.max(best,25);
  }
  if(!best && words.length>1 && words.every(word=>all.some(field=>includesPhrase(field,word))))return 12;
  return best;
}
function oneEdit(a,b) {
  if(a===b || Math.abs(a.length-b.length)>1)return false;
  if(a.length>b.length)[a,b]=[b,a];
  let i=0;
  while(i<a.length&&a[i]===b[i])i++;
  if(a.length!==b.length)return a.slice(i)===b.slice(i+1);
  return a.slice(i+1)===b.slice(i+1) || (a[i]===b[i+1] && a[i+1]===b[i] && a.slice(i+2)===b.slice(i+2));
}
export function suggest(query, entries) {
  const q=normalise(query);
  if(q.length<2)return [];
  const ranked=entries.flatMap(entry=>{
    const exact=entry.forms?.find(form=>normalise(form.text)===q);
    let score=exact?150:queryScore(q,[entry.title,...(entry.aliases||[]),...(entry.forms||[]).map(form=>form.text)]);
    if(!score && q.length>=4 && !q.includes(' ') && [entry.title,...(entry.forms||[]).map(f=>f.text)].some(value=>oneEdit(q,normalise(value))))score=5;
    return score?[{...entry,score,exact}]:[];
  });
  return ranked.sort((a,b)=>b.score-a.score || a.title.localeCompare(b.title,'it'));
}
export function matchRecord(record, rawScope, lemmas) {
  const scope=scopeOf(rawScope);
  if(scope.lesson&&!record.lessons?.includes(scope.lesson))return 0;
  if(scope.tag&&!record.tags?.includes(scope.tag))return 0;
  if(scope.topic&&scope.topic!==record.topic)return 0;
  if(scope.lemma){
    if(record.lemma===scope.lemma)return 130;
    if(record.lemma)return 0;
    const family=lemmas.find(item=>item.title===scope.lemma);
    if(!family)return 0;
    return Math.max(...[family.title,...(family.forms||[]).map(f=>f.text)]
      .map(form=>queryScore(form,[record.title,...(record.fields||[])],{prefix:false})));
  }
  return queryScore(scope.q,[record.title,...(record.fields||[]),...(record.tags||[]),...(record.tags||[]).map(tag=>tag==='verbs'?'verb':tag)]);
}

// Preview at most three direct links, favouring one result per material type.
export function quickMaterials(query, top, records, verbs) {
  const q=normalise(query);
  if(!q)return [];
  const family=top?.scope?.lemma&&top.score>=65?{q,lemma:top.scope.lemma}:{q};
  const scored=records.filter(row=>row.href).map(row=>{
    const direct=matchRecord(row,{q},verbs);
    const near=family.lemma?matchRecord(row,family,verbs):0;
    return {row,score:direct*2+near+(row.lemma&&row.lemma===family.lemma?70:0)};
  }).filter(item=>item.score>0).sort((a,b)=>b.score-a.score);
  const result=[], types=new Set(), urls=new Set();
  for(const distinct of [true,false]){
    for(const {row} of scored){
      if(urls.has(row.href)||(distinct&&types.has(row.kind)))continue;
      result.push(row);urls.add(row.href);types.add(row.kind);
      if(result.length===3)return result;
    }
  }
  return result;
}
