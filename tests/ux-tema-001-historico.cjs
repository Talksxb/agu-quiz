'use strict';
const A=require('node:assert/strict'),crypto=require('node:crypto');
const manifest=require('./fixtures/ux-tema-001-projection.json');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
function restore(s,file){
 s=require('./tjdft-df001-historico.cjs')(s,file);
 const record=manifest[file];
 if(!record||!record.markers.some(marker=>s.includes(marker)))return s;
 A.equal(sha(s),record.after,'entrada exata UX-TEMA-001 '+file);
 for(const c of [...record.changes].reverse()){
  A.equal(s.split(c.after).length,2,'delta literal único UX-TEMA-001 '+file);
  s=s.replace(c.after,()=>c.before);
 }
 A.equal(sha(s),record.before,'restituição exata UX-TEMA-001 '+file);
 return s;
}
module.exports=restore;
if(require.main===module){
 const fs=require('node:fs'),path=require('node:path'),root=path.resolve(__dirname,'..');
 const jornada=require('./jornada01-historico.cjs'),older=require('./enap-tgpfh-cards-historico.cjs');
 const j=require('./fixtures/jornada01-projection.json'),esp=require('./fixtures/esp-ia-01a-projection.json'),aut=require('./fixtures/aut240-lote02-projection.json');
 A.deepEqual(Object.keys(manifest).sort(),['index.html','revisao-inteligente.js']);
 for(const [file,x] of Object.entries(manifest)){
  const s=require('./tjdft-df001-historico.cjs')(fs.readFileSync(path.join(root,file),'utf8'),file);
  A.equal(sha(s),x.after,'ativo nativo '+file);
  A(x.markers.every(m=>s.split(m).length===2),'marcadores únicos '+file);
  const before=restore(s,file);
  A.notEqual(before,s);A.equal(sha(before),x.before);
  A.equal(restore(before,file),before,'restituição idempotente na base histórica');
  A.throws(()=>restore(s+'\n',file),/entrada exata UX-TEMA-001/);
  for(const marker of x.markers)A.throws(()=>restore(s.replace(marker,'/* ruptura artificial */'),file),/entrada exata UX-TEMA-001/);
  const afterJornada=jornada(s,file);
  A.equal(sha(afterJornada),j[file]?.before||esp[file].after);
  A.equal(sha(older.restoreEspIa01a(s,file)),esp[file].before);
  if(file==='index.html'){
   A.equal(sha(require('./aut240-lote02-historico.cjs')(older.restoreEspIa01a(s,file),file)),aut.baseIndexSha);
   A.match(s,/<script src="revisao-inteligente\.js\?v=20261211-ux-tema-001"><\/script>/);
  }
 }
 console.log('UX_TEMA_001_PROJECAO_OK dois ativos; hashes e negativas; Jornada01 → ESP → AUT');
}
