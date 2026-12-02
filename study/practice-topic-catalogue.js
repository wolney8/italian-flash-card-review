import './daily-verbs.js?v=20261202practicequality1';
import './daily-patterns.js?v=20261202practicequality1';
import './daily-phrases.js?v=20261202practicequality1';
import './self-contained-practice.js?v=20261202selfcontained1';
import {referencePracticeTopics, referencePracticeExercises} from './reference-practice-questions.js?v=20261202practicequality1';
import {getVisualItems} from './visual-exercise-bank.js?v=20261202practicequality1';

export const practiceTopicsHref = '/?page=today&tab=practice';
export function dailyTopicHref(topic, options = {}) {
  const query = new URLSearchParams({page:'today',tab:'practice',topic});
  for (const key of ['family','group','verb','focus','retry']) if (options[key]) query.set(key, options[key]);
  return '/?' + query;
}

const patterns = window.ItalianDailyPatterns.topics;
const extra = new Map(referencePracticeTopics.map(topic => [topic.id,topic]));
export const dailyPracticeTopics = Object.freeze([
  {id:'verbs',title:'Verb Forms',description:'Choose A Verb, Family Or Question Type'},
  {...patterns.find(topic => topic.id === 'articles'),description:'Definite, Indefinite And Partitive Forms'},
  {...extra.get('noun-endings'),description:'Singular, Plural And Spelling Changes'},
  {...patterns.find(topic => topic.id === 'prepositions'),description:'Simple And Joined Prepositions'},
  {id:'questions',title:'Questions And Classroom Phrases',description:'Question Words And Classroom Requests'},
  {id:'conversation-reading',title:'Conversation And Reading',description:'Wellbeing, Family Ages And Personal Profiles'},
  {id:'objects',title:'Direct Objects',description:'Who Or What Receives The Action'},
  {...patterns.find(topic => topic.id === 'sounds'),description:'Hard And Soft C And G'},
  {...extra.get('spelling'),description:'Letter Names And City Code Words'}
]);

const questions = new Map();
export function dailyPracticeExercises(topic) {
  if (!questions.has(topic)) {
    const rows = topic === 'verbs' ? window.ItalianDailyVerbs.verbs.flatMap(verb =>
      window.ItalianDailyVerbs.exercises(verb.name).map(question => ({...question,verbName:verb.name}))) :
      topic === 'conversation-reading' ? window.ItalianSelfContainedPractice.exercises() :
      ['questions','objects'].includes(topic) ? window.ItalianDailyPhrases.exercises(topic) :
      extra.has(topic) ? referencePracticeExercises(topic) : window.ItalianDailyPatterns.exercises(topic);
    questions.set(topic, rows);
  }
  return questions.get(topic);
}

const visualTopics = [
  ['verbs','Match verb endings','Join each stem to the ending for its subject.'],
  ['forms','Match whole verb forms','Match all six people to complete present-tense forms.'],
  ['articles','Match articles','Choose articles and joined forms using gender, number and noun beginnings.'],
  ['numbers','Match Italian numbers','Practise number words, from zero to thousands and ages.'],
  ['sounds','Sort C and G sounds','Read the spelling and sort words by their hard or soft sound.'],
  ['sentence','Build a sentence','Put everyday Italian phrases into a meaningful order.']
];

export function practiceCatalogue({photoIds = null, cardIds = null} = {}) {
  return [
    {id:'daily',title:'Written Practice',description:'Type Or Choose An Answer',topics:dailyPracticeTopics.map(topic => ({
      ...topic,id:'daily:' + topic.id,dailyId:topic.id,unit:'questions',
      ids:dailyPracticeExercises(topic.id).map(question => question.id),href:dailyTopicHref(topic.id),
      retryHref:dailyTopicHref(topic.id,{retry:'wrong'})
    }))},
    {id:'visual',title:'Visual Exercises',description:'Match, Sort And Build',topics:[
      ...visualTopics.map(([activity,title,description]) => ({id:'visual:' + activity,title,description,unit:'matches',
        ids:getVisualItems(activity).map(item => item.id),href:'/?page=visual-exercises&activity=' + activity,
        retryHref:'/?page=visual-exercises&activity=' + activity + '&retry=wrong'})),
      {id:'photos:jobs',title:'Jobs in photographs',description:'Use real-world clues to recognise a job and its Italian name.',unit:'photographs',ids:photoIds,
        href:'/?page=jobs-in-photos',retryHref:'/?page=jobs-in-photos&retry=wrong'}
    ]},
    {id:'flashcards',title:'Flashcards',description:'Recall, Reveal And Rate',topics:[
      {id:'cards:verbs',title:'Daily Verb Flashcards',description:'Present forms, patterns and everyday uses from across the course.',unit:'cards',ids:cardIds,selfAssessed:true,
        href:'/?page=card&lesson=PRACTICE',retryHref:'/?page=card&lesson=PRACTICE&retry=wrong'}
    ]}
  ];
}
