import {config} from './home-mced-config.mjs';
import {createReservations} from './home-mced-reservations.mjs';
import {normalize,metrics,selectDiverse} from './home-mced-diversity.mjs';
import {calculateMaturity} from './home-mced-maturity.mjs';
import {rotationPlan,exposure,rankByExposure,recordEdition} from './home-mced-rotation.mjs';
import {planMeditation} from './home-mced-meditation.mjs';
import {thematicCandidates} from './home-mced-themes.mjs';
// Local integration candidate: caller verifies all editorial authorizations.
export function planEdition({eligible,validatedSyntheses=[],date,previous,history=[],slots,relations=[],thoughts,collections}) {
 const registry=createReservations(eligible);
 const maturity=calculateMaturity(eligible,validatedSyntheses);
 const rotation=rotationPlan(date,previous,eligible.map(a=>a.id));
 const counts=exposure(history,date,'id',config.historyDays.id);
 const articleHistory=history.map(e=>({...e,items:(e.items??[]).filter(a=>!a.kind&&!a.id?.startsWith('meditative:'))}));
 const collective=Object.fromEntries([['author',config.historyDays.author],['cycle',config.historyDays.cycle],['perspective',config.historyDays.perspective]].map(([k,w])=>[k,exposure(articleHistory,date,k,w)]));
 const penalty=a=>Math.min(3,counts.get(a.id)??0)*2+Object.entries(collective).reduce((sum,[k,m])=>sum+Math.min(3,(m.get(a[k])??0)*0.25),0);
 const ranked=rankByExposure(eligible,counts);
 const themes=thematicCandidates(ranked,maturity,relations,previous?.subjectState);
 const lookup=new Map(eligible.map(a=>[a.id,a]));
 const subjectCapacity=slots.filter(s=>s==='subject').length;
 const pairCapacity=slots.filter(s=>s==='elsewhere').length;
 const subjects=subjectCapacity ? themes.subjects.slice(0,config.themeCandidateLimit) : [];
 const pairs=pairCapacity>=2 ? themes.pairs.slice(0,config.themeCandidateLimit) : [];
 const options=[];
 for(const subject of [...subjects,null]) for(const pair of [...pairs,null]){
  const fixed=[]; const remaining=slots.filter(s=>s!=='subject'&&s!=='elsewhere');
  if(subject)fixed.push({id:subject.id,section:'subject'});
  if(pair)for(const id of pair.ids)fixed.push({id,section:'elsewhere'});
  if(new Set(fixed.map(c=>c.id)).size!==fixed.length)continue;
  for(const [section,plan] of Object.entries(rotation)) if(plan.keep&&!['subject','elsewhere'].includes(section)){
   if(plan.articleIds.length>remaining.filter(s=>s===section).length||plan.articleIds.some(id=>fixed.some(c=>c.id===id)))continue;
   for(const id of plan.articleIds){fixed.push({id,section});remaining.splice(remaining.indexOf(section),1);}
  }
  const retainedCards=fixed.filter(c=>rotation[c.section]?.keep&&! ['subject','elsewhere'].includes(c.section));
  for(const dropped of [[],...retainedCards.map(c=>[c]),retainedCards]){
  const active=fixed.filter(c=>!dropped.includes(c));
  const open=[...remaining,...dropped.map(c=>c.section)];
  const fill=selectDiverse(ranked.filter(a=>!active.some(c=>c.id===a.id)),open,{fixedItems:active.map(c=>normalize(lookup.get(c.id))),exposurePenalty:penalty});
  const cards=[...active,...fill.cards]; const report=metrics(cards.map(c=>normalize(lookup.get(c.id))));
  const retained=Object.entries(rotation).filter(([section,p])=>p.keep&&JSON.stringify(p.articleIds)===JSON.stringify(cards.filter(c=>c.section===section).map(c=>c.id))).length;
  options.push({cards,report,subject,pair,retained,retainedCount:cards.filter(c=>rotation[c.section]?.keep&&rotation[c.section].articleIds.includes(c.id)).length,penalty:cards.reduce((sum,c)=>sum+penalty(normalize(lookup.get(c.id))),0)});
  }
 }
 options.sort((a,b)=>Number(b.report.balanced)-Number(a.report.balanced)||b.report.formats-a.report.formats||b.cards.length-a.cards.length||b.retainedCount-a.retainedCount||b.retained-a.retained||Number(!!b.subject)-Number(!!a.subject)||Number(!!b.pair)-Number(!!a.pair)||a.penalty-b.penalty);
 const result=options[0]; const m=result.report;
 result.warnings=[...(!m.balanced?['Mixité cible non atteinte']:[]),...(m.formats<config.formatsTarget?['Cinq formats non représentés']:[]),...(m.unknown?['Classification économique manquante']:[]),...(subjectCapacity&&!result.subject?['Sujet indisponible']:[]),...(pairCapacity&&!result.pair?['Rapprochement validé indisponible']:[])];
 const sections={};
 for(const section of new Set(slots)){
  const articleIds=result.cards.filter(c=>c.section===section).map(c=>c.id);
  const old=previous?.sections?.[section];
  const keep=rotation[section]?.keep&&JSON.stringify(articleIds)===JSON.stringify(old?.articleIds);
  sections[section]={articleIds,since:keep?old.since:date};
 }
 for(const c of result.cards) if(!registry.reserve(c.id,c.section)) throw Error('Global reservation failed');
 registry.validate(result.cards);
 const byId=new Map(eligible.map(a=>[a.id,a]));
 const items=result.cards.map(c=>normalize(byId.get(c.id)));
 const meditation=thoughts!==undefined||collections!==undefined?planMeditation({date,thoughts,collections,previous,history,includeMeditationThought:true,reservedSources:result.cards.map(c=>c.id)}):null;
 const edition={date,items:[...items,...(meditation?.items??[]).map(t=>({id:`meditative:${t.key}`,key:t.key,kind:t.kind,author:t.author}))]};
 if(meditation){Object.assign(sections,meditation.sections);result.warnings.push(...meditation.warnings);}

 return {meditation,cards:result.cards,report:metrics(items),maturity,rotation,sections,subjectState:result.subject?.state??null,elsewhere:result.pair??null,edition,history:[...history],warnings:result.warnings};
}

// Commit only after explicit successful validation by the caller.
export function commitEdition(history,plan,{validated=false}={}) {
 if(validated!==true) throw Error("Edition not validated");
 return recordEdition(history,plan.edition);
}
