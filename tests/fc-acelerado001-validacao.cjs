'use strict';
const A=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'), crypto=require('node:crypto');
const T=path.resolve(__dirname,'..'), read=(p)=>fs.readFileSync(path.join(T,p),'utf8'), sha=(s)=>crypto.createHash('sha256').update(s).digest('hex');
const payload='dados/flashcards-fc-acelerado-001.js', raw=read(payload);
const w={};vm.runInNewContext(raw,{window:w});const cards=JSON.parse(JSON.stringify(w.AGU_FC_ACELERADO_001));
A.equal(sha(raw),'8f523ac7175fb945541d9289496aece2caeba40c979c4929465c54caec04d24c');
const decks={
 'CIV-18':{discipline:'CIV',title:'Modalidades e transmissão das obrigações',prefix:'fc-civ-001-',count:14,first:1},
 'CON-29':{discipline:'CON',title:'Sistema Único de Saúde',prefix:'fc-con29-001-',count:11,first:1},
 'ENAP-DH-03':{discipline:'DH',title:'Sistema global de direitos humanos',prefix:'fc-dh-001-',count:14,first:1},
 'ENAP-DIG-05':{discipline:'DIG',title:'Governo Digital',prefix:'enap-dig-fc02-',count:3,first:4},
 'ENAP-DIG-08':{discipline:'DIG',title:'Prova digital e registros',prefix:'enap-dig-fc02-',count:3,first:1},
 'ENAP-TGPFH-06':{discipline:'PP',title:'Avaliação de políticas públicas',prefix:'enap-pp-fc03-',count:4,first:1}
};
A.equal(cards.length,49);A.equal(new Set(cards.map(c=>c.id)).size,49);
for(const [k,d] of Object.entries(decks)){
 d.ids=Array.from({length:d.count},(_,j)=>d.prefix+String(j+d.first).padStart(2,'0'));
 A.deepEqual(cards.filter(c=>c.code===k).map(c=>c.id),d.ids);
}
for(const c of cards){A.ok(c.kind==='flashcard'&&c.notOfficial===true&&c.publicavel===true);A.ok(c.front&&c.back&&c.source&&c.trap);A.match(c.reviewedCandidateSha256,/^[a-f0-9]{64}$/);A.equal(new URL(c.link).protocol,'https:');}
const m=require('./fixtures/fc-acelerado001-projection.json'), {restoreFcAcelerado001:restore,restoreGarfoEle04}=require('./enap-tgpfh-cards-historico.cjs');
A.deepEqual(Object.keys(m).sort(),['catalogo-disciplinas.js','index.html','revisao-inteligente.js']);
for(const k of Object.keys(m)){
 const actual=restoreGarfoEle04(read(k),k);A.equal(sha(actual),m[k].after);A.equal(sha(restore(actual,k)),m[k].before);
 A.throws(()=>restore(actual+'\n',k));
}
A.equal(read('index.html').split('<script src="'+payload+'"></script>').length,2);
if(require.main===module)console.log('FC_ACELERADO_001_VALIDACAO_OK',cards.length,Object.keys(decks).length);
module.exports={cards,decks,payload};
