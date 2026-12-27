// Isolated demonstration receipt store. Never accept shift, payment or message data.
import {randomUUID} from "node:crypto"
const tickets=new Map()
export function receipt(req,res){
 const match=/^\/demo-receipts\/([a-f0-9-]{36})$/.exec(req.url)
 const send=(status,obj)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store','Cross-Origin-Resource-Policy':'same-origin'});res.end(JSON.stringify(obj))}
 if(!match||req.headers.host!=='127.0.0.1:8701'||req.headers['x-restclause']!=='RC01'||!['PUT','GET'].includes(req.method)||req.headers['content-length']>0||req.headers['transfer-encoding'])return send(403,{})
 if(req.method==='PUT'&&req.headers.origin!=='http://127.0.0.1:8701')return send(403,{})
 const request=match[1]
 if(!tickets.has(request)&&req.method==='PUT'){
 if(tickets.size>=500)return send(429,{})
 tickets.set(request,{request,id:randomUUID(),sample:'RC01',at:new Date().toISOString()})
 }
 return tickets.has(request)?send(200,tickets.get(request)):send(404,{})
}
