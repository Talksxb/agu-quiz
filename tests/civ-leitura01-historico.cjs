'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const records=require('./fixtures/civ-leitura01-projection.json'),theme=require('./ux-tema-001-historico.cjs');
const focus=require('./ux-figura-foco01-historico.cjs'),aa=require('./ux-aa01-historico.cjs');
const controls=require('./ux-controles01-historico.cjs');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
function previous(s,file){
 s=aa(s,file);
 s=require('./tjdft-df001-historico.cjs')(s,file);
 s=controls(theme(focus(s,file),file),file);
 const r=records[file];if(!r?.before||sha(s)===r.before)return s;
 const markers={
  'index.html':['dados/flashcards-civ-mora-leitura.js','20261211-civ-trilha-piloto'],
  'livros-agu.html':['dados/flashcards-civ-mora-leitura.js','20261211-civ-trilha-piloto'],
  'metodo-agu.js':["const civilBook='civ-volume-3';",'civ-review-return'],
  'revisao-inteligente.js':['const CIV_MORA_CARDS=','fc-civ-mora-001-0']
 };
 if(!markers[file]?.some(x=>s.includes(x)))return s;
 A.equal(sha(s),r.after,'entrada exata CIV-LEITURA-01 '+file);
 const rows=s.match(/[^\n]*\n|[^\n]+$/g);
 for(const op of [...r.ops].reverse()){
  A.equal(rows.slice(op.start,op.start+op.size).join(''),op.current,'delta CIV-LEITURA-01 '+file);
  rows.splice(op.start,op.size,op.previous);
 }
 const prior=rows.join('');
 A.equal(sha(prior),r.before,'restituição exata CIV-LEITURA-01 '+file);
 return prior;
}
module.exports=previous;
if(require.main===module){
 const root=path.resolve(__dirname,'..'),read=f=>aa(fs.readFileSync(path.join(root,f),'utf8'),f);
 const c=JSON.parse(read('livros/catalogo-civil.json')),book=c.disciplines[0].chapters[0],
  raw=JSON.parse(read(book.reader)),m=JSON.parse(read(book.method));
 A.equal(Object.keys(records).length,14);A.equal(c.disciplines.length,1);A.equal(c.disciplines[0].chapters.length,1);
 A.deepEqual(book.curricularIds,['CIV-18']);A.deepEqual(raw.pages.map(p=>sha(p.text)),m.sections.map(p=>p.sha256));A.equal(raw.pages.length,23);
 A.equal(m.resources.length,2);A(m.resources.every(f=>f.type==='figure'&&f.alt.length>30));
 A.deepEqual([m.activities,m.propositions],[[],[]]);
 const old=read('dados/flashcards-fc-acelerado-001.js');const unpack=s=>JSON.parse(s.slice(s.indexOf('=[')+1,s.lastIndexOf(';')));
 const prior=unpack(old).filter(o=>o.code==='CIV-18');
 A.deepEqual(unpack(read('dados/flashcards-civ-modalidades-leitura.js')),prior);
 const fresh=unpack(read('dados/flashcards-civ-mora-leitura.js'));
 A.deepEqual(m.reviewCards.filter(x=>x.chapter===1).map(x=>x.cardId),fresh.map(o=>o.id));
 A.deepEqual(m.reviewCards.filter(x=>x.chapter===2).map(x=>x.cardId),prior.map(o=>o.id));
 A.equal(fresh.length,8);A.equal(prior.length,14);
 A.equal(new Set([...prior,...fresh].map(o=>o.id)).size,22);
 A(fresh.every(o=>o.publicavel===true&&o.code==='CIV-18'&&o.notOfficial===true&&o.reviewedCandidateSha256==='9b7e0177c72e65fb71a77d12356a0c3a0f19a0ec6320c3ffeb47bbddba21d004'));
 A(Object.keys(records).every(f=>!/(?:DIAG|GABARITO|respostas)/i.test(f)));
 for(const [f,r] of Object.entries(records)){
  const s=controls(theme(focus(require('./tjdft-df001-historico.cjs')(read(f),f),f),f),f);A.equal(sha(s),r.after,f);
  if(r.before){const b=previous(s,f);A.equal(sha(b),r.before);A.equal(previous(b,f),b);
   A.throws(()=>previous(s+'\n',f),/entrada exata CIV-LEITURA-01/);
  }
 }
 const changed=read('metodo-agu.js'),fix=require('./fixtures/ux-figura-foco01.json');
 A.equal(sha(changed),fix.after);
 A.equal(sha(focus(changed,'metodo-agu.js')),fix.before);
 A.throws(()=>focus(changed+'\n','metodo-agu.js'),/entrada exata UX-FIGURA-FOCO01/);
 console.log('CIV_LEITURA_01_DADOS_OK',fresh.length,prior.length,raw.pages.length);
}
