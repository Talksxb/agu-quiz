// Generation store for one logical history. Isolated physical key prevents
// writes by pre-FSRS code to its known legacy keys from replacing this generation.
// Not a security boundary against arbitrary same-origin code or clear().
import {plan} from './reconcile.mjs';
export const KEY='agu_fsrs_unico_generation_v1',LOCK='agu-fsrs-unico-generation-v1',SIM='agu_simulados_v1';
const PREFIX='agu_srs_gh_profile_v1:', MARK='agu_srs_gh_profile_contract';
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const clone=x=>structuredClone(x),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const digest=async raw=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw))),x=>x.toString(16).padStart(2,'0')).join('');
export function generationStore({storage,locks,s20,simAPI}){
 check(storage&&typeof locks?.request==='function'&&typeof s20?.validateBundle==='function'&&typeof simAPI?.validateDB==='function','native contracts and locks required');
 const allowed=new Set([...s20.keys().map(x=>x.key),SIM]);
 check(!allowed.has(KEY)&&[...allowed].every(k=>typeof k==='string'&&!k.startsWith(PREFIX)),'invalid native keys');
 function bundle(items,at){return {schema:'agu-portable-local-s20-v1',version:1,createdAt:at,items:Object.fromEntries(Object.entries(items).filter(([k])=>k!==SIM))}}
 function validate(items,at){
  check(obj(items)&&Object.entries(items).every(([k,v])=>allowed.has(k)&&typeof v==='string'),'invalid generation categories');
  s20.validateBundle(bundle(items,at));if(Object.hasOwn(items,SIM))check(simAPI.validateDB(JSON.parse(items[SIM])),'invalid simulations');
 }
 function capturePhysical(){
  return Object.fromEntries([...allowed].flatMap(k=>[[k,storage.getItem(k)],[PREFIX+k,storage.getItem(PREFIX+k)]]).concat([[MARK,storage.getItem(MARK)]]));
 }
 function source(raw,prefix,at){
  const items=Object.fromEntries([...allowed].filter(k=>raw[prefix+k]!==null).map(k=>[k,raw[prefix+k]]));
  validate(items,at);return {bundle:bundle(items,at),simulations:Object.hasOwn(items,SIM)?JSON.parse(items[SIM]):simAPI.empty()};
 }
 function read(raw=storage.getItem(KEY)){
  if(raw===null)return null;
  const x=JSON.parse(raw);
  check(x?.schema==='agu-fsrs-generation-v1'&&typeof x.id==='string'&&Number.isSafeInteger(x.revision)&&x.revision>=0&&typeof x.createdAt==='string'&&obj(x.items)&&obj(x.initialSource)&&typeof x.recoverySha256==='string','invalid generation');
  validate(x.items,x.createdAt);return x;
 }
 async function prepare({ancestor,simAncestor,at}){
  check(storage.getItem(KEY)===null,'generation already exists');
  const physical=capturePhysical(),root=source(physical,'',at),pilot=source(physical,PREFIX,at);
  // Missing pilot categories are not a divergent profile if no pilot was used.
  const hasPilot=Object.keys(pilot.bundle.items).length>0||physical[PREFIX+SIM]!==null;
  if(hasPilot)check(physical[MARK]==='agu-srs/prod-profile-v1','unknown pilot contract');
  const result=plan({s20,simAPI,ancestor,root:root.bundle,pilot:hasPilot?pilot.bundle:ancestor,simAncestor,simRoot:root.simulations,simIncoming:hasPilot?pilot.simulations:simAncestor,at});
  if(result.status!=='ready')return {status:'blocked',conflicts:result.conflicts};
  const items={...result.bundle.items};
  if(physical[SIM]!==null||physical[PREFIX+SIM]!==null||result.simulations.history.length||result.simulations.active)items[SIM]=JSON.stringify(result.simulations);
  validate(items,at);
  const recovery=JSON.stringify({schema:'agu-fsrs-generation-recovery-v1',physical,ancestor,simAncestor,root,pilot,at});
  return {status:'ready',physical,items,at,recovery,recoverySha256:await digest(recovery)};
 }
 async function activate(prepared,verifiedExternalRecovery){
  return locks.request(LOCK,{mode:'exclusive'},async()=>{
   check(prepared?.status==='ready'&&typeof verifiedExternalRecovery==='string','prepared plan and re-read external recovery required');
   check(verifiedExternalRecovery===prepared.recovery&&await digest(verifiedExternalRecovery)===prepared.recoverySha256,'recovery bytes differ');
   check(storage.getItem(KEY)===null&&eq(capturePhysical(),prepared.physical),'source changed after preview');
   // Recompute candidate from exact recovery ancestor/current sources; do not trust editable plan items.
   const recovery=JSON.parse(verifiedExternalRecovery);
   const fresh=await prepare({ancestor:recovery.ancestor,simAncestor:recovery.simAncestor,at:recovery.at});
   check(fresh.status==='ready'&&eq(fresh.items,prepared.items)&&fresh.recovery===verifiedExternalRecovery,'candidate changed');
   const next={schema:'agu-fsrs-generation-v1',id:crypto.randomUUID(),revision:0,createdAt:prepared.at,items:clone(fresh.items),initialSource:clone(fresh.physical),recoverySha256:fresh.recoverySha256};
   validate(next.items,next.createdAt);
   check(storage.getItem(KEY)===null&&eq(capturePhysical(),prepared.physical),'source changed before commit');
   storage.setItem(KEY,JSON.stringify(next));return clone(next);
  });
 }
 function inspect(){const x=read();return x?{generation:clone(x),legacyChanged:!eq(capturePhysical(),x.initialSource)}:null}
 // Each write is an atomic replacement of one generation record. All new tabs
 // must use this API; old code cannot change this key by writing its old keys.
 async function transact(expected,mutate){
  return locks.request(LOCK,{mode:'exclusive'},()=>{
   const raw=storage.getItem(KEY),x=read(raw);
   check(x&&x.id===expected.id&&x.revision===expected.revision,'stale generation');
   const items=mutate(clone(x.items));validate(items,x.createdAt);
   const next={...x,revision:x.revision+1,items};
   check(storage.getItem(KEY)===raw,'concurrent write');
   storage.setItem(KEY,JSON.stringify(next));return clone(next);
  });
 }
 function exportCurrent(at){const x=read();check(x,'generation missing');return {bundle:bundle(x.items,at),simulations:Object.hasOwn(x.items,SIM)?JSON.parse(x.items[SIM]):simAPI.empty(),generationRaw:storage.getItem(KEY),legacyPhysical:capturePhysical()}}
 // Recovery never overwrites legacy keys. A rollback to the original application
 // requires explicit reconciliation of both exports; never discard later work.
 async function restoreMissing(raw){
  return locks.request(LOCK,{mode:'exclusive'},()=>{
   check(storage.getItem(KEY)===null,'existing generation preserved');const x=read(raw);check(x,'invalid recovery generation');
   storage.setItem(KEY,raw);return clone(x);
  });
 }
 return {prepare,activate,inspect,transact,exportCurrent,restoreMissing};
}
