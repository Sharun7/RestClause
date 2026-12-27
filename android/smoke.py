"""Smoke test an already launched RestClause on a disposable device via accessibility text."""
import re
import subprocess
import time
from xml.etree import ElementTree

def shell(*args):
    return subprocess.check_output(["adb", "shell", *map(str,args)], timeout=20).decode("utf8")

def find(text, tap=False):
    for _ in range(5):
        time.sleep(1)
        shell("uiautomator", "dump", "/data/local/tmp/rider.xml")
        tree = ElementTree.fromstring(shell("cat", "/data/local/tmp/rider.xml"))
        for node in tree.iter("node"):
            if node.get("package") == "in.restclause.mobile" and text in node.get("text", ""):
                if tap:
                    x,y,u,v = map(int,re.findall(r"[0-9]+",node.get("bounds")))
                    shell("input","tap",(x+u)//2,(y+v)//2)
                print("Found",text)
                return
    raise AssertionError(text)

find("Examples",True)
find("RC01",True)
find("+₹120")
find("മലയാളം",True)
find("വ്യത്യാസം")
find("English",True)
find("Examples",True)
find("RC07",True)
find("More evidence needed")
find("Examples",True)
find("RC02",True)
find("Amounts match")
