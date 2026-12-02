/* Concepts for the question being shown, independent of course/catalogue tags.
 * Only the instruction and visible cue metadata are read: an answer, a hidden
 * hint or an explanation must never decide which pills appear before recall. */
const labels = Object.freeze({
  plural:['Plural','Plurale','plural'], singular:['Singular','Singolare','singular'],
  article:['Article','Articolo','articles'], noun:['Noun','Sostantivo','nouns'],
  definite:['Definite','Determinativo','definite'],
  indefinite:['Indefinite','Indeterminativo','indefinite'],
  partitive:['Partitive','Partitivo','partitive'],
  verb:['Verb','Verbo','verbs'], present:['Present Tense','Presente','present'],
  endings:['Endings','Desinenze','endings'],
  are:['1st Conjugation','1ª Coniugazione','are'],
  ere:['2nd Conjugation','2ª Coniugazione','ere'],
  ire:['3rd Conjugation','3ª Coniugazione','ire'],
  auxiliary:['Auxiliaries','Ausiliari','auxiliary'],
  subject:['Subject','Soggetto','verbs'], pronoun:['Pronoun','Pronome','verbs'],
  prepositions:['Prepositions','Preposizioni','prepositions'],
  sounds:['Pronunciation','Pronuncia','sounds'],
  spelling:['Spelling','Ortografia','spelling'], alphabet:['Alphabet','Alfabeto','spelling'],
  questions:['Questions','Domande','questions'],
  conversation:['Conversation','Conversazione','conversation'],
  meaning:['Meaning','Significato','conversation'],
  formal:['Formal','Formale','questions'], informal:['Informal','Informale','conversation'],
  objects:['Direct Object','Complemento Oggetto','objects'],
  sentence:['Sentence Parts','Elementi Della Frase','objects'],
  numbers:['Numbers','Numeri','numbers'], jobs:['Jobs','Professioni','jobs']
});
const esc = value => String(value ?? '').replace(/[&<>"']/g, char =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const plain = value => String(value ?? '').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
const unique = keys => [...new Set(keys.filter(key => Object.hasOwn(labels,key)))];
const normaliseTopic = value => String(value ?? '').replace(/^daily:/,'').toLowerCase();

function explicitNumber(task) {
  // A task asking the learner to distinguish the two must not select either.
  const plural = /\bplural\b/i.test(task), singular = /\bsingular\b/i.test(task);
  return plural !== singular ? (plural ? 'plural' : 'singular') : '';
}
function articleKind(task, skill) {
  if (['definite','indefinite','partitive'].includes(skill)) return skill;
  const mentioned = ['definite','indefinite','partitive'].filter(kind =>
    new RegExp('\\b'+kind+'\\b','i').test(task));
  if (mentioned.length) return mentioned.length === 1 ? mentioned[0] : '';
  if (/[“"‘']some[”"’']/i.test(task)) return 'partitive';
  if (/[“"‘'](?:from )?a(?:n)?[”"’']/i.test(task)) return 'indefinite';
  if (/[“"‘'](?:(?:in|on|from) )?the[”"’']/i.test(task)) return 'definite';
  return '';
}
function visibleSubjectNumber(question) {
  const subjects = (Array.isArray(question.stimulus) ? question.stimulus : [])
    .filter(row => /^(?:subject|pronoun)$/i.test(plain(row.label)) && row.lang === 'it')
    .map(row => plain(row.text).toLowerCase());
  const singular = subjects.some(text => /^(?:io|tu|lui|lei|esso|essa)(?:\s*\/\s*(?:lui|lei))*$/.test(text));
  const plural = subjects.some(text => /^(?:noi|voi|loro|essi|esse)$/.test(text));
  return plural !== singular ? (plural ? 'plural' : 'singular') : '';
}
function verbFamily(question, context, task) {
  const verb = context.verb;
  if (!verb || !verb.name) return '';
  // A retained reference selection must not label an unrelated question.
  if (question.verbName ? question.verbName !== verb.name :
    !task.toLowerCase().includes(String(verb.name).toLowerCase())) return '';
  // Family is useful context for forming a verb, but not when it is the answer.
  if (/\b(?:which|what|identify|choose|name)\b.*\b(?:family|conjugation|group)\b/i.test(task)) return '';
  return ['are','ere','ire','auxiliary'].includes(verb.courseGroup) ? verb.courseGroup : '';
}

/**
 * Return stable concept keys for a single question.
 * context: {topicId, verb}; Focus questions already carry their own topicId.
 * Future authored questions may provide conceptTags, using the keys above.
 * Course tags (including question.tags) are intentionally never consumed.
 */
export function questionTagKeys(question, context = {}) {
  if (!question || typeof question !== 'object' || question.type === 'reading') return [];
  if (Array.isArray(question.conceptTags)) return unique(question.conceptTags);
  const task = plain(question.task);
  if (!task) return [];
  const topic = normaliseTopic(question.topicId || context.topicId || context.topic);
  const skill = String(question.skill || '').toLowerCase();
  const id = String(question.sourceId || question.id || '').replace(/^daily:/,'');
  const number = explicitNumber(task);
  const kind = articleKind(task, skill);
  const has = expression => expression.test(task);

  // These questions explicitly name the requested number. The cue is the
  // opposite number, so its "Singular"/"Plural" label must not become the tag.
  if (topic === 'noun-endings' || /^noun-endings-/.test(id) ||
      (number && has(/\b(?:noun|phrase)\b/i) && has(/\b(?:write|change|make|form)\b/i))) {
    return unique([number,kind,has(/\barticle\b/i) ? 'article' : '', 'noun']);
  }

  if (topic === 'spelling' || /^spelling-(?:letter|code)-/.test(id) ||
      has(/\b(?:letter name|name of this letter|spelling phrase|spelling code)\b/i)) {
    return has(/\b(?:code|spelling phrase)\b/i) ? ['alphabet','spelling'] : ['alphabet','sounds'];
  }

  if (topic === 'sounds' || /^sounds-/.test(id) ||
      has(/\b(?:pronounce|pronunciation|same sound|missing letters)\b/i)) {
    const spelling = has(/\b(?:spell|spelling|missing letters)\b/i);
    // Never add "hard"/"soft": recognising that sound is often the question.
    return spelling ? ['sounds','spelling'] : ['sounds'];
  }

  if (topic === 'prepositions' || /^prepositions-/.test(id) ||
      has(/\bpreposition\b/i)) {
    return unique(['prepositions',kind,kind ? 'article' : '']);
  }

  if (topic === 'articles' || /^articles-/.test(id) || has(/\b(?:article|partitive)\b/i)) {
    return unique([number,kind,'article',has(/\b(?:plural|singular) noun\b/i) ? 'noun' : '']);
  }

  const verbQuestion = topic === 'verbs' || /^verb-/.test(id) ||
    has(/\b(?:present(?:-tense)? form|verb form|conjugate|conjugation|missing ending)\b/i);
  if (verbQuestion) {
    // Phrase gaps in the verb bank can ask for an article, a linking word or
    // a meaning. They are not all conjugation questions.
    if (skill === 'phrase') {
      if (has(/\b(?:mean|meaning)\b/i)) return ['verb','meaning'];
      if (has(/\b(?:verb|present|form of)\b/i)) return ['verb','conversation'];
      return ['conversation'];
    }
    const chooseSubject = has(/\b(?:choose|identify|write|name|which)\b.*\bsubject\b/i) &&
      !has(/\bform\b.*\b(?:for|with) this subject\b/i);
    const isForm = /^(?:whole|match|ending)$/.test(skill) ||
      has(/\b(?:present(?:-tense)? form|present tense|form of|conjugate|missing ending)\b/i);
    const present = has(/\bpresent(?:[- ]tense)?\b/i) || question.tense === 'present' ||
      (/^verb-/.test(id) && !has(/\b(?:past|future|imperfect|conditional|subjunctive|imperative)\b/i));
    if (isForm) return unique([
      chooseSubject || !has(/\b(?:form|ending|conjugate)\b/i) ? '' : visibleSubjectNumber(question),
      chooseSubject ? 'subject' : '', 'verb', skill === 'ending' ? 'endings' : '',
      present ? 'present' : '', verbFamily(question,context,task)
    ]);
    return unique([has(/\bpronoun\b/i) ? 'pronoun' : '',
      has(/\bsubject\b/i) ? 'subject' : '', 'verb',
      has(/\bending\b/i) ? 'endings' : '']);
  }

  if (topic === 'questions' || /^questions-/.test(id)) {
    const asksQuestion = has(/\b(?:question|ask|asks)\b/i);
    return unique([asksQuestion ? 'questions' : 'conversation',
      has(/\b(?:spell|spelt|spelling)\b/i) ? 'spelling' : '',
      has(/\binformal\b/i) ? 'informal' : has(/\b(?:formal|polite)\b/i) ? 'formal' : '']);
  }
  if (topic === 'objects' || /^objects-/.test(id)) {
    // This bank also contains subjects, indirect objects and descriptions.
    // Labelling every row "Direct Object" would give the wrong lesson.
    return has(/\bdirect object\b/i) ? ['objects'] :
      has(/\bsubject\b/i) ? ['subject','sentence'] : ['sentence'];
  }
  if (topic === 'numbers' || has(/\b(?:number|numbers|calculate|calculation)\b/i)) return ['numbers'];

  // Focus can supply mixed worksheet/card questions without daily IDs. Use
  // concepts named by that instruction, not its broad source deck or lesson.
  return unique([
    number,has(/\bnoun\b/i) ? 'noun' : '',
    has(/\bdirect object\b/i) ? 'objects' : '',
    has(/\bsubject\b/i) ? 'subject' : '',
    has(/\bpronoun\b/i) ? 'pronoun' : '',
    has(/\b(?:question word|ask a question)\b/i) ? 'questions' : '',
    has(/\b(?:job|profession)\b/i) ? 'jobs' : '',
    has(/\b(?:greet|greeting|introduce yourself)\b/i) ? 'conversation' : ''
  ]);
}

export function renderQuestionTags(question, context = {}) {
  const keys = questionTagKeys(question,context);
  if (!keys.length) return '';
  return '<div class="study-topic-tags question-topic-tags">' + keys.map(key => {
    const [en,it,colour] = labels[key];
    return '<span class="study-tag study-tag-'+colour+'" data-question-concept="'+key+'">' +
      '<span class="editorial-label"><span class="editorial-label-main" lang="en">'+esc(en)+'</span>' +
      '<span class="editorial-label-sub" lang="it">'+esc(it)+'</span></span></span>';
  }).join('') + '</div>';
}
