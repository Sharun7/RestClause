"""Test private policy checks and study mechanics. No study results are retained."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os,sys
base=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8700/'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME'))
    t=b.new_page(viewport={'width':390,'height':820})
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    for url in [base,Path('RestClause-Offline.html').resolve().as_uri()]:
        t.goto(url)
        t.click('#paste')
        area=t.locator('.paste textarea')
        area.fill(area.get_attribute('placeholder'))
        t.click('#populate')
        for platform,word in [('swiggy','paid rest'),('zomato','cancellations')]:
            t.select_option('[name=platform]',platform)
            assert t.input_value('[name=scope]')==''
            assert t.locator('#sources a').count()==3
            for scope in ['','other']:
                t.select_option('[name=scope]',scope)
                t.click('#run')
                assert t.locator('#result .amount').count()==0
                assert word in t.input_value('#result textarea')
                assert t.locator('#handoff').count()==0
            t.select_option('[name=scope]','fixed')
            for k,v in dict(min='6',threshold='210',amount='120',source='RC6-v3').items():
                t.fill('[name='+k+']',v)
            t.select_option('[name=exception]','none')
            t.click('#run')
            assert 'Amounts match' in t.inner_text('#result')
            for w in [320,390,768,1440]:
                t.set_viewport_size(dict(width=w,height=960))
                assert t.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
        print('Policy gates, editable questions and fixed bonus passed',url,flush=True)
    t.goto(base+'study.html')
    requests=[]
    t.on("request",lambda r: requests.append(r.url) if r.resource_type in ['fetch','xhr','ping'] else None)
    assert t.is_disabled('#start') and t.is_disabled('#download')
    t.check('#consent')
    for method in ['Manual','RestClause']:
        assert method in t.inner_text('#phase')
        t.select_option('#expected','unknown')
        t.click('#start')
        t.click('#stop')
        t.select_option('#observed','unknown')
        t.click('#save')
    assert t.is_enabled('#download')
    with t.expect_download() as dl:t.click('#download')
    lines=dl.value.path().read_text().splitlines()
    assert len(lines)==3 and lines[1].startswith('1,manual,') and lines[2].startswith('2,app,')
    dl.value.delete()
    t.uncheck('#consent')
    assert t.is_disabled('#download') and t.is_disabled('#start') and not requests
    print("Consent withdrawal and local two-round export passed",flush=True)
    if len(sys.argv)>1:
        t.goto(base)
        t.click('.context summary')
        assert not any('nasa.gov' in u for u in requests)
        t.click('#nasa-read')
        t.wait_for_function("!document.querySelector('#nasa-read').disabled")
        print(t.inner_text('#nasa-result'))
        assert '°C maximum' in t.inner_text('#nasa-result')
        t.select_option('#place','Kollam')
        assert not t.inner_text('#nasa-result')
    assert not errors,errors
    b.close()
