import './visual-ui-locale.js?v=20261202practicequality1';
import './practice-content-locale.js?v=20261202practicequality1';
import {createVisualActivities, visualItemId, getVisualItems, createVisualRetryQueue, visualAssessmentRecords, visualRoundSummary, visualRoundOutcomes} from './visual-exercise-bank.js?v=20261202practicequality1';
import './practice-progress.js?v=20261201topics1';
import './practice-progress-view.js?v=20261201topics1';
import {createArticleRounds, ARTICLE_VARIANT_COUNT} from './visual-article-rounds.js?v=20261202practicequality1';
import {createSkipDeadline, normaliseSkipDeadline, remainingSkipSeconds, canSkip} from './visual-skip-policy.js?v=20261130review1';
import {renderRoundExamples, renderResultDetail} from './visual-result-review.js?v=20261202nav1';
import {escapeHTML as esc} from './grammar-reference-format.js?v=20261129stable1';
import {catalogueFiltersFromUrl,withCatalogueFilters} from './catalogue-filters.js?v=20261202filters1';

export function mountPractice(main, signal) {

  const get = id => main.querySelector('#visual-' + id);
  const verbs = window.ItalianDailyVerbs.verbs;
  const activities = createVisualActivities(0);
  const progress = window.ItalianPracticeProgress;
  const storeKey = 'italianVisualExercises.v1';
  let saved = {};
  try {
    const json = JSON.parse(sessionStorage.getItem(storeKey));
    if (json && typeof json === 'object' && !Array.isArray(json)) saved = json;
  } catch {}
  let activity;
  let stateKey;
  let scoped;
  let round;
  let state;
  let activeVariant = 0;
  let selected = null;
  let dragging = null;
  let tiles = [];
  let targets = [];
  let skipTimer = null;
  let readyAnnouncement = '';
  let helpKey = '';
  let retryMode = false, retryGroups = [], retryPosition = 0, retryDay = '', retryQueueKey = '', retryComplete = false;
  let retryIds = new Set(), retryAnchors = new Map();
  const panel = main.querySelector('.tile-panel');
  const topicContext = document.createElement('div');
  const topicsHref=esc(withCatalogueFilters('/?page=today&tab=practice',catalogueFiltersFromUrl(location.href)));
  topicContext.className = 'visual-topic-context';
  topicContext.innerHTML = '<a class="practice-topics-back" href="'+topicsHref+'">All practice topics</a>' +
    '<div id="visual-topic-progress"></div>' +
    '<section class="practice-retry-panel" id="visual-retry" aria-labelledby="visual-retry-title" hidden>' +
    '<h2 id="visual-retry-title">Retry today’s answers</h2><p id="visual-retry-count"></p>' +
    '<p id="visual-retry-help">Fixed matches keep the context in place. Only the tiles you are retrying count towards this check.</p>' +
    '<div id="visual-retry-complete" hidden><p id="visual-retry-result" role="status"></p>' +
    '<div class="controls"><button type="button" class="primary" id="visual-retry-again">Retry remaining matches</button>' +
    '<a href="'+topicsHref+'">Return to practice topics</a></div></div></section>';
  panel.before(topicContext);
  const roundProgress = document.createElement('div');
  roundProgress.id = 'visual-round-progress';
  roundProgress.className = 'practice-round-progress';
  get('tiles').before(roundProgress);
  const catalogue = new Map(Object.keys(activities).map(id => [id,getVisualItems(id).map(item => item.id)]));
  const save = () => {try {sessionStorage.setItem(storeKey,JSON.stringify(saved));} catch {}};
  const correctCount = () => round.tiles.filter((tile,i) => state.assignments[i] === tile.box).length;
  const questionKey = item => JSON.stringify([item.id,item.boxes,item.tiles.map(tile => [tile.text,tile.box,tile.answerText || ''])]);
  const validVariant = value => Number.isInteger(value) && value >= 0 && value < ARTICLE_VARIANT_COUNT;
  const itemId = index => visualItemId(activity,round,index);
  const isLocked = index => retryMode && retryAnchors.has(itemId(index));
  const assessedIndices = () => round.tiles.map((_,index) => index).filter(index => !isLocked(index));
  const assessedCorrectCount = () => assessedIndices().filter(index => state.assignments[index] === round.tiles[index].box).length;

  function useArticleVariant(variant, remember = true) {
    activeVariant = validVariant(variant) ? variant : 0;
    activities.articles = createArticleRounds(activeVariant);
    if (remember) saved.articleVariant = activeVariant;
  }
  function blank(index) {
    const item = activities[activity][index];
    return {index,assignments:item.tiles.map(() => -1),first:null,marked:false,finished:false,
      revealed:false,skipped:false,assisted:false,skipReadyAt:createSkipDeadline(),
      variant:activity === 'articles' ? activeVariant : 0,questionKey:questionKey(item),schema:2,
      checkedCorrect:[],progressDay:progress.dayKey(),roundResults:{}};
  }
  function updateProgress() {
    if (!activity || signal.aborted) return;
    get('topic-progress').innerHTML = window.ItalianPracticeProgressView.render(
      progress.summary('visual:' + activity,catalogue.get(activity)),{unit:'matches',label:'Today · overall'});
    if (round && state) roundProgress.innerHTML = window.ItalianPracticeProgressView.render(
      visualRoundSummary(activity,round,state,{indices:assessedIndices()}),
      {unit:'matches',label:'This round',scope:'round'});
    get('retry').hidden = !retryMode;
    if (!retryMode) return;
    const ids = retryGroups.flatMap(group => group.itemIds);
    const counts = progress.summary('visual:' + activity,ids);
    get('retry-count').textContent = ids.length + (ids.length === 1 ? ' match' : ' matches') +
      ' in this retry · ' + counts.correct + ' correct · ' + counts.wrong + ' still to retry.';
    get('retry-complete').hidden = !retryComplete;
    get('retry-help').hidden = retryComplete;
    get('retry-title').textContent = retryComplete ? 'Retry finished' : 'Retry today’s answers';
    if (retryComplete) {
      const remaining = progress.summary('visual:' + activity,catalogue.get(activity)).wrong;
      get('retry-result').textContent = retryDay !== progress.dayKey()
        ? 'A new day has started. Today’s progress begins with your next answer.'
        : remaining ? remaining + (remaining === 1 ? ' match still needs' : ' matches still need') +
          ' another try. Shown answers stay in the retry list until you answer them yourself.'
          : 'All of today’s checked matches in this topic are correct.';
      get('retry-again').hidden = !remaining;
    }
  }
  function recordAssessment(showing = false) {
    const today = progress.dayKey();
    const records = visualAssessmentRecords(activity,round,state,{indices:assessedIndices(),shown:showing,
      entries:progress.entries('visual:' + activity),day:today});
    if (!showing && !state.assisted) {
      state.checkedCorrect = assessedIndices().filter(index => state.assignments[index] === round.tiles[index].box);
      state.progressDay = today;
    }
    state.roundResults ||= {};
    for (const record of records) state.roundResults[record.id] = record.status;
    progress.recordMany('visual:' + activity,records);
  }
  function retryCurrentDay() {
    if (!retryMode || retryDay === progress.dayKey()) return true;
    completeRetry();
    return false;
  }
  function completeRetry() {
    stopSkipTimer();
    selected = null;dragging = null;
    retryComplete = true;
    panel.hidden = true;
    if (saved[retryQueueKey]) saved[retryQueueKey].complete = true;
    updateProgress();save();
  }
  function loadRetryGroup(position) {
    const pending = new Set(progress.wrongItems('visual:' + activity,catalogue.get(activity)).map(item => item.id));
    while (position < retryGroups.length && !retryGroups[position].itemIds.some(id => pending.has(id))) position++;
    retryPosition = position;
    if (saved[retryQueueKey]) saved[retryQueueKey].position = position;
    if (position >= retryGroups.length) {completeRetry();return;}
    const group = retryGroups[position];
    if (activity === 'articles') useArticleVariant(group.variant,false);
    const index = activities[activity].findIndex(item => item.id === group.roundId);
    round = activities[activity][index];
    retryIds = new Set(group.itemIds.filter(id => pending.has(id)));
    const known = new Set(progress.entries('visual:' + activity).filter(item => item.status === 'correct').map(item => item.id));
    retryAnchors = new Map(round.tiles.map((_,i) => [itemId(i),known.has(itemId(i))]).filter(([id]) => !retryIds.has(id)));
    stateKey = 'retry:' + retryDay + ':' + activity + ':' + group.roundId + ':' + group.variant;
    const previous = saved[stateKey];
    const valid = previous?.questionKey === questionKey(round) && Array.isArray(previous.assignments) &&
      previous.assignments.length === round.tiles.length && previous.assignments.every(value =>
        Number.isInteger(value) && value >= -1 && value < round.boxes.length);
    state = saved[stateKey] = valid ? {...previous,skipReadyAt:normaliseSkipDeadline(previous.skipReadyAt),
      assisted:Boolean(previous.assisted || previous.revealed)} : blank(index);
    state.firstTotal = Number.isInteger(state.firstTotal) && state.firstTotal > 0 && state.firstTotal <= round.tiles.length
      ? state.firstTotal : retryIds.size;
    if (!Number.isInteger(state.first) || state.first < 0 || state.first > state.firstTotal) state.first = null;
    round.tiles.forEach((tile,i) => {if (isLocked(i)) state.assignments[i] = tile.box;});
    panel.hidden = false;retryComplete = false;
    render();save();
  }
  function activateRetry(id, restart = false) {
    stopSkipTimer();
    activity = Object.hasOwn(activities,id) ? id : 'verbs';
    retryMode = true;retryComplete = false;scoped = false;
    retryDay = progress.dayKey();
    retryQueueKey = 'retryQueue:' + retryDay + ':' + activity;
    // Retry drafts are isolated from ordinary rounds and only belong to today.
    for (const key of Object.keys(saved)) {
      if (/^retry(?:Queue)?:/.test(key) && !key.startsWith('retry:' + retryDay + ':') && !key.startsWith('retryQueue:' + retryDay + ':')) delete saved[key];
    }
    const wrong = progress.wrongItems('visual:' + activity,catalogue.get(activity));
    const prior = saved[retryQueueKey];
    const validIds = new Set(catalogue.get(activity));
    const validPrior = prior?.schema === 1 && !prior.complete && Array.isArray(prior.groups) &&
      Number.isInteger(prior.position) && prior.position >= 0 && prior.position <= prior.groups.length &&
      prior.groups.every(group => typeof group.roundId === 'string' && validVariant(group.variant) &&
        Array.isArray(group.itemIds) && group.itemIds.length && group.itemIds.every(item => validIds.has(item)) &&
        createVisualRetryQueue(activity,group.itemIds.map(item => ({id:item,status:'wrong',meta:{variant:group.variant}})))
          .every(item => item.roundId === group.roundId && item.variant === group.variant));
    const priorIds = new Set(validPrior ? prior.groups.flatMap(group => group.itemIds) : []);
    if (!restart && validPrior && wrong.every(item => priorIds.has(item.id))) {
      retryGroups = prior.groups;
      retryPosition = prior.position;
    } else {
      for (const key of Object.keys(saved)) if (key.startsWith('retry:' + retryDay + ':' + activity + ':')) delete saved[key];
      retryGroups = createVisualRetryQueue(activity,wrong);
      retryPosition = 0;
      saved[retryQueueKey] = {schema:1,groups:retryGroups,position:0,complete:false};
    }
    get('activity').value = activity;
    loadRetryGroup(retryPosition);
  }
  function notify(message,style) {
    const feedback = get('feedback');
    feedback.textContent = message;
    feedback.dataset.state = style || '';
  }
  function completionMessage() {
    if (state.skipped) return 'Skipped. All answers are shown for review.';
    if (state.revealed) return 'Solution shown for review.';
    return state.assisted ? 'Correct after practising with the solution.' : 'Correct. All answers are in place.';
  }
  function showCompletion() {
    notify(completionMessage(),state.revealed || state.assisted ? 'review' : 'success');
  }
  function button(className) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = className;
    return el;
  }
  function stopSkipTimer() {
    if (skipTimer !== null) clearInterval(skipTimer);
    skipTimer = null;
  }
  function refreshSkip() {
    if (signal.aborted || !main.isConnected || !state || retryComplete) {stopSkipTimer();return;}
    if (!retryCurrentDay()) return;
    const seconds = remainingSkipSeconds(state.skipReadyAt);
    const available = canSkip(state);
    get('skip').disabled = !available;
    get('skip-control').hidden = state.finished;
    get('skip-help').hidden = state.finished;
    get('skip-countdown').textContent = available ? 'Ready to show all answers' :
      'Available in 0:' + String(seconds).padStart(2,'0');
    const announcement = stateKey + ':' + state.skipReadyAt;
    if (available && readyAnnouncement !== announcement) {
      get('skip-ready').textContent = 'Skip is now available. It shows every answer for review.';
      readyAnnouncement = announcement;
    }
    if (!available) get('skip-ready').textContent = '';
    if (state.finished || available) stopSkipTimer();
  }
  function startSkipTimer() {
    stopSkipTimer();
    refreshSkip();
    if (!signal.aborted && !retryComplete && !state.finished && !canSkip(state)) skipTimer = setInterval(refreshSkip,250);
  }
  function updateHelp() {
    const key = state.questionKey + ':' + state.finished;
    if (helpKey !== key) {
      get('hint').querySelector('summary').textContent = state.finished ? 'Examples' : 'Hint';
      get('hint-content').innerHTML = state.finished ? renderRoundExamples(round,activity,verbs) : '<p>' + esc(round.hint) + '</p>';
      helpKey = key;
    }
    const detail = get('result-detail');
    detail.innerHTML = renderResultDetail(round,activity,state,verbs);
    detail.hidden = !detail.innerHTML;
    detail.dataset.state = !state.finished ? 'retry' : state.revealed || state.assisted ? 'review' : 'success';
  }
  function update() {
    round.tiles.forEach((tile,i) => {
      const item = tiles[i], box = state.assignments[i];
      if (tile.answerMeaning && state.finished && !item.el.querySelector('.visual-word-meaning')) {
        const meaning = document.createElement('span');
        meaning.className = 'learning-gloss visual-word-meaning';
        meaning.lang = 'en-GB';meaning.textContent = tile.answerMeaning;
        item.status.before(meaning);
      }
      const locked = isLocked(i);
      item.el.draggable = !state.finished && !locked;
      item.el.disabled = state.finished || locked;
      item.el.dataset.locked = String(locked);
      item.el.setAttribute('aria-pressed',String(selected === i));
      item.el.dataset.placed = String(box >= 0);
      const result = locked ? retryAnchors.get(itemId(i)) ? 'right' : 'given' :
        state.revealed ? 'shown' : state.marked && box >= 0 ? (tile.box === box ? 'right' : 'wrong') : '';
      item.el.dataset.result = result;
      item.status.textContent = locked ? retryAnchors.get(itemId(i)) ? 'Already correct' : 'Given for context' : result === 'shown' ? 'Shown' : box < 0 ? '' :
        result === 'wrong' ? 'Check' : result === 'right' ? 'Correct' : 'Placed';
      const meaning = tile.meaning || (state.finished ? tile.answerMeaning : '');
      item.el.setAttribute('aria-label',tile.text + (meaning ? ', ' + meaning : '') + (box < 0 ? ', unplaced' : ', placed in ' + round.boxes[box]) +
        (result ? ', ' + item.status.textContent : ''));
    });
    targets.forEach(({el,value,review},i) => {
      const words = round.tiles.flatMap((tile,j) => state.assignments[j] === i
        ? [state.finished || isLocked(j) ? tile.answerText || tile.text : tile.text] : []);
      value.textContent = words.length ? words.join(' · ') : 'Empty';
      value.lang = words.length ? 'it' : 'en';
      el.dataset.empty = String(!words.length);
      el.disabled = state.finished || !round.many && round.tiles.some((tile,j) => isLocked(j) && tile.box === i);
      if (review) {
        review.hidden = !state.finished;
        review.innerHTML = state.finished ? round.rowReview[i] : '';
      }
    });
    get('score').hidden = state.first === null;
    get('score').textContent = state.first === null ? '' : (retryMode ? 'First retry check · ' : 'First check · ') +
      state.first + ' of ' + (retryMode ? state.firstTotal : round.tiles.length) + ' correct.';
    get('check').hidden = state.finished;
    get('next').hidden = !state.finished;
    get('next').textContent = retryMode ? retryPosition + 1 === retryGroups.length ? 'Finish retry' : 'Next retry round' :
      state.index + 1 === activities[activity].length ? 'Play again' : 'Next round';
    get('new-nouns').hidden = retryMode || activity !== 'articles' || !round.variesNouns || !state.finished;
    updateHelp();refreshSkip();updateProgress();
  }
  function select(i,keyboard) {
    if (state.finished || isLocked(i)) return;
    selected = selected === i ? null : i;
    update();
    notify(selected === null ? 'Selection cleared.' : 'Selected ' + round.tiles[i].text + '. Choose a box.');
    if (keyboard && selected !== null) targets.find(target => !target.el.disabled)?.el.focus({preventScroll:true});
  }
  function place(box) {
    if (state.finished) return;
    if (selected === null) {notify('Choose a tile first.');return;}
    const index = selected;
    let displaced = -1;
    if (!round.many) {
      displaced = state.assignments.findIndex((slot,i) => i !== index && slot === box);
      if (displaced >= 0 && isLocked(displaced)) {notify('That match stays fixed. Choose another box.');return;}
      if (displaced >= 0) state.assignments[displaced] = -1;
    }
    state.assignments[index] = box;
    state.checkedCorrect = (state.checkedCorrect || []).filter(i => state.assignments[i] === round.tiles[i].box);
    selected = null;
    state.marked = false;
    update();save();
    const remaining = displaced < 0 ? '' : ' ' + round.tiles[displaced].text + ' is available again.';
    notify(round.tiles[index].text + ' placed in ' + round.boxes[box] + '.' + remaining);
  }
  function render() {
    stopSkipTimer();
    const rounds = activities[activity];
    round = rounds[state.index];
    state.roundResults = visualRoundOutcomes(activity,round,state,{indices:assessedIndices()});
    selected = null;
    dragging = null;
    helpKey = '';
    get('activity').value = activity;
    get('count').textContent = retryMode ? 'Retry round ' + (retryPosition + 1) + ' of ' + retryGroups.length +
      ' · ' + retryIds.size + (retryIds.size === 1 ? ' match' : ' matches') : 'Round ' + (state.index + 1) + ' of ' + rounds.length;
    get('title').textContent = round.title;
    get('instruction').textContent = round.task;
    get('hint').open = false;
    get('tiles').replaceChildren();get('boxes').replaceChildren();
    tiles = round.tiles.map((tile,i) => {
      const el = button('visual-tile');
      el.dataset.itemId = itemId(i);
      const word = document.createElement('span');
      word.lang = 'it';word.textContent = tile.text;
      const status = document.createElement('small');
      el.append(word);
      if (tile.meaning) {
        const meaning = document.createElement('span');
        meaning.className = 'learning-gloss visual-word-meaning';
        meaning.lang = 'en-GB';meaning.textContent = tile.meaning;
        el.append(meaning);
      }
      el.append(status);
      el.addEventListener('click',event => select(i,event.detail === 0));
      el.addEventListener('dragstart',event => {
        if (state.finished || isLocked(i)) {event.preventDefault();return;}
        selected = i;dragging = i;update();
        event.dataTransfer.setData('text/plain',tile.text);
        event.dataTransfer.effectAllowed = 'move';
      });
      el.addEventListener('dragend',() => {dragging=null;targets.forEach(t => t.el.classList.remove('hover'));});
      return {el,status};
    });
    // Vary the visible order without changing stable saved tile identities.
    const displayed = tiles.map((_,i) => i).reverse();
    const shift = (state.index + 1 + (state.variant || 0)) % displayed.length;
    get('tiles').append(...displayed.slice(shift).concat(displayed.slice(0,shift)).map(i => tiles[i].el));
    targets = round.boxes.map((name,i) => {
      const row = document.createElement('div');
      row.className = 'visual-answer-row';
      const el = button('visual-target');
      const label = document.createElement('strong');
      label.lang = round.boxLang || 'en';label.textContent = name;
      const value = document.createElement('span');
      el.append(label,value);row.append(el);
      let review = null;
      if (round.rowReview?.[i]) {
        review = document.createElement('aside');
        review.className = 'visual-row-review';review.hidden = true;
        review.setAttribute('aria-label','Grammar for ' + name);
        row.append(review);
      }
      el.addEventListener('click',event => {
        const before = selected;
        place(i);
        if (before !== null && event.detail === 0) {
          const next = state.assignments.indexOf(-1);
          (next < 0 ? get('check') : tiles[next].el).focus({preventScroll:true});
        }
      });
      function acceptDrag(event) {
        if (dragging === null || state.finished) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
        el.classList.add('hover');
      }
      el.addEventListener('dragenter',acceptDrag);
      el.addEventListener('dragover',acceptDrag);
      el.addEventListener('dragleave',() => el.classList.remove('hover'));
      el.addEventListener('drop',event => {
        if (dragging === null || state.finished) return;
        event.preventDefault();el.classList.remove('hover');selected=dragging;dragging=null;place(i);
      });
      get('boxes').append(row);
      return {el,value,review};
    });
    update();startSkipTimer();
    if (state.finished) showCompletion();
    else if (state.marked) notify(assessedCorrectCount() + ' of ' + assessedIndices().length + ' correct. Move a tile marked “Check” and try again.','retry');
    else notify('');
  }
  function activate(id,roundId) {
    retryMode = false;retryComplete = false;retryIds = new Set();retryAnchors = new Map();panel.hidden = false;
    activity = Object.hasOwn(activities,id) ? id : 'verbs';
    const requested = activities[activity].findIndex(item => item.id === roundId);
    scoped = requested >= 0;
    stateKey = scoped ? activity + ':' + roundId : activity;
    const previous = saved[stateKey];
    if (activity === 'articles') useArticleVariant(validVariant(previous?.variant) ? previous.variant :
      previous ? 0 : validVariant(saved.articleVariant) ? saved.articleVariant : 0);
    const existing = previous && activities[activity][previous.index];
    const sameQuestion = existing && (previous.questionKey ? previous.questionKey === questionKey(existing) :
      !(activity === 'articles' && existing.id === 'singular-to-plural'));
    if (sameQuestion && (!scoped || previous.index === requested) && Array.isArray(previous.assignments) &&
        previous.assignments.length === existing.tiles.length && previous.assignments.every(i => Number.isInteger(i) && i >= -1 && i < existing.boxes.length)) {
      state = saved[stateKey] = {...previous,questionKey:questionKey(existing),schema:2,
        first:Number.isInteger(previous.first) && previous.first >= 0 && previous.first <= existing.tiles.length ? previous.first : null,
        skipped:Boolean(previous.skipped),assisted:Boolean(previous.assisted || previous.revealed),
        variant:activity === 'articles' ? activeVariant : 0,
        checkedCorrect:previous.progressDay === progress.dayKey() && Array.isArray(previous.checkedCorrect)
          ? previous.checkedCorrect.filter(i => Number.isInteger(i) && i >= 0 && i < existing.tiles.length) : [],
        skipReadyAt:normaliseSkipDeadline(previous.skipReadyAt)};
    } else {
      // If one task has changed, retain its position while starting its new wording cleanly.
      const index = scoped ? requested : existing ? previous.index : 0;
      state = saved[stateKey] = blank(index);
    }
    render();save();
  }
  get('activity').addEventListener('change',event => {
    const url = new URL(location.href);
    url.searchParams.set('activity',event.target.value);
    url.searchParams.delete('round');
    url.searchParams.delete('retry');
    history.pushState(null,'',url);
    activate(event.target.value);
  },{signal});
  function openFromAddress() {
    const query = new URL(location.href).searchParams;
    if (query.get('retry') === 'wrong') activateRetry(query.get('activity'));
    else activate(query.get('activity'),query.get('round'));
  }
  window.addEventListener('popstate',() => {
    if (new URL(location.href).searchParams.get('page') === 'visual-exercises') openFromAddress();
  },{signal});
  document.addEventListener('visibilitychange',refreshSkip,{signal});
  signal.addEventListener('abort',stopSkipTimer,{once:true});
  document.addEventListener('keydown',event => {
    if (event.key === 'Escape' && selected !== null) {
      const i = selected;selected=null;update();notify('Selection cleared.');tiles[i].el.focus({preventScroll:true});
    }
  },{signal});
  get('check').addEventListener('click',() => {
    if (!state || state.finished || retryComplete || !retryCurrentDay()) return;
    const left = state.assignments.filter(box => box < 0).length;
    if (left) {notify('Place ' + (left === 1 ? 'the last tile' : 'the remaining ' + left + ' tiles') + ' before checking.');return;}
    const right = assessedCorrectCount(), total = assessedIndices().length;
    if (state.first === null && !state.assisted) state.first = right;
    state.marked = true;
    state.finished = correctCount() === round.tiles.length;
    recordAssessment();
    selected = null;update();save();
    if (state.finished) {showCompletion();get('next').focus({preventScroll:true});}
    else notify(right + ' of ' + total + ' correct. Use the pattern below, then try the matches marked “Check”.','retry');
  },{signal});
  get('skip').addEventListener('click',() => {
    // The state check also guards keyboard/programmatic events while disabled.
    if (!state || retryComplete || !retryCurrentDay() || !canSkip(state)) return;
    recordAssessment(true);
    state.assignments = round.tiles.map(tile => tile.box);
    state.marked = false;state.finished = true;state.revealed = true;state.skipped = true;state.assisted = true;
    selected = null;dragging = null;
    update();save();showCompletion();get('next').focus({preventScroll:true});
  },{signal});
  get('reset').addEventListener('click',() => {
    if (!state || retryComplete || !retryCurrentDay()) return;
    const previous = state;
    state = saved[stateKey] = blank(previous.index);
    state.first = previous.first;
    state.roundResults = {...previous.roundResults};
    if (retryMode) {
      state.firstTotal = previous.firstTotal;
      round.tiles.forEach((tile,i) => {if (isLocked(i)) state.assignments[i] = tile.box;});
    }
    state.assisted = Boolean(previous.assisted || previous.revealed);
    if (!previous.finished) state.skipReadyAt = previous.skipReadyAt;
    render();save();notify('Tiles reset.');tiles.find(tile => !tile.el.disabled)?.el.focus({preventScroll:true});
  },{signal});
  get('new-nouns').addEventListener('click',() => {
    if (retryMode || activity !== 'articles' || !round.variesNouns || !state.finished) return;
    const index = state.index;
    useArticleVariant((activeVariant + 1) % ARTICLE_VARIANT_COUNT);
    state = saved[stateKey] = blank(index);
    render();save();notify('New nouns. Use the same pattern with these examples.');get('title').focus({preventScroll:true});
  },{signal});
  get('next').addEventListener('click',() => {
    if (!state || !state.finished || retryComplete || !retryCurrentDay()) return;
    if (retryMode) {
      loadRetryGroup(retryPosition + 1);
      (retryComplete ? get('retry-title') : get('title')).focus({preventScroll:true});
      return;
    }
    const next = (state.index + 1) % activities[activity].length;
    if (activity === 'articles' && next === 0) useArticleVariant((activeVariant + 1) % ARTICLE_VARIANT_COUNT);
    if (scoped) {
      const url = new URL(location.href);
      const nextId = activities[activity][next].id;
      url.searchParams.set('round',nextId);
      history.replaceState(null,'',url);
      const nextKey = activity + ':' + nextId;
      // A completed destination starts afresh on replay; an unfinished draft
      // still keeps its own nouns, placements and original skip deadline.
      if (saved[nextKey]?.finished) delete saved[nextKey];
      activate(activity,nextId);
    } else {
      state = saved[stateKey] = blank(next);
      render();
    }
    save();get('title').focus();
  },{signal});
  get('retry-title').tabIndex = -1;
  get('retry-again').addEventListener('click',() => activateRetry(activity,true),{signal});
  progress.subscribe(() => {
    if (retryMode && retryDay !== progress.dayKey()) completeRetry();
    else updateProgress();
  },{signal});
  openFromAddress();
}
