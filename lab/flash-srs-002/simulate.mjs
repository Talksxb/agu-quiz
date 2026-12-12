// Synthetic workload, not measured retention. Paired deterministic rating sequence.
import {createHash} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {makeAdapter} from './adapter.mjs';
import {DAY,MIN,grades,legacy,ladder} from './contracts.mjs';
const W=26, start=Date.parse('2026-01-05T12:00:00Z'), seeds=3;
const models=[{name:'legacy'},{name:'ladder'}];
for(const model of ['FSRS-6','FSRS-7'])for(const r of [.85,.9,.95])models.push({name:model+'-'+r,adapter:await makeAdapter(model,r)});
const iso=t=>new Date(t).toISOString();
const grade=(seed,id,n,err)=>{const u=createHash('sha256').update(seed+':'+id+':'+n).digest().readUInt32BE()/4294967296;return grades[u<err?0:u<err+.2?1:u<.9?2:3];};
const average=a=>a.reduce((x,y)=>x+y,0)/a.length;
const run=(policy,seed,err,newWeek,delay,capped)=>{
 const active=[],pending=[];let nextId=55,over=0,peak=0,delayed=0,attempts=0,newSeen=0;const weekly=Array(W).fill(0),late=[];
 for(let d=0;d<W*7;d++){
  const day=start+d*DAY;for(let id=0;id<55;id++)if(id%45===d)pending.push({id:'s'+id,due:day,n:0,stage:0,fresh:true,relearning:false});
  if(d%7!==6)for(let j=0;j<newWeek/6;j++)pending.push({id:'s'+nextId++,due:day,n:0,stage:0,fresh:true,relearning:false});
  if(d%7===6||(delay&&d%14===9))continue;
  const limit=capped?600:Infinity;let seconds=0,clock=day,done=0;
  // Daily session spans 60 minutes for intraday returns; active-study budget is independent.
  while(done<10000){
   const due=active.filter(x=>x.due<=day+60*MIN).sort((a,b)=>a.due-b.due||a.id.localeCompare(b.id))[0];
   const ready=due&&due.due<=clock;let x=ready?due:pending[0]??due;if(!x)break;
   if(!ready&&x===due)clock=Math.max(clock,due.due);
   const cost=x.fresh?45:x.relearning?20:25;
   if(seconds+cost>limit||clock+cost*1000>day+60*MIN)break;
   if(x.fresh){pending.shift();active.push(x);newSeen++;}
   const g=grade(seed,x.id,x.n,err);if(!x.fresh&&clock-x.due>=DAY)delayed++;
   if(policy.adapter){if(!x.card)x.card=policy.adapter.newCard(x.id,iso(clock));x.card=policy.adapter.review(x.card,g,iso(clock)).card;x.due=+x.card.dueAt;x.relearning=x.due-clock<DAY;}
   else if(policy.name==='legacy'){const z=legacy(x.stage,g);x.stage=z.stage;x.due=day+z.days*DAY;x.relearning=false;}
   else{const z=ladder(x.stage,g,x.fresh,x.relearning);x.stage=z.stage;x.due=clock+z.ms;x.relearning=z.relearning;}
   x.n++;x.fresh=false;seconds+=cost;clock+=cost*1000;attempts++;done++;
  }
  if(done===10000)throw Error('loop cap');
  weekly[Math.floor(d/7)]+=seconds/60;peak=Math.max(peak,seconds/60);late.push(active.filter(x=>x.due<day+60*MIN).length);
 }
 over=weekly.filter(x=>x>60).length;return {last4:average(weekly.slice(-4)),peakWeek:Math.max(...weekly),peakDay:peak,overWeeks:over,pendingNew:pending.length,overdue:active.filter(x=>x.due<start+W*7*DAY).length,attempts,newSeen,delayed};
};
const rows=[];
for(const p of models)for(const err of [.1,.2])for(const n of [6,12,24])for(const delay of [false,true])for(const cap of [false,true]){
 const all=Array.from({length:seeds},(_,seed)=>run(p,seed,err,n,delay,cap));const row={policy:p.name,error:err,newWeek:n,missWednesday:delay,cap60:cap,seeds};
 for(const k of Object.keys(all[0]))row[k]=+average(all.map(x=>x[k])).toFixed(2);
 if(cap&&row.peakWeek>60.01)throw Error('budget violation');rows.push(row);
}
writeFileSync('results.json',JSON.stringify({schema:'synthetic-workload-v2',weeks:W,rows},null,2)+'\n');
const keys=Object.keys(rows[0]);writeFileSync('results.csv',[keys.join(','),...rows.map(x=>keys.map(k=>x[k]).join(','))].join('\n')+'\n');
console.log('FLASH_SRS_002_SIM_OK',rows.length,'configurations',rows.length*seeds,'trajectories');
console.log(JSON.stringify(rows.filter(x=>x.newWeek===6&&!x.missWednesday&&x.cap60),null,2));
