import './daily-verbs.js?v=20261125language';
import './daily-patterns.js';
import './daily-phrases.js';
import {referencePracticeTopics, referencePracticeExercises} from './reference-practice-questions.js?v=20261201topics1';
import {getVisualItems} from './visual-exercise-bank.js?v=20261201topics1';

export const practiceTopicsHref = '/?page=today&tab=practice';
export function dailyTopicHref(topic, options = {}) {
  const query = new URLSearchParams({page:'today',tab:'practice',topic});
  for (const key of ['family','group','verb','focus','retry']) if (options[key]) query.set(key, options[key]);
  return '/?' + query;
}

const patterns = window.ItalianDailyPatterns.topics;
const extra = new Map(referencePracticeTopics.map(topic => [topic.id,topic]));
export const dailyPracticeTopics = Object.freeze([
  {id:'verbs',title:'Verb forms',description:'Practise all six present forms. Choose a verb, a family or a type of question.'},
  patterns.find(topic => topic.id === 'articles'),
  extra.get('noun-endings'),
  patterns.find(topic => topic.id === 'prepositions'),
  {id:'questions',title:'Questions and classroom phrases',description:'Ask who, what, where, when, why and how. Practise asking for help.'},
  {id:'objects',title:'Direct objects',description:'Find who or what the verb acts on, and distinguish it from a place or a recipient.'},
  patterns.find(topic => topic.id === 'sounds'),
  extra.get('spelling')
]);

const questions = new Map();
export function dailyPracticeExercises(topic) {
  if (!questions.has(topic)) {
    const rows = topic === 'verbs' ? window.ItalianDailyVerbs.verbs.flatMap(verb =>
      window.ItalianDailyVerbs.exercises(verb.name).map(question => ({...question,verbName:verb.name}))) :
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
    {id:'daily',title:'Daily questions',description:'Short rounds, with room to write and recall.',topics:dailyPracticeTopics.map(topic => ({
      ...topic,id:'daily:' + topic.id,dailyId:topic.id,unit:'questions',
      ids:dailyPracticeExercises(topic.id).map(question => question.id),href:dailyTopicHref(topic.id),
      retryHref:dailyTopicHref(topic.id,{retry:'wrong'})
    }))},
    {id:'visual',title:'Visual exercises',description:'Move the answers into place, then study the pattern.',topics:[
      ...visualTopics.map(([activity,title,description]) => ({id:'visual:' + activity,title,description,unit:'matches',
        ids:getVisualItems(activity).map(item => item.id),href:'/?page=visual-exercises&activity=' + activity,
        retryHref:'/?page=visual-exercises&activity=' + activity + '&retry=wrong'})),
      {id:'photos:jobs',title:'Jobs in photographs',description:'Use real-world clues to recognise a job and its Italian name.',unit:'photographs',ids:photoIds,
        href:'/?page=jobs-in-photos',retryHref:'/?page=jobs-in-photos&retry=wrong'}
    ]},
    {id:'flashcards',title:'Flashcards',description:'Recall the answer aloud, then rate how well you remembered it.',topics:[
      {id:'cards:verbs',title:'Daily Verb Flashcards',description:'Present forms, patterns and everyday uses from across the course.',unit:'cards',ids:cardIds,selfAssessed:true,
        href:'/?page=card&lesson=PRACTICE',retryHref:'/?page=card&lesson=PRACTICE&retry=wrong'}
    ]}
  ];
}
