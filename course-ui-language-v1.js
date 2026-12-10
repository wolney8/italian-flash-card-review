/* Authored interface language. Canonical answer records, IDs, URLs and learner data stay unchanged. */
(function (root) {
  'use strict';
  const KEY='italianCourseLanguageV1',OLD_KEY='italianCourseLabelOrderV1',C=root.ItalianUICatalogue;
  if(!C)return;
  const norm=s=>String(s??'').replace(/\s+/g,' ').trim();
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const blocks=C.blocks;
  const dictionaryIndexes=new WeakMap();
  function lookup(source,dictionaries){
    const key=norm(source).toLocaleLowerCase('en-GB');
    for(const dictionary of dictionaries){
      if(!dictionary)continue;
      if(Object.prototype.hasOwnProperty.call(dictionary,source))return dictionary[source];
      let index=dictionaryIndexes.get(dictionary);
      if(!index){index=new Map(Object.entries(dictionary).map(([en,it])=>[norm(en).toLocaleLowerCase('en-GB'),it]));dictionaryIndexes.set(dictionary,index);}
      if(index.has(key))return index.get(key);
    }
    return undefined;
  }
  function authored(source){return lookup(source,[root.ItalianUICatalogue?.messages,root.ItalianUILibraryMessages,root.ItalianUIVisualMessages,root.ItalianUIReferenceMessages]);}
  function authoredBlock(source){return lookup(source,[root.ItalianUIReferenceBlocks,root.ItalianUIVisualBlocks,root.ItalianUICatalogue?.blocks]);}
  function blockText(value){return value&&typeof value==='object'?String(value.text||value.html||'').replace(/<[^>]*>/g,''):value;}
  function authoredItalian(el){
    const source=el.closest('[lang]');
    return source&&source.lang==='it'&&!['HTML','BODY'].includes(source.tagName)&&!source.hasAttribute('data-ui-block')&&!source.hasAttribute('data-ui-translated');
  }
  function titleCase(value){return String(value??'').replace(/\p{L}[\p{L}\p{M}]*(?:['’][\p{L}\p{M}]+)*/gu,word=>word[0].toLocaleUpperCase()+word.slice(1));}

  let locale='en';
  try{const saved=localStorage.getItem(KEY)||localStorage.getItem(OLD_KEY);if(saved==='it'||saved==='en')locale=saved;}catch(_){}
  const nodeState=new WeakMap(),blockState=new WeakMap(),attributeState=new WeakMap(),footerState=new WeakMap();
  const CONTROL='[data-guide-label-order],[data-study-editorial-language]';
  const SCOPE=[
    'h1','h2','h3','h4','h5','h6','th','caption','legend','summary','button','a','option',
    'label:not(.choice):not(.question-heading label)',
    '.library-round-label','.eyebrow','.guided-eyebrow','.field-heading','.panel-title','.panel-subtitle','.instruction',
    '.answer-label','.side-label','.section>.label','.answer-body .label','.deck-label',
    '.course-site-brand small','.course-site-breadcrumb','.guided-context','.guided-footer',
    '.guided-card-count','.guided-lesson-copy small','.guided-confidence-summary',
    '.guided-result-stats','.guided-complete>p','.guided-resume span',
    '.guided-course-stage>div>span','.guided-semester','.guided-learning-note>strong',
    '.guided-sheet-position','.guided-sheet-controls-status','.guided-sheet-progress-count',
    '.learning-session-progress-label','.guided-sheet-step-copy','.study-topic-position',
    '.sheet-library-count','.sheet-library-progress','.sheet-library-item .progress-copy',
    '.sheet-library-meta','.sheet-library-set-count','.study-overall-progress',
    '.number-reveal-status','.number-flip-cue','.verb-entry>summary',
    '.feedback','.form-status','.study-review-status','.editorial-modal-status'
  ].join(',');
  const COPY=[
    '.hint','.quiz-intro','.guided-sheet-instruction','.guided-sheet-finish-explanation',
    '.guided-sheet-finish-score','.guided-sheet-teaching-note p','.study-pack-sheet .lead',
    '.study-pack-sheet .bullet','.study-pack-sheet .panel p','.number-flip-help','.number-reveal-note',
    '.verb-reference p:not([lang="it"])','.verb-support-note','.verb-entry-content>p:not([lang="it"])',
    '.guided-lede','.guided-learning-note p','.guided-info p','.guided-muted','.guided-confidence>p',
    '.l3-topic-primer p','.study-pack-sheet .l6-source-detail','.l6-int-label'
  ].join(',');
  const PROTECTED=[
    'script','style','textarea','input','code','pre','[contenteditable=true]',
    '.editorial-label',CONTROL,'[data-ui-no-translate]','[data-bilingual-source]','[data-ui-managed-locale]','[translate="no"]',
    '.italian','.learning-it','i[lang=it]','em[lang=it]','span[lang=it]:not(.editorial-label-main):not(.editorial-label-sub):not([data-ui-translated]):not([data-ui-block])','.phon','.mini-phon','.phonetic','.pronunciation','.literal','.focus','.l6-gloss',
    '.choice','.model-answer-text','.number-flip-answer>p[lang=it]',
    '.verb-form-table td','.forms-table td','.matrix-wrap td','.l3-dialogue p[lang=it]'
  ].join(',');
  const aliases={Corretto:'Correct',Sbagliato:'Incorrect',Controlla:'Check answer',Risposta:'Answer','Risposta:':'Answer:',
    'Mostra suggerimento':'Show hint','Nascondi suggerimento':'Hide hint'};
  function translateSource(source,lang=locale){
    const raw=norm(source),s=aliases[raw]||raw;
    if(lang==='en')return s;
    const exact=authored(s);if(exact!==undefined)return exact;
    const prose=authoredBlock(s);if(prose!==undefined)return blockText(prose);
    // Whole-text callers use the same authored task wording as the mixed HTML
    // flashcard renderer. Keep the variable verb and the -isc- example unchanged.
    let recall;
    if((recall=s.match(/^Say the present-tense form of ([a-zàèéìòù’'-]+)\.$/i)))return 'Di’ la forma al presente di '+recall[1]+'.';
    if((recall=s.match(/^Say this in Italian\. Use ([a-zàèéìòù’'-]+)\.$/i)))return 'Di’ questa frase in italiano. Usa '+recall[1]+'.';
    if((recall=s.match(/^Give this instruction in Italian\. Use ([a-zàèéìòù’'-]+)\.$/i)))return 'Di’ questa istruzione in italiano. Usa '+recall[1]+'.';
    if(s==='For finire and capire, which two subjects use forms without -isc-?')return 'Per finire e capire, quali due soggetti usano forme senza -isc-?';
    if(s==='Verb Practice')return 'Esercizi sui verbi';
    if(s==='Write All Six Forms')return 'Scrivi tutte e sei le forme';
    if(s==='Explanation')return 'Spiegazione';
    if(s==='Quick round completed')return 'Giro rapido completato';
    if(s==='Back to lesson')return 'Torna alla lezione';
    if(s==='By lesson')return 'Per lezione';
    if(s==='By topic')return 'Per argomento';
    if(s==='Move up')return 'Sposta su';
    if(s==='Move down')return 'Sposta giù';
    if(s==='Numbers')return 'Numeri';
    if(/^[←→]\s/.test(s))return s[0]+' '+translate(s.slice(2),lang);
    if(/\s[←→]$/.test(s))return translate(s.slice(0,-2),lang)+' '+s.slice(-1);
    if(/^\d{2} /.test(s))return s.slice(0,3)+translate(s.slice(3),lang);
    let m;
    if((m=s.match(/^Last updated (\d{1,2}) ([A-Za-z]+) (\d{4})(\.?)$/i))){
      const months={January:'gennaio',February:'febbraio',March:'marzo',April:'aprile',May:'maggio',June:'giugno',July:'luglio',August:'agosto',September:'settembre',October:'ottobre',November:'novembre',December:'dicembre'};
      const month=months[m[2][0].toUpperCase()+m[2].slice(1).toLowerCase()];
      if(month)return 'Ultimo aggiornamento '+m[1]+' '+month+' '+m[3]+m[4];
    }
    if((m=s.match(/^Italian for Beginners( - BSE Course)?([ ·.]*)(.*)$/i)))return 'Italiano per principianti'+(m[1]?' - Corso BSE':'')+m[2]+(m[3]?translate(m[3],lang):'');
    if((m=s.match(/^((?:p|pp)\. [\d ,]+(?:and [\d ]+)?), exercise (.+)$/i)))return m[1].replace(' and ',' e ')+', esercizio '+m[2].replace(/\band\b/g,'e');
    if((m=s.match(/^Lesson ([\d, ]+)$/i)))return 'Lezione '+m[1];
    if((m=s.match(/^Start (.+)$/i)))return 'Inizia: '+translate(m[1],lang);
    if((m=s.match(/^Redo wrong \((\d+)\)$/i)))return 'Riprova gli errori ('+m[1]+')';
    if((m=s.match(/^Flag (.+)$/i)))return 'Da ripassare: '+translate(m[1],lang);
    if((m=s.match(/^(Clear needs practice flag for|Mark needs practice for) (.+)$/i)))return (m[1].toLowerCase().startsWith('clear')?'Rimuovi l’indicazione di ripasso per ':'Segna da ripassare: ')+translate(m[2],lang);
    if((m=s.match(/^See all six forms and uses of (.+)$/i)))return 'Vedi le sei forme e gli usi di '+m[1];
    if((m=s.match(/^(\d+) cards across the course$/i)))return m[1]+' carte del corso';
    if((m=s.match(/^(\d+) \/ (\d+) (questions|matches|photographs|cards) (checked|rated)$/i)))return m[1]+' / '+m[2]+' '+({questions:'domande',matches:'abbinamenti',photographs:'fotografie',cards:'carte'}[m[3].toLowerCase()])+' '+(m[4].toLowerCase()==='rated'?'valutate':'controllate');
    if((m=s.match(/^(\d+) of (\d+) (questions|matches|photographs|cards) (checked|rated) in (this round|the full topic today)\.$/i)))return m[1]+' su '+m[2]+' '+({questions:'domande',matches:'abbinamenti',photographs:'fotografie',cards:'carte'}[m[3].toLowerCase()])+' '+(m[4].toLowerCase()==='rated'?'valutate':'controllate')+(m[5].toLowerCase()==='this round'?' in questo giro.':' nell’intero argomento oggi.');
    if((m=s.match(/^(Today · overall|This round): (.+)$/i)))return translate(m[1],lang)+': '+translate(m[2],lang);
    if((m=s.match(/^No answers yet\. The bar is empty\. (.+)$/i)))return 'Nessuna risposta per ora. La barra è vuota. '+translate(m[1],lang);
    if((m=s.match(/^(\d+) (correct|recalled) \((\d+)%\), (\d+) to retry \((\d+)%\)\. (.+)$/i)))return m[1]+' '+(m[2]==='recalled'?'ricordate':'corrette')+' ('+m[3]+'%), '+m[4]+' da riprovare ('+m[5]+'%). '+translate(m[6],lang);
    if((m=s.match(/^(Round|Retry round) (\d+) of (\d+)(.*)$/i)))return (m[1].toLowerCase()==='round'?'Giro ':'Giro di ripasso ')+m[2]+' di '+m[3]+m[4].replace(/matches?/g,'abbinamenti');
    if((m=s.match(/^(\d+) of (\d+) correct (on this retry|on the first attempt)\.$/i)))return m[1]+' risposte corrette su '+m[2]+(m[3].toLowerCase()==='on this retry'?' in questo ripasso.':' al primo tentativo.');
    if((m=s.match(/^(.+) ✓$/)))return translate(m[1],lang)+' ✓';
    if((m=s.match(/^(.*?)(?: \| | · )(Italian for Beginners)$/)))return translate(m[1],lang)+' | Italiano Per Principianti';
    if((m=s.match(/^Mix all (\d+) verbs$/)))return 'Mischia tutti i '+m[1]+' verbi';
    if((m=s.match(/^See the forms of (.+)$/)))return 'Vedi le forme di '+m[1];
    if((m=s.match(/^Practise these (\d+) again$/)))return m[1]==='1'?'Ripeti questo esercizio':'Ripeti questi '+m[1]+' esercizi';
    if((m=s.match(/^Next practice set: (.+)$/)))return 'Prossimi esercizi: '+translate(m[1],lang);
    if((m=s.match(/^Retry mistakes \((\d+)\)$/)))return 'Riprova gli errori ('+m[1]+')';
    if((m=s.match(/^(Quick practice|Full exercise set) · (\d+) questions$/)))return (m[1]==='Quick practice'?'Esercizi rapidi':'Tutti gli esercizi')+' · '+m[2]+' domande';
    if((m=s.match(/^L(\d+) · (.+)$/)))return 'L'+m[1]+' · '+translate(m[2],lang);
    if((m=s.match(/^Lesson (\d+)( subdeck)?$/)))return 'Lezione '+m[1]+(m[2]?' — mazzo':'');
    if((m=s.match(/^Card (\d+) (?:of|di) (\d+)$/)))return 'Carta '+m[1]+' di '+m[2];
    if((m=s.match(/^(Question|Part|Topic|Incorrect answer) (\d+) of (\d+)$/)))return ({Question:'Domanda',Part:'Parte',Topic:'Argomento','Incorrect answer':'Risposta errata'}[m[1]])+' '+m[2]+' di '+m[3];
    if((m=s.match(/^Step (\d+) of 3 · (.+)$/)))return 'Fase '+m[1]+' di 3 · '+translate(m[2],lang);
    if((m=s.match(/^(Class order|Reference topics) · (.+)$/)))return (m[1]==='Class order'?'Ordine della lezione':'Argomenti di riferimento')+' · '+translate(m[2],lang);
    if((m=s.match(/^(\d+) of (\d+) activities( viewed or answered)?$/)))return m[1]+' di '+m[2]+' attività'+(m[3]?' viste o svolte':'');
    if((m=s.match(/^(\d+) of (\d+) attempted · (\d+) correct$/)))return m[1]+' di '+m[2]+' tentativi · '+m[3]+' risposte corrette';
    if((m=s.match(/^(\d+) \/ (\d+) attempted · (\d+) correct(?: this session)?(?: · (\d+) practice sets)?$/)))return m[1]+' / '+m[2]+' tentativi · '+m[3]+' risposte corrette'+(s.includes('this session')?' nella sessione':'')+(m[4]?' · '+m[4]+' gruppi di esercizi':'');
    if((m=s.match(/^(\d+) of (\d+) correct$/)))return m[1]+' di '+m[2]+' risposte corrette';
    if((m=s.match(/^(\d+) of (\d+)$/)))return m[1]+' di '+m[2];
    if((m=s.match(/^(\d+) \/ (\d+) revealed$/)))return m[1]+' / '+m[2]+' mostrate';
    if((m=s.match(/^(\d+) cards · (\d+) answers viewed$/)))return m[1]+' carte · '+m[2]+' risposte viste';
    if((m=s.match(/^Got it: (\d+) · Practise again: (\d+) · Not rated: (\d+)$/)))return 'Lo so: '+m[1]+' · Da ripassare: '+m[2]+' · Non valutate: '+m[3];
    if((m=s.match(/^(\d+) \/ (\d+) answers revealed · (\d+) rated\.$/)))return m[1]+' / '+m[2]+' risposte mostrate · '+m[3]+' valutate.';
    if((m=s.match(/^Review (\d+) incorrect (?:answer|answers)$/)))return 'Ripassa '+m[1]+' '+(m[1]==='1'?'risposta errata':'risposte errate');
    if((m=s.match(/^Review (\d+) marked (?:card|cards)$/)))return 'Ripassa '+m[1]+' carte selezionate';
    if((m=s.match(/^You have attempted (\d+) of (\d+) questions\.$/)))return 'Hai provato '+m[1]+' domande su '+m[2]+'.';
    if((m=s.match(/^(Irregular|Regular present-tense comparison|Regular comparison|Reflexive comparison) · (.+)$/)))return translate(m[1],lang)+' · '+m[2];
    if((m=s.match(/^(.+) — (\d+) questions$/)))return translate(m[1],lang)+' — '+m[2]+' domande';
    if((m=s.match(/^Next topic: (.+)$/)))return 'Prossimo argomento: '+translate(m[1],lang);
    if((m=s.match(/^Comment on: (.+)$/)))return 'Commenta: '+translate(m[1],lang);
    if((m=s.match(/^\(?(\d+) (cards|questions|practice sets)\)?$/)))return m[1]+' '+({cards:'carte',questions:'domande','practice sets':'gruppi di esercizi'}[m[2]]);
    if((m=s.match(/^Semester (\d+)( · (?:current|later))?$/)))return 'Semestre '+m[1]+(m[2]?(m[2].includes('current')?' · attuale':' · successivo'):'');
    if((m=s.match(/^Lesson (\d+) · (.+) · (\d+) answers viewed$/)))return 'Lezione '+m[1]+' · '+translate(m[2],lang)+' · '+m[3]+' risposte viste';
    const visual=root.ItalianUIVisualLocale?.translate(s);if(visual&&visual!==s)return visual;
    const activity=root.ItalianPracticeContentLocale?.translate(s,lang);
    if(activity&&activity!==s)return activity;
    return s;
  }
  function translate(source,lang=locale){return translateSource(source,lang).replace(/\s*\u2014\s*/g,': ');}
  function title(source,lang=locale){return titleCase(translate(source,lang));}
  function sourceText(el){
    if(!el)return '';
    if(blockState.has(el))return blockState.get(el).source;
    const walk=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n,out='';
    while((n=walk.nextNode()))out+=(nodeState.get(n)?.source??n.data);
    return norm(out);
  }
  function pair(en,it=translate(en,'it')){
    return '<span class="editorial-label"><span class="editorial-label-main" lang="en">'+esc(String(en).replace(/\s*\u2014\s*/g,': '))+'</span><span class="editorial-label-sub" lang="it">'+esc(String(it).replace(/\s*\u2014\s*/g,': '))+'</span></span>';
  }
  let observer,scheduled=false,flushes=0;
  const safePrompts=new Set(['Write','in Italian.','Choose the correct translation:','Choose the pronoun and form for','Make the whole phrase plural:','What does this source curve signal?']);
  function translateNode(node){
    const parent=node.parentElement;
    if(!parent||parent.closest('[data-ui-block]')||authoredItalian(parent))return;
    const protectedPrompt=parent.closest('.question-heading');
    const exactPrompt=protectedPrompt&&safePrompts.has(norm(nodeState.get(node)?.source||node.data))&&!parent.closest('b,strong,.question-heading [lang=it],.l6-gloss');
    const protection=parent.closest(PROTECTED);
    // A recall exercise protects its cue values and answer targets as a whole.
    // Only its instruction, clue and cue *labels* are interface copy. Never
    // lift protection from the Italian examples or required English cue values.
    const recallCopy=!!parent.closest('.recall-exercise')&&!!parent.closest('.instruction,.clue,.recall-cue-label')&&
      (!protection||protection.matches('.recall-exercise[data-ui-no-translate],.focus'))&&
      !parent.closest('[data-ui-managed-locale],[translate="no"]');
    if(protection&&!exactPrompt&&!recallCopy)return;
    // Translate authored prose as well as controls. Learning targets use explicit protection.
    const old=nodeState.get(node);
    const source=old&&node.data===old.output?old.source:node.data;
    const raw=norm(source);if(!raw)return;
    const converted=recallCopy&&locale==='it'?(lookup(raw,[C.recallMessages])??translate(raw)):translate(raw);
    const output=converted===raw?source:source.replace(/\S[\s\S]*\S|\S/,converted);
    nodeState.set(node,{source,output});
    if(node.data!==output)node.data=output;
    if(parent.hasAttribute('data-ui-translated')||(converted!==raw&&parent.hasAttribute('lang'))){parent.setAttribute('data-ui-translated','');parent.lang=locale;}
  }
  function translateBlock(el){
    if(el.closest(PROTECTED)||authoredItalian(el)||el.querySelector('input,button,a,select,details,svg,img,.l6-build,.l6-int-pair'))return;
    const old=blockState.get(el);
    let source,original;
    if(old&&el.innerHTML===old.output){source=old.source;original=old.original;}
    else{source=norm(el.textContent);original=el.innerHTML;}
    const value=authoredBlock(source);if(value===undefined){if(old){blockState.delete(el);el.removeAttribute('data-ui-block');el.setAttribute('data-ui-translated','');el.lang=locale;}return;}
    const output=locale==='it'?(value&&typeof value==='object'?value.html:esc(value)):original;
    blockState.set(el,{source,original,output});
    el.dataset.uiBlock='true';el.lang=locale;
    if(el.innerHTML!==output)el.innerHTML=output;
  }
  function translateAttribute(el,name){
    if(el.matches(CONTROL)||el.closest('.editorial-label,[data-ui-managed-locale],[translate="no"]')||!el.hasAttribute(name))return;
    const value=el.getAttribute(name),all=attributeState.get(el)||{};
    const old=all[name],source=old&&value===old.output?old.source:value;
    const output=translate(source);
    all[name]={source,output};attributeState.set(el,all);
    if(value!==output)el.setAttribute(name,output);
  }
  function localiseLegacyFooter(){
    const legacy=document.querySelector('.site-footer');if(!legacy)return;
    let record=footerState.get(legacy);
    if(!record){
      const view=document.createElement('footer');view.className='ui-language-footer';
      view.setAttribute('data-ui-managed-locale','');
      record={source:norm(legacy.textContent),view};footerState.set(legacy,record);
      // Old metadata observers own this hidden node. Translate a separate visible footer
      // so they cannot repeatedly overwrite the chosen language during page load.
      legacy.setAttribute('data-ui-managed-locale','');legacy.setAttribute('aria-hidden','true');
      legacy.after(view);
    }
    const output=translate(record.source);
    if(record.view.textContent!==output)record.view.textContent=output;
    record.view.lang=locale;
    record.view.hidden=Boolean(document.querySelector('.guided-footer'));
  }
  function refresh(){
    scheduled=false;if(!document.body)return;
    observer?.disconnect();flushes++;
    localiseLegacyFooter();
    document.documentElement.dataset.uiLanguage=locale;document.documentElement.lang=locale;
    // CSS removes the alternate label from layout and the accessibility tree.
    // Leave bilingual source markup intact: legacy decorators compare exact HTML.
    for(const button of document.querySelectorAll(CONTROL)){
      if(!button.dataset.uiLanguageToggle){
        button.dataset.uiLanguageToggle='true';
        button.innerHTML='<span class="ui-language-choice" lang="it">ITA</span><span aria-hidden="true"> / </span><span class="ui-language-choice" lang="en">ENG</span>';
      }
      button.setAttribute('aria-label',locale==='it'?'Lingua: italiano. Passa all’inglese.':'Language: English. Switch to Italian.');
      button.title=locale==='it'?'Passa all’inglese':'Switch to Italian';
      button.setAttribute('aria-pressed',String(locale==='it'));
    }
    // The quick search owns its labels and is skipped by translateAttribute.
    for(const search of document.querySelectorAll('[data-quick-search]')){
      const label=locale==='it'?'Cerca nel corso':'Search the course';
      const clear=locale==='it'?'Cancella ricerca':'Clear search';
      for(const el of search.querySelectorAll('[data-search-open],.course-quick-submit,.course-quick-input,[data-search-clear]')){
        const reset=el.hasAttribute('data-search-clear');
        el.setAttribute('aria-label',reset?clear:label);
        if(el.hasAttribute('title'))el.title=reset?clear+' (Esc)':label;
        if(el.hasAttribute('placeholder'))el.placeholder=label+'…';
      }
    }
    for(const option of document.querySelectorAll('select option'))if(!option.hasAttribute('value'))option.setAttribute('value',sourceText(option));
    for(const el of document.querySelectorAll(COPY+',p,li,figcaption,caption,th,td,[data-ui-block]'))translateBlock(el);
    // Navigation, breadcrumbs and explanatory copy follow the same selected locale.
    const roots=[document.getElementById('guidedExperience'),document.getElementById('studyGuideHeader'),document.getElementById('studyGuideCrumbs'),document.querySelector('.study-detail-tools'),document.querySelector('body>main'),document.getElementById('editorialCommentModal'),document.getElementById('studyReviewModal'),document.getElementById('courseBoot'),document.querySelector('.site-footer'),document.querySelector('.site-intro'),document.getElementById('reviewModal')].filter(Boolean);
    for(const area of roots){const walk=document.createTreeWalker(area,NodeFilter.SHOW_TEXT);let n;while((n=walk.nextNode()))translateNode(n);}
    for(const el of document.querySelectorAll('[title],[aria-label],[aria-valuetext],[placeholder],[alt],optgroup[label]')){
      if(el.closest('.choice,textarea,[contenteditable=true]'))continue;
      for(const name of ['title','aria-label','aria-valuetext','placeholder','alt',...(el.tagName==='OPTGROUP'?['label']:[])])translateAttribute(el,name);
    }
    for(const el of document.querySelectorAll('.l6-gloss,.phon,.mini-phon'))el.lang='en';
    for(const el of document.querySelectorAll('.italian'))el.lang='it';
    document.documentElement.style.setProperty('--ui-number-hide','"'+(locale==='it'?'Nascondi l’italiano':'Hide Italian')+'"');
    observer?.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-expanded','aria-valuetext','placeholder','title']});
    if(typeof root.scheduleVisibleFlipHeights==='function')root.scheduleVisibleFlipHeights();
  }
  function schedule(){if(scheduled)return;scheduled=true;queueMicrotask(refresh);}
  let switching=false;
  function setLanguage(next,persist=true){
    if(next!=='it'&&next!=='en'||switching)return;
    const active=document.activeElement;
    const anchor=[...document.querySelectorAll('.quiz-question:not([hidden]),.guided-card-host,.guided-sheet-steps,.library-view-tabs,.guided-title')].find(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.top<innerHeight;});
    const anchorTop=anchor?.getBoundingClientRect().top,top=root.scrollY;
    const commit=()=>{
      try{
        locale=next;if(persist){try{localStorage.setItem(KEY,locale);}catch(_) {}}
        refresh();active?.focus?.({preventScroll:true});
        // Locale renderers update immediately; a delayed paint must never lock the switch.
        root.dispatchEvent(new CustomEvent('italian-interface-language-changed',{detail:{language:locale}}));
      }finally{document.documentElement.classList.remove('ui-language-changing');switching=false;}
      requestAnimationFrame(()=>{if(anchor?.isConnected)root.scrollBy({top:anchor.getBoundingClientRect().top-anchorTop,behavior:'instant'});else root.scrollTo({top,behavior:'instant'});});
    };
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){commit();return;}
    switching=true;document.documentElement.classList.add('ui-language-changing');setTimeout(commit,90);
  }
  root.ItalianUI=Object.freeze({translate,title,titleCase,pair,sourceText,setLanguage,refresh,get language(){return locale;},get flushes(){return flushes;},version:'2026-12-02-complete-ui-language'});
  document.documentElement.dataset.uiLanguage=locale;document.documentElement.lang=locale;
  document.addEventListener('click',event=>{
    const button=event.target.closest?.(CONTROL);if(!button)return;
    event.preventDefault();event.stopImmediatePropagation();setLanguage(locale==='it'?'en':'it');
  },true);
  root.addEventListener('storage',event=>{if(event.key===KEY&&(event.newValue==='en'||event.newValue==='it'))setLanguage(event.newValue,false);});
  function start(){observer=new MutationObserver(schedule);refresh();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})(window);
