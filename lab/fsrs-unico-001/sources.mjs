// FSRS-UNICO-002: read-only adapters for native AGU Quiz storage.
// Legal/edition approval is an explicit input, never inferred from the existence of an answer.
import {project,topicProjection,nativeReviewEvents} from './preflight.mjs';
import {instant} from './contracts.mjs';
export const KEYS=Object.freeze({review:'agu_quiz_revisao_inteligente_v1',main:'agu_quiz_mvp1_2026',current:'agu_gov_003_treino_vigente_v1',sim:'agu_simulados_v1',study:'agu_estudo_integrado_s16_v1'});
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),own=(o,k)=>Object.hasOwn(o,k),id=x=>typeof x==='string'&&x.length>0;
const k=(kind,id)=>JSON.stringify([kind,id]);
const copy=x=>structuredClone(x);
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
export const sha256=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),v=>v.toString(16).padStart(2,'0')).join('');
function parse(items,key,fallback){
 if(!own(items,key))return copy(fallback);
 assert(typeof items[key]==='string','invalid raw category '+key);
 const p=JSON.parse(items[key]);assert(obj(p),'invalid category '+key);return p;
}
export function readS20(bundle,validate){
 assert(typeof validate==='function','native backup validator required');
 const raw=typeof bundle==='string'?bundle:JSON.stringify(bundle);
 const b=validate(raw);
 assert(b?.schema==='agu-portable-local-s20-v1'&&b.version===1&&obj(b.items),'invalid S20');
 assert(Object.values(b.items).every(x=>typeof x==='string'),'non-raw S20 category');
 return copy(b.items);
}
// Simulados are stored separately from S20 in the current app. Accept their own
// validated raw category, never silently claim they were exported by S20.
export async function collect({items,nativeCatalog,currentItems,authoredItems,simBank,contracts,approval,at}){
 instant(at);assert(obj(items)&&Array.isArray(nativeCatalog)&&Array.isArray(currentItems)&&Array.isArray(authoredItems)&&Array.isArray(simBank)&&obj(contracts)&&typeof approval==='function','missing verified inputs');
 assert(typeof contracts.currentEligible==='function'&&typeof contracts.currentGrade==='function'&&typeof contracts.currentHistory==='function'&&typeof contracts.simDB==='function'&&typeof contracts.simQuestion==='function','missing native contracts');
 const review=parse(items,KEYS.review,{schema:'agu-review-v1',cards:{},attempts:[]});
 const main=parse(items,KEYS.main,{version:1,answers:[],reviews:[]});
 const current=parse(items,KEYS.current,{schema:1,attempts:[]});
 const sim=parse(items,KEYS.sim,{schema:'agu-simulado-local-v1',active:null,history:[]});
 const study=parse(items,KEYS.study,{sessions:[]});
 assert(main.version===1&&Array.isArray(main.answers)&&Array.isArray(main.reviews),'invalid main');
 assert(review.schema==='agu-review-v1'&&obj(review.cards)&&Array.isArray(review.attempts),'invalid review');
 assert(contracts.currentHistory(current,currentItems),'invalid current history');
 assert(contracts.simDB(sim),'invalid simulations');
 const catalog=[],events=[],excluded=[],pending=[],sourceIds=new Map(),byKey=new Map(),evidence=new Map();
 const add=async (source,kind,item,topic,edition,eligible)=>{
  assert(id(item.id)&&id(topic),'invalid catalog identity');
  const key=k(kind,item.id),version=await sha256(JSON.stringify([kind,item.id,edition??null,item]));
  assert(!byKey.has(key),'catalog collision '+key);
  const decision=approval({source,kind,id:item.id,version,edition:edition??null,item:copy(item)});
  const row={id:item.id,kind,code:item.code??topic,topic,version,eligible:eligible===true&&decision===true,suspended:item.editorialStatus==='suspenso',annulled:item.status==='anulada'};
  byKey.set(key,row);evidence.set(key,{source,edition:edition??null,item});catalog.push(row);return row;
 };
 const addEvent=(source,originalId,row,fields)=>{
  assert(id(originalId),'invalid event ID');
  // Source-specific ID is retained as provenance. Do not collapse distinct
  // attempts by same item or timestamp; exact same raw ID across sources
  // needs manual reconciliation, rather than double-counting.
  if(sourceIds.has(originalId))throw Error('duplicate or cross-source event identity: '+originalId);
  sourceIds.set(originalId,source);
  events.push({id:JSON.stringify([source,originalId]),itemId:row.id,kind:row.kind,topic:row.topic,...fields});
 };
 for(const x of nativeCatalog){
  assert(['flashcard','official'].includes(x.kind),'unknown native kind');
  await add('review',x.kind,x,x.code,x.editorialVersion??null,x.eligible===true&&x.status!=='anulada'&&x.editorialStatus!=='suspenso');
 }
 for(const x of currentItems)await add('current','official',x,x.code,x.edition??null,contracts.currentEligible(x));
 for(const x of authoredItems)await add('main','objective',x,x.curricularIds?.length===1?x.curricularIds[0]:x.topic,x.editorialVersion??null,Array.isArray(x.opts)&&Number.isInteger(x.right)&&x.right>=0&&x.right<x.opts.length);
 for(const x of simBank)await add('sim','objective',x,x.curricularId,x.version,contracts.simQuestion(x));
 const native=nativeReviewEvents(review,catalog.filter(x=>evidence.get(k(x.kind,x.id)).source==='review'));
 const bad=new Set(native.mismatches),proofs=Object.create(null);
 // Every historical attempt is either normalized or explicitly retained outside scheduling.
 // Native editorialVersion is necessary but not sufficient: caller must prove the exact
 // content fingerprint. No proof can be fabricated from the current catalog alone.
 for(const a of review.attempts){
  const row=byKey.get(k(a.kind,a.itemId));
  if(!row||evidence.get(k(row.kind,row.id)).source!=='review'){excluded.push({source:'review',id:a.id,reason:'orphan_or_alias'});continue;}
  const version=a.fsrsContentVersion===row.version?row.version:null;
  addEvent('review',a.id,row,{version,at:a.at,rating:a.rating,correct:a.correct,source:'native-review'});
 }
 for(const a of main.answers){
  assert(id(a.id)&&id(a.question),'invalid main answer');
  const row=byKey.get(k('objective',a.question));
  // Historical official bank and ungraded discursive answers stay historical.
  if(!row||evidence.get(k(row.kind,row.id)).source!=='main'||typeof a.correct!=='boolean'||a.origin!=='inédita'){
   excluded.push({source:'main',id:a.id,reason:'historical_or_ungraded_or_unmapped'});continue;
  }
  const x=evidence.get(k(row.kind,row.id)).item;
  if(!Array.isArray(x.opts)||!Number.isInteger(a.selected)||a.selected<0||a.selected>=x.opts.length||a.correct!==(a.selected===x.right)){
   pending.push({source:'main',id:a.id,item:row.id,reason:'answer_key_or_format_mismatch'});bad.add(k(row.kind,row.id));continue;
  }
  addEvent('main',a.id,row,{version:a.fsrsContentVersion===row.version?row.version:null,at:a.date,rating:null,correct:a.correct,source:'objective-verified'});
 }
 for(const a of current.attempts){
  const row=byKey.get(k('official',a.question)),x=evidence.get(k('official',a.question))?.item;
  assert(row&&x&&contracts.currentGrade(x,a.selected)===a.correct,'current answer mismatch');
  addEvent('current',a.id,row,{version:a.fsrsContentVersion===row.version?row.version:null,at:a.date,rating:null,correct:a.correct,source:'objective-verified'});
 }
 for(const session of [...sim.history,...(sim.active?[sim.active]:[])]){
  for(const [i,a] of session.answers.entries()){
   if(a.choice===null){excluded.push({source:'sim',id:session.id+':'+i,reason:'blank'});continue;}
   const q=session.questions[i],row=byKey.get(k('objective',q.id)),currentQ=evidence.get(k('objective',q.id));
   if(!row||currentQ?.source!=='sim'||!eq(q,currentQ.item)||!session.finishedAt&&!a.revealed){
    pending.push({source:'sim',id:session.id+':'+i,item:q.id,reason:'edition_or_evaluation_pending'});if(row)bad.add(k(row.kind,row.id));continue;
   }
   // Old simulations have no per-answer time; finishedAt is not the retrieval time.
   if(!a.answeredAt||a.fsrsContentVersion!==row.version){
    pending.push({source:'sim',id:session.id+':'+i,item:q.id,reason:'no_verified_individual_time_or_version'});bad.add(k(row.kind,row.id));continue;
   }
   let stamp;try{stamp=+instant(a.answeredAt);}catch{stamp=NaN;}
   if(!Number.isFinite(stamp)||stamp<Date.parse(session.startedAt)||stamp>Date.parse(session.finishedAt??at)){
    pending.push({source:'sim',id:session.id+':'+i,item:q.id,reason:'invalid_individual_time'});bad.add(k(row.kind,row.id));continue;
   }
   addEvent('sim',session.id+':'+i,row,{version:row.version,at:a.answeredAt,rating:null,correct:a.choice===q.correct,source:'objective-verified'});
  }
 }
 // No automatic proof for old data. New items may be proven only when a complete
 // fresh snapshot has no attempts, no prior card and no ambiguous alias.
 // This first adapter deliberately has no write authority or production proof issuer.
 const historicalTopics=new Set(main.reviews.map(x=>x.topic));
 for(const row of catalog){
  const key=k(row.kind,row.id),ev=events.filter(e=>e.kind===row.kind&&e.itemId===row.id);
  if(bad.has(key)||historicalTopics.has(row.topic)||!row.eligible)continue;
  // Explicit future version stamp plus exact event IDs; native count mismatch blocks.
  // Nonempty replay requires caller's independent history proof below.
  if(!ev.length&&!own(review.cards,row.id)&&!pending.some(x=>x.item===row.id)&&!excluded.some(x=>x.id===row.id)){
   // Absence alone is NOT completeness: leave unproven until actual root integration.
   continue;
  }
 }
 const sourceHashes=Object.fromEntries(await Promise.all(Object.entries(items).map(async ([key,raw])=>[key,await sha256(raw)])));
 return {catalog,events,proofs,blocked:[...bad],excluded,pending,sourceHashes,integrated:copy(study),legacyTopicAgenda:copy(main.reviews)};
}
export async function preview(input,independentProofs={}){
 const n=await collect(input),proofs=Object.create(null);
 for(const [key,p] of Object.entries(independentProofs)){
  if(n.blocked.includes(key)||!n.catalog.some(x=>k(x.kind,x.id)===key))continue;
  proofs[key]=copy(p);
 }
 const result=await project({catalog:n.catalog,events:n.events,proofs,at:input.at});
 return {...n,...result,topics:topicProjection(result.entries,input.at)};
}
