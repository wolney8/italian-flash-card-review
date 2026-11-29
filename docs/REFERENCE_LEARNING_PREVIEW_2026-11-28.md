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

## Review update: 29 November 2026

Will requested controls for gender, number and article type. The preview now offers Feminine / Masculine, Singular / Plural, and Definite / Indefinite / Partitive. A before-and-after phrase records the most recent change; Reset example restores feminine, singular, definite without discarding the optional practice draft.

The controls keep each choice visible and do not silently substitute a different article category. These are authored examples rather than a general Italian conjugation or translation engine.

| Selection | Feminine example | Masculine example |
|---|---|---|
| Definite, singular | `in + la = nella`; `nella borsa` | `in + il = nel`; `nel cestino` |
| Definite, plural | `in + le = nelle`; `nelle borse` | `in + i = nei`; `nei cestini` |
| Indefinite, singular | `in + una = in una`; `in una borsa` | `in + un = in un`; `in un cestino` |
| Indefinite, plural | Explanation: a/an has no plural article form | Same explanation, retaining the masculine selection |
| Partitive, singular | `di + la = della`; `della pasta` | `di + il = del`; `del pane` |
| Partitive, plural | `di + le = delle`; `delle borse` | `di + i = dei`; `dei cestini` |

### Grammar safeguards

- Grammatical gender belongs to the noun. The visible explanation says that gender changes switch between a bag and a basket, rather than pretending that the same object word changes gender.
- Singular partitives describe an amount. Their examples explicitly change to pasta or bread and use the complete sentence `Compro ...`. The UI does not suggest that pasta becomes bags when plural is selected.
- The partitive operation visibly starts with `di`. Its output means “some”; it is not labelled “in some”.
- Plural partitives give `in alcune borse` / `in alcuni cestini` as another way to express location, without pretending that `in + dei = nei` or forbidding all preposition-plus-partitive usage.
- Selecting indefinite and plural shows an explanation and a Compare with some button. Only activating that button switches the selected type to Partitive; gender and number stay selected.
- The existing optional exercise remains explicitly about `in + la casa`. It temporarily hides in the unsupported indefinite/plural state without replacing its DOM, losing the draft or resetting disclosure state.
- The article used to build a partitive remains coloured as definite; the resulting partitive uses the partitive colour. Noun stems and endings keep the established green and amber scheme.

Grammar sources reviewed for this extension:

- [Treccani: indefinite articles](https://www.treccani.it/enciclopedia/articoli-indeterminativi_(La-grammatica-italiana)/): singular article forms and ways to express indefinite plural meaning.
- [Treccani: partitive articles](https://www.treccani.it/enciclopedia/articolo-partitivo_(La-grammatica-italiana)/): singular amounts and plural countable items.
- [Accademia della Crusca: preposition plus partitive](https://accademiadellacrusca.it/it/consulenza/la-sequenza-preposizione--articolo-partitivo-si-pu-usare-emin-dei-casiem-e-in-quali/723): usage and register; avoid teaching a blanket ban on `in dei` or `in delle`.

The focused pure validator checks all 12 combinations. The existing browser gate exercises those combinations in both light and dark themes at desktop and mobile widths, including keyboard controls, consistent colours, draft retention, unavailable-state recovery, reset and unchanged saved practice data. Production publication still requires Will's approval of the preview.

## Position stability update: 29 November 2026

Will found it uncomfortable to follow the construction and sentence when changing examples. The prior/current comparison appeared above the model, each switch replaced the model subtree, and the unavailable plural-indefinite state used a different structure. These changes caused the main content to move.

The preview now mounts all 12 authored states once. Their scene, construction and result occupy three shared CSS grid rows. Inactive panels retain intrinsic sizing through `visibility:hidden`, and use `inert` plus `aria-hidden` to exclude their controls and text from interaction and assistive reading. The structural state wrappers have no independent accessibility role. There are no fixed pixel heights, clipped sentences, fades or slide transitions.

The three construction tiles are compact and remain in one row on mobile. Each state uses the same label and word positions. Both unavailable states retain the same three tiles and result area with explicit English messages; they do not generate an Italian plural indefinite article. Compare with some transfers focus using `preventScroll:true`.

The complete rules are retained under a default-collapsed Why this form? disclosure below the construction and sentence. Previous/current comparison is also below the core in its own collapsed disclosure. The single in + la casa practice stays visible in every state, retaining its draft and disclosure state. This supersedes the earlier temporary hiding of practice for unsupported combinations.

The browser gate verifies stable construction, result, word and sentence coordinates across the first change, all 12 states, revisits and reset. It also checks stable viewport scroll for visible controls, original panel identities, accessible active/inactive state and unchanged saved practice data.
