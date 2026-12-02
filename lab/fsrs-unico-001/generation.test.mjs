import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {generationStore,KEY} from './generation.mjs';
const require=createRequire(import.meta.url),simAPI=require('../../simulados-agu.js');
const R='agu_quiz_revisao_inteligente_v1',at='2026-12-01T12:00:00.000Z',base={schema:'agu-review-v1',attempts:[],cards:{}},empty=simAPI.empty();
const ancestor={schema:'agu-portable-local-s20-v1',version:1,createdAt:at,items:{[R]:JSON.stringify(base)}};
const s20={keys:()=>[{key:R}],validateBundle:x=>{assert.equal(x.schema,'agu-portable-local-s20-v1');assert.ok(Object.values(x.items).every(v=>JSON.parse(v)));return x}};
function env(initial={}){
 const data=new Map(Object.entries(initial));let fail=false,chain=Promise.resolve();
 const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>{if(fail)throw Error('quota');data.set(k,v)}};
 const locks={request:(k,o,fn)=>{const p=chain.then(fn);chain=p.catch(()=>{});return p}};
 return {data,storage,locks,fail:x=>fail=x,api:generationStore({storage,locks,s20,simAPI})};
}
test('external recovery bytes, isolation, concurrent generation and non-destructive export',async()=>{
 const e=env({[R]:JSON.stringify(base)}),p=await e.api.prepare({ancestor,simAncestor:empty,at});assert.equal(p.status,'ready');
 await assert.rejects(e.api.activate(p,p.recovery+' '),/recovery bytes/);
 const g=await e.api.activate(p,p.recovery);assert.equal(e.storage.getItem(R),ancestor.items[R]);
 const update=x=>({...x,[R]:JSON.stringify({...base,attempts:[{id:'rv-new',itemId:'f'}]})});
 const results=await Promise.allSettled([e.api.transact(g,update),e.api.transact(g,update)]);
 assert.equal(results.filter(x=>x.status==='fulfilled').length,1);assert.equal(results.filter(x=>x.status==='rejected').length,1);
 const raw=e.storage.getItem(KEY);e.storage.setItem(R,'{"old-tab":true}');
 assert.equal(e.storage.getItem(KEY),raw);assert.equal(e.api.inspect().legacyChanged,true);
 const exported=e.api.exportCurrent(at);assert.equal(JSON.parse(exported.bundle.items[R]).attempts.length,1);
 const target=env();await target.api.restoreMissing(exported.generationRaw);assert.equal(target.storage.getItem(KEY),raw);
 await assert.rejects(target.api.restoreMissing(raw),/existing generation/);
});
test('stale source, edited candidate and quota leave both originals intact',async()=>{
 const e=env({[R]:JSON.stringify(base)}),p=await e.api.prepare({ancestor,simAncestor:empty,at});
 const tampered=structuredClone(p);tampered.items[R]='{}';await assert.rejects(e.api.activate(tampered,p.recovery),/candidate changed/);
 e.fail(true);await assert.rejects(e.api.activate(p,p.recovery),/quota/);assert.equal(e.storage.getItem(KEY),null);assert.equal(e.storage.getItem(R),ancestor.items[R]);
 e.fail(false);e.storage.setItem(R,'{}');await assert.rejects(e.api.activate(p,p.recovery),/source changed/);assert.equal(e.storage.getItem(KEY),null);
});
