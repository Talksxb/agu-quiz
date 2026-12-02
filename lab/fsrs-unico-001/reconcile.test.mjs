import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {plan,recoveryExport} from './reconcile.mjs';
const require=createRequire(import.meta.url),simAPI=require('../../simulados-agu.js');
const at='2026-12-01T12:00:00.000Z',R='agu_quiz_revisao_inteligente_v1',M='agu_quiz_mvp1_2026',V='agu_gov_003_treino_vigente_v1',X='flashSrsPilotV1';
const bundle=items=>({schema:'agu-portable-local-s20-v1',version:1,createdAt:at,items:Object.fromEntries(Object.entries(items).map(([k,v])=>[k,JSON.stringify(v)]))});
const s20={validateBundle:x=>{if(x.schema!=='agu-portable-local-s20-v1'||x.version!==1)throw Error('S20 inválido');for(const v of Object.values(x.items))JSON.parse(v);return x}};
const sim=simAPI.empty(),bank=JSON.parse(readFileSync(new URL('../../dados/simulados-agu.json',import.meta.url),'utf8'));
const review={schema:'agu-review-v1',attempts:[{id:'rv-base',itemId:'f0',rating:'facil'}],cards:{f0:{seen:1}},[X]:{enabled:false,ledger:[{id:'rv-base'}]}};
const main={version:1,answers:[{id:'a0'}],sessions:[],notebook:[],topic:{A:{state:'x'}},reviews:[]};
const vigente={schema:1,attempts:[{id:'v0'}]};
const c=bundle({[R]:review,[M]:main,[V]:vigente});
const input=(a=c,b=c,extra={})=>({s20,simAPI,ancestor:c,root:a,pilot:b,simAncestor:sim,simRoot:sim,simIncoming:sim,at,...extra});
const add=(x,id,item)=>({...x,attempts:[...x.attempts,{id,itemId:item,rating:'lembrei'}],cards:{...x.cards,[item]:{seen:1}}});
test('disjoint append-only root/pilot attempts and topic data, exact source recovery',()=>{
 const a=bundle({[R]:add(review,'rv-a','f1'),[M]:{...main,answers:[...main.answers,{id:'a1'}]},[V]:vigente});
 const b=bundle({[R]:add(review,'rv-b','f2'),[M]:{...main,answers:[...main.answers,{id:'a2'}]},[V]:{...vigente,attempts:[...vigente.attempts,{id:'v1'}]}});
 const before=JSON.stringify([a,b]),out=plan(input(a,b));assert.equal(out.status,'ready');
 assert.deepEqual(JSON.parse(out.bundle.items[R]).attempts.map(x=>x.id),['rv-base','rv-a','rv-b']);
 assert.deepEqual(JSON.parse(out.bundle.items[R])[X],review[X]);
 assert.deepEqual(JSON.parse(out.bundle.items[M]).answers.map(x=>x.id),['a0','a1','a2']);assert.equal(JSON.stringify([a,b]),before);
 assert.deepEqual(recoveryExport(out,'root').bundle,a);assert.deepEqual(recoveryExport(out,'pilot').bundle,b);
});
test('concurrent same-card epochs and conflict ID block entire candidate',()=>{
 const a=bundle({[R]:add(review,'rv-a','f1'),[M]:main,[V]:vigente}),b=bundle({[R]:add(review,'rv-b','f1'),[M]:main,[V]:vigente});
 const out=plan(input(a,b));assert.equal(out.status,'blocked');assert.equal(out.bundle,undefined);assert.match(out.conflicts[0].reason,/concorrentes/);
});
test('ledger deletion, prefix modification and active pilot block even one-side change',()=>{
 for(const bad of [{...review,[X]:{enabled:false,ledger:[]}},{...review,attempts:[]},{...review,[X]:{...review[X],enabled:true}}]){
  const a=bundle({[R]:bad,[M]:main,[V]:vigente}),out=plan(input(a,c));assert.equal(out.status,'blocked');assert.deepEqual(recoveryExport(out,'root').bundle,a);
 }
});
test('separate simulation backup combines distinct completed sessions; active conflict blocks',()=>{
 const make=t=>simAPI.create(bank,{mode:'estudo',strategy:'misto',count:1,minutes:5},[],t,()=>.1);
 const a=make(Date.parse(at)-60000),b=make(Date.parse(at)-30000);
 const aa=simAPI.finish({...sim,active:a},Date.parse(at)),bb=simAPI.finish({...sim,active:b},Date.parse(at));
 const out=plan(input(c,c,{simRoot:aa,simIncoming:bb}));assert.equal(out.status,'ready');assert.equal(out.simulations.history.length,2);
 assert.equal(plan(input(c,c,{simRoot:{...sim,active:a},simIncoming:{...sim,active:b}})).status,'blocked');
});
test('native simulation records actual choice time, preserves confidence changes and clears on blank',()=>{
 const now=Date.parse(at)-60000,s=simAPI.create(bank,{mode:'estudo',strategy:'misto',count:1,minutes:5},[],now,()=>.1);
 const a=simAPI.mark(s,0,{choice:0},now+1000);assert.equal(a.answers[0].answeredAt,new Date(now+1000).toISOString());
 const b=simAPI.mark(a,0,{confidence:'alta'},now+2000);assert.equal(b.answers[0].answeredAt,a.answers[0].answeredAt);
 const d=simAPI.mark(b,0,{choice:null},now+3000);assert.equal(d.answers[0].answeredAt,undefined);assert.equal(s.answers[0].answeredAt,undefined);
});
