/* Presentation metadata. Related lessons are not new assignments. */
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const label = (en,it) => '<span class="editorial-label"><span class="editorial-label-main" lang="en">'+esc(en)+'</span><span class="editorial-label-sub" lang="it">'+esc(it)+'</span></span>';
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
export const topicTagDefinitions = Object.freeze(words);
export const topicMetadata = Object.freeze({
  verbs:{courses:[{semester:1,lessons:[1,3,4,6,7,8,9]}],tags:['verbs','present']},
  'verb-endings':{courses:[{semester:1,lessons:[7,8,9]}],tags:['verbs','endings']},
  'verb-forms':{courses:[{semester:1,lessons:[1,3,4,6,7,8,9]}],tags:['verbs','present']},
  articles:{courses:[{semester:1,lessons:[2,4,5,6]}],tags:['articles','definite','indefinite','partitive']},
  'noun-endings':{courses:[{semester:1,lessons:[4,5]}],tags:['nouns','singular','plural']},
  prepositions:{courses:[{semester:1,lessons:[3,8]}],tags:['prepositions','articles']},
  'in-the':{courses:[{semester:1,lessons:[3,8]}],tags:['prepositions','definite']},
  'from-the':{courses:[{semester:1,lessons:[3,8]}],tags:['prepositions','definite','indefinite']},
  questions:{courses:[{semester:1,lessons:[2,6,8]}],tags:['questions','conversation']},
  'conversation-reading':{courses:[{semester:1,lessons:[5,6,9]}],tags:['conversation','questions','numbers','verbs']},
  'useful-phrases':{courses:[{semester:1,lessons:[2,6,8]}],tags:['questions','conversation']},
  objects:{courses:[{semester:1,lessons:[8]}],tags:['verbs','objects']},
  sounds:{courses:[{semester:1,lessons:[2,5]}],tags:['sounds']},
  spelling:{courses:[{semester:1,lessons:[2,5]}],tags:['spelling','sounds']},
  numbers:{courses:[{semester:1,lessons:[4,6]}],tags:['numbers']},
  'visual:verbs':{courses:[{semester:1,lessons:[7,9]}],tags:['verbs','endings']},
  'visual:forms':{courses:[{semester:1,lessons:[3,7,9]}],tags:['verbs','present']},
  'visual:articles':{courses:[{semester:1,lessons:[2,4,5,6]}],tags:['articles','definite','indefinite','partitive']},
  'visual:numbers':{courses:[{semester:1,lessons:[4,6]}],tags:['numbers']},
  'visual:sounds':{courses:[{semester:1,lessons:[2,5]}],tags:['sounds']},
  'visual:sentence':{courses:[{semester:1,lessons:[1,3,8]}],tags:['conversation']},
  'photos:jobs':{courses:[{semester:1,lessons:[8]}],tags:['jobs']},
  'cards:verbs':{courses:[{semester:1,lessons:[1,3,4,6,7,8,9]}],tags:['verbs','present']}
});
function positiveNumber(value) {
  const number = Number(value);
  return Number.isSafeInteger(number) && number > 0 ? number : null;
}
function lessonNumber(value) {
  const match = String(value ?? '').match(/^(?:L|Lesson\s*)?(\d+)$/i);
  return match ? positiveNumber(match[1]) : null;
}
function normaliseCourses(values) {
  const courses = new Map();
  for(const value of Array.isArray(values)?values:[]) {
    const semester=positiveNumber(value?.semester);
    if(!semester)continue;
    const lessons=courses.get(semester) || new Set();
    for(const lesson of Array.isArray(value.lessons)?value.lessons:[]) {
      const number=lessonNumber(lesson);
      if(number)lessons.add(number);
    }
    courses.set(semester,lessons);
  }
  return [...courses].sort(([a],[b])=>a-b).map(([semester,lessons])=>({semester,lessons:[...lessons].sort((a,b)=>a-b)}));
}
export function verbTagOptions(verb) {
  if(!verb)return {};
  const tags={family:verb.courseGroup,group:verb.kind};
  // Explicit course references keep repeated lesson numbers distinct across semesters.
  if(Array.isArray(verb.courses)&&verb.courses.length)return {...tags,courses:normaliseCourses(verb.courses)};
  const lessons=Array.isArray(verb.lessons)&&verb.lessons.length?verb.lessons:
    [...String(verb.source||'').matchAll(/\bLessons?\s+(\d+(?:\s*(?:,|and|&)\s*\d+)*)\b/gi)]
      .flatMap(match=>match[1].match(/\d+/g)||[]);
  return {...tags,...(positiveNumber(verb.semester)?{semester:positiveNumber(verb.semester)}:{}),
    lessons:[...new Set(lessons.map(lessonNumber).filter(Boolean))]};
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
  const original=topicMetadata[id] || {courses:[],tags:words[id]?[id]:[]};
  let courses=original.courses;
  if(Array.isArray(options.courses))courses=options.courses;
  else if(options.lessons?.length)courses=[{semester:positiveNumber(options.semester)||original.courses[0]?.semester||1,lessons:options.lessons}];
  else if(positiveNumber(options.semester)&&original.courses.length)courses=[{semester:options.semester,lessons:original.courses.flatMap(course=>course.lessons)}];
  courses=normaliseCourses(courses);
  const tags=Array.isArray(options.tags)?options.tags.filter(value=>words[value]):[...original.tags];
  for(const value of [options.family,options.focus,options.group])if(words[value])tags.push(value);
  // Keep lessons available to existing consumers; courses is the semester-aware source.
  return {courses,lessons:[...new Set(courses.flatMap(course=>course.lessons))],tags:[...new Set(tags)]};
}
export function renderSemesterLabel(topicId, options = {}) {
  const semesters=metadataFor(topicId,options).courses.map(course=>course.semester);
  if(!semesters.length)return '';
  const list=semesters.join(', '), en=(semesters.length===1?'Semester ':'Semesters ')+list,
    it=(semesters.length===1?'Semestre ':'Semestri ')+list;
  return '<span class="study-semester-label">'+label(en,it)+'</span>';
}
export function renderTopicTags(topicId, options = {}) {
  const {courses,tags}=metadataFor(topicId,options);
  if(!courses.length&&!tags.length)return '';
  const showSemester=options.showSemester!==false, multiple=courses.length>1;
  const course=courses.map(({semester,lessons})=>{
    const groups=lessonGroups(lessons);
    if(!showSemester&&!groups.length)return '';
    return '<span class="study-course-tags" role="group" aria-label="Related Lessons">'+
      (showSemester?'<span class="study-tag study-tag-course study-tag-semester" title="Semester '+semester+'" aria-label="Semester '+semester+'">S'+semester+'</span>':'')+
      groups.map(group=>'<span class="study-tag study-tag-course study-tag-lesson" title="'+esc('Lesson '+group.lessons.join(', '))+'">'+
        (!showSemester&&multiple?'S'+semester+' · ':'')+group.label+'</span>').join('')+'</span>';
  }).join('');
  return '<div class="study-topic-tags" aria-label="Topic Tags">'+course+tags.map(key=>{
    const [en,it,colour]=words[key];
    return '<span class="study-tag study-tag-'+colour+'">'+label(en,it)+'</span>';
  }).join('')+'</div>';
}
export function renderTagKey(){
  return '<details class="study-tag-key"><summary>Tag Key</summary><dl><div><dt>'+renderSemesterLabel('articles')+'</dt><dd>'+label('Course','Corso')+'</dd></div><div><dt><span class="study-tag study-tag-course study-tag-lesson">L2</span></dt><dd>Lesson 2</dd></div><div><dt><span class="study-tag study-tag-verbs">'+label('Verbs','Verbi')+'</span></dt><dd>Topic</dd></div></dl><p>Lesson tags show related course material.</p></details>';
}
