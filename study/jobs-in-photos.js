import './visual-ui-locale.js?v=20261202practicequality1';
import './practice-content-locale.js?v=20261202practicequality1';
import './practice-progress.js?v=20261201topics1';
import './practice-progress-view.js?v=20261201topics1';
import {catalogueFiltersFromUrl,withCatalogueFilters} from './catalogue-filters.js?v=20261202filters1';

export function mountPractice(main, signal) {
  const byId = id => main.querySelector('#'+id);
  const progress = window.ItalianPracticeProgress;
  const progressView = window.ItalianPracticeProgressView;
  const topicId = 'photos:jobs';
  const topicsHref = withCatalogueFilters('/?page=today&tab=practice',catalogueFiltersFromUrl(location.href));
  const roles = {
    insegnante: {italian:'l’insegnante', english:'teacher'},
    cuoco: {italian:'il cuoco / la cuoca', english:'cook'},
    cameriere: {italian:'il cameriere / la cameriera', english:'waiter or waitress'},
    dottore: {italian:'il dottore / la dottoressa', english:'doctor'},
    infermiere: {italian:'l’infermiere / l’infermiera', english:'nurse'},
    commesso: {italian:'il commesso / la commessa', english:'shop assistant'}
  };
  let photos = [];
  let round = [];
  let position = 0;
  let score = 0;
  let graded = false;
  let photoReady = false;
  let photoRequest = 0;
  let roundComplete = false;
  let retryMode = false;
  let loadingCollection = false;
  let results = {};
  let draft = '';
  let roundToken = '';
  const roundStorageKey = 'italianPhotoPracticeRound.v1';
  const validIds = () => photos.map(photo => photo.file);
  const shuffle = array => {
    const copy = [...array];
    for (let i = copy.length-1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i+1));
      [copy[i],copy[j]] = [copy[j],copy[i]];
    }
    return copy;
  };
  function link(title, url) {
    const anchor = document.createElement('a');
    anchor.textContent = title;
    anchor.href = url;
    return anchor;
  }

  const intro = main.querySelector('.intro');
  const back = link('All practice topics',topicsHref);
  back.className = 'practice-topic-back';
  back.lang = 'en-GB';
  intro.before(back);
  const dailyProgress = document.createElement('section');
  dailyProgress.id = 'photo-daily-progress';
  dailyProgress.lang = 'en-GB';
  dailyProgress.setAttribute('aria-label','Today’s photo practice');
  dailyProgress.hidden = true;
  intro.after(dailyProgress);
  const modeNote = document.createElement('p');
  modeNote.className = 'photo-practice-mode';
  modeNote.lang = 'en-GB';
  modeNote.hidden = true;dailyProgress.after(modeNote);
  const roundProgress = document.createElement('section');
  roundProgress.id = 'photo-round-progress';roundProgress.className = 'practice-round-progress';
  roundProgress.lang = 'en-GB';
  roundProgress.setAttribute('aria-label','This photo round');
  byId('photo-state').before(roundProgress);
  const meanings = document.createElement('details');
  meanings.id = 'photo-word-meanings';meanings.className = 'practice-word-meaning';
  meanings.lang = 'en-GB';
  const meaningsTitle = document.createElement('summary');meaningsTitle.textContent = 'English meanings';
  const meaningsList = document.createElement('div');
  meanings.append(meaningsTitle,meaningsList);byId('hint').after(meanings);
  const completeActions = document.createElement('div');
  completeActions.className = 'practice-topic-actions';
  const restart = byId('restart-photos');
  restart.before(completeActions);completeActions.append(restart);
  const retryWrong = document.createElement('button');
  retryWrong.id = 'retry-wrong-photos';retryWrong.type = 'button';
  retryWrong.className = 'secondary';retryWrong.lang = 'en-GB';
  retryWrong.hidden = true;
  completeActions.append(retryWrong);

  function refreshProgress() {
    if (signal.aborted || !main.isConnected || !photos.length) return;
    const summary = progress.summary(topicId,validIds());
    const markup = progressView.render(summary,{unit:'photographs',label:'Today · overall',id:'photo-progress-summary'});
    if (dailyProgress.innerHTML !== markup) dailyProgress.innerHTML = markup;
    dailyProgress.hidden = false;
    retryWrong.hidden = !summary.wrong;
    retryWrong.textContent = 'Redo wrong ('+summary.wrong+')';
    const answered=round.filter(photo=>results[photo.file]);
    const correct=answered.filter(photo=>results[photo.file].correct).length;
    roundProgress.innerHTML=progressView.render({total:round.length,correct,wrong:answered.length-correct},{unit:'photographs',label:'This round',scope:'round'});
  }
  function readRounds() {
    try {
      const saved=JSON.parse(sessionStorage.getItem(roundStorageKey)||'null');
      if(saved?.day===progress.dayKey()&&saved.rounds&&typeof saved.rounds==='object'&&!Array.isArray(saved.rounds))return saved;
    } catch { /* A round still works if browser storage is unavailable. */ }
    return {day:progress.dayKey(),rounds:{}};
  }
  function saveRound() {
    if(!roundToken)return;
    const saved=readRounds();
    saved.rounds[roundToken]={ids:round.map(photo=>photo.file),position,results,draft,retry:retryMode};
    for(const token of Object.keys(saved.rounds).slice(0,-6))delete saved.rounds[token];
    try { sessionStorage.setItem(roundStorageKey,JSON.stringify(saved)); } catch {}
    const previous=history.state&&typeof history.state==='object'?history.state:{};
    history.replaceState({...previous,italianPhotoPracticeRound:roundToken},'',location.href);
  }
  function restoreRound(retry) {
    const token=history.state?.italianPhotoPracticeRound;
    const saved=token&&readRounds().rounds[token];
    const byFile=new Map(photos.map(photo=>[photo.file,photo]));
    if(!saved||saved.retry!==retry||!Array.isArray(saved.ids)||new Set(saved.ids).size!==saved.ids.length||
      saved.ids.some(id=>!byFile.has(id))||!Number.isInteger(saved.position)||saved.position<0||saved.position>saved.ids.length||
      !saved.results||typeof saved.results!=='object'||Array.isArray(saved.results))return false;
    const checked={};
    for(const [file,result] of Object.entries(saved.results)){
      const photo=byFile.get(file);
      if(!saved.ids.includes(file)||!photo||!result||typeof result.correct!=='boolean'||
        ![photo.role,...photo.distractors].includes(result.choice)||result.correct!==(result.choice===photo.role))return false;
      checked[file]=result;
    }
    roundToken=token;round=saved.ids.map(id=>byFile.get(id));position=saved.position;results=checked;
    draft=typeof saved.draft==='string'?saved.draft:'';
    score=Object.values(results).filter(result=>result.correct).length;
    return true;
  }
  function setRetryAddress(retry) {
    const url = new URL(location.href);
    if (retry) url.searchParams.set('retry','wrong');
    else url.searchParams.delete('retry');
    history.replaceState(history.state,'',url.pathname+url.search+url.hash);
  }
  function emptyRetry(moveFocus) {
    roundComplete = true;photoReady = false;graded = false;
    byId('photo-state').hidden = true;
    byId('retry-photos').hidden = true;
    byId('photo-question').hidden = true;
    byId('photo-complete').hidden = false;
    byId('photo-complete').querySelector('h2').textContent = 'Nothing to retry';
    byId('photo-score').textContent = 'No photographs need another try today. You can practise all photographs or choose another topic.';
    restart.textContent = 'Practise all photographs';
    modeNote.hidden = true;
    refreshProgress();
    if (moveFocus) byId('photo-complete').querySelector('h2').focus({preventScroll:true});
  }
  function renderPhoto(moveFocus = false) {
    const photo = round[position];
    if (!photo || signal.aborted) return;
    const request = ++photoRequest;
    graded = !!results[photo.file];photoReady = false;
    byId('photo-complete').hidden = true;
    byId('photo-question').hidden = true;
    byId('photo-state').hidden = false;
    byId('photo-state').textContent = 'Loading photograph…';
    byId('retry-photos').hidden = true;
    byId('photo-count').textContent = 'Photograph '+(position+1)+' of '+round.length;
    byId('job-options').replaceChildren();
    meaningsList.replaceChildren();meanings.open=false;
    for (const role of shuffle([photo.role,...photo.distractors])) {
      const input = document.createElement('input');
      input.name = 'job';input.type = 'radio';input.value = role;input.required = true;
      const label = document.createElement('label');
      label.lang = 'it';label.setAttribute('data-ui-no-translate','');label.setAttribute('data-ui-preserve-case','');label.append(input,roles[role].italian);
      byId('job-options').append(label);
      input.checked=(results[photo.file]?.choice||draft)===role;
      const meaning=document.createElement('p');
      const italian=document.createElement('span');italian.lang='it';italian.className='learning-it';italian.textContent=roles[role].italian;
      const english=document.createElement('span');english.lang='en-GB';english.setAttribute('data-ui-no-translate','');english.className='learning-gloss';english.textContent=roles[role].english;
      meaning.append(italian,' = ',english);meaningsList.append(meaning);
    }
    byId('hint').open = false;
    byId('hint').querySelector('p').textContent = photo.hint;
    byId('photo-credit').open = false;
    byId('photo-attribution').replaceChildren(link(photo.title,photo.source),'. '+photo.credit+', '+photo.date.slice(0,4)+'. ',link(photo.licence,photo.licenceUrl),'.');
    byId('job-choices').disabled = true;
    byId('check-job').hidden = false;
    byId('job-feedback').replaceChildren();
    byId('next-photo').hidden = true;
    const image = byId('job-photo');
    image.alt = photo.alt;
    image.onload = () => {
      if (signal.aborted || request !== photoRequest || roundComplete) return;
      photoReady = true;
      byId('job-choices').disabled = graded;
      byId('photo-state').hidden = true;
      byId('photo-question').hidden = false;
      if(graded)showResult(photo,results[photo.file].correct);
      if (moveFocus) byId('photo-prompt').focus({preventScroll:true});
    };
    image.onerror = () => {
      if (!signal.aborted && request === photoRequest) showError('This photograph could not be loaded.');
    };
    image.src = new URL('job-photos/'+photo.file,import.meta.url).href;
  }
  function start({retry=false,updateURL=false,moveFocus=false,restore=false} = {}) {
    if (signal.aborted || !photos.length) return;
    retryMode = retry;
    position = 0;score = 0;roundComplete = false;results={};draft='';
    if (updateURL) setRetryAddress(retry);
    // Take one snapshot. Correcting an answer must not shrink this round's
    // queue, change its denominator or skip the next photograph.
    if(!restore||!restoreRound(retry)){
      roundToken=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
      const wrongIds = retry ? new Set(progress.wrongItems(topicId,validIds()).map(item => item.id)) : null;
      round = shuffle(retry ? photos.filter(photo => wrongIds.has(photo.file)) : photos);
    }
    saveRound();
    modeNote.hidden = !retry;
    modeNote.textContent = retry ? 'Retrying '+round.length+' photograph'+(round.length === 1 ? '' : 's')+' that needed another try today.' : '';
    restart.textContent = retry ? 'Practise all photographs' : 'Practise again';
    refreshProgress();
    if (!round.length) {emptyRetry(moveFocus);return;}
    if(position===round.length){finishRound(moveFocus);return;}
    renderPhoto(moveFocus);
  }
  function showResult(photo,correct) {
    byId('job-choices').disabled = true;
    byId('check-job').hidden = true;
    const job = document.createElement('strong');job.lang = 'it';job.className='learning-it';job.textContent = roles[photo.role].italian;
    const meaning=document.createElement('span');meaning.lang='en-GB';meaning.setAttribute('data-ui-no-translate','');meaning.className='learning-gloss';meaning.textContent=roles[photo.role].english;
    byId('job-feedback').replaceChildren(correct ? 'Correct. ' : 'The job is ',job,'. English meaning: ',meaning,'. '+photo.evidence);
    byId('next-photo').textContent = position+1 === round.length ? 'Finish round' : 'Next photograph';
    byId('next-photo').hidden = false;
  }
  function finishRound(moveFocus=true) {
    roundComplete = true;photoReady = false;
    byId('photo-state').hidden=true;byId('retry-photos').hidden=true;
    byId('photo-question').hidden = true;
    byId('photo-complete').hidden = false;
    byId('photo-complete').querySelector('h2').textContent = retryMode ? 'Retry complete' : 'Round complete';
    byId('photo-score').textContent = score+' of '+round.length+' correct.';
    saveRound();refreshProgress();
    if(moveFocus)byId('photo-complete').querySelector('h2').focus({preventScroll:true});
  }
  function showError(message) {
    photoReady = false;
    byId('photo-state').hidden = false;
    byId('photo-state').textContent = message;
    byId('photo-question').hidden = true;
    byId('job-choices').disabled = true;
    byId('retry-photos').hidden = false;
  }
  async function load() {
    if (loadingCollection || signal.aborted) return;
    loadingCollection = true;
    byId('retry-photos').hidden = true;
    try {
      const response = await fetch(new URL('job-photos/sources.json',import.meta.url),{signal});
      if (!response.ok) throw Error('Missing photo collection');
      const data = await response.json();
      if (signal.aborted) return;
      if (!Array.isArray(data) || !data.length || data.some(photo =>
        !photo || typeof photo.file !== 'string' || !photo.file || !roles[photo.role] ||
        !Array.isArray(photo.distractors) || photo.distractors.some(role => !roles[role])) ||
        new Set(data.map(photo => photo.file)).size !== data.length) throw Error('Invalid photo collection');
      photos = data;
      start({retry:new URL(location.href).searchParams.get('retry') === 'wrong',restore:true});
    } catch { if (!signal.aborted) showError('The photograph collection could not be loaded.'); }
    finally { loadingCollection = false; }
  }
  byId('retry-photos').addEventListener('click',() => photos.length && round.length && !roundComplete ? renderPhoto(true) : load(),{signal});
  byId('job-form').addEventListener('submit',event => {
    event.preventDefault();
    if (signal.aborted || graded || !photoReady || roundComplete) return;
    const answer = byId('job-form').querySelector('input:checked');
    const photo = round[position];
    if (!answer || !photo) return;
    const correct = answer.value === photo.role;
    graded = true;
    if (correct) score++;
    results[photo.file]={correct,choice:answer.value};draft='';saveRound();
    progress.record(topicId,photo.file,correct ? 'correct' : 'wrong',{
      file:photo.file,role:photo.role,title:photo.title,source:photo.source
    });
    refreshProgress();
    showResult(photo,correct);
    byId('next-photo').focus({preventScroll:true});
  },{signal});
  byId('next-photo').addEventListener('click',() => {
    if (!graded || roundComplete) return;
    position++;draft='';saveRound();
    if (position < round.length) {renderPhoto(true);return;}
    finishRound();
  },{signal});
  byId('job-options').addEventListener('change',event=>{
    if(!graded&&event.target.name==='job'){draft=event.target.value;saveRound();}
  },{signal});
  restart.addEventListener('click',() => start({updateURL:true,moveFocus:true}),{signal});
  retryWrong.addEventListener('click',() => start({retry:true,updateURL:true,moveFocus:true}),{signal});
  progress.subscribe(refreshProgress,{signal});
  window.addEventListener('focus',refreshProgress,{signal});
  document.addEventListener('visibilitychange',() => {if (!document.hidden) refreshProgress();},{signal});
  signal.addEventListener('abort',() => {
    photoReady = false;++photoRequest;
    byId('job-photo').onload = null;byId('job-photo').onerror = null;
  },{once:true});
  load();
}
