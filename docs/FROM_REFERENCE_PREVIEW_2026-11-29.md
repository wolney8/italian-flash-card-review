# From a, from the: reference preview

## Review status

Will requested a new reference-sheet preview after approving the stable in/the builder. This branch adds a seventh reference sheet, **From a, from the**, beside **In, the and in the**. It is for review; it is not an instruction to publish this new work to production.

## Content and lesson connections

- Show all seven written `da + definite article` results: `dal`, `dallo`, `dall’`, `dalla`, `dai`, `dagli`, `dalle`.
- Show the four indefinite constructions, keeping `da` separate: `da un`, `da uno`, `da una`, `da un’`. Masculine `un` has no apostrophe before a vowel. The feminine apostrophe attaches to the following word.
- Compare grammatical gender, number, article type and three noun beginnings: an ordinary consonant, s + a consonant, and a vowel.
- Keep unsupported plural a/an states explicit. Do not silently change a selection or fabricate an article. `Da alcuni/alcune` is offered as one clear way to say “from some”.
- Connect origin, residence, workplace and profession without treating them as interchangeable questions.
- Include all six present-tense forms of irregular `venire`, plus formal `Lei`, exact authored stem changes and highlighted endings.
- Distinguish English **to come** (`venire`) from Italian **come** (“how/as”).
- Explain that `da` has uses beyond “from”, including a person's place: `Vengo da te`, `Vado dal medico`, `Sono dal medico`.

The existing Lesson 3 module (`lesson3-origins-v1.js`) records `essere di`, `venire da`, `vivere/abitare`, `a Napoli`, `in Italia` and `dall’Italia`, with provenance to Session 3 minutes dated 6 October 2026, pages 1–3. The existing Lesson 8 core study (`lesson8-practice/core-study.js`) and semester audit record the work models, including `Faccio l’insegnante e lavoro in una scuola` and `Lavoro come insegnante in una scuola`, with provenance to Session 8 slides 10–11, minutes pages 2–3 and tables page 2. The original source documents were not reopened for this UI addition; their recorded provenance and existing models were reused.

The full da construction table also appears in the existing Lesson 8 **added practice**. New message examples in the builder are authored practice, not quotations attributed to Laura.

## Interaction and colour

The builder mounts all 24 states once. Each state shares the same three CSS grid rows for the example, construction and phrase/sentence. Inactive panels retain intrinsic size with `visibility:hidden`, and are excluded from interaction and assistive reading with `inert` and `aria-hidden`. Switching does not replace the construction DOM, animate its position, clip text or use a fixed pixel height. The explanation stays below the model in a collapsed disclosure. Recovery from a plural a/an state preserves gender, number and noun beginning and uses `preventScroll` for focus.

The Colour Key starts collapsed. Gender, number and article labels use the established palette. Nouns use exact authored stems and endings. The separate venire teaching display explicitly uses `veng + o`, `vien + i`, `vien + e`, `ven + iamo`, `ven + ite`, `veng + ono`. These are reviewed surface splits, not a new general rule for generating irregular verbs. The canonical verb catalogue and its existing renderer are not modified.

## Primary grammar sources

Reviewed on 29 November 2026:

- [Treccani: da](https://www.treccani.it/vocabolario/da/): source, origin, joined forms, and a person's place.
- [Treccani: indefinite articles](https://www.treccani.it/enciclopedia/articoli-indeterminativi_(La-grammatica-italiana)/): singular forms, starting sounds and apostrophe distinctions.
- [Treccani: venire](https://www.treccani.it/vocabolario/venire/): all six present forms and uses.
- [Accademia della Crusca: andare and venire](https://accademiadellacrusca.it/it/consulenza/andiamo-da-te-o-veniamo-da-te-quando-%C3%A8-la-posizione-dellinterlocutore-che-conta/41794): movement relative to the speaker/listener, including the listener's future location.
- [Treccani: di](https://www.treccani.it/vocabolario/di1/): the origin/residence use of essere di.
- [Rai Scuola A1: asking about work](https://www.raiscuola.rai.it/italianoperstranieri/articoli/2021/06/Per-usare-litaliano-io-faccio-loperaio-d6daa39a-c769-4035-a2b3-ed601353c766.html): profession questions and fare + article patterns.
- [Treccani: come](https://www.treccani.it/magazine/lingua_italiana/domande_e_risposte/grammatica/grammatica_820.html): use meaning “in the role of”.

## Validation scope

Focused content checks independently specify article combinations, noun spellings and venire forms. The existing browser regression gate is extended for the new reference, 24 persistent states, stable geometry/scroll, navigation, visible singular and plural forms, theme contrast and preservation of saved practice. Existing in/the controls and scored exercises retain their regressions. Publication approval applies only to the previously released version, not this new preview.
