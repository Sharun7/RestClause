import {readFileSync as read,writeFileSync,existsSync,copyFileSync,mkdirSync,realpathSync,lstatSync} from 'node:fs'
import {resolve,dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {spawnSync} from 'node:child_process'
const source=dirname(fileURLToPath(import.meta.url))
const test=process.argv[2]==='--test'
const target=test?resolve(process.argv[3]):String.raw`C:\webapplication\Open Agentic Web Challenge\RestClause`
if(!test&&process.platform!=='win32')throw Error('Use this installer on Windows only.')
const hash=file=>createHash('sha256').update(read(file)).digest('hex')
const manifest=JSON.parse(read(join(source,'inventory.json'),'utf8'))
const entries=Object.entries(manifest)
entries.push(['inventory.json',hash(join(source,'inventory.json'))])
const backup=join(target,'.restclause-backup',new Date().toISOString().replace(/[:.]/g,'-'))
function checkPath(p){
 for(let c=p;c!==dirname(c);c=dirname(c)){
 if(existsSync(c)&&lstatSync(c).isSymbolicLink())throw Error('Linked path detected: '+c)
 }
}
checkPath(target)
for(const [path,digest] of entries){
 if(!/^[a-zA-Z0-9_.\/-]+$/.test(path)||path.includes('..')||path.startsWith('/'))throw Error('Unexpected package path')
 checkPath(join(target,path))
 if(hash(join(source,path))!==digest)throw Error('Incomplete release. Extract the entire ZIP: '+path)
}
mkdirSync(target,{recursive:true})
if(realpathSync(source)!==realpathSync(target)){
 const changed=entries.filter(([p,h])=>!existsSync(join(target,p))||hash(join(target,p))!==h)
 for(const [p] of changed){
 const old=join(target,p)
 if(!existsSync(old))continue
 const saved=join(backup,p)
 checkPath(saved);mkdirSync(dirname(saved),{recursive:true})
 copyFileSync(old,saved)
 if(hash(saved)!==hash(old))throw Error('Backup failure: '+p)
 }
 for(const [p] of changed){
 const out=join(target,p);mkdirSync(dirname(out),{recursive:true});copyFileSync(join(source,p),out)
 }
 console.log(changed.length,'new or updated files. Backup if required:',backup)
}
for(const [p,h] of entries)if(hash(join(target,p))!==h)throw Error('Verification failed: '+p)
console.log(entries.length,'files verified at',target)
if(spawnSync(process.execPath,['test.mjs'],{cwd:target,stdio:'inherit'}).status!==0)throw Error('Test failure')
writeFileSync(join(target,'install-report.txt'),[new Date().toISOString(),target,entries.length+' files verified','Local rule checks passed'].join('\r\n'))

