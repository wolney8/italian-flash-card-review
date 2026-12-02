import {escapeHTML as esc, grammarText, grammarLabel, italian} from './grammar-reference-format.js?v=20261129stable1';
import './verb-reference-view.js?v=20261126references1';

const people = [
  ['io', 'I'], ['tu', 'you, informal singular'], ['lui / lei / Lei', 'he / she / formal you'],
  ['noi', 'we'], ['voi', 'you, plural'], ['loro', 'they']
];
// English present forms are authored alongside the checked Italian paradigms;
// they are only shown after a check, so they cannot give away a matching task.
const englishVerbs = {
  avere:['have','has'],fare:['do / make','does / makes'],venire:['come','comes'],andare:['go','goes'],
  lavorare:['work','works'],parlare:['speak','speaks'],abitare:['live / reside','lives / resides'],
  studiare:['study','studies'],mangiare:['eat','eats'],vivere:['live','lives'],vedere:['see','sees'],
  leggere:['read','reads'],scrivere:['write','writes'],dormire:['sleep','sleeps'],aprire:['open','opens'],
  finire:['finish','finishes'],potere:['can','can'],volere:['want','wants'],capire:['understand','understands'],
  prendere:['take / get / have','takes / gets / has']
};
function englishForm(verb,index) {
  const be = ['am','are','is','are','are','are'];
  const subject = ['I','you','he / she','we','you','they'][index];
  let base,third;
  if (verb.name === 'essere' || verb.name === 'chiamarsi') {
    const ending = verb.name === 'chiamarsi' ? ' called' : '';
    base = be[index] + ending;third = 'are' + ending;
  } else if (verb.name === 'stare') {
    base = be[index] + (index === 2 ? ' / feels / stays' : ' / feel / stay');
    third = 'are / feel / stay';
  } else {
    const forms = englishVerbs[verb.name];
    if (!forms) return people[index][1] + ' · ' + verb.meaning;
    base = forms[index === 2 ? 1 : 0];third = forms[0];
  }
  return subject + ' ' + base + (index === 1 ? ' (informal singular)' :
    index === 2 ? '; you ' + third + ' (formal)' : index === 4 ? ' (plural)' : '');
}
const strategies = {
  articles:'Check the noun’s gender, then singular or plural, then its starting sound. Keep correct matches and move the tiles marked “Check”.',
  verbs:'Read the subject first. Then join the written stem and ending into one whole verb. Keep the correct matches while you try the others.',
  forms:'Say the subject and the whole verb together. Check whether you are speaking about one person or several people.',
  sounds:'Look at the c or g and the letters beside it. Read the sound aloud before choosing its group.',
  numbers:'Read the Italian word aloud and break it into the number parts you recognise. Compare it with the digits in the box.',
  sentence:'Read the English meaning, then the job of each box. Check the subject, the verb and the remaining parts in that order.'
};

function example(phrase, meaning, note = '', verb) {
  return '<li class="visual-example">' + (verb ? window.ItalianVerbReferenceView.formatItalian(phrase,verb) : italian(phrase)) +
    (meaning ? '<span class="learning-gloss" lang="en-GB">' + esc(meaning) + '</span>' : '') +
    (note ? '<p class="visual-example-note">' + grammarText(note) + '</p>' : '') + '</li>';
}
const list = contents => '<ul class="visual-example-list" role="list">' + contents + '</ul>';
const verbFor = (round, verbs) => verbs.find(verb => verb.name === round.verbName);

function verbUse(verb) {
  const use = verb?.uses?.find(item => item.italian && item.english);
  return use ? example(use.italian, use.english, use.note || '',verb) :
    verb?.example ? example(verb.example, verb.translation || '','',verb) : '';
}

/** Complete examples are available only after the round is solved or revealed. */
export function renderRoundExamples(round, activity, verbs = []) {
  if (round.examplesHTML) return round.examplesHTML;
  const verb = verbFor(round, verbs);
  if (verb) {
    return '<p class="visual-example-note"><span>All six present forms.</span> ' + italian(verb.name) +
      ' (<span class="learning-gloss" lang="en-GB">' + esc(verb.meaning) + '</span>). <span data-ui-block>' +
      grammarText('Singular forms come first, then plural forms.') + '</span></p>' + list(people.map(([subject],index) =>
        '<li class="visual-example"><span class="learning-it" lang="it">' + esc(subject) + ' ' +
        window.ItalianVerbReferenceView.formatForm(verb,index) + '</span><span class="learning-gloss" lang="en-GB">' + esc(englishForm(verb,index)) +
        '</span></li>').join('')) + (verbUse(verb) ? list(verbUse(verb)) : '');
  }
  if (activity === 'sentence') {
    return list(example(round.model,round.english)) + '<ol class="visual-example-list" role="list">' +
      round.tiles.map(tile => example(tile.text,round.boxes[tile.box])).join('') + '</ol>';
  }
  if (activity === 'sounds' || activity === 'numbers') {
    return list(round.tiles.map(tile => example(tile.answerText || tile.text,
      tile.meaning || tile.answerMeaning || round.boxes[tile.box],
      (activity === 'sounds' ? 'Sound group: ' : 'Digits: ') + round.boxes[tile.box])).join(''));
  }
  return list(round.boxes.map((box,index) => example(
    round.tiles.filter(tile => tile.box === index).map(tile => tile.answerText || tile.text).join(' · '),box)).join(''));
}

function compactExamples(round, activity, verbs, state) {
  const finished = state.finished;
  const wrongIndex = !finished && Array.isArray(state.assignments)
    ? round.tiles.findIndex((tile,index) => tile.box !== state.assignments[index]) : -1;
  const modelTile = round.tiles[wrongIndex >= 0 ? wrongIndex : 0];
  if (round.articleReview?.examples?.length) {
    const examples = round.articleReview.examples;
    const word = modelTile?.text;
    // On a retry, work through an actual misplaced tile rather than repeating
    // the first example even when that answer was already correct.
    const retryExample = word && examples.find(item => item.italian === word ||
      item.italian.startsWith(word + ' ') || item.italian.endsWith(' ' + word) ||
      item.italian.endsWith('’' + word) || (word.endsWith('’') && item.italian.startsWith(word)));
    const chosen = finished ? examples.slice(0,2) : [retryExample || examples[0]];
    return list(chosen.map(item =>
      example(item.italian,item.english,item.note || '')).join(''));
  }
  const verb = verbFor(round,verbs);
  if (verb) {
    if (finished && verbUse(verb)) return list(verbUse(verb));
    const index = round.people?.[wrongIndex >= 0 ? wrongIndex : 0] ?? 0;
    return list(example(people[index][0] + ' ' + verb.forms[index],englishForm(verb,index),'',verb));
  }
  if (activity === 'sentence' && finished) return list(example(round.model,round.english));
  // One model supports a retry without revealing the complete answer key.
  return modelTile ? list(example(modelTile.answerText || modelTile.text,
    modelTile.meaning || modelTile.answerMeaning || round.boxes[modelTile.box],
    activity === 'sounds' ? 'Sound group: ' + round.boxes[modelTile.box] :
      activity === 'numbers' && modelTile.answerMeaning ? 'Digits: ' + round.boxes[modelTile.box] : '')) : '';
}

export function renderResultDetail(round, activity, state, verbs = []) {
  if (!state.finished && !state.marked) return '';
  const heading = state.finished ? 'Why these answers work' : 'A pattern to try';
  const explanation = state.finished ? round.articleReview?.note || round.hint : strategies[activity];
  return '<h3>' + heading + '</h3><p class="visual-result-summary">' + grammarText(explanation || '') + '</p>' +
    compactExamples(round,activity,verbs,state) +
    (state.finished ? '<p class="visual-example-note">Open <strong>Examples</strong> above for the full round.' +
      (verbFor(round,verbs) ? ' It includes all six present forms.' : '') + '</p>' : '');
}
