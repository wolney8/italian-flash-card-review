import './reference-ui-locale.js?v=20261202nav1';
/* Presentation helpers for authored reference sheets. These functions never
 * alter the course catalogue, saved answers or practice progress. */

const CATEGORY = Object.freeze({
  informal: {className: 'informal', label: 'informal'},
  formal: {className: 'formal', label: 'formal'},
  masculine: {className: 'masc', label: 'masculine'},
  feminine: {className: 'fem', label: 'feminine'},
  singular: {className: 'sing', label: 'singular'},
  plural: {className: 'plur', label: 'plural'},
  definite: {className: 'definite', label: 'definite'},
  indefinite: {className: 'indefinite', label: 'indefinite'},
  partitive: {className: 'partitive', label: 'partitive'}
});

const TOKEN_CATEGORY = Object.freeze({
  informal: 'informal', informally: 'informal', informale: 'informal',
  formal: 'formal', formally: 'formal', formale: 'formal',
  masculine: 'masculine', maschile: 'masculine', male: 'masculine',
  feminine: 'feminine', femminile: 'feminine', female: 'feminine',
  singular: 'singular', singolare: 'singular',
  plural: 'plural', plurale: 'plural',
  definite: 'definite', determinativo: 'definite', determinativi: 'definite',
  indefinite: 'indefinite', indeterminativo: 'indefinite', indeterminativi: 'indefinite',
  partitive: 'partitive', partitivo: 'partitive', partitivi: 'partitive'
});

const ALIASES = Object.freeze({masc: 'masculine', fem: 'feminine', sing: 'singular', plur: 'plural'});
const TOKEN_RE = new RegExp('\\b(?:' + Object.keys(TOKEN_CATEGORY).sort((a, b) => b.length - a.length).join('|') + ')\\b', 'gi');

export const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g,
  char => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[char]));

export function grammarLabel(kind, text) {
  const category = CATEGORY[ALIASES[kind] || kind];
  if (!category) throw new TypeError('Unknown grammar category: ' + kind);
  return '<span class="gram ' + category.className + '">' + escapeHTML(text ?? category.label) + '</span>';
}

function textParts(value) {
  const text = String(value ?? '');
  const parts = [];
  let cursor = 0;
  for (const match of text.matchAll(TOKEN_RE)) {
    if (match.index > cursor) parts.push({text: text.slice(cursor, match.index)});
    parts.push({text: match[0], kind: TOKEN_CATEGORY[match[0].toLowerCase()]});
    cursor = match.index + match[0].length;
  }
  if (cursor < text.length) parts.push({text: text.slice(cursor)});
  return parts;
}

/** Plain text only. Existing HTML is escaped rather than reinterpreted. */
export function grammarText(text) {
  const source=String(text ?? '');
  const output=textParts(source.trim()).map(part => part.kind
    ? grammarLabel(part.kind, part.text) : escapeHTML(part.text)).join('');
  const translatedBlock=typeof globalThis!=='undefined' && globalThis.ItalianUIReferenceBlocks?.[source.trim()];
  return source.match(/^\s*/)[0]+(translatedBlock ? '<span data-ui-block>'+output+'</span>' : output)+source.match(/\s*$/)[0];
}

/** Wrap terms in trusted, authored reference HTML without changing attributes
 * or wrapping semantic spans again. A Node import can still inspect the data
 * and pure helpers without requiring a browser DOM. */
export function grammarHTML(trustedHTML) {
  const html = String(trustedHTML ?? '');
  if (typeof document === 'undefined') return html;
  const template = document.createElement('template');
  template.innerHTML = html;
  const excluded = '.gram, [data-ui-block], [translate="no"], [data-ui-no-translate], [lang="it"], script, style, code, pre, textarea, input, button, option, ' +
    '.panel-title, .panel-badge, .reference-sources, .reference-source-links, .grammar-sources, ' +
    '.ag-sources, #ag-source-links, .verb-reference-notes, .source, .source-tag, [data-source], [data-grammar-source]';
  const walker = document.createTreeWalker(template.content, 4); // SHOW_TEXT
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    if (node.parentElement?.closest(excluded)) continue;
    const source=node.nodeValue;
    const canTranslate=!!globalThis.ItalianUIReferenceBlocks?.[source.trim()];
    const parts = textParts(canTranslate ? source.trim() : source);
    if (!parts.some(part => part.kind)) continue;
    const fragment = document.createDocumentFragment();
    for (const part of parts) {
      if (!part.kind) fragment.append(document.createTextNode(part.text));
      else {
        const span = document.createElement('span');
        span.className = 'gram ' + CATEGORY[part.kind].className;
        span.textContent = part.text;
        fragment.append(span);
      }
    }
    if(canTranslate){
      const wrapper=document.createElement('span');wrapper.dataset.uiBlock='true';wrapper.append(fragment);
      node.replaceWith(document.createTextNode(source.match(/^\s*/)[0]),wrapper,document.createTextNode(source.match(/\s*$/)[0]));
    }else node.replaceWith(fragment);
  }
  return template.innerHTML;
}

export const referencePair = (en,it) => '<span class="editorial-label" data-ui-preserve-case><span class="editorial-label-main" lang="en">'+escapeHTML(en)+'</span><span class="editorial-label-sub" lang="it">'+escapeHTML(it)+'</span></span>';

export const italian = text => '<span class="learning-it" lang="it" translate="no" data-ui-preserve-case>' + escapeHTML(text) + '</span>';

function nounNumber(number) {
  if (!['singular', 'plural'].includes(number)) throw new TypeError('Noun number must be singular or plural');
  return number;
}

/** Split only the explicitly supplied example. The optional spelling part is
 * separate from the ending: amic + h + e, for example, is not a generic -he
 * plural rule. A supplied whole word must match every part exactly. */
export function nounForm({stem, ending, spelling = '', number, word} = {}) {
  nounNumber(number);
  if (typeof stem !== 'string' || typeof ending !== 'string' || !stem || !ending || typeof spelling !== 'string') {
    throw new TypeError('A changing noun needs an explicit stem and ending');
  }
  if (word !== undefined && word !== stem + spelling + ending) {
    throw new TypeError('Noun parts do not match the authored word');
  }
  return '<span class="noun-form" lang="it" translate="no" data-ui-preserve-case data-number="' + number + '"><span class="noun-stem">' +
    escapeHTML(stem) + '</span>' + (spelling ? '<span class="noun-spelling">' + escapeHTML(spelling) + '</span>' : '') +
    '<span class="noun-ending">' + escapeHTML(ending) + '</span></span>';
}

/** An unchanged word has no highlighted ending change. Its article and the
 * caller's visible number labels explain the singular/plural contrast. */
export function unchangedNoun(word, number) {
  nounNumber(number);
  return '<span class="noun-form noun-unchanged" lang="it" translate="no" data-ui-preserve-case data-number="' + number +
    '" data-unchanged="true">' + escapeHTML(word) + '</span>';
}

/** Show an operation, not false concatenation: in + il = nel. Joined results
 * stay whole because spelling can change when the two words combine. */
export function formation({base, article, result, kind = 'preposition', example, meaning} = {}) {
  if (!['partitive', 'preposition'].includes(kind)) throw new TypeError('Unknown formation kind');
  if (![base, article, result].every(value => typeof value === 'string' && value.length)) {
    throw new TypeError('A formation needs a base, article and whole result');
  }
  return '<div class="grammar-formation" data-formation="' + kind + '"><p class="formation-equation" lang="it" translate="no" data-ui-preserve-case>' +
    '<span class="formation-base">' + escapeHTML(base) + '</span>' +
    '<span class="formation-operator"> + </span><span class="formation-article">' + escapeHTML(article) + '</span>' +
    '<span class="formation-operator"> = </span><span class="formation-result">' + escapeHTML(result) + '</span></p>' +
    (example || meaning ? '<p class="formation-example">' + (example ? italian(example) : '') +
      (example && meaning ? '<br>' : '') + (meaning ? '<span class="learning-gloss" lang="en-GB">' + escapeHTML(meaning) + '</span>' : '') + '</p>' : '') + '</div>';
}

/** All categories remain written out. Colour reinforces the rule and never
 * carries the distinction on its own. */
export function grammarLegend() {
  return '<details class="grammar-colour-key" aria-label="Grammar colour key"><summary>' +
    '<span class="grammar-key-summary-label"><strong>Colour key</strong><span class="grammar-key-hint">Grammar labels and endings</span></span></summary>' +
    '<div class="grammar-key-content">' +
    '<div class="grammar-key-groups"><p><strong>Gender</strong><span>' + grammarLabel('masculine') + ' · ' + grammarLabel('feminine') + '</span></p>' +
    '<p><strong>Number</strong><span>' + grammarLabel('singular') + ' · ' + grammarLabel('plural') + '</span></p>' +
    '<p><strong>Article type</strong><span>' + grammarLabel('definite') + ' · ' + grammarLabel('indefinite') + ' · ' + grammarLabel('partitive') + '</span></p></div>' +
    '<p class="grammar-ending-key"><span class="noun-stem">Stem</span> + <span class="noun-ending">ending</span>. ' +
    'Amber marks the ending added to a verb stem or the ending shown in a noun pattern. Any spelling-support letter is marked separately in the example.</p></div></details>';
}
