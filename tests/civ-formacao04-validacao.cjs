'use strict';
const A=require('node:assert/strict'),C=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const f=require('./fixtures/civ-formacao04-projection.json'),undo=require('./civ-formacao04-historico.cjs');
const sha=s=>C.createHash('sha256').update(s).digest('hex');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const source={};
const html=read('index.html'),tag='<script src="'+f.asset+'"></script>';
A.equal(f.chapterSha256,'384d510ee61e640e61f25841164f8676b8d8afed4a790744aee0b7f79c5e7ccd');
A.equal(f.candidateSha256,'e25da7f7d678d9c2aa11bf1a764a49fb360d12b40f6f3f5e4d08defb1486ff8b');
A.equal(f.reviewSha256,'972899827f2b80c53a04a8ec85659cfbcb70ac91cbd901a6c1385d13011194ee');
A.equal(Object.keys(f.files).length,8);
for (const [file,e] of Object.entries(f.files)){
 const live=read(file);
 A.equal(sha(require('./lei9469-integral-historico.cjs').restore(live,file)),e.after,file);
 source[file]=undo(live,file);
 A.equal(sha(source[file]),e.before,file);
 A.equal(undo(source[file],file),source[file]);
 A.throws(()=>undo(live+'\n',file),/entrada exata/);
 A.ok(!live.includes('flashcards-civ-formacao-previa')&&!live.includes('proposta privada de correção'));
}
for(const page of ['index.html','livros-agu.html']){
 A.equal(require('./tjdft-df003-historico.cjs')(read(page),page).split(tag+'\n<script src="revisao-inteligente.js?v='+f.version+'"></script>').length,2,page);
 A.ok(!source[page].includes(tag));
 A.equal(read(page).split('<script src="dados/metodo-agu-civil-referencias.js?v='+f.version+'"></script>').length,2);
}
const m='livros/metodo/civ-volume-3.json',b='livros/civ-volume-3.json',cat='livros/catalogo-civil.json';
const method=JSON.parse(read(m)),oldMethod=JSON.parse(source[m]),raw=JSON.parse(read(b)),previous=JSON.parse(source[b]);
A.equal(raw.pages.length,40);A.equal(method.sections.length,40);A.equal(method.reviewCards.length,37);
A.deepEqual(raw.pages.slice(0,33),previous.pages);
A.deepEqual(method.sections.slice(0,33),oldMethod.sections);
A.deepEqual(method.reviewCards.slice(0,31),oldMethod.reviewCards);
for(const k of ['resources','activities','propositions','edition'])A.deepEqual(method[k],oldMethod[k]);
A.deepEqual(method.curricularIds,['CIV-18','CIV-19']);
A.deepEqual(JSON.parse(read(cat)).disciplines[0].chapters[0].curricularIds,method.curricularIds);
A.equal(method.chapterReviewCTAs[4],'civ-volume-3-cap-04-s06');
A.deepEqual(method.sections.map(s=>s.sha256),raw.pages.map(p=>sha(p.text)));
const anchor='[Ir à aplicação no caso do laudo](#civ04-caso-aplicado)\n\n<a id="civ04-caso-aplicado"></a>\n### Aplicação ao caso do laudo\n\n';
const text=raw.pages.slice(33).map(p=>p.text.trim()).join('\n\n')+'\n';
A.equal(text.split(f.publicationLine).length,2);A.equal(text.split(anchor).length,2);
A.equal(sha(text.replace(f.publicationLine,f.previousLine).replace(anchor,'')),f.chapterSha256,'redação jurídica exata');
const cardsText=read(f.asset),w={};A.equal(sha(cardsText),f.assetSha256);
vm.runInNewContext(cardsText,{window:w});
const cards=JSON.parse(JSON.stringify(w.AGU_CIV_FORMACAO_CARDS)),ids=Object.keys(f.cardRoutes);
A.deepEqual(cards.map(x=>x.id),ids);A.equal(cards.length,6);
const fields=['id','code','front','back','sources','link','chapter','notOfficial'];
for(const x of cards){
 A.equal(sha(JSON.stringify(Object.fromEntries(fields.map(k=>[k,x[k]])))),f.materialSha256[x.id],x.id);
 A.ok(x.publicavel&&x.notOfficial&&x.reviewedCandidateSha256===f.candidateSha256&&x.independentReviewSha256===f.reviewSha256);
 A.ok(x.code==='CIV-19'&&x.chapter===4&&f.cardRoutes[x.id]===x.sectionId);
 A.ok(['www.planalto.gov.br','scon.stj.jus.br','processo.stj.jus.br'].includes(new URL(x.link).hostname));
}
A.deepEqual(method.reviewCards.slice(31).map(x=>[x.cardId,x.sectionId]),Object.entries(f.cardRoutes));
const js=read('revisao-inteligente.js');
const start=js.indexOf('const CIV_FORMACAO_SECTIONS='),end=js.indexOf('const ALL=[');
A.ok(start>0&&start<end);
const runtime=input=>Array.from(vm.runInNewContext(js.slice(start,end)+'\nCIV_FORMACAO_CARDS.map(x=>x.id)',{
 global:{AGU_CIV_FORMACAO_CARDS:input,location:{hostname:'talksxb.github.io'}},df002Source:u=>new URL(u).protocol==='https:'
}));
A.deepEqual(runtime(cards),ids);
for(const alternate of [[],cards.slice(1),cards.map((c,i)=>i===0?{...c,id:'forjado'}:c),cards.map((c,i)=>i===0?{...c,sectionId:cards[1].sectionId}:c),cards.map((c,i)=>i===0?{...c,publicavel:false}:c),cards.map((c,i)=>i===0?{...c,link:'http://www.planalto.gov.br/'}:c),cards.map((c,i)=>i===0?{...c,independentReviewSha256:'0'.repeat(64)}:c)])A.deepEqual(runtime(alternate),[]);
console.log('CIV_FORMACAO04_DADOS_OK',cards.length,method.sections.length,method.reviewCards.length);
