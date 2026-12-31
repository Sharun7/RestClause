"""Exercise real partner frames. Pass a public root URL to include the archive and local-model tests."""
import os,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get("CHROME"))
    t=b.new_page(viewport={"width":1280,"height":900})
    errors=[]
    t.on("pageerror",lambda e:errors.append(str(e)))
    t.set_default_timeout(35000)
    t.goto(sys.argv[1] if len(sys.argv)>1 else "http://127.0.0.1:8700/")
    t.click("#paste")
    area=t.locator(".paste textarea")
    t.fill(".paste textarea","orders,minutes\n6,wrong")
    t.click("#populate")
    assert "No fields changed" in t.inner_text(".paste [role=status]")
    area.fill(area.get_attribute("placeholder"))
    t.click("#populate")
    assert t.input_value("[name=orders]")=="6"
    t.click("#clear")
    if len(sys.argv)>1:
        t.click(".context summary")
        t.click("#weather-read")
        t.wait_for_function("!document.querySelector('#weather-read').disabled")
        print(t.inner_text(".context [role=status]"),flush=True)
        assert "38.4 °C" in t.inner_text(".context [role=status]")
    t.click("#example")
    for case,archive,choices,outcome in [
        ("RC01","2","yy","+₹120"),("RC02","2","y","Amounts match"),
        ("RC01","2","n","More evidence"),("RC07","2","yy","More evidence"),
        ("RC04","3","yy","Amounts match"),("RC01","3","yn","More evidence"),
        ("RC01","2","yy","+₹120")]:
        t.select_option("[name=caseId]",case)
        t.select_option("[name=archive]",archive)
        t.click("#delegate")
        for choice in choices:
            t.click("dialog button[value="+("yes" if choice=="y" else "no")+"]")
        t.wait_for_function("!document.querySelector('#delegate').disabled")
        result=t.inner_text("#result")
        print(case,archive,choices,result[:105],flush=True)
        assert outcome in result and "agent activity" in result.lower(),(result,errors)
        assert result.count("through its read action")==choices.count("y")
        if case=="RC02":assert "skipped weather" in result
    for width in [320,390,768,1440]:
        t.set_viewport_size({"width":width,"height":960})
        assert t.evaluate("document.documentElement.scrollWidth<=innerWidth"),width
    if os.environ.get("CAPTURE_AGENT"):
        t.locator(".journal").screenshot(path=os.environ["CAPTURE_AGENT"])
    if len(sys.argv)>1 and os.environ.get("TEST_WRITER"):
        t.click(".journal button")
        t.click("#writeLocal")
        t.wait_for_function("!document.querySelector('#writeLocal').disabled",timeout=190000)
        print(t.inner_text(".writer"),flush=True)
        assert "AI draft" in t.inner_text(".writer")
    assert not errors,errors
    b.close()

