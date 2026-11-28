# Reference learning preview: 28 November 2026

## Requested scope

This is a preview for review before any production publication. The Colour Key starts collapsed on the three grammar references. The “Three building blocks” section in the “In, the and in the” sheet now provides one worked example, one controlled variation and optional guided practice.

## Learning design

The design applies established learning principles to this reference section. It does not claim that this interface is an approved or certified instructional programme.

| Principle | Application |
|---|---|
| Explicit explanation and a worked example | A complete `in + la = nella` example explains the role of each part. |
| Connect concrete meaning and a formal pattern | Keys inside a bag, the English situation, and the Italian phrase appear together. The illustration explains location rather than decorating the page. |
| Change one element at a time | One bag / Several bags changes grammatical number while retaining the noun, gender and situation. The noun ending, article and joined form update together. |
| Guided transfer with feedback | A new noun, `la casa`, uses the same taught combination. Feedback explains an unjoined article or a number mismatch. |
| Reduce inessential information | The colour legend and optional practice begin collapsed; the complete formation table remains available below. |

These choices are informed by:

- [IES / What Works Clearinghouse: Organizing Instruction and Study to Improve Student Learning](https://ies.ed.gov/ncee/wwc/PracticeGuide/1), especially recommendations 2 to 4 on worked examples and practice, graphics with explanation, and concrete/abstract connections.
- [AERO: Explicit instruction practice guide](https://www.edresearch.edu.au/guides-resources/practice-guides/explicit-instruction-practice-guide-full-publication), covering clear demonstrations, manageable steps, one new element at a time, prompts and feedback.
- [NSW Department of Education: Cognitive load theory in practice](https://education.nsw.gov.au/about-us/education-data-and-research/cese/publications/practical-guides-for-educators/cognitive-load-theory-in-practice.html), especially worked examples, removing inessential information and presenting related information together.

This is guided practice because the worked example remains available. It is not labelled an independent retrieval test or used as evidence of mastery.

## Grammar and interaction contracts

- Keep the joined forms `nella` and `nelle` whole. Do not invent coloured substrings inside them.
- Keep explicit noun splits: `bors + a` and `bors + e`.
- Use the conditional rule: when an Italian phrase uses `in` plus a definite article, join them.
- Retain `in cucina` as the nearby contrast; English “the” does not automatically require an Italian article.
- The practice target explicitly asks for `in + la casa`. Accept `nella casa` and the fragment `nella`; encourage the complete phrase.
- `in casa` is valid everyday Italian. Explain the narrower target neutrally, without marking the phrase grammatically invalid.
- The examples and optional check never write lesson records, scores or practice storage.
- Switching grammatical number preserves the open legend, open practice and draft answer.
- Native disclosures support keyboard activation. The comparison uses standard buttons with `aria-pressed`; feedback uses a polite live region.

## Implementation and checks

`study/grammar-in-builder.js` owns the reference-only example and answer check. Existing article data, lesson banks and Anki exports are unchanged. `scripts/validate_reference_learning.cjs` checks the authored grammar and answer contracts; the Daily Practice browser gate checks default disclosure state, both themes, desktop/mobile layouts and preservation of draft answers and practice data.
