/* Retrieval guidance for imported questions and saved Focus snapshots.
   Answers and worked examples remain available through the result controls. */
(function (root) {
  'use strict';
  const guidance = {
    verb: [
      'Identify who is doing the action and whether it is one person or several. Recall that person’s verb form; check the stem and ending together.',
      'Individua chi compie l’azione e se si tratta di una persona o di più persone. Ricorda la forma verbale per quella persona; controlla insieme radice e desinenza.'
    ],
    sentence: [
      'Build the sentence in parts: who, the action, then the remaining information. Make the verb agree with the person and check the word order.',
      'Costruisci la frase a parti: chi, l’azione, poi le altre informazioni. Concorda il verbo con la persona e controlla l’ordine delle parole.'
    ],
    article: [
      'Decide whether the phrase identifies something, introduces one thing or expresses an unspecified quantity. Then check the noun’s gender, number and first sound.',
      'Decidi se l’espressione identifica qualcosa, introduce una cosa o indica una quantità non specificata. Poi controlla genere, numero e suono iniziale del nome.'
    ],
    noun: [
      'Keep the meaning and change the number. Check both the article and the noun ending, including any spelling change needed to preserve the sound.',
      'Mantieni il significato e cambia il numero. Controlla sia l’articolo sia la desinenza del nome, compresi i cambiamenti grafici necessari per mantenere il suono.'
    ],
    preposition: [
      'Decide whether the phrase describes a location, destination or source. Check which construction the verb needs, then whether an article must join it.',
      'Decidi se l’espressione indica un luogo, una destinazione o una provenienza. Controlla quale costruzione richiede il verbo, poi se occorre unire un articolo.'
    ],
    sound: [
      'Find the letter group being tested. Look at the following vowel and any silent letter, then say the word slowly before choosing the sound.',
      'Individua il gruppo di lettere da esaminare. Guarda la vocale seguente e le eventuali lettere mute, poi pronuncia lentamente la parola prima di scegliere il suono.'
    ],
    spelling: [
      'Separate the letter’s name from the sound it makes in a word. For a spelling phrase, recall Laura’s code word associated with that initial.',
      'Distingui il nome della lettera dal suono che produce nella parola. Per compitare, ricorda la parola guida di Laura associata a quella iniziale.'
    ],
    number: [
      'Break the quantity into parts and recall each part. When joining them, check the meeting vowels and any stressed final syllable.',
      'Scomponi la quantità in parti e ricorda ciascuna parte. Quando le unisci, controlla le vocali che si incontrano e le eventuali sillabe finali toniche.'
    ],
    question: [
      'Work out what information the speaker wants: a person, place, time, reason, manner or quantity. Recall the expression for that purpose and check the level of politeness.',
      'Stabilisci quale informazione cerca chi parla: una persona, un luogo, un momento, un motivo, un modo o una quantità. Ricorda l’espressione adatta e controlla il grado di cortesia.'
    ],
    object: [
      'Find the action first. Identify who performs it and which person or thing receives it; use those roles to work out the missing part.',
      'Individua prima l’azione. Trova chi la compie e quale persona o cosa la riceve; usa questi ruoli per ricostruire la parte mancante.'
    ],
    conversation: [
      'Picture the situation and the person you are speaking to. Recall the expression used for that purpose, then check whether the wording should be informal or polite.',
      'Immagina la situazione e la persona a cui ti rivolgi. Ricorda l’espressione usata per quello scopo, poi controlla se la forma deve essere informale o cortese.'
    ],
    general: [
      'Identify what the question is testing. Recall a similar example from the lesson, then apply its pattern to this prompt.',
      'Individua ciò che verifica la domanda. Richiama un esempio simile della lezione, poi applica lo schema a questo esercizio.'
    ]
  };
  const text = value => String(value || '').replace(/<[^>]*>/g, ' ').replace(/&(?:nbsp|#160);/g, ' ')
    .replace(/&(?:apos|#39);/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  const normal = value => text(value).normalize('NFC').toLocaleLowerCase('it').replace(/[‘’]/g, "'")
    .replace(/[^\p{L}\p{N}'\s]/gu, ' ').replace(/\s+/g, ' ').trim();
  const escapePattern = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const targets = item => [...new Set([item.answer, item.model, ...(item.answers || []), ...(item.pairs || []).map(pair => pair.right)]
    .filter(value => typeof value === 'string').map(normal).filter(Boolean))];
  function revealsAnswer(hint, item) {
    const plain = text(hint), normalHint = normal(plain), answers = targets(item);
    if (!normalHint) return false;
    for (const answer of answers) {
      // Single letters in prose are not answers; explicitly quoted endings are.
      if (answer.length === 1) {
        const token = escapePattern(answer);
        if (new RegExp('(?:[-−]|["“”‘’\x27])' + token + '(?![\\p{L}\\p{N}])', 'iu').test(plain) || normalHint === answer) return true;
      } else if (new RegExp('(?:^|[^\\p{L}\\p{N}])' + escapePattern(answer) + '(?=$|[^\\p{L}\\p{N}])', 'u').test(normalHint)) return true;
    }
    // A supplied stem plus the exact suffix also solves a verb question.
    if (item.topicId === 'verbs' || item.verbName || /verb|present|conjugat|ending|desinenz/i.test(item.task || '')) {
      const suffixes = [...plain.matchAll(/[-−]([\p{L}]+)/gu)].map(match => normal(match[1]));
      // Legacy sheets also write endings as Add “o” or ending is ‘iamo’.
      // Require an instructional cue so quoted meanings remain useful hints.
      const quoted = /(?:\b(?:add|append|use|write|aggiungi|usa|scrivi)\s+|\b(?:ending|suffix|desinenza)\s+(?:is|è|e)\s+)["“‘']([\p{L}]+)["”’']/giu;
      suffixes.push(...[...plain.matchAll(quoted)].map(match => normal(match[1])));
      if (suffixes.some(suffix => answers.some(answer => answer.split(' ').some(word => word.endsWith(suffix))))) return true;
    }
    return false;
  }
  function guidanceKey(item) {
    const cue = [item.topicId, item.skill, item.task, item.sourceId, item.id].filter(Boolean).join(' ').toLowerCase();
    if (/noun.ending|plural phrase|complete noun|singular.*plural|plural.*noun/.test(cue)) return 'noun';
    if (/spelling|alphabet|letter name|town.?code/.test(cue)) return 'spelling';
    if (/sound|pronunc|phonetic|hard|soft/.test(cue)) return 'sound';
    if (/preposition|from the|in the|on the|city of origin|where.*from/.test(cue)) return 'preposition';
    if (/article|partitiv/.test(cue)) return 'article';
    if (/number|calculation|\bage\b|\banni\b/.test(cue)) return 'number';
    if (/object|subject complement|transitive/.test(cue)) return 'object';
    if (/whole sentence|translate.*sentence/.test(cue)) return 'sentence';
    if (/verb|present|conjugat|form of|ending/.test(cue)) return 'verb';
    if (/question|classroom/.test(cue)) return 'question';
    if (/conversation|greeting|polite|informal/.test(cue)) return 'conversation';
    return 'general';
  }
  function hintFor(item, currentItem) {
    const source = String(currentItem?.hint ?? item.hint ?? '');
    if (!source) return '';
    const emptyInstruction = /^(?:give|write|say|recall) (?:only |just )?(?:the )?(?:missing )?(?:verb|word|answer|form|ending)[.!]?$/i.test(text(source));
    if (!emptyInstruction && !revealsAnswer(source, item)) return source;
    const candidates = [guidance[guidanceKey(item)][0], guidance.general[0]];
    return candidates.find(candidate => !revealsAnswer(candidate, item)) || guidance.general[0];
  }
  function translate(value, locale) {
    const match = Object.values(guidance).find(pair => pair[0] === value);
    return match ? match[locale === 'it' ? 1 : 0] : undefined;
  }
  function hintHTML(item) {
    const safe = hintFor(item);
    const italian = translate(safe, 'it');
    return italian ? '<span class="editorial-label"><span class="editorial-label-main" lang="en">' + safe + '</span><span class="editorial-label-sub" lang="it">' + italian + '</span></span>' : safe;
  }
  const api = {hintFor, hintHTML, revealsAnswer, translate};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.ItalianPracticeHints = api;
})(typeof window !== 'undefined' ? window : null);
