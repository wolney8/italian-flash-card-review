/* Laura's spelling code words are preserved. Letter-name expansions,
 * pronunciation and the name builder are added study support. */
import {escapeHTML as esc, grammarLegend, italian, grammarLabel} from './grammar-reference-format.js?v=20261129stable1';
import {pronunciationGuide, referencePronunciationKey} from './reference-pronunciation.js?v=20261129phonetics1';

const pronunciationSource = 'Canepari, DìPIn (2026), alphabet and telephone alphabet p. 173; relevant headwords; Treccani letter names.';
const records = rows => Object.freeze(rows.map(([letter,name,word,nameIpa,nameGuide,wordIpa,wordGuide]) => Object.freeze({
  letter, name, word, nameIpa, nameGuide, wordIpa, wordGuide,
  phrase:name[0].toUpperCase() + name.slice(1) + ' di ' + word,
  ipa:nameIpa + ' di ' + wordIpa,
  guide:nameGuide + ' dee ' + wordGuide,
  status:'derived', source:pronunciationSource
})));

export const spellingAlphabet = records([
  ['A','a','Ancona','a','AH','anˈkona','an-KOH-nah'],
  ['B','bi','Bologna','bi','BEE','boˈloɲɲa','boh-LOHN-nyah'],
  ['C','ci','Como','tʃi','CHEE','ˈkɔmo','KOH-moh'],
  ['D','di','Domodossola','di','DEE','domoˈdɔssola','doh-moh-DOSS-soh-lah'],
  ['E','e','Empoli','e','EH','ˈempoli','EHM-poh-lee'],
  ['F','effe','Firenze','ˈɛffe','EHF-feh','fiˈrɛntse','fee-REHN-tseh'],
  ['G','gi','Genova','dʒi','JEE','ˈdʒɛnova','JEH-noh-vah'],
  ['H','acca','Hotel','ˈakka','AHK-kah','oˈtɛl','oh-TEHL'],
  ['I','i','Imola','i','EE','ˈimola','EE-moh-lah'],
  ['L','elle','Livorno','ˈɛlle','EHL-leh','liˈvorno','lee-VOHR-noh'],
  ['M','emme','Milano','ˈɛmme','EHM-meh','miˈlano','mee-LAH-noh'],
  ['N','enne','Napoli','ˈɛnne','EHN-neh','ˈnapoli','NAH-poh-lee'],
  ['O','o','Orvieto','o','OH','orˈvjɛto','ohr-VYEH-toh'],
  ['P','pi','Palermo','pi','PEE','paˈlɛrmo','pah-LEHR-moh'],
  ['Q','cu','Quarto','ku','KOO','ˈkwarto','KWAHR-toh'],
  ['R','erre','Roma','ˈɛrre','EHR-reh','ˈroma','ROH-mah'],
  ['S','esse','Siena','ˈɛsse','EHS-seh','ˈsjɛna','SYEH-nah'],
  ['T','ti','Torino','ti','TEE','toˈrino','toh-REE-noh'],
  ['U','u','Urbino','u','OO','urˈbino','oor-BEE-noh'],
  ['V','vu','Venezia','vu','VOO','veˈnɛttsja','veh-NEHT-tsyah'],
  ['Z','zeta','Zebra','ˈdzɛta','DZEH-tah','ˈdzɛbra','DZEH-brah']
]);

export const extraSpellingLetters = records([
  ['J','i lunga','Jolly','i ˈlunɡa','ee LOON-gah','ˈdʒɔlli','JOL-lee'],
  ['K','cappa','Kilo','ˈkappa','KAHP-pah','ˈkilo','KEE-loh'],
  ['W','doppia vu','Wafer','ˈdɔppja vu','DOP-pyah VOO','ˈvafer','VAH-fehr'],
  ['X','ics','Xilofono','iks','EEKS','ksiˈlɔfono','ksee-LOH-foh-noh'],
  ['Y','ipsilon','Yogurt','ˈipsilon','EEP-see-lon','ˈjɔɡurt','YOH-goort']
]);

const alphabetMap = new Map([...spellingAlphabet, ...extraSpellingLetters].map(row => [row.letter,row]));
const accents = Object.freeze({
  À:{base:'A',name:'grave'}, È:{base:'E',name:'grave'}, É:{base:'E',name:'acuto'},
  Ì:{base:'I',name:'grave'}, Ò:{base:'O',name:'grave'}, Ù:{base:'U',name:'grave'}
});
const marks = Object.freeze({
  ' ':{name:'spazio',guide:'SPAHT-tsyoh',ipa:'ˈspattsjo',meaning:'Space'},
  "'":{name:'apostrofo',guide:'ah-POHS-troh-foh',ipa:'aˈpɔstrofo',meaning:'Apostrophe'},
  '’':{name:'apostrofo',guide:'ah-POHS-troh-foh',ipa:'aˈpɔstrofo',meaning:'Apostrophe'},
  '-':{name:'trattino',guide:'traht-TEE-noh',ipa:'tratˈtino',meaning:'Hyphen'}
});

/** Preserve every supported character, including accents and doubled letters.
 * Unsupported characters make the whole result invalid; nothing is dropped. */
export function getNameSpelling(value = '') {
  const original = Array.from(String(value).normalize('NFC'));
  const supportedLetter = /^[A-Za-zÀÈÉÌÒÙàèéìòù]$/u;
  const name = original.map(char => supportedLetter.test(char) ? char.toUpperCase() : char).join('');
  const chars = Array.from(name);
  const unsupported = [...new Set(original.filter(char => !supportedLetter.test(char) && !marks[char]))];
  const error = !name.trim() ? 'Enter a name to spell.' : chars.length > 30 ?
    'Use up to 30 characters.' : unsupported.length ? 'These characters need a separate spelling explanation: ' + unsupported.join(' ') + '.' :
    !original.some(char => supportedLetter.test(char)) ? 'Enter a name containing at least one letter.' : '';
  if (error) return Object.freeze({name,valid:false,tokens:Object.freeze([]),unsupported:Object.freeze(unsupported),error});
  const tokens = chars.map(char => {
    if (marks[char]) return Object.freeze({kind:'mark',character:char,label:marks[char].meaning,
      name:marks[char].name,phrase:marks[char].name, nameGuide:marks[char].guide,nameIpa:marks[char].ipa,
      guide:marks[char].guide,ipa:marks[char].ipa,status:'derived',source:pronunciationSource});
    const accent=accents[char], row=alphabetMap.get(accent?.base || char);
    if (!accent) return Object.freeze({...row,kind:'letter',character:char,label:char});
    const tail=' con accento ' + accent.name;
    const ipaTail=' kon atˈtʃɛnto ' + (accent.name==='grave'?'ˈɡrave':'aˈkuto');
    const guideTail=' kon at-CHEHN-toh ' + (accent.name==='grave'?'GRAH-veh':'ah-KOO-toh');
    return Object.freeze({...row,kind:'accent',character:char,label:char,
      name:row.name+tail, phrase:row.phrase+'. Con accento '+accent.name,
      nameIpa:row.nameIpa+ipaTail,nameGuide:row.nameGuide+guideTail,
      ipa:row.ipa+ipaTail,guide:row.guide+guideTail});
  });
  return Object.freeze({name,valid:true,tokens:Object.freeze(tokens),unsupported:Object.freeze([]),error:''});
}

const pron = (guide,ipa) => pronunciationGuide({guide,ipa,status:'derived',source:pronunciationSource});
const gloss = text => '<span class="spelling-gloss" lang="en-GB">'+esc(text)+'</span>';
const codePhrase = row => '<span lang="it" translate="no" data-ui-preserve-case><span class="spelling-letter-name">'+esc(row.name[0].toUpperCase()+row.name.slice(1))+
  '</span> di <span class="spelling-code-word">'+esc(row.word)+'</span></span>';

function alphabetTable(rows, extra=false) {
  return '<div class="grammar-table-scroll spelling-table-scroll" role="region" aria-label="'+(extra?'Five extra letters':'Italian alphabet and Laura’s spelling words')+'" tabindex="0">'+
    '<table class="grammar-table spelling-table"><caption>'+(extra?'Five extra letters used in names and borrowed words':'Laura’s spelling words, with the Italian letter names')+'</caption>'+
    '<thead><tr><th scope="col">Letter</th><th scope="col">Say the letter</th><th scope="col">Make it clear</th></tr></thead><tbody>'+rows.map(row=>
      '<tr><th scope="row"><span class="spelling-letter" lang="it" translate="no" data-ui-preserve-case>'+row.letter+'</span></th><td>'+italian(row.name)+pron(row.nameGuide,row.nameIpa)+
      '</td><td><p class="spelling-code">'+codePhrase(row)+'</p>'+pron(row.guide,row.ipa)+'</td></tr>').join('')+'</tbody></table></div><p class="spelling-scroll-hint">Swipe or scroll across to see the full spelling phrase.</p>';
}

function tokenCard(token,style,index) {
  const spoken = style==='codes'?token.phrase:token.name;
  return '<li class="spelling-token" data-spelling-character="'+esc(token.character)+'" style="--spelling-column:'+(index%2+1)+';--spelling-row:'+(Math.floor(index/2)+1)+';--spelling-index:'+(index+1)+'">'+
    '<span class="spelling-token-letter" data-ui-preserve-case '+(token.kind==='mark'?'':'lang="it" translate="no" ' )+'aria-label="'+esc(token.label)+'">'+(token.kind==='mark'?esc(token.label):esc(token.character))+'</span>'+
    '<span class="spelling-token-text" lang="it" translate="no" data-ui-preserve-case>'+(style==='codes' && token.kind==='letter'?codePhrase(token):esc(spoken))+'</span>'+
    pron(style==='codes'?token.guide:token.nameGuide,style==='codes'?token.ipa:token.nameIpa)+'</li>';
}

function spellingResult(model,style) {
  if(!model.valid) return '<div class="spelling-empty"><p>'+esc(model.error)+'</p><p>Try Marco, Anna or Will, or enter your own name.</p></div>';
  return '<ol class="spelling-token-list" role="list">'+model.tokens.map((token,index)=>tokenCard(token,style,index)).join('')+'</ol>';
}

function nameBuilder() {
  const model=getNameSpelling('Marco');
  return '<section class="grammar-section" aria-labelledby="spelling-builder-title"><h3 id="spelling-builder-title">Spell a name</h3>'+
    '<p>Say each letter, then add its code word if the listener needs help. Keep every repeated letter.</p>'+
    '<div class="spelling-builder" data-name-spelling><form data-spelling-form><label for="spelling-name-input">Name to spell</label>'+
    '<div class="spelling-input-row"><input id="spelling-name-input" name="spelling-name" type="text" value="Marco" maxlength="30" autocomplete="off" spellcheck="false" aria-describedby="spelling-name-help spelling-name-status" />'+
    '<button type="submit">Show spelling</button></div><p class="spelling-input-help" id="spelling-name-help">Up to 30 characters. A–Z, Italian accented vowels, spaces, apostrophes and hyphens.</p></form>'+
    '<div class="spelling-presets" role="group" aria-label="Try an example name"><span>Try:</span>'+['Marco','Anna','Will'].map(name=>'<button type="button" data-ui-preserve-case translate="no" data-spelling-name="'+name+'">'+name+'</button>').join('')+'</div>'+
    '<div class="spelling-mode-switch" role="group" aria-label="How to spell the name"><button type="button" data-spelling-mode="letters" aria-pressed="false">Letter names</button><button type="button" data-spelling-mode="codes" aria-pressed="true">With code words</button></div>'+
    '<p class="spelling-name-status" id="spelling-name-status" role="status" aria-live="polite" data-spelling-status>Showing MARCO. Five letters.</p>'+
    '<div class="spelling-output" data-spelling-output tabindex="0" role="region" aria-label="Spelling result">'+
    ['letters','codes'].map(style=>'<div class="spelling-output-panel" data-spelling-panel="'+style+'" data-active="'+(style==='codes')+'" aria-hidden="'+(style!=='codes')+'"'+(style==='codes'?'':' inert')+'>'+spellingResult(model,style)+'</div>').join('')+'</div>'+
    '<div class="spelling-double-note"><p>For <strong>Anna</strong>, say '+italian('enne')+' twice. You can also say '+italian('doppia enne')+' (“double N”).</p>'+pron('DOP-pyah EHN-neh','ˈdɔppja ˈɛnne')+'</div></div></section>';
}

export function renderSpellingReference() {
  return '<div class="spelling-reference">'+grammarLegend()+referencePronunciationKey()+
    '<p class="spelling-intro">Use the <strong>Italian name of the letter</strong> when you spell. Add a familiar code word to make it clear: '+italian('Erre di Roma')+' identifies the letter <strong>R</strong>.</p>'+
    '<div class="spelling-building-blocks" aria-label="How the spelling phrase works"><div><span>Written letter</span><strong>R</strong></div><div><span>Say its name</span><strong lang="it" translate="no" data-ui-preserve-case>erre</strong></div><div><span>Add a clear example</span><strong lang="it" translate="no" data-ui-preserve-case>di Roma</strong></div></div>'+
    '<div class="spelling-feature"><p lang="it" translate="no" data-ui-preserve-case><span class="spelling-letter-name">Erre</span> di <span class="spelling-code-word">Roma</span></p>'+gloss('R as in Roma (Rome).')+pron('EHR-reh dee ROH-mah','ˈɛrre di ˈroma')+'</div>'+
    nameBuilder()+
    '<section class="grammar-section" aria-labelledby="spelling-core-title"><h3 id="spelling-core-title">The 21 letters and Laura’s code words</h3><p>These are the words on Laura’s sheet. Most are towns or cities; '+italian('Hotel')+' and '+italian('Zebra')+' are other clear examples.</p>'+alphabetTable(spellingAlphabet)+'</section>'+
    '<section class="grammar-section" aria-labelledby="spelling-extra-title"><h3 id="spelling-extra-title">J, K, W, X and Y</h3><p>These five extra letters appear in names and borrowed words. The code words below preserve the handwritten additions to the sheet.</p>'+alphabetTable(extraSpellingLetters,true)+
    '<p class="spelling-variant-note">You may also hear '+italian('vi')+' for V, '+italian('i greca')+' for Y, and see '+italian('kappa')+' written for K.</p></section>'+
    '<section class="grammar-section" aria-labelledby="spelling-requests-title"><h3 id="spelling-requests-title">Ask someone to spell</h3><div class="grammar-example-grid spelling-request-grid">'+
    '<article class="grammar-example-card"><h4>'+grammarLabel('informal')+'</h4><p>'+italian('Come si scrive il tuo nome?')+'</p>'+gloss('How do you spell your name?')+pron('KOH-meh see SKREE-veh eel TOO-oh NOH-meh','ˈkome si ˈskrive il ˈtuo ˈnome')+'</article>'+
    '<article class="grammar-example-card"><h4>'+grammarLabel('formal')+'</h4><p>'+italian('Come si scrive il suo nome?')+'</p>'+gloss('How do you spell your name?')+pron('KOH-meh see SKREE-veh eel SOO-oh NOH-meh','ˈkome si ˈskrive il ˈsuo ˈnome')+'</article>'+
    '<article class="grammar-example-card"><h4>A polite request · '+grammarLabel('formal')+'</h4><p>'+italian('Può fare lo spelling, per favore?')+'</p>'+gloss('Can you spell it, please?')+pron('pwoh FAH-reh loh SPEHL-lin pehr fah-VOH-reh','pwɔ ˈfare lo ˈspɛllin per faˈvore')+'</article></div></section>'+
    '<section class="grammar-section" aria-labelledby="spelling-sounds-title"><h3 id="spelling-sounds-title">Pronunciation patterns</h3><div class="grammar-example-grid">'+
    '<article class="grammar-example-card"><h4>Double consonants</h4><p>Hold the doubled sound in '+italian('erre')+', '+italian('elle')+' and '+italian('Domodossola')+'. The guide shows the join: <strong>EHR-reh</strong>, <strong>EHL-leh</strong>, <strong>DOSS-soh</strong>.</p></article>'+
    '<article class="grammar-example-card"><h4>Italian H is silent</h4><p>Spell H as '+italian('acca')+'. In '+italian('Hotel')+', say <strong>oh-TEHL</strong>, without an English H sound.</p></article>'+
    '<article class="grammar-example-card"><h4>Keep GN together</h4><p>In '+italian('Bologna')+', '+italian('gn')+' is one long “ny” sound, /ɲɲ/. The G is not a separate hard sound.</p></article>'+
    '<article class="grammar-example-card"><h4>Names have their own stress</h4><p>Say <strong>an-KOH-nah</strong>, <strong>EE-moh-lah</strong> and <strong>JEH-noh-vah</strong>. IPA distinguishes the closed O in '+italian('Roma')+' from the open O in '+italian('Como')+'.</p></article></div></section>'+
    '<nav class="spelling-related" aria-label="Related reference sheets"><a href="/?page=today&amp;tab=practice&amp;reference=useful-phrases" data-reference="useful-phrases">Useful phrases and questions</a><a href="/?page=today&amp;tab=practice&amp;reference=sounds" data-reference="sounds">C and G sounds</a><a href="/study/study-sheets.html?mode=learn&amp;sheet=class2-alphabet">Lesson 2: alphabet and spelling names</a></nav>'+
    '<details class="grammar-sources"><summary>Course sheet and pronunciation sources</summary><p>The 21 code words and five handwritten additions reproduce the content of '+italian('Spelling with towns.pdf')+', page 1 (printed page 6), used in Lesson 5. The expanded letter names, pronunciation guides and interactive name examples are added study support.</p>'+
    '<p>IPA is a broad, careful word-by-word model derived from dictionary entries. It keeps vowel quality, stress and lexical double consonants. Natural speech can join words and add consonant length across word boundaries. The English guide is an approximation.</p>'+
    '<p>The guides choose one recognised form. For example, E and O as letter names, '+italian('Empoli')+' and '+italian('Orvieto')+' also have accepted vowel variants. The letter name '+italian('zeta')+' and code word '+italian('Zebra')+' here start with /dz/. The Italian loanword '+italian('spelling')+' uses the listed form without the optional final /ɡ/.</p>'+
    '<ul><li><a href="https://www.canipa.net/lib/exe/fetch.php?media=docs:dipin_2026-03-15.pdf" target="_blank" rel="noopener noreferrer">Luciano Canepari: Dizionario di pronuncia italiana neutra (2026), alphabet and telephone alphabet, p. 173; relevant headwords</a></li>'+
    '<li><a href="https://www.treccani.it/enciclopedia/nomi-delle-prontuario-lettere_(Enciclopedia-dell%27Italiano)/" target="_blank" rel="noopener noreferrer">Treccani: Italian letter names and alternatives</a></li>'+
    '<li><a href="https://www.treccani.it/vocabolario/erre/" target="_blank" rel="noopener noreferrer">Treccani: erre and the Italian R</a></li>'+
    '<li><a href="https://www.treccani.it/vocabolario/acca/" target="_blank" rel="noopener noreferrer">Treccani: acca and the silent H</a></li></ul></details></div>';
}

export function bindSpellingReference(root,signal) {
  if(!root?.addEventListener) return;
  function setMode(builder,next) {
    const mode=next==='letters'?'letters':'codes';
    builder.querySelectorAll('[data-spelling-mode]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.spellingMode===mode)));
    builder.querySelectorAll('[data-spelling-panel]').forEach(panel=>{
      const active=panel.dataset.spellingPanel===mode;
      panel.dataset.active=String(active);panel.setAttribute('aria-hidden',String(!active));panel.inert=!active;
    });
  }
  function update(builder) {
    const input=builder.querySelector('#spelling-name-input');
    const mode=builder.querySelector('[data-spelling-mode][aria-pressed="true"]')?.dataset.spellingMode || 'codes';
    const model=getNameSpelling(input.value);
    const status='Showing '+model.name+'. '+model.tokens.length+' character'+(model.tokens.length===1?'':'s')+'.';
    window.ItalianReferenceLocale?.register([[status,'Visualizzazione di '+model.name+'. '+model.tokens.length+' caratter'+(model.tokens.length===1?'e':'i')+'.'],[model.error,model.unsupported.length?'Questi caratteri richiedono una spiegazione separata: '+model.unsupported.join(' ')+'.':window.ItalianReferenceLocale?.text(model.error)]]);
    input.setAttribute('aria-invalid',String(!model.valid));
    builder.querySelectorAll('[data-spelling-panel]').forEach(panel=>{panel.innerHTML=spellingResult(model,panel.dataset.spellingPanel);});
    builder.querySelector('[data-spelling-status]').textContent=window.ItalianReferenceLocale?.text(model.valid?status:model.error) || (model.valid?status:model.error);
    setMode(builder,mode);
  }
  // The persistent practice root is mounted before reference pages are rendered.
  root.addEventListener('submit',event=>{
    const form=event.target.closest?.('[data-spelling-form]');
    const builder=form?.closest('[data-name-spelling]');
    if(!builder || !root.contains(builder)) return;
    event.preventDefault();update(builder);
  },{signal});
  root.addEventListener('click',event=>{
    const button=event.target.closest?.('[data-spelling-name],[data-spelling-mode]');
    const builder=button?.closest('[data-name-spelling]');
    if(!builder || !root.contains(builder)) return;
    if(button.hasAttribute('data-spelling-name')) {
      builder.querySelector('#spelling-name-input').value=button.dataset.spellingName;
      update(builder);return;
    }
    setMode(builder,button.dataset.spellingMode);
  },{signal});
}
