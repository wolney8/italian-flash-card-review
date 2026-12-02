#!/usr/bin/env node
// Run with: node scripts/test-library-catalogue-model.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import zlib from 'node:zlib';
import {createRequire} from 'node:module';
import {buildLibraryCatalogue,libraryTopicTags} from '../study/library-catalogue-model.js';
import {filterItems,filterOptions} from '../study/catalogue-filter-model.js';
import {topicTagDefinitions} from '../study/study-topic-tags.js';

const require=createRequire(import.meta.url);
const read=file => fs.readFileSync(new URL('../'+file,import.meta.url),'utf8');
const window={addEventListener(){}};
const context={window,URL,console,document:{
  currentScript:{src:'https://italian.invalid/lesson8-practice/content.js'},
  getElementById:()=>null,querySelectorAll:()=>[],addEventListener(){}
},MutationObserver:class {observe(){}},location:{pathname:'/study/study-sheets.html'}};

// Use the same registration order as study-sheets.html, including all late lessons.
for(const file of [
  'study/library-map-v1.js','study/library-content-v1.js','study/homework-evidence.js',
  'lesson6/content.js','lesson7/content.js','lesson7/integration.js',
  'lesson8-practice/content.js','lesson8-practice/core-study.js','lesson8-practice/study.js',
  'lesson8-practice/catalogue.js','lesson9/content.js','lesson9/catalogue.js',
  'study/daily-verbs.js','study/verb-reference-view.js','study/verb-reference-v1.js',
  'study/self-contained-practice.js'
])vm.runInNewContext(read(file),context,{filename:file});
const bank=require('../study/practice-bank-v1.js'),options=require('../study/practice-options-v1.js');
const encoded=read('study/study-sheets-v5.js').match(/const B="([^"]+)"/)[1];
const original=JSON.parse(zlib.gunzipSync(Buffer.from(encoded,'base64')));
const sheets=window.ItalianSelfContainedPractice.enhance(bank.enhance(
  original.concat(window.ITALIAN_L6.sheets,window.ItalianLesson7Integration.sheets()),
  [],options,window.ItalianVerbReference.verbs).concat(window.ItalianLibraryContent.sheets));
const map=window.ItalianLibraryMap;
const sets=Object.fromEntries(sheets.map(sheet => [sheet.slug,{
  id:sheet.slug,sheet:sheet.slug,title:map.labels[sheet.slug]?.[0] || sheet.title,
  it:map.labels[sheet.slug]?.[1] || sheet.titleIt || sheet.title,
  indices:sheet.questions.map((_,i)=>i)
}]));
for(const [id,subset] of Object.entries(map.subsets))sets[id]={...subset,id};
const snapshot=JSON.stringify({map,sets});
const catalogue=buildLibraryCatalogue(map,sets);
const lesson=id => catalogue.lessons.find(record=>record.id===id);
const topic=id => catalogue.topics.find(record=>record.id===id);

assert.equal(sheets.length,86);
assert.equal(Object.keys(sets).length,90);
assert.equal(catalogue.lessons.length,9);
assert.equal(catalogue.topics.length,50);
assert.equal(Object.keys(libraryTopicTags).length,50);
assert.deepEqual(new Set(catalogue.topics.map(record=>record.id)),new Set(Object.keys(libraryTopicTags)));
assert.equal(catalogue.categories.length,6);
assert.equal(catalogue.categories.find(category=>category.id==='reference').en,'Mixed Revision');
const questionKeys=ids => new Set(ids.flatMap(id=>sets[id].indices.map(index=>sets[id].sheet+'-q'+(index+1))));
assert.deepEqual(catalogue.lessons.map(record=>questionKeys(record.mainSetIds).size),
  [21,96,61,75,96,157,93,115,92],'Main lesson progress includes the supplementary questions without changing original scopes');
for(const record of [...catalogue.lessons,...catalogue.topics]) {
  assert.equal(typeof record.searchText,'string');
  assert.equal(record.setIds.length,new Set(record.setIds).size);
  assert.equal(record.tags.length,new Set(record.tags).size);
  assert.ok(record.tags.every(id=>Object.hasOwn(topicTagDefinitions,id)));
  assert.ok(record.setIds.every(id=>Object.hasOwn(sets,id)),'Every retained set resolves');
  assert.ok(record.courses.length && record.courses.every(course=>course.semester===1));
}
assert.equal(lesson('L1').lesson,map.lessons[0],'Keep the original source lesson object');
assert.equal(topic('greetings').topic,map.topics[0],'Keep the original source topic object');
assert.deepEqual(lesson('L1').courses,[{semester:1,lessons:[1]}]);
assert.deepEqual(lesson('L1').tags,['conversation','questions'],
  'Optional verb revision must not label Lesson 1 as a verb lesson');
assert.deepEqual(lesson('L2').displayTags,['spelling','sounds','articles','definite','indefinite']);
assert.ok(catalogue.lessons.every(record=>record.displayTags.length<=6),'Lesson card pills stay concise');
assert.equal(lesson('L1').mainSetIds.length,3);
assert.equal(lesson('L1').extraSetIds.length,3);
assert.equal(lesson('L1').setIds.length,6);
assert.ok(lesson('L4').mainSetIds.includes('connected-partitives'));
assert.ok(!lesson('L4').mainSetIds.includes('l6-plural-workshop'),'Respect earlier lesson overrides');
assert.ok(lesson('L4').mainSetIds.includes('class4-ages-homework'));
assert.ok(!lesson('L4').mainSetIds.includes('l6-age-dialogue'));
assert.ok(topic('wellbeing').setIds.includes('wellbeing-intro'),'Retain subset IDs in searchable topics');
assert.ok(topic('l7-l6-recap').lessonIds.includes('L6'),'Shared recap is part of the actual L6 material');
assert.ok(topic('l7-l6-recap').lessonIds.includes('L7'));
assert.deepEqual(topic('l8-wellbeing').lessonIds,['L8'],'Related L2 flashcards do not change worksheet ownership');
assert.ok(topic('verb-drills').lessonIds.includes('L1'),'Extra sets give unassigned revision topics real context');
assert.ok(topic('references').lessonIds.includes('L5'));
assert.deepEqual(catalogue.topics.filter(record=>record.extra).map(record=>record.id),
  ['l8-grammar','l8-sounds','l8-articles']);

// Search reaches nested worksheet/subset titles and both languages.
assert.ok(filterItems(catalogue.topics,{query:'spelling names'}).some(record=>record.id==='alphabet'));
assert.ok(filterItems(catalogue.topics,{query:'partitivi'}).some(record=>record.id==='partitives'));
assert.ok(filterItems(catalogue.topics,{query:'wellbeing-intro'}).some(record=>record.id==='wellbeing'));
assert.ok(filterItems(catalogue.lessons,{query:'class4-ages-homework'}).some(record=>record.id==='L4'));
assert.ok(!filterItems(catalogue.lessons,{query:'l6-age-dialogue'}).some(record=>record.id==='L4'));
assert.equal(JSON.stringify({map,sets}),snapshot,'The model must not mutate map, sets or question order');

// A repeated lesson number belongs to its own semester; new content needs no title rules.
const futureMap={
  lessons:[
    {id:'L1',title:'First',it:'Prima',topics:['old'],extra:['shared','shared']},
    {id:'S2-L1',title:'Second Semester',it:'Secondo Semestre',courses:[{semester:2,lessons:[1]}],
      topics:['new','new'],extra:[]},
    {id:'S2-L2',title:'Another Lesson',it:'Altra Lezione',semester:2,number:2,topics:['right'],extra:[],displayTags:['nouns']}
  ],
  topics:[
    {id:'old',title:'Old',it:'Vecchio',category:'grammar',sets:['left'],tags:['nouns']},
    {id:'new',title:'New',it:'Nuovo',category:'future',sets:['new-set'],tags:['verbs'],extra:true},
    {id:'revision',title:'Shared',it:'Condiviso',category:'reference',sets:['shared'],tags:['conversation']},
    {id:'right',title:'Right',it:'Destra',category:'grammar',sets:['right'],tags:['nouns']}
  ],
  lessonSets:{'S2-L1:new':['new-subset','new-subset']},
  subsets:{},categories:[{id:'future',en:'New Grammar',it:'Nuova Grammatica'}]
};
const futureSets={
  left:{sheet:'combined',indices:[0],title:'Left title',it:'Titolo sinistro'},
  right:{sheet:'combined',indices:[1],title:'Right title',it:'Titolo destro'},
  shared:{sheet:'shared',indices:[0],title:'Shared revision',it:'Ripasso condiviso'},
  'new-set':{sheet:'new-set',indices:[0,1],title:'Whole Worksheet',it:'Scheda completa'},
  'new-subset':{sheet:'new-set',indices:[1],title:'Focused Worksheet',it:'Scheda mirata'}
};
const futureSnapshot=JSON.stringify({futureMap,futureSets});
const future=buildLibraryCatalogue(futureMap,futureSets);
assert.deepEqual(filterOptions(future.lessons).semesters,[1,2]);
assert.deepEqual(filterOptions(future.lessons,{semester:2}).lessons,[1,2]);
assert.deepEqual(filterItems(future.lessons,{semester:2,lesson:1}).map(record=>record.id),['S2-L1']);
assert.deepEqual(future.lessons.find(record=>record.id==='S2-L1').mainSetIds,['new-subset']);
assert.deepEqual(future.lessons.find(record=>record.id==='S2-L1').topicIds,['new']);
assert.deepEqual(future.lessons.find(record=>record.id==='S2-L1').displayTags,['verbs']);
assert.deepEqual(future.lessons.find(record=>record.id==='S2-L2').displayTags,['nouns']);
assert.deepEqual(future.lessons.find(record=>record.id==='L1').extraSetIds,['shared']);
assert.deepEqual(future.topics.find(record=>record.id==='old').lessonIds,['L1'],
  'Disjoint aliases of one worksheet do not inherit each other’s lesson membership');
assert.deepEqual(future.topics.find(record=>record.id==='revision').lessonIds,['L1']);
assert.ok(filterItems(future.topics,{query:'scheda mirata',semester:2,lesson:1}).some(record=>record.id==='new'));
assert.equal(future.categories.find(category=>category.id==='future').it,'Nuova Grammatica');
assert.equal(JSON.stringify({futureMap,futureSets}),futureSnapshot);
assert.deepEqual(buildLibraryCatalogue().lessons,[]);
assert.deepEqual(buildLibraryCatalogue().topics,[]);

console.log('PASS: Study Sheets catalogue — 9 lessons, 50 topics, stable sets, overrides, bilingual search, shared subsets and future semesters.');
