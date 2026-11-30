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
