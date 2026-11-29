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
  const cases = [
    {gender:'feminine',number:'singular',type:'definite',base:'in',article:'la',result:'nella',noun:'borsa',stem:'bors',ending:'a',english:'in the bag'},
    {gender:'feminine',number:'plural',type:'definite',base:'in',article:'le',result:'nelle',noun:'borse',stem:'bors',ending:'e',english:'in the bags'},
    {gender:'masculine',number:'singular',type:'definite',base:'in',article:'il',result:'nel',noun:'cestino',stem:'cestin',ending:'o',english:'in the basket'},
    {gender:'masculine',number:'plural',type:'definite',base:'in',article:'i',result:'nei',noun:'cestini',stem:'cestin',ending:'i',english:'in the baskets'},
    {gender:'feminine',number:'singular',type:'indefinite',base:'in',article:'una',result:'in una',noun:'borsa',stem:'bors',ending:'a',english:'in a bag'},
    {gender:'masculine',number:'singular',type:'indefinite',base:'in',article:'un',result:'in un',noun:'cestino',stem:'cestin',ending:'o',english:'in a basket'},
    {gender:'feminine',number:'plural',type:'indefinite',supported:false},
    {gender:'masculine',number:'plural',type:'indefinite',supported:false},
    {gender:'feminine',number:'singular',type:'partitive',base:'di',article:'la',result:'della',noun:'pasta',stem:'past',ending:'a',english:'some pasta'},
    {gender:'masculine',number:'singular',type:'partitive',base:'di',article:'il',result:'del',noun:'pane',stem:'pan',ending:'e',english:'some bread'},
    {gender:'feminine',number:'plural',type:'partitive',base:'di',article:'le',result:'delle',noun:'borse',stem:'bors',ending:'e',english:'some bags'},
    {gender:'masculine',number:'plural',type:'partitive',base:'di',article:'i',result:'dei',noun:'cestini',stem:'cestin',ending:'i',english:'some baskets'}
  ];
  const selection = record => ({gender:record.gender,number:record.number,type:record.type});
  const snapshot = () => JSON.stringify({examples:cases.map(record => builder.getInExample(selection(record))),articles:window.ItalianArticleGuide});
  const before = snapshot();
  assert.equal(new Set(cases.map(record => record.gender + '/' + record.number + '/' + record.type)).size, 12);
  for (const record of cases) {
    const input = selection(record);
    const original = JSON.stringify(input);
    const example = builder.getInExample(input);
    assert.equal(JSON.stringify(input), original, 'Resolving an example must not mutate the selection');
    for (const key of ['gender','number','type']) assert.equal(example[key], record[key]);
    const html = builder.renderInExample(input);
    assert.doesNotMatch(html, /\b(?:undefined|NaN|null)\b/);
    assert.equal((html.match(/<article class="in-builder-block /g) || []).length, 3, 'Every state retains three tile positions');
    if (record.supported === false) {
      assert.equal(example.supported, false);
      for (const key of ['base','article','result']) assert.equal(example[key], null);
      assert.ok(plain(html).includes('A/an has no plural form'));
      assert.match(html, /data-in-show-partitive/);
      assert.ok(plain(html).includes('No plural a/an form'));
      continue;
    }
    assert.equal(example.supported, true);
    for (const key of ['base','article','result','noun','ending','english']) assert.equal(example[key], record[key]);
    assert.equal(example.formula, record.base + ' + ' + record.article + ' = ' + record.result);
    assert.ok(html.includes('aria-label="' + example.formula + '"'), 'The construction needs an accessible formula');
    const guide = builder.renderInGuide(input);
    assert.ok(plain(guide).includes(example.formula), 'The full explanation must retain the formula');
    assert.ok(plain(html).includes(record.result + ' ' + record.noun));
    assert.match(html, new RegExp('<span class="noun-stem">' + record.stem + '</span><span class="noun-ending">' + record.ending + '</span>'));
    assert.match(html, /aria-hidden="true" focusable="false"/);
    if (record.type === 'partitive') {
      assert.equal(example.base, 'di', 'Some is formed with di, not in');
      assert.doesNotMatch(plain(html + guide), /in\s*\+\s*de(?:i|lle)\s*=/i);
    }
  }
  assert.equal(builder.getInExample().result, 'nella');
  assert.equal(builder.renderInExample(), builder.renderInExample({gender:'feminine',number:'singular',type:'definite'}));
  for (const number of ['singular','plural']) {
    assert.equal(builder.renderInExample(number), builder.renderInExample({gender:'feminine',number,type:'definite'}));
  }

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
  const panels = [...html.matchAll(/<div\b[^>]*class="[^"]*\bin-builder-example\b[^"]*"[^>]*>/g)].map(match => match[0]);
  assert.equal(panels.length, 12, 'All examples must exist before the learner changes a setting');
  assert.equal(panels.filter(panel => /data-active="true"/.test(panel)).length, 1);
  for (const panel of panels) {
    const active = /data-active="true"/.test(panel);
    assert.match(panel, new RegExp('aria-hidden="' + !active + '"'));
    assert.equal(/(?:^|\s)inert(?:[\s=>]|$)/.test(panel), !active, 'Inactive examples must not accept focus');
    assert.doesNotMatch(panel, /(?:^|\s)hidden(?:[\s=>]|$)/, 'Inactive panels must keep their layout space');
  }
  for (const name of ['in-builder-guide', 'in-builder-comparison-details']) {
    const disclosure = html.match(new RegExp('<details\\b[^>]*class="' + name + '"[^>]*>'))?.[0];
    assert.ok(disclosure, 'Missing optional explanation: ' + name);
    assert.doesNotMatch(disclosure, /\bopen\b/, 'Explanation should start collapsed');
  }
  assert.equal((html.match(/class="in-builder-guide-panel"/g) || []).length, 12);
  assert.match(html, /<details class="in-builder-practice">/);
  assert.match(html, /<form data-in-practice novalidate>/);
  assert.match(html, /Type the whole Italian phrase/);
  for (const dimension of ['gender','number','type']) assert.match(html, new RegExp('data-in-' + dimension + '='));
  assert.match(html, /data-in-reset/);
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
  assert.equal(snapshot(), before, 'Rendering changed source data');
  console.log('PASS Reference learning: closed colour keys; all 12 gender/number/type combinations in persistent panels; collapsed explanations; correct partitive formation and unsupported indefinite plurals; full and partial answers; strict correction for article/number mistakes; optional unscored practice; unchanged source data.');
}

main().catch(error => { console.error(error); process.exitCode = 1; });
