// Experimental, pure, in-memory observer. Never writes to product storage.
import {makeAdapter} from '../flash-srs-002/adapter.mjs';
import {grades,instant,civil,legacy,copy} from '../flash-srs-002/contracts.mjs';
export const KEY='agu_quiz_revisao_inteligente_v1';
function parse(raw){
 if(raw===null)return {schema:'agu-review-v1',attempts:[],cards:{}};
 const r=JSON.parse(raw);
 if(r.schema!=='agu-review-v1'||!Array.isArray(r.attempts)||!r.cards||typeof r.cards!=='object'||Array.isArray(r.cards))throw Error('unsupported legacy snapshot');
 return r;
}
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const datePlus=(s,n)=>{const d=new Date(s+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
export async function prepare({raw,item,at,model='FSRS-6',retention=.9,zone='America/Sao_Paulo'}){
 const state=parse(raw);instant(at);
 if(!item||item.kind!=='flashcard'||item.suspended||typeof item.id!=='string'||!item.id||['__proto__','constructor','prototype'].includes(item.id))return {status:'excluded'};
 // No migration of existing legacy memories, including imported attempts without schedules.
 if(Object.hasOwn(state.cards,item.id)||state.attempts.some(a=>a.itemId===item.id))return {status:'incomplete'};
 const engine=await makeAdapter(model,retention),card=engine.newCard(item.id,at),previews=engine.preview(card,at);
 return {status:'ready',raw,itemId:item.id,at,zone,model,retention,previews:Object.fromEntries(grades.map(g=>[g,{dueAt:previews[g].card.dueAt.toISOString(),civil:civil(previews[g].card.dueAt,zone),legacyDue:datePlus(civil(at,zone),legacy(0,g).days)}]))};
}
export function observe(plan,liveRaw,attemptId){
 if(plan?.status!=='ready')return {status:'not-ready'};
 const before=parse(plan.raw),after=parse(liveRaw),event=after.attempts.at(-1);
 if(after.attempts.length!==before.attempts.length+1||!eq(after.attempts.slice(0,-1),before.attempts)||before.attempts.some(a=>a.id===attemptId)||!event||event.id!==attemptId||event.itemId!==plan.itemId||event.kind!=='flashcard'||event.correct!==null||event.selected!==null||event.at!==plan.at||!grades.includes(event.rating))return {status:'conflict'};
 const priorOthers=Object.fromEntries(Object.entries(before.cards).filter(([k])=>k!==plan.itemId)),nextOthers=Object.fromEntries(Object.entries(after.cards).filter(([k])=>k!==plan.itemId));
 const expected=plan.previews[event.rating],target=after.cards[plan.itemId],step=legacy(0,event.rating);
 if(!eq(priorOthers,nextOthers)||!target||target.seen!==1||target.stage!==step.stage||target.due!==expected.legacyDue||event.stage!==step.stage||event.due!==target.due||target.last!==event.at||target.ease!==event.rating||target.errors!==(event.rating==='errei'?1:0))return {status:'conflict'};
 return {status:'observed',attemptId,grade:event.rating,legacyDue:target.due,shadowDueAt:expected.dueAt,model:plan.model,retention:plan.retention};
}
// Discarding shadow never restores an old snapshot over live history.
export function discard(observation,liveRaw){parse(liveRaw);return {status:'discarded',liveRaw};}
export function unchanged(expected,actual){return expected===actual;}
