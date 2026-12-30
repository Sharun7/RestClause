"""Run with Python Playwright against the four local sites."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get("CHROME"))
    t=b.new_page(viewport={'width':390,'height':844})
    t.set_default_timeout(4000)
    errors=[]
    t.on("pageerror",lambda err:errors.append(str(err)))
    calls=[]
    t.on("request",lambda r:calls.append(r.url) if ":8700/" not in r.url else None)
    t.on("response",lambda r:print("Unavailable",r.url) if r.status>=400 else None)
    t.goto("http://127.0.0.1:8700/")
    assert t.inner_text('.brand').strip() == 'RestClause'
    t.locator('#ns-input').wait_for(state='attached')
    assert not t.is_visible('#connected')
    assert not t.is_visible('#ns-export')
    t.click('#advanced')
    t.reload()
    t.locator('#connected').wait_for()
    t.click('#advanced')
    assert not t.is_visible('#connected')
    assert t.inner_text('.dial time').count(':') == 1
    for width in [320,360,390,768,1024,1440]:
        t.set_viewport_size({"width":width,"height":844})
        for lang in ["en","ml"]:
            assert t.evaluate("document.documentElement.scrollWidth<=innerWidth"),(width,lang)
            assert t.evaluate("document.querySelector('#top img').naturalWidth>0")
            t.click("#lang")
    t.set_viewport_size({"width":390,"height":844})
    t.click("#example")
    assert t.input_value("[name=caseId]")=="RC01"
    t.click("#private")
    t.fill('#quick input' ,'ഉഷ്ണതരംഗം')
    assert 'warning' in t.inner_text('#quick [role=status]')
    t.fill('#quick input','Why was RC07 inconclusive?')
    assert 'hazards' in t.inner_text('#quick [role=status]')
    assert t.locator('#writeLocal').count()==1
    t.click('#demo')
    for case,archive,answers,expected in [('RC01','2','n','More evidence'),('RC01','2','yn','More evidence'),('RC02','2','y','Amounts match'),('RC04','2','yy','Amounts match'),('RC07','2','yy','More evidence'),('RC01','3','yy','+₹120'),('RC01','2','yy','+₹120')]:
        t.select_option('[name=caseId]',case)
        t.select_option('[name=archive]',archive)
        calls.clear()
        t.click('#run')
        for answer in answers:
            t.click('dialog button[value='+('yes' if answer=='y' else 'no')+']')
        t.locator('#result').get_by_text(expected,exact=False).first.wait_for()
        assert len(calls)==answers.count('y'),calls
        print(case,answers,expected,calls)
    t.fill("#result textarea","Please review RC6.")
    t.click("#lang")
    assert t.input_value("#result textarea")=="Please review RC6."
    t.click("#lang")
    with t.expect_popup() as win:
        t.locator('#result a').last.click()
    u=win.value
    u.locator('#records .source-card').wait_for()
    assert '210' in u.inner_text('#records')
    assert not u.locator('#records pre').count()
    u.click('#file')
    u.click('#review summary')
    u.click('#review form button')
    u.locator('#review a').wait_for()
    u.close()
    t.click('#lang')
    assert t.locator('html').get_attribute('lang')=='ml'
    assert t.evaluate("document.documentElement.scrollWidth<=innerWidth")
    t.click('#lang')
    t.click('#private')
    calls.clear()
    for k,v in dict(offer='local',version='1',zone='Example',day='2026-05-15',start='12:00',end='16:00',orders='6',minutes='210',posted='0',min='6',threshold='210',amount='90.50',source='local-record').items():
        t.fill('[name='+k+']',v)
    t.select_option('[name=statement]','final')
    t.select_option('[name=exception]','none')
    t.click('#run')
    assert '+₹90.50' in t.inner_text('#result')
    t.fill('[name=orders]','5')
    assert not t.inner_text('#result')
    t.click('#clear')
    assert not t.input_value('[name=offer]')
    assert not calls,calls
    assert not errors,errors
    print('Review, language, mobile layout, private mode and clear passed')
    for port,source in [(8701,'RC6-v3'),(8702,'B17'),(8703,'B17')]:
        answer=t.evaluate("""async port=>{
          const {registerRemoteActions}=await import('./runtime/action-transport.js')
          const base='http://127.0.0.1:'+port
          const manifest=await (await fetch(base+'/agent-manifest.json')).json()
          let execute
          const registry={discoveryIssues:[],register(scope,action,fn){execute=fn;return action.name}}
          await registerRemoteActions(registry,{base,network:manifest.networks[0].name},manifest)
          return execute({id:'RC01'},{requestId:crypto.randomUUID()})
        }""",port)
        assert source in str(answer),answer
        print('Read via action bridge',port,source)
    import tempfile, json, pathlib
    with tempfile.TemporaryDirectory() as folder:
        def download(selector, name):
            path=pathlib.Path(folder)/(name+'.json')
            with t.expect_download() as value:
                t.click(selector)
            value.value.save_as(str(path))
            return path
        t.click('#files summary')
        t.set_input_files('#caseInput','src/example.case.json')
        t.locator('#handoff summary').wait_for()
        assert '+₹120' in t.inner_text('#result')
        t.click('#handoff summary')
        t.fill('#result textarea','Please check the time exception.')
        question=download('#sendFile','question')
        case=download('#backup','private')
        assert set(json.loads(question.read_text()))=={'format','message','id','sample'}
        t.click('#closeCase')
        t.click('#files summary')
        t.set_input_files('#questionInput',str(question))
        t.fill('#answer','Please compare the new line.')
        reply=download('#saveReply','reply')
        t.set_input_files('#caseInput',str(case))
        t.click('#handoff summary')
        t.set_input_files('#replyInput',str(reply))
        t.get_by_text('Please compare the new line.',exact=False).first.wait_for()
        t.fill('#newBonus','45.25')
        t.click('#compare')
        assert '₹74.75' in t.inner_text('#recalculated')
        t.set_input_files('#updatedInput','src/example.revised.json')
        t.locator('#recalculated').get_by_text('₹0',exact=False).wait_for()
        assert not errors,errors
        print('Private case round trip, minimal question, reply, revised statement passed')
    b.close()
