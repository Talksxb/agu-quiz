import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {createRequire} from 'node:module';
import {collect,preview,readS20,KEYS,sha256} from './sources.mjs';
import {transaction,reconcileRaw,KEY} from './transaction.mjs';
const require=createRequire(import.meta.url),root=new URL('../../',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8');
const simAPI=require('../../simulados-agu.js'),vig=require('../../questoes-vigentes.js');
const globals={};globals.window=globals;vm.runInNewContext(read('dados/questoes-vigentes-gov003.js'),globals);
const currentItems=structuredClone(globals.AGUCurrentQuestions.items),simBank=JSON.parse(read('dados/simulados-agu.json')).questions;
const author={};author.window=author;vm.runInNewContext(read('dados/questoes-autorais-backlog-adm001.js'),author);
const authoredItems=structuredClone(author.AGU_AUTHORED_BACKLOG);
const cards={};cards.window=cards;vm.runInNewContext(read('dados/flashcards-editoriais.js'),cards);
const nativeCatalog=structuredClone(cards.AGU_EDITORIAL_CARDS).map(x=>({...x,eligible:x.editorialStatus==='aprovado'}));
const at='2026-12-01T12:00:00.000Z',earlier='2026-11-30T12:00:00.000Z';
const contracts={currentEligible:vig.eligible,currentGrade:vig.grade,currentHistory:vig.validHistory,simDB:simAPI.validateDB,simQuestion:simAPI.questionOK};
const input=(items={},approval=()=>true)=>({items,nativeCatalog,currentItems,authoredItems,simBank,contracts,approval,at});
const q=currentItems.find(vig.eligible),authorQ=authoredItems[0],flash=nativeCatalog.find(x=>x.eligible);
const raw=x=>JSON.stringify(x);
const current=(attempts=[])=>({schema:1,attempts});
const main=(answers=[])=>({version:1,answers,reviews:[]});
const state=(attempts=[],cards={})=>({schema:'agu-review-v1',attempts,cards});
const key=(kind,id)=>JSON.stringify([kind,id]);
test('actual catalog sources and native validators, no invented approvals or newness',async()=>{
 const x=await preview(input({},()=>false));assert.ok(x.catalog.length>10);assert.ok(x.entries.every(e=>e.status==='excluded'));
 const y=await preview(input());assert.ok(y.entries.some(e=>e.status==='needs_reassessment'));assert.ok(y.entries.every(e=>e.status!=='new'));assert.equal(y.events.length,0);
});
test('current official answers replay only with exact version and explicit complete proof',async()=>{
 const base=await collect(input()),row=base.catalog.find(x=>x.id===q.id&&x.kind==='official');
 const a={id:'official-1',question:q.id,date:earlier,selected:q.currentKey,correct:true,fsrsContentVersion:row.version};
 const items={[KEYS.current]:raw(current([a]))},snapshot=raw(items);
 const p=await preview(input(items));assert.equal(p.entries.find(x=>x.id===q.id).status,'needs_reassessment');
 const k=key('official',q.id),proof={[k]:{complete:true,version:row.version,count:1,ids:[JSON.stringify(['current',a.id])]}};
 const ok=await preview(input(items),proof);assert.equal(ok.entries.find(x=>x.id===q.id).status,'scheduled');assert.equal(raw(items),snapshot);
});
test('main historical, ungraded and current-key mismatch are not promoted',async()=>{
 const a={id:'a1',question:authorQ.id,date:earlier,selected:authorQ.right,correct:true,origin:'inédita'};
 const b={id:'a2',question:'AGU-2023-P1-Q001',date:earlier,correct:true,origin:'oficial_cebraspe_2023'};
 const c={id:'a3',question:authorQ.id,date:earlier,correct:null,origin:'inédita'};
 const d={...a,id:'a4',correct:false};
 const x=await preview(input({[KEYS.main]:raw(main([a,b,c,d]))}));
 assert.equal(x.events.length,1);assert.equal(x.excluded.length,2);assert.equal(x.pending.length,1);assert.ok(x.blocked.includes(key('objective',authorQ.id)));
});
test('native imported attempts without matching count do not replay',async()=>{
 const a={id:'rv-1',itemId:flash.id,kind:'flashcard',code:flash.code,at:earlier,rating:'facil',correct:null,stage:2,due:'2026-12-21'};
 const items={[KEYS.review]:raw(state([a],{[flash.id]:{seen:2,last:earlier,due:a.due,stage:2,ease:'facil'}}))};
 const x=await preview(input(items));assert.ok(x.blocked.includes(key('flashcard',flash.id)));assert.equal(x.events[0].version,null);
});
test('real simulation fixture: historical response without individual timestamp remains pending',async()=>{
 const q=simBank[0],s={id:'sim-test-1',mode:'estudo',strategy:'misto',startedAt:'2026-11-29T12:00:00.000Z',deadlineAt:null,finishedAt:earlier,reason:'manual',questions:[q],answers:[{choice:q.correct,confidence:'alta',revealed:true}],cursor:0};
 const db={schema:'agu-simulado-local-v1',active:null,history:[s]};assert.equal(simAPI.validateDB(db),true);
 const x=await preview(input({[KEYS.sim]:raw(db)}));assert.equal(x.pending.find(x=>x.item===q.id).reason,'no_verified_individual_time_or_version');assert.equal(x.events.length,0);
});
test('cross-source duplicate IDs fail closed and wrong official key is refused',async()=>{
 const a={id:'duplicate',question:authorQ.id,date:earlier,selected:authorQ.right,correct:true,origin:'inédita'};
 const b={id:'duplicate',question:q.id,date:earlier,selected:q.currentKey,correct:true};
 await assert.rejects(collect(input({[KEYS.main]:raw(main([a])),[KEYS.current]:raw(current([b]))})),/duplicate/);
 await assert.rejects(collect(input({[KEYS.current]:raw(current([{...b,correct:false}]))})),/invalid current history/);
});
test('S20 native validator required and byte-preserving reconciliation refuses conflict',()=>{
 const b={schema:'agu-portable-local-s20-v1',version:1,items:{[KEYS.main]:'{"version":1}'}};
 assert.throws(()=>readS20(b),/validator/);
 const out=readS20(b,s=>JSON.parse(s));assert.equal(out[KEYS.main],b.items[KEYS.main]);
 const a=reconcileRaw(out,{[KEYS.main]:'{"version":2}',[KEYS.study]:'{}'});assert.equal(a.ready,false);assert.deepEqual(a.conflicts,[KEYS.main]);assert.equal(Object.hasOwn(a.items,KEYS.main),false);
 assert.equal(reconcileRaw(out,out).ready,true);
});
test('synthetic lock, stale plan, quota rejection and all original bytes preserved',async()=>{
 const values=new Map([[KEYS.main,raw(main())]]);let fail=false,chain=Promise.resolve();
 const storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>{if(fail)throw Error('quota');values.set(k,v)}};
 const locks={request:(k,o,fn)=>{const next=chain.then(fn);chain=next.catch(()=>{});return next}};
 const tx=transaction({storage,locks,keys:[KEYS.main,KEYS.review],synthetic:true});
 const p=await tx.prepare(tx.read()),projection=await preview(input({[KEYS.main]:values.get(KEYS.main)}));
 const before=values.get(KEYS.main);fail=true;await assert.rejects(tx.commit(p,projection),/quota/);assert.equal(storage.getItem(KEY),null);assert.equal(values.get(KEYS.main),before);
 fail=false;const results=await Promise.allSettled([tx.commit(p,projection),tx.commit(p,projection)]);
 assert.equal(results.filter(x=>x.status==='fulfilled').length,1);assert.equal(results.filter(x=>x.status==='rejected').length,1);
 assert.equal(values.get(KEYS.main),before);assert.equal(storage.getItem(KEYS.review),null);
 const p2=await tx.prepare(tx.read());values.set(KEYS.main,raw(main([{id:'external'}])));await assert.rejects(tx.commit(p2,projection),/stale/);
 assert.throws(()=>transaction({storage,locks,keys:[],synthetic:false}),/isolated/);
});
