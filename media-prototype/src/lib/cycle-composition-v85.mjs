// V8.5 : clôtures confirmées par arbitrage éditorial du 2 décembre 2026.
 // Une clôture n'est jamais déduite d'un nombre d'articles, ni de la présence d'un RC.
export const closedContexts=Object.freeze([
 {cycle:'industrie',conversation:'C1',context:'CST',analysisId:'industrie/ind-c1-cst-regard-croise-01-brouillon'},
 {cycle:'immobilier',conversation:'C1',context:'territoire-reconversion',analysisId:'immobilier/imm-c1-rc-regard-01'}
]);
export const isAnalysis=a=>a.data.format==='regard-croise';
export const allowedAnalysis=a=>!isAnalysis(a)||closedContexts.some(c=>c.cycle===a.data.cycle&&c.conversation===a.data.conversation&&c.context===a.data.contexte&&c.analysisId===a.id);
// Les familles sont indépendantes des univers sectoriels et des contextes.
// On ne les déduit ni du code du contexte ni de la perspective.
export function groupCycleArticles(items){
 const groups=new Map(),seen=new Set();
 for(const a of items){
  if(seen.has(a.id)||!allowedAnalysis(a))continue;
  seen.add(a.id);
  const d=a.data;
  const key=JSON.stringify([d.cycle,d.conversation]);
  if(!groups.has(key))groups.set(key,{cycle:d.cycle,code:d.conversation,contexts:[],items:[]});
  const g=groups.get(key);
  g.items.push(a);
  let c=g.contexts.find(c=>c.code===d.contexte);
  if(!c){c={code:d.contexte,items:[],families:[]};g.contexts.push(c);}
  c.items.push(a);
  if(d.famille_decisionnelle&&!c.families.includes(d.famille_decisionnelle))c.families.push(d.famille_decisionnelle);
 }
 return [...groups.values()];
}
export function alternateArticles(items,format,author){
 const left=[...items],out=[];
 while(left.length){
  const prev=out.at(-1);
  let i=left.findIndex(a=>!prev||(format(a)!==format(prev)&&author(a)!==author(prev)));
  if(i<0)i=left.findIndex(a=>format(a)!==format(prev));
  if(i<0)i=left.findIndex(a=>author(a)!==author(prev));
  out.push(left.splice(Math.max(0,i),1)[0]);
 }
 return out;
}
