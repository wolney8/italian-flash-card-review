/* Authored interface labels; keys are presentation copy, never answer or route IDs. */
(function(root){
'use strict';
const messages=Object.fromEntries(`
Home|||Inizio
Lessons|||Lezioni
Study sheets|||Schede di studio
Daily practice|||Esercizi quotidiani
Daily Practice|||Esercizi quotidiani
Daily Focus|||Focus quotidiano
Verb flashcards|||Carte sui verbi
Daily verb flashcards|||Carte quotidiane sui verbi
Regular -ARE forms|||Forme regolari in -ARE
Regular -ERE forms|||Forme regolari in -ERE
Regular -IRE forms|||Forme regolari in -IRE
Irregular present forms|||Forme irregolari al presente
Everyday verb uses|||Usi quotidiani dei verbi
Group|||Gruppo
Models|||Modelli
Present forms|||Forme al presente
Infinitive|||Infinito
Choose the accurate label for these forms.|||Scegli la descrizione corretta per queste forme.
Give only the present-tense ending for this regular verb group.|||Di’ solo la desinenza del presente per questa coniugazione regolare.
Name the conjugation group of this verb.|||Indica la coniugazione di questo verbo.
Ask one friend informally.|||Rivolgiti a un amico in modo informale.
Ask one friend informally. Include la before pizza.|||Rivolgiti a un amico in modo informale. Includi la prima di pizza.
Ask one friend informally. Include today.|||Rivolgiti a un amico in modo informale. Includi l’equivalente di «today».
Describe the weather.|||Descrivi il tempo atmosferico.
Include the matching reflexive word.|||Includi il pronome riflessivo adatto al soggetto.
Order in a café. Use the present tense.|||Ordina al bar. Usa il presente.
Say only the verb form.|||Di’ solo la forma verbale.
Speak to one man informally.|||Rivolgiti a un uomo in modo informale.
Speak to one person informally. Use d’incanto for beautifully.|||Rivolgiti a una persona in modo informale. Usa d’incanto per «beautifully».
Speak to one person informally. Use the short request.|||Rivolgiti a una persona in modo informale. Usa la richiesta breve.
Speak to one woman informally.|||Rivolgiti a una donna in modo informale.
Talk about a male nurse. Use the infinitive and the definite article.|||Parla di un infermiere. Usa l’infinito e l’articolo determinativo.
Use the infinitive and the definite article.|||Usa l’infinito e l’articolo determinativo.
Use the infinitive and the masculine singular adjective.|||Usa l’infinito e l’aggettivo maschile singolare.
Use the infinitive.|||Usa l’infinito.
Use the masculine job title cuoco.|||Usa il nome maschile della professione cuoco.
Use the masculine noun bambino for child.|||Usa il nome maschile bambino per «child».
Today|||Oggi
Focus|||Focus
Practice|||Esercizi
Choose a study mode|||Scegli come studiare
Prepared daily drills|||Esercizi quotidiani preparati
Choose a topic and practise|||Scegli un argomento ed esercitati
Compare Regular Present-Tense Endings|||Confronta le desinenze regolari del presente
Present Tense: Regular Verb Endings|||Presente: desinenze dei verbi regolari
Compare all three regular conjugation families. The first three rows are singular.|||Confronta le tre coniugazioni regolari. Le prime tre righe sono al singolare.
Show Plural Forms (noi, voi, loro)|||Mostra le forme plurali (noi, voi, loro)
Subject|||Soggetto
Visual exercises|||Esercizi visivi
Practice topics|||Argomenti da ripassare
Match verb endings|||Abbina le desinenze verbali
Match whole verb forms|||Abbina le forme verbali complete
Match articles|||Abbina gli articoli
Match Italian numbers|||Abbina i numeri in italiano
Sort C and G sounds|||Raggruppa i suoni di C e G
Build a sentence|||Costruisci una frase
Jobs in photographs|||Professioni in fotografia
Lesson 8 study sheet|||Scheda della lezione 8
Back to your study sheet|||Torna alla tua scheda
Exercise|||Esercizio
Articles|||Articoli
Pronouncing C and G|||La pronuncia di C e G
In, on and from|||Le preposizioni in, su e da
Questions and classroom phrases|||Domande e frasi per la classe
Direct objects|||Complementi oggetto
Verb group|||Gruppo di verbi
Practise a verb|||Scegli un verbo
All verbs|||Tutti i verbi
Regular verbs|||Verbi regolari
Irregular verbs|||Verbi irregolari
All articles|||Tutti gli articoli
Definite (the)|||Determinativi (the)
Indefinite (a or an)|||Indeterminativi (a o an)
Partitive (some)|||Partitivi (some)
All tasks|||Tutti gli esercizi
Match forms and subjects|||Abbina forme e soggetti
Write whole forms|||Scrivi le forme complete
Write endings|||Scrivi le desinenze
Choose one answer|||Scegli una risposta
Your answer|||La tua risposta
Hear the Italian|||Ascolta in italiano
Another round|||Un altro giro
Finish round|||Termina il giro
Round complete|||Giro completato
Show solution|||Mostra la soluzione
Next round|||Giro successivo
Reset tiles|||Rimetti a posto le tessere
Play again|||Ricomincia
Try loading again|||Riprova a caricare
Next photograph|||Foto successiva
Photograph and source|||Fotografia e fonte
Photo exercise|||Esercizio con le foto
Tiles|||Tessere
Answer boxes|||Caselle per le risposte
Study Sheets|||Schede di studio
Comments|||Commenti
Comment|||Commenta
Italian for Beginners|||Italiano per principianti
BSE Course · Beginners|||Corso BSE · Principianti
Beginners · Semester 1|||Principianti · Primo semestre
Course pathway|||Percorso del corso
Choose a lesson|||Scegli una lezione
Choose a topic|||Scegli un argomento
Choose a sheet|||Scegli una scheda
Choose a study topic|||Scegli un argomento di studio
Browse by category|||Sfoglia per categoria
Flashcards|||Carte didattiche
Learn|||Impara
Study|||Studio
Patterns|||Schemi
Examples|||Esempi
Practise|||Esercizi
Practice|||Esercizi
Review|||Ripasso
Reset|||Azzera
Reset this session|||Azzera questa sessione
Print / save as PDF|||Stampa / salva in PDF
Print or save as PDF|||Stampa o salva in PDF
Light|||Chiaro
Dark|||Scuro
Menu|||Menu
Main navigation|||Navigazione principale
Breadcrumb|||Percorso di navigazione
Study sheet actions|||Azioni della scheda
Learning mode|||Modalità di apprendimento
Learn mode|||Modalità di studio
Review mode|||Modalità di ripasso
Study stages|||Fasi di studio
Theme|||Tema
Change colour theme|||Cambia tema
Search the course|||Cerca nel corso
Switch to light mode|||Passa al tema chiaro
Switch to dark mode|||Passa al tema scuro
All study sheets|||Tutte le schede
All topics|||Tutti gli argomenti
All lessons|||Tutte le lezioni
All cards|||Tutte le carte
Back to topics|||Torna agli argomenti
Next|||Avanti
Previous|||Indietro
Back|||Indietro
Continue|||Continua
Start|||Inizia
Resume|||Riprendi
Continue learning|||Continua a imparare
Your progress|||I tuoi progressi
Overall progress|||Progressi complessivi
Progress|||Progressi
Study sheet progress|||Progressi della scheda
Understand the rule|||Comprendi la regola
Recognise the pattern|||Riconosci lo schema
Check your understanding|||Verifica la comprensione
Read the explanation. Use Next when you are ready.|||Leggi la spiegazione. Seleziona Avanti quando sei pronto.
Look for patterns in the examples, then try a question.|||Cerca gli schemi negli esempi, poi prova un esercizio.
Choose or type an answer, then select Check answer.|||Scegli o scrivi una risposta, poi seleziona Controlla.
Show hint|||Mostra suggerimento
Hide hint|||Nascondi suggerimento
Hint|||Suggerimento
Check answer|||Controlla
Type your answer|||Scrivi la risposta
Practice questions|||Esercizi
Practice summary|||Riepilogo degli esercizi
Practice complete|||Esercizi completati
Your practice results|||I tuoi risultati
Review your progress or return to a question.|||Rivedi i tuoi progressi o torna a un esercizio.
You have answered every question. You can revisit any of them.|||Hai risposto a tutte le domande. Puoi riprenderle in qualsiasi momento.
Review incorrect answers|||Ripassa le risposte errate
Review unanswered questions|||Ripassa le domande senza risposta
Back to questions|||Torna alle domande
Back to results|||Torna ai risultati
Previous question|||Domanda precedente
Back to examples|||Torna agli esempi
Previous example|||Esempio precedente
Back to learn|||Torna allo studio
Previous section|||Sezione precedente
Next section|||Sezione successiva
Next: Examples|||Avanti: Esempi
Next: Practise|||Avanti: Esercizi
Next example|||Esempio successivo
Review from start|||Ripassa dall’inizio
Next incorrect|||Prossima risposta errata
Finish review|||Termina il ripasso
Next question|||Domanda successiva
Finish practice|||Termina gli esercizi
Continue to flashcards|||Continua con le carte
Practice set|||Gruppo di esercizi
Other practice for this topic|||Altri esercizi su questo argomento
Topic|||Argomento
Class order|||Ordine della lezione
Show|||Mostra
Session 6 · class order|||Lezione 6 · ordine degli argomenti
Numbers · flip & reveal|||Numeri · gira e scopri
Verb reference|||Guida ai verbi
Write answers|||Scrivi le risposte
Flip & reveal|||Gira e scopri
Practice sequence|||Sequenza degli esercizi
Pattern columns|||Colonne degli schemi
Reveal all|||Mostra tutto
Hide all|||Nascondi tutto
Reveal Italian|||Mostra l’italiano
Hide Italian|||Nascondi l’italiano
Tens, hundreds and thousands|||Decine, centinaia e migliaia
Number card layout|||Disposizione delle carte dei numeri
Number practice method|||Modalità di esercizio con i numeri
Number flip cards|||Carte dei numeri
Tap a number to reveal its Italian. Flips do not count as checked answers.|||Tocca un numero per vedere come si scrive in italiano. Girare le carte non conta come risposta verificata.
Focus mode|||Modalità concentrazione
Exit focus|||Esci dalla concentrazione
Reveal answer|||Mostra la risposta
Show answer|||Mostra la risposta
Show question|||Mostra la domanda
Show answer / question|||Mostra risposta / domanda
Could you recall it without looking?|||Ricordavi la risposta senza guardare?
Practise again|||Da ripassare
Got it|||Lo so
Not rated|||Non valutate
Unrated|||Non valutate
Answers revealed|||Risposte mostrate
Next card|||Carta successiva
Finish topic|||Termina l’argomento
Repeat topic|||Ripeti l’argomento
Next topic|||Argomento successivo
Next lesson|||Lezione successiva
Topic complete|||Argomento completato
Targeted review finished|||Ripasso mirato completato
Targeted review position|||Posizione nel ripasso mirato
Revealing a card records that you saw it, not that you remembered it.|||Mostrare una risposta registra che l’hai vista, non che l’hai ricordata.
No cards to review in this selection.|||Nessuna carta da ripassare in questa selezione.
Return to all cards|||Torna a tutte le carte
Comment on this card|||Commenta questa carta
Current flashcard|||Carta attuale
Recall side|||Lato domanda
Answer side|||Lato risposta
Flip to answer side|||Gira sul lato risposta
Source|||Fonte
Meaning|||Significato
Literal|||Significato letterale
Rule / forms|||Regola / forme
Rule|||Regola
Usage|||Uso
Pattern|||Schema
Clarification|||Chiarimento
Course source|||Fonte del corso
Complete reply|||Risposta completa
Question|||Domanda
Answer|||Risposta
Pronunciation|||Pronuncia
English-friendly pronunciation|||Pronuncia approssimativa
Instructions|||Istruzioni
Name or initials|||Nome o iniziali
Comment on this study sheet|||Commenta questa scheda
Comment on the course|||Commenta il corso
Leave a comment|||Lascia un commento
Send comment|||Invia commento
Cancel|||Annulla
Close|||Chiudi
Review feedback|||Commenti di revisione
What should be checked or changed?|||Che cosa va controllato o modificato?
Study sheets library|||Raccolta delle schede
Study sheets by topic|||Schede per argomento
Flashcards by lesson|||Carte per lezione
Introductions|||Presentazioni
Sounds and articles|||Suoni e articoli
Origins and residence|||Origini e residenza
Avere and plurals|||Avere e plurali
Consolidation review|||Ripasso generale
Numbers, Essere and Questions|||Numeri, essere e domande
Greetings, names and polite introductions|||Saluti, nomi e presentazioni cortesi
Alphabet, pronunciation and articles|||Alfabeto, pronuncia e articoli
Where you are from and where you live|||Da dove vieni e dove abiti
To have, family, numbers and plural forms|||Avere, famiglia, numeri e forme plurali
Mixed practice from previous lessons|||Esercizi misti delle lezioni precedenti
Number patterns, negatives, intonation and useful expressions|||Schemi dei numeri, negazione, intonazione ed espressioni utili
Conversation and context|||Conversazione e contesto
Verbs and pronouns|||Verbi e pronomi
Grammar and sentence building|||Grammatica e costruzione delle frasi
Sounds and spelling|||Suoni e ortografia
Mixed practice|||Esercizi misti
Conversation foundations|||Conversazione di base
Greetings, names, formal and informal speech, origins and residence|||Saluti, nomi, registro formale e informale, origini e residenza
Formal and informal at a glance|||Formale e informale a confronto
Situation|||Situazione
Informal|||Informale
Formal|||Formale
Identity, origin and residence|||Identità, origine e residenza
Purpose|||Scopo
Italian|||Italiano
Natural English|||Inglese naturale
Patterns to notice|||Schemi da osservare
Di, da, dove and pronouns|||Di, da, dove e pronomi
Origin, movement, residence, current location and third-person pronouns|||Origine, movimento, residenza, posizione attuale e pronomi di terza persona
The four question patterns|||I quattro schemi delle domande
Example answer|||Esempio di risposta
Informal, formal and plural|||Informale, formale e plurale
People and object pronouns|||Pronomi per persone e oggetti
Reference|||Riferimento
Singular|||Singolare
Plural|||Plurale
Everyday note|||Nota sull’uso quotidiano
Subject pronouns and present tense|||Pronomi soggetto e presente
Match io, tu, lui/lei, noi, voi and loro to the verb ending|||Abbina io, tu, lui/lei, noi, voi e loro alla desinenza verbale
Subject pronouns|||Pronomi soggetto
Person|||Persona
Core present-tense forms|||Forme principali del presente
Subject|||Soggetto
What to notice|||Che cosa osservare
Known verbs and their forms|||Verbi conosciuti e coniugazioni
A present-tense reference for every verb currently taught or encountered|||Una guida al presente di tutti i verbi studiati o incontrati finora
Pronoun map used in the tables|||Pronomi usati nelle tabelle
Pronoun|||Pronome
Meaning / use|||Significato / uso
Verb person|||Persona del verbo
Core course verbs - complete present tense|||Verbi principali del corso · presente completo
Chiamarsi - to be called|||Il verbo chiamarsi
Form|||Forma
Stare and andare - complete support tables|||Stare e andare · tabelle complete di supporto
Source boundary and practical use|||Ambito delle fonti e uso pratico
Word jobs and sentence building|||Funzioni delle parole e costruzione delle frasi
Nouns, verbs, adjectives, pronouns, articles and prepositions|||Nomi, verbi, aggettivi, pronomi, articoli e preposizioni
The main word jobs|||Le funzioni principali delle parole
Word job|||Funzione della parola
Simple meaning|||Significato semplice
Italian example|||Esempio in italiano
Break a sentence into jobs|||Scomponi la frase per funzione
Sentence|||Frase
Breakdown|||Analisi
Sentence frame|||Struttura della frase
Avere, numbers and family|||Avere, numeri e famiglia
Present-tense forms, silent H, age, common expressions and quantities|||Forme del presente, H muta, età, espressioni comuni e quantità
Avere - present tense|||Avere · presente
English|||Inglese
The silent H changes the meaning|||L’H muta cambia il significato
With H - avere|||Con H · avere
Without H - different word|||Senza H · un’altra parola
Common expressions with avere|||Espressioni comuni con avere
Numbers 0-20|||Numeri 0–20
Plurals and articles|||Plurali e articoli
Noun endings, definite articles and plural "some" forms|||Desinenze dei nomi, articoli determinativi e partitivo plurale
Common plural endings|||Desinenze plurali comuni
Singular pattern|||Schema singolare
Plural pattern|||Schema plurale
Example|||Esempio
The and some - the full visual pattern|||Articoli determinativi e partitivi · schema completo
Noun pattern|||Schema del nome
THE|||DETERMINATIVO
SOME|||PARTITIVO
Special masculine openings|||Iniziali maschili particolari
Work backwards from the singular article|||Parti dall’articolo singolare
Singular family|||Gruppo del singolare
Plural THE|||DETERMINATIVO PLURALE
Plural SOME|||PARTITIVO PLURALE
C/G sounds and spelling with towns|||Suoni C/G e spelling con le città
Hard and soft sounds, H combinations and the Italian town spelling code|||Suoni duri e dolci, combinazioni con H e spelling con le città italiane
C and G sound map|||Mappa dei suoni C e G
Sound|||Suono
English cue|||Aiuto fonetico in inglese
Spelling with Italian towns|||Spelling con le città italiane
Spelling pattern|||Schema per lo spelling
Mixed review challenge|||Sfida di ripasso misto
Combine register, origins, verbs, articles, plurals and sounds|||Combina registro, origini, verbi, articoli, plurali e suoni
How to approach mixed questions|||Come affrontare le domande miste
Quick reference|||Riferimento rapido
Clue|||Indizio
Think|||Rifletti
Essere in the present|||Essere al presente
The six forms, their meaning and how they are used.|||Le sei forme, il significato e l’uso.
Essere · present tense|||Essere · presente
Using essere|||L’uso di essere
Use|||Uso
Context matters|||Il contesto conta
Negative sentences|||Frasi negative
Add non before the verb.|||Aggiungi non prima del verbo.
Non comes before the verb|||Non precede il verbo
Positive → negative|||Affermativa → negativa
Positive|||Affermativa
Negative|||Negativa
Number-building patterns|||Come si formano i numeri
Ventuno and ventotto|||Ventuno e ventotto
The accent in ventitré|||L’accento in ventitré
Hundreds: the cento pattern|||Centinaia: lo schema di cento
Thousands: mille and mila|||Migliaia: mille e mila
The four source columns|||Le quattro colonne della scheda
Other numbers introduced in class|||Altri numeri presentati in classe
Number|||Numero
Statements and questions|||Affermazioni e domande
Same words, different intonation.|||Stesse parole, intonazione diversa.
Same words, different intonation|||Stesse parole, intonazione diversa
Statement → question|||Affermazione → domanda
Statement|||Affermazione
Question meaning|||Significato della domanda
Speak and self-check|||Parla e controllati
Plural partitives|||Partitivi plurali
Revision: un, uno, una, un’ → dei, degli, delle.|||Ripasso: un, uno, una, un’ → dei, degli, delle.
Singular indefinite → plural partitive|||Indeterminativo singolare → partitivo plurale
Opening|||Iniziale
Explain the change|||Spiega il cambiamento
Two decisions in each answer|||Due scelte per ogni risposta
Question words and useful phrases|||Parole interrogative e frasi utili
Ask who, where, what, when and why; ask for help.|||Chiedi chi, dove, che cosa, quando e perché; chiedi aiuto.
Question words|||Parole interrogative
Word|||Parola
Question, example and answer|||Domanda, esempio e risposta
When you need help|||Quando hai bisogno di aiuto
Supplied expression|||Espressione della lezione
Greetings and responses|||Saluti e risposte
Ask how someone is|||Chiedi come sta qualcuno
Supplied greeting|||Saluto della lezione
Respond|||Rispondi
Supplied response|||Risposta della lezione
Age and introductions|||Età e presentazioni
Use the numbers in a formal and informal conversation.|||Usa i numeri in una conversazione formale e informale.
Asking someone’s age|||Chiedere l’età
Register|||Registro
Answer from the minutes|||Risposta dal riepilogo della lezione
The supplied conversation|||La conversazione della lezione
Try the paired speaking activity|||Prova l’attività orale a coppie
Classroom sentences|||Frasi svolte in classe
Homework: matching|||Compiti: abbinamenti
Homework: sentence gaps|||Compiti: completa le frasi
Homework: translation choices|||Compiti: scegli la traduzione
Classroom: sentence gaps|||In classe: completa le frasi
Verbs at a glance|||Verbi a colpo d’occhio
Irregular|||Irregolare
Regular present-tense comparison|||Confronto: presente regolare
Regular comparison|||Confronto: verbo regolare
Reflexive comparison|||Confronto: verbo riflessivo
Who?|||Chi?
Say it approximately|||Pronuncia approssimativa
Plural forms · later reference|||Forme plurali · riferimento per dopo
Original pronoun map and lesson notes|||Pronomi e note originali della lezione
Why di dove, da dove, or just dove?|||Perché di dove, da dove o solo dove?
What changes with articles, partitives and masculine/feminine?|||Che cosa cambia con articoli, partitivi, maschile e femminile?
Essere di · be from|||Essere di · origine
Venire da · come from|||Venire da · provenienza
Vivere / abitare · live|||Vivere / abitare · residenza
Essere + a place · be located|||Essere + un luogo · posizione
Same verb, different adjective|||Stesso verbo, aggettivo diverso
Same verb, different article|||Stesso verbo, articolo diverso
Some: dei / degli / delle|||Il partitivo: dei / degli / delle
A preposition can join an article|||Una preposizione può unirsi a un articolo
Open the verb reference · forms, usage, pronunciation and di / da / dove|||Apri la guida ai verbi · forme, uso, pronuncia e di / da / dove
Singular conversations first|||Prima le conversazioni al singolare
Origins and questions|||Origini e domande
First: be from · come from · live in|||Prima: essere di · venire da · abitare
Personal pronouns|||Pronomi personali
Pronouns|||Pronomi
Verb forms|||Forme verbali
Core patterns|||Schemi principali
Verb patterns|||Schemi dei verbi
Origins & questions|||Origini e domande
Residence & prepositions|||Residenza e preposizioni
Homes and prepositions|||Abitazioni e preposizioni
Countries|||Paesi
Nationality adjectives|||Aggettivi di nazionalità
Nationalities|||Nazionalità
Conversation practice|||Esercizi di conversazione
Conversation and farewells|||Conversazione e saluti finali
Later - plural questions|||Più avanti · domande al plurale
Traditional pronouns - recognition|||Pronomi tradizionali · riconoscimento
Correct|||Corretto
Incorrect|||Sbagliato
Answer:|||Risposta:
Summary|||Riepilogo
Beginners|||Principianti
Intermediate|||Intermedio
Advanced|||Avanzato
Beginners · Semester 1 of 3|||Principianti · Semestre 1 di 3
Currently studying|||In corso
Planned stages · no content available yet|||Fasi previste · contenuti non ancora disponibili
Details to be confirmed|||Dettagli da confermare
Learn it in stages.|||Impara un passo alla volta.
Open this semester’s lessons|||Apri le lezioni di questo semestre
Give feedback|||Invia un commento
Suggest a correction|||Suggerisci una correzione
Most useful feedback includes:|||Un commento utile include:
Leave general feedback|||Lascia un commento generale
Find a flashcard|||Trova una carta
Browse study sheets to review|||Sfoglia le schede da rivedere
Loading lessons…|||Caricamento delle lezioni…
Loading flashcards…|||Caricamento delle carte…
Loading|||Caricamento
Lesson flashcards|||Carte delle lezioni
Open guide|||Apri la scheda
Choose what to study.|||Scegli cosa studiare.
Read the question, reveal the answer, then move on.|||Leggi la domanda, mostra la risposta, poi continua.
Homework: match pronouns|||Compiti: abbina i pronomi
Homework: choose the translation|||Compiti: scegli la traduzione
Classroom: complete the sentences|||In classe: completa le frasi
Homework matching|||Compiti: abbinamenti
Sentence gaps|||Completa le frasi
Translation choices|||Scegli la traduzione
Read the examples|||Leggi gli esempi
Understand the pattern|||Comprendi lo schema
Practice sets|||Gruppi di esercizi
Switch label order|||Cambia lingua dell’interfaccia
Use English labels first|||Passa all’inglese
Use Italian labels first|||Passa all’italiano
Recall confidence|||Valutazione del ricordo
Reset progress for this browser session|||Azzera i progressi di questa sessione
Study sheet categories|||Categorie delle schede
Flashcards or study sheets|||Carte o schede di studio
Choose learning resource|||Scegli una risorsa di studio
Learn or Review mode|||Modalità studio o ripasso
Filter by subdeck|||Filtra per mazzo
Search this lesson|||Cerca in questa lezione
Source note|||Nota sulla fonte
Sentence pattern|||Schema della frase
Natural meaning|||Significato naturale
Main answer|||Risposta principale
Spelling|||Ortografia
When to use it|||Quando si usa
Rule / pattern|||Regola / schema
Useful comparison|||Confronto utile
Course note|||Nota del corso
Notes|||Note
Pronunciation guide|||Guida alla pronuncia
Formal / informal|||Formale / informale
Natural reply|||Risposta naturale
Try again|||Riprova
Well done|||Ben fatto
Check|||Controlla
Write|||Scrivi
in Italian.|||in italiano.
Choose the correct translation:|||Scegli la traduzione corretta:
Choose the pronoun and form for|||Scegli il pronome e la forma per
Make the whole phrase plural:|||Metti al plurale l’intera espressione:
What does this source curve signal?|||Che cosa indica questa curva della scheda?
Say this in Italian:|||Dillo in italiano:
Ask one person informally:|||Chiedi a una persona in modo informale:
Ask one person formally:|||Chiedi a una persona in modo formale:
Say in Italian:|||Dillo in italiano:
Translate into Italian:|||Traduci in italiano:
Complete the sentence:|||Completa la frase:
Choose the correct answer.|||Scegli la risposta corretta.
Statement · falling ending|||Affermazione · finale discendente
Question · rising ending|||Domanda · finale ascendente
Curve ending upwards|||Curva con finale ascendente
Curve ending downwards|||Curva con finale discendente
Greetings & wellbeing|||Saluti e benessere
Alphabet & spelling|||Alfabeto e spelling
Greetings & farewells|||Saluti iniziali e finali
C and CH sounds|||Suoni C e CH
Silent H spelling|||Ortografia della H muta
Expressions with avere|||Espressioni con avere
G and GH sounds|||Suoni G e GH
Tu and Lei|||Tu e Lei
Gender, number & definite articles|||Genere, numero e articoli determinativi
Italian foundations & vowels|||Basi dell’italiano e vocali
Numbers 0-20 and age|||Numeri 0–20 ed età
Indefinite & plural articles|||Articoli indeterminativi e plurali
Plural formation|||Formazione del plurale
Sentence & pattern practice|||Esercizi su frasi e schemi
Article application|||Uso degli articoli
Plural articles|||Articoli plurali
Family vocabulary|||Lessico della famiglia
Family sentences and practice|||Frasi ed esercizi sulla famiglia
Classroom sentences · 12 questions|||Frasi in classe · 12 domande
Homework: match pronouns · 6 questions|||Compiti: abbina i pronomi · 6 domande
Homework: sentence gaps · 10 questions|||Compiti: completa le frasi · 10 domande
Homework: choose the translation · 8 questions|||Compiti: scegli la traduzione · 8 domande
Study tools|||Strumenti di studio
Current topic|||Argomento attuale
`.trim().split('\n').map(line=>line.split('|||')));
Object.assign(messages,Object.fromEntries(`
Timed drills from your lessons.|||Esercizi a tempo tratti dalle lezioni.
Future semesters have no study materials yet.|||I materiali dei semestri successivi non sono ancora disponibili.
Report a correction for a card, study sheet or the site.|||Segnala una correzione per una carta, una scheda di studio o il sito.
Include:|||Includi:
The lesson or card, the issue and your suggested correction.|||La lezione o la carta, il problema e la correzione proposta.
Loading…|||Caricamento…
Loading...|||Caricamento…
Loading practice...|||Caricamento degli esercizi…
The learning page could not finish loading.|||La pagina di studio non si è caricata completamente.
Reload page|||Ricarica la pagina
Practice navigation|||Navigazione degli esercizi
Today navigation|||Navigazione di Oggi
Timed mixed drills|||Esercizi misti a tempo
Choose a subject|||Scegli un argomento
Rules and worked examples|||Regole ed esempi svolti
Browse practice topics|||Sfoglia gli argomenti degli esercizi
Reference sheets|||Schede di riferimento
All practice topics|||Tutti gli argomenti degli esercizi
All reference sheets|||Tutte le schede di riferimento
Reference shortcuts|||Accesso rapido alle schede
Return to practice|||Torna agli esercizi
Practice topics|||Argomenti degli esercizi
Your progress is saved in this browser. Each day starts fresh.|||I progressi sono salvati in questo browser. Ogni giorno si ricomincia.
English meaning|||Significato in inglese
Verb meaning|||Significato del verbo
This round|||Questo giro
Today · overall|||Oggi · totale
correct|||corrette
recalled|||ricordate
to retry|||da riprovare
Even balance|||Parità
Recall is ahead|||Più risposte ricordate
Correct answers are ahead|||Più risposte corrette
More answers to practise|||Più risposte da ripassare
No answers yet.|||Nessuna risposta per ora.
No answers yet. The bar is empty.|||Nessuna risposta per ora. La barra è vuota.
No cards need another try today.|||Oggi non ci sono carte da riprovare.
Rate your recall after revealing. Got it moves a card to green; Again and Not sure keep it in red.|||Valuta quanto ricordavi dopo aver mostrato la risposta. Lo so sposta la carta nel verde; Ancora e Non sono sicuro la mantengono nel rosso.
Self-rated recall. Revealing a card alone does not count as correct.|||Ricordo valutato da te. Mostrare la carta non conta come risposta corretta.
Today’s verb flashcard progress|||Progressi di oggi nelle carte sui verbi
This flashcard round|||Questo giro di carte
Today’s retry cards · all topics|||Carte da riprovare oggi · tutti gli argomenti
Needs practice|||Da ripassare
Needs practice ✓|||Da ripassare ✓
Remove this practice flag.|||Rimuovi questa indicazione di ripasso.
Prioritise this in Daily Focus.|||Dai priorità a questo argomento nel Focus quotidiano.
Daily Focus practice flags|||Argomenti da ripassare nel Focus quotidiano
This item|||Questo elemento
Subjects and objects|||Soggetti e complementi oggetto
Everyday conversation|||Conversazione quotidiana
Noun endings|||Desinenze dei nomi
In English|||In inglese
In Italian|||In italiano
English|||Inglese
Italian|||Italiano
Situation|||Situazione
Statement|||Affermazione
Job title|||Professione
Choose from|||Scegli tra
Noun to use|||Nome da usare
Ask one person politely how they are. Use stare.|||Chiedi a una persona come sta usando il registro formale e il verbo stare.
Give the Italian infinitive for this English verb.|||Di’ l’infinito italiano di questo verbo inglese.
Introduce yourself in Italian. Use io and chiamarsi.|||Presentati in italiano. Usa io e chiamarsi.
Say the Italian pronoun and the form of essere.|||Di’ il pronome italiano e la forma di essere.
Say how to introduce a woman. Use the pronoun and chiamarsi.|||Presenta una donna. Usa il pronome e chiamarsi.
Say how to introduce a man. Use the pronoun and chiamarsi.|||Presenta un uomo. Usa il pronome e chiamarsi.
Say this to one friend. Include the pronoun and the form of essere.|||Di’ questa frase a un amico. Includi il pronome e la forma di essere.
Say this to one friend. Use the pronoun and chiamarsi.|||Di’ questa frase a un amico. Usa il pronome e chiamarsi.
Say this politely to one person. Include the pronoun and the form of essere.|||Di’ questa frase a una persona usando il registro formale. Includi il pronome e la forma di essere.
Say this politely to one person. Use the pronoun and chiamarsi.|||Di’ questa frase a una persona usando il registro formale. Usa il pronome e chiamarsi.
Which Italian pronoun would you use for “you”?|||Quale pronome italiano useresti per «you»?
How many vowel sounds do these five letters represent in standard Italian?|||Quanti suoni vocalici rappresentano queste cinque lettere nell’italiano standard?
Say the missing word for “your”. You are speaking to one friend.|||Di’ la parola mancante per «your». Stai parlando con un amico.
Say the Italian words for “subject”, “verb” and “object”, in that order.|||Di’ le parole italiane per «subject», «verb» e «object», in quest’ordine.
Ask one friend this question in Italian.|||Fai questa domanda in italiano a un amico.
Ask several friends this question in Italian.|||Fai questa domanda in italiano a più amici.
Answer a friend in Italian. Use stare.|||Rispondi a un amico in italiano. Usa stare.
Say in Italian that everything is fine. Use tutto.|||Di’ in italiano che va tutto bene. Usa tutto.
Tell a friend how you feel in Italian. Use benissimo.|||Di’ a un amico come stai in italiano. Usa benissimo.
Say the sound of the first letter in these syllables.|||Pronuncia il suono della prima lettera di queste sillabe.
Which letter keeps the c sound hard before e and i?|||Quale lettera mantiene la c dura davanti a e e i?
Which letter keeps the g sound hard before e and i?|||Quale lettera mantiene la g dura davanti a e e i?
Which letter gives c its soft sound before a, o and u?|||Quale lettera rende dolce il suono della c davanti ad a, o e u?
Which letter gives g its soft sound before a, o and u?|||Quale lettera rende dolce il suono della g davanti ad a, o e u?
Read the word aloud. Which spelling can you see? Choose ce, ci, che or chi.|||Leggi la parola ad alta voce. Quale grafia riconosci? Scegli ce, ci, che o chi.
Read the word aloud. Which spelling can you see? Choose ge, gi, ghe or ghi.|||Leggi la parola ad alta voce. Quale grafia riconosci? Scegli ge, gi, ghe o ghi.
Give the singular and plural noun endings for “girl”.|||Di’ le desinenze singolare e plurale del nome italiano per «girl».
Add the Italian word for “a” or “an”. Say the whole phrase.|||Aggiungi l’articolo indeterminativo italiano. Di’ l’intera espressione.
Ask politely in Italian if you may address the other person as tu.|||Chiedi cortesemente in italiano se puoi dare del tu all’altra persona.
Complete the question using dare and ti. Say the whole question aloud.|||Completa la domanda usando dare e ti. Di’ l’intera domanda ad alta voce.
Read both lines aloud. What changes in your voice?|||Leggi entrambe le righe ad alta voce. Che cosa cambia nella tua voce?
Say what this whole verb means in English. Include who is working.|||Di’ in inglese il significato di questa forma verbale. Specifica chi lavora.
Ask one friend this question in Italian. Use stare.|||Fai questa domanda in italiano a un amico. Usa stare.
Say what you do in Italian. Use lavorare.|||Di’ in italiano che lavoro fai. Usa lavorare.
Say this to a friend in Italian.|||Di’ questa frase a un amico in italiano.
Say the missing form of fare. You are asking a friend about their job.|||Di’ la forma mancante di fare. Chiedi a un amico che lavoro fa.
Say the two Italian words for “what job”.|||Di’ le due parole italiane per «what job».
Say the missing form of lavorare.|||Di’ la forma mancante di lavorare.
Say the two missing verbs in order. Use fare and lavorare.|||Di’ in ordine i due verbi mancanti. Usa fare e lavorare.
Say the missing form of lavare.|||Di’ la forma mancante di lavare.
What do I wash? Say the missing Italian article and noun.|||Che cosa lavo? Di’ l’articolo e il nome italiani mancanti.
Where do I work? Say the missing Italian phrase.|||Dove lavoro? Di’ l’espressione italiana mancante.
What do I work with? Say the missing Italian article and noun.|||Che cosa lavoro? Di’ l’articolo e il nome italiani mancanti.
Say the whole sentence using fare and the correct article.|||Di’ l’intera frase usando fare e l’articolo corretto.
Say the whole sentence using essere. Include the word for “a”.|||Di’ l’intera frase usando essere. Includi l’articolo indeterminativo.
Tell the patient who you are in Italian. Use essere.|||Di’ al paziente chi sei in italiano. Usa essere.
Say the whole sentence using essere. Leave out the article before the job title.|||Di’ l’intera frase usando essere. Ometti l’articolo prima della professione.
Who am I? Say the missing Italian article and noun.|||Chi sono? Di’ l’articolo e il nome italiani mancanti.
Say the whole sentence. Use fare for the job and lavorare for the workplace.|||Di’ l’intera frase. Usa fare per la professione e lavorare per il luogo di lavoro.
Give your job and workplace in Italian. Use just one verb.|||Di’ la tua professione e il luogo di lavoro in italiano. Usa un solo verbo.
Choose the missing letters. Say the whole Italian word aloud.|||Scegli le lettere mancanti. Di’ l’intera parola italiana ad alta voce.
Say the phrase in Italian. Include the word for “the”.|||Di’ l’espressione in italiano. Includi l’articolo determinativo.
Say the phrase in Italian. Use the form for “some”.|||Di’ l’espressione in italiano. Usa l’articolo partitivo.
Say the phrase in Italian. Join “in” to the word for “the”.|||Di’ l’espressione in italiano. Unisci in all’articolo determinativo.
Say the phrase in Italian. Join “da” to the word for “the”.|||Di’ l’espressione in italiano. Unisci da all’articolo determinativo.
Write the complete Italian sentence for this English meaning.|||Scrivi l’intera frase italiana corrispondente a questo significato inglese.
Choose what to study.|||Scegli cosa studiare.
Beginners · Semester 1 of 3|||Principianti · Semestre 1 di 3
Open Daily Focus|||Apri il Focus quotidiano
Lesson flashcards|||Carte della lezione
Loading lessons…|||Caricamento delle lezioni…
Loading flashcards…|||Caricamento delle carte…
Loading card template…|||Caricamento della carta…
Learning controls|||Controlli di studio
Current topic|||Argomento attuale
Regular verb endings|||Desinenze dei verbi regolari
Verb forms and uses|||Forme e usi dei verbi
Choose a random verb|||Scegli un verbo casuale
See all six forms|||Vedi tutte le sei forme
Tick each task when you finish it. Your ticks are saved in this browser.|||Spunta ogni compito quando lo completi. Le spunte vengono salvate in questo browser.
`.trim().split('\n').map(line=>line.split('|||'))));
Object.assign(messages,Object.fromEntries(`
Choose the Italian greeting for this situation.|||Scegli il saluto italiano adatto alla situazione.
Choose the Italian question to ask for a name.|||Scegli la domanda italiana per chiedere il nome.
Choose the Italian question for this situation.|||Scegli la domanda italiana adatta alla situazione.
Choose the missing preposition to say where you come from.|||Scegli la preposizione mancante per indicare la provenienza.
Choose the English meaning of the Italian question.|||Scegli il significato inglese della domanda italiana.
Choose the formal written pronoun that replaces le stelle.|||Scegli il pronome dell’italiano scritto formale che sostituisce le stelle.
Write the Italian question for one friend using tu.|||Scrivi la domanda italiana per un amico usando tu.
Choose the Italian translation.|||Scegli la traduzione italiana.
Choose the missing form of stare when you greet a group.|||Scegli la forma mancante di stare per salutare un gruppo.
Choose the nationality adjective that fits the speaker.|||Scegli l’aggettivo di nazionalità adatto a chi parla.
Choose the article meaning “the” for this noun.|||Scegli l’articolo determinativo adatto a questo nome.
Choose the missing preposition to say where you are from.|||Scegli la preposizione mancante per indicare la provenienza.
Write the missing nationality adjective for the speaker.|||Scrivi l’aggettivo di nazionalità mancante per chi parla.
Choose the Italian infinitive. This is the form listed in a dictionary.|||Scegli l’infinito italiano: la forma riportata nel dizionario.
Choose the word meaning “or”.|||Scegli la parola che significa «or».
Choose the sentence with the correct spelling of avere.|||Scegli la frase in cui avere è scritto correttamente.
Write the number in Italian as one word.|||Scrivi il numero in italiano in un’unica parola.
Choose the number in digits.|||Scegli il numero in cifre.
Write the Italian phrase with amici and the article for “some”.|||Scrivi l’espressione italiana con amici e l’articolo partitivo.
Correct the article. Write the whole phrase.|||Correggi l’articolo. Scrivi l’intera espressione.
Read the word aloud. Write K as in key or CH as in chip for the first sound.|||Leggi la parola ad alta voce. Per il primo suono scrivi K come in key o CH come in chip.
Read the word aloud. Write G as in go or J as in jam for the first sound.|||Leggi la parola ad alta voce. Per il primo suono scrivi G come in go o J come in jam.
Choose whether the c sounds hard (k) or soft (ch).|||Scegli se la c ha un suono duro (k) o dolce (ch).
Choose whether the g sounds hard (g in go) or soft (j in jam).|||Scegli se la g ha un suono duro (g di go) o dolce (j di jam).
Spell this letter using the class code. Write the letter, di and the place name.|||Usa il codice della classe per questa lettera. Scrivi la lettera, di e il nome della città.
Choose the town used for this letter in the class spelling code.|||Scegli la città usata per questa lettera nel codice della classe.
Spell the name using the class code. For each letter, write the letter, di and the place name.|||Fai lo spelling del nome con il codice della classe. Per ogni lettera scrivi la lettera, di e il nome della città.
Choose the word used for this letter in the class spelling code.|||Scegli la parola usata per questa lettera nel codice della classe.
Choose the polite Italian question to ask for a name.|||Scegli la domanda italiana formale per chiedere il nome.
Choose the article for “some” before this plural noun.|||Scegli l’articolo partitivo davanti a questo nome plurale.
Correct the spelling of avere. Write the whole Italian sentence.|||Correggi l’ortografia di avere. Scrivi l’intera frase italiana.
Choose the word for “some” that fits the plural noun.|||Scegli il partitivo adatto al nome plurale.
Choose the Italian translation with the correct form of essere (to be).|||Scegli la traduzione italiana con la forma corretta di essere.
Make the sentence negative. Write non and the missing form of essere (to be).|||Metti la frase al negativo. Scrivi non e la forma mancante di essere.
Turn the statement into a question. Write the whole sentence with its new punctuation.|||Trasforma l’affermazione in una domanda. Scrivi l’intera frase con la nuova punteggiatura.
Change “a” to “some”. Write the plural article and noun in Italian.|||Passa dall’indeterminativo singolare al partitivo plurale. Scrivi l’articolo e il nome plurali in italiano.
Choose the Italian question you would ask.|||Scegli la domanda che faresti in italiano.
Choose what you would say in Italian.|||Scegli che cosa diresti in italiano.
Choose the Italian reply with this meaning.|||Scegli la risposta italiana con questo significato.
Choose how to ask this person how they are.|||Scegli come chiedere a questa persona come sta.
Choose the Italian question about age.|||Scegli la domanda italiana sull’età.
Choose how to ask someone their name in Italian.|||Scegli come chiedere il nome a qualcuno in italiano.
Choose how to ask where someone comes from. Use essere (to be).|||Scegli come chiedere la provenienza di qualcuno. Usa essere.
Choose the verb form that matches the subject.|||Scegli la forma verbale che concorda con il soggetto.
Which verb family does this infinitive belong to? Write its last three letters.|||A quale coniugazione appartiene questo infinito? Scrivi le ultime tre lettere.
Complete lavorare in the present tense. Write only the missing ending.|||Completa lavorare al presente. Scrivi la desinenza mancante.
Say the word aloud. Write the syllable you stress.|||Di’ la parola ad alta voce. Scrivi la sillaba accentata.
Correct the spelling. Write only the Italian verb.|||Correggi l’ortografia. Scrivi solo il verbo italiano.
Write the Italian word for “some” before the plural noun.|||Scrivi il partitivo italiano davanti al nome plurale.
Write the Italian word for “some” before this food noun.|||Scrivi il partitivo italiano davanti a questo nome di alimento.
Write the whole question in Italian. Ask for the meaning of a word.|||Scrivi l’intera domanda in italiano per chiedere il significato di una parola.
Write the whole question in Italian. Ask how to spell a word.|||Scrivi l’intera domanda in italiano per chiedere come si scrive una parola.
Write the whole question in Italian. Ask how to translate a word.|||Scrivi l’intera domanda in italiano per chiedere come si traduce una parola.
Write this classroom phrase in Italian.|||Scrivi questa espressione per la classe in italiano.
Ask someone to repeat. Write both questions in Italian, starting with Come.|||Chiedi a qualcuno di ripetere. Scrivi entrambe le domande in italiano iniziando con Come.
Answer in a full sentence using significa. Give the meaning of letto in English.|||Rispondi con una frase completa usando significa. Di’ il significato di letto in inglese.
Answer in Italian. Start with Si scrive, then spell the word using Italian letter names.|||Rispondi in italiano. Inizia con Si scrive, poi fai lo spelling usando i nomi italiani delle lettere.
Answer in Italian. Start with Si dice and give the Italian word.|||Rispondi in italiano. Inizia con Si dice e aggiungi la parola italiana.
Complete the polite request. Write the missing word for “sorry”.|||Completa la richiesta formale. Scrivi la parola mancante per «sorry».
Write the missing form of chiamarsi, including its short pronoun.|||Scrivi la forma mancante di chiamarsi, incluso il pronome breve.
Write the missing pronoun used in formal Italian for this animal or object.|||Scrivi il pronome mancante usato nell’italiano formale per questo animale od oggetto.
Choose the pronoun that replaces this noun in formal written Italian.|||Scegli il pronome che sostituisce questo nome nell’italiano scritto formale.
Write the Italian expression for this situation.|||Scrivi l’espressione italiana adatta alla situazione.
Write the missing form of essere to say who the person is.|||Scrivi la forma mancante di essere per dire chi è la persona.
Introduce yourself in Italian using chiamarsi. Write the whole sentence.|||Presentati in italiano usando chiamarsi. Scrivi l’intera frase.
Write the Italian question you would ask one friend.|||Scrivi la domanda italiana che faresti a un amico.
Write the Italian question you would ask one person politely.|||Scrivi la domanda italiana che faresti a una persona nel registro formale.
Choose the Italian question you would use to ask for a name.|||Scegli la domanda italiana che useresti per chiedere il nome.
Rewrite the question using polite Lei.|||Riscrivi la domanda usando Lei formale.
Rewrite the question using informal tu.|||Riscrivi la domanda usando tu informale.
Write the missing form of stare to ask how someone is.|||Scrivi la forma mancante di stare per chiedere come sta qualcuno.
Write the Italian name of the letter.|||Scrivi il nome italiano della lettera.
Write the Italian names of all four letters. Put a space between them.|||Scrivi i nomi italiani delle quattro lettere separandoli con uno spazio.
Write only the missing letters to spell the Italian word.|||Scrivi le lettere mancanti per completare la parola italiana.
Write the missing Italian article for “the”. Enter just the article.|||Scrivi l’articolo determinativo italiano mancante. Inserisci solo l’articolo.
Write the missing Italian article for “a” or “an”. Enter just the article.|||Scrivi l’articolo indeterminativo italiano mancante. Inserisci solo l’articolo.
Write the missing preposition to say where you come from.|||Scrivi la preposizione mancante per indicare la provenienza.
Write the missing preposition to say where you live.|||Scrivi la preposizione mancante per indicare dove abiti.
Join the syllables. Write the country name as one Italian word.|||Unisci le sillabe. Scrivi il nome del paese in un’unica parola italiana.
Write the missing nationality. Make the ending agree with the speaker.|||Scrivi la nazionalità mancante. Concorda la desinenza con chi parla.
Write the missing nationality. Make the ending agree with the speakers.|||Scrivi la nazionalità mancante. Concorda la desinenza con le persone che parlano.
Choose the missing word. Decide whether it needs a silent h.|||Scegli la parola mancante. Decidi se richiede una h muta.
Write the whole sentence using avere. Spell out the numbers in Italian.|||Scrivi l’intera frase usando avere. Scrivi i numeri in lettere in italiano.
Choose the form of avere that fits the person in the sentence.|||Scegli la forma di avere adatta alla persona nella frase.
Write the missing plural article for “the”. Use i, gli or le.|||Scrivi l’articolo determinativo plurale mancante. Usa i, gli o le.
Correct the Italian phrase to match the English meaning. Write the article and the noun.|||Correggi l’espressione italiana in modo che corrisponda al significato inglese. Scrivi l’articolo e il nome.
Translate the whole sentence into Italian.|||Traduci l’intera frase in italiano.
Rewrite the sentence in Italian. Replace “two books” with “some books”.|||Riscrivi la frase in italiano. Sostituisci «two books» con «some books».
Choose the Italian sentence with the right word for “some”.|||Scegli la frase italiana con il partitivo corretto.
Choose the Italian article for “a” or “an” that goes before this noun.|||Scegli l’articolo indeterminativo italiano adatto a questo nome.
Write the plural of the adjective.|||Scrivi il plurale dell’aggettivo.
Choose the English meaning of this Italian job title.|||Scegli il significato inglese di questa professione italiana.
Translate the whole question into Italian.|||Traduci l’intera domanda in italiano.
Choose the question you would ask a friend about how she feels.|||Scegli la domanda che faresti a un’amica per sapere come sta.
Choose the reply that says Anna feels so-so.|||Scegli la risposta che dice che Anna sta così così.
Choose the reply that says you feel well.|||Scegli la risposta che dice che stai bene.
Choose the reply that says Marco feels well.|||Scegli la risposta che dice che Marco sta bene.
Choose the English phrase that describes how the speaker feels.|||Scegli l’espressione inglese che descrive come sta chi parla.
Complete the reply with the food Anna eats. Write “the pizza” in Italian.|||Completa la risposta con il cibo che mangia Anna. Scrivi «the pizza» in italiano.
Say where Anna eats. Fill the gap with “in the kitchen” in Italian.|||Di’ dove mangia Anna. Completa lo spazio con «in the kitchen» in italiano.
Complete the reply with the food Anna eats. Write the article and the noun in Italian.|||Completa la risposta con il cibo che mangia Anna. Scrivi l’articolo e il nome in italiano.
Say what is burning. Write “the bread” in Italian.|||Di’ che cosa brucia. Scrivi «the bread» in italiano.
Say what the cook burns. Fill the gap with “the bread” in Italian.|||Di’ che cosa brucia il cuoco. Completa lo spazio con «the bread» in italiano.
Say you are a doctor. Write “a doctor” in Italian using dottore.|||Di’ che sei un medico. Scrivi «a doctor» in italiano usando dottore.
Ask what someone does for work. Write the Italian noun for “job”.|||Chiedi che lavoro fa qualcuno. Scrivi il nome italiano per «job».
Give the doctor’s job title with fare. Write the Italian word for “the”.|||Indica la professione del medico con fare. Scrivi l’articolo determinativo italiano.
Say which material the carpenter works with. Write “the wood” in Italian.|||Di’ quale materiale lavora il falegname. Scrivi «the wood» in italiano.
Identify Marta’s particular doctor. Write the Italian word for “the”.|||Identifica il medico specifico di Marta. Scrivi l’articolo determinativo italiano.
Complete the question with the Italian word for “how”.|||Completa la domanda con la parola italiana per «how».
Say that you work as a teacher. Write the word meaning “as”.|||Di’ che lavori come insegnante. Scrivi la parola che significa «as».
Compare a friend to a brother. Write the Italian word for “like”.|||Paragona un amico a un fratello. Scrivi la parola italiana per «like».
`.trim().split('\n').map(line=>line.split('|||'))));
Object.assign(messages,Object.fromEntries(`
Rules, Tables And Worked Examples|||Regole, tabelle ed esempi svolti
Questions, Matching And Flashcards|||Domande, abbinamenti e carte
Written Practice|||Esercizi scritti
Daily Verb Flashcards|||Carte quotidiane dei verbi
Type Or Choose An Answer|||Scrivi o scegli una risposta
Match, Sort And Build|||Abbina, raggruppa e costruisci
Recall, Reveal And Rate|||Ricorda, mostra e valuta
Tag Key|||Legenda dei tag
Related Lessons|||Lezioni collegate
Topic Tags|||Tag dell’argomento
Lesson tags show related course material.|||I tag delle lezioni indicano il materiale del corso collegato.
How Progress Works|||Come funzionano i progressi
Bars stay empty until you check an answer. Green shows correct answers; red shows answers to retry. Each topic shows today’s overall result, with a separate bar for each round.|||Le barre restano vuote finché non controlli una risposta. Il verde indica le risposte corrette; il rosso quelle da riprovare. Ogni argomento mostra il risultato complessivo di oggi e ogni giro ha una barra separata.
Choose A Verb, Family Or Question Type|||Scegli un verbo, una coniugazione o un tipo di domanda
Definite, Indefinite And Partitive Forms|||Forme determinative, indeterminative e partitive
Singular, Plural And Spelling Changes|||Singolare, plurale e cambiamenti ortografici
Simple And Joined Prepositions|||Preposizioni semplici e articolate
Question Words And Classroom Requests|||Parole interrogative e richieste in classe
Who Or What Receives The Action|||Chi o che cosa riceve l’azione
Hard And Soft C And G|||C e G dure e dolci
Letter Names And City Code Words|||Nomi delle lettere e città del codice
Join each stem to the ending for its subject.|||Unisci ogni radice alla desinenza adatta al soggetto.
Match all six people to complete present-tense forms.|||Abbina tutte le sei persone alle forme complete del presente.
Choose articles and joined forms using gender, number and noun beginnings.|||Scegli articoli e forme articolate in base a genere, numero e inizio del nome.
Practise number words, from zero to thousands and ages.|||Esercita i numeri in lettere, da zero alle migliaia, e le età.
Read the spelling and sort words by their hard or soft sound.|||Leggi la grafia e raggruppa le parole per suono duro o dolce.
Put everyday Italian phrases into a meaningful order.|||Metti in ordine espressioni italiane di uso quotidiano.
Use real-world clues to recognise a job and its Italian name.|||Usa gli indizi della fotografia per riconoscere una professione e il suo nome italiano.
Present forms, patterns and everyday uses from across the course.|||Forme del presente, schemi e usi quotidiani tratti dal corso.
No answers need another try today.|||Oggi non ci sono risposte da riprovare.
Retry round complete|||Giro di ripasso completato
Nothing to retry today|||Niente da riprovare oggi
There are no answers to retry in this topic today.|||Oggi non ci sono risposte da riprovare in questo argomento.
Practise the full topic|||Esercitati sull’intero argomento
Match greetings to times of day and formal or informal situations.|||Abbina i saluti ai momenti della giornata e alle situazioni formali o informali.
Match the dialogues to the pictures.|||Abbina i dialoghi alle immagini.
Choose the correct forms of essere and chiamarsi.|||Scegli le forme corrette di essere e chiamarsi.
Fill the gaps with the supplied words.|||Completa gli spazi con le parole fornite.
Match each word to its article.|||Abbina ogni parola al suo articolo.
Spell your full name|||Fai lo spelling del tuo nome completo
Say it, write it, or practise both.|||Dillo, scrivilo o esercitati in entrambi i modi.
Alphabet practice|||Esercizi sull’alfabeto
C/CH and G/GH worksheets|||Schede su C/CH e G/GH
Put each word in the correct sound column.|||Metti ogni parola nella colonna del suono corretto.
C and CH|||C e CH
G and GH|||G e GH
Reference recap of C/CH and G/GH.|||Riepilogo di riferimento su C/CH e G/GH.
Complete the sentences with the correct expressions.|||Completa le frasi con le espressioni corrette.
Match the questions to their answers.|||Abbina le domande alle risposte.
Join the syllables to make Italian country names.|||Unisci le sillabe per formare i nomi italiani dei paesi.
Put the dialogue in order.|||Metti in ordine il dialogo.
Complete the sentences with the correct words.|||Completa le frasi con le parole corrette.
Follow the number maze from 20 down to 0. Read the hidden sentence.|||Segui il labirinto dei numeri da 20 a 0. Leggi la frase nascosta.
Avere homework: exercises 1, 2 and 3|||Compiti su avere: esercizi 1, 2 e 3
Complete the verb forms, choose H or no H, then complete ages with forms and numbers.|||Completa le forme verbali, scegli con o senza H, poi completa le età con forme e numeri.
Avere forms|||Forme di avere
H or no H|||Con o senza H
Ages|||Età
A: Listen, repeat and match the pictures. B: Ask how someone is, using tu and Lei. C: Order the replies from most positive to most negative.|||A: Ascolta, ripeti e abbina le immagini. B: Chiedi come sta una persona usando tu e Lei. C: Ordina le risposte dalla più positiva alla più negativa.
Listen to each dialogue. Decide whether it uses informal tu or formal Lei.|||Ascolta ogni dialogo. Decidi se usa tu informale o Lei formale.
Singular/plural worksheet: A, B, C and D|||Scheda sul singolare e plurale: A, B, C e D
Change singular to plural, fill plural articles, change plural to singular, then correct the mistakes.|||Passa dal singolare al plurale, completa gli articoli plurali, torna al singolare e correggi gli errori.
A: Make it plural|||A: Metti al plurale
B: Choose the article|||B: Scegli l’articolo
C: Make it singular|||C: Metti al singolare
D: Correct the mistake|||D: Correggi l’errore
Grammar reference: plural formation and definite/indefinite articles.|||Riferimento grammaticale: formazione del plurale e articoli determinativi e indeterminativi.
Choose the number for each family member's age.|||Scegli il numero corrispondente all’età di ogni familiare.
A: Complete the numbers. B: Listen and check.|||A: Completa i numeri. B: Ascolta e controlla.
Tick the numbers you hear.|||Spunta i numeri che senti.
Look at the picture. Read and answer the questions.|||Osserva l’immagine. Leggi le domande e rispondi.
Listen and add a question mark or full stop. Listen again and repeat the intonation.|||Ascolta e aggiungi un punto interrogativo o un punto fermo. Riascolta e ripeti l’intonazione.
Essere homework and negative sentences|||Compiti su essere e frasi negative
Match pronouns and forms, fill the gaps, choose translations, then practise non with essere.|||Abbina pronomi e forme, completa gli spazi, scegli le traduzioni e usa non con essere.
Match forms|||Abbina le forme
Fill gaps|||Completa gli spazi
Translations|||Traduzioni
Negative sentences|||Frasi negative
Fill the gaps with the correct verb.|||Completa gli spazi con il verbo corretto.
Regular -ARE worksheet: all five activities|||Scheda sui verbi regolari in -ARE: tutte le cinque attività
Match meanings, fill gaps, choose forms, fill more gaps, then translate sentences.|||Abbina i significati, completa gli spazi, scegli le forme, completa altri spazi e traduci le frasi.
1: Meanings|||1: Significati
2: Gaps|||2: Spazi da completare
3: Choices|||3: Scelte
4: More gaps|||4: Altri spazi
5: Translations|||5: Traduzioni
Further verb grammar.|||Altre regole grammaticali sui verbi.
Use the pictures to complete the job titles.|||Usa le immagini per completare i nomi delle professioni.
Write the workplace for each job.|||Scrivi il luogo di lavoro per ogni professione.
Complete the sentences with the missing words.|||Completa le frasi con le parole mancanti.
Fare and stare worksheet: all six activities|||Scheda su fare e stare: tutte le sei attività
Match jobs and meanings, match workplaces, complete both verb tables, fill fare gaps, then match expressions.|||Abbina professioni e significati, abbina i luoghi di lavoro, completa le due tabelle verbali, completa gli spazi con fare e abbina le espressioni.
Verb tables|||Tabelle dei verbi
Fare gaps|||Completa con fare
Jobs and workplaces|||Professioni e luoghi di lavoro
Expressions|||Espressioni
Laura lists exercises 1 to 4 across pages 164 and 165 without assigning each exercise to one page.|||Laura indica gli esercizi da 1 a 4 alle pagine 164 e 165 senza associare ciascun esercizio a una pagina precisa.
`.trim().split('\n').map(line=>line.split('|||'))));
// These fragments belong only to authored flashcard process copy. Keeping them
// separate avoids translating a cue value or an English answer just because it
// contains a short word such as “For” or “and”. Italian example spans stay intact.
const recallMessages=Object.fromEntries(`
Say the present-tense form of|||Di’ la forma al presente di
Say this in Italian. Use|||Di’ questa frase in italiano. Usa
Give this instruction in Italian. Use|||Di’ questa istruzione in italiano. Usa
For|||Per
and|||e
, which two subjects use forms without|||, quali due soggetti usano forme senza
`.trim().split('\n').map(line=>line.split('|||')));
root.ItalianUICatalogue=Object.freeze({messages:Object.freeze(messages),recallMessages:Object.freeze(recallMessages),blocks:{}});
})(window);
