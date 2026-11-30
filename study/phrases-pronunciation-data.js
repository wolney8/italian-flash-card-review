/* Broad, careful Italian pronunciation for the authored reference models.
 * Word stress/vowels checked against the linked dictionaries; assembled
 * sentences are derived guides, not transcriptions of teacher recordings.
 * Contextual assimilation, optional linking and syntactic doubling are omitted.
 */
export const phrasePronunciationSources = Object.freeze([
  {title:'Luciano Canepari: DìPIn, pronunciation dictionary (2026)', url:'https://www.canipa.net/lib/exe/fetch.php?media=docs:dipin_2026-03-15.pdf'},
  {title:'Treccani: come, including connected-speech variation', url:'https://www.treccani.it/vocabolario/come/'},
  {title:'Treccani: ripètere', url:'https://www.treccani.it/vocabolario/ripetere/'},
  {title:'Treccani: significare and its stressed forms', url:'https://www.treccani.it/vocabolario/significare/'},
  {title:'Treccani: venire and its stressed forms', url:'https://www.treccani.it/vocabolario/venire/'},
  {title:'Treccani: costare and its stressed forms', url:'https://www.treccani.it/vocabolario/costare/'}
]);

const source = 'DìPIn 2026 and Treccani; assembled careful-speech model';
const record = (guide,ipa,note) => Object.freeze({guide,ipa,status:'derived',source,...(note ? {note} : {})});

export const phrasePronunciations = Object.freeze({
  'Come stai?':record('KOH-meh STYE','ˈkome stai'),
  'Come sta?':record('KOH-meh stah','ˈkome sta'),
  'Sto bene.':record('stoh BEH-neh','sto ˈbɛne'),
  'Come ti chiami?':record('KOH-meh tee KYAH-mee','ˈkome ti ˈkjami'),
  'Mi chiamo Marco.':record('mee KYAH-moh MAR-koh','mi ˈkjamo ˈmarko'),
  'Com’è il caffè?':record('koh-MEH eel kaf-FEH','koˈmɛ il kafˈfɛ'),
  'È buono.':record('eh BWOH-noh','ɛ ˈbwɔno'),
  'Lavoro come insegnante.':record('lah-VOH-roh KOH-meh een-seh-NNYAHN-teh','laˈvoro ˈkome inseɲˈɲante'),
  'Sei come un fratello per me.':record('SEH-ee KOH-meh oon frah-TEHL-loh pehr meh','sɛi ˈkome un fraˈtɛllo per me'),
  'Come, scusa? Puoi ripetere, per favore?':record('KOH-meh SKOO-zah? PWOH-ee ree-PEH-teh-reh pehr fah-VOH-reh','ˈkome ˈskuza | pwɔi riˈpɛtere per faˈvore'),
  'Chi?':record('kee','ki'),
  'Chi è?':record('kee eh','ki ɛ'),
  'È Laura.':record('eh LAH-oo-rah','ɛ ˈlaura'),
  'Che cosa? / Cosa? / Che?':record('keh KOH-zah / KOH-zah / keh','ke ˈkɔza | ˈkɔza | ke'),
  'Che cosa mangi?':record('keh KOH-zah MAHN-jee','ke ˈkɔza ˈmandʒi'),
  'Mangio un panino.':record('MAHN-joh oon pah-NEE-noh','ˈmandʒo un paˈnino'),
  'Dove?':record('DOH-veh','ˈdove'),
  'Dove abiti?':record('DOH-veh AH-bee-tee','ˈdove ˈabiti'),
  'Abito a Napoli.':record('AH-bee-toh ah NAH-poh-lee','ˈabito a ˈnapoli'),
  'Di dove? / Da dove?':record('dee DOH-veh / dah DOH-veh','di ˈdove | da ˈdove'),
  'Di dove sei?':record('dee DOH-veh SEH-ee','di ˈdove sɛi'),
  'Sono di Napoli.':record('SOH-noh dee NAH-poh-lee','ˈsono di ˈnapoli'),
  'Da dove vieni?':record('dah DOH-veh VYEH-nee','da ˈdove ˈvjɛni'),
  'Vengo da Napoli.':record('VEHN-goh dah NAH-poh-lee','ˈvɛnɡo da ˈnapoli'),
  'Quando?':record('KWAHN-doh','ˈkwando'),
  'Quando parti?':record('KWAHN-doh PAR-tee','ˈkwando ˈparti'),
  'Parto domani.':record('PAR-toh doh-MAH-nee','ˈparto doˈmani'),
  'Perché?':record('pehr-KEH','perˈke'),
  'Perché studi italiano?':record('pehr-KEH STOO-dee ee-tah-LYAH-noh','perˈke ˈstudi itaˈljano'),
  'Perché mi piace.':record('pehr-KEH mee PYAH-cheh','perˈke mi ˈpjatʃe'),
  'Come?':record('KOH-meh','ˈkome'),
  'Quale? / Quali?':record('KWAH-leh / KWAH-lee','ˈkwale | ˈkwali'),
  'Quale caffè preferisci?':record('KWAH-leh kaf-FEH preh-feh-REESH-shee','ˈkwale kafˈfɛ prefeˈriʃʃi'),
  'Preferisco un espresso.':record('preh-feh-REES-koh oon ehs-PREHS-soh','prefeˈrisko un esˈprɛsso'),
  'Quanto? / Quanta? / Quanti? / Quante?':record('KWAHN-toh / KWAHN-tah / KWAHN-tee / KWAHN-teh','ˈkwanto | ˈkwanta | ˈkwanti | ˈkwante'),
  'Quanto costa il caffè?':record('KWAHN-toh KOH-stah eel kaf-FEH','ˈkwanto ˈkɔsta il kafˈfɛ'),
  'Costa due euro.':record('KOH-stah DOO-eh EH-oo-roh','ˈkɔsta ˈdue ˈɛuro'),
  'Qual è il tuo nome?':record('kwal eh eel TOO-oh NOH-meh','kwal ɛ il ˈtuo ˈnome'),
  'quale libro / quali libri':record('KWAH-leh LEE-broh / KWAH-lee LEE-bree','ˈkwale ˈlibro | ˈkwali ˈlibri'),
  'Quanto pane c’è?':record('KWAHN-toh PAH-neh cheh','ˈkwanto ˈpane tʃɛ'),
  'C’è un chilo di pane.':record('cheh oon KEE-loh dee PAH-neh','tʃɛ un ˈkilo di ˈpane'),
  'Quanta acqua c’è?':record('KWAHN-tah AHK-kwah cheh','ˈkwanta ˈakkwa tʃɛ'),
  'C’è un litro d’acqua.':record('cheh oon LEE-troh DAHK-kwah','tʃɛ un ˈlitro ˈdakkwa'),
  'Quanti libri ci sono?':record('KWAHN-tee LEE-bree chee SOH-noh','ˈkwanti ˈlibri tʃi ˈsono'),
  'Ci sono tre libri.':record('chee SOH-noh treh LEE-bree','tʃi ˈsono tre ˈlibri'),
  'Quante case ci sono?':record('KWAHN-teh KAH-zeh chee SOH-noh','ˈkwante ˈkaze tʃi ˈsono'),
  'Ci sono due case.':record('chee SOH-noh DOO-eh KAH-zeh','tʃi ˈsono ˈdue ˈkaze'),
  'Quanti anni hai?':record('KWAN-tee AN-nee EYE','ˈkwanti ˈanni ai'),
  'Ho venticinque anni.':record('oh ven-tee-CHEEN-kweh AN-nee','ɔ ventiˈtʃinkwe ˈanni'),
  'Scusa.':record('SKOO-zah','ˈskuza'),
  'Scusi.':record('SKOO-zee','ˈskuzi'),
  'Puoi ripetere, per favore?':record('PWOH-ee ree-PEH-teh-reh pehr fah-VOH-reh','pwɔi riˈpɛtere per faˈvore'),
  'Può ripetere, per favore?':record('PWOH ree-PEH-teh-reh pehr fah-VOH-reh','pwɔ riˈpɛtere per faˈvore'),
  'Puoi parlare più lentamente, per favore?':record('PWOH-ee par-LAH-reh pyoo lehn-tah-MEHN-teh pehr fah-VOH-reh','pwɔi parˈlare pju lentaˈmente per faˈvore'),
  'Può parlare più lentamente, per favore?':record('PWOH par-LAH-reh pyoo lehn-tah-MEHN-teh pehr fah-VOH-reh','pwɔ parˈlare pju lentaˈmente per faˈvore'),
  'Non ho capito.':record('non oh kah-PEE-toh','non ɔ kaˈpito'),
  'Non capisco.':record('non kah-PEES-koh','non kaˈpisko')
});

const words = Object.freeze({
  bed:{english:'bed', guide:'LEHT-toh', ipa:'ˈlɛtto', spellingGuide:'EHL-leh · eh · tee · tee · oh', spellingIPA:'ˈɛlle | e | ti | ti | o'},
  house:{english:'house', guide:'KAH-zah', ipa:'ˈkaza', spellingGuide:'chee · ah · EHS-seh · ah', spellingIPA:'tʃi | a | ˈɛsse | a'},
  coffee:{english:'coffee', guide:'kaf-FEH', ipa:'kafˈfɛ', spellingGuide:'chee · ah · EHF-feh · EHF-feh · eh kon at-CHEHN-toh GRAH-veh', spellingIPA:'tʃi | a | ˈɛffe | ˈɛffe | e kon atˈtʃɛnto ˈɡrave'}
});

/** Only the three authored examples are assembled; no guessed text-to-IPA. */
export function requestPronunciation(mode,word) {
  const w=words[word];
  if(!w || !['say','meaning','spell'].includes(mode)) return null;
  const englishNote='… is the quoted English word, said normally.';
  if(mode==='say') return Object.freeze({
    question:record('KOH-meh see DEE-cheh “'+w.english+'” een ee-tah-LYAH-noh','ˈkome si ˈditʃe … in itaˈljano',englishNote),
    answer:record('see DEE-cheh “'+w.guide+'”','si ˈditʃe '+w.ipa)
  });
  if(mode==='meaning') return Object.freeze({
    question:record('keh KOH-zah see-NNYEE-fee-kah “'+w.guide+'”','ke ˈkɔza siɲˈɲifika '+w.ipa),
    answer:record('“'+w.guide+'” see-NNYEE-fee-kah “'+w.english+'”',w.ipa+' siɲˈɲifika …',englishNote)
  });
  return Object.freeze({
    question:record('KOH-meh see SKREE-veh “'+w.guide+'” een ee-tah-LYAH-noh','ˈkome si ˈskrive '+w.ipa+' in itaˈljano'),
    answer:record('see SKREE-veh '+w.spellingGuide,'si ˈskrive '+w.spellingIPA)
  });
}
