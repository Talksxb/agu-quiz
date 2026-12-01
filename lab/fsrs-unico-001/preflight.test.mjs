import test from 'node:test';
import assert from 'node:assert/strict';
import {project,topicProjection,nativeReviewEvents} from './preflight.mjs';
import {makeAdapter} from './adapter.mjs';
const at='2026-12-01T12:00:00.000Z',earlier='2026-11-27T12:00:00.000Z';
const make=(kind,id)=>({kind,id,topic:'ADM-01',code:'ADM-01',version:'verified-v1',eligible:true});
const f=make('flashcard','f1'),q=make('official','q1'),o=make('objective','o1');
const k=x=>JSON.stringify([x.kind,x.id]);
const event=(x,id,rating,correct,source='native-review')=>({id,itemId:x.id,kind:x.kind,topic:x.topic,version:x.version,at:earlier,rating,correct,source});
const proof=(x,ids)=>({complete:true,version:x.version,count:ids.length,ids});
test('same engine for flashcards, official and verified objective; error overrides self-rating',async()=>{
 const events=[event(f,'a','facil',null),event(q,'b','facil',false),event(o,'c',null,true,'objective-verified')];
 const input={catalog:[f,q,o],events,proofs:{[k(f)]:proof(f,['a']),[k(q)]:proof(q,['b']),[k(o)]:proof(o,['c'])},at};
 const before=JSON.stringify(input),out=await project(input),engine=await makeAdapter('FSRS-6',.9);
 assert.equal(JSON.stringify(input),before);
 for(const [i,g] of ['facil','errei','lembrei'].entries()){
  const item=input.catalog[i],expected=engine.review(engine.newCard(k(item),earlier),g,earlier).card.dueAt.toISOString();
  assert.equal(out.entries[i].status,'scheduled');assert.equal(out.entries[i].dueAt,expected);
 }
 assert.equal(out.model,'FSRS-6');assert.equal(out.retention,.9);
 const topic=topicProjection(out.entries,at)[0];assert.equal(topic.dueAt,out.entries.map(x=>x.dueAt).sort()[0]);assert.equal(topic.dueCount,out.entries.filter(x=>x.dueAt<=at).length);
});
test('no proof, imported-only mismatch, changed edition, or no grading evidence: not reset or scheduled',async()=>{
 const e=event(f,'a','lembrei',null),wrong={...event(q,'b','facil',true),version:'old'},pending=event(o,'c',null,null,'objective-verified');
 const out=await project({catalog:[f,q,o],events:[e,wrong,pending],proofs:{[k(q)]:proof(q,['b']),[k(o)]:proof(o,['c'])},at});
 assert.deepEqual(out.entries.map(x=>x.status),['needs_reassessment','needs_reassessment','needs_reassessment']);
 assert.deepEqual(out.entries.map(x=>x.historyCount),[1,1,1]);assert.ok(out.entries.every(x=>x.dueAt===null));
 assert.equal(topicProjection(out.entries,at)[0].reassessmentCount,3);
});
test('new only on explicit completeness; suspended, annulled, unverified excluded',async()=>{
 const catalog=[f,q,{...o,annulled:true},{...make('flashcard','f2'),suspended:true},{...make('official','q2'),eligible:false}];
 const out=await project({catalog,events:[],proofs:{[k(f)]:proof(f,[])},at});
 assert.deepEqual(out.entries.map(x=>x.status),['new','needs_reassessment','excluded','excluded','excluded']);
});
test('duplicate event IDs rejected; out of order and future evidence not scheduled',async()=>{
 const a=event(f,'a','lembrei',null),b={...a,id:'b',at:'2026-12-02T12:00:00.000Z'};
 await assert.rejects(project({catalog:[f],events:[a,a],at}),/duplicate/);
 const out=await project({catalog:[f],events:[a,b],proofs:{[k(f)]:proof(f,['a','b'])},at});assert.equal(out.entries[0].status,'needs_reassessment');
 const rev=await project({catalog:[f],events:[b,a],proofs:{[k(f)]:proof(f,['b','a'])},at});assert.equal(rev.entries[0].status,'needs_reassessment');
});
test('native snapshot remains intact; detects imported-history mismatch, no inferred version',()=>{
 const a={id:'a',itemId:f.id,kind:f.kind,code:f.code,at:earlier,rating:'facil',correct:null,stage:2,due:'2026-12-18'};
 const state={schema:'agu-review-v1',attempts:[a],cards:{f1:{seen:2,last:earlier,due:a.due,stage:2,ease:'facil'}}};
 const before=JSON.stringify(state),x=nativeReviewEvents(state,[f]);assert.equal(JSON.stringify(state),before);
 assert.deepEqual(x.mismatches,[k(f)]);assert.equal(x.events[0].version,null);
});
test('unmatched history explicitly reported, never discarded',async()=>{
 const out=await project({catalog:[f],events:[event(q,'historical-id','errei',false)],proofs:{},at});assert.deepEqual(out.orphanEvents,['historical-id']);
});
