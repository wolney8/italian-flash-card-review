/* Presentation metadata. Related lessons are not new assignments. */
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const words = {
  verbs:['Verbs','Verbi','verbs'], articles:['Articles','Articoli','articles'],
  nouns:['Nouns','Sostantivi','nouns'], prepositions:['Prepositions','Preposizioni','prepositions'],
  sounds:['Pronunciation','Pronuncia','sounds'], spelling:['Alphabet','Alfabeto','spelling'],
  numbers:['Numbers','Numeri','numbers'], questions:['Questions','Domande','questions'],
  conversation:['Conversation','Conversazione','conversation'], objects:['Direct Objects','Complementi Oggetto','objects'],
  jobs:['Jobs','Professioni','jobs'], present:['Present Tense','Presente','present'],
  definite:['Definite','Determinativi','definite'], indefinite:['Indefinite','Indeterminativi','indefinite'],
  partitive:['Partitives','Partitivi','partitive'], plural:['Plural','Plurale','plural'],
  singular:['Singular','Singolare','singular'], masculine:['Masculine','Maschile','masculine'],
  feminine:['Feminine','Femminile','feminine'], endings:['Endings','Desinenze','endings'],
  are:['1st Conjugation','1ª Coniugazione','are'], ere:['2nd Conjugation','2ª Coniugazione','ere'],
  ire:['3rd Conjugation','3ª Coniugazione','ire'], auxiliary:['Auxiliaries','Ausiliari','auxiliary'],
  regular:['Regular','Regolari','regular'], irregular:['Irregular','Irregolari','irregular']
};
export const topicMetadata = Object.freeze({
  verbs:{lessons:[1,3,4,6,7,8,9],tags:['verbs','present']},
  'verb-endings':{lessons:[7,8,9],tags:['verbs','endings']},
  'verb-forms':{lessons:[1,3,4,6,7,8,9],tags:['verbs','present']},
  articles:{lessons:[2,4,5,6],tags:['articles','partitive']},
  'noun-endings':{lessons:[4,5],tags:['nouns','singular','plural']},
  prepositions:{lessons:[3,8],tags:['prepositions','articles']},
  'in-the':{lessons:[3,8],tags:['prepositions','definite']},
  'from-the':{lessons:[3,8],tags:['prepositions','definite','indefinite']},
  questions:{lessons:[2,6,8],tags:['questions','conversation']},
  'useful-phrases':{lessons:[2,6,8],tags:['questions','conversation']},
  objects:{lessons:[8],tags:['verbs','objects']},
  sounds:{lessons:[2,5],tags:['sounds']},
  spelling:{lessons:[2,5],tags:['spelling','sounds']},
  numbers:{lessons:[4,6],tags:['numbers']},
  'visual:verbs':{lessons:[7,9],tags:['verbs','endings']},
  'visual:forms':{lessons:[3,7,9],tags:['verbs','present']},
  'visual:articles':{lessons:[2,4,5,6],tags:['articles','partitive']},
  'visual:numbers':{lessons:[4,6],tags:['numbers']},
  'visual:sounds':{lessons:[2,5],tags:['sounds']},
  'visual:sentence':{lessons:[1,3,8],tags:['conversation']},
  'photos:jobs':{lessons:[8],tags:['jobs']},
  'cards:verbs':{lessons:[1,3,4,6,7,8,9],tags:['verbs','present']}
});
export function verbTagOptions(verb) {
  if(!verb)return {};
  const lessons=[...String(verb.source||'').matchAll(/\bLessons?\s+([1-9](?:\s*(?:,|and|&)\s*[1-9])*)\b/gi)]
    .flatMap(match=>match[1].match(/[1-9]/g)||[]).map(Number);
  return {lessons:[...new Set(lessons)],family:verb.courseGroup,group:verb.kind};
}
function lessonNumber(value) {
  const match = String(value ?? '').match(/^(?:L|Lesson\s*)?(\d+)$/i);
  return match && Number(match[1]) >= 1 && Number(match[1]) <= 9 ? Number(match[1]) : null;
}
function lessonGroups(values) {
  const sorted = [...new Set(values.map(lessonNumber).filter(Boolean))].sort((a,b)=>a-b), groups=[];
  for(let i=0;i<sorted.length;i++){
    const first=sorted[i]; let last=first;
    while(sorted[i+1]===last+1){last=sorted[++i];}
    groups.push({label:first===last?'L'+first:'L'+first+'–'+last,lessons:Array.from({length:last-first+1},(_,n)=>first+n)});
  }
  return groups;
}
export function metadataFor(topicId, options = {}) {
  const id=String(topicId || '').replace(/^daily:/,'');
  const original=topicMetadata[id] || {lessons:[],tags:words[id]?[id]:[]};
  const lessons=options.lessons?.length?options.lessons:original.lessons, tags=[...original.tags];
  for(const value of [options.family,options.focus,options.group])if(words[value])tags.push(value);
  return {lessons,tags:[...new Set(tags)]};
}
export function renderTopicTags(topicId, options = {}) {
  const {lessons,tags}=metadataFor(topicId,options), groups=lessonGroups(lessons);
  if(!groups.length&&!tags.length)return '';
  const label=(en,it)=>'<span class="editorial-label"><span class="editorial-label-main" lang="en">'+esc(en)+'</span><span class="editorial-label-sub" lang="it">'+esc(it)+'</span></span>';
  const course=groups.length?'<span class="study-course-tags" role="group" aria-label="Related Lessons">'+
    '<span class="study-tag study-tag-course study-tag-semester" title="Semester 1" aria-label="Semester 1">S1</span>'+groups.map(group=>
      '<span class="study-tag study-tag-course study-tag-lesson" title="'+esc('Lesson '+group.lessons.join(', '))+'">'+group.label+'</span>').join('')+'</span>':'';
  return '<div class="study-topic-tags" aria-label="Topic Tags">'+course+tags.map(key=>{
    const [en,it,colour]=words[key];
    return '<span class="study-tag study-tag-'+colour+'">'+label(en,it)+'</span>';
  }).join('')+'</div>';
}
export function renderTagKey(){
  return '<details class="study-tag-key"><summary>Tag Key</summary><dl><div><dt><span class="study-tag study-tag-course study-tag-semester">S1</span></dt><dd>Semester 1</dd></div><div><dt><span class="study-tag study-tag-course study-tag-lesson">L2</span></dt><dd>Lesson 2</dd></div><div><dt><span class="study-tag study-tag-verbs"><span class="editorial-label"><span class="editorial-label-main" lang="en">Verbs</span><span class="editorial-label-sub" lang="it">Verbi</span></span></span></dt><dd>Topic</dd></div></dl><p>Lesson tags show related course material.</p></details>';
}
