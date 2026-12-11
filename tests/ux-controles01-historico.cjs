'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),C=require('node:crypto'),fixture=require('./fixtures/ux-controles01.json');
const sha=s=>C.createHash('sha256').update(s).digest('hex');
const aa=require('./ux-aa01-historico.cjs');
const read=f=>aa(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),f);
function restore(s,file){
 s=aa(s,file);
 const r=fixture.reader;
 if(file!=='livros-agu.html'||!s.includes(r.replacement))return s;
 A.equal(sha(s),r.after,'entrada exata UX-CONTROLES01 '+file);
 A.equal(s.split(r.replacement).length,2,'delta literal único');
 const out=s.replace(r.replacement,r.source);
 A.equal(sha(out),r.before,'restituição literária anterior');
 return out;
}
module.exports=restore;
if(require.main===module){
 A.equal(Object.keys(fixture.files).length,9);
 for(const [f,sum] of Object.entries(fixture.files))A.equal(sha(read(f)),sum,f);
 const f='livros-agu.html',b=read(f),a=restore(b,f);
 A.notEqual(a,b);A.equal(restore(a,f),a);
 A.throws(()=>restore(b+'\n',f),/entrada exata UX-CONTROLES01/);
 const rows=require('../dados/evo-sessoes-enap.json');
 for(const f of Object.keys(fixture.files).filter(f=>f.startsWith('sessao-')&&f.endsWith('.html'))){
  const s=read(f),n=s.indexOf('aria-label="Caminhos de estudo"'),m=s.indexOf('aria-label="Matérias"');
  A(n>0&&m>n,'ações de estudo primeiro '+f);
  A.equal((s.match(/agu-estudo-controles\.css\?v=20261211-cores01/g)||[]).length,1,f);
  const row=rows.find(x=>x.slug+'.html'===f);
  const el=s.indexOf('<li id="hipotese" tabindex="-1">'),cl=s.indexOf('<p class="study-case">');
  A(row&&el>m&&cl>el,f+' caso após a ação, no início da hipótese');
  const esc=a=>a.replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
  A(s.includes('<p class="study-case">'+esc(row.case)+'</p>'),f+' enunciado literal preservado');
 }
 console.log('UX_CONTROLES01_DADOS_OK',Object.keys(fixture.files).length);
}
