# Course search and targeted practice

Open the magnifying glass in the shared header. Type to see suggestions and up to three related materials inline. Use Esc or the clear button to reset the query. Enter or View All Results opens the full results. Search runs locally and reads the existing lesson directory, flashcard bank, Study Sheets, reference sheets and written Practice Topic questions. Visual activities are searchable by title and topic. A match opens the original material.

Search scopes support any positive lesson number. Register new lessons, cards, worksheets, questions and references in their usual course sources. Use stable IDs and keep lesson numbers unique across the site. Indexed content and practice scopes are derived from those sources, so there is no separate search list to maintain for them.

## Add material outside the existing banks

For extra internal course pages, add an entry to `study/course-search-extra.json`:

```json
{
  "version": 1,
  "entries": [
    {
      "id": "l10-travel-reference",
      "kind": "reference",
      "title": "Travel vocabulary",
      "titleIt": "Lessico di viaggio",
      "detail": "A quick guide to travelling by train.",
      "aliases": ["train", "treno", "biglietto"],
      "tags": ["nouns"],
      "lessons": ["L10"],
      "href": "/study/travel-reference.html"
    }
  ]
}
```

The supported categories are `flashcards`, `study`, `practice`, `lessons`, `reference` and `activities`. Give each entry a unique, stable ID and point it at an existing page on the same site. These are links, not gradable questions. To include new questions in the practice modes, add them to a written Practice Topic with stable IDs, answer data and lesson metadata.

## Progress

Targeted Practise All, Unseen and Mistakes sessions resume independently of the daily rounds. Their assessments still count towards existing topic progress and retries. Unseen and Mistakes use the history available on this browser. Older attempts that predate the retained history cannot be recovered. Smart Shuffle uses the existing daily selection and difficulty balancing.
