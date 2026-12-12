import test from 'node:test';
import assert from 'node:assert/strict';
import {createPilot,KEY,EXT,validatePilotBackup} from './pilot.mjs';
import {guardS20} from './backup-guard.mjs';
const at='2026-11-30T15:00:00.000Z',later='2026-11-30T15:10:00.000Z';
const card={id:'sample',code:'ADM-06',kind:'flashcard',front:'Q',back:'A',validation:'synthetic'};
async function fixture(){
 let raw=null,n=0;
 const p=await createPilot({storage:{getItem:()=>raw,setItem:(k,v)=>{raw=v}},locks:{request:(n,o,fn)=>fn()},catalog:[card],synthetic:true,hostname:'localhost',idFactory:()=> 'rv-test-'+(++n)});
 await p.setEnabled(raw,true,at);await p.rate(raw,card.id,'errei',at);await p.rate(raw,card.id,'lembrei',later);
 return {p,read:()=>raw,state:()=>JSON.parse(raw)};
}
test('valid provenance, malformed, forged, reordered, future and active drift rejected',async()=>{
 const f=await fixture(),s=f.state();assert.equal(validatePilotBackup(s),true);
 for(const mutate of [
  x=>x[EXT].schema=2,x=>x[EXT].cohort.sample.ids.reverse(),x=>x[EXT].cohort.sample.fingerprint='[]',
  x=>x[EXT].ledger[0].mode='legacy-review',x=>x[EXT].ledger[0].extra=true,x=>x.cards.sample.errors=99,
  x=>x.attempts[0].due='2099-01-01',x=>x.attempts.reverse(),x=>x[EXT].lastAt=at,
  x=>x.attempts.push({...x.attempts[1],id:'rv-extra'})
 ]){const bad=structuredClone(s);mutate(bad);assert.equal(validatePilotBackup(bad),false);}
 await f.p.setEnabled(f.read(),false,later);const off=f.state();off.attempts.push({...off.attempts[1],id:'rv-later',at:'2026-12-10T15:00:00.000Z'});assert.equal(validatePilotBackup(off),true);
});
test('S20 wrapper rejects before delegation and preserves old backups',async()=>{
 const f=await fixture(),s=f.state();let writes=0;
 const bundle=x=>({items:{[KEY]:JSON.stringify(x)}});
 const base={validateRecord:()=>true,validateBundle:x=>x,previewRestore:()=>({}),restore:()=>{writes++;return true},capture:()=>bundle(s),importMissing:()=>{writes++}};
 const g=guardS20(base),bad=structuredClone(s);bad[EXT].schema=2;
 assert.throws(()=>g.restore(bundle(bad)),/Invalid FSRS/);assert.throws(()=>g.previewRestore(bundle(bad)),/Invalid FSRS/);assert.throws(()=>g.importMissing(bundle(bad)),/Invalid FSRS/);assert.equal(writes,0);
 assert.equal(g.restore(bundle(s)),true);assert.equal(writes,1);assert.equal(g.validateRecord(KEY,{schema:'agu-review-v1',cards:{},attempts:[]}),true);assert.deepEqual(g.capture(),bundle(s));
});
