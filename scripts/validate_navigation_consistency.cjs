#!/usr/bin/env node
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const chrome=require('../course-site-header-v1.js');
for(const page of ['index.html','study/study-sheets.html']){
 const html=read(page);
 assert.match(html,/course-site-header-v1\.css\?v=/,'Missing shared header style: '+page);
 assert.match(html,/course-site-header-v1\.js\?v=/,'Missing shared header code: '+page);
 const first=html.indexOf('course-site-header-v1.js');
 const second=html.indexOf(page==='index.html'?'guided-course-v2.js':'study-editorial-v1.js');
 assert.ok(first>=0&&first<second,'Shared header code must load first: '+page);
}
for(const file of ['guided-course-v2.js','study/study-editorial-v1.js']){
 const content=read(file);
 assert.match(content,/ItalianCourseChrome\.header\(/,file+' has a separate header');
 assert.match(content,/ItalianCourseChrome\.breadcrumb\(/,file+' has a separate breadcrumb');
}
let variants=0;
for(const italianFirst of [true,false])for(const dark of [true,false])for(const menuOpen of [true,false]){
 const opts={current:'topics',italianFirst,dark,menuOpen};
 const guided=chrome.header({...opts,context:'guided'});
 const study=chrome.header({...opts,context:'study',mode:'learn'});
 const omitRoutes=s=>s.replace(/href="[^"]*"/g,'href="ROUTE"');
 assert.equal(omitRoutes(guided),omitRoutes(study),'Header elements differ between pages');
 assert.match(guided,/aria-controls="courseSiteNavigation courseSiteComments"/);
 assert.match(guided,/data-guide-label-order/);
 assert.match(study,/data-study-editorial-language/);
 assert.equal((guided.match(/class="editorial-label-sub"/g)||[]).length,4);
 assert.equal((study.match(/class="editorial-label-sub"/g)||[]).length,4);
 for(const [html,base] of [[guided,'https://course.test/'],[study,'https://course.test/study/study-sheets.html']]){
  const today=Array.from(html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)).find(item=>item[2].includes('Today'));
  assert.ok(today,'Shared header must have exactly one Today menu entry');
  const todayURL=new URL(today[1],base);
  assert.equal(todayURL.pathname,'/');
  assert.equal(todayURL.searchParams.get('page'),'today');
  assert.ok(!html.includes('Daily Practice')&&!html.includes('Daily Focus'),'No duplicate Focus or Practice top navigation');
  assert.ok(html.indexOf('data-search-open') < html.indexOf('data-guide-comment'),'Search must precede Comments in keyboard order');
  const icon=html.match(/<button[^>]*data-guide-comment[^>]*>([\s\S]*?)<\/button>/);
  assert.ok(icon&&icon[1].includes('<svg')&&!icon[1].includes('M8 11.3h8'),'Comments control should be a plain speech bubble');
  assert.match(icon[1],/<svg[^>]*fill="currentColor"/,'Comments bubble should be filled');
  assert.match(html,/data-search-open[^>]*><svg[^>]*fill="none"/,'Search should remain outlined');

 }
 assert.match(guided,/aria-current="page"/);
 assert.match(guided, /data-guide-comment[^>]*aria-label="Comments"/);
 assert.match(study, /data-study-editorial-comment[^>]*aria-label="Comments"/);
 variants++;
}
const breadcrumbs=[
 chrome.breadcrumb({homeHref:'?page=home',homeRoute:true,segments:[{label:'Lessons',href:'?page=lessons',route:'lessons'},{label:'Lesson 1'}]}),
 chrome.breadcrumb({homeHref:'../?page=home',segments:[{label:'Study sheets',href:'study-sheets.html'},{label:'Plurals and articles'}]})
];
for(const html of breadcrumbs){
 assert.match(html,/<nav class="course-site-breadcrumb" aria-label="Breadcrumb">/);
 assert.doesNotMatch(html,/editorial-label|lang="it"|Schede di studio|Lezione/,'Breadcrumb contains Italian');
 assert.match(html,/>Home<\/a>/);
}
for(const html of [chrome.footer(), read('index.html')]){
 const updated=html.match(/<time datetime="2026-12-07">(.*?)<\/time>/s);
 assert.ok(updated && updated[1].includes("Last updated 7 December 2026"));
}
const css=read('course-site-header-v1.css');
assert.match(css,/\.course-site-navigation \.editorial-label-main\{[^}]*font-weight:600/);
assert.match(css,/\.course-site-navigation \.editorial-label-sub\{[^}]*font-size:12px/);
assert.match(css,/@media\(max-width:960px\)/);
assert.match(css,/\.course-site-navigation\.is-open/);
console.log('PASS '+variants+' identical header variants, responsive navigation and localisable breadcrumb source labels.');

// Keep non-instructional metadata off live study pages.
const detail=read('study/study-sheets-v5.js');
const shell=read('study/study-sheets.html');
for(const phrase of ['Resource type:', 'Study basis:', 'Nine independent guides.', 'sheet-library-tag']){
 assert.ok(!detail.includes(phrase), 'Redundant study metadata remains: '+phrase);
}
assert.doesNotMatch(shell, /Study resources<\/p>|Browse nine focused study sheets/, 'Redundant study sheet introduction remains');
assert.doesNotMatch(detail, /class="quiz-intro"|Typed answers accept punctuation/, 'Remove the generic answer guidance');
assert.doesNotMatch(read('study/guided-sheet-pilot-v1.js'), /<summary>Answer tips/, 'Remove the generic answer tips control');
assert.match(detail, /class="hint-button"/, 'Keep the question-specific hint');
console.log('PASS redundant study preambles removed; learning instructions preserved.');
