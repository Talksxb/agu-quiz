'use strict';
const A=require('node:assert/strict'),C=require('node:crypto'),d=require('./fixtures/enap-tgpfh-cards-projection.json');
const sha=s=>C.createHash('sha256').update(s).digest('hex');
function revert(s,f,manifest){
 const e=manifest[f];if(!e||!e.changes.some(x=>s.includes(x.after)))return s;
 A.equal(sha(s),e.after,'produto exato Praticar ENAP '+f);
 for(const c of [...e.changes].reverse()){
  A.equal(s.split(c.after).length,2,'delta único ENAP '+f);
  s=s.replace(c.after,()=>c.before);
 }
 A.equal(sha(s),e.before,'restituição literal ENAP '+f);return s;
}
const restoreEspIa01a=(s,f)=>revert(restoreJornada01(s,f),f,require('./fixtures/esp-ia-01a-projection.json'));
const restoreAut240=require('./aut240-lote02-historico.cjs');
const restoreJornada01=require('./jornada01-historico.cjs');
const restorePiso=(s,f)=>['con-reuso','dh-pp-fh','civ-dig'].reduce((x,m)=>revert(x,f,require('./fixtures/enap-piso-'+m+'-projection.json')),restoreAut240(restoreEspIa01a(s,f),f));
const restoreGarfoEle04=(s,f)=>revert(restorePiso(s,f),f,require('./fixtures/garfo-ele04-projection.json'));
const restoreFcAcelerado001=(s,f)=>revert(restoreGarfoEle04(s,f),f,require('./fixtures/fc-acelerado001-projection.json'));
const restoreTgpfh02=(s,f)=>revert(restoreFcAcelerado001(s,f),f,require('./fixtures/enap-tgpfh02-projection.json'));
const restoreGarfoConstitucional=(s,f)=>revert(restoreTgpfh02(s,f),f,require('./fixtures/garfo-constitucional-projection.json'));
module.exports=(s,f)=>{
 s=restoreJornada01(s,f);
 // PED-INT-001: restituição literal exclusiva para os testes das versões anteriores.
 s=restoreEspIa01a(s,f);
 s=restoreAut240(s,f);
 s=revert(s,f,require('./fixtures/ped-int-001-projection.json'));
 s=restoreGarfoConstitucional(s,f);
 for(const m of ['adm-spr01','esp-ia-001','garfo-teoria-geral','garfo-revisao','enap-tgpfh-questions'])s=revert(s,f,require('./fixtures/'+m+'-projection.json'));
 return revert(s,f,d);
};
module.exports.restoreGarfoConstitucional=restoreGarfoConstitucional;
module.exports.restoreTgpfh02=restoreTgpfh02;
module.exports.restoreFcAcelerado001=restoreFcAcelerado001;
module.exports.restoreGarfoEle04=restoreGarfoEle04;
module.exports.restorePiso=restorePiso;
module.exports.restoreJornada01=restoreJornada01;
module.exports.restoreEspIa01a=restoreEspIa01a;
