// Generate only an isolated CI build from the exact native source; never overwrite checkout.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
const ROOT=process.cwd(),OUT=process.env.SRS_OUT;
const read=f=>readFileSync(path.join(ROOT,f),'utf8');
const put=(f,s)=>writeFileSync(path.join(OUT,f),s);
const hash=s=>createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
const sub=(s,a,b)=>{if(s.split(a).length!==2)throw Error('anchor drift: '+a.slice(0,100));return s.replace(a,()=>b)};
mkdirSync(OUT,{recursive:true});
let review=read('revisao-inteligente.js'),backup=read('backup-local-s20.js');
if(hash(review)!=='c6320b53427e95df14cd3ccc455f20504f921846'||hash(backup)!=='988258dc4e1475052615fb072ae544873131f5c3')throw Error('base drift');
review=sub(review,"const KEY='agu_quiz_revisao_inteligente_v1';","const KEY='agu_quiz_revisao_inteligente_v1';\nconst storage=global.__srsStorage;if(!storage)throw Error('isolated pilot bootstrap required');");
review=review.replaceAll('localStorage.getItem(KEY)','storage.getItem(KEY)').replaceAll('localStorage.setItem(KEY,','storage.setItem(KEY,');
review=sub(review,"let active=null,revealed=false,pick='',currentMode='auto';",String.raw`let pilot=null,pilotView=null,pilotBusy=false;
const enabled=()=>pilotView?.enabled===true;
const available=id=>pilotView?.entries.some(e=>e.id===id)===true;
const adapted=x=>enabled()&&Object.hasOwn(pilotView.schedule,x.id);
const dueAt=x=>adapted(x)?pilotView.schedule[x.id]:null;
const isDue=x=>adapted(x)?Date.parse(dueAt(x))<=Date.now():!!stat(x.id).due&&stat(x.id).due<=today();
const effectiveDate=x=>adapted(x)?new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(dueAt(x))):stat(x.id).due;
function reloadPilotState(){const raw=storage.getItem(KEY);state=raw?JSON.parse(raw):blank();historyCache=null;}
async function pilotRefresh(){if(!pilot)throw Error('pilot not mounted');reloadPilotState();pilotView=await pilot.inspect(new Date().toISOString());return pilotView;}
let pilotTimer=null;
async function pilotTick(){
 if(!pilot||!enabled()||pilotBusy||!storage.owner())return;
 const before=JSON.stringify(pilotView.entries);pilotBusy=true;
 try{await pilotRefresh();
  if(before!==JSON.stringify(pilotView.entries)&&!revealed&&currentMode!=='deck'&&!global.document?.activeElement?.matches?.('input,textarea,select,[contenteditable=true]'))global.render?.();
 }catch(e){global.__srsBlocked=true;global.__srsFailure?.(e);}finally{pilotBusy=false;}
}
async function pilotMount(value){pilot=value;const result=await pilotRefresh();if(pilotTimer===null&&typeof global.setInterval==='function'){pilotTimer=global.setInterval(pilotTick,15000);global.document?.addEventListener?.('visibilitychange',()=>{if(!global.document.hidden)void pilotTick();});}return result;}
async function pilotToggle(on){if(pilotBusy||!storage.owner())return false;pilotBusy=true;try{await pilot.setEnabled(storage.getItem(KEY),on,new Date().toISOString());await pilotRefresh();global.render?.();return true;}finally{pilotBusy=false;}}
async function pilotRate(grade,keyboard,session){
 let committed=false;
 if(pilotBusy||!storage.owner()||active.kind!=='flashcard')return false;
 pilotBusy=true;
 try{
  const id=active.id,mode=currentMode,raw=storage.getItem(KEY);
  if(raw!==JSON.stringify(state))throw Error('stale native snapshot');
  const integrated=mode==='integrated'?global.AGUStudy?.active?.():null;
  if(mode==='integrated'&&(!integrated||integrated.status!=='em_andamento'||integrated.topic!==active.code||!integrated.cardsSeen.includes(id)))throw Error('Sessão integrada incompatível');
  const result=await pilot.rate(raw,id,grade,new Date().toISOString(),{session:!!session,integratedSessionId:integrated?.id??null});
  committed=true;await pilotRefresh();
  if(session){const s=savedSession();active=s.status==='concluida'?null:INDEX.get(s.order[s.index]);revealed=false;global.render?.();focusAfter(s.status==='concluida'?'#agu-deck-done':'#agu-deck-face',keyboard);}
  else if(mode==='integrated'){if(typeof global.AGUStudy?.recoverPilotLinks!=='function')throw Error('Recuperador integrado indisponível');global.AGUStudy.recoverPilotLinks();active=null;revealed=false;pick='';global.render?.();}
  else{choose(mode);global.render?.();focusAfter('button[onclick^="AGUReview.reveal("]',keyboard);}
  return true;
 }catch(e){if(committed){active=null;revealed=false;pick='';}global.alert?.((committed?'Avaliação salva; atualização complementar pendente: ':'Avaliação não gravada: ')+e.message);return committed;}finally{pilotBusy=false;}
}
let active=null,revealed=false,pick='',currentMode='auto';`);
review=sub(review,"const s=stat(x.id);\n if(!(s.seen>0))","const s=stat(x.id);\n if(adapted(x))return isDue(x)?(effectiveDate(x)<today()?'vencidos':'hoje'):'futuros';\n if(!(s.seen>0))");
review=sub(review,"function selectedCards(deck){return deck.cards.filter(x=>matchesDifficulty(x)&&matchesStatus(x))}","function selectedCards(deck){return deck.cards.filter(x=>matchesDifficulty(x)&&matchesStatus(x)&&(!enabled()||available(x.id)))}");
review=sub(review,"function saveDeckSession(s){","function saveDeckSession(s){\n if(pilotBusy||!storage.owner())return false;\n if(enabled()&&storage.getItem(KEY)!==JSON.stringify(state))return false;");
review=sub(review,"function candidates(kind,limit){","function candidates(kind,limit){\n if(global.__srsBlocked)return [];\n if(enabled())return kind==='flashcard'?pilotView.entries.map(e=>INDEX.get(e.id)).filter(x=>x&&editorialEligible(x)).slice(0,limit):[];");
review=sub(review,"&&stat(x.id).due&&stat(x.id).due<=today());","&&isDue(x));");
review=sub(review,"const next=Object.values(state.cards).filter(x=>x.due&&x.due>today()).map(x=>x.due).sort()[0]||'Nenhuma agendada';","const next=ALL.filter(x=>editorialEligible(x)&&!isDue(x)&&effectiveDate(x)).map(x=>effectiveDate(x)).sort()[0]||'Nenhuma agendada';");
review=sub(review,"return typeof s.due==='string'&&/^\\d{4}-\\d{2}-\\d{2}$/.test(s.due)&&s.due<=today()?active.code:null;","return isDue(active)?active.code:null;");
review=sub(review,"const prior=stat(active.id),isOfficial=active.kind==='official';","if(global.__srsBlocked)return false;\n if(enabled())return pilotRate(grade,keyboard,session);\n if(!storage.owner())return false;\n const prior=stat(active.id),isOfficial=active.kind==='official';");
review=sub(review,"function validateBackupObject(raw){","function validateBackupObject(raw){\n const candidate=typeof raw==='string'?JSON.parse(raw):raw;\n if(Object.hasOwn(candidate?.data??{},'flashSrsPilotV1')&&global.__srsValidate?.(candidate.data)!==true)throw Error('Extensão FSRS incompatível');");
review=sub(review,"function mergeBackupObject(raw){","function mergeBackupObject(raw){\n if(enabled()||pilotBusy||!storage.owner())throw Error('Desative o piloto antes da importação específica.');");
review=sub(review,"if(st.due&&st.due<=today()&&item.status!=='anulada')out[code].due++;","if(isDue(item)&&item.status!=='anulada')out[code].due++;");
review=sub(review,"if(st.due&&st.due>today()&&item.status!=='anulada')out[code].scheduled++;","if(effectiveDate(item)&&!isDue(item)&&item.status!=='anulada')out[code].scheduled++;");
review=sub(review,"due:stat(x.id).due,seen:stat(x.id).seen||0","due:effectiveDate(x),seen:stat(x.id).seen||0,...(adapted(x)?{dueAt:dueAt(x),dueNow:isDue(x)}:{})");
review=sub(review,"due:t.due||null,rating:t.ease||null","due:effectiveDate(x)||null,rating:t.ease||null,...(adapted(x)?{dueAt:dueAt(x),dueNow:isDue(x)}:{})");
review=sub(review,"if(!x||!editorialEligible(x)||x.kind!=='flashcard')return false;\n currentMode='integrated';","if(!x||!editorialEligible(x)||x.kind!=='flashcard'||(enabled()&&!available(id)))return false;\n currentMode='integrated';");
review=sub(review,"global.AGUReview={page,","global.AGUReview={pilotMount,pilotRefresh,pilotToggle,page,");
backup=sub(backup,"'use strict';","'use strict';\nconst storage=root.__srsStorage;if(!storage)throw Error('isolated pilot bootstrap required');");
backup=backup.replaceAll('localStorage.getItem(','storage.getItem(').replaceAll('localStorage.setItem(','storage.setItem(').replaceAll('localStorage.removeItem(','storage.removeItem(');
backup=sub(backup,"if(obj.schema!=='agu-review-v1'||!capArr(obj.attempts)||!isObj(obj.cards))return false;","if(obj.schema!=='agu-review-v1'||!capArr(obj.attempts)||!isObj(obj.cards))return false;\n  if(Object.hasOwn(obj,'flashSrsPilotV1')&&root.__srsValidate?.(obj)!==true)return false;");
put('native-review.js',review);put('native-s20.js',backup);

// Separate executable candidate entry. Native checkout is untouched.
const html=read('index.html');
put('pilot-index.html',sub(sub(html,'<head>','<head><script src="/__srs_boot.js"><\/script>'),'</body>','<script type="module" src="/__srs_mount.js"><\/script></body>'));

// Additive native Study delta: a committed attempt is the durable outbox.
// Do not infer links from dates or the currently selected session.
let study=read('estudo-integrado.js');
if(hash(study)!=='1dc5473c9be16149b2948c382850e10036df334d')throw Error('study base drift');
study=sub(study,'root.AGUStudy={html,',String.raw`function recoverPilotLinks(){
 if(!root.__srsStorage?.owner())throw Error('Perfil somente leitura');
 const review=JSON.parse(localStorage.getItem('agu_quiz_revisao_inteligente_v1')||'null');
 if(!review?.flashSrsPilotV1)return {added:0,unresolved:[]};
 if(root.__srsValidate?.(review)!==true)throw Error('Histórico FSRS inválido');
 const raw=localStorage.getItem(KEY),next=raw?JSON.parse(raw):blank();
 if(next.schema!==VERSION||!Array.isArray(next.sessions))throw Error('Sessões incompatíveis');
 const byId=new Map(next.sessions.map(s=>[s.id,s])),ledger=new Set(review.flashSrsPilotV1.ledger.map(r=>r.id)),unresolved=[];
 let added=0;
 for(const a of review.attempts){
  if(!ledger.has(a.id)||!a.integratedSessionId)continue;
  const s=byId.get(a.integratedSessionId);
  if(!s||s.topic!==a.code||!s.cardsSeen?.includes(a.itemId)||!Array.isArray(s.attemptIds)){unresolved.push(a.id);continue;}
  if(s.attemptIds.includes(a.id))continue;
  if(s.attemptIds.length>=3000){unresolved.push(a.id);continue;}
  s.attemptIds.push(a.id);if(s.status==='em_andamento'){s.stage='revisao';if(s.updatedAt<a.at)s.updatedAt=a.at;}added++;
 }
 if(added){
  if(localStorage.getItem(KEY)!==raw)throw Error('Sessões alteradas');
  localStorage.setItem(KEY,JSON.stringify(next)); // quota failure leaves previous bytes and in-memory state intact
  state=next;
 }
 return {added,unresolved};
}
root.AGUStudy={recoverPilotLinks,html,`);
put('native-study.js',study);
