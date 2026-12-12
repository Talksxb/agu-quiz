// Candidate static package: no public deploy and no modifications to the checkout.
import {readFileSync,writeFileSync,mkdirSync,copyFileSync,statSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import path from 'node:path';
const ROOT=process.cwd(),SOURCE=process.env.SRS005_OUT,OUT=process.env.SRS006_OUT;
if(!SOURCE||!OUT||path.resolve(OUT).startsWith(ROOT+path.sep))throw Error('isolated build required');
const base='035f13392521cb2fd29db1cd3aa2e02a541b4cbf',head=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const read=f=>readFileSync(path.join(SOURCE,f),'utf8');
const hash=b=>createHash('sha256').update(b).digest('hex');
const sub=(s,a,b)=>{if(s.split(a).length!==2)throw Error('anchor drift: '+a);return s.replace(a,()=>b)};
const candidate=path.join(OUT,'candidate'),legacy=path.join(OUT,'legacy');
const files=execFileSync('git',['ls-tree','-r','--name-only','-z',base]).toString().split('\0').filter(Boolean);
const runtime=files.filter(f=>!f.startsWith('.')&&!/^(docs|tests|scripts|lab|node_modules)\//.test(f)&&!/(^|\/)(README[^/]*|package(-lock)?\.json|LICENSE|CHANGELOG[^/]*)$/i.test(f)&&!/\.(md|py|sh|yml|yaml)$/i.test(f));
const manifest={schema:1,head,base,source:'005 overlay verified by cumulative CI',scope:'synthetic static staging only',legacy:{},candidate:{}};
for(const f of runtime){
 const src=path.resolve(ROOT,f);if(!src.startsWith(ROOT+path.sep)||!statSync(src).isFile())throw Error('invalid runtime file '+f);
 for(const dir of [legacy,candidate]){const target=path.join(dir,f);mkdirSync(path.dirname(target),{recursive:true});copyFileSync(src,target);}
 const digest=hash(readFileSync(src));manifest.legacy[f]=digest;manifest.candidate[f]=digest;
}
function put(f,b){const target=path.join(candidate,f);mkdirSync(path.dirname(target),{recursive:true});writeFileSync(target,b);manifest.candidate[f]=hash(Buffer.from(b));}
let html=read('pilot-index.html');
for(const [a,b] of [['/__srs_boot.js','srs006/bootstrap.js'],['/__srs_mount.js','srs006/mount.mjs'],['/__srs005_ui.js','srs006/ui.mjs']])html=sub(html,a,b);
html=sub(html,'</head>',`<style>
/* 006: maximize usable text width on extreme mobile magnification. */
@media(max-width:420px){
 html:has(.srs005-panel) #main{padding-inline:4px!important;padding-bottom:24px!important}
 html:has(.srs005-panel) .side{position:static!important;inset:auto!important;grid-template-columns:repeat(2,minmax(0,1fr));padding:2px}
 html:has(.srs005-panel) .side .nav{min-width:0}
 #main .agu-deck-session{padding:4px!important}
 #main .agu-deck-surface{padding:4px!important}
 #main .srs005-panel{padding:4px!important;border-radius:4px}
 #main .srs005-feedback{margin-inline:-1px}
 #main .srs005-feedback ul{padding-inline-start:0;list-style:none}
 #main .srs005-feedback li{margin-block:8px}
 #main .srs005-feedback :is(p,li){overflow-wrap:break-word;word-break:normal}
 #main .srs005-feedback .srs005-small{font-size:.875rem}
 #main .agu-deck-session .btnrow{gap:4px}
 #main .agu-deck-session .btnrow button{flex-basis:100%;min-width:0}
}
</style></head>`);
let bootstrap=read('srs-bootstrap.js');
bootstrap=sub(bootstrap,"prefix='agu_srs004_isolated_v1:';","prefix='agu_srs006_isolated_v1:',marker='agu_srs006_profile_contract',contract='agu-srs/6-profile-v1';");
bootstrap=sub(bootstrap,'let owner=false,requested=false;','let owner=false,requested=false;const compatible=()=>original.getItem(marker)===contract;');
bootstrap=sub(bootstrap,'owner:()=>owner&&!root.__srsBlocked,getItem:k=>original.getItem(physical(k))','owner:()=>owner&&!root.__srsBlocked&&compatible(),getItem:k=>compatible()?original.getItem(physical(k)):null');
bootstrap=sub(bootstrap,"'agu-srs004-isolated-all-categories-v1'","'agu-srs006-isolated-all-categories-v1'");
bootstrap=sub(bootstrap,'owner=true;resolve(true);await new Promise(()=>{});',`const existing=original.getItem(marker);
 if(existing!==contract){
  if(existing!==null||keys().length){root.__srsBlocked=true;resolve(false);return;}
  try{original.setItem(marker,contract);}catch(e){root.__srsBlocked=true;resolve(false);return;}
 }
 owner=true;resolve(true);await new Promise(()=>{});`);
let mount=read('srs-mount.js');
mount=sub(mount,"'/__pilot.js'","'./pilot.mjs'");
mount=sub(mount,"'/__srs_migration.js'","'./migration.mjs'");
mount=sub(mount,"'Perfil sintético · somente leitura'","(window.__srsBlocked?'Perfil sintético · versão incompatível ou bloqueada':'Perfil sintético · somente leitura')");
put('srs006/bootstrap.js',bootstrap);put('srs006/mount.mjs',mount);
put('srs006/pilot.mjs',read('pilot.js'));put('srs006/migration.mjs',read('profile-migration.mjs'));put('srs006/ui.mjs',read('ui.mjs'));
put('revisao-inteligente.js',read('native-review.js'));put('backup-local-s20.js',read('native-s20.js'));put('estudo-integrado.js',read('native-study.js'));
// The real app HTML remains inert until the entry guard succeeds. No direct alternate app HTML.
const entry="if(!['127.0.0.1','localhost'].includes(location.hostname)||!isSecureContext||!navigator.locks){document.getElementById('gate').textContent='Candidato bloqueado: ambiente sintético local e Web Locks obrigatórios.';}else{document.open();document.write("+JSON.stringify(html).replaceAll('<','\\u003c')+");document.close();}\n";
put('srs006/entry.js',entry);
put('index.html','<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>AGU · candidato sintético</title><body><main id="gate" role="status">Validando ambiente sintético…</main><script defer src="srs006/entry.js"></script></body></html>');
writeFileSync(path.join(OUT,'manifest.json'),JSON.stringify(manifest,null,2));
console.log('FLASH_SRS_006_STATIC_BUILT',Object.keys(manifest.candidate).length,head);
