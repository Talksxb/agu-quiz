// Portable, read-only reconciliation of common-ancestor snapshots.
// Never writes to localStorage. All original raw categories travel in the result.
// A conflict blocks the whole proposed bundle, not just the conflicting record.
const REVIEW='agu_quiz_revisao_inteligente_v1',MAIN='agu_quiz_mvp1_2026',VIG='agu_gov_003_treino_vigente_v1',EXT='flashSrsPilotV1';
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),clone=x=>structuredClone(x);
const keys=(...o)=>[...new Set(o.flatMap(x=>Object.keys(x??{})))];
const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
function safeKey(k){assert(!['__proto__','constructor','prototype'].includes(k),'unsafe key');return k}
function choose(base,a,b,label){
 if(eq(a,b))return a;if(eq(base,a))return b;if(eq(base,b))return a;throw Error('conflito '+label);
}
function unique(arr,label){
 assert(Array.isArray(arr),label+' inválido');const seen=new Set();
 for(const x of arr){assert(obj(x)&&typeof x.id==='string'&&x.id&&!seen.has(x.id),label+' ID ausente/duplicado');seen.add(x.id)}
}
function append(base,a,b,label){
 for(const x of [base,a,b])unique(x,label);
 for(const x of [a,b])assert(x.length>=base.length&&eq(x.slice(0,base.length),base),label+' histórico anterior alterado');
 const out=clone(base),ids=new Map(base.map(x=>[x.id,x]));
 for(const x of [...a.slice(base.length),...b.slice(base.length)]){
  if(ids.has(x.id)){assert(eq(ids.get(x.id),x),label+' ID conflitante '+x.id);continue}
  ids.set(x.id,x);out.push(clone(x));
 }
 return out;
}
function mergeMap(c,a,b,label,retain=true){
 assert([c,a,b].every(obj),label+' inválido');const out=Object.create(null);
 for(const k of keys(c,a,b)){safeKey(k);if(retain&&Object.hasOwn(c,k))assert(Object.hasOwn(a,k)&&Object.hasOwn(b,k),label+' registro removido '+k);
  const v=choose(c[k],a[k],b[k],label+' '+k);if(v!==undefined)out[k]=clone(v);}
 return out;
}
function fields(c,a,b,overrides,label){
 const out=Object.create(null);
 for(const k of keys(c,a,b,overrides)){safeKey(k);const v=Object.hasOwn(overrides,k)?overrides[k]:choose(c[k],a[k],b[k],label+' '+k);if(v!==undefined)out[k]=clone(v)}
 return out;
}
function checkReview(c,x){
 assert(x?.schema==='agu-review-v1'&&obj(x.cards)&&Array.isArray(x.attempts),'revisão inválida');
 assert(x[EXT]?.enabled!==true,'piloto ativo: desative antes da prévia');
 if(!c)return;
 append(c.attempts,x.attempts,c.attempts,'revisão');
 for(const id of Object.keys(c.cards))assert(Object.hasOwn(x.cards,id),'agenda anterior removida '+id);
 if(c[EXT]){
  assert(obj(x[EXT])&&Array.isArray(c[EXT].ledger)&&Array.isArray(x[EXT].ledger),'ledger anterior ausente');
  assert(eq(x[EXT].ledger.slice(0,c[EXT].ledger.length),c[EXT].ledger),'ledger anterior alterado');
 }
}
function mergeReview(c,a,b){
 checkReview(c,a);checkReview(c,b);
 const attempts=append(c.attempts,a.attempts,b.attempts,'revisão');
 const left=new Set(a.attempts.slice(c.attempts.length).map(x=>x.itemId));
 const right=new Set(b.attempts.slice(c.attempts.length).map(x=>x.itemId));
 const shared=[...left].filter(id=>right.has(id));
 // Both profiles rating the same card can have divergent FSRS epochs; never
 // splice them into a fictional history. Identical suffix is safe.
 if(shared.length)assert(eq(a.attempts.slice(c.attempts.length).filter(x=>shared.includes(x.itemId)),b.attempts.slice(c.attempts.length).filter(x=>shared.includes(x.itemId))),'avaliações concorrentes no mesmo item');
 return fields(c,a,b,{attempts,cards:mergeMap(c.cards,a.cards,b.cards,'agenda histórica')},'revisão');
}
function main(c,a,b){
 const overrides={};for(const k of ['answers','sessions','notebook'])overrides[k]=append(c[k],a[k],b[k],'principal '+k);
 overrides.topic=mergeMap(c.topic,a.topic,b.topic,'tópico');
 // Historical topic schedule is archive; divergent same topic must be resolved.
 const map=x=>{const out=Object.create(null);for(const r of x){safeKey(r.topic);assert(!Object.hasOwn(out,r.topic),'agenda duplicada');out[r.topic]=r}return out};
 overrides.reviews=Object.values(mergeMap(map(c.reviews),map(a.reviews),map(b.reviews),'agenda por tópico'));
 return fields(c,a,b,overrides,'principal');
}
function current(c,a,b){return fields(c,a,b,{attempts:append(c.attempts,a.attempts,b.attempts,'vigentes')},'vigentes')}
function read(s20,raw){const x=s20.validateBundle(raw);assert(x?.schema==='agu-portable-local-s20-v1'&&obj(x.items),'S20 inválido');return clone(x)}
const parse=s=>JSON.parse(s);
export function plan({s20,simAPI,ancestor,root,pilot,simAncestor,simRoot,simIncoming,at}){
 assert(typeof s20?.validateBundle==='function'&&typeof simAPI?.validateDB==='function','validadores nativos obrigatórios');
 assert(typeof at==='string'&&Number.isFinite(Date.parse(at)),'data inválida');
 const c=read(s20,ancestor),a=read(s20,root),b=read(s20,pilot),sources={ancestor:c,root:a,pilot:b,simAncestor:clone(simAncestor),simRoot:clone(simRoot),simIncoming:clone(simIncoming)};
 const items=Object.create(null),conflicts=[];
 for(const key of keys(c.items,a.items,b.items)){
  try{
   safeKey(key);const cv=c.items[key],av=a.items[key],bv=b.items[key];
   if(cv!==undefined)assert(av!==undefined&&bv!==undefined,'categoria anterior ausente');
   if(key===REVIEW){const prev=cv===undefined?null:parse(cv);for(const v of [av,bv])if(v!==undefined)checkReview(prev,parse(v))}
   // Validate continuity even when only one branch has changed.
   if(cv!==undefined&&[MAIN,VIG].includes(key)){
    const old=parse(cv);for(const v of [av,bv]){const x=parse(v);for(const field of key===MAIN?['answers','sessions','notebook']:['attempts'])append(old[field],x[field],old[field],field)}
   }
   let value;
   if(eq(av,bv)||eq(cv,av)||eq(cv,bv))value=choose(cv,av,bv,key);
   else if(cv!==undefined&&av!==undefined&&bv!==undefined){
    const merger=key===REVIEW?mergeReview:key===MAIN?main:key===VIG?current:null;
    assert(merger,'categoria divergente exige escolha explícita');
    value=JSON.stringify(merger(parse(cv),parse(av),parse(bv)));
   }else throw Error('origens sem ancestral comum comprovado');
   if(value!==undefined)items[key]=value;
  }catch(e){conflicts.push({key,reason:e.message})}
 }
 let simulations=null;
 try{
  for(const x of [simAncestor,simRoot,simIncoming])assert(simAPI.validateDB(x),'backup separado de simulados inválido');
  const history=append(simAncestor.history,simRoot.history,simIncoming.history,'simulados');
  const active=choose(simAncestor.active,simRoot.active,simIncoming.active,'sessão ativa do simulado');
  simulations=fields(simAncestor,simRoot,simIncoming,{history,active},'simulados');
  assert(simAPI.validateDB(simulations),'sessões combinadas inválidas');
 }catch(e){conflicts.push({key:'agu_simulados_v1',reason:e.message})}
 if(conflicts.length)return {status:'blocked',conflicts,sources};
 try{
  const bundle={schema:'agu-portable-local-s20-v1',version:1,createdAt:at,items};
  s20.validateBundle(bundle);
  return {status:'ready',bundle,simulations,sources};
 }catch(e){return {status:'blocked',conflicts:[{key:'S20',reason:e.message}],sources}}
}
// Recovery export is the exact original raw categories and separate simulados,
// never an automatic overwrite or deletion of either profile.
export function recoveryExport(result,side){
 assert(['ancestor','root','pilot'].includes(side)&&result?.sources?.[side],'origem desconhecida');
 return clone({bundle:result.sources[side],simulations:result.sources[side==='ancestor'?'simAncestor':side==='root'?'simRoot':'simIncoming']});
}
