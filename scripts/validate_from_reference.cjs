#!/usr/bin/env node
'use strict';
// Independent grammar and rendering contracts for the optional da reference.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const root = path.resolve(__dirname, '..');
const moduleURL = name => pathToFileURL(path.join(root, 'study', name));
const plain = html => String(html).replace(/<[^>]*>/g, '').replace(/&amp;/g, '&')
  .replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const spanText = (html, name) => plain(html.match(new RegExp('<span class="' + name + '"[^>]*>([\\s\\S]*?)</span>'))?.[1] || '');
const combinations = {il:'dal',lo:'dallo','l’':'dall’',la:'dalla',i:'dai',gli:'dagli',le:'dalle'};
const defaults = {gender:'masculine',number:'singular',type:'definite',beginning:'consonant'};

// Explicit complete phrases catch article choice, apostrophes and spacing together.
const cases = [
  ['masculine','singular','definite','consonant','il','dal','ristorant','e','dal ristorante','from the restaurant'],
  ['masculine','singular','definite','special','lo','dallo','student','e','dallo studente','from the student'],
  ['masculine','singular','definite','vowel','l’','dall’','ospedal','e','dall’ospedale','from the hospital'],
  ['feminine','singular','definite','consonant','la','dalla','scuol','a','dalla scuola','from the school'],
  ['feminine','singular','definite','special','la','dalla','studentess','a','dalla studentessa','from the student'],
  ['feminine','singular','definite','vowel','l’','dall’','aziend','a','dall’azienda','from the company'],
  ['masculine','plural','definite','consonant','i','dai','ristorant','i','dai ristoranti','from the restaurants'],
  ['masculine','plural','definite','special','gli','dagli','student','i','dagli studenti','from the students'],
  ['masculine','plural','definite','vowel','gli','dagli','ospedal','i','dagli ospedali','from the hospitals'],
  ['feminine','plural','definite','consonant','le','dalle','scuol','e','dalle scuole','from the schools'],
  ['feminine','plural','definite','special','le','dalle','studentess','e','dalle studentesse','from the students'],
  ['feminine','plural','definite','vowel','le','dalle','aziend','e','dalle aziende','from the companies'],
  ['masculine','singular','indefinite','consonant','un','da un','ristorant','e','da un ristorante','from a restaurant'],
  ['masculine','singular','indefinite','special','uno','da uno','student','e','da uno studente','from a student'],
  ['masculine','singular','indefinite','vowel','un','da un','ospedal','e','da un ospedale','from a hospital'],
  ['feminine','singular','indefinite','consonant','una','da una','scuol','a','da una scuola','from a school'],
  ['feminine','singular','indefinite','special','una','da una','studentess','a','da una studentessa','from a student'],
  ['feminine','singular','indefinite','vowel','un’','da un’','aziend','a','da un’azienda','from a company'],
  ['masculine','plural','indefinite','consonant',null,null,'ristorant','i',null,null],
  ['masculine','plural','indefinite','special',null,null,'student','i',null,null],
  ['masculine','plural','indefinite','vowel',null,null,'ospedal','i',null,null],
  ['feminine','plural','indefinite','consonant',null,null,'scuol','e',null,null],
  ['feminine','plural','indefinite','special',null,null,'studentess','e',null,null],
  ['feminine','plural','indefinite','vowel',null,null,'aziend','e',null,null]
];
const selection = row => Object.fromEntries(['gender','number','type','beginning'].map((key,index) => [key,row[index]]));
const keyOf = value => ['gender','number','type','beginning'].map(key => value[key]).join('-');

function rowsIn(html, attribute) {
  const table = html.match(new RegExp('<table\\b[^>]*\\b' + attribute + '(?=[\\s=>])[^>]*>([\\s\\S]*?)</table>'))?.[1];
  assert.ok(table, 'Missing table: ' + attribute);
  const body = table.match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1];
  assert.ok(body, 'Missing table body: ' + attribute);
  return [...body.matchAll(/<tr\b([^>]*)>([\s\S]*?)<\/tr>/g)];
}

function checkPanels(html, className, expectedKeys) {
  const panels = [...html.matchAll(new RegExp('<div\\b[^>]*class="' + className + '"[^>]*>', 'g'))].map(match => match[0]);
  assert.equal(panels.length, 24, 'Every example must be mounted before switching: ' + className);
  assert.deepEqual(new Set(panels.map(panel => panel.match(/data-from-state="([^"]+)"/)[1])), expectedKeys);
  assert.equal(panels.filter(panel => /data-active="true"/.test(panel)).length, 1);
  for (const panel of panels) {
    const active = /data-active="true"/.test(panel);
    assert.match(panel, new RegExp('aria-hidden="' + !active + '"'));
    assert.equal(/(?:^|\s)inert(?:[\s=>]|$)/.test(panel), !active, 'Inactive panels must not accept focus');
    assert.doesNotMatch(panel, /(?:^|\s)hidden(?:[\s=>]|$)/, 'Panels must retain their layout space');
    if (active) assert.ok(panel.includes('data-from-state="' + keyOf(defaults) + '"'));
  }
}

async function main() {
  const saved = new Map([['italianDailyPractice.v1','{"attempts":["preserved"]}']]);
  const storage = {getItem:key => saved.get(key) ?? null, setItem:(key,value) => saved.set(key,String(value)),
    removeItem:key => saved.delete(key), clear:() => saved.clear()};
  global.window = {localStorage:storage,sessionStorage:storage};
  global.localStorage = storage;
  global.sessionStorage = storage;
  const builder = await import(moduleURL('grammar-from-builder.js').href);
  const reference = await import(moduleURL('grammar-from-reference.js').href);
  const libraryURL = moduleURL('practice-reference-library.js');
  const library = await import(libraryURL.href);
  const dataSpecifier = fs.readFileSync(libraryURL, 'utf8').match(/from ['"](\.\/grammar-reference-data\.js(?:\?[^'"]*)?)['"]/)?.[1];
  assert.ok(dataSpecifier, 'Missing shared grammar data dependency');
  const data = await import(new URL(dataSpecifier, libraryURL).href);
  const snapshot = () => JSON.stringify({saved:[...saved],articles:window.ItalianArticleGuide,data,
    contractions:builder.daForms,defaults:builder.fromDefaults,examples:cases.map(row => builder.getFromExample(selection(row)))});
  const before = snapshot();

  assert.deepEqual(builder.daForms, combinations, 'All seven da contractions need exact reviewed spellings');
  assert.deepEqual(builder.fromDefaults, defaults);
  const expectedKeys = new Set(cases.map(row => keyOf(selection(row))));
  assert.equal(expectedKeys.size, 24);
  for (const row of cases) {
    const [gender,number,type,beginning,article,result,stem,ending,phrase,english] = row;
    const input = Object.freeze(selection(row));
    const example = builder.getFromExample(input);
    for (const field of ['gender','number','type','beginning']) assert.equal(example[field], input[field]);
    assert.deepEqual([example.article,example.result,example.stem,example.ending,example.noun,example.phrase,example.english],
      [article,result,stem,ending,stem+ending,phrase,english], keyOf(input));
    assert.equal(example.supported, phrase !== null);
    assert.equal(example.joined, type === 'definite');
    const core = builder.renderFromExample(input), guide = builder.renderFromGuide(input);
    assert.doesNotMatch(core + guide, /\b(?:undefined|NaN|null)\b/);
    assert.equal((core.match(/<article class="in-builder-block /g) || []).length, 3);
    const whole = core.match(/<p class="in-builder-whole">([\s\S]*?)<\/p>/)?.[1];
    assert.ok(whole, 'Missing fixed whole-phrase position');
    if (!example.supported) {
      for (const field of ['article','result','phrase','formula','english','sentence','translation']) assert.equal(example[field], null);
      assert.equal(plain(whole), 'No plural a/an form');
      assert.ok(plain(core).includes('A/an has no plural form'));
      assert.match(core, /data-from-show-definite/);
      const alternative = 'da ' + (gender === 'masculine' ? 'alcuni' : 'alcune') + ' ' + stem + ending;
      assert.equal(example.some, alternative);
      assert.ok(plain(guide).includes(alternative));
      continue;
    }
    assert.equal(example.formula, 'da + ' + article + ' = ' + result);
    assert.ok(core.includes('aria-label="' + example.formula + '"'));
    assert.ok(plain(guide).includes(example.formula));
    assert.equal(plain(whole), phrase, 'Wrong full phrase or apostrophe spacing');
    assert.equal(plain(builder.fromPhrase(example)), phrase);
    assert.equal(example.sentence, 'Ricevo un messaggio ' + phrase + '.');
    assert.equal(example.translation, 'I receive a message ' + english + '.');
    assert.ok(plain(core).includes(example.sentence));
    assert.match(whole, new RegExp('<span class="noun-stem">' + stem + '</span><span class="noun-ending">' + ending + '</span>'));
    assert.doesNotMatch(phrase, /’\s/, 'Apostrophe must attach directly to the noun');
    if (type === 'indefinite') {
      assert.ok(result.startsWith('da '), 'Indefinite article must stay separate from da');
      if (gender === 'masculine') assert.doesNotMatch(phrase, /[’']/);
      if (gender === 'feminine' && beginning === 'vowel') assert.equal(article, 'un’');
    }
  }

  for (const invalid of [undefined,null,'plural',[],false,42,{gender:'other',number:'dual',type:'partitive',beginning:'unknown'}]) {
    assert.deepEqual(builder.normaliseFromSelection(invalid), defaults, 'Invalid selection should use safe defaults');
    assert.equal(builder.renderFromExample(invalid), builder.renderFromExample(defaults));
  }
  assert.deepEqual(builder.normaliseFromSelection({gender:'feminine',number:'plural',type:'unknown',extra:'ignored'}),
    {...defaults,gender:'feminine',number:'plural'});

  const widget = builder.renderFromBuilder();
  checkPanels(widget, 'in-builder-example', expectedKeys);
  checkPanels(widget, 'in-builder-guide-panel', expectedKeys);
  const guide = widget.match(/<details\b[^>]*class="in-builder-guide"[^>]*>/)?.[0];
  assert.ok(guide);
  assert.doesNotMatch(guide, /\bopen\b/, 'Explanations should start collapsed');
  assert.doesNotMatch(widget, /<(?:form|input)\b/, 'This worked reference must not create a scored input');
  for (const dimension of ['gender','number','type','beginning']) assert.match(widget, new RegExp('data-from-' + dimension + '='));
  assert.match(widget, /data-from-reset/);

  const html = reference.renderFromReference();
  const colourKey = html.match(/<details\b[^>]*class="grammar-colour-key"[^>]*>/)?.[0];
  assert.ok(colourKey, 'Reference needs the shared colour key');
  assert.doesNotMatch(colourKey, /\bopen\b/, 'Colour key should start collapsed');
  assert.match(html, /data-grammar-source/);
  const definiteRows = rowsIn(html, 'data-from-definite-table');
  assert.equal(definiteRows.length, 7);
  assert.deepEqual(definiteRows.map(([,attrs]) => attrs.match(/data-da-article="([^"]+)"/)?.[1]), Object.keys(combinations));
  for (const [,attrs,row] of definiteRows) {
    const article = attrs.match(/data-da-article="([^"]+)"/)[1];
    assert.equal(spanText(row, 'formation-base'), 'da');
    assert.equal(spanText(row, 'formation-article'), article);
    assert.equal(spanText(row, 'formation-result'), combinations[article]);
  }
  const indefiniteRows = rowsIn(html, 'data-from-indefinite-table');
  assert.equal(indefiniteRows.length, 4);
  assert.deepEqual(indefiniteRows.map(([,attrs]) => attrs.match(/data-from-indefinite="([^"]+)"/)?.[1]), ['un','uno','una','un’']);
  for (const [,attrs,row] of indefiniteRows) {
    const article = attrs.match(/data-from-indefinite="([^"]+)"/)[1];
    assert.equal(spanText(row, 'formation-base'), 'da');
    assert.equal(spanText(row, 'formation-article'), article);
    assert.equal(spanText(row, 'formation-result'), 'da ' + article);
  }
  const venireRows = rowsIn(html, 'data-venire-table');
  const venire = [['io','vengo','veng','o'],['tu','vieni','vien','i'],['lui-lei-Lei','viene','vien','e'],
    ['noi','veniamo','ven','iamo'],['voi','venite','ven','ite'],['loro','vengono','veng','ono']];
  assert.equal(venireRows.length, 6, 'Venire must show every singular and plural form');
  assert.match(html, /<table\b[^>]*data-verb-kind="irregular"[^>]*>/);
  venireRows.forEach(([,attrs,row],index) => {
    const [person,word,stem,ending] = venire[index];
    assert.ok(attrs.includes('data-venire-person="' + person + '"'));
    assert.ok(attrs.includes('data-venire-form="' + word + '"'));
    assert.equal(spanText(row, 'verb-stem'), stem, 'Venire needs its actual irregular stem');
    assert.equal(spanText(row, 'verb-ending'), ending);
    assert.ok(plain(row).includes(word));
  });
  assert.ok(library.renderReference('from-the').includes('data-from-builder'));
  assert.ok(library.renderReference('all').includes('data-reference="from-the"'));
  assert.equal(new URL(library.referenceHref('from-the'), 'https://example.invalid').searchParams.get('reference'), 'from-the');
  assert.equal(snapshot(), before, 'Rendering changed storage, source data or existing practice');
  console.log('PASS From reference: seven da contractions; four indefinite spellings; all 24 gender/number/article/beginning states; exact apostrophes and phrases; persistent accessible panels; closed colour key and guide; six irregular venire forms; unchanged storage and source data.');
}

main().catch(error => { console.error(error); process.exitCode = 1; });
