(function(root){
 const {lesson,sheets}=root.ItalianLesson10,map=root.ItalianLibraryMap;
 if(map.lessons.some(l=>l.id===lesson.id))return;
 map.lessons.push(lesson);
 const ui=root.ItalianUILibraryMessages ||= {};
 ui[lesson.title]=lesson.it;
 for(const {slug,title,titleIt,category,deck} of sheets){
   map.labels[slug]=[title,titleIt];ui[title]=titleIt;
   map.topics.push({id:slug,title,it:titleIt,category,sets:[slug],flashcards:{lesson:'L10',deck}});
 }
 if(root.ItalianLibraryContent)root.ItalianLibraryContent.sheets.push(...sheets);
 map.homework.L10={book:[]};
 const tasks=['Complete parts A–D, including the ten infinitives.','Practise introductions, family, articles, work and negatives.','Conjugate the verbs and write 6–8 sentences about yourself.'];
 const handouts=sheets.filter(s=>s.sourceKind==='Homework').map((s,i)=>({id:s.slug,label:s.title,task:tasks[i],links:[{set:s.slug,label:s.title}],source:{file:s.questions[0].source,locator:['p. 1','pp. 1–3','pp. 3–4'][i],sourceId:s.slug}}));
 root.ItalianHomeworkEvidence.L10={book:[],handouts,reference:[{id:'l10-ref',label:'p. 233',task:'Optional textbook reading on the present tense.',source:{file:'Session 10 - 01.12.2026 - Minutes.pdf',locator:'p. 2',sourceId:'l10-minutes'}}]};
})(window);
