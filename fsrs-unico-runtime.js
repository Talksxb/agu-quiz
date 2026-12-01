/* FSRS-UNICO-002: same-origin root candidate; no separate student profile.
 * Native attempts remain source of truth. No reconstructed timestamps or grades.
 * FSRS-6 code derived from the exact homologated fsrs/v2/srs006/pilot.mjs adapter.
 */
(function(root){
'use strict';
const MODEL='FSRS-6',RETENTION=.9,LOCK='agu-root-fsrs-v1',grades=['errei','dificil','lembrei','facil'];
const sources=new Map(),pending=[],obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
let engine=null,ready=false,startPromise=null;
const sourceEngine=()=>import('./fsrs-unico-engine.mjs').then(m=>m.makeAdapter(MODEL,RETENTION));
const stampOK=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString()===s;
const hash=async v=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(v)))),b=>b.toString(16).padStart(2,'0')).join('');
const approved=x=>x?.editorialStatus==='aprovado'&&typeof x.approval?.reviewer==='string'&&!!x.approval.reviewer.trim()&&/^[a-f0-9]{64}$/.test(x.approval?.evidenceSha256||'')&&/^[a-f0-9]{64}$/.test(x.contentSha256||'')&&typeof x.editorialVersion==='string'&&!!x.editorialVersion;
function register(source,items,eligibility,material=x=>x){
 if(ready||sources.has(source)||!Array.isArray(items))throw Error('invalid catalog registration');
 const rows=new Map();sources.set(source,rows);
 pending.push(Promise.all(items.map(async x=>{
  if(typeof x.id!=='string'||!x.id||rows.has(x.id))throw Error('duplicate catalog ID');
  const row={id:x.id,source,eligible:eligibility(x)===true,topic:x.topic||x.code||x.curricularId,version:null,item:x};
  rows.set(x.id,row);row.version=await hash([source,material(x)]);
 })));
}
async function start(){
 if(!startPromise)startPromise=(async()=>{engine=await sourceEngine();await Promise.all(pending);ready=true;return true})();
 return startPromise;
}
const row=(source,id)=>sources.get(source)?.get(id);
const dateCivil=at=>{const d=new Date(at),p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d).map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day};
const clock=()=>new Date().toISOString();
function nativeEvents(attempts,id){return attempts.filter(a=>a.itemId===id).map(a=>({id:a.id,at:a.at,grade:a.kind==='official'&&a.correct===false?'errei':a.rating,meta:a.fsrsV1}));}
function objectiveEvents(attempts,id,accept=()=>true){return attempts.filter(a=>a.question===id&&typeof a.correct==='boolean').map(a=>({id:a.id,at:a.date,grade:a.correct?'lembrei':'errei',meta:accept(a)?a.fsrsV1:null}));}
function projection(source,id,events){
 const item=row(source,id);if(!ready||!item?.eligible)return {status:'excluded',dueAt:null};
 if(!events.length)return {status:'new',dueAt:null};
 if(new Set(events.map(e=>e.id)).size!==events.length)return {status:'needs_reassessment',dueAt:null};
 const last=events.at(-1),m=last?.meta;
 if(!obj(m)||m.version!==item.version||typeof m.epoch!=='string')return {status:'needs_reassessment',dueAt:null};
 const first=events.findIndex(e=>e.id===m.epoch);
 if(first<0)return {status:'needs_reassessment',dueAt:null};
 let card=null,prev=-Infinity;const ids=new Set();
 try{
  for(const e of events.slice(first)){
   if(typeof e.id!=='string'||ids.has(e.id)||!stampOK(e.at)||Date.parse(e.at)<=prev||!grades.includes(e.grade)||e.meta?.version!==item.version||e.meta?.epoch!==m.epoch||e.meta?.model!==MODEL)throw Error('invalid epoch');
   ids.add(e.id);prev=Date.parse(e.at);
   card=engine.review(card||engine.newCard(source+':'+id,e.at),e.grade,e.at).card;
   if(card.dueAt.toISOString()!==e.meta.dueAt)throw Error('projection mismatch');
  }
  if(!card)throw Error('empty epoch');
  return {status:'scheduled',dueAt:card.dueAt.toISOString(),epoch:m.epoch,card};
 }catch{return {status:'needs_reassessment',dueAt:null};}
}
function stamp(source,id,events,event){
 const item=row(source,id);
 if(!ready)throw Error('FSRS indisponível; nenhuma agenda fixa substituta');
 if(!item?.eligible)return null;
 if(!stampOK(event.at)||!grades.includes(event.grade)||typeof event.id!=='string'||events.some(e=>e.id===event.id))throw Error('invalid new assessment');
 if(events.some(e=>stampOK(e.at)&&Date.parse(e.at)>=Date.parse(event.at)))throw Error('relógio ou ordem do histórico inválida');
 const previous=projection(source,id,events),card=engine.review(previous.card||engine.newCard(source+':'+id,event.at),event.grade,event.at).card;
 return {model:MODEL,version:item.version,epoch:previous.epoch||event.id,dueAt:card.dueAt.toISOString()};
}
const due=p=>p?.status==='scheduled'&&Date.parse(p.dueAt)<=Date.now();
const eligible=(source,id)=>row(source,id)?.eligible===true;
function withLock(fn){if(!ready||!root.isSecureContext||typeof navigator.locks?.request!=='function')return Promise.reject(Error('FSRS requer contexto seguro e Web Locks; nenhuma escrita efetuada'));return navigator.locks.request(LOCK,{mode:'exclusive'},fn);}
function replaceRaw(storage,key,expected,value){if(storage.getItem(key)!==expected)throw Error('Dados alterados em outra aba. Recarregue antes de continuar.');const raw=JSON.stringify(value);storage.setItem(key,raw);return raw;}
function objectiveRows(source,attempts,accept=()=>true){
 const out=[];for(const x of sources.get(source)?.values()||[]){if(!x.eligible)continue;const ev=objectiveEvents(attempts,x.id,a=>accept(a,x.item));const p=projection(source,x.id,ev);if(p.status==='scheduled'||p.status==='needs_reassessment')out.push({id:x.id,topic:x.topic,due:p.dueAt,status:p.status,source});}
 return out;
}
root.AGUFSRS={register,start,get ready(){return ready},model:MODEL,retention:RETENTION,approved,eligible,nativeEvents,objectiveEvents,projection,stamp,due,dateCivil,clock,withLock,replaceRaw,objectiveRows};
})(globalThis);
