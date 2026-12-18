import {config} from './home-mced-config.mjs';
import {formatOf} from './editorial-formats.mjs';

export const conversationStates=Object.freeze(['nouvelle','en-cours','finalisee']);

// Group the admitted contextual subjects by the actual conversation, not by article.
// Only a registered, admitted synthesis closes a context; every published context
// must be closed before its conversation is labelled complete.
export function catalogueConversations(subjects){
 const groups=new Map();
 for(const s of subjects){
  const key=s.cycle+'|'+s.conversation;
  const url=String(s.url??'').split('#')[0];
  if(!s.title||!/^\/media\/cycles\/[^/]+\/conversations\/[^/]+\/$/.test(url))continue;
  const items=(s.items??[]).filter(a=>a?.id&&a.data);
  const contributions=items.filter(a=>formatOf(a.data)!=='regard-croise'&&a.data.format!=='fond-du-probleme');
  if(!contributions.length)continue;
  const analysis=s.closureStatus==='cloture_historique_confirmee'&&s.analysis&&items.some(a=>a.id===s.analysis.id&&formatOf(a.data)==='regard-croise')?s.analysis:null;
  const g=groups.get(key)??{id:key,cycle:s.cycle,publicCycle:s.publicCycle,title:s.title,url,contexts:new Map(),articles:new Map(),analyses:new Map()};
  if(g.url!==url||g.title!==s.title||g.contexts.has(s.id))throw Error('Conversation identity mismatch: '+key);
  g.contexts.set(s.id,{label:s.contextLabel,closed:!!analysis,closureRecorded:s.closureStatus==='cloture_historique_confirmee'});
  for(const a of contributions)g.articles.set(a.id,a);
  if(analysis)g.analyses.set(analysis.id,analysis);
  groups.set(key,g);
 }
 return [...groups.values()].map(g=>{
  const contexts=[...g.contexts.values()],articles=[...g.articles.values()];
  const state=contexts.every(c=>c.closed)?'finalisee':articles.length===1&&!contexts.some(c=>c.closureRecorded)?'nouvelle':'en-cours';
  const perspectives=[...new Set(articles.map(a=>a.data.perspective_principale||a.data.lecture_principale).filter(Boolean))].sort();
  const formats=[...new Set(articles.map(a=>formatOf(a.data)).filter(Boolean))];
  return {id:g.id,cycle:g.cycle,publicCycle:g.publicCycle,title:g.title,url:g.url,state,contexts:contexts.map(c=>c.label),articleCount:articles.length,perspectives,formats,analysisCount:g.analyses.size};
 }).sort((a,b)=>a.id.localeCompare(b.id,'fr'));
}

// Independent pools, stable for each three-day civil-date window; no false
// status substitution if the corpus does not contain a candidate for a lane.
export function selectConversationLanes(subjects,date){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date))throw Error('Invalid civil day');
 const ms=Date.parse(date+'T00:00:00Z');
 if(!Number.isFinite(ms)||new Date(ms).toISOString().slice(0,10)!==date)throw Error('Invalid civil day');
 const catalogue=catalogueConversations(subjects);
 const period=Math.floor(ms/(86400000*config.cadences.subject));
 return conversationStates.map(state=>{
  const candidates=catalogue.filter(c=>c.state===state);
  const i=candidates.length?((period%candidates.length)+candidates.length)%candidates.length:0;
  return {state,count:candidates.length,conversation:candidates[i]??null};
 });
}
