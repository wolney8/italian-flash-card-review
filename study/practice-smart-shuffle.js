/* Smart Shuffle: persistent coverage, daily avoidance and balanced short rounds.
 * The existing daily score and retry queue remain authoritative. */
(function(root,factory){
  'use strict';
  const api=factory(root);
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(root)root.ItalianPracticeSmartShuffle=api;
})(typeof window!=='undefined'?window:globalThis,function(root){
  'use strict';
  const KEY='italianPracticeSmartShuffle.v1';
  const MAX=20000;
  function read(){
    try {
      const raw=JSON.parse(root.localStorage?.getItem(KEY)||'{}');
      if(raw.version!==1||!raw.topics||typeof raw.topics!=='object')return {};
      return raw.topics;
    } catch{return {};}
  }
  function write(topics){
    try{root.localStorage?.setItem(KEY,JSON.stringify({version:1,topics}));}catch{}
  }
  function hash(value){
    let h=2166136261;
    for(const char of value)h=Math.imul(h^char.charCodeAt(0),16777619);
    return (h^(h>>>16))>>>0;
  }
  function record(topic,id,status,at=Date.now()){
    if(!/^[a-z0-9:_-]{1,100}$/i.test(topic)||typeof id!=='string'||!id||id.length>1024)return;
    const topics=read(), rows=topics[topic]||{};
    const prior=rows[id];
    rows[id]={seen:(prior?.seen||0)+1,last:at,status:status==='correct'?'correct':'wrong'};
    topics[topic]=rows;
    // Retain long-term coverage, bounded to avoid filling browser storage.
    const entries=Object.entries(topics).flatMap(([name,records])=>Object.entries(records).map(([key,value])=>({name,key,last:value.last||0})));
    if(entries.length>MAX)for(const item of entries.sort((a,b)=>a.last-b.last).slice(0,entries.length-MAX))delete topics[item.name][item.key];
    write(topics);
  }
  function select({topic,pool,count=8,round=0,day='',today=[],levelFor,targetLevel}){
    const unique=[...new Map(pool.map(q=>[q.id,q])).values()];
    const answered=new Set(today);
    const history=read()[topic]||{};
    const salt=topic+':'+day+':'+round+':';
    const rank=q=>hash(salt+q.id);
    const ordered=unique.sort((a,b)=>rank(a)-rank(b)||a.id.localeCompare(b.id));
    // Never reuse today's answered questions unless the entire eligible bank is exhausted.
    const available=ordered.filter(q=>!answered.has(q.id));
    const source=available.length>=count?available:available.concat(ordered.filter(q=>answered.has(q.id)));
    const wanted=Math.min(count,source.length), selected=[],words=new Set();
    const quotas={retry:Math.min(3,wanted),unseen:Math.min(3,wanted),review:Math.min(2,wanted)};
    const kind=q=>!history[q.id]?'unseen':history[q.id].status==='wrong'?'retry':'review';
    const word=q=>q.practiceWord||q.verbName||q.word||q.id;
    for(let i=0;i<wanted;i++){
      const remaining=source.filter(q=>!selected.some(chosen=>chosen.id===q.id));
      const notAnswered=remaining.filter(q=>!answered.has(q.id));
      const eligible=notAnswered.length?notAnswered:remaining;
      const fresh=eligible.filter(q=>!words.has(word(q)));
      const candidates=fresh.length?fresh:eligible;
      const desired=typeof targetLevel==='function'?targetLevel('standard',i):'standard';
      const priorities=['retry','unseen','review'].filter(group=>quotas[group]>0);
      const preferred=priorities.flatMap(group=>candidates.filter(q=>kind(q)===group));
      const choices=preferred.length?preferred:candidates;
      const match=choices.find(q=>typeof levelFor==='function'&&levelFor(q)===desired)||choices[0];
      if(!match)break;
      selected.push(match);words.add(word(match));
      if(quotas[kind(match)]>0)quotas[kind(match)]--;
    }
    return selected;
  }
  function coverage(topic,ids){
    const known=read()[topic]||{};
    return {seen:ids.filter(id=>known[id]).length,total:ids.length};
  }
  function history(topic){return Object.assign(Object.create(null),read()[topic] || {});}
  return Object.freeze({select,record,coverage,history});
});