from pathlib import Path
import re,base64,json
src=Path(__file__).resolve().parent/'src'
def read(f):return (src/f).read_text(encoding="utf8")
def data(f,m):return 'data:'+m+';base64,'+base64.b64encode((src/f).read_bytes()).decode()
page=read('index.html').replace('<link rel="stylesheet" href="./style.css" />','<style>'+read('style.css')+'</style>').replace('href="./"','href="#top"')
page=re.sub('<section id="assistant">.*?</footer>','<p hidden id="notice"></p><footer>RestClause · Offline edition · Local records only</footer>',page,flags=re.S)
page=page.replace('<script type="module" src="./object.js"></script>','').replace('token.png',data('token.png','image/png'))
page=page.replace('<main>','<main><p class="tip">Offline edition · No server required. AI chat and live partner connections are available only in the full app.</p>')
js='const cfg={i:0};const snapshots='+json.dumps({k:json.loads(read(k+'.json')) for k in ['offer','B17','B18','altB17','altB18']})+';\n'
for name in ['rule','records','guide','files','policy','app']:
 s=re.sub('^import .*?;\\n','',read(name+'.js'),flags=re.M).replace('export ','')
 if name=='rule':s=re.sub(r'\bfields\b','ruleKeys',s)
 if name=='app':
  s=s.split('\nrender();\nconst launcher')[0]+'\nrender();'
  s=s[:s.index('    const query=i===1?')]+'    return snapshots[file];\n'+s[s.index('  }\n  const t = await read('):]
  s=s[:s.index('    (demo && values.caseId === "RC01"')]+'    "";\n'+s[s.index('  if (!demo && !result.policy && r.reason !== "input"'):]
  s=s.replace('kerala.jpg',data('kerala.jpg','image/jpeg')).replace('Help & AI','Help')
 s=s.replace('href="example.case.json"','href="'+data('example.case.json','application/json')+'"')
 js+=s+'\n'
page=page.replace('<script type="module" src="./app.js"></script>','<script>"use strict";\n'+js+'</script>')
(src.parent/'RestClause-Offline.html').write_text(page,encoding="utf8")
