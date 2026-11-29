#!/usr/bin/env python3
"""Check reference navigation, six-person tables and coloured endings in isolated browsers."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit
import json
import shutil
import threading

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
INIT = """
if (location.protocol === 'http:' || location.protocol === 'https:') {
  localStorage.setItem('italianCourseLanguageV1', 'en');
  localStorage.setItem('italianAutoAdvanceV2', 'off');
}
"""


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def query(page):
    return {key: values[-1] for key, values in parse_qs(urlsplit(page.url).query).items()}


def no_overflow(page):
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 2'), 'Page has horizontal overflow'


def six_person_comparison(scope):
    matrix = scope.locator('.conj-matrix')
    expect(matrix).to_have_count(1)
    rows = matrix.locator('tbody tr')
    expect(rows).to_have_count(6)
    for index in range(6):
        expect(rows.nth(index)).to_be_visible()
        expect(rows.nth(index).locator('td')).to_have_count(4)
    assert scope.locator('.conj-plural, details').count() == 0, 'Plural rows require a second reveal'
    singular = rows.nth(0).locator('td').nth(3)
    plural = rows.nth(3).locator('td').nth(3)
    expect(singular.locator('.conj-form')).to_have_text('finisco')
    expect(singular.locator('.verb-stem')).to_have_text('fin')
    expect(singular.locator('.verb-infix')).to_have_text('isc')
    expect(singular.locator('.verb-ending').first).to_have_text('o')
    expect(plural.locator('.conj-form')).to_have_text('finiamo')
    expect(plural.locator('.verb-stem')).to_have_text('fin')
    expect(plural.locator('.verb-ending').first).to_have_text('iamo')
    expect(plural.locator('.verb-infix')).to_have_count(0)


def contrast_values(scope, selector):
    """Check final computed colours against their actual composite backgrounds."""
    return scope.locator(selector).evaluate_all(r"""elements => {
      const rgba = text => (text.match(/[\d.]+/g) || []).map(Number);
      const blend = (fg,bg) => fg.slice(0,3).map((value,i) => value*(fg[3] ?? 1)+bg[i]*(1-(fg[3] ?? 1)));
      const luminance = rgb => rgb.map(value => {
        const c=value/255; return c<=0.04045 ? c/12.92 : ((c+0.055)/1.055)**2.4;
      }).reduce((sum,value,i) => sum+value*[0.2126,0.7152,0.0722][i],0);
      return elements.filter(element => element.getClientRects().length).map(element => {
        let background=[255,255,255], ancestors=[];
        for(let node=element;node;node=node.parentElement) ancestors.unshift(node);
        for(const node of ancestors) background=blend(rgba(getComputedStyle(node).backgroundColor),background);
        const colour=getComputedStyle(element).color, foreground=blend(rgba(colour),background);
        const values=[luminance(foreground),luminance(background)].sort((a,b)=>a-b);
        return {text:element.textContent,colour,ratio:(values[1]+0.05)/(values[0]+0.05)};
      });
    }""")


def colour_check(scope, endings='.verb-ending, .verb-infix', stems='.verb-stem'):
    colours = contrast_values(scope, endings)
    assert colours, 'No visible highlighted endings'
    assert len({row['colour'] for row in colours}) == 1, colours
    assert all(row['ratio'] >= 4.5 for row in colours), colours
    stems = scope.locator(stems).evaluate_all('elements => elements.filter(element => element.getClientRects().length).map(element => getComputedStyle(element).color)')
    assert stems and all(colour != colours[0]['colour'] for colour in stems), 'Endings are not visually distinct from stems'
    return colours[0]['colour']


def set_theme(page, theme):
    if page.locator('html').get_attribute('data-italian-theme') != theme:
        page.locator('.course-site-theme').click()
    expect(page.locator('html')).to_have_attribute('data-italian-theme', theme)


def sidebar_consistency(page):
    links = page.locator('#reference-links')
    expect(links).to_be_visible()
    assert links.get_attribute('aria-label') == 'Reference sheets'
    for reference in ['all', 'verb-endings', 'verb-forms', 'articles', 'in-the', 'from-the', 'noun-endings', 'sounds']:
        link = links.locator('[data-reference="' + reference + '"]')
        expect(link).to_be_visible()
        target = parse_qs(urlsplit(link.get_attribute('href')).query)
        assert target.get('page') == ['today'] and target.get('tab') == ['practice']
        assert target.get('reference') == [reference]
    rows = page.locator('#topics a, #topics button').evaluate_all("""elements => elements.map(element => {
      const style=getComputedStyle(element);
      return {label:element.textContent.trim(),uniform:element.classList.contains('practice-nav-row'),
        font:style.fontFamily,size:style.fontSize,padding:style.padding,border:style.borderRadius,
        height:element.getBoundingClientRect().height};
    })""")
    assert rows and all(row['uniform'] for row in rows), rows
    assert len({(row['font'], row['size'], row['padding'], row['border']) for row in rows}) == 1, rows
    assert all(row['height'] >= 43 for row in rows), rows


def open_reference(page, reference):
    page.locator('#reference-links [data-reference="' + reference + '"]').click()
    expect(page.locator('#practice-reference-view')).to_be_visible()
    expect(page.locator('#practice-drill')).to_be_hidden()
    expect(page.locator('#reference-links [data-reference="' + reference + '"]')).to_have_attribute('aria-current', 'page')
    assert query(page).get('reference') == reference
    assert page.locator('#topic-buttons [aria-pressed=true]').count() == 0


def check_grammar_reference(page, reference, ending_colours):
    open_reference(page, reference)
    body = page.locator('#practice-reference-body')
    key = body.locator('.grammar-colour-key')
    expect(key).to_be_visible()
    assert key.get_attribute('open') is None, 'The colour key should start collapsed'
    expect(key.locator('.grammar-key-content')).to_be_hidden()
    summary = key.locator('summary')
    assert summary.bounding_box()['height'] >= 44, 'Colour key touch target is too small'
    summary.press('Enter')
    expect(key).to_have_attribute('open', '')
    expect(key.locator('.grammar-key-content')).to_be_visible()
    summary.click()
    expect(key.locator('.grammar-key-content')).to_be_hidden()
    summary.click()
    expect(key).to_have_attribute('open', '')
    if reference == 'in-the':
        assert body.locator('.in-builder-practice').get_attribute('open') is None, 'Guided practice should be optional'
    elif reference == 'from-the':
        assert body.locator('.in-builder-guide').get_attribute('open') is None, 'The da explanation should start collapsed'
    assert body.locator('.gram .gram').count() == 0, 'Nested semantic labels'
    assert body.locator('[data-grammar-source] .gram').count() == 0, 'Source titles were recoloured'
    for theme in ['light', 'dark']:
        set_theme(page, theme)
        labels = contrast_values(body, '.gram')
        assert labels and all(row['ratio'] >= 4.5 for row in labels), labels
        classes = ['masc', 'fem', 'sing', 'plur', 'definite', 'indefinite', 'partitive']
        colours = []
        for class_name in classes:
            label = key.locator('.gram.' + class_name)
            expect(label).to_have_count(1)
            colour = label.evaluate('element => getComputedStyle(element).color')
            colours.append(colour)
            actual = body.locator('.gram.' + class_name).evaluate_all('elements => elements.map(element => getComputedStyle(element).color)')
            assert all(value == colour for value in actual), (class_name, actual)
        assert len(set(colours)) == 7, 'Grammar categories do not have distinct colours'
        assert colour_check(body, '.noun-ending, .noun-spelling', '.noun-stem') == ending_colours[theme]
        if reference == 'in-the':
            check_in_builder(page)
        elif reference == 'from-the':
            check_from_builder(page)
            venire = body.locator('[data-venire-table]')
            expect(venire).to_have_attribute('data-verb-kind', 'irregular')
            rows = venire.locator('tbody tr')
            expect(rows).to_have_count(6)
            for index, (word, stem, ending) in enumerate([
                ('vengo','veng','o'), ('vieni','vien','i'), ('viene','vien','e'),
                ('veniamo','ven','iamo'), ('venite','ven','ite'), ('vengono','veng','ono')
            ]):
                expect(rows.nth(index)).to_be_visible()
                expect(rows.nth(index)).to_have_attribute('data-venire-form', word)
                expect(rows.nth(index).locator('.from-verb-form')).to_have_text(word)
                expect(rows.nth(index).locator('.verb-stem')).to_have_text(stem)
                expect(rows.nth(index).locator('.verb-ending')).to_have_text(ending)
            assert colour_check(venire) == ending_colours[theme]
        no_overflow(page)
    if reference in ['articles', 'in-the']:
        base = 'di' if reference == 'articles' else 'in'
        expected = ['del', 'dello', 'dell’', 'della', 'dei', 'degli', 'delle'] if base == 'di' else ['nel', 'nello', 'nell’', 'nella', 'nei', 'negli', 'nelle']
        table = body.locator('[data-formation-base="' + base + '"]')
        expect(table.locator('tbody tr')).to_have_count(7)
        assert table.locator('.formation-result').all_text_contents() == expected
        assert table.locator('.formation-article').all_text_contents() == ['il', 'lo', 'l’', 'la', 'i', 'gli', 'le']
        assert table.locator('.formation-base').all_text_contents() == [base] * 7
        if reference == 'in-the':
            expect(body).to_contain_text('in alcuni libri')
            expect(body).to_contain_text('in uno zaino')
            expect(body).to_contain_text('nel Regno Unito')
            expect(body).to_contain_text('negli Stati Uniti')
    elif reference == 'from-the':
        table = body.locator('[data-from-definite-table]')
        expect(table.locator('tbody tr')).to_have_count(7)
        assert table.locator('.formation-equation .formation-result').all_text_contents() == ['dal','dallo','dall’','dalla','dai','dagli','dalle']
        assert table.locator('.formation-article').all_text_contents() == ['il','lo','l’','la','i','gli','le']
        assert table.locator('.formation-base').all_text_contents() == ['da'] * 7
        table = body.locator('[data-from-indefinite-table]')
        expect(table.locator('tbody tr')).to_have_count(4)
        assert table.locator('.formation-article').all_text_contents() == ['un','uno','una','un’']
        assert table.locator('.formation-equation .formation-result').all_text_contents() == ['da un','da uno','da una','da un’']
        assert table.locator('.formation-base').all_text_contents() == ['da'] * 4
    else:
        changed = body.locator('.noun-form:not(.noun-unchanged)').evaluate_all("""elements => elements.map(element => ({
          word:element.textContent, ending:element.querySelector('.noun-ending').textContent,
          spelling:element.querySelector('.noun-spelling')?.textContent || '',
          number:element.dataset.number
        }))""")
        assert {'word':'amiche','ending':'e','spelling':'h','number':'plural'} in changed
        assert {'word':'libro','ending':'o','spelling':'','number':'singular'} in changed
        assert {'word':'libri','ending':'i','spelling':'','number':'plural'} in changed
        unchanged = body.locator('.noun-unchanged')
        assert unchanged.all_text_contents() == ['foto','foto','caffè','caffè','città','città','hotel','hotel']
        assert unchanged.locator('.noun-ending, .noun-spelling').count() == 0


def check_in_builder(page):
    """Changing a grammar setting must preserve both reading position and drafts."""
    body = page.locator('#practice-reference-body')
    builder = body.locator('[data-in-builder]')
    stage = builder.locator('[data-in-example]')
    example = stage.locator('.in-builder-example[data-active=true]')
    panels = stage.locator('.in-builder-example')
    key = body.locator('.grammar-colour-key')
    state = page.evaluate("localStorage.getItem('italianDailyPractice.v1')")
    practice = builder.locator('.in-builder-practice')
    if practice.get_attribute('open') is None:
        practice.locator('summary').click()
    answer = practice.locator('#in-builder-answer')
    answer.fill('nella ca')
    original = answer.element_handle()
    expect(panels).to_have_count(12)
    original_panels = {panel.get_attribute('data-in-state'):panel for panel in panels.element_handles()}
    assert len(original_panels) == 12
    for name in ['.in-builder-guide', '.in-builder-comparison-details']:
        assert builder.locator(name).get_attribute('open') is None, 'Explanation should start collapsed'

    def chosen(dimension, value):
        return builder.locator('[data-in-' + dimension + '="' + value + '"]')

    def geometry_samples():
        # Document coordinates detect content jumps independently of browser scroll anchoring.
        return builder.evaluate(r"""async widget => {
          const stage=widget.querySelector('[data-in-example]');
          const active=stage.querySelector('.in-builder-example[data-active="true"]');
          const rect=element=>{
            if(!element) throw new Error('A construction position disappeared');
            const box=element.getBoundingClientRect();
            return {left:box.left+scrollX,top:box.top+scrollY,width:box.width,height:box.height};
          };
          const anchor=element=>{const {left,top}=rect(element);return {left,top}};
          const read=()=>({scrollX,scrollY,
            boxes:{stage:rect(stage),scene:rect(active.querySelector('.in-builder-scene')),
              blocks:rect(active.querySelector('.in-builder-blocks')),result:rect(active.querySelector('.in-builder-result'))},
            anchors:{...Object.fromEntries(Array.from(active.querySelectorAll('.in-builder-word')).map((word,i)=>['word'+i,anchor(word)])),
              whole:anchor(active.querySelector('.in-builder-whole')),sentence:anchor(active.querySelector('.in-builder-sentence'))}
          });
          const samples=[read()];
          for(let frame=0;frame<2;frame++) {
            await new Promise(resolve=>requestAnimationFrame(resolve));
            samples.push(read());
          }
          return samples;
        }""")

    # One intentional scroll places every setting above the construction. Subsequent
    # clicks must not scroll a control into view or move the learner's reading position.
    page.evaluate('document.fonts.ready')
    builder.evaluate("element => window.scrollTo({top:element.getBoundingClientRect().top+scrollY-16,behavior:'instant'})")
    baseline = geometry_samples()[-1]
    assert len(baseline['anchors']) == 5, 'Three word positions, phrase and sentence are required'

    def stable_geometry():
        for current in geometry_samples():
            for coordinate in ['scrollX','scrollY']:
                assert abs(current[coordinate]-baseline[coordinate]) <= 2, ('A setting scrolled the viewport', coordinate, baseline, current)
            for group in ['boxes','anchors']:
                assert current[group].keys() == baseline[group].keys()
                for name, expected in baseline[group].items():
                    for coordinate, value in expected.items():
                        assert abs(current[group][name][coordinate]-value) <= 2, ('Grammar layout moved', group, name, coordinate, value, current[group][name][coordinate])

    def preserved():
        expect(key).to_have_attribute('open', '')
        expect(practice).to_have_attribute('open', '')
        expect(practice).to_be_visible()
        expect(answer).to_have_value('nella ca')
        assert original.evaluate('element => element.isConnected && element === document.querySelector("#in-builder-answer")'), 'Switching the grammar example replaced the draft answer'
        assert page.evaluate("localStorage.getItem('italianDailyPractice.v1')") == state, 'The grammar example changed saved study progress'
        expect(example).to_have_count(1)
        states = panels.evaluate_all("elements => elements.map(element => ({active:element.dataset.active,aria:element.getAttribute('aria-hidden'),inert:element.inert,hidden:element.hasAttribute('hidden'),visibility:getComputedStyle(element).visibility}))")
        assert sum(row['active'] == 'true' for row in states) == 1
        assert sum(row['inert'] for row in states) == 11
        for row in states:
            active = row['active'] == 'true'
            assert row['aria'] == ('false' if active else 'true') and row['inert'] != active
            assert not row['hidden'] and row['visibility'] == ('visible' if active else 'hidden')
        current_key = example.get_attribute('data-in-state')
        assert original_panels[current_key].evaluate('element => element.isConnected && element === document.querySelector("[data-in-example] .in-builder-example[data-active=true]")'), 'A grammar example was replaced instead of retained'
        expect(builder.locator('.in-builder-guide-panel[data-active=true]')).to_have_count(1)
        assert builder.locator('.in-builder-guide-panel[data-active=true]').get_attribute('data-in-state') == current_key
        no_overflow(page)

    def activate(control, keyboard=False):
        box = control.bounding_box()
        height = page.evaluate('innerHeight')
        assert box and box['y'] >= 0 and box['y']+box['height'] <= height+1, 'The tested control must already be in view'
        if keyboard:
            control.press('Enter')
        else:
            control.click()
        stable_geometry()
        preserved()

    def select(gender, number, article_type):
        for dimension, value in [('gender',gender),('number',number),('type',article_type)]:
            button = chosen(dimension, value)
            if button.get_attribute('aria-pressed') != 'true':
                activate(button)
            expect(button).to_have_attribute('aria-pressed', 'true')
            expect(builder.locator('[data-in-' + dimension + '][aria-pressed=true]')).to_have_count(1)

    for dimension, value in [('gender','feminine'),('number','singular'),('type','definite')]:
        expect(chosen(dimension, value)).to_have_attribute('aria-pressed', 'true')
    expect(example.locator('.in-builder-whole')).to_have_text('nella borsa')
    activate(chosen('gender', 'masculine'), keyboard=True)
    expect(chosen('gender', 'masculine')).to_have_attribute('aria-pressed', 'true')
    expect(example.locator('.in-builder-whole')).to_have_text('nel cestino')

    classes = ['masc', 'fem', 'sing', 'plur', 'definite', 'indefinite', 'partitive']
    palette = {name:key.locator('.gram.' + name).evaluate('element => getComputedStyle(element).color') for name in classes}
    cases = [
        ('feminine','singular','definite','la','nella','borsa','a'),
        ('feminine','plural','definite','le','nelle','borse','e'),
        ('masculine','singular','definite','il','nel','cestino','o'),
        ('masculine','plural','definite','i','nei','cestini','i'),
        ('feminine','singular','indefinite','una','in una','borsa','a'),
        ('masculine','singular','indefinite','un','in un','cestino','o'),
        ('feminine','plural','indefinite',None,None,None,None),
        ('masculine','plural','indefinite',None,None,None,None),
        ('feminine','singular','partitive','la','della','pasta','a'),
        ('masculine','singular','partitive','il','del','pane','e'),
        ('feminine','plural','partitive','le','delle','borse','e'),
        ('masculine','plural','partitive','i','dei','cestini','i')
    ]
    for gender, number, article_type, article, result, noun, ending in cases:
        select(gender, number, article_type)
        if result is None:
            expect(example).to_contain_text('A/an has no plural form')
            expect(example.locator('.in-builder-whole')).to_have_text('No plural a/an form')
            expect(example.locator('.in-builder-blocks [lang=it]')).to_have_text('in')
            activate(example.locator('[data-in-show-partitive]'))
            expect(chosen('type', 'partitive')).to_have_attribute('aria-pressed', 'true')
            expect(chosen('type', 'partitive')).to_be_focused()
            expect(chosen('gender', gender)).to_have_attribute('aria-pressed', 'true')
            expect(chosen('number', 'plural')).to_have_attribute('aria-pressed', 'true')
            expect(example.locator('.in-builder-whole')).to_have_text('delle borse' if gender == 'feminine' else 'dei cestini')
        else:
            expect(example.locator('.in-builder-article .in-builder-word')).to_have_text(article)
            expect(example.locator('.in-builder-joined .in-builder-word')).to_have_text(result)
            expect(example.locator('.in-builder-whole')).to_have_text(result + ' ' + noun)
            expect(example.locator('.in-builder-whole .noun-ending')).to_have_text(ending)
            base = 'di' if article_type == 'partitive' else 'in'
            expect(example.locator('.in-builder-blocks')).to_have_attribute('aria-label', base + ' + ' + article + ' = ' + result)
        labels = contrast_values(builder, '.gram')
        assert labels and all(row['ratio'] >= 4.5 for row in labels), labels
        actual = builder.locator('.gram').evaluate_all('elements => elements.map(element => ({classes:Array.from(element.classList),colour:getComputedStyle(element).color}))')
        for label in actual:
            for name in classes:
                if name in label['classes']:
                    assert label['colour'] == palette[name], (name, label['colour'], palette[name])
        assert builder.locator('.gram .gram').count() == 0

    # Revisit every state and exercise repeated switches, preserving the original nodes.
    for gender, number, article_type, *_ in reversed(cases):
        select(gender, number, article_type)
        stable_geometry()
        preserved()
    activate(builder.locator('[data-in-reset]'))
    for _ in range(3):
        activate(chosen('number', 'plural'))
        activate(chosen('number', 'singular'))
    activate(builder.locator('[data-in-reset]'))
    for dimension, value in [('gender','feminine'),('number','singular'),('type','definite')]:
        expect(chosen(dimension, value)).to_have_attribute('aria-pressed', 'true')
    expect(example.locator('.in-builder-whole')).to_have_text('nella borsa')
    expect(builder.locator('[data-in-change]')).to_be_hidden()
    expect(builder.locator('[data-in-change]')).to_have_text('')

    feedback = practice.locator('[data-in-feedback]')
    for value, result, message in [
        ('', 'empty', 'Add your answer first.'),
        ('in la casa', 'retry', 'Join the preposition and article into one written form'),
        ('in casa', 'retry', 'That is a valid Italian phrase.'),
        ('nelle case', 'retry', 'This time, there is one house.'),
        ('nella', 'correct', 'Now say the whole phrase.'),
        ('nella casa', 'correct', 'the whole phrase is correct.')
    ]:
        answer.fill(value)
        practice.locator('button[type=submit]').click()
        expect(feedback).to_be_visible()
        expect(feedback).to_have_attribute('data-result', result)
        expect(feedback).to_contain_text(message)
        expect(answer).to_have_attribute('aria-invalid', 'false' if result == 'correct' or value == 'in casa' else 'true')
        if result != 'empty':
            expect(feedback.locator('.in-builder-answer-model')).to_have_text('nella casa')
    answer.fill('nella ca')
    expect(feedback).to_be_hidden()
    assert answer.get_attribute('aria-invalid') is None, 'Old feedback remained after editing the answer'
    assert page.evaluate("localStorage.getItem('italianDailyPractice.v1')") == state, 'Guided reference practice changed study progress'
    no_overflow(page)


def check_from_builder(page):
    """All da constructions preserve the reading position and existing study state."""
    body = page.locator('#practice-reference-body')
    builder = body.locator('[data-from-builder]')
    stage = builder.locator('[data-from-example]')
    panels = stage.locator('.in-builder-example')
    example = stage.locator('.in-builder-example[data-active=true]')
    key = body.locator('.grammar-colour-key')
    guide = builder.locator('.in-builder-guide')
    state = page.evaluate("localStorage.getItem('italianDailyPractice.v1')")
    expect(panels).to_have_count(24)
    expect(builder.locator('form, input')).to_have_count(0)
    originals = {panel.get_attribute('data-from-state'):panel for panel in panels.element_handles()}
    assert len(originals) == 24
    # Keep the explanation open while changing examples to exercise its persistent panels too.
    if guide.get_attribute('open') is None:
        guide.locator('summary').press('Enter')
    expect(guide).to_have_attribute('open', '')

    def chosen(dimension, value):
        return builder.locator('[data-from-' + dimension + '="' + value + '"]')

    def geometry_samples():
        return builder.evaluate(r"""async widget => {
          const stage=widget.querySelector('[data-from-example]');
          const active=stage.querySelector('.in-builder-example[data-active="true"]');
          const rect=element=>{
            if(!element) throw new Error('A da construction position disappeared');
            const box=element.getBoundingClientRect();
            return {left:box.left+scrollX,top:box.top+scrollY,width:box.width,height:box.height};
          };
          const anchor=element=>{const {left,top}=rect(element);return {left,top}};
          const read=()=>({scrollX,scrollY,
            boxes:{stage:rect(stage),scene:rect(active.querySelector('.in-builder-scene')),
              blocks:rect(active.querySelector('.in-builder-blocks')),result:rect(active.querySelector('.in-builder-result'))},
            anchors:{...Object.fromEntries(Array.from(active.querySelectorAll('.in-builder-word')).map((word,i)=>['word'+i,anchor(word)])),
              whole:anchor(active.querySelector('.in-builder-whole')),sentence:anchor(active.querySelector('.in-builder-sentence'))}
          });
          const samples=[read()];
          for(let frame=0;frame<2;frame++) {
            await new Promise(resolve=>requestAnimationFrame(resolve));
            samples.push(read());
          }
          return samples;
        }""")

    page.evaluate('document.fonts.ready')
    builder.evaluate("element => window.scrollTo({top:element.getBoundingClientRect().top+scrollY-16,behavior:'instant'})")
    baseline = geometry_samples()[-1]
    assert len(baseline['anchors']) == 5

    def stable_geometry():
        for current in geometry_samples():
            for coordinate in ['scrollX','scrollY']:
                assert abs(current[coordinate]-baseline[coordinate]) <= 2, ('A da setting scrolled the viewport', coordinate, baseline, current)
            for group in ['boxes','anchors']:
                assert current[group].keys() == baseline[group].keys()
                for name, expected in baseline[group].items():
                    for coordinate, value in expected.items():
                        assert abs(current[group][name][coordinate]-value) <= 2, ('Da layout moved', group, name, coordinate, value, current[group][name][coordinate])

    def preserved():
        expect(key).to_have_attribute('open', '')
        expect(guide).to_have_attribute('open', '')
        assert page.evaluate("localStorage.getItem('italianDailyPractice.v1')") == state, 'Da reference changed saved study progress'
        expect(example).to_have_count(1)
        states = panels.evaluate_all("elements => elements.map(element => ({active:element.dataset.active,aria:element.getAttribute('aria-hidden'),inert:element.inert,hidden:element.hasAttribute('hidden'),visibility:getComputedStyle(element).visibility}))")
        assert sum(row['active'] == 'true' for row in states) == 1
        assert sum(row['inert'] for row in states) == 23
        for row in states:
            active = row['active'] == 'true'
            assert row['aria'] == ('false' if active else 'true') and row['inert'] != active
            assert not row['hidden'] and row['visibility'] == ('visible' if active else 'hidden')
        current_key = example.get_attribute('data-from-state')
        assert originals[current_key].evaluate('element => element.isConnected && element === document.querySelector("[data-from-example] .in-builder-example[data-active=true]")'), 'A da example was replaced instead of retained'
        expect(guide.locator('.in-builder-guide-panel')).to_have_count(24)
        expect(guide.locator('.in-builder-guide-panel[data-active=true]')).to_have_count(1)
        expect(guide.locator('.in-builder-guide-panel[inert]')).to_have_count(23)
        expect(guide.locator('.in-builder-guide-panel[data-active=true]')).to_have_attribute('data-from-state', current_key)
        no_overflow(page)

    def activate(control, keyboard=False):
        box = control.bounding_box()
        assert box and box['y'] >= 0 and box['y']+box['height'] <= page.evaluate('innerHeight')+1, 'The tested da control must already be in view'
        if keyboard:
            control.press('Enter')
        else:
            control.click()
        stable_geometry()
        preserved()

    def select(gender, number, article_type, beginning):
        for dimension, value in [('gender',gender),('number',number),('type',article_type),('beginning',beginning)]:
            button = chosen(dimension, value)
            if button.get_attribute('aria-pressed') != 'true':
                activate(button)
            expect(button).to_have_attribute('aria-pressed', 'true')
            expect(builder.locator('[data-from-' + dimension + '][aria-pressed=true]')).to_have_count(1)

    defaults = [('gender','masculine'),('number','singular'),('type','definite'),('beginning','consonant')]
    for dimension, value in defaults:
        expect(chosen(dimension, value)).to_have_attribute('aria-pressed', 'true')
    expect(example.locator('.in-builder-whole')).to_have_text('dal ristorante')
    activate(chosen('beginning', 'special'), keyboard=True)
    expect(example.locator('.in-builder-whole')).to_have_text('dallo studente')
    cases = [
        ('masculine','singular','definite','consonant','il','dal','ristorante','e','dal ristorante'),
        ('masculine','singular','definite','special','lo','dallo','studente','e','dallo studente'),
        ('masculine','singular','definite','vowel','l’','dall’','ospedale','e','dall’ospedale'),
        ('feminine','singular','definite','consonant','la','dalla','scuola','a','dalla scuola'),
        ('feminine','singular','definite','special','la','dalla','studentessa','a','dalla studentessa'),
        ('feminine','singular','definite','vowel','l’','dall’','azienda','a','dall’azienda'),
        ('masculine','plural','definite','consonant','i','dai','ristoranti','i','dai ristoranti'),
        ('masculine','plural','definite','special','gli','dagli','studenti','i','dagli studenti'),
        ('masculine','plural','definite','vowel','gli','dagli','ospedali','i','dagli ospedali'),
        ('feminine','plural','definite','consonant','le','dalle','scuole','e','dalle scuole'),
        ('feminine','plural','definite','special','le','dalle','studentesse','e','dalle studentesse'),
        ('feminine','plural','definite','vowel','le','dalle','aziende','e','dalle aziende'),
        ('masculine','singular','indefinite','consonant','un','da un','ristorante','e','da un ristorante'),
        ('masculine','singular','indefinite','special','uno','da uno','studente','e','da uno studente'),
        ('masculine','singular','indefinite','vowel','un','da un','ospedale','e','da un ospedale'),
        ('feminine','singular','indefinite','consonant','una','da una','scuola','a','da una scuola'),
        ('feminine','singular','indefinite','special','una','da una','studentessa','a','da una studentessa'),
        ('feminine','singular','indefinite','vowel','un’','da un’','azienda','a','da un’azienda'),
        ('masculine','plural','indefinite','consonant',None,None,None,None,None),
        ('masculine','plural','indefinite','special',None,None,None,None,None),
        ('masculine','plural','indefinite','vowel',None,None,None,None,None),
        ('feminine','plural','indefinite','consonant',None,None,None,None,None),
        ('feminine','plural','indefinite','special',None,None,None,None,None),
        ('feminine','plural','indefinite','vowel',None,None,None,None,None)
    ]
    assert len({row[:4] for row in cases}) == 24
    for gender, number, article_type, beginning, article, result, noun, ending, phrase in cases:
        select(gender, number, article_type, beginning)
        if result is None:
            expect(example).to_contain_text('A/an has no plural form')
            expect(example.locator('.in-builder-whole')).to_have_text('No plural a/an form')
            expect(example.locator('.in-builder-blocks [lang=it]')).to_have_text('da')
            activate(example.locator('[data-from-show-definite]'))
            expect(chosen('type', 'definite')).to_have_attribute('aria-pressed', 'true')
            expect(chosen('type', 'definite')).to_be_focused()
            for dimension, value in [('gender',gender),('number',number),('beginning',beginning)]:
                expect(chosen(dimension, value)).to_have_attribute('aria-pressed', 'true')
        else:
            expect(example.locator('.in-builder-article .in-builder-word')).to_have_text(article)
            expect(example.locator('.in-builder-joined .in-builder-word')).to_have_text(result)
            expect(example.locator('.in-builder-whole')).to_have_text(phrase)
            expect(example.locator('.in-builder-whole .noun-form')).to_have_text(noun)
            expect(example.locator('.in-builder-whole .noun-ending')).to_have_text(ending)
            expect(example.locator('.in-builder-sentence')).to_have_text('Ricevo un messaggio ' + phrase + '.')
            expect(example.locator('.in-builder-blocks')).to_have_attribute('aria-label', 'da + ' + article + ' = ' + result)
        stable_geometry()
        preserved()
    for gender, number, article_type, beginning, *_ in reversed(cases):
        select(gender, number, article_type, beginning)
        stable_geometry()
        preserved()
    activate(builder.locator('[data-from-reset]'))
    for _ in range(3):
        activate(chosen('beginning', 'vowel'))
        activate(chosen('beginning', 'consonant'))
    activate(builder.locator('[data-from-reset]'))
    for dimension, value in defaults:
        expect(chosen(dimension, value)).to_have_attribute('aria-pressed', 'true')
    expect(example.locator('.in-builder-whole')).to_have_text('dal ristorante')


def check_practice(page, base, width):
    page.goto(base + '/?page=daily-practice', wait_until='domcontentloaded', timeout=60000)
    page.locator('#exercise .panel').wait_for(timeout=60000)
    expect(page.locator('#overview')).to_have_attribute('open', '')
    six_person_comparison(page.locator('#overview-body'))
    sidebar_consistency(page)
    page.select_option('#family', 'ire')
    page.select_option('#verb', 'finire')
    page.select_option('#focus', 'ending')
    page.locator('#ref-title').click()
    expect(page.locator('#reference')).to_have_attribute('open', '')
    answer = page.locator('#exercise input[name=answer]')
    answer.fill('tentativo salvato')
    original_input = answer.element_handle()
    title = page.locator('#exercise .question-title').inner_text()
    state = page.evaluate("localStorage.getItem('italianDailyPractice.v1')")

    open_reference(page, 'all')
    for reference in ['verb-endings', 'verb-forms', 'articles', 'in-the', 'from-the', 'noun-endings', 'sounds']:
        card = page.locator('#practice-reference-body .practice-reference-card[data-reference="' + reference + '"]')
        expect(card).to_be_visible()
        assert card.get_attribute('href') == page.locator('#reference-links [data-reference="' + reference + '"]').get_attribute('href')
    page.locator('#practice-reference-body .practice-reference-card[data-reference=verb-endings]').click()
    six_person_comparison(page.locator('#practice-reference-body'))
    set_theme(page, 'light')
    light = colour_check(page.locator('#practice-reference-body'))
    set_theme(page, 'dark')
    dark = colour_check(page.locator('#practice-reference-body'))

    open_reference(page, 'verb-forms')
    page.select_option('#practice-reference-verb', 'finire')
    assert query(page).get('verb') == 'finire'
    forms = page.locator('#practice-reference-verb-body .verb-reference-table tbody tr')
    expect(forms).to_have_count(6)
    for index, expected in enumerate(['finisco','finisci','finisce','finiamo','finite','finiscono']):
        expect(forms.nth(index)).to_be_visible()
        expect(forms.nth(index).locator('.verb-written-form')).to_have_text(expected)
    assert colour_check(page.locator('#practice-reference-verb-body')) == dark
    set_theme(page, 'light')
    assert colour_check(page.locator('#practice-reference-verb-body')) == light
    page.go_back()
    assert query(page).get('reference') == 'verb-forms' and query(page).get('verb') != 'finire'
    page.go_back()
    assert query(page).get('reference') == 'verb-endings'
    six_person_comparison(page.locator('#practice-reference-body'))
    page.go_forward()
    page.go_forward()
    expect(page.locator('#practice-reference-verb')).to_have_value('finire')
    page.locator('[data-reference-return]').click()
    expect(page.locator('#practice-drill')).to_be_visible()
    expect(page.locator('#practice-reference-view')).to_be_hidden()
    assert 'reference' not in query(page)
    assert original_input.evaluate('element => element.isConnected && element === document.querySelector("#exercise input[name=answer]")'), 'Reference navigation replaced the draft input'
    expect(answer).to_have_value('tentativo salvato')
    expect(page.locator('#exercise .question-title')).to_have_text(title)
    assert page.evaluate("localStorage.getItem('italianDailyPractice.v1')") == state, 'Reference navigation changed practice progress'
    expect(page.locator('#family')).to_have_value('ire')
    expect(page.locator('#verb')).to_have_value('finire')
    expect(page.locator('#focus')).to_have_value('ending')

    page.locator('#exercise button[type=submit]').click()
    page.locator('#exercise [data-action=next]').wait_for()
    checked = page.evaluate("localStorage.getItem('italianDailyPractice.v1')")
    check_grammar_reference(page, 'articles', {'light':light, 'dark':dark})
    expect(page.locator('#practice-reference-body')).to_contain_text('il libro')
    check_grammar_reference(page, 'in-the', {'light':light, 'dark':dark})
    check_grammar_reference(page, 'from-the', {'light':light, 'dark':dark})
    check_grammar_reference(page, 'noun-endings', {'light':light, 'dark':dark})
    page.locator('[data-reference-return]').click()
    assert page.evaluate("localStorage.getItem('italianDailyPractice.v1')") == checked
    page.locator('#exercise [data-action=next]').click()
    expect(page.locator('#reference')).to_have_attribute('open', '')
    expect(page.locator('#overview')).to_have_attribute('open', '')
    no_overflow(page)
    if width == 1280:
        icon = page.locator('.course-site-comment')
        expect(icon).to_be_visible()
        assert icon.locator('svg').count() == 1 and not icon.inner_text().strip()
        assert icon.get_attribute('aria-label') == 'Comments'
        assert page.locator('.course-site-navigation').inner_text().count('Today') == 1
    else:
        page.locator('.course-site-menu').click()
        expect(page.locator('.course-site-comment')).to_be_visible()
        page.locator('.course-site-menu').click()

    page.goto(base + '/?page=today&tab=practice&reference=verb-forms&verb=finire', wait_until='domcontentloaded')
    expect(page.locator('#practice-reference-view')).to_be_visible(timeout=60000)
    expect(page.locator('#practice-reference-verb')).to_have_value('finire')
    page.reload(wait_until='domcontentloaded')
    expect(page.locator('#practice-reference-verb')).to_have_value('finire', timeout=60000)
    page.goto(base + '/?page=today&tab=practice&reference=verb-endings', wait_until='domcontentloaded')
    expect(page.locator('#practice-reference-view')).to_be_visible(timeout=60000)
    six_person_comparison(page.locator('#practice-reference-body'))
    no_overflow(page)
    for reference in ['in-the', 'from-the', 'noun-endings']:
        page.goto(base + '/?page=today&tab=practice&reference=' + reference, wait_until='domcontentloaded')
        expect(page.locator('#practice-reference-body .grammar-colour-key')).to_be_visible(timeout=60000)
        assert query(page).get('reference') == reference
        no_overflow(page)


def check_study_tables(page, base):
    page.goto(base + '/study/study-sheets.html?mode=learn&sheet=l9-ere-class&stage=examples', wait_until='domcontentloaded')
    page.locator('.study-pack-sheet[data-guided-pilot=ready]').wait_for(timeout=60000)
    table = page.locator('section.panel[data-study-stage=examples]:not([hidden]) table')
    expect(table).to_have_count(1)
    rows = table.locator('tbody tr')
    expect(rows).to_have_count(6)
    for index, form in enumerate(['prendo','prendi','prende','prendiamo','prendete','prendono']):
        cell = rows.nth(index).locator('td').last
        expect(cell).to_be_visible()
        expect(cell).to_have_text(form)
        expect(cell.locator('.verb-stem')).to_have_text('prend')
        expect(cell.locator('.verb-ending')).to_have_text(['o','i','e','iamo','ete','ono'][index])
    for theme in ['light', 'dark']:
        set_theme(page, theme)
        colour_check(table)
    no_overflow(page)
    page.goto(base + '/study/study-sheets.html?mode=learn&sheet=practice-irregular-verbs&stage=learn', wait_until='domcontentloaded')
    page.locator('.study-pack-sheet[data-guided-pilot=ready]').wait_for(timeout=60000)
    table = page.locator('section.panel[data-study-stage=learn]:not([hidden]) table')
    expect(table).to_have_count(1)
    headers = [text.strip().lower() for text in table.locator('thead th').all_text_contents()]
    assert len(headers) == 7 and headers[-3:] == ['noi','voi','loro'], headers
    actual = table.locator('tbody tr').evaluate_all('rows => rows.map(row => Array.from(row.children).map(cell => cell.textContent.trim()))')
    expected = page.evaluate('ItalianDailyVerbs.verbs.map(verb => [verb.name, ...verb.forms])')
    for row in actual:
        assert row in expected, ('Irregular comparison must contain six approved forms', row)
    assert table.locator('.verb-ending, .verb-infix').count() == 0, 'Irregular forms have invented regular endings'
    no_overflow(page)


server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=str(ROOT)))
threading.Thread(target=server.serve_forever, daemon=True).start()
base = 'http://127.0.0.1:' + str(server.server_port)
try:
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'), headless=True, args=['--no-sandbox'])
        for width in [1280,390]:
            context = browser.new_context(viewport={'width':width,'height':850}, reduced_motion='reduce')
            context.add_init_script(INIT)
            page = context.new_page()
            page.set_default_timeout(15000)
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            check_practice(page, base, width)
            check_study_tables(page, base)
            assert not errors, 'Page errors: ' + json.dumps(errors)
            context.close()
        browser.close()
        print('PASS Seven reference sheets, collapsed colour keys, 12 in and 24 da persistent panels, stable geometry and scroll, retained drafts and feedback, article/in/da formation, noun endings, light/dark contrast, all six verb and venire forms, preserved drafts/results and mobile layout')
finally:
    server.shutdown()
