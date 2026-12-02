#!/usr/bin/env python3
"""Today navigation, previous URLs, and Lesson 9 source-backed content in a real browser."""
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from pathlib import Path
from urllib.parse import urlsplit,parse_qs
import threading,shutil
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
srv=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT)))
threading.Thread(target=srv.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(srv.server_port)
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'),headless=True,args=['--no-sandbox'])
  for width in [1180,390]:
   context=browser.new_context(viewport={'width':width,'height':850},reduced_motion='reduce')
   page=context.new_page()
   errors=[]
   page.on('pageerror',lambda e:errors.append(str(e)))
   page.goto(base+'/?page=today',timeout=60000)
   expect(page.locator('[data-today-nav=focus]')).to_have_attribute('aria-current','page')
   page.locator('#focusTimeTitle').wait_for(timeout=60000)
   if width==1180:
    expect(page.locator('#courseSiteNavigation a')).to_have_count(4)
    labels=page.locator('#courseSiteNavigation a').all_inner_texts()
    assert labels==['Home','Today','Lessons','Study Sheets'],labels
    comment=page.locator('.course-site-comment')
    assert comment.locator('svg').count()==1
    assert comment.locator('svg path').count()==1,'Comments icon must have no cross-line'
   page.locator('#todayPracticeTab').click()
   expect(page.locator('[data-today-nav=topics]')).to_have_attribute('aria-current','page')
   expect(page).to_have_url(base+'/?page=today&tab=practice')
   expect(page.locator('#practice-topics-view')).to_be_visible(timeout=60000)
   expect(page.locator('[data-practice-topic]')).to_have_count(17)
   expect(page.locator('.today-navigation a')).to_have_count(3)
   expect(page.locator('.practice-sidebar')).to_be_hidden()
   assert page.locator('.study-tag-key').get_attribute('open') is None
   expect(page.locator('[data-practice-topic="daily:articles"] .study-semester-label .editorial-label-main')).to_have_text('Semester 1')
   expect(page.locator('[data-practice-topic="daily:articles"] .study-tag-course')).to_have_text(['L2','L4–6'])
   assert page.locator('.practice-shortcuts').get_attribute('open') is None
   page.locator('[data-practice-topic="daily:verbs"] [data-topic-start]').click()
   page.locator('#exercise .panel').wait_for(timeout=60000)
   assert page.locator('#overview').get_attribute('open') is None
   page.locator('#overview > summary').click()
   assert page.locator('#overview').get_attribute('open') is not None
   assert page.locator('#overview .conj-matrix').count()==1
   expect(page.locator('#overview .conj-matrix tbody tr')).to_have_count(6)
   for row in page.locator('#overview .conj-matrix tbody tr').all():
    expect(row).to_be_visible()
   assert page.locator('#overview .conj-plural').count()==0
   expect(page.locator('#todayReferenceTab')).to_be_visible()
   page.locator('#ref-title').click()
   assert page.locator('#reference').get_attribute('open') is not None
   if page.locator('#exercise input[type=radio]').count():
    page.locator('#exercise input[type=radio]').first.check()
   else:
    page.locator('#exercise input[name=answer]').fill('errore')
   page.locator('#exercise button[type=submit]').click()
   page.locator('#exercise [data-action=next]').wait_for(timeout=10000)
   page.locator('#exercise [data-action=next]').click()
   assert page.locator('#reference').get_attribute('open') is not None
   page.locator('#todayFocusTab').click()
   page.locator('#focusTimeTitle').wait_for(timeout=60000)
   expect(page.locator('[data-today-nav=focus]')).to_have_attribute('aria-current','page')
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2'),'Today overflows at '+str(width)
   context.close()
  context=browser.new_context(viewport={'width':1280,'height':900},reduced_motion='reduce')
  page=context.new_page()
  page.goto(base+'/?page=daily-practice',timeout=60000)
  page.wait_for_url('**/?page=today&tab=practice',timeout=20000)
  expect(page.locator('#practice-topics-view')).to_be_visible(timeout=60000)
  conversation=page.locator('[data-practice-topic="daily:conversation-reading"]')
  expect(conversation).to_be_visible()
  expect(conversation.locator('.practice-topic-progress')).to_have_attribute('data-total','14')
  conversation.locator('[data-topic-start]').click()
  page.locator('#exercise .panel').wait_for(timeout=60000)
  question=page.evaluate('''() => {
    const state=JSON.parse(localStorage.getItem('italianDailyPractice.v1'));
    const session=state.sessions['conversation-reading'];
    return ItalianSelfContainedPractice.exercises().find(question=>question.id===session.ids[session.index]);
  }''')
  assert question and question['id'].startswith('scp-'),'The practice route must use the shared supplementary questions'
  if question.get('choices'):
   options=page.locator('#exercise input[type=radio]')
   values=options.evaluate_all('nodes=>nodes.map(node=>node.value)')
   options.nth(values.index(question['answer'])).check()
  else:
   page.locator('#exercise input[name=answer]').fill(question['answer'])
  page.locator('#exercise button[type=submit]').click()
  expect(page.locator('#exercise .feedback')).to_be_visible()
  expect(page.locator('#exercise .feedback.review')).to_have_count(0)
  assert page.evaluate('(id)=>ItalianPracticeProgress.entries("daily:conversation-reading").some(row=>row.id===id&&row.status==="correct")',question['id'])
  page.goto(base+'/?page=today&tab=practice',timeout=60000)
  expect(page.locator('#practice-topics-view')).to_be_visible(timeout=60000)
  page.locator('[data-practice-topic="daily:verbs"] [data-topic-start]').click()
  page.locator('#exercise .panel').wait_for(timeout=60000)
  page.goto(base+'/?page=card&lesson=L9',timeout=60000)
  page.locator('.guided-card-host .review-card').wait_for(timeout=60000)
  assert page.evaluate("ItalianFlashcards.cardList('L9').length")==22
  expect(page.locator('.guided-card-host .review-card')).to_have_attribute('data-lesson','L9')
  page.goto(base+'/study/study-sheets.html?mode=learn&browse=lesson&lesson=L9',timeout=60000)
  page.locator('.library-lesson-detail').wait_for(timeout=60000)
  assert page.locator('[data-library-lesson=L9]').count()==1
  expect(page.locator('.library-homework, .library-homework-disclosure, [data-homework-item]')).to_have_count(0)
  worksheet=page.locator('.library-lesson-detail .library-card-primary[href*="sheet=l9-ere-class"]')
  expect(worksheet).to_be_visible()
  worksheet.click()
  page.locator('.quiz-question:not([hidden])').wait_for(timeout=60000)
  assert parse_qs(urlsplit(page.url).query)['lesson']==['L9']
  assert page.evaluate('ItalianStudyContext.set.id')=='l9-ere-class'
  assert page.evaluate('ItalianGuidedStudy.getState().step')=='practise'
  assert page.locator('.quiz-question:not([hidden])').get_attribute('data-progress-key').startswith('l9-ere-class-q')
  expect(page.locator('.quiz-question:not([hidden]) .check-button')).to_be_visible()
  assert page.evaluate("ItalianStudyData.find(s=>s.slug==='l9-ere-class').questions.length")==30
  context.close()
  browser.close()
  print('PASS: Today navigation and aliases, reference retention, 4 menu items, simple comment icon, Lesson 9 cards, on-site worksheet practice and no homework checklist.')
finally:
 srv.shutdown()
