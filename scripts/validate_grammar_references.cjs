#!/usr/bin/env node
'use strict';
// Content and rendering contracts for the permanent grammar references.
// Browser-only semantic wrapping, colours and layout are verified separately.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const root = path.resolve(__dirname, '..');
const libraryURL = pathToFileURL(path.join(root, 'study/practice-reference-library.js'));
const librarySource = fs.readFileSync(libraryURL, 'utf8');

function dependency(name) {
  // Use the actual versioned module imported by the library, so mutation checks
  // inspect the same objects rather than a second unversioned module instance.
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const specifier = librarySource.match(new RegExp("from ['\"](\\./" + escaped + "(?:\\?[^'\"]*)?)['\"]"))?.[1];
  assert.ok(specifier, 'Library dependency missing: ' + name);
  return import(new URL(specifier, libraryURL).href);
}

const text = html => String(html).replace(/<[^>]*>/g, '')
  .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const spanText = (html, className) => text(html.match(new RegExp('<span class="' + className + '"[^>]*>([^<]*)</span>'))?.[1] || '');

function noNestedGrammar(html) {
  const stack = [];
  for (const token of html.matchAll(/<\/?span\b[^>]*>/g)) {
    if (token[0].startsWith('</')) {
      assert.ok(stack.length, 'Unbalanced closing span');
      stack.pop();
    } else {
      const classes = token[0].match(/\bclass=(['"])(.*?)\1/)?.[2].split(/\s+/) || [];
      const semantic = classes.includes('gram');
      assert.ok(!semantic || !stack.includes(true), 'A grammar term is nested inside another grammar term');
      stack.push(semantic);
    }
  }
  assert.equal(stack.length, 0, 'Unclosed span in rendered reference');
}

function formationRows(html, base) {
  const table = html.match(new RegExp('<table\\b[^>]*data-formation-base="' + base + '"[^>]*>([\\s\\S]*?)</table>'))?.[1];
  assert.ok(table, 'Missing full ' + base + ' formation table');
  const body = table.match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1];
  assert.ok(body, 'Missing formation table body');
  return [...body.matchAll(/<tr\b[^>]*data-article="([^"]+)"[^>]*>([\s\S]*?)<\/tr>/g)];
}

async function main() {
  global.window = {};
  const library = await import(libraryURL.href);
  const data = await dependency('grammar-reference-data.js');
  const format = await dependency('grammar-reference-format.js');
  const before = JSON.stringify({data, articles: window.ItalianArticleGuide});

  // Independently specified Italian spellings, including the apostrophe forms.
  const combinations = {
    il: ['del', 'nel'], lo: ['dello', 'nello'], 'l’': ['dell’', 'nell’'],
    la: ['della', 'nella'], i: ['dei', 'nei'], gli: ['degli', 'negli'], le: ['delle', 'nelle']
  };
  assert.equal(data.articleCombinations.length, 7, 'There must be seven article combinations');
  assert.deepEqual(new Set(data.articleCombinations.map(row => row.article)), new Set(Object.keys(combinations)));
  for (const row of data.articleCombinations) {
    assert.deepEqual([row.partitive, row.inside], combinations[row.article], 'Incorrect contraction for ' + row.article);
    assert.equal(row.number, ['i', 'gli', 'le'].includes(row.article) ? 'plural' : 'singular');
  }

  const rendered = Object.fromEntries(['articles', 'in-the', 'noun-endings'].map(id => [id, library.renderReference(id)]));
  for (const [id, html] of Object.entries(rendered)) {
    assert.ok(html.length > 500, 'Empty or incomplete reference: ' + id);
    assert.match(html, /aria-label="Grammar colour key"/);
    assert.match(html, /data-grammar-source/);
    assert.doesNotMatch(html, /\b(?:undefined|NaN)\b/);
    noNestedGrammar(html);
    for (const category of ['masc', 'fem', 'sing', 'plur', 'definite', 'indefinite', 'partitive']) {
      assert.ok(html.includes('class="gram ' + category + '"'), 'Missing written colour-key category: ' + category);
    }
  }
  for (const [base, id, resultIndex] of [['di', 'articles', 0], ['in', 'in-the', 1]]) {
    const rows = formationRows(rendered[id], base);
    assert.equal(rows.length, 7, 'Incomplete ' + base + ' formation reference');
    for (const [, article, html] of rows) {
      assert.equal(spanText(html, 'formation-base'), base);
      assert.equal(spanText(html, 'formation-article'), article);
      assert.equal(spanText(html, 'formation-result'), combinations[article][resultIndex]);
      assert.doesNotMatch(html, /formation-result[^>]*>[^<]*<span/, 'Joined spelling must remain a whole form');
    }
  }
  for (const phrase of ['Compro del pane.', 'Il prezzo del pane.', 'of the']) {
    assert.ok(text(rendered.articles).includes(phrase), 'Missing partitive/of-the distinction: ' + phrase);
  }
  for (const phrase of ['in cucina', 'in Italia', 'nel Regno Unito', 'negli Stati Uniti', 'in un libro', 'in una casa', 'in alcuni libri']) {
    assert.ok(text(rendered['in-the']).toLowerCase().includes(phrase.toLowerCase()), 'Missing usage contrast: ' + phrase);
  }

  // Each tuple is article, lexical stem, spelling support, grammatical ending.
  const expectedNouns = {
    libro: ['masculine', ['il', 'libr', '', 'o'], ['i', 'libr', '', 'i'], 'libri'],
    casa: ['feminine', ['la', 'cas', '', 'a'], ['le', 'cas', '', 'e'], 'case'],
    studente: ['masculine', ['lo', 'student', '', 'e'], ['gli', 'student', '', 'i'], 'studenti'],
    notte: ['feminine', ['la', 'nott', '', 'e'], ['le', 'nott', '', 'i'], 'notti'],
    problema: ['masculine', ['il', 'problem', '', 'a'], ['i', 'problem', '', 'i'], 'problemi'],
    mano: ['feminine', ['la', 'man', '', 'o'], ['le', 'man', '', 'i'], 'mani'],
    amica: ['feminine', ['l’', 'amic', '', 'a'], ['le', 'amic', 'h', 'e'], 'amiche'],
    collega: ['masculine', ['il', 'colleg', '', 'a'], ['i', 'colleg', 'h', 'i'], 'colleghi'],
    amico: ['masculine', ['l’', 'amic', '', 'o'], ['gli', 'amic', '', 'i'], 'amici']
  };
  const nouns = [...data.nounPatterns, ...data.nounExceptions, ...data.nounSpelling];
  assert.equal(nouns.length, Object.keys(expectedNouns).length);
  assert.equal(new Set(nouns.map(row => row.singular.word)).size, nouns.length, 'Repeated noun pair');
  for (const row of nouns) {
    const expected = expectedNouns[row.singular.word];
    assert.ok(expected, 'Unexpected noun pair: ' + row.singular.word);
    assert.equal(row.gender, expected[0]);
    assert.equal(row.plural.word, expected[3]);
    for (const [number, index] of [['singular', 1], ['plural', 2]]) {
      const record = row[number];
      assert.deepEqual([record.article, record.stem, record.spelling || '', record.ending], expected[index], 'Incorrect noun parts: ' + record.word);
      const html = format.nounForm({...record, number});
      assert.equal(text(html), record.word);
      assert.equal(spanText(html, 'noun-stem'), expected[index][1]);
      assert.equal(spanText(html, 'noun-spelling'), expected[index][2]);
      assert.equal(spanText(html, 'noun-ending'), expected[index][3]);
      assert.ok(rendered['noun-endings'].includes(html), 'Noun split is not used in the reference: ' + record.word);
    }
  }
  const invariant = {
    foto: ['feminine', 'la', 'le'], 'caffè': ['masculine', 'il', 'i'],
    'città': ['feminine', 'la', 'le'], hotel: ['masculine', 'l’', 'gli']
  };
  assert.equal(data.unchangedNouns.length, 4);
  for (const row of data.unchangedNouns) {
    assert.deepEqual([row.gender, row.singularArticle, row.pluralArticle], invariant[row.word]);
    for (const number of ['singular', 'plural']) {
      const html = format.unchangedNoun(row.word, number);
      assert.equal(text(html), row.word);
      assert.doesNotMatch(html, /noun-ending|noun-spelling/, 'An invariant noun cannot invent a changed ending');
      assert.ok(rendered['noun-endings'].includes(html));
    }
  }
  for (const [word, parts] of Object.entries(data.articleNouns)) {
    assert.equal(parts.stem + (parts.spelling || '') + parts.ending, word, 'Incorrect article-example noun split');
  }

  const semantic = format.grammarText('Masculine, feminine, singular, plural, definite, indefinite and partitive.');
  assert.equal((semantic.match(/class="gram /g) || []).length, 7, 'A category was omitted or nested');
  noNestedGrammar(semantic);
  const escaped = format.grammarText('<span class="gram plur">plural</span> & "singular"');
  assert.match(escaped, /&lt;span/);
  assert.match(escaped, /&amp;/);
  assert.match(escaped, /&quot;/);
  noNestedGrammar(escaped);
  assert.throws(() => format.nounForm({stem:'amic',ending:'e',number:'plural',word:'amiche'}), /do not match/);
  assert.throws(() => format.nounForm({stem:'libr',ending:'i',number:'unknown'}), /singular or plural/);
  assert.throws(() => format.grammarLabel('unknown'), /Unknown grammar category/);

  const catalogue = library.renderReference('all');
  for (const id of ['articles', 'in-the', 'noun-endings']) {
    const href = library.referenceHref(id);
    const url = new URL(href, 'https://example.invalid');
    assert.equal(url.searchParams.get('page'), 'today');
    assert.equal(url.searchParams.get('tab'), 'practice');
    assert.equal(url.searchParams.get('reference'), id);
    assert.ok(catalogue.includes('data-reference="' + id + '"'));
  }
  assert.match(library.renderQuickReference('prepositions'), /data-reference="in-the"/);
  assert.equal(JSON.stringify({data, articles: window.ItalianArticleGuide}), before, 'Rendering changed source data or existing exercises');
  console.log('PASS Grammar references: all 14 di/in contractions; 9 noun pairs with exact endings and separate spelling support; 4 invariant nouns; escaped semantic labels; no nested grammar spans; reference navigation; unchanged source data.');
}

main().catch(error => { console.error(error); process.exitCode = 1; });
