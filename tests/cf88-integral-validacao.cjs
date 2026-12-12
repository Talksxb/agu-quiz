'use strict';
const A=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),crypto=require('node:crypto'),zlib=require('node:zlib'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=(p)=>fs.readFileSync(path.join(root,p)),hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const previous=['dados/legislacao-s13.js','dados/codigos-cc-cpc.js','dados/legislacao-lei001.js','dados/relacoes-juridicas-s14.js','dados/legislacao-con-v1.js','dados/legislacao-lei002.js','dados/legislacao-lei002b.js','dados/legislacao-lei002c.js','dados/versoes-normativas-s17.js','leitor-consolidacao.js','dados/legislacao-oficial-bloco01.js','dados/legislacao-oficial-bloco02.js'];
const win={},ctx=vm.createContext({window:win,console,localStorage:{getItem:()=>null,setItem(){}}});
for(const p of previous)vm.runInContext(read(p).toString('utf8'),ctx,{filename:p});
const corpus=win.AGU_LEGAL_CORPUS,old=corpus.laws.find(l=>l.id==='CF88');
const others=JSON.stringify(corpus.laws.filter(l=>l.id!=='CF88'));
vm.runInContext(read('dados/legislacao-cf88-integral.js').toString('utf8'),ctx);
const q=corpus.laws.filter(l=>l.id==='CF88');A.equal(q.length,1);const cf=q[0];
A.equal(JSON.stringify(corpus.laws.filter(l=>l.id!=='CF88')),others);
A.equal(cf.articles.length,428);
A.equal(cf.articles.filter(a=>a.id.startsWith('CF88:art')).length,278);
A.equal(cf.articles.filter(a=>a.id.startsWith('CF88:adct')).length,150);
const art=new Map(cf.articles.map(a=>[a.id,a]));
const units=new Map(cf.articles.flatMap(a=>a.clauses.map(c=>[c.id,c])));
A.equal(art.size,428);A.equal(units.size,3497);
A.equal(cf.structure.length,new Set(cf.structure.map(n=>n.id)).size);
A.equal(cf.frontMatter.length,1);A.match(cf.frontMatter[0],/representantes do povo brasileiro/);
for(const n of old.structure)A(cf.structure.some(p=>JSON.stringify(p)===JSON.stringify(n)),n.id);
let count=0;
for(const a of old.articles){
 const b=art.get(a.id);A.equal(b.topic,a.topic,a.id);
 if(a.topic)A.equal(b.curricularUnitId,a.clauses[0].id,a.id);
 for(const c of a.clauses){A(b.clauses.some(v=>v.id===c.id),c.id);count++;}
}
A.equal(count,523);
for(const a of cf.articles)for(const c of a.clauses)A(typeof c.text==='string'&&c.text.length>0&&(c.parentId===a.id||units.has(c.parentId)),c.id);
for(const [i,p] of ['CAMARA-CF.html.gz','CAMARA-ADCT.html.gz'].entries()){
 const data=zlib.gunzipSync(read('fontes/cf88/'+p));
 A.equal(hash(data),cf.sourceCaptures[i].sha256);A.equal(data.length,cf.sourceCaptures[i].bytes);
}
A.equal(units.get('CF88:art100:p10').textStatus,'declared_unconstitutional_in_source');
A.equal(units.get('CF88:adct120:caput').textStatus,'declared_unconstitutional_in_source');
A.equal(units.get('CF88:art37:p17').textStatus,'future_in_source');
A.equal(units.get('CF88:art37:p18').textStatus,'future_in_source');
A.match(units.get('CF88:adct140:p2').text,/2029/);
const notes=id=>art.get('CF88:'+id).priorStudyNotes||[];
A(notes('art5').some(n=>n.text.includes('Súmula Vinculante 25')&&n.url.startsWith('https://portal.stf.jus.br/')));
A(notes('art28').some(n=>n.text.includes('6 de janeiro de 2027')));
A(notes('art37').some(n=>n.text.includes('EC 132/2023, entram em vigor em 2027')));
A(notes('art135').some(n=>n.text.includes('remissão literal do dispositivo às Seções II e III')));
A.equal(notes('adct76B').length,0,'não reintroduzir a nota do recorte anterior à EC 142');
A(cf.articles.flatMap(a=>a.priorStudyNotes||[]).every(n=>!/seleção, não texto constitucional integral|não foram reproduzidos|não integra este bloco/i.test(n.text)));
const restore=require('./cf88-integral-historico.cjs'),f=require('./fixtures/cf88-integral-projection.json');
for(const [p,v] of Object.entries(f)){
 A.equal(hash(restore(read(p),p)),v.before);
 A.throws(()=>restore(read(p).toString()+'\n',p),/entrada exata/);
}
console.log('CF88_INTEGRAL_NODE_OK 278 150 3497 523');
