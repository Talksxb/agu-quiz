// Synthetic-only transactional pilot. Not imported by any product entrypoint.
import {makeAdapter} from '../flash-srs-002/adapter.mjs';
import {grades,instant,civil,legacy} from '../flash-srs-002/contracts.mjs';
export const KEY='agu_quiz_revisao_inteligente_v1',EXT='flashSrsPilotV1',LOCK='agu-synthetic-fsrs-pilot-v1';
const zone='America/Sao_Paulo',MAX_BYTES=3*1024*1024;
const own=(o,k)=>Object.hasOwn(o,k),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const obj=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
const validId=id=>typeof id==='string'&&/^[a-zA-Z0-9-]{1,120}$/.test(id)&&!['constructor','prototype'].includes(id);
const fail=m=>{throw Error(m)};
const dayPlus=(day,n)=>{const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const monday=day=>dayPlus(day,-((new Date(day+'T12:00:00Z').getUTCDay()+6)%7));
function parse(raw){
 const s=raw===null?{schema:'agu-review-v1',cards:{},attempts:[]}:JSON.parse(raw);
 if(!obj(s)||s.schema!=='agu-review-v1'||!obj(s.cards)||!Array.isArray(s.attempts)||s.attempts.length>20000)fail('invalid legacy');
 const ids=new Set();for(const a of s.attempts){if(!obj(a)||!validId(a.id)||ids.has(a.id)||!validId(a.itemId))fail('invalid attempt identity');ids.add(a.id);}
 return s;
}
const fingerprint=x=>JSON.stringify([x.id,x.code,x.front,x.back,x.editorialVersion??null,x.validation??null]);
const events=(s,id)=>s.attempts.filter(a=>a.itemId===id);
const blank=()=>({schema:1,model:'FSRS-6',retention:0.9,enabled:false,cohort:{},ledger:[],lastAt:null});
function extension(s){
 if(!own(s,EXT))return blank();
 const p=s[EXT];
 if(!obj(p)||p.schema!==1||p.model!=='FSRS-6'||p.retention!==.9||typeof p.enabled!=='boolean'||!obj(p.cohort)||!Array.isArray(p.ledger)||p.ledger.length>20000)fail('unsupported pilot extension');
 if(p.lastAt!==null)instant(p.lastAt);
 const ledger=new Map();let prev=-Infinity;
 for(const row of p.ledger){
  if(!obj(row)||!validId(row.id)||!validId(row.itemId)||!['pilot-new','pilot-review','legacy-review'].includes(row.mode)||ledger.has(row.id))fail('invalid pilot ledger');
  const at=+instant(row.at);if(at<prev)fail('pilot clock regression');prev=at;
  const a=s.attempts.find(a=>a.id===row.id);if(!a||a.itemId!==row.itemId||a.at!==row.at||a.kind!=='flashcard'||!grades.includes(a.rating))fail('pilot ledger mismatch');
  ledger.set(row.id,row);
 }
 if((p.ledger.at(-1)?.at??null)!==p.lastAt)fail('invalid pilot clock');
 const seen=new Set();
 for(const [id,c] of Object.entries(p.cohort)){
  if(!validId(id)||!obj(c)||typeof c.fingerprint!=='string'||!Array.isArray(c.ids)||!c.ids.length)fail('invalid cohort');
  for(const [i,a] of c.ids.entries()){
   const row=ledger.get(a);if(!row||row.itemId!==id||row.mode!==(i===0?'pilot-new':'pilot-review')||seen.has(a))fail('cohort provenance mismatch');
   seen.add(a);
  }
 }
 if([...ledger.values()].some(r=>r.mode!=='legacy-review'&&!seen.has(r.id)))fail('orphan cohort ledger');
 return p;
}
async function replay(engine,s,p,item){
 const c=p.cohort[item.id],ev=events(s,item.id),st=s.cards[item.id];
 if(!c||c.fingerprint!==fingerprint(item)||!eq(ev.map(a=>a.id),c.ids)||!st||st.seen!==ev.length||st.last!==ev.at(-1)?.at||st.due!==ev.at(-1)?.due||st.stage!==ev.at(-1)?.stage||st.ease!==ev.at(-1)?.rating)fail('cohort changed: disable pilot');
 let card=engine.newCard(item.id,ev[0].at),previous=-Infinity;
 for(const a of ev){
  const t=+instant(a.at);if(t<=previous||a.kind!=='flashcard'||a.correct!==null||a.selected!==null||a.code!==item.code||!grades.includes(a.rating))fail('incomplete pilot history');
  card=engine.review(card,a.rating,a.at).card;previous=t;
 }
 return card;
}
function legacyDue(s,id,day){
 const st=s.cards[id];return !!st&&Number.isInteger(st.seen)&&st.seen>0&&Number.isInteger(st.stage)&&st.stage>=0&&st.stage<=3&&/^\d{4}-\d\d-\d\d$/.test(st.due)&&st.due<=day;
}
// Independent, synchronous validation of the additive backup extension.
// Disabled extensions retain provenance even when subsequent legacy ratings exist.
export function validatePilotBackup(s){
 try{
  if(!obj(s)||!own(s,EXT))return true;
  const state=parse(JSON.stringify(s)),p=extension(state);
  const byId=new Map(state.attempts.map((a,i)=>[a.id,{a,i}]));
  const exactKeys=(o,ks)=>Object.keys(o).length===ks.length&&ks.every(k=>own(o,k));
  if(!exactKeys(p,['schema','model','retention','enabled','cohort','ledger','lastAt']))return false;
  let index=-1;
  for(const row of p.ledger){
   if(!exactKeys(row,['id','itemId','mode','at']))return false;
   const {a,i}=byId.get(row.id);
   if(own(a,'integratedSessionId')&&(typeof a.integratedSessionId!=='string'||!/^ags-[a-zA-Z0-9-]{1,126}$/.test(a.integratedSessionId)))return false;
   if(i<=index||a.correct!==null||a.selected!==null||!Number.isInteger(a.stage)||a.stage<0||a.stage>3||a.origin!=='flashcard_autoral'||typeof a.code!=='string'||a.due!==dayPlus(civil(a.at,zone),[1,7,21,45][a.stage]))return false;
   index=i;
  }
  for(const [id,c] of Object.entries(p.cohort)){
   if(!exactKeys(c,['fingerprint','ids'])||c.fingerprint.length>30000)return false;
   const f=JSON.parse(c.fingerprint);
   if(!Array.isArray(f)||f.length!==6||f[0]!==id||typeof f[1]!=='string'||typeof f[2]!=='string'||typeof f[3]!=='string')return false;
   const ev=events(state,id),prefix=ev.slice(0,c.ids.length);
   if(!eq(prefix.map(a=>a.id),c.ids))return false;
   let prior=0,last=-Infinity,errors=0;
   for(const a of prefix){
    const t=+instant(a.at),step=legacy(prior,a.rating);
    if(t<=last||a.code!==f[1]||a.stage!==step.stage||a.due!==dayPlus(civil(a.at,zone),step.days))return false;
    last=t;prior=step.stage;errors+=a.rating==='errei'?1:0;
   }
   if(p.enabled){
    const st=state.cards[id],a=prefix.at(-1);
    if(ev.length!==prefix.length||!obj(st)||st.seen!==prefix.length||st.errors!==errors||st.stage!==a.stage||st.due!==a.due||st.last!==a.at||st.ease!==a.rating||st.lastCorrect!==null)return false;
   }
  }
  return true;
 }catch{return false;}
}

export async function createPilot({storage,locks,catalog,synthetic,hostname,idFactory=()=> 'rv-'+crypto.randomUUID()}){
 // Production deliberately cannot opt in. This is a loopback CI lab, not a public pilot.
 if(synthetic!==true||!['127.0.0.1','localhost'].includes(hostname)||typeof locks?.request!=='function')fail('synthetic loopback and Web Locks required');
 if(!Array.isArray(catalog))fail('catalog required');
 const all=new Map();for(const x of catalog){
  if(!validId(x?.id)||all.has(x.id))fail('invalid catalog');
  all.set(x.id,structuredClone(x));
 }
 const eligible=[...all.values()].filter(x=>x.kind==='flashcard'&&!x.suspended&&x.status!=='suspenso'&&x.status!=='anulada'&&typeof x.front==='string'&&typeof x.back==='string');
 const eligibleIds=new Set(eligible.map(x=>x.id)),engine=await makeAdapter('FSRS-6',.9);
 async function queue(s,p,at){
  const t=+instant(at),day=civil(at,zone),week=monday(day),due=[],fresh=[],schedule={};
  if(p.enabled&&p.lastAt!==null&&t<+instant(p.lastAt))fail('clock regression');
  if(p.enabled&&Object.keys(p.cohort).some(id=>!eligibleIds.has(id)))fail('cohort unavailable: disable pilot');
  for(const x of eligible){
   const st=s.cards[x.id],ev=events(s,x.id);
   if(p.enabled&&own(p.cohort,x.id)){
    const card=await replay(engine,s,p,x);
    schedule[x.id]=card.dueAt.toISOString();if(+card.dueAt<=t)due.push({id:x.id,mode:'pilot-review',dueAt:schedule[x.id]});
   }else if(legacyDue(s,x.id,day))due.push({id:x.id,mode:'legacy-review',dueAt:st.due});
   else if(!own(s.cards,x.id)&&ev.length===0)fresh.push({id:x.id,mode:'pilot-new',dueAt:null});
  }
  // New admissions only after due work cleared. Weekly cost is a proxy, not measured study time.
  const rows=p.ledger.filter(r=>monday(civil(r.at,zone))===week),newCount=rows.filter(r=>r.mode==='pilot-new').length;
  const usedSeconds=rows.reduce((n,r)=>n+(r.mode==='pilot-new'?45:25),0);
  const slots=p.enabled&&!due.length?Math.max(0,Math.min(6-newCount,Math.floor((3600-usedSeconds)/45))):0;
  return {enabled:p.enabled,entries:[...due.sort((a,b)=>a.dueAt.localeCompare(b.dueAt)||a.id.localeCompare(b.id)),...fresh.slice(0,slots)],newCount,usedSeconds,slots,schedule};
 }
 const raw=()=>storage.getItem(KEY);
 function commit(expected,s){
  if(raw()!==expected)fail('stale snapshot');
  if(!validatePilotBackup(s))fail('invalid pilot extension');
  const bytes=JSON.stringify(s);
  if(new TextEncoder().encode(bytes).length>MAX_BYTES)fail('pilot category exceeds 3 MB safety limit');
  storage.setItem(KEY,bytes); // exactly one category write, atomic on quota failure
  return bytes;
 }
 function transact(expected,fn){return locks.request(LOCK,{mode:'exclusive'},async()=>{
  if(raw()!==expected)fail('stale snapshot');
  return fn(parse(expected));
 });}
 async function inspect(at){
  const expected=raw(),s=parse(expected),p=extension(s);
  return {expected,...await queue(s,p,at)};
 }
 async function setEnabled(expected,enabled,at){
  instant(at);if(typeof enabled!=='boolean')fail('invalid opt-in');
  return transact(expected,async s=>{
   const p=extension(s);
   if(p.enabled===enabled)return expected;
   if(enabled){
    if(s.librarySession?.status==='em_andamento')fail('finish legacy session first');
    await queue(s,{...p,enabled:true},at);
   }
   // Disable never rewinds attempts or restores a prior snapshot.
   return commit(expected,{...s,[EXT]:{...p,enabled}});
  });
 }
 async function rate(expected,id,grade,at,{session=false,integratedSessionId=null}={}){
  if(integratedSessionId!==null&&(session||typeof integratedSessionId!=='string'||!/^ags-[a-zA-Z0-9-]{1,126}$/.test(integratedSessionId)))fail('invalid integrated session reference');
  if(!grades.includes(grade))fail('invalid grade');instant(at);
  return transact(expected,async s=>{
   const p=extension(s);if(!p.enabled)fail('pilot disabled');
   const round=s.librarySession?.status==='em_andamento'?s.librarySession:null;
   if(round&&(!session||round.order[round.index]!==id||!round.revealed||round.ratings[id]))fail('legacy session in progress or invalid evaluation');
   if(session&&!round)fail('session missing');
   const q=await queue(s,p,at),entry=q.entries.find(e=>e.id===id),item=all.get(id);
   if(!entry||!item)fail('not in effective queue');
   const old=s.cards[id]??{stage:0,seen:0,errors:0};
   const step=legacy(old.stage??0,grade),attemptId=idFactory();
   if(!validId(attemptId)||!attemptId.startsWith('rv-')||s.attempts.some(a=>a.id===attemptId))fail('duplicate attempt');
   const due=dayPlus(civil(at,zone),step.days),attempt={...(item.editorialVersion?{editorialCardVersion:item.editorialVersion}:{}),id:attemptId,itemId:id,kind:'flashcard',code:item.code,at,rating:grade,selected:null,correct:null,sourceStatus:item.validation??'synthetic',due,stage:step.stage,origin:'flashcard_autoral',...(integratedSessionId?{integratedSessionId}:{})};
   const st={stage:step.stage,due,seen:(old.seen??0)+1,errors:(old.errors??0)+(grade==='errei'?1:0),ease:grade,last:at,lastCorrect:null};
   let dueAt=null,cohort={...p.cohort};
   if(entry.mode!=='legacy-review'){
    const card=entry.mode==='pilot-new'?engine.newCard(id,at):await replay(engine,s,p,item);
    if(card.lastReviewAt&&+instant(at)<=+card.lastReviewAt)fail('non-increasing card clock');
    dueAt=engine.review(card,grade,at).card.dueAt.toISOString();
    cohort[id]={fingerprint:fingerprint(item),ids:[...(cohort[id]?.ids??[]),attemptId]};
   }
   const next={...s,cards:{...s.cards,[id]:st},attempts:[...s.attempts,attempt],[EXT]:{...p,cohort,ledger:[...p.ledger,{id:attemptId,itemId:id,mode:entry.mode,at}],lastAt:at}};
   if(round){const ratings={...round.ratings,[id]:attemptId},pending=round.order.findIndex((v,i)=>i>round.index&&!ratings[v]),wrap=round.order.findIndex(v=>!ratings[v]);next.librarySession={...round,ratings,index:pending>=0?pending:wrap>=0?wrap:round.index,revealed:false,status:wrap<0?'concluida':'em_andamento',updatedAt:at};}
   const bytes=commit(expected,next);
   return {attempt,legacyDue:due,dueAt,expected:bytes};
  });
 }
 return {inspect,setEnabled,rate};
}
