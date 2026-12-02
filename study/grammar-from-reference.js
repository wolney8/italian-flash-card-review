/* Additional reference practice for origins and source phrases.
 * The course catalogue, saved answers and practice progress remain separate. */
import {grammarLegend, italian, grammarText, grammarHTML, grammarLabel, nounForm,
  formation, escapeHTML as esc} from './grammar-reference-format.js?v=20261129from1';
import {renderFromBuilder} from './grammar-from-builder.js?v=20261129from1';

const definiteRows = Object.freeze([
  {article:'il', result:'dal', gender:'masculine', number:'singular', beginning:'Before most consonants',
    examples:[{stem:'libr', ending:'o', word:'libro', meaning:'from the book'}]},
  {article:'lo', result:'dallo', gender:'masculine', number:'singular', beginning:'Before special starts, such as s + consonant, z, gn or ps',
    examples:[{stem:'studi', ending:'o', word:'studio', meaning:'from the studio'}]},
  {article:'l’', result:'dall’', gender:'masculine or feminine', number:'singular', beginning:'Before a vowel',
    examples:[{stem:'uffici', ending:'o', word:'ufficio', meaning:'from the office'}, {stem:'aul', ending:'a', word:'aula', meaning:'from the classroom'}]},
  {article:'la', result:'dalla', gender:'feminine', number:'singular', beginning:'Before a consonant',
    examples:[{stem:'scuol', ending:'a', word:'scuola', meaning:'from the school'}]},
  {article:'i', result:'dai', gender:'masculine', number:'plural', beginning:'Before most consonants',
    examples:[{stem:'libr', ending:'i', word:'libri', meaning:'from the books'}]},
  {article:'gli', result:'dagli', gender:'masculine', number:'plural', beginning:'Before a vowel or the special starts used with lo',
    examples:[{stem:'student', ending:'i', word:'studenti', meaning:'from the students'}]},
  {article:'le', result:'dalle', gender:'feminine', number:'plural', beginning:'Before a consonant or a vowel',
    examples:[{stem:'scuol', ending:'e', word:'scuole', meaning:'from the schools'}]}
]);

const indefiniteRows = Object.freeze([
  {article:'un', result:'da un', gender:'masculine', beginning:'Before most consonants or a vowel. No apostrophe.',
    examples:[{stem:'libr', ending:'o', word:'libro', meaning:'from a book'}, {stem:'uffici', ending:'o', word:'ufficio', meaning:'from an office'}]},
  {article:'uno', result:'da uno', gender:'masculine', beginning:'Before special starts, such as s + consonant, z, gn or ps',
    examples:[{stem:'studi', ending:'o', word:'studio', meaning:'from a studio'}]},
  {article:'una', result:'da una', gender:'feminine', beginning:'Before a consonant',
    examples:[{stem:'scuol', ending:'a', word:'scuola', meaning:'from a school'}]},
  {article:'un’', result:'da un’', gender:'feminine', beginning:'Before a vowel. Attach the apostrophe to the noun.',
    examples:[{stem:'aul', ending:'a', word:'aula', meaning:'from a classroom'}]}
]);

const conversations = Object.freeze([
  {title:'Origin: be from', pattern:'essere di', questionMeaning:'Where are you from?',
    tu:'Di dove sei tu?', lei:'Di dove è Lei?', answer:'Io sono di Napoli.', meaning:'I am from Naples.'},
  {title:'Origin: come from', pattern:'venire da', questionMeaning:'Where do you come from?',
    tu:'Da dove vieni tu?', lei:'Da dove viene Lei?', answer:'Io vengo da Napoli.', meaning:'I come from Naples.'},
  {title:'Residence: a city', pattern:'abitare a', questionMeaning:'Where do you live?',
    tu:'Dove abiti tu?', lei:'Dove abita Lei?', answer:'Io abito a Napoli.', meaning:'I live in Naples.'},
  {title:'Residence: a country', pattern:'vivere in', questionMeaning:'Where do you live?',
    tu:'Dove vivi tu?', lei:'Dove vive Lei?', answer:'Io vivo in Italia.', meaning:'I live in Italy.'},
  {title:'Workplace: where', pattern:'lavorare in', questionMeaning:'Where do you work?',
    tu:'Dove lavori tu?', lei:'Dove lavora Lei?', answer:'Io lavoro in un ufficio.', meaning:'I work in an office.'},
  {title:'Profession: what', pattern:'lavorare come', questionMeaning:'What do you do for a living?',
    tu:'Che lavoro fai tu?', lei:'Che lavoro fa Lei?', answer:'Io lavoro come insegnante.', meaning:'I work as a teacher.'}
]);

const sources = Object.freeze([
  ['Treccani: da, its joined forms and meanings', 'https://www.treccani.it/vocabolario/da/'],
  ['Treccani: definite articles', 'https://www.treccani.it/enciclopedia/articoli-determinativi_(La-grammatica-italiana)/'],
  ['Treccani: indefinite articles', 'https://www.treccani.it/enciclopedia/articoli-indeterminativi_(La-grammatica-italiana)/'],
  ['Treccani: venire da for origin', 'https://www.treccani.it/vocabolario/venire/'],
  ['RAI Scuola: profession and workplace', 'https://www.raiscuola.rai.it/italianoperstranieri/articoli/2021/06/Per-usare-litaliano-io-faccio-loperaio-d6daa39a-c769-4035-a2b3-ed601353c766.html'],
  ['Treccani: come for a professional role', 'https://www.treccani.it/magazine/lingua_italiana/domande_e_risposte/grammatica/grammatica_820.html'],
  ['Treccani: di, including origin', 'https://www.treccani.it/vocabolario/di1/'],
  ['Treccani: in and place expressions', 'https://www.treccani.it/enciclopedia/in-preposizione_(La-grammatica-italiana)/']
]);

function examplePhrase(prefix, example, number) {
  const gap = prefix.endsWith('’') ? '' : ' ';
  return '<span class="from-noun-phrase" lang="it" translate="no" data-ui-preserve-case><span class="formation-result">' + esc(prefix) + '</span>' + gap +
    nounForm({...example, number}) + '</span>';
}

function examples(row, number) {
  return row.examples.map(example => '<p class="from-table-example">' + examplePhrase(row.result, example, number) +
    '<small class="learning-gloss" lang="en-GB">' + esc(example.meaning) + '</small></p>').join('');
}

function articleTable(indefinite = false) {
  const rows = indefinite ? indefiniteRows : definiteRows;
  const caption = indefinite ? 'From a or an: keep da separate' : 'From the: all seven joined forms';
  const attribute = indefinite ? 'data-from-indefinite-table' : 'data-from-definite-table';
  return '<div class="table-wrap reference-table-scroll from-table-scroll" tabindex="0" role="region" aria-label="' + esc(caption) + '">' +
    '<table class="reference-rule-table from-formation-table' + (indefinite ? ' from-indefinite-table' : '') + '" ' + attribute + '><caption class="grammar-table-caption">' + esc(caption) + '</caption>' +
    '<thead><tr><th scope="col">Choose the article</th><th scope="col">' + (indefinite ? 'Keep separate' : 'Join the words') + '</th><th scope="col">Use the result</th></tr></thead><tbody>' +
    rows.map(row => '<tr ' + (indefinite ? 'data-from-indefinite' : 'data-da-article') + '="' + esc(row.article) + '"><th scope="row">' +
      italian(row.article) + '<small>' + grammarText(row.gender + ', ' + (row.number || 'singular')) + '</small><small>' + esc(row.beginning) + '</small></th><td>' +
      formation({base:'da', article:row.article, result:row.result}) + '</td><td>' + examples(row, row.number || 'singular') + '</td></tr>').join('') +
    '</tbody></table></div>';
}

function conversationCard(row) {
  return '<article class="from-conversation-card"><h4>' + esc(row.title) + '</h4><p class="from-card-pattern">' + italian(row.pattern) + '</p>' +
    '<p class="from-question-meaning" lang="en-GB">' + esc(row.questionMeaning) + '</p><dl class="from-dialogue">' +
    '<div><dt>' + italian('Tu') + ' · ' + grammarLabel('informal') + '</dt><dd>' + italian(row.tu) + '</dd></div>' +
    '<div><dt>' + italian('Lei') + ' · ' + grammarLabel('formal') + '</dt><dd>' + italian(row.lei) + '</dd></div>' +
    '<div class="from-dialogue-answer"><dt>' + italian('Io') + ' · my answer</dt><dd>' + italian(row.answer) + '<span class="learning-gloss" lang="en-GB">' + esc(row.meaning) + '</span></dd></div>' +
    '</dl></article>';
}

function model(phrase, meaning) {
  return '<p class="from-model">' + italian(phrase) + '<span class="learning-gloss" lang="en-GB">' + esc(meaning) + '</span></p>';
}

function sourceNotes() {
  return '<details class="reference-extra grammar-sources from-sources" data-grammar-source><summary>Course links and grammar sources</summary>' +
    '<p>Lesson 3 introduces origins and residence. Lesson 8 develops jobs and workplaces. The builder and expanded tables add reference practice around those conversations.</p>' +
    '<ul>' + sources.map(([title, url]) => '<li><a href="' + esc(url) + '" target="_blank" rel="noreferrer">' + esc(title) + '</a></li>').join('') + '</ul></details>';
}

export function renderFromReference() {
  return grammarHTML(grammarLegend() + '<div class="from-reference">' +
    '<p class="from-intro">For “from the”, join ' + italian('da') + ' and the definite article. For “from a” or “from an”, keep ' + italian('da') + ' separate. Learn the whole phrase, because ' + italian('da') + ' can also mean “to” or “at” someone’s place.</p>' +
    renderFromBuilder() +
    '<section class="reference-section from-reference-section" aria-labelledby="from-definite"><h3 id="from-definite">All seven forms of “from the”</h3>' +
    '<p>Choose the noun’s gender and number, then check the starting sound of the word immediately after the article. These examples put the noun there.</p>' + articleTable() +
    '<p class="grammar-reference-note">Learn each joined spelling: ' + italian('da + il = dal') + '. Before a vowel, the apostrophe touches the noun: ' + italian('dall’ufficio') + '. The plural uses ' + italian('dagli') + ' or ' + italian('dalle') + ', with no apostrophe.</p>' +
    '<p>For the complete starting-sound guide, open <a data-reference="articles" href="?page=today&amp;tab=practice&amp;reference=articles">Articles</a>. An adjective can change the choice: ' + italian('da uno studente') + ' becomes ' + italian('da un bravo studente') + '.</p></section>' +
    '<section class="reference-section from-reference-section" aria-labelledby="from-indefinite"><h3 id="from-indefinite">“From a” and “from an” stay separate</h3>' +
    '<p>There is a space after ' + italian('da') + '. Only the feminine article ' + italian('un’') + ' carries an apostrophe before a vowel.</p>' + articleTable(true) +
    '<div class="from-callout"><p><strong>A/an has no plural form.</strong> To say “from some”, one useful pattern is ' + italian('da alcuni libri') + ' or ' + italian('da alcune scuole') + '. Keep ' + italian('da') + ' separate from ' + italian('alcuni') + ' or ' + italian('alcune') + '.</p></div></section>' +
    '<section class="reference-section from-reference-section" aria-labelledby="from-conversation"><h3 id="from-conversation">Origin, home and work ask different questions</h3>' +
    '<p>Start with the Italian construction. English “from” can be ' + italian('di') + ' in ' + italian('essere di') + ' or ' + italian('da') + ' in ' + italian('venire da') + '. Both can describe your origin.</p>' +
    '<p>The question addresses ' + italian('tu') + ' or formal ' + italian('Lei') + '; your reply uses ' + italian('io') + '. The pronouns are shown to make the change clear. These are model answers.</p>' +
    '<div class="reference-note-grid from-conversation-grid">' + conversations.map(conversationCard).join('') + '</div>' +
    '<p class="grammar-reference-note">Both ' + italian('abitare') + ' and ' + italian('vivere') + ' can be used with a city or a country. Common patterns include ' + italian('a Napoli') + ' and ' + italian('in Italia') + '. Learn exceptions as phrases, such as ' + italian('nel Regno Unito') + '.</p>' +
    '<p>For a profession, another full answer is ' + italian('Io faccio l’insegnante.') + ' (“I am a teacher”). Compare the role with the place: ' + italian('Io lavoro come insegnante in una scuola.') + ' (“I work as a teacher in a school”).</p>' +
    '<nav class="from-related-links" aria-label="Related lesson reference sheets"><a href="/study/study-sheets.html?mode=learn&amp;sheet=class3-complete-replies">Lesson 3: complete replies</a><a href="/study/study-sheets.html?mode=learn&amp;sheet=di-da-dove-pronouns">Di, da and dove</a><a href="/study/study-sheets.html?mode=learn&amp;sheet=l8-work-dialogue">Lesson 8: work dialogue</a><a href="/study/study-sheets.html?mode=learn&amp;sheet=l8-jobs-workplaces">Jobs and workplaces</a></nav></section>' +
    '<section class="reference-section from-reference-section" aria-labelledby="from-meaning"><h3 id="from-meaning">Use the sentence to choose the meaning</h3>' +
    '<p>' + italian('Da') + ' also appears in phrases about going to or being at someone’s place. Learn the whole sentence to recognise its job.</p>' +
    '<div class="reference-note-grid from-usage-grid"><article><h4>' + italian('Da') + ' can mean “to”</h4>' + model('Vado dal medico.', 'I am going to the doctor’s.') +
    '<p>Movement to a person’s place or professional premises.</p></article><article><h4>' + italian('Da') + ' can mean “at”</h4>' + model('Sono dal medico.', 'I am at the doctor’s.') +
    '<p>Your location at that person’s place. The same ' + italian('dal') + ' is still ' + italian('da + il') + '.</p></article></div></section>' +
    '<p class="grammar-reference-note">Explore ' + italian('come') + ' in ' + italian('Come stai?') + ' and ' + italian('Lavoro come insegnante.') + ' in <a data-reference="useful-phrases" href="?page=today&amp;tab=practice&amp;reference=useful-phrases">Useful phrases and questions</a>.</p>' +
    sourceNotes() + '</div>');
}
