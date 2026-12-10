import {metadataFor, topicTagDefinitions} from './study-topic-tags.js?v=20261202selfcontained2';

/* Presentation metadata only. Set IDs, worksheet IDs and question order remain owned
   by the source catalogue. A related lesson is not a new homework assignment. */
export const libraryCategories = Object.freeze([
  {id:'conversation',en:'Conversation',it:'Conversazione'},
  {id:'verbs',en:'Verbs And Pronouns',it:'Verbi E Pronomi'},
  {id:'grammar',en:'Articles And Agreement',it:'Articoli E Concordanza'},
  {id:'numbers',en:'Numbers And Age',it:'Numeri Ed Età'},
  {id:'sounds',en:'Sounds And Spelling',it:'Suoni E Ortografia'},
  {id:'reference',en:'Mixed Revision',it:'Ripasso Misto'}
].map(category => Object.freeze(category)));

// Explicit semantic tags avoid guessing teaching content from translated titles.
export const libraryTopicTags = Object.freeze(Object.fromEntries(Object.entries({
  greetings:['conversation'],
  introductions:['conversation','questions'],
  register:['conversation'],
  wellbeing:['conversation','questions'],
  alphabet:['spelling','sounds'],
  'c-sounds':['sounds','spelling'],
  'g-sounds':['sounds','spelling'],
  'singular-articles':['articles','definite','indefinite','singular','masculine','feminine'],
  pronouns:['verbs','present'],
  origins:['prepositions','conversation','questions'],
  countries:['conversation'],
  nationality:['masculine','feminine','singular','plural'],
  dialogues:['conversation','questions'],
  avere:['verbs','present','irregular'],
  'silent-h':['verbs','spelling','sounds'],
  'numbers-basic':['numbers'],
  numbers:['numbers'],
  age:['numbers','conversation','questions'],
  family:['conversation','nouns'],
  plurals:['nouns','singular','plural','articles'],
  partitives:['articles','partitive','plural'],
  'sound-review':['sounds','spelling'],
  'town-spelling':['spelling','sounds'],
  essere:['verbs','present','irregular','auxiliary'],
  negatives:['verbs','conversation'],
  intonation:['sounds','questions'],
  questions:['questions','conversation'],
  'verb-drills':['verbs','present','regular','irregular'],
  references:['conversation','verbs','articles','nouns'],
  'l7-families':['verbs','are','ere','ire'],
  'l7-build-are':['verbs','are','endings','regular','present'],
  'l7-core-verbs':['verbs','are','regular','present'],
  'l7-forms':['verbs','are','endings','present'],
  'l7-stress-spelling':['sounds','spelling','verbs'],
  'l7-sentences':['verbs','are','conversation'],
  'l7-connected':['verbs','conversation','articles'],
  'l7-l6-recap':['questions','conversation'],
  'l8-grammar':['verbs','objects','conversation'],
  'l8-sounds':['sounds','spelling'],
  'l8-articles':['articles','definite','indefinite','partitive','prepositions'],
  'l8-verb-tables':['verbs','regular','irregular','present'],
  'l8-verb-choices':['verbs','irregular','present'],
  'l8-jobs-workplaces':['jobs','nouns','conversation'],
  'l8-work-dialogue':['jobs','conversation','questions'],
  'l8-wellbeing':['conversation','questions'],
  'l8-mixed-verbs':['verbs','regular','irregular','present'],
  'l10-verb-families':['verbs','are','ere','ire','endings'],
  'l10-verb-class':['verbs','ire','present'],
  'l10-verb-sentences':['verbs','ire','conversation'],
  'l10-verb-homework':['verbs','ire'],
  'l10-natale':['conversation','nouns'],
  'l10-tombola':['conversation','numbers'],
  'l10-numbers':['numbers'],
  'l10-revision':['articles','jobs','plural','numbers'],
  'l10-verb-revision':['verbs','conversation'],
  'l9-conjugation-groups':['verbs','are','ere','ire'],
  'l9-are-recap':['verbs','are','regular','present'],
  'l9-ere-class':['verbs','ere','regular','present','endings'],
  'l9-ere-homework':['verbs','ere','regular','present']
}).map(([id,tags]) => [id,Object.freeze(tags)])));

const existingLessonCourses = Object.freeze({
  L1:1,L2:2,L3:3,L4:4,L5:5,L6:6,L7:7,L8:8,L9:9,L10:10
});
const lessonOverviewTags = Object.freeze({
  L1:['conversation','questions'],
  L2:['spelling','sounds','articles','definite','indefinite'],
  L3:['verbs','prepositions','conversation'],
  L4:['verbs','numbers','nouns','plural','partitive'],
  L5:['spelling','sounds','nouns','plural','partitive'],
  L6:['numbers','verbs','questions','partitive'],
  L7:['verbs','are','endings'],
  L8:['verbs','irregular','jobs','conversation'],
  L10:['verbs','ire','conversation','numbers'],
  L9:['verbs','ere','regular','present']
});
const extraTopicIds = new Set(['l8-grammar','l8-sounds','l8-articles']);
const list = value => Array.isArray(value) ? Array.from(value) : [];
const unique = values => [...new Set(values.filter(value => value != null && value !== ''))];
const normaliseCourses = courses => metadataFor('',{courses}).courses;
const knownTags = values => unique(list(values)).filter(id => Object.hasOwn(topicTagDefinitions,id));
const titleEn = item => item?.titleEn || item?.title || '';
const titleIt = item => item?.titleIt || item?.it || titleEn(item);

function lessonCourses(lesson) {
  if(Array.isArray(lesson.courses))return normaliseCourses(lesson.courses);
  if(lesson.semester != null) {
    const number=lesson.number ?? lesson.lessonNumber ?? existingLessonCourses[lesson.id];
    return normaliseCourses([{semester:lesson.semester,lessons:list(lesson.lessons).length ? lesson.lessons : [number]}]);
  }
  const number=existingLessonCourses[lesson.id];
  return number ? [{semester:1,lessons:[number]}] : [];
}

function searchText(values) {
  return unique(values.flat(Infinity).filter(value => typeof value === 'string' || typeof value === 'number')
    .map(value => String(value).replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim())).join(' ');
}

function setSearchText(id, map, sets) {
  const subset=map.subsets?.[id], set=sets[id] || subset || {};
  const worksheetId=set.sheet || subset?.sheet || id;
  const worksheet=sets[worksheetId] || {};
  return [id,worksheetId,titleEn(set),titleIt(set),titleEn(subset),titleIt(subset),
    titleEn(worksheet),titleIt(worksheet),map.labels?.[id],map.labels?.[worksheetId]];
}

function semanticSearch(tags, courses) {
  return [tags.flatMap(id => [id,...topicTagDefinitions[id].slice(0,2)]),
    courses.flatMap(course => ['S'+course.semester,'Semester '+course.semester,'Semestre '+course.semester,
      ...course.lessons.flatMap(number => ['L'+number,'Lesson '+number,'Lezione '+number])])];
}

function effectiveSets(map, lesson, topic) {
  return unique(list(map.lessonSets?.[lesson.id+':'+topic.id] ?? topic.sets));
}

function sameSet(leftId, rightId, map, sets) {
  if(leftId===rightId)return true;
  const left=sets[leftId] || map.subsets?.[leftId], right=sets[rightId] || map.subsets?.[rightId];
  if(!left || !right || (left.sheet || leftId)!==(right.sheet || rightId))return false;
  // Subsets share course context only where they actually share question identities.
  if(!Array.isArray(left.indices) || !Array.isArray(right.indices))return true;
  const indices=new Set(left.indices);
  return right.indices.some(index => indices.has(index));
}

/**
 * Build the searchable catalogue after all lesson adapters have registered.
 *
 * Lesson records retain `lesson` as the original source object. `topicIds` are
 * its declared topics; `mainSetIds` are its effective topic sets, and `setIds`
 * additionally includes `extraSetIds` from the lesson's extra-practice array.
 * Topic records retain `topic`, `lessonIds`, its union of effective `setIds`,
 * `category`, and an explicit `extra` grouping flag. Both record types include
 * id, titleEn, titleIt, courses, shared tag IDs, and flat string searchText.
 * Lesson `tags` describe declared topics for filtering; `displayTags` provide
 * a concise authored overview without adding optional revision to the pills.
 * No source objects, worksheet identities or question indices are changed.
 */
export function buildLibraryCatalogue(map = {}, sets = {}) {
  const sourceLessons=list(map.lessons), sourceTopics=list(map.topics);
  const courseByLesson=new Map(sourceLessons.map(lesson => [lesson.id,lessonCourses(lesson)]));
  const sourceByTopic=new Map(sourceTopics.map(topic => [topic.id,topic]));
  const setsByLesson=new Map(sourceLessons.map(lesson => {
    const mainSetIds=unique(list(lesson.topics).flatMap(id => {
      const topic=sourceByTopic.get(id);
      return topic ? effectiveSets(map,lesson,topic) : [];
    }));
    const extraSetIds=unique(list(lesson.extra));
    return [lesson.id,{mainSetIds,extraSetIds,setIds:unique([...mainSetIds,...extraSetIds])}];
  }));
  const topics=sourceTopics.map(topic => {
    const declaredLessons=sourceLessons.filter(lesson => list(lesson.topics).includes(topic.id));
    const setIds=unique([...list(topic.sets),...declaredLessons.flatMap(lesson => effectiveSets(map,lesson,topic))]);
    const relatedLessons=sourceLessons.filter(lesson => declaredLessons.includes(lesson) ||
      setsByLesson.get(lesson.id).setIds.some(lessonSetId => setIds.some(id => sameSet(id,lessonSetId,map,sets))));
    const courses=normaliseCourses([...relatedLessons.flatMap(lesson => courseByLesson.get(lesson.id)),...list(topic.courses)]);
    const tags=knownTags(Array.isArray(topic.tags) ? topic.tags : libraryTopicTags[topic.id]);
    const category=topic.category || 'reference';
    return {
      id:topic.id,titleEn:topic.id==='references'?'Mixed Revision':titleEn(topic),
      titleIt:topic.id==='references'?'Ripasso Misto':titleIt(topic),courses,tags,
      topicIds:[topic.id],setIds,lessonIds:relatedLessons.map(lesson => lesson.id),category,
      extra:typeof topic.extra==='boolean' ? topic.extra : extraTopicIds.has(topic.id),topic,
      searchText:searchText([topic.id,titleEn(topic),titleIt(topic),topic.description,topic.descriptionIt,
        topic.keywords,setIds.map(id => setSearchText(id,map,sets)),semanticSearch(tags,courses)])
    };
  });
  const byTopic=new Map(topics.map(topic => [topic.id,topic]));
  const lessons=sourceLessons.map(lesson => {
    const topicIds=unique(list(lesson.topics));
    const {mainSetIds,extraSetIds,setIds}=setsByLesson.get(lesson.id);
    const relatedTopics=topics.filter(topic => topic.lessonIds.includes(lesson.id));
    const courses=courseByLesson.get(lesson.id);
    const tags=knownTags([...list(lesson.tags),...topicIds.flatMap(id => byTopic.get(id)?.tags || [])]);
    const displayTags=knownTags(Array.isArray(lesson.displayTags) ? lesson.displayTags : lessonOverviewTags[lesson.id] || tags);
    return {
      id:lesson.id,titleEn:titleEn(lesson),titleIt:titleIt(lesson),courses,tags,displayTags,
      topicIds,mainSetIds,setIds,extraSetIds,lesson,
      searchText:searchText([lesson.id,titleEn(lesson),titleIt(lesson),lesson.description,lesson.descriptionIt,
        lesson.keywords,relatedTopics.map(topic => [topic.titleEn,topic.titleIt]),
        setIds.map(id => setSearchText(id,map,sets)),semanticSearch(tags,courses)])
    };
  });
  const categories=libraryCategories.map(category => ({...category}));
  for(const topic of topics) {
    if(categories.some(category => category.id===topic.category))continue;
    const authored=list(map.categories).find(category => category.id===topic.category);
    categories.push({id:topic.category,en:authored?.en || titleEn(authored) || topic.category,
      it:authored?.it || authored?.titleIt || authored?.en || titleEn(authored) || topic.category});
  }
  return {lessons,topics,categories};
}
