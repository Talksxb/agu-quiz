import {DefaultScheduler,Rating} from 'ts-fsrs';
import {grades,instant,replayEligibility,copy} from './contracts.mjs';
export async function makeAdapter(model,retention){
 if(!['FSRS-6','FSRS-7'].includes(model)||![.85,.9,.95].includes(retention))throw Error('configuration');
 const scheduler=await DefaultScheduler({version:model,desiredRetention:retention,enableShortTerm:true,learningSteps:['10m'],relearningSteps:['10m'],enableFuzz:false,maximumInterval:36500,...(model==='FSRS-7'?{allowModelOverride:false}:{})});
 const mapping=[Rating.Again,Rating.Hard,Rating.Good,Rating.Easy];
 const newCard=(id,at)=>scheduler.newCard({cardId:id,now:instant(at)});
 function review(card,grade,at){if(!grades.includes(grade))throw Error('rating');const now=instant(at);if(card.lastReviewAt&&+now<+card.lastReviewAt)throw Error('clock regression');const out=scheduler.review({card:copy(card),grade:mapping[grades.indexOf(grade)],now});if(!(out.card.dueAt instanceof Date)||!Number.isFinite(+out.card.dueAt)||+out.card.dueAt<=+now)throw Error('non-positive interval');return out;}
 const preview=(card,at)=>Object.fromEntries(grades.map(g=>[g,review(card,g,at)]));
 function replay(item,events,proof,at){const status=replayEligibility(item,events,proof);if(status==='excluded'||status==='incomplete')return {status};let card=newCard(item.id,status==='new'?at:events[0].at);for(const e of events)card=review(card,e.rating,e.at).card;return {status,card};}
 return {model,retention,newCard,review,preview,replay};
}
