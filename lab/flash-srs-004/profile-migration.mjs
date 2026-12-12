// Explicit portable migration into an isolated profile. No writes to original origin.
const KEY='agu_quiz_revisao_inteligente_v1',EXT='flashSrsPilotV1';
export function prepareMigration(s20,storage,raw){
 const bundle=s20.validateBundle(raw),expected={};
 for(const [k,v] of Object.entries(bundle.items)){
  if(k===KEY&&JSON.parse(v)[EXT]?.enabled)throw Error('Desative o piloto antes da migração');
  const old=storage.getItem(k);if(old!==null&&old!==v)throw Error('Conflito: '+k);expected[k]=old;
 }
 // Reject any extra existing category: never silently reconcile divergent histories.
 for(const k of Object.keys(s20.capture().items))if(!Object.hasOwn(bundle.items,k))throw Error('Perfil de destino não vazio: '+k);
 return {bundle,expected};
}
export function migrate(s20,storage,raw){
 if(!storage.owner())throw Error('Perfil somente leitura');
 const plan=prepareMigration(s20,storage,raw);
 return s20.restore(plan.bundle,{expected:plan.expected});
}
export function rollbackExport(s20){
 const bundle=s20.capture(),raw=bundle.items[KEY];
 if(raw&&JSON.parse(raw)[EXT]?.enabled)throw Error('Desative o piloto antes de exportar para retorno');
 return bundle; // retain the complete current snapshot, including all later attempts, never overwrite original
}

// Three-way return is a new portable candidate, never an overwrite of either profile.
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const keys=(...o)=>[...new Set(o.flatMap(x=>Object.keys(x??{})))];
function choose(base,a,b,path){
 if(eq(a,b))return a;
 if(eq(base,a))return b;
 if(eq(base,b))return a;
 throw Error('Conflito: '+path);
}
function checkReviewContinuation(base,next){
 if(!base||!next||base.schema!=='agu-review-v1'||next.schema!==base.schema||!Array.isArray(base.attempts)||!Array.isArray(next.attempts)||!base.cards||!next.cards||Array.isArray(base.cards)||Array.isArray(next.cards))throw Error('Revisão incompatível');
 if(next.attempts.length<base.attempts.length||!eq(next.attempts.slice(0,base.attempts.length),base.attempts))throw Error('Histórico anterior alterado');
 for(const id of Object.keys(base.cards))if(!Object.hasOwn(next.cards,id))throw Error('Agenda anterior removida: '+id);
 if(base[EXT]&&!next[EXT])throw Error('Proveniência anterior removida');
 if(base[EXT]&&!eq(next[EXT].ledger?.slice(0,base[EXT].ledger.length),base[EXT].ledger))throw Error('Ledger anterior alterado');
}
function mergeReview(base,a,b){
 for(const x of [base,a,b])if(!x||x.schema!=='agu-review-v1'||!Array.isArray(x.attempts)||!x.cards||Array.isArray(x.cards)||x[EXT]?.enabled)throw Error('Revisão incompatível ou piloto ativo');
 const prefix=base.attempts,n=prefix.length;
 for(const x of [a,b])if(!eq(x.attempts.slice(0,n),prefix)||x.attempts.length<n)throw Error('Histórico anterior alterado');
 const aa=a.attempts.slice(n),bb=b.attempts.slice(n);
 const left=new Set(aa.map(x=>x.itemId)),right=new Set(bb.map(x=>x.itemId));
 for(const id of left)if(right.has(id))throw Error('Avaliações concorrentes no mesmo cartão: '+id);
 const all=[...prefix,...aa,...bb];
 if(new Set(all.map(x=>x.id)).size!==all.length)throw Error('ID de tentativa conflitante');
 const cards={};
 for(const id of keys(base.cards,a.cards,b.cards)){
  if(Object.hasOwn(base.cards,id)&&(!Object.hasOwn(a.cards,id)||!Object.hasOwn(b.cards,id)))throw Error('Agenda anterior removida: '+id);
  if(['__proto__','constructor','prototype'].includes(id))throw Error('ID incompatível');
  const selected=choose(base.cards[id],a.cards[id],b.cards[id],'agenda '+id);if(selected!==undefined)cards[id]=selected;
 }
 const out={...base,cards,attempts:all};
 for(const k of keys(base,a,b)){
  if(k==='cards'||k==='attempts')continue;
  if(['__proto__','constructor','prototype'].includes(k))throw Error('Campo incompatível');
  const v=choose(base[k],a[k],b[k],k);
  if(v===undefined)delete out[k];else out[k]=v;
 }
 return out;
}
export function planReturn(s20,baseRaw,pilotRaw,originRaw){
 const base=s20.validateBundle(baseRaw),pilot=s20.validateBundle(pilotRaw),origin=s20.validateBundle(originRaw);
 for(const s of [base,pilot,origin])if(s.items[KEY]&&JSON.parse(s.items[KEY])[EXT]?.enabled)throw Error('Desative o piloto antes do retorno');
 const sources=structuredClone({base,pilot,origin}),items={},conflicts=[];
 for(const k of keys(base.items,pilot.items,origin.items)){
  const c=base.items[k],a=pilot.items[k],b=origin.items[k];
  try{
   if(c!==undefined&&(a===undefined||b===undefined))throw Error('Categoria anterior ausente');
   let value;
   if(k===KEY&&c){checkReviewContinuation(JSON.parse(c),JSON.parse(a));checkReviewContinuation(JSON.parse(c),JSON.parse(b));}
   if(eq(a,b)||eq(c,a)||eq(c,b))value=choose(c,a,b,k);
   else if(k===KEY&&c&&a&&b)value=JSON.stringify(mergeReview(JSON.parse(c),JSON.parse(a),JSON.parse(b)));
   else throw Error('Divergência de categoria: '+k);
   if(value!==undefined)items[k]=value;
  }catch(e){conflicts.push({key:k,reason:e.message});}
 }
 if(conflicts.length)return {status:'blocked',conflicts,sources};
 const bundle={schema:'agu-portable-local-s20-v1',version:1,createdAt:new Date().toISOString(),items};
 try{s20.validateBundle(bundle);}catch(e){return {status:'blocked',conflicts:[{key:'bundle',reason:e.message}],sources};}
 return {status:'ready',bundle,sources};
}
