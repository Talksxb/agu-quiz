/* Gera o inventário reproduzível de remissões do leitor sem iniciar a interface. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),A=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const doc=read('index.html');
const env={document:{head:{appendChild(){}},createElement:()=>({}),getElementById:()=>null},localStorage:{getItem:()=>null,setItem(){}},URLSearchParams};
env.window=env;vm.createContext(env);
const files=[...doc.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1].split('?')[0]).filter(f=>/^dados\/(?:legislacao-|codigos-|relacoes-)/.test(f));
let ec143Before;
for(const f of files){
 if(f==='dados/legislacao-cf88-ec143.js'){
  const cf=env.AGU_LEGAL_CORPUS.laws.find(x=>x.id==='CF88');
  A.equal(cf.fullCf88Edition,'EC142');
  ec143Before=new Map(cf.articles.flatMap(a=>a.clauses.map(u=>[u.id,u.text])));
 }
 vm.runInContext(read(f),env,{filename:f});
}
const needle='root.AGULegal={';
const src=read('leitor-juridico.js');
A.equal(src.split(needle).length,2);
// Enriquecer o extrator apenas neste inventário: rótulos como "Inciso III"
 // se repetem no mesmo artigo e não são suficientes para atribuir a fonte.
const capture='known.from.add(c.label);';
A.equal(src.split(capture).length,2);
vm.runInContext(src.replace(capture,capture+'(known.fromIds ||= new Set()).add(c.id);').replace(needle,'root.__aguInventory={articles,textualReferences,editalRefs,byUnit};'+needle),env);
const I=env.__aguInventory;
const source=(a,origins)=>{
 if(ec143Before&&a.law.fullCf88Edition==='EC143'&&a.clauses.some(u=>origins.has(u.id)&&ec143Before.get(u.id)!==u.text)){
  A.ok(a.law.sourceDelta,'EC 143: origem das remissões novas');
  return a.law.sourceDelta;
 }
 return (a.id.startsWith('CF88:adct')&&a.law.sourceAdct)||a.law.source;
};
const rows=I.articles.flatMap(a=>I.textualReferences(a).map(x=>[a.law.id,a.id,[...x.from].join(' / '),x.dst.law.id,x.to,source(a,x.fromIds)]));
for(const x of I.editalRefs)for(const unit of x.units)A.ok(I.byUnit.has(unit),'destino inexistente no edital: '+unit);
const csv=arr=>arr.map(s=>'"'+String(s).replaceAll('"','""')+'"').join(',');
const result=[csv(['norma_origem','artigo_origem','unidades_origem','norma_destino','dispositivo_destino','fonte_origem']),...rows.map(csv)].join('\n')+'\n';
if(process.argv.includes('--check')){
 const f=read('docs/REMISSOES-LEITOR-001.csv');
 A.equal(result,f,'Regenere o inventário quando mudar o corpus ou a regra de extração.');
}else process.stdout.write(result);
