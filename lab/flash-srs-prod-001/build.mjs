// Produce immutable, distinct staging releases from the 006 static candidate.
import {readFileSync,writeFileSync,mkdirSync,cpSync,readdirSync,statSync} from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
if(!process.env.SRSPROD_OUT||!process.env.SRS006_OUT)throw Error('isolated output required');
const OUT=path.resolve(process.env.SRSPROD_OUT),SOURCE=path.resolve(process.env.SRS006_OUT);
if(OUT.startsWith(process.cwd()+path.sep))throw Error('isolated output required');
const SRS_ORIGIN='http://127.0.0.1:18881',LEGACY_ORIGIN='http://127.0.0.1:18882';
const old=JSON.parse(readFileSync(path.join(SOURCE,'manifest.json'),'utf8'));
const sha=b=>createHash('sha256').update(b).digest('hex');
const base=path.join(SOURCE,'candidate');
const list=(dir,prefix='')=>readdirSync(dir).sort().flatMap(n=>{const f=path.join(dir,n),rel=prefix+n;return statSync(f).isDirectory()?list(f,rel+'/'):[rel]});
function manifest(dir){return Object.fromEntries(list(dir).map(f=>[f,sha(readFileSync(path.join(dir,f)))]));}
function same(a,b){return JSON.stringify(Object.entries(a).sort())===JSON.stringify(Object.entries(b).sort());}
if(!same(manifest(base),old.candidate)||!same(manifest(path.join(SOURCE,'legacy')),old.legacy))throw Error('006 source manifest mismatch');
const replace=(s,a,b)=>{if(s.split(a).length!==2)throw Error('anchor drift '+a);return s.replace(a,()=>b)};
const head=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
if(old.head!==head)throw Error('006 source build must be generated from current HEAD');
const result={schema:1,head,baseline:'2f6ed1f8d97569b9a308d2c3a27a8afd8ddc8b4f',sourceBuildHead:old.head,scope:'staging only; not publishable to public origin',srsOrigin:SRS_ORIGIN,legacyOrigin:LEGACY_ORIGIN,legacy:old.legacy,releases:{}};
mkdirSync(OUT,{recursive:true});cpSync(path.join(SOURCE,'legacy'),path.join(OUT,'legacy'),{recursive:true});
for(const [version,contract,exportUI] of [['v1','agu-srs/prod-profile-v1',false],['v2','agu-srs/prod-profile-v1',true],['v3','agu-srs/prod-profile-v2',true]]){
 const dest=path.join(OUT,version);cpSync(base,dest,{recursive:true});
 const read=f=>readFileSync(path.join(dest,f),'utf8'),put=(f,b)=>writeFileSync(path.join(dest,f),b);
 const marker='agu_srs_prod_profile_contract',prefix='agu_srs_prod_isolated_v1:',lock='agu-srs-prod-all-categories-v1';
 const check="location.origin==="+JSON.stringify(SRS_ORIGIN)+"&&location.pathname==="+JSON.stringify('/'+version+'/')+"&&window.top===window.self&&isSecureContext&&!!navigator.locks";
 const entry=read('srs006/entry.js'),m=entry.match(/document\.write\(("(?:[^"\\]|\\.)*")\);document\.close\(\);/);
 if(!m)throw Error('missing 006 embedded HTML');
 let html=JSON.parse(m[1]);
 html=replace(html,'<head>','<head><meta name="referrer" content="no-referrer">');
 let bootstrap=read('srs006/bootstrap.js');
 bootstrap=replace(bootstrap,"if(!['127.0.0.1','localhost'].includes(root.location.hostname))throw Error('Origem sintética obrigatória');","if(!("+check+"))throw Error('Origem/versão de homologação não autorizada');");
 bootstrap=replace(bootstrap,"prefix='agu_srs006_isolated_v1:',marker='agu_srs006_profile_contract',contract='agu-srs/6-profile-v1';","prefix="+JSON.stringify(prefix)+",marker="+JSON.stringify(marker)+",contract="+JSON.stringify(contract)+";");
 bootstrap=replace(bootstrap,"'agu-srs006-isolated-all-categories-v1'",JSON.stringify(lock));
 put('srs006/bootstrap.js',bootstrap);
 let mount=read('srs006/mount.mjs');
 mount=replace(mount,"bar.append(status,document.createTextNode(' '),button);","const release=document.createElement('strong');release.id='srs-prod-release';release.textContent="+JSON.stringify('Homologação '+version+' · '+contract+' — ')+ ";bar.append(release,status,document.createTextNode(' '),button);");
 if(exportUI)mount=replace(mount,"show();window.__srsReady=true;",[
 "const exportButton=document.createElement('button');exportButton.id='srs-prod-export';exportButton.type='button';exportButton.textContent='Exportar S20 atual (piloto desativado)';bar.append(exportButton);",
 "exportButton.addEventListener('click',()=>{try{",
 "if(!window.__srsStorage.owner())throw Error('Perfil somente leitura');",
 "const bundle=window.__srsRollbackExport();AGUBackup20.validateBundle(bundle);",
 "const link=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(bundle,null,2)],{type:'application/json'}));",
 "link.href=url;link.download='agu-srs-perfil-atual.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);",
 "}catch(e){status.textContent='Exportação bloqueada: '+e.message;}});",
 "show();window.__srsReady=true;"].join('\n'));
 put('srs006/mount.mjs',mount);
 const loader="const status=document.getElementById('gate'),open=document.getElementById('enter');\nconst allowed=()=>("+check+");\nif(!allowed()){status.textContent='Bloqueado: origem, versão, contexto ou Web Locks incompatíveis.';open.disabled=true;}else{open.disabled=false;open.addEventListener('click',()=>{if(!allowed()){open.disabled=true;return;}try{const marker=localStorage.getItem("+JSON.stringify(marker)+");if(marker!==null&&marker!=="+JSON.stringify(contract)+"){status.textContent='Versão incompatível. Dados preservados; use uma versão compatível.';open.disabled=true;return;}}catch(e){status.textContent='Armazenamento indisponível.';return;}document.open();document.write("+JSON.stringify(html).replaceAll('<','\\u003c')+");document.close();});}\n";
 put('srs006/entry.js',loader);
 put('index.html','<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="referrer" content="no-referrer"><title>AGU · FSRS homologação '+version+'</title><style>body{margin:0;background:#fffaf0;color:#542744;font:1rem/1.65 system-ui,sans-serif}main{max-width:42rem;padding:1rem;margin:auto}button,a{display:block;margin:1rem 0;padding:.8rem;min-height:44px;box-sizing:border-box}button{background:#633c69;color:white;border:0;border-radius:8px;font:inherit}button:focus-visible,a:focus-visible{outline:3px solid #87531e;outline-offset:3px}button:disabled{opacity:.6}</style><main><h1>Revisão espaçada opcional</h1><p>Homologação local '+version+'. Somente dados sintéticos. O aplicativo legado e seus dados ficam em outra origem. Não há importação automática.</p><p>Entrar não ativa FSRS num perfil novo. A ativação é uma escolha separada; um perfil já ativado mantém sua escolha.</p><p id="gate" role="status">Selecione entrar para abrir o perfil separado.</p><button id="enter" type="button" disabled>Entrar no perfil separado</button><a href="'+LEGACY_ORIGIN+'/" rel="noreferrer">Continuar no legado</a></main><script defer src="srs006/entry.js"></script></html>');
 result.releases[version]={contract,exportUI,files:manifest(dest)};
}
writeFileSync(path.join(OUT,'promotion-manifest.json'),JSON.stringify(result,null,2));
console.log('FLASH_SRS_PROD_BUILT',result.head,Object.fromEntries(Object.entries(result.releases).map(([k,v])=>[k,Object.keys(v.files).length])));
