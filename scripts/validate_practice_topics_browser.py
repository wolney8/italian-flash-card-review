#!/usr/bin/env python3
"""CI browser checks for topic discovery, explicit assessments and targeted retries.

Run in GitHub Actions. Fixtures use an isolated browser profile and a controlled
local calendar; learner actions still go through the visible controls.
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Event, Thread
from urllib.parse import parse_qs, urlencode, urlsplit
import json
import re
import shutil

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ARTIFACTS = ROOT / 'artifacts' / 'practice-topics'
COURSE_CARD_PATH = '/daily-verb-cards/cards.json'
COURSE_DATA_GATE = Event()
COURSE_DATA_REQUEST = Event()
COURSE_DATA_GATE.set()
INIT = """
if (location.protocol === 'http:' || location.protocol === 'https:') {
  localStorage.setItem('italianCourseLanguageV1', 'en');
  localStorage.setItem('italianAutoAdvanceV2', 'off');
  const RealDate = Date;
  const key = '__practiceTopicsClock';
  let now = Number(sessionStorage.getItem(key)) || RealDate.parse('2026-12-01T12:00:00+01:00');
  class PracticeDate extends RealDate {
    constructor(...args) { super(...(args.length ? args : [now])); }
    static now() { return now; }
  }
  window.Date = PracticeDate;
  window.__setPracticeClock = value => {
    now = Number(value); sessionStorage.setItem(key, String(now));
  };
  window.__advancePracticeClock = ms => {
    now += ms; sessionStorage.setItem(key, String(now));
  };
}
"""


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def do_GET(self):
        if urlsplit(self.path).path == COURSE_CARD_PATH:
            COURSE_DATA_REQUEST.set()
            if not COURSE_DATA_GATE.wait(30):
                self.send_error(504, 'CI course-data gate was not released')
                return
        super().do_GET()

    def end_headers(self):
        if urlsplit(self.path).path == COURSE_CARD_PATH:
            # The deterministic cold-navigation check must reach this server,
            # even after earlier real ratings loaded the same authored cards.
            self.send_header('Cache-Control', 'no-store')
        super().end_headers()


def query(page):
    return {key: values[-1] for key, values in parse_qs(urlsplit(page.url).query).items()}


def new_page(browser, width=1280):
    context = browser.new_context(
        viewport={'width': width, 'height': 1000},
        reduced_motion='reduce', timezone_id='Europe/Rome')
    context.add_init_script(INIT)
    page = context.new_page()
    page.set_default_timeout(20000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    return context, page, errors


def catalogue(page, base):
    page.goto(base + '/?page=today&tab=practice', wait_until='domcontentloaded')
    expect(page.locator('#practice-topics-view')).to_be_visible(timeout=60000)
    expect(page.locator('[data-practice-topic]')).to_have_count(16)
    expect(page.locator('[data-topic-progress] .practice-progress-track')).to_have_count(16, timeout=60000)


def topic_card(page, topic):
    return page.locator('[data-practice-topic="' + topic + '"]')


def progress_counts(scope, total, correct=0, wrong=0):
    expect(scope.locator('.practice-progress-counts b')).to_have_text(
        [str(correct), str(wrong), str(total - correct - wrong)])
    track = scope.locator('.practice-progress-track')
    expect(track).to_have_attribute('role', 'img')
    expect(track).to_have_attribute('aria-label', re.compile(r'\b' + str(total) + r'\b.*full topic'))
    colours = scope.evaluate("""node => {
      const find = selector => getComputedStyle(node.querySelector(selector)).backgroundColor;
      return {correct:find('.practice-progress-correct'),wrong:find('.practice-progress-wrong')};
    }""")
    assert colours['correct'] != colours['wrong'], 'Correct and retry segments have the same colour'
    red, green, blue = [float(part) for part in re.findall(r'[\d.]+', colours['wrong'])[:3]]
    assert red > green and red > blue, ('Retry progress must use the established red colour', colours)
    if wrong:
        width = scope.locator('.practice-progress-wrong').evaluate('node => node.getBoundingClientRect().width')
        assert width > 0, 'Retry entries have no visible progress segment'


def entries(page, topic):
    return page.evaluate('topic => ItalianPracticeProgress.entries(topic)', topic)


def no_overflow(page):
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 2'), 'Page overflows horizontally'


def current_daily(page):
    return page.evaluate("""async () => {
      const {dailyPracticeExercises} = await import('/study/practice-topic-catalogue.js?v=20261201topics1');
      const state = JSON.parse(localStorage.getItem('italianDailyPractice.v1'));
      const params = new URL(location.href).searchParams;
      let key = state.topic === 'verbs' ? ['verbs',state.group,state.verb].join(':') : state.topic;
      const focus = state.focus[state.topic] || 'all';
      if (focus !== 'all') key += ':' + focus;
      if (state.topic === 'verbs' && state.family !== 'all') key += ':family:' + state.family;
      if (params.get('retry') === 'wrong') key += ':retry:' + ItalianPracticeProgress.dayKey();
      const session = state.sessions[key];
      if (!session) throw Error('No current daily session: ' + key);
      return {key,session,question:dailyPracticeExercises(state.topic).find(q => q.id === session.ids[session.index])};
    }""")


def answer_daily(page, question, correct=True, value=None):
    if value is None:
        value = question['answer'] if correct else next(
            (choice for choice in question.get('choices', [])
             if choice not in [question['answer'], *question.get('answers', [])]),
            'not-an-Italian-answer')
    radios = page.locator('#exercise input[type=radio]')
    if radios.count():
        options = radios.evaluate_all('nodes => nodes.map(node => node.value)')
        assert value in options, (value, options)
        radios.nth(options.index(value)).check()
    else:
        page.locator('#exercise input[name=answer]').fill(value)
    page.locator('#exercise button[type=submit]').click()
    expect(page.locator('#exercise .feedback')).to_be_visible()
    if correct:
        expect(page.locator('#exercise .feedback.review')).to_have_count(0)
    else:
        expect(page.locator('#exercise .feedback.review')).to_be_visible()


def seed_daily(page, base, topic, ids):
    # An existing-session fixture chooses authored edge cases without altering
    # question data, answer checking or the new assessment ledger.
    page.evaluate("""({topic,ids}) => {
      const date = new Date();
      const day = Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000);
      localStorage.setItem('italianDailyPractice.v1',JSON.stringify({
        day,topic,group:'all',family:'all',verb:'all',focus:{[topic]:'all'},
        sessions:{[topic]:{round:0,ids,results:[],index:0,retry:false}}
      }));
    }""", {'topic': topic, 'ids': ids})
    page.goto(base + '/?' + urlencode({'page': 'today', 'tab': 'practice', 'topic': topic}),
              wait_until='domcontentloaded')
    expect(page.locator('#exercise input[name=answer]')).to_be_visible(timeout=60000)


def check_daily(browser, base):
    context, page, errors = new_page(browser)
    catalogue(page, base)
    expect(page.locator('.practice-primary-nav a')).to_have_count(2)
    expect(page.locator('#reference-links a')).to_have_count(10)
    assert page.locator('.practice-shortcuts').get_attribute('open') is None
    progress_counts(topic_card(page, 'daily:articles'), 70)
    topic_card(page, 'daily:articles').locator('[data-topic-start]').click()
    expect(page.locator('#practice-drill')).to_be_visible()
    first = current_daily(page)
    assert len(first['session']['ids']) == 8, 'Normal daily rounds should remain short'
    progress_counts(page.locator('#practice-daily-progress'), 70)
    assert not entries(page, 'daily:articles'), 'Opening a question counted as an attempt'
    answer_daily(page, first['question'], correct=False)
    wrong_id = first['question']['id']
    original = entries(page, 'daily:articles')
    assert len(original) == 1 and original[0]['id'] == wrong_id and original[0]['status'] == 'wrong'
    progress_counts(page.locator('#practice-daily-progress'), 70, wrong=1)
    page.reload(wait_until='domcontentloaded')
    expect(page.locator('#exercise .feedback.review')).to_be_visible(timeout=60000)
    assert entries(page, 'daily:articles') == original, 'Reload counted the same attempt twice'
    catalogue(page, base)
    progress_counts(topic_card(page, 'daily:articles'), 70, wrong=1)
    topic_card(page, 'daily:articles').locator('[data-topic-retry]').click()
    expect(page.locator('#practice-retry-notice')).to_be_visible()
    retry = current_daily(page)
    assert retry['session']['ids'] == [wrong_id], 'Retry includes questions that were not wrong'
    answer_daily(page, retry['question'])
    records = entries(page, 'daily:articles')
    assert len(records) == 1 and records[0]['status'] == 'correct', records
    progress_counts(page.locator('#practice-daily-progress'), 70, correct=1)
    page.locator('#exercise [data-action=next]').click()
    expect(page.locator('#exercise .question-title')).to_have_text('Retry round complete')
    catalogue(page, base)
    expect(topic_card(page, 'daily:articles').locator('[data-topic-retry]')).to_be_hidden()
    topic_card(page, 'daily:articles').locator('[data-topic-start]').click()
    # Continue returns to the original, incomplete round and its saved feedback.
    expect(page.locator('#exercise [data-action=next]')).to_be_visible()
    page.locator('#exercise [data-action=next]').click()
    second = current_daily(page)
    assert second['question']['id'] != wrong_id
    page.locator('#exercise [data-action=reveal]').click()
    expect(page.locator('#exercise .feedback.review')).to_be_visible()
    shown = next(row for row in entries(page, 'daily:articles') if row['id'] == second['question']['id'])
    assert shown['status'] == 'shown', shown
    progress_counts(page.locator('#practice-daily-progress'), 70, correct=1, wrong=1)
    page.reload(wait_until='domcontentloaded')
    expect(page.locator('#exercise .feedback.review')).to_be_visible(timeout=60000)
    progress_counts(page.locator('#practice-daily-progress'), 70, correct=1, wrong=1)
    page.locator('#practice-daily-progress [data-daily-practice]').click()
    assert current_daily(page)['session']['ids'] == [shown['id']], 'Shown answers must stay in the retry queue'

    # Crossing local midnight while a learner is still typing resets only today's
    # counters. Rome is already on 2 December while UTC is still 1 December.
    catalogue(page, base)
    topic_card(page, 'daily:noun-endings').locator('[data-topic-start]').click()
    answer_daily(page, current_daily(page)['question'], correct=False)
    page.locator('#exercise [data-action=next]').click()
    draft = page.locator('#exercise input[name=answer]')
    draft.fill('my unfinished answer')
    draft.evaluate('node => window.__midnightInput = node')
    progress_counts(page.locator('#practice-daily-progress'), 26, wrong=1)
    page.evaluate("""() => {
      __setPracticeClock(Date.parse('2026-12-01T23:59:50+01:00'));
      __advancePracticeClock(20000);
      window.dispatchEvent(new Event('focus'));
      document.dispatchEvent(new Event('visibilitychange'));
    }""")
    assert page.evaluate('ItalianPracticeProgress.dayKey()') == '2026-12-02'
    assert page.evaluate('new Date().toISOString().slice(0,10)') == '2026-12-01'
    progress_counts(page.locator('#practice-daily-progress'), 26)
    expect(draft).to_have_value('my unfinished answer')
    assert draft.evaluate('node => node === window.__midnightInput'), 'Midnight replaced the active answer field'
    assert not entries(page, 'daily:noun-endings')
    stored = page.evaluate("JSON.parse(localStorage.getItem('italianPracticeProgress.v1'))")
    assert 'daily:articles' in stored['days']['2026-12-01'], 'Midnight erased previous-day history'
    catalogue(page, base)
    progress_counts(topic_card(page, 'daily:articles'), 70)
    progress_counts(topic_card(page, 'daily:noun-endings'), 26)
    no_overflow(page)
    assert not errors, errors
    context.close()
    print('PASS daily topics: real wrong/correct/shown actions, unique progress, persisted retry and local midnight', flush=True)


def check_reference_routes(browser, base):
    context, page, errors = new_page(browser)
    expected = {
        'verb-endings': ('verbs', 'regular', 'ending', 'all'),
        'verb-forms': ('verbs', 'all', 'all', 'finire'),
        'articles': ('articles', 'all', 'all', 'all'),
        'in-the': ('prepositions', 'all', 'in', 'all'),
        'from-the': ('prepositions', 'all', 'from', 'all'),
        'noun-endings': ('noun-endings', 'all', 'all', 'all'),
        'sounds': ('sounds', 'all', 'all', 'all'),
        'spelling': ('spelling', 'all', 'all', 'all'),
        'useful-phrases': ('questions', 'all', 'all', 'all'),
        'numbers': None,
    }
    for reference, mapping in expected.items():
        params = {'page': 'today', 'tab': 'practice', 'reference': reference}
        if reference == 'verb-forms':
            params['verb'] = 'finire'
        page.goto(base + '/?' + urlencode(params), wait_until='domcontentloaded')
        expect(page.locator('#practice-reference-view')).to_be_visible(timeout=60000)
        cta = page.locator('[data-reference-practice="' + reference + '"]')
        expect(cta).to_have_text('Practise this topic')
        expect(cta).to_be_visible()
        cta.click()
        if mapping is None:
            expect(page.locator('#visual-activity')).to_have_value('numbers', timeout=60000)
            assert query(page).get('page') == 'visual-exercises'
        else:
            topic, group, focus, verb = mapping
            expect(page.locator('#practice-drill')).to_be_visible()
            params = query(page)
            for key, value in {'page': 'today', 'tab': 'practice', 'topic': topic,
                               'family': 'all', 'group': group, 'focus': focus, 'verb': verb}.items():
                assert params.get(key) == value, (reference, key, params)
            current = current_daily(page)
            assert current['question'], reference
            if reference == 'verb-forms':
                assert current['question']['verbName'] == 'finire'
            if reference == 'in-the':
                assert all(key.startswith('prepositions-in-') for key in current['session']['ids'])
            if reference == 'from-the':
                assert all(key.startswith(('prepositions-da-', 'prepositions-from-one-'))
                           for key in current['session']['ids'])
        no_overflow(page)

    page.goto(base + '/?page=today&tab=practice&reference=verb-forms&verb=finire', wait_until='domcontentloaded')
    select = page.locator('#practice-reference-verb')
    expect(select).to_have_value('finire', timeout=60000)
    page.reload(wait_until='domcontentloaded')
    expect(select).to_have_value('finire', timeout=60000)
    page.locator('[data-reference-random]').click()
    page.wait_for_function("document.querySelector('#practice-reference-verb').value !== 'finire'")
    changed = select.input_value()
    assert query(page)['verb'] == changed
    page.go_back(wait_until='domcontentloaded')
    expect(select).to_have_value('finire')
    page.go_forward(wait_until='domcontentloaded')
    expect(select).to_have_value(changed)
    for _ in range(5):
        previous = select.input_value()
        page.locator('[data-reference-random]').click()
        page.wait_for_function("previous => document.querySelector('#practice-reference-verb').value !== previous", arg=previous)
        assert query(page)['verb'] == select.input_value()
    selected = select.input_value()
    page.locator('[data-reference-practice=verb-forms]').click()
    expect(page.locator('#verb')).to_have_value(selected)
    assert current_daily(page)['question']['verbName'] == selected
    # Opening without an explicit verb resolves a real name in both the UI and URL.
    page.goto(base + '/?page=today&tab=practice&reference=verb-forms', wait_until='domcontentloaded')
    expect(select).to_be_visible(timeout=60000)
    assert select.input_value() in page.evaluate('ItalianDailyVerbs.verbs.map(verb => verb.name)')
    assert query(page)['verb'] == select.input_value()
    assert not errors, errors
    context.close()
    print('PASS references: all ten real CTAs, precise verb/filter routes, explicit deep links and no-repeat random history', flush=True)


def check_new_questions(browser, base):
    context, page, errors = new_page(browser, 390)
    catalogue(page, base)
    progress_counts(topic_card(page, 'daily:noun-endings'), 26)
    progress_counts(topic_card(page, 'daily:spelling'), 52)
    no_overflow(page)
    seed_daily(page, base, 'noun-endings', ['noun-endings-amica-to-plural', 'noun-endings-foto-to-plural'])
    answer_daily(page, current_daily(page)['question'], value='amiche')
    expect(page.locator('#exercise .feedback > p:first-child > .learning-it')).to_have_text('le amiche')
    expect(page.locator('#exercise .noun-spelling')).to_have_text('h')
    expect(page.locator('#exercise .noun-ending')).to_have_count(2)
    expect(page.locator('#exercise .noun-stem')).to_have_count(2)
    page.locator('#exercise [data-action=next]').click()
    answer_daily(page, current_daily(page)['question'], correct=False, value='foto')
    expect(page.locator('#exercise .feedback')).to_contain_text('le foto')
    page.locator('#practice-daily-progress [data-daily-practice]').click()
    retry = current_daily(page)
    assert retry['session']['ids'] == ['noun-endings-foto-to-plural']
    answer_daily(page, retry['question'], value='le foto')
    progress_counts(page.locator('#practice-daily-progress'), 26, correct=2)
    no_overflow(page)
    seed_daily(page, base, 'spelling', ['spelling-letter-v', 'spelling-code-r'])
    answer_daily(page, current_daily(page)['question'], value='vi')
    expect(page.locator('#exercise .reference-pron-ipa')).to_be_visible()
    expect(page.locator('#exercise .reference-pron-guide')).to_be_visible()
    page.locator('#exercise [data-action=next]').click()
    answer_daily(page, current_daily(page)['question'], value='Erre di Roma')
    expect(page.locator('#exercise .reference-pron-ipa')).to_be_visible()
    expect(page.locator('#exercise .feedback')).to_contain_text('Erre di Roma')
    progress_counts(page.locator('#practice-daily-progress'), 52, correct=2)
    no_overflow(page)
    assert not errors, errors
    context.close()
    print('PASS mobile recall: authored noun spellings, unchanged-noun articles, letter alternatives and phonetic feedback', flush=True)


def visual_tile(page, text):
    return page.locator('#visual-tiles .visual-tile').filter(
        has=page.locator('span', has_text=re.compile('^' + re.escape(text) + '$')))


def place_tile(page, word, target):
    visual_tile(page, word).click()
    page.locator('.visual-target').filter(
        has=page.locator('strong', has_text=re.compile('^' + re.escape(target) + '$'))).click()


def check_visual(browser, base):
    context, page, errors = new_page(browser)
    page.goto(base + '/?page=visual-exercises&activity=verbs&round=parlare', wait_until='domcontentloaded')
    expect(visual_tile(page, '-o')).to_be_visible(timeout=60000)
    total = page.evaluate("""async () => {
      const {getVisualItems} = await import('/study/visual-exercise-bank.js?v=20261201topics1');
      return getVisualItems('verbs').length;
    }""")
    assert total > 3, 'Visual progress denominator is only one round'
    progress_counts(page.locator('#visual-topic-progress'), total)
    anchor_id = visual_tile(page, '-iamo').get_attribute('data-item-id')
    wrong_ids = {visual_tile(page, ending).get_attribute('data-item-id') for ending in ['-o', '-i']}
    place_tile(page, '-o', 'tu parl…')
    place_tile(page, '-i', 'io parl…')
    place_tile(page, '-iamo', 'noi parl…')
    assert not entries(page, 'visual:verbs'), 'Moving a tile counted as a checked answer'
    page.locator('#visual-check').click()
    progress_counts(page.locator('#visual-topic-progress'), total, correct=1, wrong=2)
    initial = {row['id']: row for row in entries(page, 'visual:verbs')}
    assert set(initial) == wrong_ids | {anchor_id}
    assert all(initial[key]['status'] == 'wrong' for key in wrong_ids)
    page.evaluate('__advancePracticeClock(1000)')
    catalogue(page, base)
    topic_card(page, 'visual:verbs').locator('[data-topic-retry]').click()
    expect(page.locator('#visual-retry-title')).to_have_text('Retry today’s answers', timeout=60000)
    locked = page.locator('#visual-tiles .visual-tile[data-locked=true]')
    expect(locked).to_have_count(1)
    expect(locked).to_be_disabled()
    expect(locked).to_have_attribute('data-item-id', anchor_id)
    expect(locked).to_contain_text('Already correct')
    editable = page.locator('#visual-tiles .visual-tile:not([data-locked=true])')
    assert set(editable.evaluate_all('nodes => nodes.map(node => node.dataset.itemId)')) == wrong_ids
    place_tile(page, '-o', 'io parl…')
    place_tile(page, '-i', 'tu parl…')
    page.locator('#visual-check').click()
    progress_counts(page.locator('#visual-topic-progress'), total, correct=3)
    corrected = {row['id']: row for row in entries(page, 'visual:verbs')}
    assert len(corrected) == 3 and all(row['status'] == 'correct' for row in corrected.values())
    assert corrected[anchor_id] == initial[anchor_id], 'Retry re-assessed the fixed correct anchor'
    page.locator('#visual-next').click()
    expect(page.locator('#visual-retry-complete')).to_be_visible()
    expect(page.locator('.tile-panel')).to_be_hidden()

    page.goto(base + '/?page=visual-exercises&activity=verbs&round=lavorare', wait_until='domcontentloaded')
    expect(visual_tile(page, '-a')).to_be_visible(timeout=60000)
    shown_ids = set(page.locator('#visual-tiles .visual-tile').evaluate_all('nodes => nodes.map(node => node.dataset.itemId)'))
    expect(page.locator('#visual-skip')).to_be_disabled()
    page.evaluate('__advancePracticeClock(31000)')
    expect(page.locator('#visual-skip')).to_be_enabled()
    page.locator('#visual-skip').click()
    progress_counts(page.locator('#visual-topic-progress'), total, correct=3, wrong=3)
    assert all(row['status'] == 'shown' for row in entries(page, 'visual:verbs') if row['id'] in shown_ids)
    page.reload(wait_until='domcontentloaded')
    expect(page.locator('#visual-feedback')).to_contain_text('Skipped', timeout=60000)
    progress_counts(page.locator('#visual-topic-progress'), total, correct=3, wrong=3)
    no_overflow(page)
    assert not errors, errors
    context.close()
    print('PASS visual retry: per-tile IDs, fixed correct anchors, deduplicated correction and red shown answers', flush=True)


def current_photo(page):
    expect(page.locator('#job-choices')).to_have_js_property('disabled', False, timeout=60000)
    expect(page.locator('#photo-question')).to_be_visible()
    return urlsplit(page.locator('#job-photo').get_attribute('src')).path.rsplit('/', 1)[-1]


def check_photos(browser, base):
    context, page, errors = new_page(browser, 390)
    photos = {row['file']: row for row in json.loads((ROOT / 'study/job-photos/sources.json').read_text())}
    page.goto(base + '/?page=jobs-in-photos', wait_until='domcontentloaded')
    expect(page.locator('#photo-daily-progress')).to_be_visible(timeout=60000)
    assert not entries(page, 'photos:jobs')
    wrong_ids = set()
    for index in range(3):
        file = current_photo(page)
        expect(page.locator('#photo-count')).to_have_text('Photograph ' + str(index + 1) + ' of 3')
        role = photos[file]['role']
        values = page.locator('#job-options input[name=job]').evaluate_all('nodes => nodes.map(node => node.value)')
        chosen = next(value for value in values if value != role) if index < 2 else role
        if index < 2:
            wrong_ids.add(file)
        page.locator('#job-options input[name=job]').nth(values.index(chosen)).check()
        page.locator('#check-job').click()
        expect(page.locator('#job-feedback')).to_be_visible()
        page.locator('#next-photo').click()
    expect(page.locator('#photo-complete')).to_be_visible()
    progress_counts(page.locator('#photo-daily-progress'), 3, correct=1, wrong=2)
    page.locator('#retry-wrong-photos').click()
    seen = set()
    for index in range(2):
        file = current_photo(page)
        assert file in wrong_ids and file not in seen
        seen.add(file)
        expect(page.locator('#photo-count')).to_have_text('Photograph ' + str(index + 1) + ' of 2')
        values = page.locator('#job-options input[name=job]').evaluate_all('nodes => nodes.map(node => node.value)')
        page.locator('#job-options input[name=job]').nth(values.index(photos[file]['role'])).check()
        page.locator('#check-job').click()
        progress_counts(page.locator('#photo-daily-progress'), 3, correct=index + 2, wrong=1 - index)
        assert len(entries(page, 'photos:jobs')) == 3
        expect(page.locator('#photo-count')).to_have_text('Photograph ' + str(index + 1) + ' of 2')
        page.locator('#next-photo').click()
    assert seen == wrong_ids
    expect(page.locator('#photo-complete')).to_be_visible()
    page.goto(base + '/?page=jobs-in-photos&retry=wrong', wait_until='domcontentloaded')
    expect(page.locator('#photo-complete h2')).to_have_text('Nothing to retry', timeout=60000)
    progress_counts(page.locator('#photo-daily-progress'), 3, correct=3)
    no_overflow(page)
    assert not errors, errors
    context.close()

    # A missing photograph is an unavailable question, never a learner error.
    context, page, errors = new_page(browser, 390)
    page.route('**/study/job-photos/*.jpg', lambda route: route.fulfill(status=503, body='fixture unavailable'))
    page.goto(base + '/?page=jobs-in-photos', wait_until='domcontentloaded')
    expect(page.locator('#photo-state')).to_have_text('This photograph could not be loaded.', timeout=60000)
    expect(page.locator('#job-choices')).to_have_js_property('disabled', True)
    expect(page.locator('#job-options input[name=job]').first).to_be_disabled()
    assert not entries(page, 'photos:jobs'), 'An image failure created a wrong answer'
    assert not errors, errors
    context.close()
    print('PASS photos: real wrong/correct choices, fixed retry queue, empty state and failed-image protection', flush=True)


def flash_ready(page):
    expect(page.locator('.guided-card-host .review-card')).to_be_visible(timeout=60000)
    page.wait_for_function('window.ItalianFlashcards && window.ItalianFlashFlow')


def reveal_flash(page):
    card = page.locator('.guided-card-host .review-card')
    if 'show-answer' not in (card.get_attribute('class') or '').split():
        page.locator('[data-guide-flip]').click()
    expect(card).to_have_class(re.compile(r'\bshow-answer\b'))


def check_flashcards(browser, base):
    context, page, errors = new_page(browser)
    page.goto(base + '/?page=card&lesson=PRACTICE', wait_until='domcontentloaded')
    flash_ready(page)
    all_cards = page.evaluate("ItalianFlashcards.cardList('PRACTICE').map(card => ({key:card.key,deck:card.deck,lesson:card.lesson}))")
    assert len(all_cards) == 333 and len({card['key'] for card in all_cards}) == 333
    first = page.evaluate('ItalianFlashcards.currentCard()')
    reveal_flash(page)
    assert not entries(page, 'cards:verbs'), 'Revealing a card counted as successful recall'
    progress_counts(page.locator('.practice-flashcard-progress'), 333)
    page.locator('[data-guide-rate=again]').click()
    page.wait_for_function("key => ItalianPracticeProgress.entries('cards:verbs').some(row => row.id === key && row.status === 'wrong')", arg=first['key'])
    second_deck = next(card['deck'] for card in all_cards if card['deck'] != first['deck'])
    page.locator('#guidedSubdeckSelect').select_option(second_deck)
    flash_ready(page)
    second = page.evaluate('ItalianFlashcards.currentCard()')
    assert second['deck'] != first['deck']
    reveal_flash(page)
    page.locator('[data-guide-rate=unsure]').click()
    page.wait_for_function("ItalianPracticeProgress.entries('cards:verbs').length === 2")
    catalogue(page, base)
    progress_counts(topic_card(page, 'cards:verbs'), 333, wrong=2)
    # The real loader awaits this JSON route before marking its complete card
    # collection ready. Hold it until the ordinary shell and exported API exist.
    COURSE_DATA_REQUEST.clear()
    COURSE_DATA_GATE.clear()
    try:
        topic_card(page, 'cards:verbs').locator('[data-topic-retry]').click(no_wait_after=True)
        page.wait_for_function('window.ItalianFlashcards?.getState().practiceRetry === true')
        assert COURSE_DATA_REQUEST.wait(2), 'Cold navigation did not request the authored card data'
        assert page.evaluate('window.__COURSE_DATA_READY__ === true') is False
        # Daily Focus decorates through this same read-only API before the data
        # is ready. Reading must not persist a falsely empty retry snapshot.
        assert page.evaluate('ItalianFlashcards.currentCard()') is None
        assert page.evaluate("sessionStorage.getItem('italianPracticeCardRetry.v1')") is None
    finally:
        COURSE_DATA_GATE.set()
    flash_ready(page)
    state = page.evaluate('ItalianFlashcards.getState()')
    assert state['practiceRetry'] and state['reviewOnly'] and state['deck'] == ''
    assert state['retryRun'] and query(page)['retryRun'] == state['retryRun']
    queued = page.evaluate('ItalianFlashcards.activeCardList().map(card => card.key)')
    assert set(queued) == {first['key'], second['key']}, 'Daily card retry was restricted to one subdeck'
    # Recover a queue saved empty by an older early-loading renderer. The real
    # ledger still contains both wrong assessments, so no learner data is seeded.
    stale_token = 'ci-stale-empty'
    page.evaluate("""token => {
      const key = 'italianPracticeCardRetry.v1';
      const saved = JSON.parse(sessionStorage.getItem(key));
      saved.queues[token] = [];
      sessionStorage.setItem(key,JSON.stringify(saved));
    }""", stale_token)
    page.goto(base + '/?' + urlencode({'page': 'card', 'lesson': 'PRACTICE', 'retry': 'wrong',
                                      'retryRun': stale_token, 'card': '999'}), wait_until='domcontentloaded')
    flash_ready(page)
    recovered = page.evaluate('ItalianFlashcards.getState()')
    assert recovered['index'] == 0 and recovered['practiceRetry'] and recovered['deck'] == ''
    assert page.evaluate('ItalianFlashcards.activeCardList().map(card => card.key)') == queued
    saved_queue = page.evaluate("""token => JSON.parse(
      sessionStorage.getItem('italianPracticeCardRetry.v1')).queues[token]""", recovered['retryRun'])
    assert set(saved_queue) == set(queued), 'Empty-snapshot recovery was not persisted'
    rated = page.evaluate('ItalianFlashcards.currentCard().key')
    reveal_flash(page)
    assert len(entries(page, 'cards:verbs')) == 2
    page.locator('[data-guide-rate=known]').click()
    page.wait_for_function('key => ItalianFlashcards.currentCard()?.key !== key', arg=rated)
    assert page.evaluate('ItalianFlashcards.activeCardList().map(card => card.key)') == queued, 'Grading shrank the active retry snapshot'
    progress_counts(page.locator('.practice-flashcard-progress'), 333, correct=1, wrong=1)
    active_key = page.evaluate('ItalianFlashcards.currentCard().key')
    token = query(page)['retryRun']
    page.reload(wait_until='domcontentloaded')
    flash_ready(page)
    assert query(page)['retryRun'] == token
    assert page.evaluate('ItalianFlashcards.activeCardList().map(card => card.key)') == queued
    assert page.evaluate('ItalianFlashcards.currentCard().key') == active_key
    page.locator('[data-flow-flash-quit]').click()
    page.wait_for_function("ItalianFlashcards.getState().page === 'lessons'")
    saved = page.evaluate("JSON.parse(sessionStorage.getItem('italianGuidedResumeV1'))")
    assert saved['practiceRetry'] and saved['reviewOnly'] and saved['retryRun'] == token
    snapshot = page.evaluate("JSON.parse(localStorage.getItem('italianLearningResumeV2'))")
    assert 'italianPracticeCardRetry.v1' in snapshot['entries'], 'Saved continuation omitted the daily retry queue'
    page.goto(base + '/?page=home', wait_until='domcontentloaded')
    expect(page.locator('[data-guide-resume]')).to_be_visible(timeout=60000)
    page.locator('[data-guide-resume]').click()
    flash_ready(page)
    assert query(page)['retryRun'] == token
    assert page.evaluate('ItalianFlashcards.currentCard().key') == active_key
    assert page.evaluate('ItalianFlashcards.activeCardList().map(card => card.key)') == queued
    reveal_flash(page)
    page.locator('[data-guide-rate=known]').click()
    page.wait_for_function('ItalianFlashcards.getState().finished')
    results = entries(page, 'cards:verbs')
    assert len(results) == 2 and all(row['status'] == 'correct' for row in results)
    catalogue(page, base)
    progress_counts(topic_card(page, 'cards:verbs'), 333, correct=2)
    expect(topic_card(page, 'cards:verbs').locator('[data-topic-retry]')).to_be_hidden()
    no_overflow(page)
    assert not errors, errors
    context.close()
    print('PASS flashcards: 333 canonical IDs, self-assessment only, cold-load/stale-empty recovery, cross-deck retry and stable resumable snapshots', flush=True)


def main():
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=str(ROOT)))
    Thread(target=server.serve_forever, daemon=True).start()
    base = 'http://127.0.0.1:' + str(server.server_port)
    try:
        with sync_playwright() as playwright:
            executable = shutil.which('chromium') or shutil.which('chromium-browser')
            browser = playwright.chromium.launch(**({'executable_path': executable} if executable else {}))
            try:
                for check in (check_daily, check_reference_routes, check_new_questions,
                              check_visual, check_photos, check_flashcards):
                    try:
                        check(browser, base)
                    except Exception:
                        ARTIFACTS.mkdir(parents=True, exist_ok=True)
                        for index, context in enumerate(browser.contexts):
                            for tab, page in enumerate(context.pages):
                                try:
                                    page.screenshot(path=str(ARTIFACTS / f'{check.__name__}-{index}-{tab}.png'), full_page=True)
                                    (ARTIFACTS / f'{check.__name__}-{index}-{tab}.html').write_text(page.content())
                                    diagnostic = page.evaluate("""() => ({
                                      url:location.href,day:window.ItalianPracticeProgress?.dayKey(),
                                      dataReady:window.__COURSE_DATA_READY__,
                                      flashState:window.ItalianFlashcards?.getState(),
                                      canonicalCardCount:window.ItalianFlashcards?.cardList('PRACTICE').length,
                                      cardEntries:window.ItalianPracticeProgress?.entries('cards:verbs'),
                                      retrySnapshot:sessionStorage.getItem('italianPracticeCardRetry.v1'),
                                      savedResume:sessionStorage.getItem('italianGuidedResumeV1')
                                    })""")
                                    (ARTIFACTS / f'{check.__name__}-{index}-{tab}.json').write_text(
                                        json.dumps(diagnostic, indent=2, ensure_ascii=False))
                                except Exception:
                                    pass
                        raise
            finally:
                browser.close()
    finally:
        server.shutdown()
        server.server_close()


if __name__ == '__main__':
    main()
