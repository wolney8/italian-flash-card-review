# Canonical semantic colour and answer-clarity schema — v6.2.3

This is a binding addendum for all current and future Anki and Web UI cards.

## Semantic colour system

Use the same category colours wherever a learner-facing prompt, answer or explanation explicitly names the category and the colour improves the learning decision.

| Category | Tokens | Dark-mode colour | Light-mode colour |
|---|---|---|---|
| Informal register | informal, informally, informale | `#ffbf69` | `#8a4b00` |
| Formal register | formal, formally, formale | `#d2b5ff` | `#6741a3` |
| Masculine gender | masculine, male, maschile | `#9ac8ff` | `#165da6` |
| Feminine gender | feminine, female, femminile | `#ffb3d1` | `#9d2e62` |
| Singular number | singular, singolare | `#ffd166` | `#775500` |
| Plural number | plural, plurale | `#9ee3cf` | `#146a56` |

### Colour rules

- Colour is reinforcement, not the only carrier of meaning; the word remains visible.
- The same category always uses the same colour in Recall prompts, clues, Answer explanations, tables and learning notes.
- Existing semantic spans are not nested or recoloured inconsistently.
- Source/reference metadata is excluded from learner-facing colour treatment.
- The palette must remain readable in dark and light card modes.
- Anki and the Web UI must use the same class names and colours.

### Hero-panel exclusion

The large hero/topic panel establishes the card’s subject and must remain visually stable.

Do **not** apply semantic colour or underlining inside:

- `.panel-title` — the large topic title;
- `.panel-badge` — the circular badge or its text.

For example, the title **Plural endings** and badge **PLURAL** remain in the normal hero typography even though the word `plural` is a semantic term.

Semantic colour may still appear in:

- `.panel-subtitle` when it clarifies the active learning contrast;
- Recall instructions, target phrases and clues;
- eyebrow/deck labels;
- Answer-side explanations, tables and literal-construction metadata.

The renderer and source data should remove semantic wrappers from hero titles and badges. CSS must also provide a defensive neutral rule so an accidental wrapper cannot change their appearance.

## Primary-answer clarity

The primary answer area contains only the shortest direct answer to the Recall-side task.

Do not place paragraphs, variants, caveats or teaching guidance beside the large Italian answer.

Move these to:

- **Use or word jobs** for usage, contrast, emphasis and accepted alternatives;
- **Memory aid and extra information** for broader clarifications;
- **Rule / forms** for reusable grammar.

Example:

```text
Answer:
Come ti chiami?
```

Then under **Use or word jobs**:

```text
Optional for contrast or emphasis: Tu, come ti chiami?
```

The same rule applies to formal alternatives such as:

```text
Come si chiama?
```

with the explicit-pronoun variant moved beneath the main answer:

```text
Optional for clarity or emphasis: Lei, come si chiama?
```

## Release gates

A release fails if:

- semantic colour or underlining changes a hero `.panel-title` or `.panel-badge`;
- an explicit register, gender or number label is uncoloured on one platform but coloured on the other;
- category colours differ between Anki and Web UI;
- an Answer field contains an `answer-variant` block or explanatory paragraph;
- optional variants are not clearly labelled outside the primary answer;
- colour is the only way a category is communicated;
- stable identities or note-type field counts change unnecessarily.

## Current implementation

The current Lessons 1–4 implementation preserves semantic highlighting in learning prompts and explanations while explicitly excluding hero titles and circular badge text. Existing Anki and website identities remain unchanged.

### Reference sheets: article formation and noun endings (28 November 2026)

The Today → Practice reference sheets reuse the gender, number and register palette above. Article types add these labelled colours:

| Category | CSS class | Dark mode | Light mode |
|---|---|---|---|
| Definite | `.gram.definite` | `#bec6ff` | `#4a4a9d` |
| Indefinite | `.gram.indefinite` | `#f0b790` | `#8a4525` |
| Partitive | `.gram.partitive` | `#8ad5df` | `#076571` |

- Keep noun and verb stems green, with grammatical endings in amber (`#f0c58b` dark; `#8b4d15` light).
- Show singular and plural as visible labels. Ending colour does not encode grammatical number.
- Author noun splits explicitly. Do not infer gender or a universal plural rule from a word’s last letter.
- Keep spelling letters separate from endings: `amic + h + e`, with `h` also dotted-underlined.
- Leave invariant nouns whole: `la foto → le foto` has no changed noun ending.
- Show joined prepositions as complete operations, such as `di + il = del` and `in + il = nel`. Do not invent a literal substring split in the joined result.
- Keep all six persons visible in every complete present-tense verb reference.

Reference copy and examples live in `study/grammar-reference-data.js`; rendering and routes live in `study/practice-reference-library.js`. Shared presentation helpers and scoped colours live in `study/grammar-reference-format.js` and `study/grammar-reference.css`. Register a sheet once in `referenceSheets` to expose it in both the sidebar and catalogue. Preserve existing sheet IDs when updating content.

Use `node scripts/validate_grammar_references.cjs` for the reviewed formation and noun patterns. The existing browser gate also checks the six-sheet catalogue, both themes, readable colours, mobile table scrolling and preservation of in-progress practice. This website update does not rebuild or change existing Anki packages.
