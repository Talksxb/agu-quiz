'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),P=require('node:path'),sha=s=>require('node:crypto').createHash('sha256').update(s).digest('hex');
const read=f=>fs.readFileSync(P.join(__dirname,'..',f),'utf8');
const markup=read('index.html'), overlay='dados/legislacao-l13874-integral.js';
const files=[...markup.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1].split('?')[0]).filter(f=>/^dados\/(?:legislacao-|codigos-|relacoes-)/.test(f));
A.equal(files.filter(f=>f===overlay).length,1);
A.equal(files[files.indexOf(overlay)-1],'dados/legislacao-l12527-integral.js');
const env={};env.window=env;vm.createContext(env);
for(const f of files.slice(0,files.indexOf(overlay)))vm.runInContext(read(f),env,{filename:f});
const corp=env.AGU_LEGAL_CORPUS;
const before=corp.laws.find(l=>l.id==='L13874'), original=corp.laws.slice();
const data=read(overlay);
A.equal(sha(data),'e3c5a6ff96464e45f0acfab029aeca970446b5cae150adb3646c1d01cdff918a');
vm.runInContext(data,env,{filename:overlay});
const law=corp.laws.find(l=>l.id==='L13874'), units=law.articles.flatMap(a=>a.clauses);
A.deepEqual([law.articles.length,units.length,new Set(units.map(u=>u.id)).size],[21,174,174]);
A.deepEqual(corp.laws.filter(l=>l!==law),original.filter(l=>l!==before));
const norm=s=>s.replace(/\s+/g,' ').replace(/\s+([,.;])/g,'$1').trim();
for(const [i,old] of before.articles.entries()){
 const a=law.articles[i]; A.equal(a.id,old.id); A.equal(a.clauses[0].id,old.clauses[0].id);
 A.equal(a.topic,old.topic);
 let leg=old.clauses[0].text;
 for(const note of a.sourceNotices||[]){const wrapped='('+note.text+')';if(leg.includes(wrapped)){A.equal(leg.split(wrapped).length,2);leg=leg.replace(wrapped,'');}}
 if(a.id==='L13874:art15'){A.equal(leg.split('A CTPS ularmente emitida').length,2);leg=leg.replace('A CTPS ularmente emitida','A CTPS regularmente emitida');}
 A.equal(norm(a.clauses.map(u=>u.text).join(' ')),norm(leg),a.id);
 const parents=new Set([a.id]);
 for(const u of a.clauses){A.ok(parents.has(u.parentId),u.id); parents.add(u.id);}
}
A.equal(law.structure.length,5);
A.equal(new Set(law.structure.map(x=>x.id)).size,5);
for(const a of law.articles)for(const id of a.structurePath)A.ok(law.structure.some(s=>s.id===id),id);

A.equal(units.filter(u=>u.foreignAmendmentQuote).length,41);
A.deepEqual(Array.from(units.filter(u=>u.textStatus==='veto_placeholder'),u=>u.id),['L13874:art3:VII','L13874:art3:XI:a','L13874:art3:p9','L13874:art19:IV','L13874:art20:I']);
A.deepEqual(Array.from(units.filter(u=>u.textStatus==='revoked_placeholder'),u=>u.id),['L13874:art3:p4']);
A.ok(units.find(u=>u.id==='L13874:art13:redacao:19-D').text.includes('§ 2º Ato do Advogado-Geral'));
A.equal(law.articles.flatMap(a=>a.sourceNotices||[]).length,5);
console.log('L13874_INTEGRAL_VALIDACAO_OK');
