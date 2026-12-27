import {receipt} from "./sample-service.mjs";
import { createServer } from "node:http";
import {existsSync} from "node:fs";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL(".",import.meta.url)));
const servers=[];
let port;
try {
for (const [i, n] of [
  "rider_desk",
  "offer_book",
  "heat_archive",
  "second_archive",
].entries()) {
  const server=createServer(async (req, res) => {
    if(i===1&&req.url.startsWith('/demo-receipts/'))return receipt(req,res)
    if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return}
    const path = req.url.split("?")[0].replace(/\/$/, "/index.html");
    try {
      if (!/^\/[\w./-]+$/.test(path) || path.includes("..")) throw Error();
      const data = await readFile("dist/" + n + path);
      if(i>0 && req.url.includes('?') && /^\/(offer|B17|B18|altB17|altB18)\.json$/.test(path)){
        const query=new URLSearchParams(req.url.split('?')[1]),r=JSON.parse(data)
        const expected=i===1?{offer:r.offer,version:r.version,zone:r.zone,day:r.day,start:r.start,end:r.end}:{zone:r.zone,day:r.day,at:720,hazard:"heatwave"}
        if(query.size!==Object.keys(expected).length||Object.keys(expected).some(k=>query.get(k)!==String(expected[k])))throw Error('Unmatched request')
      }
      res.writeHead(200, {
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "no-store",
        "Referrer-Policy": "no-referrer",
        "Content-Type":
          {
            ".js": "text/javascript",
            ".mjs": "text/javascript",
            ".html": "text/html",
            ".css": "text/css",
            ".jpg": "image/jpeg",
            ".svg": "image/svg+xml",
            ".json": "application/json",
          }[extname(path)] || "text/plain",
      });
      res.end(data);
    } catch {
      res.writeHead(404);
      res.end();
    }
  });
  port=8700+i;
  await new Promise((resolve,reject)=>{
    server.once("error",reject);
    server.listen(port,"127.0.0.1",resolve);
  });
  servers.push(server);
  const url="http://127.0.0.1:"+port+"/";
  for(const path of ["","app.js","agent-manifest.json","runtime/index.js"]){
    const r=await fetch(url+path,{signal:AbortSignal.timeout(5000)});
    if(!r.ok)throw Error("Missing "+n+"/"+path+". Extract the entire ZIP again.");
    await r.arrayBuffer();
  }
  console.log(n,"ready",url);
}
console.log("RestClause ready. Keep this window open. Press Ctrl+C to stop.");
if(process.argv.includes("--open")&&process.platform==="win32"){
 const chrome=[process.env.LOCALAPPDATA,process.env.ProgramFiles,process.env['ProgramFiles(x86)']].filter(Boolean).map(p=>p+'\\Google\\Chrome\\Application\\chrome.exe').find(p=>existsSync(p))
 if(chrome){
 const child=spawn(chrome,["http://127.0.0.1:8700/"],{stdio:"ignore",detached:true})
 child.on("error",()=>console.log("Open http://127.0.0.1:8700/ in Chrome manually."))
 child.unref()
 }else console.log("Open http://127.0.0.1:8700/ in your existing Chrome window.")
}
}catch(error){
  for(const s of servers)s.close();
  console.error("Cannot start port",port,error.code??"",error.message);
  if(error.code==="EADDRINUSE")console.error("Close any previous RestClause window using Ctrl+C, then start again.");
  console.error("You can also open RestClause-Offline.html directly.");
  process.exitCode=1;
}
