#!/usr/bin/env python3
"""Check timed visual practice, review feedback and saved drafts in CI browsers."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlencode
import json
import re
import shutil
import threading

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
STORE = 'italianVisualExercises.v1'
INIT = r"""
if (location.protocol === 'http:' || location.protocol === 'https:') {
  localStorage.setItem('italianCourseLanguageV1','en');
  localStorage.setItem('italianAutoAdvanceV2','off');
  const clockKey='__visualReviewClock';
  let now=Number(sessionStorage.getItem(clockKey)) || 1806537600000;
  Date.now=()=>now;
  window.__advanceVisualClock=ms=>{now+=ms;sessionStorage.setItem(clockKey,String(now));};
  const pending=new Map();
  window.__visualReviewTimers=pending;
  for(const [name,repeat] of [['setTimeout',false],['setInterval',true]]) {
    const original=window[name].bind(window);
    window[name]=(callback,delay,...args)=>{
      const visual=/visual-(?:exercises|skip-policy)\.js/.test(new Error().stack || '');
      if(!visual || typeof callback!=='function') return original(callback,delay,...args);
      let handle;
      const wrapped=(...values)=>{if(!repeat)pending.delete(handle);return callback(...values);};
      handle=original(wrapped,delay,...args);
      pending.set(handle,{name,delay});
      return handle;
    };
  }
  for(const name of ['clearTimeout','clearInterval']) {
    const original=window[name].bind(window);
    window[name]=handle=>{pending.delete(handle);return original(handle);};
  }
}
"""

# Independent answers for the first authored round of each activity.
FIRST_PAIRS = {
    'verbs': [('-o','io parl…'),('-i','tu parl…'),('-iamo','noi parl…')],
    'forms': [('sono','io / loro'),('sei','tu'),('è','lui / lei / Lei')],
    'numbers': [('zero','0'),('tre','3'),('sei','6'),('otto','8'),('dieci','10')],
    'sounds': [('ghiro','Hard sound'),('chiave','Hard sound'),('cena','Soft sound'),('giro','Soft sound')],
    'sentence': [('Noi','1. Subject'),('lavoriamo','2. Verb'),('in una scuola','3. Place')],
}
ARTICLE_IDS = ['definite','indefinite','plural-the','some-plural','singular-to-plural',
               'some-food','di','in','su','da','from-a']
ARTICLE_PAIRS = {
    'definite':[('telefono','il'),('libro','il'),('stivale','lo'),('macchina','la'),('porta','la'),('orologio','l’'),('isola','l’')],
    'indefinite':[('divano','un'),('aereo','un'),('specchio','uno'),('stadio','uno'),('sedia','una'),('cravatta','una'),('aula','un’'),('onda','un’')],
    'plural-the':[('telefoni','i'),('fiori','i'),('orologi','gli'),('stivali','gli'),('macchine','le'),('isole','le')],
    'some-plural':[('divani','dei'),('ponti','dei'),('aerei','degli'),('specchi','degli'),('cravatte','delle'),('aule','delle')],
    'singular-to-plural':[('telefono','i'),('fiore','i'),('albergo','gli'),('stivale','gli'),('nave','le'),('isola','le')],
    'some-food':[('pane','del'),('zucchero','dello'),('pasta','della'),('olio','dell’')],
    'di':[('della','di + la'),('dei','di + i'),('degli','di + gli'),('delle','di + le')],
    'in':[('nel','in + il'),('nella','in + la'),('negli','in + gli'),('nelle','in + le')],
    'su':[('sul','su + il'),('sulla','su + la'),('sull’','su + l’'),('sui','su + i')],
    'da':[('dal','da + il'),('dallo','da + lo'),('dalla','da + la'),('dagli','da + gli')],
    'from-a':[('da un negozio','from a shop'),('dal negozio','from the shop'),('da una scuola','from a school'),('dalla scuola','from the school')]
}
ARTICLE_LABELS = {
    'definite': [('masc','sing','definite'),('masc','sing','definite'),('fem','sing','definite'),('masc','fem','sing','definite')],
    'indefinite': [('masc','sing','indefinite'),('masc','sing','indefinite'),('fem','sing','indefinite'),('fem','sing','indefinite')],
    'plural-the': [('masc','plur','definite'),('masc','plur','definite'),('fem','plur','definite')],
    'some-plural': [('masc','plur','partitive'),('masc','plur','partitive'),('fem','plur','partitive')],
    'singular-to-plural': [('masc','sing','plur','definite'),('masc','sing','plur','definite'),('fem','sing','plur','definite')],
    'some-food': [('masc','sing','partitive'),('masc','sing','partitive'),('fem','sing','partitive'),('masc','sing','partitive')],
    'di': [('fem','sing','partitive'),('masc','plur','partitive'),('masc','plur','partitive'),('fem','plur','partitive')],
    'in': [('masc','sing','definite'),('fem','sing','definite'),('masc','plur','definite'),('fem','plur','definite')],
    'su': [('masc','sing','definite'),('fem','sing','definite'),('masc','fem','sing','definite'),('masc','plur','definite')],
    'da': [('masc','sing','definite'),('masc','sing','definite'),('fem','sing','definite'),('masc','plur','definite')],
    'from-a': [('masc','sing','indefinite'),('masc','sing','definite'),('fem','sing','indefinite'),('fem','sing','definite')]
}


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def no_overflow(page):
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 2'), 'Horizontal page overflow'


def state(page, key):
    return page.evaluate('(key)=>JSON.parse(sessionStorage.getItem("' + STORE + '") || "{}")[key]', key)


def advance(page, milliseconds):
    page.evaluate('ms=>window.__advanceVisualClock(ms)', milliseconds)


def open_activity(page, base, activity, round_id=None):
    params = {'page':'visual-exercises','activity':activity}
    if round_id:
        params['round'] = round_id
    page.goto(base + '/?' + urlencode(params), wait_until='domcontentloaded')
    expect(page.locator('#visual-activity')).to_have_value(activity, timeout=60000)
    expect(page.locator('.visual-tile').first).to_be_visible()
    expect(page.locator('#visual-reveal')).to_have_count(0)


def set_theme(page, theme):
    if page.locator('html').get_attribute('data-italian-theme') != theme:
        page.locator('.course-site-theme').click()
    expect(page.locator('html')).to_have_attribute('data-italian-theme', theme)


def tile(page, text):
    return page.locator('.visual-tile').filter(has=page.locator('span:first-child', has_text=re.compile('^' + re.escape(text) + '$')))


def target(page, text):
    return page.locator('.visual-target').filter(has=page.locator('strong', has_text=re.compile('^' + re.escape(text) + '$')))


def place(page, word, box, keyboard=False):
    word_button, box_button = tile(page, word), target(page, box)
    expect(word_button).to_have_count(1)
    expect(box_button).to_have_count(1)
    if keyboard:
        word_button.press('Enter')
        box_button.press('Enter')
    else:
        word_button.click()
        box_button.click()


def assert_no_review(page):
    assert page.locator('.visual-row-review:visible').count() == 0, 'A partial round disclosed grammar answers'
    expect(page.locator('#visual-hint summary')).to_have_text('Hint')


def assert_no_timers(page):
    assert page.evaluate('window.__visualReviewTimers.size') == 0, 'A finished or unmounted round retained a timer'


def assert_one_timer(page):
    assert page.evaluate('window.__visualReviewTimers.size') == 1, 'The active round needs exactly one countdown timer'


def assert_round_balance(page, correct, wrong, total):
    progress = page.locator('#visual-round-progress .practice-topic-progress')
    expect(progress).to_have_attribute('data-progress-scope', 'round')
    expect(progress).to_have_attribute('data-total', str(total))
    expect(progress).to_have_attribute('data-assessed', str(correct + wrong))
    assert progress.locator('.practice-progress-counts b').all_text_contents() == [str(correct), str(wrong)]
    expect(page.locator('.tile-panel #visual-round-progress')).to_be_visible()
    expect(page.locator('.tile-panel #visual-topic-progress')).to_have_count(0)
    expect(page.locator('#visual-topic-progress .practice-topic-progress')).to_have_attribute('data-progress-scope', 'topic')
    shares = progress.locator('.practice-progress-track').evaluate("el => ['--correct-width','--wrong-width'].map(name => parseFloat(el.style.getPropertyValue(name)))")
    expect(progress.locator('.practice-progress-centre, .practice-progress-knot')).to_have_count(0)
    expected = 100 * correct / (correct + wrong) if correct + wrong else 0
    expected_fill = 100 if correct + wrong else 0
    assert abs(shares[0] - expected) < 0.001 and abs(sum(shares) - expected_fill) < 0.001, 'Unstarted rounds must be uncoloured; assessed rounds must fill the bar'
    if not correct + wrong:
        expect(progress).to_contain_text('No answers yet')
        widths = progress.locator('.practice-progress-correct, .practice-progress-wrong').evaluate_all(
            'nodes => nodes.map(node => node.getBoundingClientRect().width)')
        assert all(width < .01 for width in widths), 'The unstarted round has a coloured progress segment'


def unlock_skip(page, key):
    current = state(page, key)
    remaining = current['skipReadyAt'] - page.evaluate('Date.now()')
    if remaining > 0:
        advance(page, remaining)
    expect(page.locator('#visual-skip')).to_be_enabled(timeout=5000)


def assert_examples(page):
    hint = page.locator('#visual-hint')
    expect(hint.locator('summary')).to_have_text('Examples')
    hint.locator('summary').click()
    assert len(hint.inner_text().removeprefix('Examples').strip()) > 12, 'Examples contains no useful model'
    assert hint.locator('#visual-hint-content p, #visual-hint-content li').count(), 'Completed example is empty'
    expect(page.locator('#visual-result-detail')).not_to_be_empty()


def check_six_skip_controls(page, base):
    for activity in ['verbs','forms','articles','numbers','sounds','sentence']:
        open_activity(page,base,activity)
        skip = page.locator('#visual-skip')
        expect(skip).to_be_visible()
        expect(skip).to_be_disabled()
        expect(page.locator('#visual-skip-countdown')).to_contain_text(re.compile(r'\b30\b'))
        assert_no_review(page)
        assert_one_timer(page)
        original = state(page, activity)
        assert original['first'] is None and not original['finished']
        assert_round_balance(page, 0, 0, len(original['assignments']))
        if activity in ['articles', 'sounds']:
            expect(page.locator('.visual-tile .visual-word-meaning')).to_have_count(len(original['assignments']))
        if activity == 'numbers':
            expect(page.locator('.visual-tile .visual-word-meaning')).to_have_count(0)
        if activity in ['verbs', 'forms']:
            expect(page.locator('#visual-instruction')).to_contain_text('to ')
        # A dispatched click must still meet the policy, even without native disabled-button protection.
        skip.evaluate("button=>button.dispatchEvent(new MouseEvent('click',{bubbles:true}))")
        assert not state(page,activity)['finished']
        expect(page.locator('#visual-next')).to_be_hidden()
        advance(page,29999)
        expect(page.locator('#visual-skip-countdown')).to_contain_text('0:01',timeout=5000)
        expect(skip).to_be_disabled()
        assert_no_review(page)
        advance(page,1)
        expect(skip).to_be_enabled(timeout=5000)
        skip.press('Enter')
        completed = state(page,activity)
        assert completed['finished'] and completed['revealed'] and completed['skipped']
        assert completed['first'] is None, 'Skipping awarded an earned score'
        assert completed['assisted']
        assert_round_balance(page, 0, len(completed['assignments']), len(completed['assignments']))
        if activity == 'numbers':
            expect(page.locator('.visual-tile .visual-word-meaning')).to_have_count(len(completed['assignments']))
            expect(tile(page, 'tre').locator('.visual-word-meaning')).to_have_text('three')
        expect(page.locator('#visual-feedback')).to_contain_text(re.compile('skipp',re.I))
        assert not page.locator('.visual-tile[data-result="right"]').count(), 'Skipped tiles were labelled earned correct answers'
        assert all(text.strip() != 'Correct' for text in page.locator('.visual-tile small').all_text_contents())
        expect(page.locator('#visual-check')).to_be_hidden()
        expect(page.locator('#visual-next')).to_be_visible()
        for word, box in FIRST_PAIRS.get(activity,[]):
            expect(target(page,box)).to_contain_text(word)
        assert_examples(page)
        assert_no_timers(page)
        no_overflow(page)


def check_score_and_restore(page, base):
    # Three correct on the first check stays three after a later correct answer.
    open_activity(page,base,'numbers','zero-ten')
    key='numbers:zero-ten'
    pairs=[('zero','0'),('tre','6'),('sei','3'),('otto','8'),('dieci','10')]
    for index,(word,box) in enumerate(pairs):
        place(page,word,box,keyboard=index==0)
    page.locator('#visual-check').click()
    first=state(page,key)
    assert first['first']==3 and first['marked'] and not first['finished']
    assert_round_balance(page,3,2,5)
    assert_no_review(page)
    expect(page.locator('#visual-skip')).to_be_disabled()
    expect(page.locator('#visual-score')).to_contain_text('3 of 5')
    expect(page.locator('#visual-result-detail')).not_to_be_empty()
    advance(page,9000)
    page.reload(wait_until='domcontentloaded')
    expect(page.locator('#visual-activity')).to_have_value('numbers',timeout=60000)
    restored=state(page,key)
    assert restored['assignments']==first['assignments'] and restored['first']==3
    assert restored['skipReadyAt']==first['skipReadyAt'], 'Reload restarted the wait'
    assert_round_balance(page,3,2,5)
    expect(page.locator('#visual-skip-countdown')).to_contain_text(re.compile(r'\b21\b'),timeout=5000)
    place(page,'tre','3')
    place(page,'sei','6')
    assert_round_balance(page,3,2,5)
    page.locator('#visual-check').click()
    solved=state(page,key)
    assert solved['first']==3 and solved['finished'] and not solved['revealed']
    assert not solved['assisted']
    assert_round_balance(page,5,0,5)
    expect(page.locator('#visual-score')).to_contain_text('3 of 5')
    assert_examples(page)
    assert_no_timers(page)

    # Resetting an unfinished round keeps its original deadline and score.
    page.locator('#visual-reset').click()
    reset=state(page,key)
    assert reset['first']==3 and not reset['finished']
    assert_round_balance(page,5,0,5)
    assert reset['skipReadyAt']==page.evaluate('Date.now()')+30000
    advance(page,7000)
    place(page,'zero','0')
    page.locator('#visual-reset').click()
    reset_again=state(page,key)
    assert reset_again['skipReadyAt']==reset['skipReadyAt']
    assert reset_again['first']==3 and all(value==-1 for value in reset_again['assignments'])
    expect(page.locator('#visual-skip-countdown')).to_contain_text(re.compile(r'\b23\b'),timeout=5000)
    assert_one_timer(page)
    unlock_skip(page,key)
    page.locator('#visual-skip').click()
    skipped=state(page,key)
    assert skipped['first']==3 and skipped['assisted'] and skipped['skipped']
    expect(page.locator('#visual-score')).to_contain_text('3 of 5')

    # An assisted reset remains practice, even when the learner then places everything correctly.
    open_activity(page,base,'numbers')
    assert state(page,'numbers')['first'] is None and state(page,'numbers')['assisted']
    page.locator('#visual-reset').click()
    assisted_reset=state(page,'numbers')
    assert assisted_reset['first'] is None and assisted_reset['assisted']
    for word,box in FIRST_PAIRS['numbers']:
        place(page,word,box)
    page.locator('#visual-check').click()
    assisted=state(page,'numbers')
    assert assisted['finished'] and assisted['first'] is None and assisted['assisted']
    expect(page.locator('#visual-feedback')).to_contain_text(re.compile('assist|practi|solution',re.I))
    expect(page.locator('#visual-feedback')).to_have_attribute('data-state','review')
    assert_no_timers(page)


def review_contrast(page):
    values=page.locator('.visual-row-review .gram, .visual-row-review .visual-start, #visual-result-detail .gram').evaluate_all(r"""elements=>{
      // Computed colour-mix() values can use unit sRGB channels rather than 0–255 RGB.
      // Normalise both serialisations before compositing; alpha remains on the 0–1 scale.
      const rgba=text=>{
        text=String(text).trim();
        if(text==='transparent')return [0,0,0,0];
        const srgb=text.match(/^color\(\s*srgb\s+([^)]*)\)$/i);
        const match=srgb || text.match(/^rgba?\(([^)]*)\)$/i);
        if(!match)throw new Error('Unsupported computed colour: '+text);
        const parts=match[1].replace(/,/g,' ').replace(/\//g,' ').trim().split(/\s+/);
        if(parts.length<3 || parts.length>4)throw new Error('Invalid computed colour: '+text);
        const component=(token,scale,maximum)=>{
          const percent=token.endsWith('%');
          const value=Number(percent?token.slice(0,-1):token);
          if(!Number.isFinite(value))throw new Error('Invalid colour channel: '+token);
          return Math.max(0,Math.min(maximum,value*(percent?maximum/100:scale)));
        };
        return [...parts.slice(0,3).map(token=>component(token,srgb?255:1,255)),
          parts.length===4?component(parts[3],1,1):1];
      };
      const blend=(fg,bg)=>fg.slice(0,3).map((value,index)=>value*(fg[3]??1)+bg[index]*(1-(fg[3]??1)));
      const luminance=rgb=>rgb.map(value=>{const c=value/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4;})
        .reduce((sum,value,index)=>sum+value*[.2126,.7152,.0722][index],0);
      const colourCases=[
        ['rgb(255, 128, 0)',[255,128,0,1]],
        ['rgba(255, 128, 0, 0.25)',[255,128,0,.25]],
        ['rgb(100% 50% 0% / 25%)',[255,127.5,0,.25]],
        ['color(srgb 1 0.5 0 / 0.25)',[255,127.5,0,.25]],
        ['color(srgb .2 .4 .6)',[51,102,153,1]],
        ['color(srgb 1e-1 0 1 / 50%)',[25.5,0,255,.5]],
        ['transparent',[0,0,0,0]]
      ];
      for(const [input,expected] of colourCases){
        const actual=rgba(input);
        if(actual.some((value,index)=>Math.abs(value-expected[index])>1e-9))
          throw new Error('Colour normalisation failed: '+input+' → '+actual);
      }
      const whiteRGB=luminance(rgba('rgb(255, 255, 255)').slice(0,3));
      const whiteSRGB=luminance(rgba('color(srgb 1 1 1)').slice(0,3));
      if(Math.abs(whiteRGB-1)>1e-9 || Math.abs(whiteSRGB-whiteRGB)>1e-9)
        throw new Error('RGB and sRGB luminance must use the same channel scale');
      const vars={masc:'masculine',fem:'feminine',sing:'singular',plur:'plural',definite:'definite',indefinite:'indefinite',partitive:'partitive'};
      return elements.filter(element=>element.getClientRects().length).map(element=>{
        let background=[255,255,255],ancestors=[];
        for(let node=element;node;node=node.parentElement)ancestors.unshift(node);
        for(const node of ancestors)background=blend(rgba(getComputedStyle(node).backgroundColor),background);
        const style=getComputedStyle(element),foreground=blend(rgba(style.color),background);
        const pair=[luminance(foreground),luminance(background)].sort((a,b)=>a-b);
        const category=Object.keys(vars).find(key=>element.classList.contains(key));
        let shared=true;
        if(category){
          const probe=document.createElement('span');probe.style.color='var(--semantic-'+vars[category]+')';
          element.parentElement.append(probe);shared=getComputedStyle(probe).color===style.color;probe.remove();
        }
        return {text:element.textContent,size:parseFloat(style.fontSize),ratio:(pair[1]+.05)/(pair[0]+.05),shared};
      });
    }""")
    assert values and all(value['ratio']>=4.5 for value in values), ('Grammar contrast',values)
    assert all(value['size']>=14 for value in values), ('Grammar below 14px',values)
    assert all(value['shared'] for value in values), ('Grammar no longer uses shared colours',values)


def check_article_reviews(page,base,width):
    for round_id in ARTICLE_IDS:
        open_activity(page,base,'articles',round_id)
        key='articles:'+round_id
        assert state(page,key)['variant']==0
        rows=page.locator('#visual-boxes > .visual-answer-row')
        expect(rows).to_have_count(len(ARTICLE_LABELS[round_id]))
        expect(page.locator('.visual-row-review .gram')).to_have_count(0)
        assert_no_review(page)
        page.evaluate('document.fonts.ready')
        first_box=rows.first.locator(':scope > .visual-target').bounding_box()
        for index,(word,box) in enumerate(ARTICLE_PAIRS[round_id]):
            actual_box='il' if round_id=='definite' and word=='stivale' else box
            place(page,word,actual_box,keyboard=index==0)
            assert_no_review(page)
        page.locator('#visual-check').click()
        if round_id=='definite':
            assert not state(page,key)['finished'] and state(page,key)['first']==6
            assert_no_review(page)
            expect(page.locator('.visual-row-review .gram')).to_have_count(0)
            expect(page.locator('#visual-result-detail')).to_contain_text('A pattern to try')
            assert page.locator('#visual-result-detail .visual-example').count()==1, 'A retry disclosed the complete answer key'
            expect(page.locator('#visual-result-detail')).to_contain_text('lo stivale')
            assert 'il telefono' not in page.locator('#visual-result-detail').inner_text(), 'Retry repeated an already-correct first tile'
            place(page,'stivale','lo')
            page.locator('#visual-check').click()
        solved=state(page,key)
        assert solved['finished'] and not solved['revealed'] and not solved['assisted']
        assert solved['first']==(6 if round_id=='definite' else len(ARTICLE_PAIRS[round_id]))
        expect(page.locator('#visual-result-detail')).to_contain_text('Why these answers work')
        assert page.locator('#visual-result-detail .visual-example').count()>=2
        assert_examples(page)
        for index,classes in enumerate(ARTICLE_LABELS[round_id]):
            row=rows.nth(index)
            expect(row.locator(':scope > .visual-target')).to_have_count(1)
            review=row.locator(':scope > aside.visual-row-review')
            expect(review).to_be_visible()
            expect(row.locator('button aside')).to_have_count(0)
            for class_name in classes:
                assert review.locator('.gram.'+class_name).count(), (round_id,index,class_name)
            button_box=row.locator('.visual-target').bounding_box()
            review_box=review.bounding_box()
            if width>=1280:
                assert review_box['x']>=button_box['x']+button_box['width']-2, 'Desktop grammar is not beside its answer'
            else:
                assert review_box['y']>=button_box['y']+button_box['height']-2, 'Mobile grammar overlaps the answer'
        finished_box=rows.first.locator('.visual-target').bounding_box()
        assert abs(finished_box['width']-first_box['width'])<=2, 'Revealing grammar changed the answer column width'
        if round_id=='singular-to-plural':
            assert page.locator('.visual-target strong').all_text_contents()==['i','gli','le']
            expect(target(page,'i').locator('span')).to_have_text('telefoni · fiori')
            expect(target(page,'gli').locator('span')).to_have_text('alberghi · stivali')
            expect(target(page,'le').locator('span')).to_have_text('navi · isole')
            assert 'i telefono' not in page.locator('#visual-hint-content').inner_text()
        if round_id=='su':
            expect(rows.nth(2).locator('.visual-row-review')).to_contain_text('masculine or feminine')
        for theme in ['light','dark']:
            set_theme(page,theme)
            review_contrast(page)
            no_overflow(page)
            assert state(page,key)==solved, 'Changing the theme altered practice results'
        assert_no_timers(page)


def check_article_variants(page,base):
    open_activity(page,base,'articles','definite')
    key='articles:definite'
    untouched=state(page,'numbers:zero-ten')
    variants=[
        [('letto','il'),('tavolo','il'),('zaino','lo'),('sedia','la'),('scuola','la'),('albero','l’'),('amica','l’')],
        [('ponte','il'),('sapone','il'),('specchio','lo'),('casa','la'),('notte','la'),('amico','l’'),('aula','l’')],
        [('divano','il'),('fiore','il'),('studente','lo'),('nave','la'),('torre','la'),('albergo','l’'),('onda','l’')],
        [('parco','il'),('negozio','il'),('studio','lo'),('banca','la'),('cravatta','la'),('ufficio','l’'),('acqua','l’')],
        [('tavolo','il'),('sapone','il'),('stadio','lo'),('pasta','la'),('mela','la'),('aereo','l’'),('aula','l’')]
    ]
    previous=page.locator('.visual-tile > span:first-child').all_text_contents()
    for variant,pairs in enumerate(variants,start=1):
        expect(page.locator('#visual-new-nouns')).to_be_visible()
        page.locator('#visual-new-nouns').click()
        fresh=state(page,key)
        assert fresh['variant']==variant and fresh['first'] is None and not fresh['assisted']
        assert_round_balance(page,0,0,7)
        assert fresh['skipReadyAt']==page.evaluate('Date.now()')+30000
        expect(page.locator('#visual-new-nouns')).to_be_hidden()
        expect(page.locator('#visual-skip')).to_be_disabled()
        current=page.locator('.visual-tile > span:first-child').all_text_contents()
        assert sorted(current)==sorted(word for word,_ in pairs) and sorted(current)!=sorted(previous)
        assert_no_review(page)
        place(page,*pairs[0])
        advance(page,9000)
        draft=state(page,key)
        page.reload(wait_until='domcontentloaded')
        expect(page.locator('#visual-activity')).to_have_value('articles',timeout=60000)
        restored=state(page,key)
        assert restored['variant']==variant and restored['assignments']==draft['assignments']
        assert restored['questionKey']==draft['questionKey'] and restored['skipReadyAt']==fresh['skipReadyAt']
        assert page.locator('.visual-tile > span:first-child').all_text_contents()==current
        page.locator('#visual-reset').click()
        assert state(page,key)['variant']==variant and state(page,key)['skipReadyAt']==fresh['skipReadyAt']
        assert page.locator('.visual-tile > span:first-child').all_text_contents()==current, 'Reset changed the exercise vocabulary'
        for word,box in pairs:
            place(page,word,box)
        page.locator('#visual-check').click()
        assert state(page,key)['finished'] and state(page,key)['first']==7
        assert_examples(page)
        previous=current
    page.locator('#visual-new-nouns').click()
    assert state(page,key)['variant']==0 and state(page,key)['first'] is None
    assert sorted(page.locator('.visual-tile > span:first-child').all_text_contents())==sorted(word for word,_ in ARTICLE_PAIRS['definite'])
    assert state(page,'numbers:zero-ten')==untouched, 'Changing article vocabulary rewrote another activity'
    assert_one_timer(page)


def check_fresh_full_run(page,base):
    # The ordinary Next/Play again path also rotates vocabulary; it does not depend on the new-nouns button.
    open_activity(page,base,'articles')
    assert state(page,'articles')['index']==0 and state(page,'articles')['finished']
    for round_id in ARTICLE_IDS[1:]:
        page.locator('#visual-next').click()
        expect(page.locator('#visual-hint summary')).to_have_text('Hint')
        for word,box in ARTICLE_PAIRS[round_id]:
            place(page,word,box)
        page.locator('#visual-check').click()
        assert state(page,'articles')['finished']
    expect(page.locator('#visual-next')).to_have_text('Play again')
    page.locator('#visual-next').click()
    fresh=state(page,'articles')
    assert fresh['index']==0 and fresh['variant']==1 and fresh['first'] is None and not fresh['finished']
    assert fresh['skipReadyAt']==page.evaluate('Date.now()')+30000
    assert 'letto' in page.locator('.visual-tile > span:first-child').all_text_contents()
    expect(page.locator('#visual-skip')).to_be_disabled()
    assert_one_timer(page)


def check_scoped_replay(page,base):
    # Next must not reopen a completed destination and silently skip its practice opportunity.
    open_activity(page,base,'articles','definite')
    assert state(page,'articles:definite')['variant']==0
    for word,box in ARTICLE_PAIRS['definite']:
        place(page,word,box)
    page.locator('#visual-check').click()
    page.locator('#visual-new-nouns').click()
    for word,box in [('letto','il'),('tavolo','il'),('zaino','lo'),('sedia','la'),('scuola','la'),('albero','l’'),('amica','l’')]:
        place(page,word,box)
    page.locator('#visual-check').click()
    old=state(page,'articles:indefinite')
    assert old['finished'] and old['variant']==0
    advance(page,1000)
    page.locator('#visual-next').click()
    expect(page.locator('#visual-title')).to_contain_text('“a” or “an”')
    fresh=state(page,'articles:indefinite')
    assert fresh['variant']==1 and fresh['first'] is None and not fresh['finished']
    assert all(slot==-1 for slot in fresh['assignments'])
    assert fresh['skipReadyAt']==page.evaluate('Date.now()')+30000
    assert fresh['skipReadyAt']>old['skipReadyAt']
    assert sorted(page.locator('.visual-tile > span:first-child').all_text_contents())==sorted(
        ['libro','albero','zaino','studente','scuola','torre','amica','isola'])
    expect(page.locator('#visual-skip')).to_be_disabled()
    assert_no_review(page)
    assert_one_timer(page)

    # The corresponding unfinished destination is a real saved draft, so it must survive.
    place(page,'libro','un')
    advance(page,6000)
    draft=state(page,'articles:indefinite')
    open_activity(page,base,'articles','definite')
    assert state(page,'articles:definite')['finished']
    page.locator('#visual-next').click()
    restored=state(page,'articles:indefinite')
    assert restored['assignments']==draft['assignments']
    assert restored['variant']==draft['variant'] and restored['skipReadyAt']==draft['skipReadyAt']
    expect(page.locator('#visual-skip-countdown')).to_contain_text('0:24',timeout=5000)
    expect(tile(page,'libro')).to_have_attribute('data-placed','true')
    assert_one_timer(page)


def header_link(page, name):
    header=page.locator('.course-site-header')
    menu=header.locator('.course-site-menu')
    if menu.is_visible() and menu.get_attribute('aria-expanded')!='true':
        menu.click()
    return header.get_by_role('link',name=name,exact=True)


def check_activity_timers_and_unmount(page,base):
    open_activity(page,base,'forms','chiamarsi')
    key='forms:chiamarsi'
    original=state(page,key)
    place(page,'mi chiamo','io')
    advance(page,7000)
    page.locator('#visual-activity').select_option('sounds')
    expect(page.locator('#visual-activity')).to_have_value('sounds')
    # This activity was completed in the earlier smoke check; a reset starts a new wait.
    page.locator('#visual-reset').click()
    second=state(page,'sounds')
    assert second['skipReadyAt']==page.evaluate('Date.now()')+30000
    assert_one_timer(page)
    advance(page,5000)
    page.go_back()
    expect(page.locator('#visual-activity')).to_have_value('forms')
    resumed=state(page,key)
    assert resumed['skipReadyAt']==original['skipReadyAt']
    assert resumed['assignments'][0]==0
    expect(page.locator('#visual-skip-countdown')).to_contain_text(re.compile(r'\b18\b'),timeout=5000)
    assert_one_timer(page)
    page.go_forward()
    expect(page.locator('#visual-activity')).to_have_value('sounds')
    assert state(page,'sounds')['skipReadyAt']==second['skipReadyAt']
    expect(page.locator('#visual-skip-countdown')).to_contain_text(re.compile(r'\b25\b'),timeout=5000)
    assert_one_timer(page)
    page.go_back()
    expect(page.locator('#visual-activity')).to_have_value('forms')
    unlock_skip(page,key)
    page.locator('#visual-skip').click()
    page.locator('#visual-next').click()
    next_state=state(page,'forms:venire')
    assert next_state['first'] is None and not next_state['finished']
    assert next_state['skipReadyAt']==page.evaluate('Date.now()')+30000
    expect(page.locator('#visual-skip')).to_be_disabled()
    assert_one_timer(page)
    # A same-document route change must release timers; a page reload would hide this leak.
    document_id=page.evaluate('window.__visualReviewDocumentId=Math.random()')
    header_link(page,'Today').click()
    expect(page.locator('#visual-activity')).to_have_count(0)
    assert page.evaluate('window.__visualReviewDocumentId')==document_id, 'Unmount check unexpectedly loaded a different document'
    assert_no_timers(page)
    advance(page,60000)
    assert_no_timers(page)


def main():
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    base='http://127.0.0.1:'+str(server.server_port)
    try:
        with sync_playwright() as playwright:
            browser=playwright.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'),
                headless=True,args=['--no-sandbox'])
            for width in [1280,390]:
                context=browser.new_context(viewport={'width':width,'height':850},reduced_motion='reduce')
                context.add_init_script(INIT)
                page=context.new_page()
                page.set_default_timeout(15000)
                errors=[]
                page.on('pageerror',lambda error:errors.append(str(error)))
                check_six_skip_controls(page,base)
                check_score_and_restore(page,base)
                check_article_reviews(page,base,width)
                check_article_variants(page,base)
                if width==1280:
                    check_fresh_full_run(page,base)
                check_scoped_replay(page,base)
                check_activity_timers_and_unmount(page,base)
                assert not errors, 'Page errors: '+json.dumps(errors)
                context.close()
            browser.close()
    finally:
        server.shutdown()
    print('PASS Visual review: all six 30-second Skip controls; keyboard use; earned versus assisted results; first-check scores; all 11 article reviews; three changing noun sets and full-run rotation; saved drafts/vocabulary/deadlines; desktop/mobile layout and shared light/dark grammar colours; reset/activity timing and unmount cleanup.')


if __name__=='__main__':
    main()
