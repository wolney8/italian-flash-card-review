#!/usr/bin/env node
'use strict';
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
globalThis.window = {};
(async () => {
  const root = path.resolve(__dirname, '..');
  const {createVisualActivities} = await import(pathToFileURL(path.join(root, 'study/visual-exercise-bank.js')));
  const {translate} = await import(pathToFileURL(path.join(root, 'study/visual-ui-locale.js')));
  const missing = [], leaks = [];
  let roundsChecked = 0;
  for (let variant = 0; variant < 6; variant++) {
    for (const [activity, rounds] of Object.entries(createVisualActivities(variant))) {
      for (const round of rounds) {
        roundsChecked++;
        const italian = translate(round.hint);
        if (italian === round.hint) missing.push(activity + '/' + round.id);
        // A hint translated into Italian must not become a worked conjugation
        // or spell out the number that this round asks the learner to recall.
        if (!['forms', 'numbers'].includes(activity)) continue;
        for (const tile of round.tiles) {
          const target = tile.text.toLocaleLowerCase('it').replace(/[.!?]$/, '');
          const escaped = target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const pattern = new RegExp('(?:^|[^\\p{L}])' + escaped + '(?=$|[^\\p{L}])', 'u');
          for (const [language, hint] of [['en', round.hint], ['it', italian]]) {
            if (pattern.test(hint.toLocaleLowerCase('it'))) leaks.push({activity, round:round.id, language, target});
          }
        }
      }
    }
  }
  assert.deepEqual([...new Set(missing)], [], 'Every visual hint needs an authored Italian version');
  assert.deepEqual(leaks, [], 'Hints must not name the target verb forms or numbers');
  console.log('PASS ' + roundsChecked + ' visual round variants: bilingual hints and no target forms or numbers in hints');
})().catch(error => { console.error(error); process.exitCode = 1; });
