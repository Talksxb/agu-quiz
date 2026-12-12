'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),h=require('./ec142-historico.cjs'),crypto=require('node:crypto');
const refs=require('./artigos-relacionados-historico.cjs'),restoreAut240=require('./aut240-lote02-historico.cjs'),restoreEspIa01a=require('./enap-tgpfh-cards-historico.cjs').restoreEspIa01a;
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
const s=read('ec-142-2026.html');
for(const x of ['5','15','22','23','24','40','49','84','103-b','130-a','144','144-a','144-b'])A.equal(s.split('id="cf-'+x+'"').length,2);
for(const x of [76,139,140])A.equal(s.split('id="adct-'+x+'"').length,2);
for(const x of [1,2,3,4,5,6])A.equal(s.split('id="ec-art'+x+'"').length,2);
A.match(s,/coexistência, no âmbito do mesmo Município/);A.match(s,/2027, atingindo sua integralidade no exercício de 2029/);A.match(s,/Revogam-se o inciso III do caput/);
A.equal(crypto.createHash('sha256').update(s).digest('hex'),'a1182f91de88fb8d8540639a887741b6486174169198104a83e03a70c3bec3bf');
for(const f of ['index.html','leitor-juridico.js']){const x=require('./cf88-integral-historico.cjs')(read(f),f);A.notEqual(h(x,f),x);const pre=refs(x,f);A.throws(()=>h(pre+' ',f),/EC142/);const prePractice=require('./praticar-agu-historico.cjs')(x,f);if(prePractice!==x)A.throws(()=>h(restoreAut240(restoreEspIa01a(x,f),f)+' ',f),/Praticar/);const focused=require('./leitor-foco-historico.cjs')(prePractice,f);if(focused!==prePractice)A.throws(()=>h(prePractice+' ',f),/Leitor Foco/);const first=require('./remissoes-historico.cjs')(focused,f);if(pre!==first)A.throws(()=>h(first+' ',f),/Artigos relacionados/);if(first!==focused)A.throws(()=>h(focused+' ',f),/Remissões/);}
console.log('EC142_VALIDACAO_OK');
