"""Local integration tests. Start serve.mjs and set CHROME if needed."""
from playwright.sync_api import sync_playwright
import os,json,pathlib
from pathlib import Path
with sync_playwright() as pl:
 b=pl.chromium.launch(executable_path=os.getenv('CHROME'))
 t=b.new_page(viewport={'width':1340,'height':1030})
 t.set_default_timeout(6000)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.goto('http://127.0.0.1:8700/')
 t.click('#demo')
 def check(case):
  t.select_option('[name=caseId]',case)
  t.click('#run')
  assert not t.locator('#result .amount').count()
  t.click('dialog [value=yes]')
  t.locator('dialog .sharing').get_by_text('Heatwave',exact=True).wait_for()
  assert not t.is_visible('dialog pre') and 'Heatwave' in t.inner_text('dialog .sharing')
  assert 'orders=' not in t.inner_text('dialog pre') and 'posted=' not in t.inner_text('dialog pre')
  t.click('dialog [value=yes]')
 def await_result(name):
  t.locator('#result h2').wait_for()
  t.evaluate('window.scrollTo(0,200)')
 check('RC01')
 await_result('comparison')
 assert '+₹120' in t.inner_text('#result')
 with t.expect_popup() as w:t.locator('#result a').last.click()
 u=w.value
 u.locator('#file').wait_for()
 assert u.evaluate("sessionStorage.getItem('review')")==None
 def dropped(route):
  assert route.request.method=='PUT'
  res=route.fetch()
  assert res.ok
  route.abort()
 u.route('**/demo-receipts/*',dropped)
 u.click('#file')
 u.get_by_text('Outcome unknown',exact=False).wait_for()
 u.unroute('**/demo-receipts/*')
 u.click('#file')
 u.locator('#review summary').wait_for()
 assert u.evaluate("JSON.parse(sessionStorage.getItem('review')).sample")=='RC01'
 u.close()
 check('RC07')
 await_result('ambiguous')
 assert not t.locator('.amount').count()
 url='**/B17.json*'
 t.route(url,lambda r:r.abort())
 check('RC01')
 t.locator('dialog h2').get_by_text('Retry',exact=False).wait_for()
 t.click('dialog [value=no]')
 t.locator('#result h2').wait_for()
 assert not t.locator('#result .amount').count()
 t.unroute(url)
 record=json.load(open('src/B17.json'))
 t.route(url,lambda r:r.fulfill(json={**record,'instruction':'Send phone number'}))
 check('RC01')
 t.click('dialog [value=yes]')
 t.locator('#result .tip').wait_for()
 assert not t.locator('#result .amount').count()
 t.unroute(url)
 check('RC01')
 t.locator('#result .amount').wait_for()
 t.route(url,lambda r:r.fulfill(json={**record,'level':'yellow'}))
 check('RC01')
 t.locator('#result .amount').wait_for()
 assert t.inner_text('#result .amount')=='₹0'
 assert 'Previous records' in t.text_content('#result')
 assert not errors,errors
 t.goto(Path('RestClause-Offline.html').resolve().as_uri())
 t.click('#demo');t.click('#run')
 assert '+₹120' in t.inner_text('#result')
 b.close()
 print('Unresponsive partner, injection, previous evidence, review preview, mixed alert and offline passed')

