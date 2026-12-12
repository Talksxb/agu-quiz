import test from 'node:test';
import assert from 'node:assert/strict';
import {makeAdapter} from './adapter.mjs';
import {grades} from './contracts.mjs';
const at='2026-11-29T12:00:00.000Z';
for(const model of ['FSRS-6','FSRS-7'])for(const target of [.85,.9,.95]){
 test(model+' '+target+' preview, review, lapse, replay',async()=>{const a=await makeAdapter(model,target);const c=a.newCard('synthetic',at);const original=structuredClone(c);const p=a.preview(c,at);assert.deepEqual(c,original);for(const g of grades){assert.deepEqual(p[g],a.review(c,g,at));assert.ok(+p[g].card.dueAt>+new Date(at));}
 assert.equal(+p.errei.card.dueAt-+new Date(at),600000);
 let next=p.facil.card;for(let i=0;i<3;i++)next=a.review(next,'lembrei',next.dueAt.toISOString()).card;
 const lapse=a.review(next,'errei',next.dueAt.toISOString());assert.equal(+lapse.card.dueAt-+next.dueAt,600000);
 assert.throws(()=>a.review(next,'facil',at));
 const event={id:'rv-fixture',itemId:'synthetic',kind:'flashcard',rating:'facil',at,contentVersion:'1'};
 const item={id:'synthetic',kind:'flashcard',contentVersion:'1',seen:1,due:'2026-12-01',last:at};
 assert.equal(a.replay(item,[],{complete:true,expectedCount:1},at).status,'incomplete');
 assert.deepEqual(a.replay(item,[event],{complete:true,expectedCount:1},at).card,p.facil.card);
 });
}
