#!/usr/bin/env node
// Run with: node scripts/test-catalogue-filters.mjs
import assert from 'node:assert/strict';
import {normaliseSearch, normaliseFilters, filterItems, filterOptions}
  from '../study/catalogue-filter-model.js';
import {catalogueFiltersFromUrl, withCatalogueFilters}
  from '../study/catalogue-filters.js';
import {metadataFor} from '../study/study-topic-tags.js';

const items = [
  {id:'articles',title:'Articles',keywords:['caffè','l’acqua'],
    courses:[{semester:1,lessons:[2,4]}],tags:['articles','partitive']},
  {id:'noun-endings',title:{en:'Noun Endings',it:'Desinenze dei sostantivi'},
    courses:[{semester:1,lessons:[5]}],tags:['nouns','plural']},
  {id:'future-verbs',title:'Verb Forms',description:'Write and recall',
    courses:[{semester:1,lessons:[2]},{semester:2,lessons:[12,10,10]}],tags:['verbs','plural']},
  {id:'future-adjectives',title:'Descriptions',titleIt:'Descrizioni',
    courses:[{semester:2,lessons:[2]},{semester:3,lessons:[11]}],tags:['feminine','plural']}
];
const original = structuredClone(items);
const ids = records => records.map(record => record.id);
const italian = {'Verb Forms':'Forme dei verbi','Write and recall':'Scrivi e ricorda'};
const translations = {translate:(text,language) => language==='it' ? italian[text] || text : text};

// Authored titles, supplied translations and central semantic labels are all searchable.
assert.equal(normaliseSearch('  Caffè — L’ACQUA!  '),'caffe l acqua');
assert.deepEqual(ids(filterItems(items,{query:'CAFFE acqua'})),['articles']);
assert.deepEqual(ids(filterItems(items,{query:'partitivi'})),['articles']);
assert.deepEqual(ids(filterItems(items,{query:'sostantivi'})),['noun-endings']);
assert.deepEqual(ids(filterItems(items,{query:'forme ricorda'},translations)),['future-verbs']);
assert.deepEqual(ids(filterItems(items,{query:'descrizioni'})),['future-adjectives']);
assert.deepEqual(ids(filterItems(items,{query:'ricorda impossible'},translations)),[]);
assert.equal(filterItems([{id:'articles',title:'Articles'}],{tag:'partitive'}).length,1,
  'A catalogue record should inherit existing topic metadata when it has no overrides');

// Semester and lesson must belong to one course, even when a topic spans semesters.
assert.deepEqual(filterItems([items[2]],{semester:2,lesson:2}),[],
  'Semester 2 must not borrow lesson 2 from the same topic’s Semester 1 course');
assert.deepEqual(ids(filterItems(items,{semester:2,lesson:2})),['future-adjectives']);
assert.deepEqual(ids(filterItems(items,{semester:2,lesson:10})),['future-verbs']);
assert.deepEqual(ids(filterItems(items,{semester:1,lesson:10})),[]);
assert.deepEqual(normaliseFilters({query:'  recall  ',semester:'Semester 2',lesson:'Lesson 10',tag:'plural'}),
  {query:'recall',semester:'2',lesson:'10',tag:'plural'});
assert.equal(normaliseFilters({semester:'Semestre 2',lesson:'Lezione 10'}).lesson,'10');
assert.equal(normaliseFilters({semester:'S2',lesson:'L10'}).semester,'2');

// Every selected filter applies, while records retain their stable IDs and identity.
const combined = {query:'ricorda',semester:'2',lesson:'10',tag:'plural'};
const matching = filterItems(items,combined,translations);
assert.deepEqual(ids(matching),['future-verbs']);
assert.equal(matching[0],items[2]);
assert.deepEqual(filterItems(items,{...combined,tag:'feminine'},translations),[]);

// Choices are numeric, deduplicated and course-aware; an empty search does not hide navigation.
assert.deepEqual(filterOptions(items).semesters,[1,2,3]);
assert.deepEqual(filterOptions(items,{semester:2}).lessons,[2,10,12]);
assert.deepEqual(filterOptions(items,{semester:3}).lessons,[11]);
assert.deepEqual(filterOptions(items,{semester:2,lesson:10}).tags.map(tag => tag.id),['plural','verbs']);
assert.deepEqual(filterOptions(items,{semester:2,query:'no such result',tag:'feminine'}),
  filterOptions(items,{semester:2}));
assert.deepEqual(filterItems([],{}),[]);
assert.deepEqual(filterOptions([]),{semesters:[],lessons:[],tags:[]});
assert.deepEqual(items,original,'Filtering and listing options must leave catalogue records unchanged');

// Catalogue lesson selection must not overwrite the flashcard route's separate lesson parameter.
const route = '/?page=card&lesson=PRACTICE&retry=wrong#answer';
const selection = {query:'caffè & plurale',semester:'2',lesson:'10',tag:'plural'};
const carried = withCatalogueFilters(route,selection);
const carriedUrl = new URL(carried,'https://italian.invalid');
assert.deepEqual(catalogueFiltersFromUrl(carried),selection);
assert.equal(carriedUrl.searchParams.get('lesson'),'PRACTICE');
assert.equal(carriedUrl.searchParams.get('courseLesson'),'10');
assert.equal(carriedUrl.searchParams.get('retry'),'wrong');
assert.equal(carriedUrl.hash,'#answer');
assert.equal(withCatalogueFilters(carried,{}),route,'Clearing filters should preserve the activity route and anchor');
const referenceRoute = '?page=today&tab=practice&reference=verb-forms&verb=finire';
const referenceUrl = new URL(withCatalogueFilters(referenceRoute,selection),'https://italian.invalid');
assert.equal(referenceUrl.searchParams.get('reference'),'verb-forms');
assert.equal(referenceUrl.searchParams.get('verb'),'finire');
assert.deepEqual(catalogueFiltersFromUrl('/?page=today&semester=no&courseLesson=-2'),
  {query:'',semester:'',lesson:'',tag:''});

// The supplementary topic must be discoverable and launch the shared on-site questions.
globalThis.window={};
const {practiceCatalogue,dailyPracticeExercises}=await import('../study/practice-topic-catalogue.js');
const practiceCards=practiceCatalogue().flatMap(group=>group.topics);
assert.equal(practiceCards.length,17);
const conversation=practiceCards.find(topic=>topic.id==='daily:conversation-reading');
assert.ok(conversation,'Conversation And Reading is absent from Practice Topics');
assert.equal(conversation.title,'Conversation And Reading');
assert.equal(conversation.unit,'questions');
assert.equal(conversation.ids.length,14);
assert.deepEqual(conversation.ids,window.ItalianSelfContainedPractice.exercises().map(question=>question.id));
assert.deepEqual(dailyPracticeExercises('conversation-reading').map(question=>question.id),conversation.ids);
assert.deepEqual(metadataFor(conversation.id).courses,[{semester:1,lessons:[5,6,9]}]);
for(const tag of ['conversation','questions','numbers','verbs'])assert.ok(metadataFor(conversation.id).tags.includes(tag));
for(const lesson of [5,6,9])assert.deepEqual(ids(filterItems([conversation],{semester:1,lesson})),[conversation.id]);
assert.deepEqual(filterItems([conversation],{semester:2,lesson:5}),[]);
const authoredTranslations={translate:(text,language)=>language==='it'?window.ItalianSelfContainedPractice.messages[text]||text:text};
assert.deepEqual(ids(filterItems(practiceCards,{query:'conversazione lettura'},authoredTranslations)),[conversation.id]);
for(const [href,retry] of [[conversation.href,null],[conversation.retryHref,'wrong']]){
 const target=new URL(href,'https://italian.invalid');
 assert.equal(target.pathname,'/');
 assert.equal(target.searchParams.get('page'),'today');
 assert.equal(target.searchParams.get('tab'),'practice');
 assert.equal(target.searchParams.get('topic'),'conversation-reading');
 assert.equal(target.searchParams.get('retry'),retry);
}

console.log('PASS: catalogue filters — bilingual search, same-course matching, combined filters, stable options, URL round trips and the shared Conversation And Reading topic.');
