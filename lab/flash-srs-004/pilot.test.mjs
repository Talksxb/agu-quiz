import test from 'node:test';
import assert from 'node:assert/strict';
import {createPilot,KEY,EXT} from './pilot.mjs';
const at='2026-11-30T15:00:00.000Z',later='2026-11-30T15:10:00.000Z';
const cards=Array.from({length:10},(_,i)=>({id:'test-'+i,kind:'flashcard',code:'ADM-06',front:'Q'+i,back:'A'+i,validation:'synthetic'}));
const legacy={schema:'agu-review-v1',cards:{},attempts:[],created:at,unknown:{keep:true}};
function fixture(initial=legacy,catalog=cards){
 let value=JSON.stringify(initial),quota=false,tail=Promise.resolve(),n=0;
 const storage={getItem:()=>value,setItem:(k,v)=>{assert.equal(k,KEY);if(quota)throw Error('QuotaExceededError');value=v;}};
 const locks={request:(name,opts,fn)=>{const p=tail.then(fn);tail=p.catch(()=>{});return p;}};
 const options={storage,locks,catalog,synthetic:true,hostname:'localhost',idFactory:()=> 'rv-pilot-'+(++n)};
 return {options,raw:()=>value,quota:v=>quota=v,mutate:fn=>{value=JSON.stringify(fn(JSON.parse(value)));}};
}
test('disabled by default; explicit activation; learning; rollback preserves all attempts',async()=>{
 const f=fixture(),p=await createPilot(f.options),start=f.raw();
 assert.equal((await p.inspect(at)).enabled,false);assert.equal(f.raw(),start);
 await assert.rejects(p.rate(start,'test-0','errei',at),/disabled/);
 const active=await p.setEnabled(start,true,at),q=await p.inspect(at);assert.equal(q.entries.length,6);
 const r=await p.rate(active,'test-0','errei',at);assert.equal(r.dueAt,later);assert.equal(r.legacyDue,'2026-12-01');
 assert.equal((await p.inspect('2026-11-30T15:09:59.000Z')).entries.some(e=>e.id==='test-0'),false);
 const due=await p.inspect(later);assert.deepEqual(due.entries.map(e=>e.id),['test-0']);
 const again=await p.rate(due.expected,'test-0','lembrei',later),before=JSON.parse(f.raw());
 const off=await p.setEnabled(again.expected,false,later),after=JSON.parse(off);
 assert.deepEqual(after.attempts,before.attempts);assert.deepEqual(after.cards,before.cards);assert.deepEqual(after.unknown,legacy.unknown);assert.equal(after[EXT].enabled,false);
 assert.equal((await p.inspect(later)).entries.some(e=>e.id==='test-0'),false);
});
test('weekly new cap; due first; imported histories and official/suspended excluded',async()=>{
 const imported={...legacy,attempts:[{id:'rv-import',itemId:'test-0',kind:'flashcard',at,rating:'facil'}]};
 const f=fixture(imported,[...cards,{...cards[0],id:'official',kind:'official'},{...cards[0],id:'suspended',suspended:true}]),p=await createPilot(f.options);
 await p.setEnabled(f.raw(),true,at);
 for(let i=0;i<6;i++){const q=await p.inspect(at);assert.ok(!q.entries.some(e=>['test-0','official','suspended'].includes(e.id)));await p.rate(q.expected,q.entries[0].id,'facil',at);}
 const q=await p.inspect(at);assert.equal(q.newCount,6);assert.equal(q.entries.length,0);
 assert.equal((await p.inspect('2026-12-07T15:00:00.000Z')).newCount,0);
});
test('stale tabs and quota fail without loss; later writes retained on disable',async()=>{
 const f=fixture(),a=await createPilot(f.options),b=await createPilot(f.options);await a.setEnabled(f.raw(),true,at);
 const old=f.raw(),results=await Promise.allSettled([a.rate(old,'test-0','errei',at),b.rate(old,'test-0','errei',at)]);
 assert.equal(results.filter(r=>r.status==='fulfilled').length,1);assert.equal(JSON.parse(f.raw()).attempts.length,1);
 const saved=f.raw();f.quota(true);await assert.rejects(a.rate(saved,'test-0','lembrei',later),/Quota/);assert.equal(f.raw(),saved);f.quota(false);
 f.mutate(s=>({...s,attempts:[...s.attempts,{id:'rv-external',itemId:'other',kind:'flashcard',at:later,rating:'facil'}]}));
 await assert.rejects(a.setEnabled(saved,false,later),/stale/);
 const off=await a.setEnabled(f.raw(),false,later);assert.equal(JSON.parse(off).attempts.at(-1).id,'rv-external');
});
test('cannot activate with pending session or unsupported context, cohort drift fails closed',async()=>{
 const f=fixture({...legacy,librarySession:{status:'em_andamento'}});const p=await createPilot(f.options);
 await assert.rejects(p.setEnabled(f.raw(),true,at),/session/);
 await assert.rejects(createPilot({...f.options,hostname:'example.com'}),/loopback/);
 const g=fixture(),a=await createPilot(g.options);await a.setEnabled(g.raw(),true,at);await a.rate(g.raw(),'test-0','errei',at);
 const changed=await createPilot({...g.options,catalog:cards.map(x=>x.id==='test-0'?{...x,back:'changed'}:x)});
 await assert.rejects(changed.inspect(later),/cohort changed/);await changed.setEnabled(g.raw(),false,later);
});
