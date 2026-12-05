// Build ONLY the deployable fsrs/ overlay; never mutate checkout or deploy.
import {readFileSync,writeFileSync,mkdirSync,cpSync,readdirSync,statSync,rmSync} from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
for(const k of ['SRSGH_OUT','SRS005_OUT','SRSDIST_OUT','SRS_ESBUILD'])if(!process.env[k])throw Error(k+' required');
const SOURCE=path.resolve(process.env.SRSGH_OUT),OUT=path.resolve(process.env.SRSDIST_OUT),ROOT=process.cwd();
if(OUT.startsWith(ROOT+path.sep)||OUT===ROOT||OUT===SOURCE)throw Error('isolated output required');
const source=JSON.parse(readFileSync(path.join(SOURCE,'gh-manifest.json'),'utf8'));
const head=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
if(source.head!==head)throw Error('regenerated source HEAD mismatch');
const sha=b=>createHash('sha256').update(b).digest('hex');
const list=(dir,prefix='')=>readdirSync(dir).sort().flatMap(n=>{const f=path.join(dir,n),r=prefix+n;return statSync(f).isDirectory()?list(f,r+'/'):[r]});
const hashes=dir=>Object.fromEntries(list(dir).map(f=>[f,sha(readFileSync(path.join(dir,f)))]));
const eq=(a,b)=>JSON.stringify(Object.entries(a).sort())===JSON.stringify(Object.entries(b).sort());
const sub=(s,a,b)=>{if(s.split(a).length!==2)throw Error('anchor drift '+a.slice(0,100));return s.replace(a,()=>b)};
const origin='https://talksxb.github.io',rootPath='/agu-quiz/',basePath=rootPath+'fsrs/',versions=['v1','v2'];
const prohibited=f=>/(^|\/)(?:lab|docs|tests|scripts|fontes|relatorios|candidatos|historico|schemas)(\/|$)|(?:^|\/)(?:gh-|prod-|promotion-|.*synthetic.*|.*\.tar\.gz$|.*\.zip$)/i.test(f);
mkdirSync(OUT,{recursive:true});
if(!eq(hashes(path.join(SOURCE,'legacy')),source.legacy))throw Error('legacy source mismatch');
const site=path.join(OUT,'fsrs');mkdirSync(site,{recursive:true});
// Rebuild from reviewed, generated source; keep the synthetic source guard intact in checkout.
// Public mode is distinct and requires exact canonical browser location + the actual adapter.
// No public code accepts synthetic:true or arbitrary hostname as an authorization bypass.
let engine=readFileSync(path.join(process.env.SRS005_OUT,'pilot-005-source.mjs'),'utf8');
engine=sub(engine,"export async function createPilot({storage,locks,catalog,synthetic,hostname,idFactory=()=> 'rv-'+crypto.randomUUID()}){","export async function createPilot({storage,locks,catalog,synthetic,hostname,deployment,idFactory=()=> 'rv-'+crypto.randomUUID()}){");
engine=sub(engine," if(synthetic!==true||!['127.0.0.1','localhost'].includes(hostname)||typeof locks?.request!=='function')fail('synthetic loopback and Web Locks required');",[
" const releasePaths="+JSON.stringify(versions.map(v=>basePath+v+'/'))+";",
" const approved=typeof window!=='undefined'&&deployment==='github-pages-v1'&&synthetic===false&&hostname==='talksxb.github.io'&&window.location.origin==="+JSON.stringify(origin)+"&&releasePaths.includes(window.location.pathname)&&window.top===window.self&&window.isSecureContext&&locks===window.navigator.locks&&storage===window.__srsStorage&&storage===window.localStorage;",
" if(!approved||typeof locks?.request!=='function')fail('Distribuição FSRS: origem, contexto e adaptador autorizados obrigatórios');"
].join('\n'));
engine=sub(engine,'// Synthetic-only transactional pilot. Not imported by any product entrypoint.','// FSRS distribution build: canonical origin and adapter required; no synthetic mode.');
const generated=path.join(OUT,'engine-distribution-source.mjs'),bundle=path.join(OUT,'engine-distribution.mjs');
writeFileSync(generated,engine);
execFileSync(process.env.SRS_ESBUILD,[generated,'--bundle','--platform=browser','--format=esm','--target=es2022','--minify','--outfile='+bundle],{stdio:'inherit'});
const exclusions={};
for(const v of versions){
 const src=path.join(SOURCE,v),dst=path.join(site,v);
 if(!eq(hashes(src),source.releases[v].files))throw Error('source release mismatch '+v);
 mkdirSync(dst,{recursive:true});
 exclusions[v]=[];
 for(const f of list(src)){
  if(prohibited(f)){exclusions[v].push(f);continue;}
  const target=path.join(dst,f);mkdirSync(path.dirname(target),{recursive:true});cpSync(path.join(src,f),target);
 }
 const read=f=>readFileSync(path.join(dst,f),'utf8'),put=(f,s)=>writeFileSync(path.join(dst,f),s);
 let boot=read('srs006/bootstrap.js'),entry=read('srs006/entry.js');
 for(const [a,b] of [['http://127.0.0.1:18883',origin],['Origem/versão de homologação não autorizada','Origem/versão de distribuição não autorizada']]){
  boot=boot.replaceAll(a,b);entry=entry.replaceAll(a,b);
 }
 if(boot.includes('127.0.0.1')||entry.includes('127.0.0.1'))throw Error('local guard leaked');
 // Bootstrap is before ALL legacy runtime scripts. If guard fails, prevent remaining HTML execution.
 // Main entry checks same guard before document.write; malformed bootstrap cannot silently fall back.
 boot=sub(boot,'/* Dedicated loopback candidate: all native categories share a private prefix. */','/* Distribution: logical profile segregation, not a same-origin security boundary. */');
 // Install the adapter before replacing the document. A failed bootstrap never loads legacy scripts.
 const embedded=entry.match(/document\.write\(("(?:[^"\\]|\\.)*")\);document\.close\(\);/);
 if(!embedded)throw Error('missing entry HTML');
 const app=sub(JSON.parse(embedded[1]),'<script src="srs006/bootstrap.js"></script>','');
 const writeApp='document.open();document.write('+JSON.stringify(app).replaceAll('<','\\u003c')+');document.close();';
 const oldWrite='document.open();'+embedded[0];
 entry=sub(entry,oldWrite,[
 "open.disabled=true;",
 "const script=document.createElement('script');script.src='srs006/bootstrap.js';",
 "script.onerror=()=>{status.textContent='Perfil bloqueado: adaptador indisponível.';};",
 "script.onload=()=>{if(!allowed()||!window.__srsStorage||window.localStorage!==window.__srsStorage){status.textContent='Perfil bloqueado: adaptador não instalado.';return;}",
 writeApp+"};document.head.append(script);"
 ].join('\n'));
 put('srs006/bootstrap.js',boot);put('srs006/entry.js',entry);
 cpSync(bundle,path.join(dst,'srs006/pilot.mjs'));
 let mount=read('srs006/mount.mjs');
 mount=sub(mount,'synthetic:true,hostname:location.hostname',"synthetic:false,hostname:location.hostname,deployment:'github-pages-v1'");
 mount=mount.replaceAll('Piloto sintético','Perfil FSRS').replaceAll('perfil sintético','perfil FSRS').replaceAll('Perfil sintético','Perfil FSRS').replaceAll('Homologação '+v,'FSRS '+v);
 put('srs006/mount.mjs',mount);
 let landing=read('index.html').replaceAll('FSRS homologação '+v,'FSRS '+v).replace('Homologação local '+v+'. Somente dados sintéticos. ','Revisão opcional '+v+'. ').replace('Não é isolamento de segurança entre origens. Não há importação automática.','Não é isolamento de segurança entre origens. Limpar os dados do site pode apagar ambos os perfis; a quota é compartilhada. Exporte backups separados. Não há importação automática.');
 put('index.html',landing);
 // Runtime HTML references must resolve inside release or intentionally use legacy handoffs.
 const match=entry.match(/document\.write\(("(?:[^"\\]|\\.)*")\);document\.close\(\);/);
 if(!match)throw Error('missing runtime HTML');
 const html=JSON.parse(match[1]);
 for(const m of html.matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)="([^"]+)"/g)){
  const f=m[1].split(/[?#]/)[0];if(f.startsWith('http')||f.startsWith('/')||!Object.hasOwn(hashes(dst),f))throw Error('unresolved asset '+f);
 }
}
const landing='<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>AGU Quiz · revisão espaçada opcional</title><style>body{margin:0;color:#542744;background:#fffaf0;font:1rem/1.65 system-ui,sans-serif}main{max-width:42rem;padding:1rem;margin:auto}a{display:block;margin:1rem 0;padding:.8rem;min-height:44px;box-sizing:border-box;border:1px solid #633c69;border-radius:8px;color:inherit}a:focus-visible{outline:3px solid #87531e;outline-offset:3px}</style><main><h1>Revisão espaçada opcional</h1><p>O AGU Quiz original continua disponível. O FSRS usa um perfil lógico separado, no mesmo domínio. A quota é compartilhada e limpar os dados do site pode apagar ambos os perfis. Guarde backups externos separados.</p><p>Entrar não ativa FSRS nem importa dados automaticamente. Quatro ferramentas autônomas permanecem no perfil legado.</p><a id="current-release" href="v2/">Abrir perfil FSRS</a><a id="legacy" href="../">Continuar no AGU Quiz legado</a></main></html>';
writeFileSync(path.join(site,'index.html'),landing);
const files=hashes(site);
if(Object.keys(files).some(f=>prohibited(f)||f.startsWith('v3/')))throw Error('prohibited distribution content');
const manifest={schema:1,head,baseline:'810aa69b69c244e6586c917bed44deb790d5a892',legacyBase:'035f13392521cb2fd29db1cd3aa2e02a541b4cbf',sourceBuildHead:source.head,canonicalOrigin:origin,canonicalPath:basePath,activeRelease:'v2',compatibleReleases:versions,profileContract:source.releases.v2.contract,prefix:source.prefix,marker:source.marker,exclusions,files,legacy:source.legacy,scope:'candidate overlay only; no deployment'};
writeFileSync(path.join(OUT,'dist-manifest.json'),JSON.stringify(manifest,null,2));
console.log('FLASH_SRS_DIST_BUILT',head,Object.keys(files).length,exclusions);
