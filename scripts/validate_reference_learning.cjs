#!/usr/bin/env node
'use strict';
// Focused contracts for the optional worked example, distinct from scored drills.
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const root = path.resolve(__dirname, '..');
const moduleURL = name => pathToFileURL(path.join(root, 'study', name)).href;
const plain = html => html.replace(/<[^>]*>/g, '').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

async function main() {
  global.window = {};
  const builder = await import(moduleURL('grammar-in-builder.js'));
  const library = await import(moduleURL('practice-reference-library.js'));
  const before = JSON.stringify({examples:builder.inExamples, articles:window.ItalianArticleGuide});
  const expected = {
    singular:{article:'la',joined:'nella',noun:'borsa',ending:'a',english:'in the bag'},
    plural:{article:'le',joined:'nelle',noun:'borse',ending:'e',english:'in the bags'}
  };
  for (const [number, record] of Object.entries(expected)) {
    for (const [key, value] of Object.entries(record)) assert.equal(builder.inExamples[number][key], value);
    const html = builder.renderInExample(number);
    assert.equal((html.match(/<article class="in-builder-block /g) || []).length, 3);
    assert.ok(plain(html).includes('in + ' + record.article + ' = ' + record.joined));
    assert.ok(plain(html).includes(record.joined + ' ' + record.noun));
    assert.match(html, new RegExp('<span class="noun-stem">bors</span><span class="noun-ending">' + record.ending + '</span>'));
    assert.match(html, /aria-hidden="true" focusable="false"/);
    assert.doesNotMatch(html, /\b(?:undefined|NaN)\b/);
  }
  assert.equal(builder.renderInExample('unexpected'), builder.renderInExample('singular'));

  for (const answer of ['nella casa', ' NELLA CASA. ', 'nella\t\ncasa', 'nella casa!']) {
    const result = builder.checkInAnswer(answer);
    assert.equal(result.correct, true, answer);
    assert.equal(result.kind, 'correct');
    assert.equal(result.model, 'nella casa');
  }
  for (const answer of ['nella', ' Nella! ']) {
    const result = builder.checkInAnswer(answer);
    assert.equal(result.correct, true, answer);
    assert.equal(result.kind, 'fragment');
    assert.equal(result.model, 'nella casa');
    assert.match(result.title, /whole phrase/);
  }
  for (const answer of ['', '   ', null, undefined, '.']) {
    assert.equal(builder.checkInAnswer(answer).correct, false);
    assert.equal(builder.checkInAnswer(answer).kind, 'empty');
  }
  for (const answer of ['in la casa', 'in la']) assert.equal(builder.checkInAnswer(answer).kind, 'join');
  for (const answer of ['nelle case', 'nelle casa', 'nelle']) assert.equal(builder.checkInAnswer(answer).kind, 'number');
  const alternative = builder.checkInAnswer('in casa');
  assert.equal(alternative.kind, 'alternative');
  assert.equal(alternative.correct, false, 'The task specifically practises the joined definite article');
  assert.equal(alternative.title, 'That is a valid Italian phrase.');
  for (const answer of ['in la casa', 'nelle case', 'nella case', 'nel casa', 'casa', 'la casa', 'nella casas', 'nella casa aggiunta', 'nèlla casa', '<script>alert(1)</script>']) {
    const result = builder.checkInAnswer(answer);
    assert.equal(result.correct, false, 'Unexpectedly accepted: ' + answer);
    assert.ok(result.explanation && result.model === 'nella casa', 'Missing corrective feedback: ' + answer);
  }

  const html = builder.renderInBuilder();
  assert.match(html, /<details class="in-builder-practice">/);
  assert.match(html, /<form data-in-practice novalidate>/);
  assert.match(html, /Type the whole Italian phrase/);
  assert.match(html, /data-in-feedback role="status" aria-live="polite" aria-atomic="true" hidden/);
  assert.ok(plain(html).includes('English “the” does not always need an Italian article'));
  for (const id of ['articles', 'in-the', 'noun-endings']) {
    const rendered = library.renderReference(id);
    const details = rendered.match(/<details\b[^>]*class="grammar-colour-key"[^>]*>/)?.[0];
    assert.ok(details, 'Missing colour key: ' + id);
    assert.doesNotMatch(details, /\bopen\b/, 'Colour key should start closed: ' + id);
    assert.match(rendered, /<summary><span class="grammar-key-summary-label">/);
    if (id === 'in-the') assert.match(rendered, /data-in-builder/);
  }
  assert.equal(JSON.stringify({examples:builder.inExamples, articles:window.ItalianArticleGuide}), before, 'Rendering changed source data');
  console.log('PASS Reference learning: closed colour keys; accurate singular/plural worked examples; full and partial answers; strict correction for article/number mistakes; optional unscored practice; unchanged source data.');
}

main().catch(error => { console.error(error); process.exitCode = 1; });
