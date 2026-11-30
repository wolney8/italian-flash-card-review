# From constructions and useful phrases: reference preview

## Review status

Will requested a new reference-sheet preview after approving the stable in/the builder. This branch adds **From a, from the**, beside **In, the and in the**, and **Useful phrases and questions**, **Numbers**, and **Italian alphabet and spelling**, bringing the library to ten reference sheets. It is for review; it is not an instruction to publish this new work to production.

Will clarified that “come” means the Italian word in `Come stai?`, not the English verb “to come”. The revised preview removes the standalone venire table and movement lesson. Existing origin examples remain in the From sheet because they answer its original questions about origin, residence and work. The new phrase sheet focuses on the unchanged word `come` and its different constructions.

## Content and lesson connections

- Show all seven written `da + definite article` results: `dal`, `dallo`, `dall’`, `dalla`, `dai`, `dagli`, `dalle`.
- Show the four indefinite constructions, keeping `da` separate: `da un`, `da uno`, `da una`, `da un’`. Masculine `un` has no apostrophe before a vowel. The feminine apostrophe attaches to the following word.
- Compare grammatical gender, number, article type and three noun beginnings: an ordinary consonant, s + a consonant, and a vowel.
- Keep unsupported plural a/an states explicit. Do not silently change a selection or fabricate an article. `Da alcuni/alcune` is offered as one clear way to say “from some”.
- Connect origin, residence, workplace and profession without treating them as interchangeable questions.
- Explain that `da` has uses beyond “from”, including a person's place: `Vado dal medico`, `Sono dal medico`.
- Let learners compare six uses of Italian `come`: manner/wellbeing, names, descriptions, roles, comparisons and requests for repetition.
- Build complete requests for translation, meaning and spelling from three reviewed vocabulary examples. The English word stays explicitly English in a translation request; the Italian word is used for meaning and spelling.
- Keep question words, example questions and complete replies together, including `chi`, `che cosa/cosa/che`, `dove`, origin questions, `quando`, `perché`, `come`, `quale/quali` and `quanto/quanta/quanti/quante`.
- Show informal/formal help requests without introducing a partial verb-conjugation table.

The existing Lesson 3 module (`lesson3-origins-v1.js`) records `essere di`, `venire da`, `vivere/abitare`, `a Napoli`, `in Italia` and `dall’Italia`, with provenance to Session 3 minutes dated 6 October 2026, pages 1–3. The existing Lesson 8 core study (`lesson8-practice/core-study.js`) and semester audit record the work models, including `Faccio l’insegnante e lavoro in una scuola` and `Lavoro come insegnante in una scuola`, with provenance to Session 8 slides 10–11, minutes pages 2–3 and tables page 2. The original source documents were not reopened for this UI addition; their recorded provenance and existing models were reused.

The full da construction table also appears in the existing Lesson 8 **added practice**. New message examples in the builder are authored practice, not quotations attributed to Laura.

The existing Lesson 6 module (`lesson6/content.js`, `l6-useful-questions`) records the bed/letto translation, meaning and spelling frames, question words, and informal/formal repetition requests from Session 6 Tables page 3. Lesson 8 explicitly contrasts `Come stai?`, `Lavoro come insegnante` and `Sei come un fratello per me`. The extra house/coffee examples and description/quantity models are additional reference practice.

## Interaction and colour

The builder mounts all 24 states once. Each state shares the same three CSS grid rows for the example, construction and phrase/sentence. Inactive panels retain intrinsic size with `visibility:hidden`, and are excluded from interaction and assistive reading with `inert` and `aria-hidden`. Switching does not replace the construction DOM, animate its position, clip text or use a fixed pixel height. The explanation stays below the model in a collapsed disclosure. Recovery from a plural a/an state preserves gender, number and noun beginning and uses `preventScroll` for focus.

The Colour Key starts collapsed. Gender, number and article labels use the established palette. Nouns use exact authored stems and endings. The phrase sheet also retains six come panels and nine request panels in stable shared grids, with written labels and focus-word emphasis. Colour does not carry meaning alone. The canonical verb catalogue, existing renderer, source question banks and saved progress are not modified.

## Primary grammar sources

Reviewed on 29 November 2026:

- [Treccani: da](https://www.treccani.it/vocabolario/da/): source, origin, joined forms, and a person's place.
- [Treccani: indefinite articles](https://www.treccani.it/enciclopedia/articoli-indeterminativi_(La-grammatica-italiana)/): singular forms, starting sounds and apostrophe distinctions.
- [Treccani: venire](https://www.treccani.it/vocabolario/venire/): the existing origin construction `venire da`.
- [Treccani: di](https://www.treccani.it/vocabolario/di1/): the origin/residence use of essere di.
- [Rai Scuola A1: asking about work](https://www.raiscuola.rai.it/italianoperstranieri/articoli/2021/06/Per-usare-litaliano-io-faccio-loperaio-d6daa39a-c769-4035-a2b3-ed601353c766.html): profession questions and fare + article patterns.
- [Treccani: come](https://www.treccani.it/vocabolario/come/): questions, comparisons, roles, repetition and elision.
- [Treccani: interrogative adverbs](https://www.treccani.it/enciclopedia/avverbi-interrogativi_(La-grammatica-italiana)/): place, time, manner, quantity and cause.
- [Treccani: interrogative adjectives](https://www.treccani.it/enciclopedia/aggettivi-interrogativi_(La-grammatica-italiana)/): number and gender in quale/quanto constructions.
- [RAI Scuola A1: asking for repetition](https://www.raiscuola.rai.it/italianoperstranieri/articoli/2021/06/Per-usare-litaliano-non-ho-capito-Puoi-ripetere-per-favore-f58c8c94-da49-4d6b-b50d-ba7639c7522a.html): polite requests and misunderstanding.
- [Accademia della Crusca: qual è](https://accademiadellacrusca.it/it/consulenza/l-esatta-grafia-di-emqual-em/6): qual without an apostrophe.
- [Accademia della Crusca: accents](https://accademiadellacrusca.it/it/consulenza/vademecum-sull-accento-quando-indicarlo-e-dove-pronunciarlo/34): caffè with grave accent and perché with acute accent.

## Validation scope

Focused content checks independently specify article combinations, noun spellings, come meanings and useful-request wording. The browser regression gate covers ten reference sheets, the 24 da states and 15 phrase states, stable geometry/scroll, navigation, keyboard operation, accents/apostrophes, theme contrast and preservation of saved practice. Existing in/the controls and scored exercises retain their regressions. Publication approval applies only to the previously released version, not this new preview.


## Numbers, spelling and pronunciation revision

Will requested pronunciation support for the useful phrases plus two further reference pages. The new **Numbers** page preserves Laura’s `Numeri 20+.pdf` page 1: UNITÀ, DECINE, CENTINAIA, MIGLIAIA, all ten source rows (40 cells) and the three age models. Both original PDFs were recovered and visually checked for this revision, rather than relying on the old extraction alone.

- `Numeri 20+.pdf`: SHA-256 `6028d54e7807175f22ecb96a4ab6fe0922fabf22d32121a52503fae9e15f9d9a`.
- `Spelling with towns.pdf`: SHA-256 `9fbee7ce9a2cd16b5d56245e7502d1b6a53a2df84ddf526805f5938dc3d70f94`.

**Italian alphabet and spelling** retains the 21 printed code words and five handwritten additions from the spelling sheet, file page 1 (printed page 6). In particular, the source uses **Orvieto**, **Hotel**, **Zebra**, and the additions **Yogurt, Jolly, Kilo, Xilofono, Wafer**. Not all code words are cities. Expanded spoken letter names and the name builder are added study support. The original scans are not redistributed.

The name builder preserves repeated letters, spaces, apostrophes, hyphens and supported Italian accents. It displays a clear message for unsupported characters instead of silently changing a name. Mode changes retain the output panel and reading positions; longer names scroll within the output region. No names are saved or sent to a server.

The useful phrases and both new sheets share visible English-friendly guides plus broad IPA. Capitals indicate main stress, lexical double consonants remain explicit, and IPA distinguishes vowel quality. English quoted words in translation/meaning requests remain English; the Italian IPA frame uses a labelled slot. All sentence transcriptions are marked as derived careful-speech models, not teacher recordings. The pronunciation key starts collapsed, as does the Colour Key.

RAI DOP retrieval was unavailable during this review. Accessible primary pronunciation evidence came from Luciano Canepari’s author-hosted **DìPIn 2026** (alphabet/telephone alphabet p.173, numbers pp.174–176 and relevant headwords), with Treccani for word forms and letter names. Dictionary notation was converted to ordinary broad IPA; English-friendly guides were derived from that IPA. Where recognised alternatives exist, the page uses one consistent model. Connected-speech effects are explained separately instead of promising an exact transcription of every speaker’s accent.

This revision leaves the existing Anki decks and their pronunciation audit status unchanged.
