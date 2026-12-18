'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),P=require('node:path'),sha=s=>require('node:crypto').createHash('sha256').update(s).digest('hex');
const read=f=>fs.readFileSync(P.join(__dirname,'..',f),'utf8');
const markup=read('index.html'), overlay='dados/legislacao-l9028-integral.js', annex=read('lei-9028-anexos.html');
const files=[...markup.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1].split('?')[0]).filter(f=>/^dados\/(?:legislacao-|codigos-|relacoes-)/.test(f));
A.equal(files.filter(f=>f===overlay).length,1);
A.equal(files[files.indexOf(overlay)-1],'dados/legislacao-oficial-bloco02.js');
const env={};env.window=env;vm.createContext(env);
for(const f of files.slice(0,files.indexOf(overlay)))vm.runInContext(read(f),env,{filename:f});
const corp=env.AGU_LEGAL_CORPUS;
const before=corp.laws.find(l=>l.id==='L9028'), original=corp.laws.slice();
const data=read(overlay);
A.equal(sha(data),'00b273f9941db8b3c854cd3d03ff2318407be2d6c0538f55e21416f5b0958e60');
A.equal(sha(annex),'786b6260d0e99a6b554551adfad5b1b843f3217c5cc7ce7fabf070266af1118e');
vm.runInContext(data,env,{filename:overlay});
const law=corp.laws.find(l=>l.id==='L9028'), units=law.articles.flatMap(a=>a.clauses);
A.deepEqual([law.articles.length,units.length,new Set(units.map(u=>u.id)).size],[37,105,105]);
A.deepEqual(corp.laws.filter(l=>l!==law),original.filter(l=>l!==before));
const norm=s=>s.replace(/\s+/g,' ').replace(/\s+([,.;])/g,'$1').trim();
for(const [i,old] of before.articles.entries()){
 const a=law.articles[i]; A.equal(a.id,old.id); A.equal(a.clauses[0].id,old.clauses[0].id);
 A.equal(a.topic,old.topic); A.equal(norm(a.clauses.map(u=>u.text).join(' ')),norm(old.clauses[0].text),a.id);
 const parents=new Set([a.id]);
 for(const u of a.clauses){A.ok(parents.has(u.parentId),u.id); parents.add(u.id);}
}
A.equal(units.filter(u=>u.textStatus==='revoked_in_source').map(x=>x.id).join(','),'L9028:art8-A:texto,L9028:art17:texto');
A.equal(units.find(u=>u.id==='L9028:art19-A:II:a').parentId,'L9028:art19-A:II');
A.equal(units.find(u=>u.id==='L9028:art8-D:p1:II').parentId,'L9028:art8-D:p1');
A.equal((annex.match(/<h2 id="anexo-/g)||[]).length,5);
A.equal((annex.match(/<table>/g)||[]).length,3);
A.deepEqual([...annex.matchAll(/<p>(\d+)(?:\.\s|\s)/g)].map(x=>Number(x[1])),Array.from({length:96},(_,i)=>i+1));
A.match(annex,/79\. Faculdade de Ciências Agrárias do Pará/);
console.log('L9028_INTEGRAL_VALIDACAO_OK');
