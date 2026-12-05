'use strict';
// Sessões novas: acrescente um registro e rode node scripts/render-sessoes-enap.cjs.
const fs=require('node:fs'),path=require('node:path');
const rows=require('../dados/evo-sessoes-enap.json');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const root=path.resolve(__dirname,'..');
const base=fs.readFileSync(path.join(root,'sessao-enap.html'),'utf8');
const shell=base.split('<body><main>')[0];
for(const r of rows){
 if(!/^sessao-enap-[a-z0-9-]+$/.test(r.slug))throw Error('Rota inválida');
 const a=(l,primary)=>'<a'+(primary?' class="cta"':'')+' href="'+esc(l.href)+'">'+esc(l.label)+'</a>';
 const page=shell.replace('Sessão ENAP | AGU Quiz',esc(r.discipline)+' | Sessão ENAP')+'<body><main>\n'+
 '<a href="sessao-enap.html">← Outras sessões</a>\n'+
 '<p class="eyebrow">SESSÃO GUIADA · '+esc(r.discipline.toLocaleUpperCase('pt-BR'))+' · 35 MIN</p>\n'+
 '<h1>'+esc(r.title)+'</h1><p>'+esc(r.case)+'</p>\n'+
 '<ol class="steps">\n'+r.steps.map((s,i)=>'<li><h2>'+esc(s.title)+' <small>'+[5,12,10,8][i]+' min</small></h2><p>'+esc(s.text)+'</p>'+
 (s.links?.length?'<div class="links">'+s.links.map((l,j)=>a(l,i===1&&j===0)).join(' ')+'</div>':'')+'</li>').join('\n')+'</ol>\n'+
 '<details><summary>O que esta sessão conecta?</summary><p>'+esc(r.scope)+'</p></details>\n</main></body></html>\n';
 const out=path.join(root,r.slug+'.html');
 if(process.argv.includes('--check')){if(fs.readFileSync(out,'utf8')!==page)throw Error('Sessão desatualizada: '+r.slug)}
 else fs.writeFileSync(out,page);
}
