import {registerRemoteActions} from "./runtime/action-transport.js";
import cfg from "./config.js";
import {demos, evaluate, publicRecord} from "./rule.js";

async function consult(index,id,signal) {
  const base=cfg.origins[index];
  const network=["","offer_book","heat_archive","second_archive"][index];
  const name=["","read_offer","read_bulletin","read_alternate"][index];
  const response=await fetch(base+"/agent-manifest.json",{
    credentials:"omit",redirect:"error",signal,cache:"no-store"
  });
  if(!response.ok) throw Error(network);
  const manifest=await response.json();
  if(manifest.networks?.[0]?.name!==network) throw Error(network);
  let read;
  const registry={
    discoveryIssues:[],entries:new Map(),
    register(scope,action,execute){
      if(action.effect==="read" && action.name===name && action.availability==="bridge") read=execute;
      return action.name;
    }
  };
  await registerRemoteActions(registry,{base,network},manifest);
  signal.throwIfAborted();
  if(!read) throw Error(network);
  const reply=await read({id},{requestId:crypto.randomUUID(),signal});
  if(reply?.fictional!==true || !reply.record) throw Error(network);
  return reply.record;
}

export async function collaborate(id,alternate,signal,askPermission,report) {
  const planner=new Worker(new URL("./planner.js",import.meta.url),{type:"module"});
  const s=demos[id],links=[],trace=[];
  function log(line){trace.push(line);report(line)}
  try {
    return await new Promise((resolve,reject)=>{
      signal.addEventListener("abort",()=>reject(signal.reason),{once:true});
      planner.onerror=()=>reject(Error("Planner unavailable"));
      planner.onmessage=async ({data})=>{
        try{
          signal.throwIfAborted();
          if(data.failed) throw Error("Record mismatch");
          if(!data.ask){
            const {t,b}=data,r=evaluate(s,t,b);
            if(JSON.stringify(r)!==JSON.stringify(data.r)) throw Error("Inconsistent decision");
            if(!links.some(l=>l.source.startsWith("B"))) log(r.reason==="orders"
              ?"Planner skipped weather. The delivery target was missed."
              :"Planner closed the check without a weather record.");
            log(r.state==="unknown"?"Reviewer needs more evidence.":"Reviewer independently verified the calculation.");
            return resolve({s,t,b,r,trace,links});
          }
          const {ask,file,id:selector}=data;
          const title=["","Offer Book","Heat Archive","Alternative Archive"][ask];
          const source=file==="offer"?"RC6-v3":file.replace(/^alt/,"");
          const url=cfg.origins[ask]+"/agent-manifest.json";
          const approved=await askPermission(url+"?id="+selector,"Ask "+title+" for "+source,true);
          signal.throwIfAborted();
          if(!approved){
            log(title+" declined. No request sent.");
            planner.postMessage({});
            return;
          }
          const timeout=AbortSignal.any([signal,AbortSignal.timeout(22000)]);
          log("Planner requested "+source+" from "+title+".");
          const record=await consult(ask,selector,timeout);
          timeout.throwIfAborted();
          // The remote action has already normalized alternate periods.
          publicRecord(record,file.replace(/^alt/,""));
          links.push({url,source});
          log(title+" returned "+source+" through its read action.");
          planner.postMessage({record});
        }catch(e){reject(e)}
      };
      planner.postMessage({id,alternate});
    });
  } finally {planner.terminate()}
}

