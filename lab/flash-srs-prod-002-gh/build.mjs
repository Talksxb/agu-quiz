// Staging only, reproduces GitHub Pages project paths on one loopback origin.
import {readFileSync,writeFileSync,mkdirSync,cpSync,readdirSync,statSync} from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
if(!process.env.SRSPROD_OUT||!process.env.SRSGH_OUT)throw Error('isolated output required');
const SOURCE=path.resolve(process.env.SRSPROD_OUT),OUT=path.resolve(process.env.SRSGH_OUT);
if(OUT.startsWith(process.cwd()+path.sep))throw Error('isolated output required');
const previous=JSON.parse(readFileSync(path.join(SOURCE,'promotion-manifest.json'),'utf8'));
const head=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
if(previous.head!==head)throw Error('source build HEAD mismatch');
const sha=b=>createHash('sha256').update(b).digest('hex');
const list=(dir,prefix='')=>readdirSync(dir).sort().flatMap(n=>{const f=path.join(dir,n),r=prefix+n;return statSync(f).isDirectory()?list(f,r+'/'):[r]});
const hashes=dir=>Object.fromEntries(list(dir).map(f=>[f,sha(readFileSync(path.join(dir,f)))]));
const eq=(a,b)=>JSON.stringify(Object.entries(a).sort())===JSON.stringify(Object.entries(b).sort());
const sub=(s,a,b)=>{if(s.split(a).length!==2)throw Error('anchor drift: '+a.slice(0,120));return s.replace(a,()=>b)};
const origin='http://127.0.0.1:18883',legacyPath='/agu-quiz/',prefix='agu_srs_gh_profile_v1:',marker='agu_srs_gh_profile_contract',lock='agu-srs-gh-profile-v1';
const allowed=['agu_quiz_mvp1_2026','agu_quiz_revisao_inteligente_v1','agu_quiz_planejamento_semanal_v1','agu_caderno_contextual_s15_v1','agu_estudo_integrado_s16_v1','agu_leitor_juridico_s13_v1','agu_consolidacao_s17_v1','agu_quiz_curriculo_repo_v1','agu_quiz_mapeamento_questoes_v1','agu_livros_reader_v1','agu_gov_003_treino_vigente_v1'];
const readOnly=['agu_question_bank_preferences_v1']; // old preference fallback only; never import/write it
mkdirSync(OUT,{recursive:true});
const legacy=path.join(SOURCE,'legacy');if(!eq(hashes(legacy),previous.legacy))throw Error('legacy mismatch');
cpSync(legacy,path.join(OUT,'legacy'),{recursive:true});
// Inventory actual distributed JS/HTML, including alias calls and inline scripts. No claim of exhaustive dynamic proof.
const inventory=[];
for(const f of list(legacy).filter(f=>/\.(js|mjs|html)$/.test(f))){
 const s=readFileSync(path.join(legacy,f),'utf8'),lines=s.split('\n'),hits=[];
 for(let i=0;i<lines.length;i++)if(/localStorage|sessionStorage|indexedDB|Storage\.prototype|serviceWorker|(?:storage|localStorage|sessionStorage)\s*\.\s*(?:setItem|removeItem|clear|key|length)\b/i.test(lines[i]))hits.push({line:i+1,text:lines[i].trim().slice(0,600)});
 if(hits.length)inventory.push({file:f,sha256:previous.legacy[f],hits,storageClear:/\b(?:localStorage|sessionStorage|storage)\s*\.\s*clear\s*\(|Storage\.prototype\.clear/.test(s)});
}
if(inventory.some(f=>f.storageClear))throw Error('global storage clear detected; manual review required');
writeFileSync(path.join(OUT,'legacy-storage-inventory.json'),JSON.stringify({head,legacyBase:'b74ba990436c08ba10b298b8c0eaf696d6c996c0',inventory,limits:'lexical review; not proof against aliases, dynamic code or third-party scripts'},null,2));
const result={head,baseline:'eb8addcd48d3fb283188d94f25be4466238baa82',origin,legacyPath,prefix,marker,allowed,readOnly,legacy:previous.legacy,releases:{},scope:'same-origin synthetic staging; not public deploy'};
for(const v of ['v1','v2','v3']){
 const src=path.join(SOURCE,v),dst=path.join(OUT,v);
 if(!eq(hashes(src),previous.releases[v].files))throw Error('source manifest mismatch '+v);
 cpSync(src,dst,{recursive:true});
 const read=f=>readFileSync(path.join(dst,f),'utf8'),put=(f,s)=>writeFileSync(path.join(dst,f),s);
 let boot=read('srs006/bootstrap.js'),entry=read('srs006/entry.js');
 for(const [a,b] of [['http://127.0.0.1:18881',origin],['"/'+v+'/"','"'+legacyPath+'fsrs/'+v+'/"'],['agu_srs_prod_profile_contract',marker],['agu_srs_prod_isolated_v1:',prefix],['agu-srs-prod-all-categories-v1',lock]]){
  boot=boot.replaceAll(a,b);entry=entry.replaceAll(a,b);
 }
 boot=sub(boot,'const physical=k=>prefix+String(k);','const allowed=new Set('+JSON.stringify(allowed)+');\nconst readOnly=new Set('+JSON.stringify(readOnly)+');\nconst physical=k=>{if(!allowed.has(String(k)))throw Error("Chave fora do perfil S20");return prefix+String(k);};');
 boot=sub(boot,'getItem:k=>compatible()?original.getItem(physical(k)):null','getItem:k=>readOnly.has(String(k))?null:compatible()?original.getItem(physical(k)):null');
 boot=sub(boot,'out.push(k.slice(prefix.length));','out.push(k.slice(prefix.length));'); // exact anchor check
 // Reject unexpected prefixed data instead of silently omitting it in backups.
 boot=sub(boot,'const existing=original.getItem(marker);','const existing=original.getItem(marker);\n if(keys().some(k=>!allowed.has(k))){root.__srsBlocked=true;resolve(false);return;}');
 put('srs006/bootstrap.js',boot);put('srs006/entry.js',entry);
 let landing=read('index.html').replaceAll('http://127.0.0.1:18882/','../../').replace('O aplicativo legado e seus dados ficam em outra origem.','O aplicativo legado permanece no mesmo site; os dados deste perfil usam chaves separadas. Não é isolamento de segurança entre origens.');
 put('index.html',landing);
 // Any directly navigable secondary HTML would otherwise bypass the adapter.
 // Keep these routes explicitly in the original legacy app; no automatic navigation/writes.
 const handoffs=[];
 for(const f of list(dst).filter(f=>f.endsWith('.html')&&f!=='index.html')){
  const href=path.posix.relative(path.posix.dirname(legacyPath+'fsrs/'+v+'/'+f),legacyPath+f);
  put(f,'<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AGU · entrada legada</title><main style="max-width:42rem;margin:2rem auto;padding:1rem;font:1rem/1.6 system-ui;color:#542744"><h1>Esta ferramenta permanece no legado</h1><p>Para preservar o armazenamento e o backup do perfil FSRS, esta página não executa o aplicativo nesta rota.</p><a id="legacy-handoff" href="'+href+'">Abrir ferramenta no perfil legado</a><p>O histórico será o do perfil legado, não o experimental.</p></main><script>const a=document.getElementById("legacy-handoff");a.href+=location.search+location.hash;</script></html>');
  handoffs.push(f);
 }
 result.releases[v]={contract:previous.releases[v].contract,files:hashes(dst),handoffs};
}
writeFileSync(path.join(OUT,'gh-manifest.json'),JSON.stringify(result,null,2));
console.log('FLASH_SRS_GH_BUILT',head,inventory.map(x=>x.file).join(','));