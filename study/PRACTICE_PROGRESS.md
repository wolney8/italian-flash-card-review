# Practice topics and daily progress

The default Today > Practice view is the practice catalogue. It groups eight
question topics, six visual activities, Jobs in photographs and Daily Verb
Flashcards. Reference sheets have a separate catalogue and collapsed shortcuts.

## What a bar means

- Each stable item counts once per browser-local calendar day.
- The latest assessed outcome is either correct, wrong or shown.
- Green is correct and starts on the left. Red includes wrong and shown answers
  and starts on the right. Unassessed items remain neutral between them.
- A correct retry replaces an earlier wrong or shown outcome. It does not add a
  second item to the denominator.
- Flashcards use explicit self-ratings: Got it is recalled; Again and Not sure
  need another try. Revealing a card without rating it gives no recall credit.
- Existing first-attempt round scores remain separate from today's latest
  outcomes. Old undated session snapshots are not imported as today's work.

Topic denominators come from the actual available banks, never from a guessed
target or the number of attempts. They represent 1,297 questions, 367 unique
visual matches, three photographs and 333 canonical verb flashcards. The totals
are the full bank, not a daily completion target. Identical visual questions
across noun variants count once; genuinely different noun questions count
separately.

## Shared modules

- `practice-progress.js`: guarded browser singleton, also usable in Node tests.
  Exposes `record`, `recordMany`, `entries`, `summary`, `wrongItems`, `subscribe`
  and `dayKey`. Stores up to seven days and 12,000 records in
  `italianPracticeProgress.v1`; the views only display today. It reads the latest
  storage before a write and publishes storage and local-day changes. A storage
  failure retains the current session in memory and does not interrupt grading.
- `practice-progress-view.js`: shared, labelled green/red/neutral bar.
- `practice-topic-catalogue.js`: topic routes and full-bank question identities.
- `visual-exercise-bank.js`: original visual content and semantic tile IDs,
  plus variant-aware retry grouping. Extracted source content remains unchanged.
- `reference-practice-questions.js`: noun and spelling recall derived directly
  from the checked reference records, retaining their pronunciation and colours.

Topic IDs are `daily:<topic>`, `visual:<activity>`, `photos:jobs` and `cards:verbs`.
Question IDs, photograph filenames and canonical flashcard keys provide item
identity. Visual identity includes the round, tile and expected target, so
changing the presentation order cannot change a saved assessment.

## Routes and retries

The catalogue is `/?page=today&tab=practice`. A daily drill adds `topic`, with
optional validated `family`, `group`, `verb` and `focus` filters. Reference CTAs
reset incompatible filters; the verb reference CTA selects the displayed verb.
The preposition filters `in` and `from` select their existing authored questions.

Adding `retry=wrong` to a topic route starts its retry queue. Daily retries use
separate sessions. Visual retries reconstruct the exact noun variant and supply
locked context without crediting those anchors again. Skipped or assisted
solutions cannot earn green credit by resetting their tiles. Photograph retries
keep a fixed queue and only assess successfully loaded images.

Flashcard retries can span subdecks. A `retryRun` identifies the saved queue and
its review schedule. Grading does not shrink the queue under the current card.
Another retry takes a fresh snapshot of the remaining mistakes. Quit and save
preserves the retry context and queue through the existing continuation store.

The verb reference resolves a bare opening to a random valid verb and replaces
the URL with the choice. Explicit verb links and Back/Forward remain stable.
Choose a random verb excludes the displayed verb. Opening a reference or
returning to an unchanged drill preserves the current input and position.

## Validation

`validate_practice_progress.cjs` covers calendar/DST boundaries, deduplication,
shown versus earned outcomes, storage handling, source fidelity and visual retry
identity. `validate_reference_practice.cjs` checks the 78 new recall items,
accepted/rejected forms, source pronunciation, ten CTAs and random selection.

`validate_practice_topics_browser.py` exercises the complete interactions in CI.
The existing Today, reference, typed-answer and visual-review browser checks
continue to run. Local visual QA uses the managed Sites preview and CUA.
