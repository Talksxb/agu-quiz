'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8'),sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const asset='dados/legislacao-l14478-integral.js', source=read('fontes/lei-14478/SENADO.txt');
const ctx=vm.createContext({});ctx.window=ctx;
const load=p=>vm.runInContext(read(p),ctx,{filename:p}),snap=()=>JSON.parse(JSON.stringify(ctx.AGU_LEGAL_CORPUS));
load('dados/legislacao-s13.js');
const before=snap(),{validate}=require('../lib/catalogo-legislativo');
load(asset);const after=snap();load(asset);A.deepEqual(snap(),after);
const law=after.laws.at(-1);
A.equal(law.id,'L14478');A.deepEqual(after.laws.slice(0,-1),before.laws);A.deepEqual(after.relations,before.relations);
const pre=validate(before);
A.deepEqual(validate(after,before),{laws:pre.laws+1,articles:pre.articles+14,units:pre.units+65,integral:pre.integral+1});
A.equal(law.completeness.sourceDigest,'sha256:'+sha(source));A.equal(law.articles.filter(a=>a.topic!==null).length,0);
const lines=['LEI Nº 14.478, DE 21 DE DEZEMBRO DE 2022',...law.frontMatter];
for(const [i,a] of law.articles.entries()){
 A.equal(a.id,'L14478:art'+(i+1));
 for(const u of a.clauses){
  if(u.kind==='caput')lines.push(a.label+(i>=9?'.':'')+' '+u.text);
  else if(u.kind==='paragraph')lines.push(u.label+'. '+u.text);
  else if(u.kind==='item')lines.push(u.label.replace('Inciso ','')+' – '+u.text);
  else{A.equal(u.foreignAmendmentQuote,true);lines.push(u.text)}
 }
}
lines.push(...law.closingMatter);
A.equal(lines.join('\n')+'\n',source,'texto integral do recorte oficial');
const index=read('index.html'),loader='<script src="dados/legislacao-l14478-integral.js?v=20270101-l14478"></script>';
A.equal(index.split(loader).length,2);A.ok(index.indexOf(loader)<index.indexOf('<script src="leitor-juridico.js?v=20270101-l14478"'));
const restore=require('./lei14478-historico.cjs');
for(const p of ['index.html','leitor-juridico.js']){const raw=read(p);A.notEqual(restore(raw,p),raw);A.throws(()=>restore(raw+'\n',p),/entrada exata/);}
const records=new Map(),document={getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[],createElement:()=>({}),head:{appendChild(){}}};
const storage={getItem:k=>records.get(k)??null,setItem(k,v){records.set(k,String(v))}};
const w={AGU_LEGAL_CORPUS:after,document,localStorage:storage,crypto:crypto.webcrypto,Blob,Date,Math,render(){}};
vm.runInNewContext(read('leitor-juridico.js'),{window:w,document,localStorage:storage,crypto:crypto.webcrypto,Blob,Date,Math,URL},{filename:'leitor-juridico.js'});
A.equal(w.AGULegal.filterLawMatter('Transversal'),true);A.equal(records.size,0);
A.match(w.AGULegal.page(),/value="L14478"/);A.equal(w.AGULegal.openLaw('L14478'),true);
A.equal(w.AGULegal.peek().article,'L14478:art1');A.match(w.AGULegal.page(),/Marco Legal dos Ativos Virtuais/);
for(let i=1;i<=14;i++){w.AGULegal.article('L14478:art'+i,true);A.equal(w.AGULegal.peek().article,'L14478:art'+i)}
A.match(w.AGULegal.page(),/180 \(cento e oitenta\) dias/);
console.log('LEI14478_DADOS_OK: 14 artigos, 65 unidades, fonte integral, leitor e delta histórico.');
