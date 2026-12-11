'use strict';
// Uma fonte e um gerador para cada percurso, sem histórico próprio.
const fs=require('node:fs'),path=require('node:path');
const rows=require('../dados/evo-sessoes-enap.json');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const root=path.resolve(__dirname,'..');
const anchors=['hipotese','fundamento','pratica','retomada'];
const a=(l,primary)=>'<a'+(primary?' class="cta"':'')+' href="'+esc(l.href)+'"'+(l.ariaLabel?' aria-label="'+esc(l.ariaLabel)+'"':'')+'>'+esc(l.label)+'</a>';
const slugs=new Set();
for(const r of rows){
 if(!(r.complementary===true?r.slug==='sessao-eleitoral-precampanha':/^sessao-enap(?:-[a-z0-9-]+)?$/.test(r.slug))||slugs.has(r.slug)||r.steps.length!==anchors.length)throw Error('Sessão inválida: '+r.slug);
 slugs.add(r.slug);
 const topics=rows.filter(o=>r.complementary?o===r:!o.complementary).map(o=>o===r?'<a href="'+esc(o.slug)+'.html" aria-current="page">'+esc(o.routeLabel)+'</a>':a({href:o.slug+'.html',label:o.routeLabel,ariaLabel:'Próxima matéria: '+o.routeLabel})).join('');
 const themePractice=r.steps[2].links?.[0];
 if(!themePractice)throw Error('Treino temático ausente: '+r.slug);
 const page='<!doctype html>\n<html lang="pt-BR"><head><meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>'+esc(r.discipline)+(r.complementary?' | Sessão complementar':' | Sessão ENAP')+'</title>\n<link rel="stylesheet" href="agu-estudo-controles.css?v=20261211-cores01">\n<link rel="stylesheet" href="sessao-enap.css?v=20261211-cores01-cta"></head>\n<body><a class="skip" href="#tema">Ir ao tema</a><main id="tema">\n'+
 '<a href="index.html?abrir=praticar">← Voltar a Praticar</a>\n'+
 '<p class="eyebrow">SESSÃO GUIADA · '+esc(r.discipline.toLocaleUpperCase('pt-BR'))+ (r.complementary?' · COMPLEMENTAR · 35 MIN':' · 35 MIN')+'</p>\n'+
 '<h1>'+esc(r.title)+'</h1>\n'+
 '<section class="study-choice" aria-label="Escolha como estudar"><h2>Escolha como estudar</h2><nav class="study-nav" aria-label="Caminhos de estudo">'+
 [{href:'#hipotese',label:'Investigar o caso'},{href:'#fundamento',label:'Ler o fundamento'},{href:themePractice.href,label:'Praticar agora'},{href:r.reviewRoute||'#retomada',label:'Revisar e retomar'}].map(l=>a(l)).join('')+'</nav><p>Use o mesmo tema para formar uma hipótese, conferir o fundamento ou testar sua resposta.</p></section>\n'+
 '<nav class="topic-nav" aria-label="Matérias">'+topics+'</nav>\n'+
 '<ol class="steps">\n'+r.steps.map((s,i)=>'<li id="'+anchors[i]+'"'+(i===0?' tabindex="-1"':'')+'><h2>'+esc(s.title)+' <small>'+[5,12,10,8][i]+' min</small></h2>'+(i===0?'<p class="study-case">'+esc(r.case)+'</p>':'')+'<p>'+esc(s.text)+'</p>'+
 (s.links?.length?'<div class="links">'+s.links.map((l,j)=>a(l,i===1&&j===0)).join(' ')+'</div>':'')+'</li>').join('\n')+'</ol>\n'+
 '<details><summary>O que esta sessão conecta?</summary><p>'+esc(r.scope)+'</p></details>\n</main></body></html>\n';
 const out=path.join(root,r.slug+'.html');
 if(process.argv.includes('--check')){if(fs.readFileSync(out,'utf8')!==page)throw Error('Sessão desatualizada: '+r.slug)}
 else fs.writeFileSync(out,page);
}
