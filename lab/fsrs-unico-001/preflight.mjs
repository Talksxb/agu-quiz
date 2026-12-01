// FSRS-UNICO-001: projection/preflight only; no persistence, product imports or DOM.
// Same audited FSRS-6 adapter and package lock as FLASH-SRS-GH-PUBLISH-001.
import {makeAdapter} from './adapter.mjs';
import {grades,instant} from './contracts.mjs';
const kinds=new Set(['flashcard','official','objective']);
const own=(o,k)=>Object.hasOwn(o,k);
const id=x=>typeof x==='string'&&x.length>0&&x.length<=300&&!['__proto__','constructor','prototype'].includes(x);
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const clone=x=>structuredClone(x);
const key=x=>JSON.stringify([x.kind,x.id]);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export const MODEL='FSRS-6', RETENTION=.9;
function eligible(x){
 return kinds.has(x.kind)&&x.eligible===true&&x.suspended!==true&&x.annulled!==true&&id(x.version)&&id(x.topic);
}
function grade(x,e){
 if(e.kind!==x.kind||e.itemId!==x.id||e.version!==x.version||e.topic!==x.topic)throw Error('identity/version mismatch');
 // An explicit legal/editorial eligibility decision is supplied by the caller, never inferred here.
 if(x.kind==='flashcard'){
  if(!grades.includes(e.rating)||e.correct!==null)throw Error('flashcard evaluation missing');
  return e.rating;
 }
 if(typeof e.correct!=='boolean')throw Error('objective evaluation missing');
 if(e.correct===false)return 'errei';
 // Native official four-button evaluation when available. Binary objective answers:
 // verified correct -> Good, incorrect -> Again, not an invented ease rating.
 if(e.rating===null&&e.source==='objective-verified')return 'lembrei';
 if(!grades.includes(e.rating))throw Error('evaluation missing');
 return e.rating;
}
export async function project({catalog,events,proofs={},at}){
 const now=+instant(at);
 if(!Array.isArray(catalog)||!Array.isArray(events)||!object(proofs))throw Error('invalid snapshot');
 const byKey=new Map(),seen=new Set(),history=new Map();
 for(const x of catalog){if(!object(x)||!id(x.id)||!kinds.has(x.kind)||byKey.has(key(x)))throw Error('invalid catalog');byKey.set(key(x),x);}
 for(const e of events){
  if(!object(e)||!id(e.id)||seen.has(e.id)||!id(e.itemId)||!kinds.has(e.kind))throw Error('duplicate/invalid event');
  seen.add(e.id);const k=key({kind:e.kind,id:e.itemId});if(!history.has(k))history.set(k,[]);history.get(k).push(e);
 }
 const engine=await makeAdapter(MODEL,RETENTION),entries=[];
 for(const [k,x] of byKey){
  const ev=history.get(k)||[],row={key:k,id:x.id,kind:x.kind,topic:x.topic,historyCount:ev.length,dueAt:null};
  if(!eligible(x)){entries.push({...row,status:'excluded'});continue;}
  const p=own(proofs,k)?proofs[k]:null;
  // Explicit evidence gate: never turn absent, truncated, imported-only or version-ambiguous history into "new".
  if(!object(p)||p.complete!==true||p.version!==x.version||p.count!==ev.length||!same(p.ids,ev.map(e=>e.id))){
   entries.push({...row,status:'needs_reassessment',reason:'history_not_proven'});continue;
  }
  if(!ev.length){entries.push({...row,status:'new'});continue;}
  try{
   let prev=-Infinity,card=engine.newCard(k,ev[0].at);
   for(const e of ev){
    const t=+instant(e.at);if(t<=prev||t>now)throw Error('time order');
    card=engine.review(card,grade(x,e),e.at).card;prev=t;
   }
   entries.push({...row,status:'scheduled',dueAt:card.dueAt.toISOString()});
  }catch(e){entries.push({...row,status:'needs_reassessment',reason:String(e.message)});}
 }
 const orphanEvents=events.filter(e=>!byKey.has(key({kind:e.kind,id:e.itemId}))).map(e=>e.id);
 return {model:MODEL,retention:RETENTION,entries,orphanEvents};
}
export function topicProjection(entries,at){
 const t=+instant(at),topics=new Map();
 for(const e of entries){
  if(!id(e.topic)||e.status==='excluded')continue;
  const row=topics.get(e.topic)||{topic:e.topic,dueAt:null,dueCount:0,newCount:0,reassessmentCount:0};
  if(e.status==='scheduled'){const d=+instant(e.dueAt);if(row.dueAt===null||d<+instant(row.dueAt))row.dueAt=e.dueAt;if(d<=t)row.dueCount++;}
  else if(e.status==='new')row.newCount++;
  else if(e.status==='needs_reassessment')row.reassessmentCount++;
  else throw Error('unknown projection status');
  topics.set(e.topic,row);
 }
 return [...topics.values()];
}
// Read-only normalization for the native review category. Completeness and editorial version
// are NOT manufactured from "seen"; proof is a separately supplied, reconciled decision.
// Preserve native attempts verbatim in the caller's archive; this returns projections only.
export function nativeReviewEvents(state,catalog){
 if(!object(state)||state.schema!=='agu-review-v1'||!Array.isArray(state.attempts)||!object(state.cards))throw Error('invalid native review snapshot');
 const indexed=new Map(catalog.map(x=>[key(x),x]));
 const events=state.attempts.map(a=>{
  if(!object(a)||!id(a.id)||!id(a.itemId)||!['flashcard','official'].includes(a.kind))throw Error('invalid native attempt');
  const item=indexed.get(key({kind:a.kind,id:a.itemId}));
  return {id:a.id,itemId:a.itemId,kind:a.kind,topic:item?.topic??a.code,version:a.editorialCardVersion??null,at:a.at,rating:a.rating,correct:a.correct,source:'native-review'};
 });
 const mismatches=[];
 for(const x of catalog.filter(x=>['flashcard','official'].includes(x.kind))){
  const raw=state.attempts.filter(a=>a.kind===x.kind&&a.itemId===x.id),s=own(state.cards,x.id)?state.cards[x.id]:null;
  if((raw.length===0&&s)||(raw.length>0&&(!s||s.seen!==raw.length||s.last!==raw.at(-1).at||s.due!==raw.at(-1).due||s.stage!==raw.at(-1).stage||s.ease!==raw.at(-1).rating)))mismatches.push(key(x));
  if(raw.some(a=>a.code!==x.code))mismatches.push(key(x));
 }
 return {events:clone(events),mismatches:[...new Set(mismatches)]};
}
