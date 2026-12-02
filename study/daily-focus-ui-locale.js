/* Daily Focus interface and teaching-copy localisation. Recall targets are explicitly protected. */
(function (root) {
  'use strict';
  const labels = Object.freeze({
    "Focus":"Focus",
    "Mixed drills based on your chosen topics, difficult answers and previous practice.":"Esercizi misti basati sugli argomenti scelti, sulle risposte difficili e sulla pratica precedente.",
    "Choose Your Duration":"Scegli La Durata",
    "No saved drills yet.":"Nessun esercizio salvato.",
    "This Week":"Questa Settimana",
    "Today’s reminder is paused. Start a drill to resume.":"Il promemoria di oggi è in pausa. Inizia un esercizio per riprendere.",
    "Complete one drill to record today’s practice.":"Completa un esercizio per registrare la pratica di oggi.",
    "Round Break":"Pausa Tra I Turni",
    "Answer Shown.":"Risposta Mostrata.",
    "Needs Another Try.":"Da Riprovare.",
    "Saved for further practice.":"Salvato per un altro ripasso.",
    "Your completed drill is saved.":"L’esercizio completato è salvato.",
    "Completion Target Reached.":"Obiettivo Raggiunto.",
    "Finish this drill or continue with the remaining questions.":"Concludi l’esercizio oppure continua con le domande rimanenti.",
    "Loading Course Material…":"Caricamento Del Materiale…",
    "Progress belongs to this browser and device. Anki reviews are separate.":"I progressi sono salvati in questo browser e su questo dispositivo. I ripassi Anki sono separati.",
    "Enable JavaScript to save and resume a Daily Focus drill.":"Abilita JavaScript per salvare e riprendere un esercizio Focus.",
    "The same queue, answers and position are saved. This drill can still be resumed tomorrow.":"La sequenza, le risposte e la posizione sono salvate. Puoi riprendere l’esercizio anche domani.",
    "Your flags and difficult answers get priority. The drill also mixes older recall, familiar material and rotating topics. Only active recall sets a review date. A difficult answer is eligible for review the next day; a correct or confident answer after four days. This is a simple website practice rule, separate from Anki.":"Le segnalazioni e le risposte difficili hanno la priorità. L’esercizio comprende anche ripassi meno recenti, materiale familiare e argomenti a rotazione. Solo il richiamo attivo imposta una data di ripasso: il giorno dopo per una risposta difficile, dopo quattro giorni per una risposta corretta o sicura. Questa regola del sito è separata da Anki.",
    "Choose a backup smaller than 20 MB.":"Scegli un backup inferiore a 20 MB.",
    "Choose a Daily Focus version 1 backup.":"Scegli un backup Focus versione 1.",
    "This backup could not be read.":"Impossibile leggere questo backup.",
    "The course material could not be loaded. Your saved work is still here.":"Impossibile caricare il materiale del corso. Il lavoro salvato è ancora disponibile.",
    "Export saved work":"Esporta Il Lavoro Salvato",
    "This drill changed in another tab. The latest saved question is now shown.":"L’esercizio è cambiato in un’altra scheda. Ora vedi l’ultima domanda salvata.",
    "The flashcards are still loading. Please try Daily Focus again.":"Le carte sono ancora in caricamento. Riprova ad aprire Focus.",
    "Could not load approved course content.":"Impossibile caricare il materiale del corso.",
    "The approved course content is unavailable.":"Il materiale del corso non è disponibile.",
    "Could not load the approved study-sheet catalogue.":"Impossibile caricare l’elenco delle schede.",
    "The study-sheet catalogue format has changed.":"Il formato dell’elenco delle schede è cambiato.",
    "Progress is only in memory because browser storage is unavailable. Export a backup before closing.":"I progressi sono solo in memoria perché il browser non può salvarli. Esporta un backup prima di chiudere.",
    "Saved Daily Focus progress could not be read. Your original course progress is unchanged. Export any current work before leaving.":"Impossibile leggere i progressi Focus salvati. I progressi originali del corso restano invariati. Esporta il lavoro attuale prima di uscire.",
    "This browser could not save the latest practice. Keep this tab open and export a backup to keep your work.":"Il browser non ha potuto salvare l’ultima attività. Tieni aperta questa scheda ed esporta un backup per conservare il lavoro.",
    "Choose or start a drill first.":"Prima scegli o avvia un esercizio.",
    "This drill is at its summary. Choose an unfinished step or finish.":"L’esercizio è al riepilogo. Scegli un’attività incompleta oppure concludi.",
    "This drill is complete. You can review it or start another drill.":"L’esercizio è completo. Puoi ripassarlo o iniziarne un altro.",
    "Choose a valid item or topic.":"Scegli un elemento o un argomento valido.",
    "Check the answer before recording confidence.":"Controlla la risposta prima di registrare la sicurezza.",
    "Choose a recall rating.":"Scegli una valutazione del ricordo.",
    "Use the response controls for this activity.":"Usa i controlli di risposta di questa attività.",
    "Enter an answer or choose “I don’t know”.":"Inserisci una risposta oppure scegli “Non lo so”.",
    "The answer needs to be checked first.":"Prima occorre controllare la risposta.",
    "This is an active recall step.":"Questa è un’attività di richiamo attivo.",
    "This activity uses the answer checker.":"Questa attività usa il controllo delle risposte.",
    "Reveal the answer before assessing recall.":"Mostra la risposta prima di valutare il ricordo.",
    "This step is already completed.":"Questa attività è già completa.",
    "Only unfinished steps can be swapped.":"Puoi sostituire solo le attività incomplete.",
    "Answer, skip or swap this question first.":"Prima rispondi, salta o sostituisci questa domanda.",
    "Choose a valid question.":"Scegli una domanda valida.",
    "Choose a shorter duration.":"Scegli una durata più breve.",
    "Keep a little more active recall before choosing that shorter version.":"Completa altre attività di richiamo prima di scegliere questa versione più breve.",
    "Choose the type of self-reported practice.":"Scegli il tipo di studio dichiarato.",
    "Choose a Daily Focus backup smaller than 20 MB.":"Scegli un backup Focus inferiore a 20 MB.",
    "This file is not a valid Daily Focus backup.":"Questo file non è un backup Focus valido.",
    "A completed step is missing its result.":"Manca il risultato di un’attività completa.",
    "A reading step has an invalid result.":"Un’attività di lettura ha un risultato non valido.",
    "A flashcard is missing reveal or self-assessment.":"A una carta manca la rivelazione o l’autovalutazione.",
    "A drill contains too many reading steps.":"Un esercizio contiene troppe attività di lettura.",
    "This learning item cannot be used in Daily Focus.":"Questa attività non può essere usata in Focus.",
    "This learning item contains invalid text.":"Questa attività contiene testo non valido.",
    "This learning item contains an invalid answer list.":"Questa attività contiene un elenco di risposte non valido.",
    "The practice date is invalid.":"La data dell’attività non è valida.",
    "Pending":"Da svolgere",
    "Choose 2, 5, 10, 30 or 60 minutes.":"Scegli 2, 5, 10, 30 o 60 minuti.",
    "Choose Gentle, Standard or Challenge.":"Scegli Facile, Standard o Sfida.",
    "Choose a valid study-area option.":"Scegli un’opzione valida per gli argomenti.",
    "Choose a valid study-area setting.":"Scegli un’impostazione valida per gli argomenti.",
    "Choose valid drill settings.":"Scegli impostazioni valide per l’esercizio.",
    "Choose valid study areas.":"Scegli argomenti validi.",
    "No suitable approved questions are available.":"Non sono disponibili domande adatte.",
    "There are not enough suitable questions for this drill length. Choose a shorter duration or different areas.":"Non ci sono abbastanza domande adatte a questa durata. Scegli una durata più breve o altri argomenti.",
    "This checkpoint is not available.":"Questa pausa non è disponibile.",
    "This drill needs at least one active recall question.":"L’esercizio richiede almeno una domanda di richiamo attivo.",
    "Daily Focus":"Focus quotidiano",
    "Not started":"Non iniziato","In progress":"In corso","Saved for later":"Salvato per dopo",
    "Completed":"Completato","Skipped today":"Oggi saltato","Partial":"Parziale",
    "Today’s target is complete.":"Hai raggiunto l’obiettivo di oggi.",
    "You can stop here. Another drill is optional.":"Puoi fermarti qui. Un altro esercizio è facoltativo.",
    "Today is quiet. You can still start a drill whenever you want.":"Nessun promemoria per oggi. Puoi comunque iniziare quando vuoi.",
    "How much time have you got?":"Quanto tempo hai?",
    "Approximate duration":"Durata indicativa",
    "Adjust difficulty or spoken practice":"Regola la difficoltà o la pratica orale",
    "Adjust difficulty, speaking or study areas":"Regola difficoltà, pratica orale o argomenti",
    "Difficulty":"Difficoltà","Gentle":"Facile","Standard":"Standard","Challenge":"Sfida",
    "Spoken recall":"Ripasso orale","Offer spoken recall":"Proponi il ripasso orale",
    "Gentle favours reading and choice questions. Challenge favours recall without choices. Hints stay closed until you open them. Time and difficulty are separate.":"Facile privilegia letture e domande a scelta. Sfida privilegia risposte senza opzioni. I suggerimenti restano chiusi finché non li apri. Tempo e difficoltà sono indipendenti.",
    "Spoken recall is self-assessed. You can always answer quietly.":"La pratica orale è autovalutata. Puoi sempre rispondere in silenzio.",
    "Study areas (optional)":"Argomenti da studiare (facoltativo)",
    "How should we choose topics?":"Come scegliamo gli argomenti?",
    "Smart mix (recommended)":"Mix intelligente (consigliato)",
    "Mix my areas with weak spots":"Unisci i miei argomenti ai punti deboli",
    "Only my chosen areas":"Solo gli argomenti scelti",
    "Choose the areas you want":"Scegli gli argomenti",
    "Smart mix already prioritises flagged, difficult and due items. Choosing topics does not mark them as difficult.":"Il mix intelligente dà priorità agli elementi segnalati, difficili e da ripassare. Selezionare un argomento non lo segna come difficile.",
    "Choose at least one area for the selected mode.":"Scegli almeno un argomento per questa modalità.",
    "Choose at least one study area or use Smart mix.":"Scegli almeno un argomento oppure usa il mix intelligente.",
    "With Smart mix, you can leave everything else alone.":"Con il mix intelligente non devi scegliere altro.",
    "Start my drill":"Inizia l’esercizio","Start another drill":"Inizia un altro esercizio",
    "One qualifying drill is enough for today, including the two-minute option.":"Un esercizio completato è sufficiente per oggi, anche quello di due minuti.",
    "Your drills":"I tuoi esercizi",
    "Your drills will appear here. You can repeat a drill with new questions or review the answers afterwards.":"Qui appariranno i tuoi esercizi. Potrai ripeterli con nuove domande o rivedere le risposte.",
    "Review answers":"Rivedi le risposte","New questions":"Nuove domande","Resume":"Riprendi",
    "A week of practice":"Una settimana di pratica",
    "Monday to Sunday":"Da lunedì a domenica",
    "Activity from Monday to Sunday":"Attività da lunedì a domenica",
    "Completed web drill":"Esercizio online completato",
    "Practice started":"Pratica iniziata","Self-reported study":"Studio dichiarato",
    "Studied in Anki or your workbook?":"Hai studiato su Anki o sul quaderno?",
    "Record it as self-reported activity. It does not complete a web drill or add question results.":"Registralo come attività dichiarata. Non completa un esercizio online né aggiunge risultati alle domande.",
    "I studied in Anki":"Ho studiato su Anki","I used my workbook":"Ho usato il quaderno",
    "Recorded today:":"Registrato oggi:","Skip today":"Salta oggi",
    "Practice flags, backup and device options":"Segnalazioni, backup e dispositivi",
    "Topics that need practice":"Argomenti da ripassare",
    "Optional. Your drill is prepared even if you leave these alone. Select again to clear a flag.":"Facoltativo. L’esercizio sarà pronto anche senza selezioni. Seleziona di nuovo per togliere una segnalazione.",
    "How the mix is chosen":"Come vengono scelti gli esercizi",
    "Your progress on this device":"I tuoi progressi su questo dispositivo",
    "Saved in this browser. There is no signed-in progress account or automatic Mac–phone sync.":"Salvato in questo browser. Non c’è un account di accesso né una sincronizzazione automatica tra Mac e telefono.",
    "This preview and the live site have separate storage.":"L’anteprima e il sito pubblico salvano i progressi separatamente.",
    "To move Daily Focus progress, export a backup, send the file to your other device, then import it there. Imports merge with saved Daily Focus work. Existing course progress and Anki are separate.":"Per trasferire i progressi, esporta un backup, invialo all’altro dispositivo e importalo. I backup si uniscono al lavoro salvato. Il corso e Anki conservano progressi separati.",
    "Export Daily Focus backup":"Esporta il backup di Focus quotidiano",
    "Import a Daily Focus backup":"Importa un backup di Focus quotidiano",
    "Merge them with the work already on this browser?":"Unirli al lavoro già salvato in questo browser?",
    "Merge this backup":"Unisci questo backup","Cancel":"Annulla",
    "Home-screen and offline access":"Schermata Home e accesso offline",
    "You can save the site to your home screen from your browser. This preview needs an internet connection to load course material. It does not yet provide offline study.":"Puoi aggiungere il sito alla schermata Home dal browser. L’anteprima richiede internet per caricare il materiale. Lo studio offline non è ancora disponibile.",
    "Issues saved for later":"Problemi salvati per dopo",
    "Use “Flag an issue for later” inside a drill. Your note stays here so you can keep practising.":"Usa “Segnala un problema per dopo” durante un esercizio. La nota resta qui mentre continui a studiare.",
    "Saved with its question":"Salvato con la domanda",
    "Pause":"Pausa","Meaningful steps completed":"Attività svolte",
    "You have done enough to qualify.":"Hai svolto abbastanza attività per completare l’esercizio.",
    "Finish here, or keep practising if you want.":"Puoi concludere qui oppure continuare, se vuoi.",
    "Finish drill":"Concludi l’esercizio",
    "Short exercise":"Esercizio breve","Flashcard":"Carta didattica",
    "Read and remember":"Leggi e ricorda","Spoken or quiet recall":"Ripasso orale o silenzioso",
    "No review recorded here yet":"Nessun ripasso registrato qui",
    "You flagged this item":"Hai segnalato questo elemento",
    "A recent answer needs another try":"Una risposta recente richiede un altro tentativo",
    "Marked difficult in earlier web practice":"Difficile in un precedente esercizio online",
    "Familiar practice from today":"Ripasso già svolto oggi",
    "Earlier web practice; no review date recorded":"Esercizio precedente, senza data di ripasso",
    "I’ve read this":"L’ho letto",
    "Reading recorded.":"Lettura registrata.",
    "This is exposure, separate from active recall.":"È una lettura, non una prova di richiamo.",
    "Recall the answer quietly.":"Ricorda la risposta in silenzio.",
    "Say your answer aloud, or recall it quietly.":"Rispondi ad alta voce oppure mentalmente.",
    "Then reveal it and assess your own recall.":"Poi mostra la risposta e valuta quanto ricordavi.",
    "How did that feel? Choose one to complete this step.":"Com’è andata? Scegli una valutazione per completare l’attività.",
    "Reveal answer":"Mostra la risposta","I don’t know":"Non lo so",
    "I knew it":"Lo sapevo","Not sure":"Non sono sicuro","Needs more practice":"Da ripassare",
    "Your answer:":"La tua risposta:","Your answer":"La tua risposta",
    "How confident did it feel? (optional)":"Quanto eri sicuro? (facoltativo)",
    "Choose one answer":"Scegli una risposta","Check answer":"Controlla la risposta",
    "How did recall feel?":"Quanto ricordavi?",
    "Hint":"Suggerimento","Correct.":"Corretto.","Answer":"Risposta",
    "A useful learning attempt.":"Un tentativo utile per imparare.",
    "Good to practise this one.":"È utile esercitarsi ancora su questo.",
    "This attempt counts. Saved for further practice.":"Questo tentativo conta. Elemento salvato per un altro ripasso.",
    "Next step":"Prossima attività","See my summary":"Vedi il riepilogo",
    "Needs practice":"Da ripassare","Flag this topic":"Segnala questo argomento",
    "Flag an issue for later":"Segnala un problema per dopo",
    "A quick note for later":"Una nota per dopo","What needs checking?":"Che cosa va controllato?",
    "Save issue":"Salva la nota","Skip question":"Salta la domanda","Swap question":"Cambia domanda",
    "Save for later today":"Salva per dopo","Make this shorter":"Riduci la durata",
    "Finish for now":"Concludi per ora","Round":"Turno",
    "A good place for a breather":"È un buon momento per una pausa",
    "Take about a minute if you want. Breaks are included in the approximate time budget.":"Se vuoi, fai una pausa di circa un minuto. Le pause sono incluse nella durata indicativa.",
    "Your place is saved. Active practice time is paused here. Skipped steps remain unfinished.":"La posizione è salvata. Il tempo di pratica attiva è fermo. Le attività saltate restano incomplete.",
    "Start the next round":"Inizia il turno successivo",
    "Choose a shorter version":"Scegli una versione più breve",
    "Keep all completed work. The result will use the shorter duration.":"Le attività completate restano salvate. Il risultato userà la durata più breve.",
    "Drill complete":"Esercizio completato","Your practice is saved":"La tua pratica è salvata",
    "That is enough for today. Your completed drill stays recorded.":"Hai fatto abbastanza per oggi. L’esercizio completato resta registrato.",
    "You have met the practice target. Finish the drill when you are ready.":"Hai raggiunto l’obiettivo. Concludi l’esercizio quando vuoi.",
    "Wrong answers count as practice. Skips do not.":"Le risposte sbagliate contano come pratica; le domande saltate no.",
    "Steps completed":"Attività completate","Recall attempts":"Tentativi di richiamo",
    "Self-rated confident":"Risposte sicure (autovalutate)","To revisit":"Da ripassare",
    "Skipped":"Saltate","Active practice time":"Tempo di pratica attiva",
    "No automatically checked answers in this drill.":"Nessuna risposta corretta automaticamente in questo esercizio.",
    "Flashcards and spoken recall use your own assessment.":"Le carte e il ripasso orale sono autovalutati.",
    "recorded separately.":"registrate separatamente.",
    "Done for today":"Finito per oggi","Resume this drill":"Riprendi l’esercizio",
    "Review questions and answers":"Rivedi domande e risposte",
    "Another drill with new questions":"Un altro esercizio con nuove domande",
    "Try an unfinished question":"Riprova una domanda incompleta",
    "Replace an unfinished question":"Sostituisci una domanda incompleta",
    "Back to Today":"Torna a Oggi","Review your practice":"Rivedi la pratica",
    "Close review":"Chiudi il ripasso",
    "Read-only review. Looking at these answers does not add recall attempts or daily completion.":"Questo è un ripasso di consultazione. Guardare le risposte non aggiunge tentativi né completa l’obiettivo quotidiano.",
    "Previous":"Precedente","Next":"Successivo",
    "You chose":"Hai scelto","You flagged":"Hai segnalato",
    "articles":"articoli","sounds and spelling":"suoni e ortografia",
    "in, on and from":"in, su e da","verb forms":"forme verbali",
    "questions and classroom phrases":"domande e frasi per la lezione",
    "subjects and objects":"soggetti e complementi",
    "everyday conversation":"conversazione quotidiana","numbers":"numeri",
    "Articles":"Articoli","Sounds and spelling":"Suoni e ortografia","In, on and from":"In, su e da",
    "Verb forms":"Forme verbali","Questions and classroom phrases":"Domande e frasi per la lezione",
    "Subjects and objects":"Soggetti e complementi","Everyday conversation":"Conversazione quotidiana","Numbers":"Numeri",
    "Question replaced. The number of assigned steps is unchanged.":"Domanda sostituita. Il numero totale di attività non cambia.",
    "Question skipped. It remains unfinished.":"Domanda saltata. Resta incompleta.",
    "Saved at this exact place. You can resume today or later.":"Salvato in questa posizione. Puoi riprendere oggi o un altro giorno.",
    "Paused. Active practice time has stopped.":"In pausa. Il tempo di pratica attiva è fermo.",
    "Practice flag cleared.":"Segnalazione di ripasso rimossa.",
    "Marked for more practice.":"Segnato per un altro ripasso.",
    "Today’s reminder is quiet. Your saved work is still available.":"Promemoria di oggi disattivato. Il lavoro salvato resta disponibile.",
    "Recorded as self-reported activity.":"Registrato come attività dichiarata.",
    "Backup prepared for download.":"Backup pronto da scaricare.",
    "Issue saved for later. Carry on when you are ready.":"Problema salvato per dopo. Continua quando vuoi.",
    "This drill changed in another tab. Your latest saved question is now shown. Please answer this step.":"L’esercizio è cambiato in un’altra scheda. Ora vedi la domanda salvata più recente. Rispondi a questa attività."
  });
  const originals = new WeakMap();
  const originalAttributes = new WeakMap();
  const skip = '[data-focus-ui],[data-focus-copy],[data-focus-target],[data-focus-date],[data-focus-weekday],[data-ui-no-translate],.editorial-label,.learning-it,.learning-gloss,.pronunciation,.phonetic,.df-model,.df-issue textarea,[data-focus-source]';
  const heading = 'button,summary,h1,h2,h3,h4,h5,legend,option,label,.df-lede,.df-kicker,.df-session strong,.df-stimulus strong,.df-setting-heading,.df-status,.df-stat span,.df-step-meta,.learning-session-progress-label';
  function translate(value) {
    const raw=String(value||'').trim();
    if (Object.prototype.hasOwnProperty.call(labels,raw)) return labels[raw];
    let m;
    if((m=raw.match(/^Semester (\d+)$/)))return 'Semestre '+m[1];
    if((m=raw.match(/^Lesson ([\d, –-]+)$/)))return 'Lezione '+m[1];
    if((m=raw.match(/^(\d+) of (\d+)$/)))return m[1]+' su '+m[2];
    if((m=raw.match(/^(\d+)-minute drill(?: · shortened from (\d+) minutes)?$/))) return 'Esercizio di '+m[1]+' minuti'+(m[2]?' · ridotto da '+m[2]+' minuti':'');
    if((m=raw.match(/^(\d+)-minute version, shortened from (\d+) minutes$/)))return 'Versione di '+m[1]+' minuti, ridotta da '+m[2]+' minuti';
    if((m=raw.match(/^(\d+) minutes$/)))return m[1]+' minuti';
    if((m=raw.match(/^(\d+) short steps\. (Rounds of eight, with suggested one-minute breaks\. )?Approximate time, including breaks\.(?: No countdown to beat\.)?$/))) return m[1]+' brevi attività. '+(m[2]?'Turni da otto, con pause consigliate di un minuto. ':'')+'Tempo indicativo, pause incluse.';
    if((m=raw.match(/^(\d+) completed steps, including active recall, qualify this drill\.$/)))return 'Bastano '+m[1]+' attività completate, con almeno un tentativo di richiamo.';
    if((m=raw.match(/^Step (\d+) of (\d+)(?: · Round (\d+) of (\d+))?$/)))return 'Attività '+m[1]+' di '+m[2]+(m[3]?' · Turno '+m[3]+' di '+m[4]:'');
    if((m=raw.match(/^Round (\d+) of (\d+) checkpoint$/)))return 'Pausa al termine del turno '+m[1]+' di '+m[2];
    if((m=raw.match(/^Complete (\d+) more steps? to qualify(, including at least one active recall attempt)?\. Wrong answers count as practice\. Skips do not\.$/)))return 'Completa ancora '+m[1]+' attività'+(m[2]?', incluso almeno un tentativo di richiamo':'')+'. Le risposte sbagliate contano come pratica; le attività saltate no.';
    if((m=raw.match(/^(\d+) of (\d+) checked answers were correct\.$/)))return 'Risposte corrette: '+m[1]+' su '+m[2]+'.';
    if((m=raw.match(/^(\d+) reading steps?$/)))return m[1]+' letture';
    if((m=raw.match(/^Last practised here (\d+) days? ago$/)))return 'Ultimo ripasso qui '+m[1]+(m[1]==='1'?' giorno fa':' giorni fa');
    if((m=raw.match(/^You flagged (.+)$/)))return 'Hai segnalato '+(labels[m[1]]||m[1]);
    if((m=raw.match(/^You chose (.+)$/)))return 'Hai scelto '+(labels[m[1]]||m[1]);
    if((m=raw.match(/^(\d+) \/ (\d+) steps · (Completed|Saved for later|In progress)$/)))return m[1]+' / '+m[2]+' attività · '+(labels[m[3]]||m[3]);
    if((m=raw.match(/^(\d{1,2} [A-Za-zÀ-ÿ.]+) · (\d+\/\d+) steps · (Completed|Saved for later|In progress)$/)))return m[1]+' · '+m[2]+' attività · '+(labels[m[3]]||m[3]);
    if((m=raw.match(/^(\d+) saved drills?$/)))return m[1]+' esercizi salvati';
    if((m=raw.match(/^Showing the latest (\d+) drills\. Older work is retained in your backup\.$/)))return 'Mostriamo gli ultimi '+m[1]+' esercizi. I precedenti restano nel backup.';
    if((m=raw.match(/^Recorded today: (.*)\.$/)))return 'Registrato oggi: '+m[1].replace('workbook','quaderno').replace('other study','altro studio')+'.';
    if((m=raw.match(/^Not enough approved questions in those areas for (\d+) minutes\. Choose a shorter drill or Smart mix\.$/)))return 'Non ci sono abbastanza domande approvate per '+m[1]+' minuti. Scegli una durata più breve o il mix intelligente.';
    if((m=raw.match(/^Flag (.+)$/)))return 'Segnala '+(labels[m[1]]||m[1]);
    if((m=raw.match(/^Your confidence: (.*)$/)))return 'La tua sicurezza: '+(labels[m[1]]||m[1]);
    if((m=raw.match(/^Shortened to (\d+) minutes\. Your completed work is retained\.$/)))return 'Ridotto a '+m[1]+' minuti. Le attività completate restano salvate.';
    if((m=raw.match(/^Backup merged\. (\d+) drills? (?:is|are) saved here\.$/)))return 'Backup unito. Qui sono salvati '+m[1]+' esercizi.';
    if((m=raw.match(/^(\d+) sec$/)))return m[1]+' sec';
    if((m=raw.match(/^(\d+) min (\d+) sec$/)))return m[1]+' min '+m[2]+' sec';
    if((m=raw.match(/^Daily Focus · (.+)$/)))return 'Focus · '+translate(m[1]);
    if((m=raw.match(/^Saved drill · (\d+) minutes$/)))return 'Esercizio salvato · '+m[1]+' minuti';
    if((m=raw.match(/^✓ (\d+)-minute drill$/)))return '✓ Esercizio di '+m[1]+' minuti';
    if((m=raw.match(/^· (\d+\/\d+) steps · (Completed|Saved for later|In progress)$/)))return '· '+m[1]+' attività · '+translate(m[2]);
    if((m=raw.match(/^· Saved with its question$/)))return '· Salvato con la domanda';
    if((m=raw.match(/^in this backup\. Merge them with the work already on this browser\?$/)))return 'in questo backup. Unirli al lavoro già salvato in questo browser?';
    if((m=raw.match(/^(\d+) reading steps? recorded separately\.$/)))return m[1]+' letture registrate separatamente.';
    if((m=raw.match(/^This backup (?:contains|has) (.+)\.$/))){
      const fields={
        'data that is too deeply nested':'dati con troppi livelli di annidamento',
        'an invalid number':'un numero non valido','an oversized text field':'un campo di testo troppo lungo',
        'an oversized list':'un elenco troppo lungo','an unsupported value':'un valore non supportato',
        'an unsafe field':'un campo non sicuro','an invalid study-area mode':'una modalità degli argomenti non valida',
        'invalid study areas':'argomenti non validi','an invalid session':'una sessione non valida',
        'invalid session settings':'impostazioni della sessione non valide','an invalid topic mode':'una modalità degli argomenti non valida',
        'invalid selected topics':'argomenti selezionati non validi','an invalid session status':'uno stato della sessione non valido',
        'an invalid session time':'un orario della sessione non valido','an invalid session position':'una posizione della sessione non valida',
        'an invalid learning step':'un’attività non valida','an invalid answer':'una risposta non valida',
        'an invalid completion date':'una data di completamento non valida','an invalid completion claim':'un completamento non valido',
        'an invalid practice record':'una registrazione dell’attività non valida','an invalid practice flag':'una segnalazione di ripasso non valida',
        'an invalid issue note':'una nota non valida','an invalid self-reported check-in':'una registrazione dello studio dichiarato non valida'
      };
      if(fields[m[1]])return 'Questo backup contiene '+fields[m[1]]+'.';
    }
    const shared=root.ItalianPracticeContentLocale?.translate(raw,'it');
    if(shared && shared!==raw)return shared;
    const catalogue=root.ItalianUICatalogue;
    if(catalogue?.messages?.[raw] || catalogue?.blocks?.[raw])return catalogue.messages[raw] || catalogue.blocks[raw];
    const pieces=raw.match(/.*?[.!?](?:[”’\"](?=\s|$))?(?=\s|$)|.+$/g) || [raw];
    if(pieces.length>1){
      const results=pieces.map(part=>translate(part));
      if(results.some((part,index)=>part!==pieces[index].trim()))return results.join(' ');
    }
    return raw;
  }
  function apply(scope, locale) {
    if (!scope) return;
    const italian=locale==='it';
    const main=scope.matches?.('.daily-focus') ? scope : scope.querySelector('.daily-focus');
    if(main)main.lang=italian?'it':'en-GB';
    for(const el of scope.querySelectorAll('[data-focus-ui]')){
      el.textContent=italian?translate(el.dataset.focusUi):el.dataset.focusUi;
    }
    for(const el of scope.querySelectorAll('[data-focus-day]')){
      const date=new Intl.DateTimeFormat(italian?'it-IT':'en-GB',{timeZone:'Europe/London',day:'numeric',month:'short'}).format(new Date(el.dataset.focusDay+'T12:00:00Z'));
      el.setAttribute('aria-label',date+': '+(italian?translate(el.dataset.focusState):el.dataset.focusState));
    }
    for(const el of scope.querySelectorAll('[data-focus-copy]')){
      const source=el.getAttribute('data-focus-copy');
      const copy=italian?translate(source):source;
      const html=root.ItalianDailyFocusLanguage.formatExplanation(copy);
      if(el.innerHTML!==html)el.innerHTML=html;
      el.lang=italian?'it':'en-GB';
    }
    for(const el of scope.querySelectorAll('[data-focus-date]')){
      el.textContent=new Intl.DateTimeFormat(italian?'it-IT':'en-GB',{timeZone:'Europe/London',day:'numeric',month:'short'}).format(new Date(el.dataset.focusDate));
    }
    for(const el of scope.querySelectorAll('[data-focus-weekday]')){
      el.textContent=new Intl.DateTimeFormat(italian?'it-IT':'en-GB',{timeZone:'Europe/London',weekday:'short'}).format(new Date(el.dataset.focusWeekday+'T12:00:00Z')).replace(/\.$/,'');
    }
    const walker=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT);
    const nodes=[];let node;
    while((node=walker.nextNode()))nodes.push(node);
    for(const textNode of nodes){
      const el=textNode.parentElement;
      if(!el || el.closest(skip) || el.closest('script,style,textarea,input,option[data-focus-source]'))continue;
      const prior=originals.get(textNode);
      const old=prior && textNode.data===prior.output ? prior.source : textNode.data;
      let converted=italian?translate(old):old.trim();
      if(el.closest(heading) && !el.closest('[data-ui-preserve-case]')){
        converted=root.ItalianUI?.title ? root.ItalianUI.title(converted,locale) : converted.replace(/(^|\s)(\p{L})/gu,(all,space,letter)=>space+letter.toLocaleUpperCase(locale));
      }
      const output=old.replace(/\S[\s\S]*\S|\S/,converted);
      originals.set(textNode,{source:old,output});
      if(textNode.data!==output)textNode.data=output;
    }
    for(const el of scope.querySelectorAll('[aria-label],[aria-valuetext],[placeholder],[title]')){
      if(el.closest('[data-ui-no-translate],[data-focus-target],[data-focus-source],.editorial-label,.learning-it,.learning-gloss,.pronunciation,.phonetic,.df-model')||el.hasAttribute('data-focus-day'))continue;
      const previous=originalAttributes.get(el)||{};
      const updated={...previous};
      for(const attr of ['aria-label','aria-valuetext','placeholder','title']){
        if(!el.hasAttribute(attr))continue;
        if(!Object.prototype.hasOwnProperty.call(previous,attr))updated[attr]=el.getAttribute(attr);
        const original=updated[attr];
        el.setAttribute(attr,italian?translate(original):original);
      }
      originalAttributes.set(el,updated);
    }
  }
  const api=Object.freeze({translate,apply,labels});
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(root)root.ItalianDailyFocusLocale=api;
})(typeof window!=='undefined'?window:globalThis);
