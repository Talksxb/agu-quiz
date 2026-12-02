// Synthetic transaction harness. No default browser/localStorage and no production activation.
// Commit only a derived preview; original categories are never overwritten or deleted.
import {sha256} from './sources.mjs';
export const KEY='agu_fsrs_unico_preview_v1',LOCK='agu-fsrs-unico-preview-v1';
const own=(o,k)=>Object.hasOwn(o,k),obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function reconcileRaw(a,b){
 if(!obj(a)||!obj(b))throw Error('invalid snapshots');
 const items=Object.create(null),conflicts=[];
 for(const key of new Set([...Object.keys(a),...Object.keys(b)])){
  if(['__proto__','constructor','prototype'].includes(key)||typeof (own(a,key)?a[key]:b[key])!=='string')throw Error('invalid category');
  if(own(a,key)&&own(b,key)&&a[key]!==b[key]){conflicts.push(key);continue;}
  items[key]=own(a,key)?a[key]:b[key];
 }
 // Deliberately no overwrite, no automatic semantic merge of conflicting categories.
 return {items,conflicts,ready:conflicts.length===0};
}
export function transaction({storage,locks,keys,synthetic}){
 if(synthetic!==true||typeof locks?.request!=='function'||!storage||!Array.isArray(keys)||new Set(keys).size!==keys.length||keys.includes(KEY))throw Error('isolated synthetic context required');
 const read=()=>Object.fromEntries([...keys,KEY].map(k=>[k,storage.getItem(k)]));
 const prepare=async snapshot=>{
  const observed=read();if(!eq(snapshot,observed))throw Error('stale snapshot');
  return {expected:structuredClone(snapshot),hashes:Object.fromEntries(await Promise.all(Object.entries(snapshot).map(async([k,v])=>[k,v===null?null:await sha256(v)])))};
 };
 const commit=async(plan,projection)=>locks.request(LOCK,{mode:'exclusive'},async()=>{
  if(!eq(read(),plan.expected))throw Error('stale snapshot');
  if(projection.model!=='FSRS-6'||projection.retention!==.9||!Array.isArray(projection.entries)||!obj(projection.sourceHashes))throw Error('invalid projection');
  const actual=Object.fromEntries(Object.entries(plan.hashes).filter(([k,v])=>k!==KEY&&v!==null));
  if(!Object.keys(actual).every(k=>projection.sourceHashes[k]===actual[k])||Object.keys(projection.sourceHashes).length!==Object.keys(actual).length)throw Error('source mismatch');
  const value=JSON.stringify({schema:1,mode:'synthetic-preview-only',model:projection.model,retention:projection.retention,sourceHashes:projection.sourceHashes,entries:projection.entries,topics:projection.topics,blocked:projection.blocked});
  if(new TextEncoder().encode(value).length>3*1024*1024)throw Error('preview exceeds limit');
  // Recheck immediately before the single synchronous storage write.
  if(!eq(read(),plan.expected))throw Error('stale snapshot');
  storage.setItem(KEY,value);return value;
 });
 return {read,prepare,commit};
}
