import {formatOf} from './editorial-formats.mjs';
import { finalManuscripts } from './home-final-manuscripts.mjs';

export const homeRevision='composition-formats-v2-20261201';
export function manuscriptFingerprint(article){
 const d=article.data;
 const payload=JSON.stringify([d.title,d.summary??null,d.signature_auteur??null,d.source_notice??null,(article.body??'').replace(/\r\n/g,'\n').trim()]);
 let h=2166136261>>>0;
 for(let i=0;i<payload.length;i++)h=Math.imul(h^payload.charCodeAt(i),16777619)>>>0;
 return h.toString(16).padStart(8,'0');
}
export function matchesFinal(article,entry){
 if(!entry||entry.status!=='integrated')return false;
 const d=article.data;
 const source=String(d.source_document_url??'').match(/\/(?:d|file\/d)\/([^/]+)/)?.[1];
 return d.source_document_version===entry.version&&source===entry.source&&manuscriptFingerprint(article)===entry.fingerprint;
}
const genre=a=>formatOf(a.data);
const author=a=>String(a.data.signature_auteur??'').trim().replace(/^Jean Toksic$/i,'Jean Toksik');
const priority=a=>({une:0,secondaire:1,standard:2}[a.data.mise_en_avant??'standard']??2);
// Composition déterministe : aucune alternance de format ne dépend du viewport.
const formats=['sur-le-terrain','petit-entretien','grand-entretien-approfondi'];
const perspective=a=>a.data.perspective_principale||a.data.lecture_principale||'';
const limit=[3,3,2];
const count=(rows,key,value)=>rows.filter(a=>key(a)===value).length;
export function composeHome(ordered){
 const pool=ordered.filter(a=>formats.includes(genre(a)));
 const featured=pool[0];
 if(!featured)return [];
 const rank=new Map(pool.map((a,i)=>[a.id,i]));
 // Preserve the featured article, enforce all caps including the featured article.
 const fits=(a,rows)=>!rows.includes(a)&&(!author(a)||count(rows,author,author(a))<2)&&count(rows,x=>x.data.cycle,a.data.cycle)<2;
 const totals=rows=>formats.map(f=>count(rows,genre,f));
 function search(rows,targets,size){
  if(rows.length===size)return rows;
  const n=totals(rows),last=genre(rows.at(-1)),available=pool.filter(a=>fits(a,rows));
  const capacity=formats.map(f=>count(available,genre,f));
  // Discard impossible quotas before exploring a sequence.
  const possible=targets.filter(t=>{
   const rest=t.map((v,i)=>v-n[i]),left=size-rows.length;
   return rest.every((v,i)=>v>=0&&v<=capacity[i]&&v<=left-v+(formats[i]===last?0:1));
  });
  if(!possible.length)return null;
  const novelty=(a,key)=>key(a)&&!rows.some(x=>key(x)===key(a))?1:0;
  const candidates=available.filter(a=>{
   const i=formats.indexOf(genre(a));
   return genre(a)!==last&&possible.some(t=>t[i]>n[i]);
  }).sort((a,b)=>n[formats.indexOf(genre(a))]-n[formats.indexOf(genre(b))]
   ||priority(a)-priority(b)
   ||novelty(b,perspective)-novelty(a,perspective)
   ||novelty(b,author)-novelty(a,author)
   ||novelty(b,x=>x.data.cycle)-novelty(a,x=>x.data.cycle)
   ||rank.get(a.id)-rank.get(b.id));
  for(const a of candidates){const answer=search([...rows,a],possible,size);if(answer)return answer;}
  return null;
 }
 // Fill all seven positions if possible; at a given size try the most balanced
 // distributions first. If stock cannot satisfy a constraint, use fewer slots,
 // rather than duplicating a format, an article, or overrunning a cap.
 for(let size=Math.min(7,pool.length);size>=1;size--){
  const quotas=[];
  for(let r=0;r<=limit[0];r++)for(let i=0;i<=limit[1];i++)for(let g=0;g<=limit[2];g++){
   if(r+i+g===size&&[r,i,g][formats.indexOf(genre(featured))]>0)quotas.push([r,i,g]);
  }
  const score=q=>q.reduce((s,n)=>s+n*n,0);
  const scores=[...new Set(quotas.map(score))].sort((a,b)=>a-b);
  for(const s of scores){const result=search([featured],quotas.filter(q=>score(q)===s),size);if(result)return result;}
 }
 return [featured];
}
export function selectHomeArticles(articles){
 const entries=new Map(finalManuscripts.map((e,i)=>[e.id,{...e,index:i}]));
 const eligible=articles.filter(a=>matchesFinal(a,entries.get(a.id)));
 const ordered=[...eligible].sort((a,b)=>priority(a)-priority(b)||entries.get(b.id).date.localeCompare(entries.get(a.id).date)||entries.get(a.id).index-entries.get(b.id).index);
 const [featured,...latest]=composeHome(ordered);
 return {featured,latest,eligible};
}
